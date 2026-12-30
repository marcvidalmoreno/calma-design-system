// Round 3 – spacing, radius, elevation, motion. Offered as three coherent "feels":
// mixing a soft radius with snappy motion or heavy shadows with tight density reads as inconsistent.

/** 4px grid, shared by every variant: steps are what designers and code both count in. */
export const space = {
	0: '0', 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 5: '1.25rem', 6: '1.5rem',
	8: '2rem', 10: '2.5rem', 12: '3rem', 16: '4rem',
};

export const variants = {
	A: {
		name: 'Crisp & compact',
		pitch: 'Small radii, flat surfaces held by borders, quick motion. Dense screens (dashboards, tables) stay scannable; least decoration, so the content carries the hierarchy.',
		control: { height: '2rem', padX: '0.75rem', gap: '0.5rem' },
		cardPad: '1rem',
		radius: { sm: '0.25rem', md: '0.375rem', lg: '0.5rem', full: '9999px' },
		shadow: {
			1: '0 1px 1px rgb(0 0 0 / 0.04)',
			2: '0 2px 6px rgb(0 0 0 / 0.08)',
			3: '0 8px 20px rgb(0 0 0 / 0.12)',
		},
		duration: { fast: '90ms', base: '140ms', slow: '220ms' },
		easing: { standard: 'cubic-bezier(0.2, 0, 0, 1)', enter: 'cubic-bezier(0, 0, 0, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' },
	},
	B: {
		name: 'Balanced',
		pitch: 'Medium radii, a soft lift on raised surfaces, unhurried but brisk motion. Works for docs, forms and portfolio pages alike; the default most readers find "just right".',
		control: { height: '2.25rem', padX: '0.875rem', gap: '0.5rem' },
		cardPad: '1.25rem',
		radius: { sm: '0.375rem', md: '0.5rem', lg: '0.75rem', full: '9999px' },
		shadow: {
			1: '0 1px 2px rgb(0 0 0 / 0.05), 0 1px 3px rgb(0 0 0 / 0.04)',
			2: '0 2px 4px rgb(0 0 0 / 0.05), 0 6px 16px rgb(0 0 0 / 0.08)',
			3: '0 4px 8px rgb(0 0 0 / 0.06), 0 16px 40px rgb(0 0 0 / 0.14)',
		},
		duration: { fast: '120ms', base: '180ms', slow: '280ms' },
		easing: { standard: 'cubic-bezier(0.2, 0, 0, 1)', enter: 'cubic-bezier(0, 0, 0, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' },
	},
	C: {
		name: 'Soft & roomy',
		pitch: 'Large radii, generous padding, diffuse shadows and gentle motion. Calm and friendly; costs screen space, so dense data needs more scrolling.',
		control: { height: '2.5rem', padX: '1rem', gap: '0.75rem' },
		cardPad: '1.5rem',
		radius: { sm: '0.5rem', md: '0.75rem', lg: '1rem', full: '9999px' },
		shadow: {
			1: '0 1px 3px rgb(0 0 0 / 0.05), 0 4px 12px rgb(0 0 0 / 0.04)',
			2: '0 4px 10px rgb(0 0 0 / 0.06), 0 12px 28px rgb(0 0 0 / 0.08)',
			3: '0 8px 16px rgb(0 0 0 / 0.08), 0 24px 56px rgb(0 0 0 / 0.16)',
		},
		duration: { fast: '150ms', base: '240ms', slow: '380ms' },
		easing: { standard: 'cubic-bezier(0.3, 0, 0, 1)', enter: 'cubic-bezier(0.05, 0.7, 0.1, 1)', exit: 'cubic-bezier(0.3, 0, 0.8, 0.15)' },
	},
};

/** CSS declarations for one variant (no selector). */
export function shapeDecls(v, indent = '  ') {
	const lines = [];
	for (const [k, val] of Object.entries(v.radius)) lines.push(`--ds-radius-${k}: ${val};`);
	for (const [k, val] of Object.entries(v.shadow)) lines.push(`--ds-shadow-${k}: ${val};`);
	for (const [k, val] of Object.entries(v.duration)) lines.push(`--ds-duration-${k}: ${val};`);
	for (const [k, val] of Object.entries(v.easing)) lines.push(`--ds-ease-${k}: ${val};`);
	lines.push(`--ds-control-height: ${v.control.height};`, `--ds-control-pad-x: ${v.control.padX};`, `--ds-control-gap: ${v.control.gap};`, `--ds-card-pad: ${v.cardPad};`);
	// Touch size: 44px is the minimum touch target (WCAG 2.5.5 / Apple HIG), the same in every feel.
	lines.push('--ds-control-height-lg: 2.75rem;', '--ds-control-pad-x-lg: 1rem;');
	// The build also gives --ds-control-height this value under (pointer: coarse), so controls grow by themselves on touch.
	// Edge and press shadows for buttons (round 4a): the same in every feel. The soft edge uses the border colour, so it shows in dark too.
	lines.push('--ds-shadow-edge: inset 0 -2px 0 rgb(0 0 0 / 0.22);', '--ds-shadow-edge-soft: inset 0 -1px 0 var(--ds-color-border);', '--ds-shadow-pressed: inset 0 1px 2px rgb(0 0 0 / 0.28);', '--ds-shadow-pressed-soft: inset 0 1px 2px rgb(0 0 0 / 0.12);');
	return lines.map((l) => indent + l).join('\n');
}
