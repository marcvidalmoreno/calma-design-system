// npm run check:contrast [-- --variants]
// WCAG 2.x AA: text pairs ≥ 4.5:1, UI/border pairs ≥ 3:1, in light and dark. Chart series: every pair looks different enough.
// Default: the active palette. --variants: every round-1 variant too.
import { contrast, difference, VISIONS } from '../tokens/oklch.mjs';
import { variants, resolve, pairs, exempt } from '../tokens/colour.mjs';
import { series, sequential } from '../tokens/chart.mjs';
import { config } from '../tokens/config.mjs';

const MIN = { text: 4.5, ui: 3 };
const keys = process.argv.includes('--variants') ? Object.keys(variants) : [config.colourVariant];
let failures = 0;

for (const key of keys) {
	for (const theme of ['light', 'dark']) {
		const roles = resolve(key, theme);
		const rows = pairs.map(([fg, bg, kind]) => {
			const ratio = contrast(roles[fg].hex, roles[bg].hex);
			const ok = ratio >= MIN[kind];
			if (!ok) failures++;
			return { ok, line: `${ok ? 'pass' : 'FAIL'}  ${ratio.toFixed(2).padStart(5)}:1  ${kind.padEnd(4)} ${fg} on ${bg}` };
		});
		const failed = rows.filter((r) => !r.ok).length;
		console.log(`\n${key} – ${variants[key].name} – ${theme}: ${rows.length - failed}/${rows.length} pass`);
		for (const r of rows) if (!r.ok || process.argv.includes('--verbose')) console.log('  ' + r.line);
		const min = (kind) =>
			Math.min(...pairs.filter((p) => p[2] === kind).map(([f, b]) => contrast(roles[f].hex, roles[b].hex)));
		console.log(`  lowest text ${min('text').toFixed(2)}:1 · lowest ui ${min('ui').toFixed(2)}:1`);
	}
}
// Chart series: dark steps must reach 3:1 on every surface. Light steps under 3:1 are the documented relief case
// (visible labels or a table), so they are listed, not failed.
for (const theme of ['light', 'dark']) {
	for (const key of keys) {
		const roles = resolve(key, theme);
		const low = [];
		for (const surf of ['surface', 'bg', 'surface-sunken']) {
			for (const [n, v] of Object.entries(series)) {
				const hex = v[theme === 'light' ? 1 : 2];
				const r = contrast(hex, roles[surf].hex);
				if (r < 3) { low.push(`series ${n} on ${surf} ${r.toFixed(2)}:1`); if (theme === 'dark') failures++; }
			}
			const lead = sequential[theme][theme === 'light' ? 0 : 0];
			const rs = contrast(lead, roles[surf].hex);
			if (rs < 1.5 && theme === 'dark') { low.push(`seq-1 on ${surf} ${rs.toFixed(2)}:1`); }
		}
		console.log(`\nchart – ${theme}: ${low.length ? (theme === 'dark' ? 'FAIL ' : 'relief needed (labels or table): ') + low.join(', ') : 'all series ≥ 3:1'}`);
	}
}
// Chart series: every pair must look different, not only neighbours (1 and 3 meet in a stack), also colour-blind.
const MIN_DIFFERENCE = 14;
for (const [i, theme] of ['light', 'dark'].entries()) {
	const hexes = Object.entries(series).map(([n, v]) => [n, v[i + 1]]);
	const rows = hexes.flatMap(([n, a], k) => hexes.slice(k + 1).flatMap(([m, b]) => VISIONS.map((vision) => ({ vision, pair: `${n}–${m}`, d: difference(a, b, vision) }))));
	const close = rows.filter((r) => r.d < MIN_DIFFERENCE);
	failures += close.length;
	console.log(`\nchart pairs – ${theme}: ` + (close.length
		? `FAIL (under ${MIN_DIFFERENCE}) ` + close.map((r) => `${r.pair} ${r.d.toFixed(1)} ${r.vision}`).join(', ')
		: 'closest ' + VISIONS.map((v) => { const r = rows.filter((x) => x.vision === v).reduce((a, b) => (b.d < a.d ? b : a)); return `${r.pair} ${r.d.toFixed(1)} ${v}`; }).join(' · ')));
}
for (const [role, why] of exempt) console.log(`\nexempt: ${role} – ${why}`);
if (failures) {
	console.error(`\n${failures} pair(s) below WCAG AA or too alike.`);
	process.exit(1);
}
console.log('\nAll pairs meet WCAG AA (text ≥ 4.5:1, UI ≥ 3:1) in light and dark.');
