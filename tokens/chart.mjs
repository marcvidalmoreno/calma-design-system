// Chart tokens: categorical series, one sequential ramp, one diverging ramp. Per theme.
// Palette H (lightness-led, 2 hues x 3 levels), chosen 2026-12-21 and validated with the dataviz validate_palette.js
// in light and dark (no FAIL; adjacent CVD ΔE ≥ 21, normal-vision ΔE ≥ 27). Dark steps are ≥ 3:1 on Calma's dark surface.
// Light slots 5–6 sit under 3:1 on white: every chart then needs visible labels or a table (the relief rule).
// Chart colours name data, never actions: none of them is the accent.
import { oklchToHex } from './oklch.mjs';

export const series = {
	// slot: [name, light, dark]. Two hue families (blue 250, orange 45), three lightness levels each, alternating.
	1: ['blue deep', '#0056a4', '#217fd0'],
	2: ['orange deep', '#973200', '#c15920'],
	3: ['blue mid', '#2b87d9', '#358ee1'],
	4: ['orange mid', '#cd632d', '#d26832'],
	5: ['blue light', '#5fb6ff', '#48a0f4'],
	6: ['orange light', '#ff925e', '#e57945'],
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
