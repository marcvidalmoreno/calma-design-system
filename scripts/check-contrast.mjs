// npm run check:contrast [-- --variants]
// WCAG 2.x AA: text pairs ≥ 4.5:1, UI/border pairs ≥ 3:1, in light and dark.
// Default: the active palette. --variants: every round-1 variant too.
import { contrast } from '../tokens/oklch.mjs';
import { variants, resolve, pairs, exempt } from '../tokens/colour.mjs';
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
for (const [role, why] of exempt) console.log(`\nexempt: ${role} – ${why}`);
if (failures) {
	console.error(`\n${failures} pair(s) below WCAG AA.`);
	process.exit(1);
}
console.log('\nAll pairs meet WCAG AA (text ≥ 4.5:1, UI ≥ 3:1) in light and dark.');
