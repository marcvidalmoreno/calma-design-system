// `node scripts/showcase-coverage.mjs`: does the showcase use every Calma class?
// Lists every `.ds-…` class in public/design-system.css (comments stripped, so `ds-series-N` in a note is skipped)
// and reports the ones that neither a class="…" attribute in templates/showcase/*.html nor a string in charts.js or calma-overlays.js uses. Whole class tokens only.
// Two diverging steps are left out on purpose: a 5-point agreement scale uses steps 1, 2, 4, 6 and 7.
// Prints "all covered" and exits 0, or lists the missing classes and exits 1.
// Add --map to print each class with the pages that use it (used to write docs/showcase-findings.md).
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'public/design-system.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const classes = [...new Set([...css.matchAll(/\.(ds-[a-zA-Z0-9_-]+)/g)].map((m) => m[1]))]
	.filter((c) => !c.endsWith('-')) // a bare prefix such as ds-series- is not a class
	.sort();

const dir = join(root, 'templates/showcase');
const pages = readdirSync(dir).filter((n) => n.endsWith('.html')).sort();
const used = new Map(); // class → pages
for (const page of pages) {
	const html = readFileSync(join(dir, page), 'utf8');
	for (const m of html.matchAll(/\sclass=["']([^"']*)["']/gi)) {
		for (const c of m[1].split(/\s+/)) if (c) used.set(c, new Set([...(used.get(c) ?? []), page]));
	}
}
// charts.js draws the marks of study.html and reports.html.
for (const m of readFileSync(join(dir, 'charts.js'), 'utf8').matchAll(/ds-[a-z0-9-]*[a-z0-9]/g)) used.set(m[0], new Set([...(used.get(m[0]) ?? []), 'charts.js']));
// calma-overlays.js writes the toast and tooltip markup on every page that loads it.
for (const m of readFileSync(join(root, 'src/scripts/calma-overlays.js'), 'utf8').matchAll(/ds-(?:toast|tooltip)[a-z0-9-]*/g)) used.set(m[0], new Set([...(used.get(m[0]) ?? []), 'calma-overlays.js']));
const skipped = ['ds-div-3', 'ds-div-5'];

if (process.argv.includes('--map')) {
	for (const c of classes) console.log(`${c}\t${[...(used.get(c) ?? [])].join(', ') || '–'}`);
}
const missing = classes.filter((c) => !used.has(c) && !skipped.includes(c));
if (missing.length) {
	console.log(`showcase-coverage: ${missing.length} of ${classes.length} classes not used:\n${missing.map((c) => '  - ' + c).join('\n')}`);
	process.exit(1);
}
console.log(`all covered – ${classes.length - skipped.length} classes across ${pages.length} page(s); left out: ${skipped.join(', ')}`);
