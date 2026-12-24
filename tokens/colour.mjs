// Colour tokens: primitives (ramps) → semantic roles, per theme.
// Three round-1 variants live here so the decision stays visible; `config.mjs` picks the active one.
import { oklchToHex, ramp, STEPS } from './oklch.mjs';

/** Neutrals need one extra dark step for the dark-theme sunken surface. */
function neutralRamp(hue, chroma) {
	const r = ramp(hue, chroma, { taper: false });
	r[975] = oklchToHex(0.17, chroma * 0.9, hue);
	return r;
}

/** Status hues are shared by every variant: meaning must not change when the brand colour does. */
const status = {
	green: ramp(150, 0.11),
	amber: ramp(70, 0.11),
	red: ramp(27, 0.15),
};

export const variants = {
	A: {
		name: 'Paper & teal',
		pitch: 'Warm paper neutrals with a deep sea-teal accent. Quiet and scholarly; the accent reads as "calm action".',
		neutral: neutralRamp(80, 0.008),
		accent: ramp(205, 0.1),
	},
	B: {
		name: 'Stone & cobalt',
		pitch: 'Near-neutral stone greys with a saturated cobalt accent. Crisp and technical; the accent pops furthest from the grey.',
		neutral: neutralRamp(85, 0.005),
		accent: ramp(262, 0.16),
	},
	C: {
		name: 'Sand & plum',
		pitch: 'Sandier, warmer neutrals with a muted plum accent. The most personal of the three; unusual in product UI.',
		neutral: neutralRamp(70, 0.013),
		accent: ramp(340, 0.12),
	},
	// Round 1b – neutral warmth. B's cobalt kept; only the neutral ramp gets warmer. B itself is option B0.
	B1: {
		name: 'Warm stone & cobalt',
		pitch: 'B with the neutrals of round 1’s A (hue 80, chroma 0.008). Just off grey: warmer, but never reads as beige.',
		neutral: neutralRamp(80, 0.008),
		accent: ramp(262, 0.16),
	},
	B2: {
		name: 'Paper & cobalt',
		pitch: 'B on clearly warm paper neutrals (hue 75, chroma 0.012). Closest to an ivory page; the cobalt pops most.',
		neutral: neutralRamp(75, 0.012),
		accent: ramp(262, 0.16),
	},
};

/** Semantic roles. Values are primitive references: [ramp, step] or a literal. */
export const semantic = {
	light: {
		bg: ['neutral', 50],
		surface: '#ffffff',
		'surface-sunken': ['neutral', 100],
		text: ['neutral', 950],
		'text-muted': ['neutral', 700],
		'border-subtle': ['neutral', 200], // decorative divider: exempt from 3:1 (WCAG 1.4.11 covers only meaning-bearing parts)
		border: ['neutral', 500], // control edges: must reach 3:1
		accent: ['accent', 600],
		'accent-hover': ['accent', 700],
		'on-accent': '#ffffff',
		'accent-soft': ['accent', 100],
		'accent-soft-text': ['accent', 800],
		focus: ['accent', 600],
		success: ['green', 700],
		'success-soft': ['green', 100],
		warning: ['amber', 700],
		'warning-soft': ['amber', 100],
		danger: ['red', 700],
		'danger-hover': ['red', 800],
		'on-danger': '#ffffff',
		'danger-soft': ['red', 100],
	},
	dark: {
		bg: ['neutral', 950],
		surface: ['neutral', 900],
		'surface-sunken': ['neutral', 975],
		text: ['neutral', 50],
		'text-muted': ['neutral', 300],
		'border-subtle': ['neutral', 800],
		border: ['neutral', 500],
		accent: ['accent', 300],
		'accent-hover': ['accent', 200],
		'on-accent': ['neutral', 950],
		'accent-soft': ['accent', 900],
		'accent-soft-text': ['accent', 200],
		focus: ['accent', 300],
		success: ['green', 300],
		'success-soft': ['green', 900],
		warning: ['amber', 300],
		'warning-soft': ['amber', 900],
		danger: ['red', 300],
		'danger-hover': ['red', 200],
		'on-danger': ['neutral', 950],
		'danger-soft': ['red', 900],
	},
};

/**
 * Proposed roles for things that float over the page (finding B21, Overlays round). NOT in design-system.css:
 * only the frames of /rounds/overlays/ use them until Marc picks. Dark surface = a half step (850) between card and 800:
 * a full step puts control edges at 2.88:1, under 3:1.
 */
export const proposed = {
	light: { 'surface-overlay': '#ffffff', 'border-overlay': ['neutral', 200], scrim: 'rgb(26 24 20 / 0.4)' },
	dark: { 'surface-overlay': oklchToHex(0.31, 0.008, 80), 'border-overlay': ['neutral', 600], scrim: 'rgb(0 0 0 / 0.6)' },
};

export function primitivesFor(variantKey) {
	const v = variants[variantKey];
	return { neutral: v.neutral, accent: v.accent, ...status };
}

/** Resolve one theme's semantic roles to { role: { hex, ref } } for a variant. */
export function resolve(variantKey, theme) {
	const prims = primitivesFor(variantKey);
	const out = {};
	for (const [role, ref] of Object.entries(semantic[theme])) {
		if (typeof ref === 'string') out[role] = { hex: ref, ref: null };
		else out[role] = { hex: prims[ref[0]][ref[1]], ref: `${ref[0]}-${ref[1]}` };
	}
	return out;
}

/**
 * Pairs the contrast check enforces. kind: text = 4.5:1, ui = 3:1.
 * Every foreground role that can sit on a background role is listed.
 */
export const pairs = [
	...['bg', 'surface', 'surface-sunken'].flatMap((bg) => [
		['text', bg, 'text'],
		['text-muted', bg, 'text'],
		['accent', bg, 'text'], // links
		['success', bg, 'text'],
		['warning', bg, 'text'],
		['danger', bg, 'text'],
		['border', bg, 'ui'],
		['focus', bg, 'ui'],
	]),
	['on-accent', 'accent', 'text'],
	['on-accent', 'accent-hover', 'text'],
	['on-danger', 'danger', 'text'], // destructive buttons
	['on-danger', 'danger-hover', 'text'],
	['accent-soft-text', 'accent-soft', 'text'],
	['text', 'accent-soft', 'text'],
	['success', 'success-soft', 'text'],
	['warning', 'warning-soft', 'text'],
	['danger', 'danger-soft', 'text'],
	['text', 'success-soft', 'text'],
	['text', 'warning-soft', 'text'],
	['text', 'danger-soft', 'text'],
];

/** What can sit on the proposed overlay surface. */
export const proposedPairs = [
	...['text', 'text-muted', 'accent', 'success', 'warning', 'danger'].map((fg) => [fg, 'surface-overlay', 'text']),
	...['border', 'focus'].map((fg) => [fg, 'surface-overlay', 'ui']),
];

export const exempt = [['border-subtle', 'decorative divider; never the only cue (WCAG 1.4.11 exempt)']];
export { STEPS };
