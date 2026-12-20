// Every token found in the three source projects (read 2026-12-20).
// role: the job the token does, so tokens from different sources line up in one row.
export const sources = {
	v1: { name: 'claude-ui-design-system-v1', file: 'index.html (lines 9–18)' },
	dash: { name: 'claude-dashboard', file: 'index.html (lines 9–18)' },
	lab: { name: 'perception-lab', file: 'src/index.css (lines 13–60)' },
};

/** Colour rows: role → per source { token, light, dark }. null = source has no such token. */
export const colours = [
	{ role: 'Page background', v1: ['--bg', '#faf9f6', '#1d1d1b'], dash: ['--bg', '#f6f5f2', '#1a1918'], lab: ['--color-paper', '#f7f5f0', null] },
	{ role: 'Card / surface', v1: ['--surface', '#ffffff', '#262624'], dash: ['--card', '#ffffff', '#242321'], lab: ['--color-surface', '#ffffff', null] },
	{ role: 'Sunken / second surface', v1: ['--surface-2', '#f3f1ec', '#30302d'], dash: ['--bar', '#e9e6e0', '#3a3835'], lab: ['--color-sunken', '#eeebe3', null] },
	{ role: 'Body text', v1: ['--text', '#1f1e1c', '#eceae4'], dash: ['--ink', '#1f1e1c', '#ecebe8'], lab: ['--color-ink', '#1c2427', null] },
	{ role: 'Secondary text', v1: ['--text-2', '#5f5e5a', '#b4b2a9'], dash: ['--muted', '#6b6862', '#a29f99'], lab: ['--color-muted', '#4b5659', null] },
	{ role: 'Muted / tertiary text', v1: ['--muted', '#888780', '#888780'], dash: null, lab: null },
	{ role: 'Divider (decorative)', v1: ['--border', 'rgba(31,30,28,.12)', 'rgba(255,255,255,.12)'], dash: ['--line', '#e6e3dd', '#383632'], lab: ['--color-line', '#d9d4c9', null] },
	{ role: 'Control border', v1: ['--border-strong', 'rgba(31,30,28,.24)', 'rgba(255,255,255,.24)'], dash: null, lab: ['--color-edge', '#847f73', null] },
	{ role: 'Accent (links, primary)', v1: ['--accent', '#185fa5', '#85b7eb'], dash: ['--accent', '#b5562f', '#e08a5f'], lab: ['--color-accent', '#1d5b6e', null] },
	{ role: 'Accent, hover/strong', v1: null, dash: null, lab: ['--color-accent-strong', '#143f4d', null] },
	{ role: 'Accent tint background', v1: ['--accent-bg', '#e6f1fb', '#0c447c'], dash: ['--accent-soft', '#f6e7df', '#3a2a22'], lab: ['--color-accent-soft', '#dcebee', null] },
	{ role: 'Brand warm (clay)', v1: ['--clay', '#c96442', '#f0997b'], dash: null, lab: ['--color-warm', '#a3461f', null] },
	{ role: 'Brand warm tint', v1: ['--clay-bg', '#faece7', '#4a1b0c'], dash: null, lab: ['--color-warm-soft', '#f5e1d6', null] },
	{ role: 'Focus ring', v1: null, dash: null, lab: ['--color-focus', '#b8500f', null] },
	{ role: 'Success', v1: ['--ok', '#3b6d11', '#97c459'], dash: ['--good', '#2f7a52', '#6cc495'], lab: null },
	{ role: 'Success tint', v1: ['--ok-bg', '#eaf3de', '#173404'], dash: ['--good-soft', '#e3f1e8', '#1f3329'], lab: null },
	{ role: 'Warning', v1: ['--warn', '#854f0b', '#ef9f27'], dash: ['--warn', '#9a6a00', '#e2b84f'], lab: null },
	{ role: 'Warning tint', v1: ['--warn-bg', '#faeeda', '#412402'], dash: ['--warn-soft', '#f8eed3', '#3a3220'], lab: null },
	{ role: 'Data series 1', v1: null, dash: null, lab: ['--color-data-1', '#00789e', null] },
	{ role: 'Data series 2', v1: null, dash: null, lab: ['--color-data-2', '#b4491c', null] },
];

