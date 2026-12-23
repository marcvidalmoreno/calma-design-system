// Checks HTML pages against Calma. Used by the Claude hook (pages under ~/Claude/pages/) and by `npm run lint`.
// Usage: node check-page.mjs <file.html> [more.html]
// Reports: Calma not linked, body without class "ds", hex / rgb() / hsl() colours in <style> or style="",
// and `ds-` classes that are not in design-system.css. Exit code 1 if anything is found.
// Looks for design-system.css next to this script (stable copy) or in ../public (repo).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cssPath = [join(here, 'design-system.css'), join(here, '../public/design-system.css')].find(existsSync);
if (!cssPath) { console.error('check-page: design-system.css not found next to the script'); process.exit(2); }
const known = new Set([...readFileSync(cssPath, 'utf8').matchAll(/\.(ds-[a-z0-9_-]+)/g)].map((m) => m[1]));

function checkHtml(html) {
	const problems = [];
	if (!/<link[^>]+href=["'][^"']*design-system\.css["']/i.test(html)) problems.push('Calma is not linked (add <link rel="stylesheet" href="https://marcvidalmoreno.github.io/calma-design-system/design-system.css">).');
	if (!/<body[^>]*class=["'][^"']*\bds\b/i.test(html)) problems.push('<body> needs class="ds".');
	// Colours only matter in <style> blocks and style="" attributes (SVG fill="#…" icons are not checked).
	const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).concat([...html.matchAll(/\sstyle=["']([^"']*)["']/gi)].map((m) => m[1]));
	const colours = new Set();
	for (const s of styles) for (const m of s.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|lch)\(/g)) colours.add(m[0]);
	if (colours.size) problems.push(`Raw colours found (${[...colours].join(', ')}). Use --ds-color-* roles.`);
	const unknown = new Set();
	for (const m of html.matchAll(/\sclass=["']([^"']*)["']/gi)) for (const c of m[1].split(/\s+/)) if (c.startsWith('ds-') && !known.has(c)) unknown.add(c);
	if (unknown.size) problems.push(`Unknown ds- classes: ${[...unknown].join(', ')}. Use the classes in CLAUDE-USAGE.md; put project classes in your own namespace.`);
	return problems;
}

let bad = 0;
for (const f of process.argv.slice(2)) {
	const problems = checkHtml(readFileSync(f, 'utf8'));
	if (problems.length) { bad++; console.log(`${f}\n${problems.map((p) => '  - ' + p).join('\n')}`); }
}
process.exit(bad ? 1 : 0);
