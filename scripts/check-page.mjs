// Checks HTML pages against Calma. Used by the Claude hook (pages under ~/Claude/pages/) and by `npm run lint`.
// Usage: node check-page.mjs <file.html> [more.html]
// Reports: Calma not linked, body without class "ds", hex / rgb() / hsl() colours in <style> or style="",
// `ds-` classes and `--ds-` tokens that are not in design-system.css (with the closest real name), ramp steps such as
// --ds-neutral-700, spacing in px that is off the 4px grid, links that do not name their destination ("click here"), two primary
// buttons in one view, disabled submit buttons, fields without a label, a diff or code block without calma-code.js, and a
// session bar written by hand or without a <main> to sit around. Exit code 1 if anything is found.
// It reads the HTML as written: parts that a script draws later are not checked.
// Looks for design-system.css next to this script (stable copy) or in ../public (repo).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cssPath = [join(here, 'design-system.css'), join(here, '../public/design-system.css')].find(existsSync);
if (!cssPath) { console.error('check-page: design-system.css not found next to the script'); process.exit(2); }
const css = readFileSync(cssPath, 'utf8');
const known = new Set([...css.matchAll(/\.(ds-[a-z0-9_-]+)/g)].map((m) => m[1]));
const tokens = new Set([...css.matchAll(/(--ds-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
// A ramp is a family with steps 50 to 950 (--ds-neutral-50 … --ds-neutral-950). Pages use the roles, not the steps.
const ramps = [...tokens].filter((t) => t.endsWith('-50') && tokens.has(t.slice(0, -2) + '950')).map((t) => t.slice(0, -2));
const isRampStep = (t) => ramps.some((r) => t.startsWith(r) && /^\d+$/.test(t.slice(r.length)));

// The closest real name to a wrong one: a near spelling first, else up to 3 names of the same family.
function distance(a, b) {
	let row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
		row = next;
	}
	return row[b.length];
}
function closest(name, names) {
	let best = '', bestD = Math.min(3, Math.floor(name.length / 5)) + 1;
	for (const n of names) { const d = distance(name, n); if (d < bestD) { best = n; bestD = d; } }
	if (best) return best;
	for (let stem = name; stem.lastIndexOf('-') > 4;) {
		stem = stem.slice(0, stem.lastIndexOf('-'));
		const family = [...names].filter((n) => n === stem || n.startsWith(stem + '-'));
		if (family.length) return family.length > 3 ? '' : family.join(', ');
	}
	return '';
}
const withClosest = (wrong, names) => [...wrong].map((w) => { const c = closest(w, names); return c ? `${w} (closest: ${c})` : w; }).join(', ');

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const GENERIC = new Set(['click here', 'here', 'click', 'learn more', 'read more', 'see more', 'find out more', 'more', 'more info', 'more information', 'this', 'this link', 'this page', 'link']);
const NO_LABEL_NEEDED = new Set(['hidden', 'submit', 'button', 'reset', 'image']);

// Walks the tags once, keeping the open parents, and returns the problems people meet when they use the page.
function checkUse(html) {
	const source = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '');
	const open = []; // { tag, attrs }
	const links = [], fields = [], disabled = [], labelled = new Set(), primary = new Map();
	const text = (s) => s.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
	// A dialog, a menu, a tab panel, a hidden part or a sample is a view of its own; all the rest is the page.
	const isView = ({ tag, attrs }) => tag === 'dialog' || tag === 'template' || 'popover' in attrs || attrs.role === 'tabpanel' || 'hidden' in attrs || 'data-ds-sample' in attrs;
	let last = 0;
	const addText = (s) => { for (const el of open) if (el.collect) el.collect.text += s; };
	for (const m of source.matchAll(/<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
		addText(source.slice(last, m.index));
		last = m.index + m[0].length;
		const tag = m[2].toLowerCase();
		if (m[1]) {
			const i = open.findLastIndex((el) => el.tag === tag);
			if (i > -1) open.length = i;
			continue;
		}
		const attrs = {};
		for (const a of m[3].matchAll(/([^\s"'=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
		const el = { tag, attrs };
		if (tag === 'img' && attrs.alt) addText(attrs.alt);
		if (tag === 'a' && 'href' in attrs) links.push(el.collect = { text: '' });
		if (tag === 'label' && attrs.for) labelled.add(attrs.for);
		const submits = tag === 'button' ? (attrs.type ?? 'submit').toLowerCase() === 'submit' && ('form' in attrs || open.some((p) => p.tag === 'form')) : tag === 'input' && /^submit$/i.test(attrs.type ?? '');
		if (submits && 'disabled' in attrs) disabled.push(el.collect = { text: attrs.value ?? '' });
		if (['input', 'select', 'textarea'].includes(tag) && !(tag === 'input' && NO_LABEL_NEEDED.has((attrs.type ?? '').toLowerCase())))
			fields.push({ tag, attrs, named: Boolean(attrs['aria-label'] || attrs['aria-labelledby'] || attrs.title) || open.some((p) => p.tag === 'label') });
		if (/(^|\s)ds-btn--primary(\s|$)/.test(attrs.class ?? '')) {
			const view = open.findLast(isView) ?? 'page';
			const button = el.collect ??= { text: '' };
			primary.set(view, [...(primary.get(view) ?? []), button]);
		}
		if (!VOID.has(tag) && !m[3].endsWith('/')) open.push(el);
	}
	const list = (names) => names.slice(0, 3).join(', ') + (names.length > 3 ? ` and ${names.length - 3} more` : '');
	const quoted = (items) => list(items.map((x) => `"${text(x.text)}"`));
	const problems = [];
	const generic = links.filter((l) => GENERIC.has(text(l.text).toLowerCase().replace(/[\s.:!…›»→>]+$/, '')));
	if (generic.length) problems.push(`Links that do not say where they go: ${quoted(generic)}. Name the destination ("See the March report").`);
	for (const buttons of primary.values()) if (buttons.length > 1) problems.push(`${buttons.length} primary buttons in one view: ${quoted(buttons)}. Keep one; make the others secondary or ghost. Options to compare: put data-ds-sample on the box around each one.`);
	if (disabled.length) problems.push(`Disabled submit button: ${quoted(disabled)}. Let people press it, then show what is missing.`);
	const unnamed = fields.filter((f) => !f.named && !labelled.has(f.attrs.id));
	if (unnamed.length) problems.push(`Fields without a label: ${list(unnamed.map((f) => `<${f.tag}${f.attrs.id ? ` id="${f.attrs.id}"` : f.attrs.name ? ` name="${f.attrs.name}"` : ''}>`))}. Add a <label for="…">, or an aria-label if the label cannot be visible.`);
	return problems;
}

function checkHtml(html) {
	const problems = [];
	if (!/<link[^>]+href=["'][^"']*design-system\.css["']/i.test(html)) problems.push('Calma is not linked (add <link rel="stylesheet" href="https://marcvidalmoreno.github.io/calma-design-system/design-system.css">).');
	if (!/<body[^>]*class=["'][^"']*\bds\b/i.test(html)) problems.push('<body> needs class="ds".');
	// Colours only matter in <style> blocks and style="" attributes (SVG fill="#…" icons are not checked).
	// Only live CSS counts: not HTML comments, not markup that a script holds as text, not code shown in <pre> or <code>.
	const live = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|pre|code)\b[\s\S]*?<\/\1\s*>/gi, '');
	const styles = [...live.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).concat([...live.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2])).map((s) => s.replace(/\/\*[\s\S]*?\*\//g, ''));
	const colours = new Set();
	for (const s of styles) for (const m of s.matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|lch)\(/g)) colours.add(m[0]);
	if (colours.size) problems.push(`Raw colours found (${[...colours].join(', ')}). Use --ds-color-* roles.`);
	// Tokens: a page may define its own (--ds-x: …) and then use it; every other --ds- name must be in the CSS.
	const own = new Set(), wrongTokens = new Set(), steps = new Set(), offGrid = new Set();
	// A name a script sets (style.setProperty('--ds-pct', …)) is the page's own too.
	for (const s of styles) for (const m of s.matchAll(/(--ds-[\w-]+)\s*:/g)) own.add(m[1]);
	for (const m of html.matchAll(/["'`](--ds-[\w-]+)["'`]/g)) own.add(m[1]);
	for (const s of styles) {
		for (const m of s.matchAll(/var\(\s*(--ds-[\w-]+)/g)) if (!tokens.has(m[1]) && !own.has(m[1])) wrongTokens.add(m[1]);
		// A ramp step counts only where a property uses it. A token set from a step (--ds-color-bg: var(--ds-neutral-950),
		// as in Calma's own token layer or a page theme) is a definition, not a use.
		for (const m of s.replace(/--[\w-]+\s*:[^;}]*/g, '').matchAll(/var\(\s*(--ds-[\w-]+)/g)) if (isRampStep(m[1])) steps.add(m[1]);
		// Spacing only: margin, padding and gap. 0, 1px and 2px pass (hairlines, optical nudges). Positions (top, left, inset)
		// and sums (calc, min, max, clamp) are not spacing steps and are not checked.
		for (const m of s.matchAll(/(?:^|[;{\s])((?:margin|padding)(?:-[a-z-]+)?|(?:row-|column-)?gap)\s*:\s*([^;{}]+)/g)) {
			if (/\b(?:calc|min|max|clamp)\(/.test(m[2])) continue;
			for (const px of m[2].matchAll(/(?<![\w.#])(-?)(\d*\.?\d+)px/g)) if (+px[2] > 2 && +px[2] % 4) offGrid.add(`${m[1]}: ${px[0]}`);
		}
	}
	const some = (set) => [...set].slice(0, 4).join(', ') + (set.size > 4 ? ` and ${set.size - 4} more` : '');
	if (wrongTokens.size) problems.push(`Unknown --ds- tokens: ${withClosest(wrongTokens, tokens)}. Use the tokens in CLAUDE-USAGE.md, section 3.`);
	if (steps.size) problems.push(`Ramp steps used: ${some(steps)}. Use the roles (--ds-color-text, --ds-color-surface, --ds-color-accent…): they follow dark mode, the steps do not. A sample that must stay light or dark on purpose is the one exception.`);
	if (offGrid.size) problems.push(`Spacing off the 4px grid: ${some(offGrid)}. Use --ds-space-* (space-2 = 8px, space-3 = 12px, space-4 = 16px).`);
	const unknown = new Set();
	for (const m of html.matchAll(/\sclass=["']([^"']*)["']/gi)) for (const c of m[1].split(/\s+/)) if (c.startsWith('ds-') && !known.has(c)) unknown.add(c);
	if (unknown.size) problems.push(`Unknown ds- classes: ${withClosest(unknown, known)}. Use the classes in CLAUDE-USAGE.md; put project classes in your own namespace.`);
	if (/\sclass=["'](?:[^"']*\s)?ds-(?:code|diff|code-block)[\s"']/i.test(html) && !/<script[^>]+src=["'][^"']*calma-code\.js["']/i.test(html)) problems.push('A diff or code block without its script (add <script src="https://marcvidalmoreno.github.io/calma-design-system/calma-code.js"></script>).');
	// The session bar is drawn by calma-bar.js around <main>. In a sample (data-ds-sample) its markup is fine.
	const pageOnly = live.replace(/<(\w+)\b[^>]*\sdata-ds-sample[\s\S]*?<\/\1\s*>/gi, '');
	if (/\sclass=["'][^"']*\bds-session-bar\b/i.test(pageOnly)) problems.push('Session bar written by hand. Load calma-bar.js instead: it draws both bars and the feedback fields.');
	if (/<script[^>]+calma-bar\.js/i.test(html) && !/<main\b/i.test(live)) problems.push('calma-bar.js needs a <main id="main">: without it there is no bar.');
	return problems.concat(checkUse(html));
}

let bad = 0;
for (const f of process.argv.slice(2)) {
	const problems = checkHtml(readFileSync(f, 'utf8'));
	if (problems.length) { bad++; console.log(`${f}\n${problems.map((p) => '  - ' + p).join('\n')}`); }
}
process.exit(bad ? 1 : 0);
