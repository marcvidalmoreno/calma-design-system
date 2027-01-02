// Builds the token CSS and the one linkable file.
// Writes:
//   src/styles/generated/tokens.css        primitives + semantic (light/dark) for the active palette
//   src/styles/generated/round-colour.css  round-1 variant scopes for the comparison page
//   src/styles/generated/design-system.css tokens + base + components (what the docs site loads)
//   public/design-system.css               the same file, served at /design-system.css and copied to dist/
//   src/styles/generated/round-frames.css  the same without the four overlay parts, for the frames of /rounds/overlays/
//   public/calma-charts.js               src/scripts/calma-charts.js, the script that redraws charts at their real width
//   public/calma-overlays.js             src/scripts/calma-overlays.js, the script behind dialog, toast, row menu and tooltip
//   public/calma-code.js                 src/scripts/calma-code.js, the script that draws the diff and the code block from plain text
//   public/calma-hub.js                  src/scripts/calma-hub.js, the script that draws a plan hub from its content
//   public/calma-bar.js                  src/scripts/calma-bar.js, the session bar and the feedback fields of every page Claude makes
//   public/plan-hub.html                 templates/plan-hub.html, the plan hub with made-up content
//   public/starter.html                    templates/starter.html rendered on the docs site at /starter.html
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { variants, primitivesFor, semantic, resolve } from '../tokens/colour.mjs';
import { config } from '../tokens/config.mjs';
import * as f from '../tokens/foundations.mjs';
import { pairings, scale, stack, fontFaces, fontFiles, faces } from '../tokens/type.mjs';
import { copyFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { chartDecls } from '../tokens/chart.mjs';
import { space, variants as shapeVariants, shapeDecls } from '../tokens/shape.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p, s) => {
	mkdirSync(dirname(join(root, p)), { recursive: true });
	writeFileSync(join(root, p), s);
};
const decl = (obj, prefix) => Object.entries(obj).map(([k, v]) => `  --ds-${prefix}${k}: ${v};`).join('\n');

function semanticDecls(theme, indent = '  ') {
	return Object.entries(semantic[theme])
		.map(([role, ref]) => `${indent}--ds-color-${role}: ${typeof ref === 'string' ? ref : `var(--ds-${ref[0]}-${ref[1]})`};`)
		.join('\n');
}

function tokensCss() {
	const prims = primitivesFor(config.colourVariant);
	const primDecls = Object.entries(prims)
		.map(([name, steps]) => Object.entries(steps).map(([s, hex]) => `  --ds-${name}-${s}: ${hex};`).join('\n'))
		.join('\n');
	const p = pairings[config.typePairing];
	const textScale = p ? scale : f.text;
	const textDecls = Object.entries(textScale)
		.map(([k, [size, lh]]) => `  --ds-text-${k}: ${size};\n  --ds-leading-${k}: ${lh};`)
		.join('\n');
	return `/* ── Tokens ── palette ${config.colourVariant} (${variants[config.colourVariant].name}) */
:root {
  /* primitives: raw ramps. Use semantic roles in components, never these. */
${primDecls}

  /* type */
  --ds-font-sans: ${p ? stack(p.body, 'sans') : f.font.sans};
  --ds-font-heading: ${p ? stack(p.heading, 'sans') : f.font.sans};
  --ds-font-mono: ${p ? stack(p.mono, 'mono') : f.font.mono};
  --ds-heading-weight: ${p ? p.headingWeight : 600};
  --ds-heading-tracking: ${p ? p.headingTracking : '0'};
${textDecls}
${decl(f.weight, 'weight-')}

  /* space (4px grid), radius, elevation, motion – shape ${config.shapeVariant ?? 'interim B'} */
${decl(space, 'space-')}
${shapeDecls(shapeVariants[config.shapeVariant ?? 'B'])}

  /* semantic: light (default) */
  color-scheme: light;
${semanticDecls('light')}

  /* chart: series 1–6, other, sequential 1–5, diverging 1–7 (see tokens/chart.mjs) */
${chartDecls('light')}
}
/* Dark is for screens only: paper always gets the light tokens. */
@media screen and (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
${semanticDecls('dark', '    ')}
${chartDecls('dark', '    ')}
  }
}
@media screen {
  :root[data-theme='dark'] {
    color-scheme: dark;
${semanticDecls('dark', '    ')}
${chartDecls('dark', '    ')}
  }
}
/* Touch: when a finger is the main pointer, every control takes the 44px size. A mouse keeps the compact one. */
@media (pointer: coarse) {
  :root { --ds-control-height: var(--ds-control-height-lg); }
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --ds-duration-fast: 0ms;
    --ds-duration-base: 0ms;
    --ds-duration-slow: 0ms;
  }
}
`;
}