/** Non-colour rows. */
export const other = [
	{ role: 'Sans font', v1: ['--sans', 'system-ui, "Segoe UI", Roboto, sans-serif'], dash: null, lab: ['--font-sans', "'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"] },
	{ role: 'Serif font', v1: ['--serif', 'Georgia, "Times New Roman", serif'], dash: null, lab: null },
	{ role: 'Mono font', v1: ['--mono', 'ui-monospace, "Cascadia Code", Consolas, monospace'], dash: null, lab: ['--font-mono', "ui-monospace, 'Cascadia Mono', 'SF Mono', Consolas, monospace"] },
	{ role: 'Type scale', v1: null, dash: null, lab: ['--text-xs … --text-3xl', '0.8 / 0.9 / 1 / 1.25 / 1.563 / 1.953 / 2.441rem (major third ×1.25 above base)'] },
	{ role: 'Line heights', v1: null, dash: null, lab: ['--text-*--line-height', '1.4 / 1.5 / 1.6 / 1.45 / 1.3 / 1.2 / 1.1'] },
	{ role: 'Spacing unit', v1: null, dash: ['--gap', '18px'], lab: ['--spacing', '0.25rem (4px grid)'] },
	{ role: 'Radius', v1: ['--radius', '8px'], dash: ['--radius', '14px'], lab: ['--radius-sm/md/lg/full', '4px / 8px / 14px / 9999px'] },
	{ role: 'Shadow', v1: null, dash: null, lab: ['--shadow-card', '0 1px 2px rgb(28 36 39/.06), 0 2px 8px rgb(28 36 39/.05)'] },
	{ role: 'Dark theme', v1: ['@media prefers-color-scheme', 'full dark set'], dash: ['@media prefers-color-scheme', 'full dark set'], lab: null },
	{ role: 'Reduced motion', v1: null, dash: null, lab: ['@media prefers-reduced-motion', 'turns transitions off'] },
];

/** Where the sources disagree, and what the system does about it. */
export const clashes = [
	['Accent hue', 'Three different accents: v1 blue #185fa5, dashboard clay #b5562f, perception-lab teal #1d5b6e. Clay is Anthropic’s brand colour.', 'Round 1 picks one non-clay accent.'],
	['Brand warm vs accent', 'v1 keeps clay as a second brand colour next to a blue accent; two "important" colours compete for attention.', 'One accent only. Warm lives in the neutrals instead.'],
	['Neutral temperature', 'v1 and dashboard use warm greys (hue ≈ 80); perception-lab text is cool blue-grey #1c2427.', 'Round 1 variants differ in neutral warmth.'],
	['Muted text contrast', 'v1 --muted #888780 on --bg is 3.4:1, below the 4.5:1 text minimum.', 'Every text role must pass 4.5:1 (npm run check:contrast).'],
	['Borders as alpha', 'v1 borders are rgba overlays; their contrast changes with whatever is behind them, so it cannot be checked.', 'Solid colours only; decorative and control borders split into two roles.'],
	['Radius', '8px (v1), 14px (dashboard), 4/8/14px scale (perception-lab).', 'Round 3 decides one scale.'],
	['Type', 'System sans + Georgia serif (v1), Inter (perception-lab). A serif display face reads as Anthropic’s look.', 'Round 2: pairings move away from the serif; one uses Inter.'],
	['Dark theme', 'v1 and dashboard have one; perception-lab has none.', 'Every semantic role has a light and a dark value.'],
	['Naming', '--text / --ink / --color-ink for the same job.', 'One scheme: --ds-color-<role> for roles, --ds-<ramp>-<step> for primitives.'],
	['Missing from the brief', 'The brief lists a serif stack and a weight scale in perception-lab; neither exists there.', 'Noted; the weight scale is new in tokens/foundations.mjs.'],
];
