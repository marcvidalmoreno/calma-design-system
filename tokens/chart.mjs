// Chart tokens: categorical series, one sequential ramp, one diverging ramp. Per theme.
// Values come from the dataviz skill's reference palette, validated with its validate_palette.js
// (CVD ΔE ≥ 10 adjacent, normal-vision ΔE ≥ 20, dark steps ≥ 3:1 on Calma's dark surface).
// Light slots 2–5 sit under 3:1 on white by design: every chart then needs visible labels or a table (the relief rule).
// Chart colours name data, never actions: none of them is the accent.
import { oklchToHex } from './oklch.mjs';

export const series = {
	// slot: [name, light, dark]
	1: ['blue', '#257de0', '#338ced'],
	2: ['orange', '#f47230', '#e76624'],
	3: ['aqua', '#00b894', '#00a888'],
	4: ['yellow', '#f2a600', '#d28e05'],
	5: ['magenta', '#ee7fac', '#e24d8b'],
	6: ['green', '#008a17', '#0aac23'],
};

/** Sequential: one hue, 5 steps. 1 = least, 5 = most. Light runs pale→dark; dark runs dim→bright. */
export const sequential = {
	light: ['#b6d5f8', '#84b9f3', '#519ced', '#2370cd', '#1757ac'],
	dark: ['#1757ac', '#2370cd', '#338ced', '#6aabf1', '#9dc8f7'],
};

/** Diverging: 7 steps, 1 = strongest negative (red), 4 = neutral midpoint, 7 = strongest positive (blue). */
const arm = (hue, chroma, ls) => ls.map((l) => oklchToHex(l, chroma, hue));
export const diverging = {
	light: [...arm(25, 0.17, [0.55, 0.7, 0.84]), '#e4e0da', ...arm(255, 0.15, [0.84, 0.7, 0.55])],
	dark: [...arm(25, 0.17, [0.72, 0.6, 0.48]), '#4a463f', ...arm(255, 0.15, [0.48, 0.6, 0.72])],
};

export function chartDecls(theme, indent = '  ') {
	const i = theme === 'light' ? 1 : 2;
	const lines = Object.entries(series).map(([n, v]) => `${indent}--ds-chart-${n}: ${v[i]};`);
	sequential[theme].forEach((h, k) => lines.push(`${indent}--ds-chart-seq-${k + 1}: ${h};`));
	diverging[theme].forEach((h, k) => lines.push(`${indent}--ds-chart-div-${k + 1}: ${h};`));
	return lines.join('\n');
}