/** Each variant × theme as a scope, so the round page can show all six at once whatever the site theme is. */
function roundColourCss() {
	let s = '/* Round 1 comparison scopes – generated */\n';
	for (const key of Object.keys(variants)) {
		for (const theme of ['light', 'dark']) {
			const roles = resolve(key, theme);
			s += `.round-colour[data-variant='${key}'][data-scheme='${theme}'] {\n  color-scheme: ${theme};\n`;
			s += Object.entries(roles).map(([r, { hex }]) => `  --ds-color-${r}: ${hex};`).join('\n');
			s += '\n}\n';
		}
	}
	return s;
}

/** Round 2 comparison: every candidate face, absolute URLs (served from public/fonts). */
function roundTypeCss() {
	let s = '/* Round 2 comparison scopes – generated */\n' + fontFaces(Object.keys(faces), '/fonts/') + '\n';
	for (const [key, p] of Object.entries(pairings)) {
		s += `.round-type[data-pairing='${key}'] {
  --rt-heading: ${stack(p.heading, 'sans')};
  --rt-body: ${stack(p.body, 'sans')};
  --rt-mono: ${stack(p.mono, 'mono')};
  --rt-heading-weight: ${p.headingWeight};
  --rt-heading-tracking: ${p.headingTracking};
}\n`;
	}
	return s;
}

function roundShapeCss() {
	return '/* Round 3 comparison scopes – generated */\n' +
		Object.entries(shapeVariants).map(([k, v]) => `.round-shape[data-shape='${k}'] {\n${shapeDecls(v)}\n}`).join('\n') + '\n';
}

/**
 * Round 4 comparison: each component variant is plain CSS with the final class names
 * (src/styles/variants/<group>/<key>.css), so promoting a pick is a copy into src/styles/components/.
 * Here each file is nested under its own scope, and :hover / :focus-visible / :active also match
 * [data-force~=…] so the page can show those states side by side.
 */
function roundComponentsCss() {
	const dir = join(root, 'src/styles/variants');
	if (!existsSync(dir)) return '';
	let s = '/* Round 4 comparison scopes – generated */\n';
	// A stage can show one theme whatever the site theme is.
	for (const t of ['light', 'dark']) s += `[data-r4-scheme='${t}'] {\n  color-scheme: ${t};\n${semanticDecls(t)}\n${chartDecls(t)}\n}\n`;
	for (const group of readdirSync(dir).sort()) {
		if (group.startsWith('overlay-')) continue; // shown in frames, each a page of its own (src/pages/frames/)
		// The locked pick (src/styles/components/<group>.css) is shown too, as '<group>-picked'.
		const files = readdirSync(join(dir, group)).filter((n) => n.endsWith('.css')).sort().map((n) => [n.replace('.css', ''), join(dir, group, n)]);
		const picked = join(root, 'src/styles/components', `${group}.css`);
		if (existsSync(picked)) files.unshift(['picked', picked]);
		for (const [key, path] of files) {
			const css = readFileSync(path, 'utf8')
				.replace(/:hover/g, ':is(:hover, [data-force~="hover"])')
				.replace(/:focus-visible/g, ':is(:focus-visible, [data-force~="focus"])')
				.replace(/:active/g, ':is(:active, [data-force~="active"])');
			s += `.r4[data-v='${group}-${key}'] {\n${css}\n}\n`;
		}
	}
	return s;
}

