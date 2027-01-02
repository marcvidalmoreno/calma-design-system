// `npm run lint`: Calma's own rules.
//  1. No hex / rgb() / hsl() in component and base CSS (tokens only).
//  2. templates/starter.html, templates/plan-hub.html (also its content, check-hub.mjs) and the showcase pages (templates/showcase/*.html) pass the page check
//     (Calma linked, no raw colours, known ds- classes and --ds- tokens, no ramp steps, spacing on the 4px grid). Also no raw colours in templates/showcase/showcase.css.
//     The page check itself is tried on scripts/fixtures/bad-page.html, which breaks each rule once.
//  3. Every ds- class that CLAUDE-USAGE.md names, or calma-hub.js or calma-bar.js writes, exists in the built CSS.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];

const dir = join(root, 'src/styles/components');
const files = [...readdirSync(dir).filter((n) => n.endsWith('.css')).map((n) => join(dir, n)), join(root, 'src/styles/base.css')];
for (const f of files) {
	const css = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
	css.split('\n').forEach((line, i) => {
		const m = line.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/);
		if (m) problems.push(`${f.replace(root, '').slice(1)}:${i + 1} raw colour ${m[0]}`);
	});
}

const cssFile = join(root, 'public/design-system.css');
if (!existsSync(cssFile)) problems.push('public/design-system.css missing: run npm run tokens first');
else {
	const known = new Set([...readFileSync(cssFile, 'utf8').matchAll(/\.(ds-[a-z0-9_-]+)/g)].map((m) => m[1]));
	const doc = readFileSync(join(root, 'CLAUDE-USAGE.md'), 'utf8');
	const named = new Set([...doc.matchAll(/`(ds-[a-z0-9-]+)`/g)].map((m) => m[1]));
	// Short forms such as `--primary` or `-surface` are not class names; only full ds- names are checked.
	for (const c of named) if (!known.has(c)) problems.push(`CLAUDE-USAGE.md names .${c}, which is not in design-system.css`);
	for (const script of ['calma-hub.js', 'calma-bar.js']) {
		// Not classes: data-ds-… attributes, and the ids a script gives its fields (ds-feedback-page, ds-item-note-1).
		const source = readFileSync(join(root, 'src/scripts', script), 'utf8').replace(/data-ds-[a-z-]+/g, '').replace(/ds-feedback-page|ds-item-note-'/g, '');
		for (const c of new Set([...source.matchAll(/\bds-[a-z0-9-]*[a-z0-9]/g)].map((m) => m[0]))) if (!known.has(c)) problems.push(`${script} writes .${c}, which is not in design-system.css`);
	}
}

const showcase = join(root, 'templates/showcase');
const pages = [join(root, 'templates/starter.html'), join(root, 'templates/plan-hub.html'), ...(existsSync(showcase) ? readdirSync(showcase).filter((n) => n.endsWith('.html')).map((n) => join(showcase, n)) : [])];
const r = spawnSync(process.execPath, [join(root, 'scripts/check-page.mjs'), ...pages], { encoding: 'utf8' });
if (r.status !== 0) problems.push('page check: ' + r.stdout.trim());
const bad = spawnSync(process.execPath, [join(root, 'scripts/check-page.mjs'), join(root, 'scripts/fixtures/bad-page.html')], { encoding: 'utf8' }).stdout;
for (const line of ['Calma is not linked', '<body> needs', 'Raw colours found (#ff0000)', 'Unknown --ds- tokens: --ds-color-txt (closest: --ds-color-text).', 'Ramp steps used: --ds-neutral-700.', 'Spacing off the 4px grid: margin-top: 10px, padding: 6px.', 'Unknown ds- classes: ds-nope', 'where they go: "Click here", "Learn more →".', '2 primary buttons in one view: "Save", "Send".', 'Disabled submit button: "Create".', 'without a label: <input id="lonely">, <select name="team">.', 'A diff or code block without its script'])
	if (!bad.includes(line)) problems.push(`page check: bad-page.html should report ${line}`);
const h = spawnSync(process.execPath, [join(root, 'scripts/check-hub.mjs'), join(root, 'templates/plan-hub.html')], { encoding: 'utf8' });
if (h.status !== 0) problems.push('hub check: ' + h.stdout.trim());
// The name finder (calma-find.mjs) must list every token and class of the built CSS, and find a name from a word.
if (existsSync(cssFile)) {
	const find = (...args) => spawnSync(process.execPath, [join(root, 'scripts/calma-find.mjs'), ...args], { encoding: 'utf8' });
	const css = readFileSync(cssFile, 'utf8');
	let listed = { tokens: [], classes: [] };
	try { listed = JSON.parse(find('--json').stdout); } catch { problems.push('calma-find --json does not print JSON'); }
	const have = new Set([...listed.tokens.map((t) => t.name), ...listed.classes.flatMap((c) => [c.name, ...c.modifiers.map((m) => c.name + m)])]);
	for (const m of css.matchAll(/(--ds-[a-z0-9-]+)\s*:|\.(ds-[a-z0-9_-]+)/g)) if (!have.has(m[1] ?? m[2])) { problems.push(`calma-find does not list ${m[1] ?? '.' + m[2]}`); have.add(m[1] ?? m[2]); }
	for (const [args, line] of [[['btn', 'primary'], 'ds-btn  --primary'], [['12px'], '--ds-space-3: 0.75rem = 12px'], [['modal'], 'Calma says "dialog" where others say "modal": ds-dialog']])
		if (!find(...args).stdout.includes(line)) problems.push(`calma-find ${args.join(' ')} should print ${line}`);
}
if (existsSync(join(showcase, 'showcase.css'))) {
	const css = readFileSync(join(showcase, 'showcase.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
	css.split('\n').forEach((line, i) => {
		const m = line.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/);
		if (m) problems.push(`templates/showcase/showcase.css:${i + 1} raw colour ${m[0]}`);
	});
}

if (problems.length) { console.log('lint: ' + problems.length + ' problem(s)\n' + problems.map((p) => '  - ' + p).join('\n')); process.exit(1); }
console.log('lint: ok');
