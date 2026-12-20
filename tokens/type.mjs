// Round 2 – type pairings. All fonts are SIL OFL, self-hosted from @fontsource-variable (latin subset),
// so design-system.css works offline and by double-click (fonts/ sits next to the CSS file).

const LATIN =
	'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

/** family name → package, file stem, weight range, has italic */
export const faces = {
	'Inter Variable': { pkg: 'inter', stem: 'inter-latin-wght', weights: '100 900', italic: true },
	'Atkinson Hyperlegible Next Variable': { pkg: 'atkinson-hyperlegible-next', stem: 'atkinson-hyperlegible-next-latin-wght', weights: '200 800', italic: true },
	'Atkinson Hyperlegible Mono Variable': { pkg: 'atkinson-hyperlegible-mono', stem: 'atkinson-hyperlegible-mono-latin-wght', weights: '200 800', italic: true },
	'Bricolage Grotesque Variable': { pkg: 'bricolage-grotesque', stem: 'bricolage-grotesque-latin-wght', weights: '200 800', italic: false },
	'Source Sans 3 Variable': { pkg: 'source-sans-3', stem: 'source-sans-3-latin-wght', weights: '200 900', italic: true },
	'JetBrains Mono Variable': { pkg: 'jetbrains-mono', stem: 'jetbrains-mono-latin-wght', weights: '100 800', italic: true },
};

const SANS_FALLBACK = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO_FALLBACK = 'ui-monospace, "Cascadia Mono", "SF Mono", Consolas, monospace';

export const pairings = {
	A: {
		name: 'Inter throughout',
		pitch: 'One family for headings, text and UI; JetBrains Mono for code. Familiar and invisible: the reader never notices the type, only the content. Tall x-height holds up at small UI sizes.',
		heading: 'Inter Variable',
		body: 'Inter Variable',
		mono: 'JetBrains Mono Variable',
		headingWeight: 650,
		headingTracking: '-0.02em',
	},
	B: {
		name: 'Atkinson Hyperlegible',
		pitch: 'Designed by the Braille Institute for low-vision readers: letters that are easy to confuse (I l 1, O 0, rn m) are pulled apart. The most human-centred story; slightly wider, so lines hold fewer words.',
		heading: 'Atkinson Hyperlegible Next Variable',
		body: 'Atkinson Hyperlegible Next Variable',
		mono: 'Atkinson Hyperlegible Mono Variable',
		headingWeight: 700,
		headingTracking: '-0.01em',
	},
	C: {
		name: 'Bricolage Grotesque + Source Sans 3',
		pitch: 'A characterful grotesque for headings, a quiet humanist sans for reading. The most distinctive identity for a portfolio; two families means one more thing to keep in balance.',
		heading: 'Bricolage Grotesque Variable',
		body: 'Source Sans 3 Variable',
		mono: 'JetBrains Mono Variable',
		headingWeight: 650,
		headingTracking: '-0.025em',
	},
};

/** Shared scale offered with every pairing: major third (×1.25), 16px base – perception-lab's scale. */
export const scale = {
	xs: ['0.8rem', '1.45'],
	sm: ['0.875rem', '1.5'],
	base: ['1rem', '1.6'],
	lg: ['1.25rem', '1.45'],
	xl: ['1.563rem', '1.3'],
	'2xl': ['1.953rem', '1.2'],
	'3xl': ['2.441rem', '1.1'],
};

export const stack = (family, kind) => `"${family}", ${kind === 'mono' ? MONO_FALLBACK : SANS_FALLBACK}`;

/** @font-face rules for the given families. base: URL prefix for the fonts folder ('fonts/' or '/fonts/'). */
export function fontFaces(families, base) {
	return [...new Set(families)]
		.flatMap((fam) => {
			const f = faces[fam];
			return (f.italic ? ['normal', 'italic'] : ['normal']).map(
				(style) => `@font-face {
  font-family: '${fam}';
  font-style: ${style};
  font-display: swap;
  font-weight: ${f.weights};
  src: url('${base}${f.stem}-${style}.woff2') format('woff2-variations');
  unicode-range: ${LATIN};
}`,
			);
		})
		.join('\n');
}

export function fontFiles(families) {
	return [...new Set(families)].flatMap((fam) => {
		const f = faces[fam];
		return (f.italic ? ['normal', 'italic'] : ['normal']).map((s) => ({
			from: `node_modules/@fontsource-variable/${f.pkg}/files/${f.stem}-${s}.woff2`,
			name: `${f.stem}-${s}.woff2`,
		}));
	});
}