const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : '');
const componentsDir = join(root, 'src/styles/components');
const componentFiles = existsSync(componentsDir) ? readdirSync(componentsDir).filter((n) => n.endsWith('.css')).sort() : [];
const readComponents = (names) => names.map((n) => `/* ── components/${n} ── */\n` + read(`src/styles/components/${n}`)).join('\n');
const overlayParts = ['dialog.css', 'menu.css', 'toast.css', 'tooltip.css'];

// Fonts: every candidate face goes to public/fonts (the round-2 page needs them); the bundle declares only the active ones.
rmSync(join(root, 'public/fonts'), { recursive: true, force: true });
mkdirSync(join(root, 'public/fonts'), { recursive: true });
for (const { from, name } of fontFiles(Object.keys(faces))) copyFileSync(join(root, from), join(root, 'public/fonts', name));
const active = pairings[config.typePairing];
const activeFaces = active ? [active.heading, active.body, active.mono] : [];

const tokens = tokensCss();
const makeBundle = (fontBase, files = componentFiles) => [
	`/*! Calma – design-system.css – generated by scripts/build-css.mjs. Do not edit; edit tokens/ and src/styles/.
    Fonts: SIL Open Font License 1.1 (fonts/ must sit next to this file). */`,
	'@layer ds.tokens, ds.base, ds.components;',
	fontFaces(activeFaces, fontBase),
	`@layer ds.tokens {\n${tokens}}`,
	`@layer ds.base {\n/* ── base.css ── */\n${read('src/styles/base.css')}}`,
	`@layer ds.components {\n${readComponents(files)}}`,
].join('\n\n');

const bundle = makeBundle('fonts/');
out('src/styles/generated/tokens.css', tokens);
out('src/styles/generated/round-colour.css', roundColourCss());
out('src/styles/generated/round-type.css', roundTypeCss());
out('src/styles/generated/round-shape.css', roundShapeCss());
out('src/styles/generated/round-components.css', roundComponentsCss());
out('src/styles/generated/design-system.css', makeBundle('/fonts/'));
// The Overlays round shows options that were not picked: its frames start without the picked parts.
out('src/styles/generated/round-frames.css', makeBundle('/fonts/', componentFiles.filter((n) => !overlayParts.includes(n))));
out('public/design-system.css', bundle);
const hostedScripts = ['calma-charts.js', 'calma-overlays.js', 'calma-code.js', 'calma-hub.js', 'calma-bar.js'];
for (const name of hostedScripts) out(`public/${name}`, readFileSync(join(root, 'src/scripts', name), 'utf8'));
// The starter, served as a live showcase. The template links ../public/design-system.css (so it opens from the
// repo); on the site that file sits next to it.
const starter = readFileSync(join(root, 'templates/starter.html'), 'utf8');
if (!starter.includes('href="../public/design-system.css"')) throw new Error('starter.html: CSS link changed, update build-css.mjs');
const starterServed = starter.replace('href="../public/design-system.css"', 'href="design-system.css"');
out('public/starter.html', starterServed);
// The plan hub template, served the same way. It also loads calma-bar.js and calma-hub.js from ../public/.
const hub = readFileSync(join(root, 'templates/plan-hub.html'), 'utf8');
const hubLinks = ['href="../public/design-system.css"', 'src="../public/calma-bar.js"', 'src="../public/calma-hub.js"'];
if (!hubLinks.every((l) => hub.includes(l))) throw new Error('plan-hub.html: CSS or script link changed, update build-css.mjs');
const hubFrom = (base) => hubLinks.reduce((html, l) => html.replace(l, l.replace('../public/', base)), hub);
out('public/plan-hub.html', hubFrom(''));
// The showcase app (templates/showcase/), served at /showcase/. Its pages link ../../public/design-system.css and the calma-*.js scripts;
// on the site those files sit one folder up. showcase.css and showcase.js are copied as they are.
const showcaseDir = join(root, 'templates/showcase');
if (existsSync(showcaseDir)) {
	mkdirSync(join(root, 'public/showcase'), { recursive: true });
	for (const name of readdirSync(showcaseDir)) {
		if (name.endsWith('.html')) {
			const page = readFileSync(join(showcaseDir, name), 'utf8');
			if (!page.includes('href="../../public/design-system.css"')) throw new Error(`showcase/${name}: CSS link changed, update build-css.mjs`);
			out(`public/showcase/${name}`, page.replace('href="../../public/design-system.css"', 'href="../design-system.css"').replaceAll('src="../../public/calma-', 'src="../calma-'));
		} else if (/\.(css|js)$/.test(name)) copyFileSync(join(showcaseDir, name), join(root, 'public/showcase', name));
	}
}
console.log(`design-system.css built – palette ${config.colourVariant}, type ${config.typePairing}, shape ${config.shapeVariant}, ${componentFiles.length} component file(s), ${(bundle.length / 1024).toFixed(1)} kB`);

