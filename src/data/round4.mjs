// Round 4 – component variants offered per group. CSS: src/styles/variants/<group>/<key>.css.
export const groups = {
	button: {
		picked: {
			name: 'Picked – A with C\'s primary and delete',
			pitch: 'Locked 2026-12-20. A\'s outlined secondary and always-underlined links, C\'s weighted primary with a pressable edge, C\'s outlined delete. This is what design-system.css ships.',
		},
		A: {
			name: 'Solid & outline',
			pitch: 'One filled cobalt action; secondary actions are white with a grey outline; links always carry a 1px underline. The most familiar pattern, so nobody has to learn it.',
		},
		B: {
			name: 'Tonal',
			pitch: 'One filled action; secondary actions sit on a soft cobalt tint with no border; destructive actions start soft and turn red on hover. Fewer lines on screen, calmer forms.',
		},
		C: {
			name: 'Outline-led',
			pitch: 'A weighted primary with a pressable bottom edge; secondary actions are cobalt outlines; standalone links end in an arrow. Most "tactile", a little more visual weight.',
		},
	},
	field: {
		picked: {
			name: 'Picked – C, Guided',
			pitch: 'Locked 2026-12-20. Hint and error above the field, a red bar on a field in error, checkboxes and radios as full-width tiles in a group. This is what design-system.css ships.',
		},
		A: {
			name: 'Outlined',
			pitch: 'White boxes with a grey edge that turns cobalt on focus; hint and error sit under the field. The pattern everyone already knows, so the form never asks to be learned.',
		},
		B: {
			name: 'Filled',
			pitch: 'Soft grey wells with a bottom line; the field in focus lifts to the plain surface, and an error tints the whole well. Fewer outlines, so long forms look calmer.',
		},
		C: {
			name: 'Guided',
			pitch: 'Hint and error sit above the field, so they are read before typing; a red bar marks the whole field in error; checkboxes and radios become full-width tiles with a bigger target. Most helpful, takes more room.',
		},
	},
	card: {
		picked: {
			name: 'Picked – A with a coloured callout bar',
			pitch: 'Locked 2026-12-20. A\'s outlined cards and tinted callouts, plus a coloured bar on the callout\'s left edge (from B). This is what design-system.css ships.',
		},
		A: {
			name: 'Outlined & tinted',
			pitch: 'Cards are held by a thin grey edge and lift slightly on hover; callouts are a soft tint of their colour with no border. Quiet and familiar; the tint says how serious it is at a glance.',
		},
		B: {
			name: 'Raised & barred',
			pitch: 'Cards float on a soft shadow and rise on hover; callouts sit on the plain surface with a coloured bar on the left, the same mark a field in error carries. One visual language for "look here".',
		},
		C: {
			name: 'Sectioned',
			pitch: 'Cards split into a grey title band, a body and a footer band, and link cards end in an arrow; callouts are outlined in their colour. Most structured, best for dense dashboards; a little heavier.',
		},
	},
	table: {
		picked: {
			name: 'Picked – A, Lined',
			pitch: 'Locked 2026-12-20. Thin lines between rows, a firmer line under the header, no fills. This is what design-system.css ships.',
		},
		A: {
			name: 'Lined',
			pitch: 'Thin lines between rows and a firmer one under the header; no fills, so the table sits on the page like text. Lightest; the line guides the eye along each row.',
		},
		B: {
			name: 'Striped',
			pitch: 'No lines; a grey header band and every other row tinted. The eye follows a row by its band, which helps in wide tables; more grey on screen.',
		},
		C: {
			name: 'Contained',
			pitch: 'The table sits in a framed box with a small-caps header band; a selected row gets the accent bar on its edge, the same mark as fields and callouts. Reads as one object on a busy page.',
		},
	},
	tag: {
		picked: {
			name: 'Picked – A, Soft pills',
			pitch: 'Locked 2026-12-20. Rounded tags in a soft tint of their colour, filter chips that fill cobalt when on, cobalt count pills. This is what design-system.css ships.',
		},
		A: {
			name: 'Soft pills',
			pitch: 'Rounded tags in a soft tint of their colour; filter chips fill with cobalt when on; counts are small cobalt pills. Friendly and familiar; colour does most of the sorting.',
		},
		B: {
			name: 'Outlined labels',
			pitch: 'Square-cornered tags outlined in their colour on the plain surface, like a stamped label; filter chips turn tinted when on. Crisp, matches the 4px corners; a little busier in long lists.',
		},
		C: {
			name: 'Dot & text',
			pitch: 'Every tag is the same quiet grey chip with a coloured dot before the text, so words stay full-contrast and colour is never the only cue; chips gain a check mark when on. Calmest in long lists.',
		},
	},
	nav: {
		picked: {
			name: 'Picked – A with an ink line and grey fill',
			pitch: 'Locked 2026-12-20. A\'s white bar and underline shape; the current page is marked by a dark line and a grey fill, no cobalt (A1). This is what design-system.css ships.',
		},
		A: {
			name: 'Underline',
			pitch: 'A white bar with a thin bottom edge; the current page carries a cobalt line along the bar\'s edge, like a tab you stand on; the side nav marks it with a cobalt line on the left. Lightest, most familiar.',
		},
		A1: {
			name: 'A tweak – ink line + grey fill',
			pitch: 'A\'s white bar, but the current page is marked by a dark line (not cobalt) and a grey fill behind the item, in the header and the side nav (with the left line).',
		},
		A2: {
			name: 'A tweak – ink line only',
			pitch: 'A\'s white bar, the current page marked by a dark line only: no cobalt, no fill. For comparison with A1, to see what the fill adds.',
		},
		A3: {
			name: 'A tweak – grey line + grey fill',
			pitch: 'The softest marker: a mid-grey line and a grey fill. Calmest, but the current page is found a little more slowly.',
		},
		B: {
			name: 'Tinted pill',
			pitch: 'The header sits on the page colour; the current page is a soft cobalt pill and hover a grey one, the same mark in the header and the side nav. Easiest to spot; a little more colour.',
		},
		C: {
			name: 'Segmented',
			pitch: 'Links sit in a grey track and the current page is a raised white segment, like a switch set to one position; the side nav is the same track, vertical. Most contained; reads as a control more than as links.',
		},
	},
	tabs: {
		picked: {
			name: 'Picked – A, Line',
			pitch: 'Locked 2026-12-20. A thin rule under the row, the current tab marked by a dark line and a grey fill, like the navigation. This is what design-system.css ships.',
		},
		A: {
			name: 'Line',
			pitch: 'The same language as the navigation you picked: a thin rule under the row, the current tab marked by a dark line and a grey fill. Lightest; tabs and nav read as one family.',
		},
		B: {
			name: 'Enclosed',
			pitch: 'Folder tabs: the current tab is white and opens into a framed panel; the others sit back on grey. Strongest link between tab and panel; the heaviest on the page.',
		},
		C: {
			name: 'Segmented',
			pitch: 'A switch: a grey track with the current tab raised in white. Compact; best for two to five short views of the same data (table, chart, map), weaker for long labels.',
		},
	},
};
