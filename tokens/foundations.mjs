// Non-colour foundations. Values marked "interim" are placeholders until their round is decided.

export const font = {
	// interim – round 2 decides the pairing
	sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
	mono: 'ui-monospace, "Cascadia Mono", "SF Mono", Consolas, monospace',
};

// interim – round 2 decides the scale. [size, line-height]
export const text = {
	xs: ['0.8125rem', '1.4'],
	sm: ['0.875rem', '1.5'],
	base: ['1rem', '1.6'],
	lg: ['1.25rem', '1.45'],
	xl: ['1.5625rem', '1.3'],
	'2xl': ['1.953rem', '1.2'],
	'3xl': ['2.441rem', '1.1'],
};

export const weight = { regular: 400, medium: 500, semibold: 600, bold: 700 };

// interim – round 3 decides spacing, radius, elevation and motion
export const space = { 0: '0', 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 5: '1.5rem', 6: '2rem', 7: '3rem', 8: '4rem' };
export const radius = { sm: '0.25rem', md: '0.5rem', lg: '0.75rem', full: '9999px' };
export const shadow = {
	sm: '0 1px 2px rgb(0 0 0 / 0.06)',
	md: '0 1px 2px rgb(0 0 0 / 0.06), 0 4px 12px rgb(0 0 0 / 0.06)',
	lg: '0 2px 4px rgb(0 0 0 / 0.06), 0 12px 32px rgb(0 0 0 / 0.1)',
};
export const duration = { fast: '120ms', base: '200ms', slow: '320ms' };
export const easing = { standard: 'cubic-bezier(0.2, 0, 0, 1)', exit: 'cubic-bezier(0.4, 0, 1, 1)' };