// Stable copy for pages Claude makes: ~/Claude/pages/calma/ (CSS, scripts, fonts, page checker, name finder, starter, usage guide).
// New pages link the hosted file (GitHub Pages, published from master), so this copy is for the page checker, older pages and offline use.
const stable = join(homedir(), 'Claude', 'pages', 'calma');
rmSync(join(stable, 'fonts'), { recursive: true, force: true });
mkdirSync(join(stable, 'fonts'), { recursive: true });
copyFileSync(join(root, 'public/design-system.css'), join(stable, 'design-system.css'));
for (const name of hostedScripts) copyFileSync(join(root, 'public', name), join(stable, name));
for (const { name } of fontFiles(Object.keys(faces))) copyFileSync(join(root, 'public/fonts', name), join(stable, 'fonts', name));
for (const name of ['check-page.mjs', 'check-hub.mjs', 'calma-find.mjs']) copyFileSync(join(root, 'scripts', name), join(stable, name));
copyFileSync(join(root, 'CLAUDE-USAGE.md'), join(stable, 'CLAUDE-USAGE.md'));
const hosted = 'https://marcvidalmoreno.github.io/calma-design-system/';
// Pages Claude makes carry their own tab icon, a sibling of the Desk's. Only these copies get it: an app that starts from the
// repo's starter has an icon of its own. It sits in the page itself, so it also works offline and when the page moves.
const pageIcon = readFileSync(join(root, 'templates/page-icon.svg'), 'utf8').trim();
writeFileSync(join(stable, 'page-icon.svg'), pageIcon);
const withIcon = (html) => {
	const link = `<!-- Keep: the tab icon of every page Claude makes. -->\n\t<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(pageIcon)}">`;
	const page = html.replace(/\s*<link rel="icon"[^>]*>/, '').replace('</title>', () => `</title>\n\t${link}`);
	if (!page.includes(link)) throw new Error('page icon: no <title> to put it after, update build-css.mjs');
	return page;
};
// The session bar goes the same way: pages Claude makes have it, an app that starts from the repo's starter does not.
const withBar = (html) => {
	const head = `<!-- The session that made this page: put CLAUDE_CODE_HOST_SESSION_ID here. Without an id, delete this line. -->\n\t<meta name="claude-session" content="local_00000000-0000-0000-0000-000000000000">`;
	const script = `\t<!-- Keep: the bar at the top and the bottom, and the feedback fields. It stays last in <body>. -->\n\t<script src="${hosted}calma-bar.js"></script>\n`;
	const page = html.replace('<title>', () => `${head}\n\t<title>`).replace('</body>', () => `${script}</body>`);
	if (!page.includes(head) || !page.includes(script)) throw new Error('session bar: no <title> or </body> to put it at, update build-css.mjs');
	return page;
};
writeFileSync(join(stable, 'starter.html'), withBar(withIcon(starter.replace('href="../public/design-system.css"', `href="${hosted}design-system.css"`))));
writeFileSync(join(stable, 'plan-hub.html'), withIcon(hubFrom(hosted)));
console.log(`stable copy → ${stable}`);
