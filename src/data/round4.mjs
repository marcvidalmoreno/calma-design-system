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
	// Charts round (2026-12-22): four separate picks on one page, /rounds/charts/. 'now' = Calma before the round. Picked 2026-12-23: 1C, 2B, 3B, 4B.
	'chart-text': {
		now: { name: 'Before – text scales with the drawing', pitch: 'For comparison. 7 to 8px on a phone and about 18px on a desktop, from the same code.' },
		A: {
			name: 'Words outside the drawing',
			pitch: 'Names, values and axis labels are normal page text around the marks; only the bars and lines stretch. Long names wrap, bar names move beside the bars when there is room, and no script is needed. Cost: Calma gains two chart layouts (bar rows and a plot), and a new kind of chart needs its own.',
		},
		B: {
			name: 'Fixed size, scroll sideways',
			pitch: 'The chart keeps one width and slides under your finger on a phone. The least new code, and any drawing works. Cost: on a phone the ends of the bars and the latest months are off screen, so you compare from memory; on a desktop it leaves room unused.',
		},
		C: {
			name: 'Picked – Redraw at the real width',
			pitch: 'A small script measures the space and draws the chart again for it, so even the number of axis labels adapts. The most freedom. Cost: every chart needs drawing code instead of markup, Calma stops being only CSS, and without the script the space is empty.',
		},
	},
	'chart-scale': {
		A: { name: 'Words at the ends', pitch: 'Fewer, five steps, More. The quietest; you see the pattern, but only the table says what a colour is worth.' },
		B: { name: 'Picked – Words and values', pitch: 'The same bar, with the value where each step starts written under it. You see the pattern and can also read a rough amount from any cell. One extra line of small numbers.' },
		C: { name: 'The normal legend', pitch: 'No new part: one swatch and one range per step. The most exact, but the steps wrap onto several lines and read as separate categories instead of one scale.' },
	},
	'chart-other': {
		A: { name: 'Dark ink', pitch: 'The secondary text colour, as in the showcase. Easy to see, but in dark mode it is the brightest part of the chart, so the eye goes first to the least useful segment.' },
		B: { name: 'Picked – Mid grey', pitch: 'The grey of input edges. Clearly visible in both themes (3.8:1 or more against the card) and quieter than the leading series.' },
		C: { name: 'Pale grey', pitch: 'Steps back the furthest. Cost: under 3:1 against the card, so a thin segment can be missed.' },
	},
	'chart-mid': {
		now: { name: 'Before – pale fill', pitch: 'For comparison: 1.3:1 against the card in light, 1.6:1 in dark.' },
		A: { name: 'Thin edge', pitch: 'The same pale fill with a 1px grey edge, on the bar and in the legend. The edge is 3.8:1 or more in both themes, and the fill stays the weakest step.' },
		B: { name: 'Picked – One step stronger', pitch: 'A deeper grey, no edge. Simplest to draw. Cost: still around 2:1, and as strong as its neighbours, so "no opinion" weighs as much as a mild one.' },
		C: { name: 'Hollow', pitch: 'No fill, only the edge: colour means an opinion, empty means none. Clear idea, but an empty box can also read as missing data.' },
	},
	// Overlays round (2026-12-24): B21 plus four picks on one page, /rounds/overlays/. Each demo is a frame (src/pages/frames/).
	'overlay-surface': {
		now: { name: 'Before – same colour as a card', pitch: 'In dark mode the menu has exactly the colour of the card under it, and the page behind a dialog gets lighter instead of darker.' },
		A: { name: 'Picked – half a step lighter', pitch: 'In dark mode, things that float are half a step lighter than a card, with a clearer edge, and the page behind a dialog gets darker. Light mode does not change. All text and control edges on it pass the contrast check.' },
	},
	'overlay-dialog': {
		A: { name: 'Words only', pitch: 'A question, one sentence on what happens, two buttons. The least to read, so it suits small, common confirmations. Cost: you check what you are deleting from memory.' },
		B: { name: 'Picked, with C – Shows what goes', pitch: 'The item sits in a box between the question and the buttons, and the buttons get their own band. You recognise the item instead of recalling it, which catches a wrong click. Cost: taller, and every dialog needs that content.' },
		C: { name: 'Picked, with B – Weighted warning', pitch: 'A warning icon and a solid red button; on a phone it becomes a sheet at the bottom with full-width 44px buttons. The danger is clear before you read. Cost: loud if used often, and red pulls the eye to the risky button.' },
	},
	'overlay-toast': {
		A: { name: 'Inverted bar, corner', pitch: 'Dark on a light page, light on a dark one, at the bottom right. The strongest contrast, so it is noticed at the edge of sight. Several stack up. Cost: the heaviest block on a calm page.' },
		B: { name: 'Picked – Callout card, corner', pitch: 'The callout you already have, floating: a coloured bar, an icon and room for a second line. One visual language for "this happened". Cost: quieter, so easier to miss on a wide screen.' },
		C: { name: 'One at a time, centre', pitch: 'An inverted bar at the bottom centre, closer to where you look. Older messages wait behind it with a count, so none is lost. Covers the least. Cost: an older Undo is one or more clicks away.' },
	},
	'overlay-menu': {
		A: { name: 'Plain words', pitch: 'A short list with the risky action last, in red. The quietest and the least to build. Cost: only colour and position set the risky action apart.' },
		B: { name: 'Picked, with C – Icons and a divider', pitch: 'An icon before each action and a line before the risky one. Faster to find once you know the icons. Cost: every action needs an icon, and Calma has no icon rules yet.' },
		C: { name: 'Picked, with B – Names the row', pitch: 'The menu starts with the name of the row, that row stays tinted, and a line separates the risky action. The menu covers the rows below, so this shows who you are acting on. Cost: one line taller.' },
	},
	'overlay-tooltip': {
		A: { name: 'Inverted label, below', pitch: 'A small dark label (light in dark mode) under the button. The familiar look; its contrast makes a tiny text easy to find. Cost: the pointer can cover part of it.' },
		B: { name: 'Quiet label, above', pitch: 'The same surface and edge as the menu, above the button, where the pointer never covers it. Calmest. Cost: it stands out less.' },
		C: { name: 'Picked – Name and one line', pitch: 'The inverted label, plus one short line on what the button does. Helps the first time. Cost: more to read every time, and touch users never see that line, so nothing vital can go there.' },
	},
};
