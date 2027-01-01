// Finds Calma's real names. CLAUDE-USAGE.md writes many of them in short form (`-surface`, `--primary`); this prints them in full.
// Usage: node calma-find.mjs <word> [more words]   tokens and classes whose name holds every word ("accent", "card", "btn primary")
//        node calma-find.mjs 12px | #2f60c0        tokens with that value (px, rem or colour, in light or dark)
//        node calma-find.mjs --json                every token and class as JSON
// A token line shows the light value, the dark value when it differs, and the touch value when it differs.
// Exit code 1 when nothing matches (the closest names are printed), 2 when design-system.css is missing.
// Looks for design-system.css next to this script (stable copy) or in ../public (repo). No dependencies.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cssPath = [join(here, 'design-system.css'), join(here, '../public/design-system.css')].find(existsSync);
if (!cssPath) { console.error('calma-find: design-system.css not found next to the script'); process.exit(2); }
const css = readFileSync(cssPath, 'utf8');

// The token layer comes first: light values, then the dark block (system), the same block again for data-theme="dark",
// then the touch block. Components start at "@layer ds.base".
const cut = (from, ...ends) => {
	if (from < 0) return '';
	const end = Math.min(...ends.filter((e) => e > from), css.length);
	return css.slice(from, end);
};
const at = (s, from = 0) => css.indexOf(s, from);
const base = at('@layer ds.base');
const dark = at('prefers-color-scheme: dark');
const forced = at("[data-theme='dark']") > -1 ? at("[data-theme='dark']") : at('[data-theme="dark"]');
const touch = at('(pointer: coarse)');
const motion = at('(prefers-reduced-motion', touch);
const declarations = (text) => new Map([...text.matchAll(/(--ds-[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const lightText = cut(0, dark, forced, touch, base);
const light = declarations(lightText);
const darkMap = declarations(cut(dark, forced, touch, base));
const touchMap = declarations(touch > -1 && touch < base ? cut(touch, motion, base) : '');
// A few tokens are set further down, inside the component CSS (--ds-measure-page, --ds-series): the first value counts.
const inComponents = new Set();
for (const m of css.slice(Math.max(base, 0)).matchAll(/(--ds-[a-z0-9-]+)\s*:\s*([^;}]+)[;}]/g)) if (!light.has(m[1])) { light.set(m[1], m[2].trim()); inComponents.add(m[1]); }

// The comment above a token names its group ("type", "semantic: light (default)").
const groups = new Map();
let group = '';
for (const m of lightText.matchAll(/\/\*\s*([^*]+?)\s*\*\/|(--ds-[a-z0-9-]+)\s*:/g)) {
	if (m[1]) group = m[1]; else if (!groups.has(m[2])) groups.set(m[2], group);
}

// A value with its references followed to the end: var(--ds-neutral-50) becomes #faf6f1. Dark falls back to light.
function resolve(value, theme, depth = 0) {
	if (depth > 8) return value;
	return value.replace(/var\(\s*(--ds-[a-z0-9-]+)\s*(?:,[^)]*)?\)/g, (all, name) => {
		const v = (theme === 'dark' && darkMap.get(name)) || light.get(name);
		return v ? resolve(v, theme, depth + 1) : all;
	});
}
const px = (v) => (/^-?\d*\.?\d+rem$/.test(v) ? `${v} = ${parseFloat(v) * 16}px` : v);
const tokens = [...light.keys()].map((name) => {
	const l = light.get(name), d = darkMap.get(name) ?? l;
	const t = { name, group: inComponents.has(name) ? 'set in the component CSS' : groups.get(name) ?? '', light: l, lightValue: resolve(l, 'light'), dark: d, darkValue: resolve(d, 'dark') };
	if (touchMap.has(name)) t.touch = touchMap.get(name);
	return t;
});

// Classes: every .ds- name in the component CSS, with modifiers (ds-btn--primary) folded under their block (ds-btn).
const classNames = [...new Set([...css.slice(Math.max(base, 0)).matchAll(/\.(ds-[a-z0-9_-]+)/g)].map((m) => m[1]))].sort();
const blocks = new Map();
for (const c of classNames) {
	const [block, modifier] = c.split('--');
	if (!blocks.has(block)) blocks.set(block, { name: block, modifiers: [], alone: false });
	if (modifier) blocks.get(block).modifiers.push('--' + modifier); else blocks.get(block).alone = true;
}
const classes = [...blocks.values()].map(({ name, modifiers }) => ({ name, modifiers }));

const args = process.argv.slice(2);
if (args.includes('--json')) { console.log(JSON.stringify({ source: 'design-system.css', tokens, classes }, null, '\t')); process.exit(0); }
if (!args.length || args.includes('--help')) {
	console.log(`calma-find: ${tokens.length} tokens, ${classNames.length} classes in ${blocks.size} blocks.\nUsage: node calma-find.mjs <word> [more words] | <value such as 12px or #2f60c0> | --json`);
	process.exit(args.length ? 0 : 1);
}

// A name may come as it stands in CSS: .ds-btn, var(--ds-color-text) or --ds-color-text:
const words = args.map((a) => a.toLowerCase().replace(/^var\(\s*|\s*\)$|:$/g, '').replace(/^\.(?=ds-)/, '')).filter(Boolean);
const holds = (name) => words.every((w) => name.includes(w));
// A value query: 12px, 0.75rem, #2f60c0, 140ms. Px and rem are the same length at 16px per rem.
const asValue = words.length === 1 && /^(#[0-9a-f]{3,8}|-?\d*\.?\d+(px|rem|ms|em)?)$/.test(words[0]) ? words[0] : null;
const same = (v) => {
	const hex = (s) => (/^#[0-9a-f]{3,4}$/.test(s) ? '#' + [...s.slice(1)].map((c) => c + c).join('') : s);
	v = v.toLowerCase();
	if (hex(v) === hex(asValue)) return true;
	const n = (s) => (/^-?\d*\.?\d+px$/.test(s) ? parseFloat(s) : /^-?\d*\.?\d+rem$/.test(s) ? parseFloat(s) * 16 : null);
	return n(v) !== null && n(v) === n(asValue);
};
const tokenLine = (t) => {
	const ref = (raw, value) => (raw === value ? px(value) : `${value}  (${raw.replace(/var\(\s*--ds-([a-z0-9-]+)\s*\)/g, '$1')})`);
	let line = `  ${t.name}: ${ref(t.light, t.lightValue)}`;
	if (t.darkValue !== t.lightValue) line += `  ·  dark: ${ref(t.dark, t.darkValue)}`;
	if (t.touch) line += `  ·  touch: ${px(resolve(t.touch, 'light'))}`;
	return line;
};

const foundTokens = tokens.filter((t) => (asValue ? same(t.lightValue) || same(t.darkValue) || (t.touch && same(resolve(t.touch, 'light'))) : holds(t.name)));
const foundClasses = asValue ? [] : [...blocks.values()].filter((b) => holds(b.name) || b.modifiers.some((m) => holds(b.name + m)));
if (foundTokens.length) console.log(`Tokens (${foundTokens.length})\n${foundTokens.map(tokenLine).join('\n')}`);
if (foundClasses.length) {
	const line = (b) => {
		const mods = holds(b.name) ? b.modifiers : b.modifiers.filter((m) => holds(b.name + m));
		return `  ${b.name}${mods.length ? `  ${mods.join(' ')}` : ''}${b.alone ? '' : '  (only with a modifier)'}`;
	};
	console.log(`${foundTokens.length ? '\n' : ''}Classes (${foundClasses.length}; a modifier goes beside its block: class="ds-btn ds-btn--primary")\n${foundClasses.map(line).join('\n')}`);
	const guide = [join(here, 'CLAUDE-USAGE.md'), join(here, '../CLAUDE-USAGE.md')].find(existsSync);
	if (guide) {
		// The row of the guide that explains a found block: its markup order and its accessibility rules.
		const rows = readFileSync(guide, 'utf8').split('\n').map((text, i) => ({ text, no: i + 1 })).filter((r) => r.text.startsWith('| '));
		// Only the "Classes" cell counts (the second one): the rules cell of other rows also names classes such as ds-tag.
		const hits = rows.filter((r) => foundClasses.some((b) => new RegExp('(^|[^a-z0-9-])' + b.name + '(?![a-z0-9-])').test(r.text.split('|')[2] ?? '')));
		if (hits.length && hits.length <= 6) console.log(`\nHow to use: CLAUDE-USAGE.md ${hits.map((r) => `line ${r.no} (${r.text.split('|')[1].trim()})`).join(', ')}`);
	}
}
if (foundTokens.length || foundClasses.length) process.exit(0);

// Nothing found: the nearest names by spelling, so a wrong guess still leads somewhere.
function distance(a, b) {
	let row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
		row = next;
	}
	return row[b.length];
}
if (asValue && asValue.startsWith('#')) console.log(`No token has the value ${asValue}. Run: calma-find color (the roles, with their light and dark values).`);
else if (asValue) console.log(`No token has the value ${asValue}. Spacing steps: ${tokens.filter((t) => /^--ds-space-\d+$/.test(t.name)).map((t) => `${t.name.slice(5)} = ${parseFloat(t.lightValue) * 16}px`).join(', ')}.`);
else {
	// Each part of the query ("text-subtle": text, subtle) is compared with each part of a name; a name scores by its
	// best part, and names that share a whole part with the query come first.
	const parts = (name) => name.replace(/^--ds-|^ds-/, '').split(/-+/).filter(Boolean);
	const asked = words.flatMap((w) => parts(w));
	const score = (name) => Math.min(...asked.flatMap((w) => parts(name).map((p) => (w === p ? 0 : distance(w, p) > Math.max(1, Math.floor(w.length / 4)) ? 99 : distance(w, p)))));
	const names = [...tokens.map((t) => t.name), ...classNames];
	const role = (name) => (name.startsWith('--ds-color-') ? 0 : 1);
	const near = names.map((name) => ({ name, d: score(name) })).filter((x) => x.d < 99).sort((a, b) => a.d - b.d || role(a.name) - role(b.name) || a.name.length - b.name.length).slice(0, 8);
	// Words from other systems, and the word Calma uses for the same thing.
	const ALIAS = {
		button: ['btn'], subtle: ['muted'], secondary: ['muted', 'secondary'], dim: ['muted'], gray: ['neutral'], grey: ['neutral'], blue: ['accent'], primary: ['accent', 'primary'], brand: ['accent'],
		error: ['danger'], destructive: ['danger'], red: ['danger'], green: ['success'], yellow: ['warning'], orange: ['warning'], info: ['callout'], alert: ['callout'], banner: ['callout'], notice: ['callout'],
		background: ['bg', 'surface'], foreground: ['text'], divider: ['border'], outline: ['focus', 'border'], ring: ['focus'], overlay: ['scrim', 'overlay'], backdrop: ['scrim'],
		padding: ['space', 'pad'], margin: ['space'], gap: ['space'], spacing: ['space'], size: ['text'], rounded: ['radius'], corner: ['radius'], elevation: ['shadow'], width: ['measure', 'shell'], container: ['shell', 'measure'],
		modal: ['dialog'], dropdown: ['menu', 'select'], popover: ['menu', 'tooltip'], chip: ['tag'], pill: ['tag'], label: ['label', 'tag'], spinner: ['skeleton'], loading: ['skeleton'], accordion: ['disclosure'],
		collapse: ['disclosure'], snackbar: ['toast'], notification: ['toast', 'callout'], checkbox: ['check'], radio: ['check'], textarea: ['input'], textfield: ['input'], row: ['cluster'], column: ['stack'], flex: ['cluster', 'stack'],
		sidebar: ['sidenav'], navbar: ['header', 'nav'], title: ['title', 'heading'], kpi: ['stat'], metric: ['stat'], bold: ['weight'], 'line-height': ['leading'], lineheight: ['leading'], transition: ['duration', 'ease'], animation: ['duration', 'ease'],
	};
	const aliasOf = (w) => (Object.hasOwn(ALIAS, w) ? ALIAS[w] : null) ?? Object.entries(ALIAS).find(([k]) => k.length > 4 && distance(w, k) <= 1)?.[1] ?? [];
	const renamed = [...new Set(asked.flatMap((w) => aliasOf(w).filter((a) => a !== w).map((a) => `${w}\t${a}`)))].map((s) => s.split('\t'))
		.map(([w, a]) => ({ w, a, names: names.filter((n) => parts(n).includes(a)).sort((x, y) => role(x) - role(y) || x.length - y.length) })).filter((r) => r.names.length);
	console.log(`Nothing in Calma is named "${args.join(' ')}".`);
	for (const r of renamed) console.log(`Calma says "${r.a}" where others say "${r.w}": ${r.names.slice(0, 6).join(', ')}${r.names.length > 6 ? ` and ${r.names.length - 6} more (run: calma-find ${r.a})` : ''}.`);
	if (near.length) console.log(`Closest by spelling: ${near.map((x) => x.name).join(', ')}.`);
	if (!near.length && !renamed.length) console.log('Try a shorter word, or run with no word to see the counts.');
}
process.exit(1);
