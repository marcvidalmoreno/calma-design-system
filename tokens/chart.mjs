// Chart tokens: categorical series, "Other", one sequential ramp, one diverging ramp. Per theme.
// Palette H (lightness-led, 2 hues x 3 levels), chosen 2026-12-21. Dark steps widened 2027-01-01: the first ones were only
// compared with their neighbour, so 1 and 3 looked the same. Now every pair counts, not only neighbours: ΔE ≥ 14 in both
// themes, also colour-blind (npm run check:contrast). Dark steps are ≥ 3:1 on bg, surface and surface-sunken.
// Dark 3–6 go above the lightness limit of the dataviz validate_palette.js (0.70) on purpose, or three levels do not fit.
// Light slots 5–6 sit under 3:1 on white: every chart then needs visible labels or a table (the relief rule).
// Chart colours name data, never actions: none of them is the accent.
import { oklchToHex } from './oklch.mjs';

export const series = {
	// slot: [name, light, dark]. Two hue families (blue 250, orange 45), three lightness levels each, alternating.
	1: ['blue deep', '#0056a4', '#0f74c5'],
	2: ['orange deep', '#973200', '#bc5027'],
	3: ['blue mid', '#2b87d9', '#4ca4f8'],
	4: ['orange mid', '#cd632d', '#e88538'],
	5: ['blue light', '#5fb6ff', '#95d9ff'],
	6: ['orange light', '#ff925e', '#ffbf91'],
};

/** Sequential: one hue, 5 steps. 1 = least, 5 = most. Light runs pale→dark; dark runs dim→bright. */
export const sequential = {
	light: ['#b6d5f8', '#84b9f3', '#519ced', '#2370cd', '#1757ac'],
	dark: ['#1757ac', '#2370cd', '#338ced', '#6aabf1', '#9dc8f7'],
};

/** "Other": the small series folded into one. The control-edge grey: 3:1 or more in both themes, quieter than the series. */
export const other = 'var(--ds-color-border)';

/** Diverging: 7 steps, 1 = strongest negative (red), 4 = neutral midpoint, 7 = strongest positive (blue).
 *  The midpoint comes from the neutral ramp, about 2:1 on the card (Charts round, pick 4B). */
const arm = (hue, chroma, ls) => ls.map((l) => oklchToHex(l, chroma, hue));
export const diverging = {
	light: [...arm(25, 0.17, [0.55, 0.7, 0.84]), 'var(--ds-neutral-300)', ...arm(255, 0.15, [0.84, 0.7, 0.55])],
	dark: [...arm(25, 0.17, [0.72, 0.6, 0.48]), 'color-mix(in oklab, var(--ds-neutral-600), var(--ds-neutral-700))', ...arm(255, 0.15, [0.48, 0.6, 0.72])],
};

export function chartDecls(theme, indent = '  ') {
	const i = theme === 'light' ? 1 : 2;
	const lines = Object.entries(series).map(([n, v]) => `${indent}--ds-chart-${n}: ${v[i]};`);
	lines.push(`${indent}--ds-chart-other: ${other};`);
	sequential[theme].forEach((h, k) => lines.push(`${indent}--ds-chart-seq-${k + 1}: ${h};`));
	diverging[theme].forEach((h, k) => lines.push(`${indent}--ds-chart-div-${k + 1}: ${h};`));
	return lines.join('\n');
}
