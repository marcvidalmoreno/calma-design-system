# Decisions

One entry per round: the variants offered, the pick in Marc's own words, and why it holds up.
Undo a pick: change the value in `tokens/config.mjs` and add a new entry here; never edit an old one.

## Round 1 – colour

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/colour/`, source: `tokens/colour.mjs`):
  - **A – Paper & teal:** warm paper neutrals (hue 80), deep sea-teal accent (hue 205).
  - **B – Stone & cobalt:** near-neutral stone greys (hue 85, low chroma), saturated cobalt accent (hue 262).
  - **C – Sand & plum:** sandier, warmer neutrals (hue 70), muted plum accent (hue 340).
- **Shared:** status hues green 150 / amber 70 / red 27; all pairs pass WCAG AA in light and dark.
- **Pick (Marc, 2026-12-20):** "B – Stone & cobalt" (chosen from the three options, no tweak).
- **Why it holds up:** near-neutral greys leave the cobalt as the only saturated colour on screen, so attention goes
  to the one primary action (pre-attentive pop-out on hue and chroma). Blue keeps continuity with v1's accent while
  moving away from Anthropic's clay. Lowest light text pair 5.0:1, lowest UI 3.4:1; dark 8.1:1 / 3.8:1.
- **Active in:** `tokens/config.mjs` → `colourVariant: 'B'`.

## Round 2 – type

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/type/`, source: `tokens/type.mjs`), all sans-serif, all SIL OFL, self-hosted:
  - **A – Inter throughout:** Inter for headings, text and UI (headings 650, −0.02em); JetBrains Mono for code.
  - **B – Atkinson Hyperlegible:** Atkinson Hyperlegible Next for headings (700, −0.01em) and text; Atkinson Hyperlegible Mono for code.
  - **C – Bricolage + Source Sans 3:** Bricolage Grotesque headings (650, −0.025em), Source Sans 3 text, JetBrains Mono code.
- **Shared scale:** major third ×1.25 from 16px: xs 0.8 · sm 0.875 · base 1 · lg 1.25 · xl 1.563 · 2xl 1.953 · 3xl 2.441rem.
- **Pick (Marc, 2026-12-20):** "B – Atkinson Hyperlegible" (chosen from the three options, no tweak; scale kept at ×1.25).
- **Why it holds up:** letterforms that are easy to confuse (I l 1, O 0, rn m) are pulled apart, which lowers
  misreading at small sizes and for low-vision readers: legibility as a design value, not an add-on. One family plus
  its matching mono keeps the voice consistent; the wider set is offset by the 64ch measure.
- **Active in:** `tokens/config.mjs` → `typePairing: 'B'`.

## Round 3 – spacing, radius, elevation, motion

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/shape/`, source: `tokens/shape.mjs`), offered as whole "feels" because the four are
  perceived together. Shared: 4px spacing grid (`space-1` 4px … `space-16` 64px).
  - **A – Crisp & compact:** radius 4 / 6 / 8px, flat surfaces held by borders with faint shadows, 32px controls,
    16px card padding, motion 90 / 140 / 220ms.
  - **B – Balanced:** radius 6 / 8 / 12px, soft lift, 36px controls, 20px card padding, motion 120 / 180 / 280ms.
  - **C – Soft & roomy:** radius 8 / 12 / 16px, diffuse shadows, 40px controls, 24px card padding, motion 150 / 240 / 380ms.
- **Motion rule (all):** enter curve on open, exit curve on close; `prefers-reduced-motion` sets every duration to 0.
- **Pick (Marc, 2026-12-20):** "A – Crisp & compact" (chosen from the three options, no tweak).
- **Why it holds up:** borders and small radii keep structure without decoration, so hierarchy comes from type and
  the single cobalt accent. Dense layouts stay scannable (more rows per screen, shorter eye travel). Fast motion
  confirms an action without making the reader wait: under ~200ms a change reads as instant cause → effect.
  Trade-off to watch: 32px controls are below the 44px touch target, so touch layouts need the larger size
  (round 4 adds a `lg` control size).
- **Active in:** `tokens/config.mjs` → `shapeVariant: 'A'`.

## Name

- **Pick (Marc, 2026-12-20):** "Calma" ("calm" in Catalan, Spanish and Italian). Folder stays `design-system`, CSS prefix stays `--ds-` / `.ds`.

## Round 4a – button and link

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/button/`, source: `src/styles/variants/button/`):
  - **A – Solid & outline:** filled cobalt primary, white secondary with grey outline, solid red danger; links always 1px underlined.
  - **B – Tonal:** filled primary, secondary on a soft cobalt tint with no border, danger soft until hover; quieter underline.
  - **C – Outline-led:** primary with a pressable bottom edge, cobalt-outline secondary and danger, standalone links end in an arrow.
- **Shared:** 32px default, 44px `lg` (`--ds-control-height-lg`, new touch size), icon-only square, loading keeps the label and adds a spinner, disabled uses sunken surface. New colour roles `danger-hover` and `on-danger` (contrast-checked).
- **Pick (Marc, 2026-12-20):** "A option with the weighted primary with a pressable bottom edge from C".
- **Why it holds up:** the familiar outline pattern costs nobody any learning, and the weighted primary adds a
  physical affordance (a raised edge reads as "pressable") only where it matters, so the one primary action pops
  further from its outlined neighbours. Always-underlined links never rely on colour alone (WCAG 1.4.1).
- **Active in:** `src/styles/components/button.css`.

## Round 4a – tweak

- **Pick (Marc, 2026-12-20):** "can we have the delete actions more like on C than A? (outline)".
- **Change:** `.ds-btn--danger` is now a red outline with red text, filling with the soft red on hover (C's rule).
- **Why it holds up:** a solid red block competed with the cobalt primary for first glance; the outline keeps the
  warning colour while leaving the primary as the one filled action, so destructive actions are recognised but not invited.
- **Active in:** `src/styles/components/button.css`.
- **Tweak 2 (Marc, 2026-12-20):** "can you also add on hover underlining the link text in the state used by Skip?" →
  the ghost button keeps A's grey hover fill and also underlines its label (from C). Two cues instead of one: the
  fill says "this is a target", the underline says "this is text you can act on", which helps where the grey fill is faint.
- **Tweak 3 (Marc, 2026-12-22):** "should the default white button have also same type of border?" Offered: A – flat (as it
  was), B – soft edge, C – the primary's own edge. **Pick:** "B".
  - **Change:** `.ds-btn--secondary` has a bottom edge 1px thicker, in the border colour (`--ds-shadow-edge-soft`, `tokens/shape.mjs`).
  - **Why it holds up:** both buttons now look pressable and of one family, while fill, colour and the 2px edge still put the
    primary first. C's edge is a transparent black, so it almost disappeared on the dark theme; the border colour shows in both.

## Round 4b – input, select, checkbox, radio

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/field/`, source: `src/styles/variants/field/`):
  - **A – Outlined:** white boxes with a grey edge that turns cobalt on focus; hint and error under the field; classic checkboxes.
  - **B – Filled:** grey wells with a bottom line; the focused field lifts to the surface; an error tints the whole well.
  - **C – Guided:** hint and error above the field; a red bar marks a field in error; checkboxes and radios become full-width tiles in a group.
- **Shared:** label above, inputs at 16px text (no iOS zoom on focus), 32px default and 44px `lg`, custom select chevron and
  checkbox/radio marks drawn in CSS (no images, no hex), states empty, hover, focus, filled, disabled, read-only, error, mixed.
- **Pick (Marc, 2026-12-20):** "C – Guided" (chosen from the three options, no tweak).
- **Why it holds up:** a hint read before typing prevents the error instead of explaining it afterwards; the error message
  sits where the eye already is, and the red bar marks the whole field, so it is found while scanning a long form and does
  not rely on the red border alone. Tiles turn the whole option row into the target (Fitts's law), which also helps touch.
  Trade-off: more vertical room per field. Markup keeps label, field, hint, error (CSS `order` sets the visual order);
  tie hint and error to the field with `aria-describedby`.
- **Active in:** `src/styles/components/field.css`.


## Round 4c – card and callout

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/card/`, source: `src/styles/variants/card/`):
  - **A – Outlined & tinted:** cards held by a thin grey edge that darkens and lifts on hover; callouts a soft tint, no border.
  - **B – Raised & barred:** cards on a soft shadow that rise on hover, title underline only on hover; callouts white with a coloured left bar.
  - **C – Sectioned:** cards split into a grey title band, body and footer band, link cards end in an arrow; callouts outlined in their colour.
- **Shared:** whole-card link = one real link in the title stretched over the card (screen readers hear one link), focus ring on
  the whole card, empty card (what is missing + next step), loading card with skeleton bars in the content's shape;
  callouts info / success / warning / danger, optional title, actions and dismiss button. Tokens only, existing contrast pairs.
- **Pick (Marc, 2026-12-20):** "A with left colored border in the callout alerts".
- **Why it holds up:** a thin edge groups the card's content (common region) without adding weight, so the page's hierarchy
  still comes from type and the one cobalt action; the always-underlined card title keeps the link rule. The callout says
  how serious it is twice: the tint fills the area, and the coloured bar gives a sharp leading edge the eye catches while
  scanning – the same mark a field in error carries (4b), so "coloured bar = look here" is learned once.
- **Active in:** `src/styles/components/card.css` (holds card, callout and `.ds-skeleton`).

## Round 4d – table

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/table/`, source: `src/styles/variants/table/`):
  - **A – Lined:** thin lines between rows, a firmer line under the header, no fills.
  - **B – Striped:** no lines, a grey header band and every other row tinted.
  - **C – Contained:** a framed box with a small-caps header band; a selected row gets the accent bar on its edge.
- **Shared:** `.ds-table-wrap` scrolls sideways inside its frame (focusable region, so keyboard users can scroll it),
  caption as the table's name, numbers in fixed-width digits aligned right (`.ds-num`), sortable headers are real buttons
  with `aria-sort` on the `th`, row selection styled from the row's checkbox (no extra class), row hover, empty row with
  reason and next step, loading rows with skeleton bars.
- **Pick (Marc, 2026-12-20):** "A – Lined" (chosen from the three options, no tweak).
- **Why it holds up:** the fewest marks that still guide the eye along a row: one thin line per row, a firmer line to
  split header from data. No bands or frames compete with the content, so the numbers and names carry the weight and the
  table reads like the text around it. Hover and selection add a tint only when the user acts.
- **Active in:** `src/styles/components/table.css`.

## Round 4e – tag and badge

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/tag/`, source: `src/styles/variants/tag/`):
  - **A – Soft pills:** rounded tags in a soft tint of their colour; filter chips fill cobalt when on; cobalt count pills.
  - **B – Outlined labels:** square-cornered tags outlined in their colour on white; filter chips tinted when on; tinted counts.
  - **C – Dot & text:** one grey chip for all, colour in a dot before the text; filter chips gain a check mark; dark counts.
- **Shared:** 24px tags (filter chips meet the WCAG 2.5.8 minimum target), tones neutral / accent / success / warning / danger
  on existing contrast-checked pairs, filter chips are buttons with `aria-pressed`, removable tags hold a real remove button
  with its own label, `.ds-tag-list` for a row of tags, `.ds-badge` count and `.ds-badge--dot`; a badge on the primary button
  inverts so it stays visible. Neutral tags use the divider grey so they still show on the dark background.
- **Pick (Marc, 2026-12-20):** "A – Soft pills" (chosen from the three options, no tweak).
- **Why it holds up:** a soft tint is sorted by the eye before the word is read (pre-attentive colour), while the round
  shape keeps tags apart from the 4px-cornered buttons, so a label is not mistaken for an action. A chip that fills solid
  cobalt when on gives the strongest possible "this filter is active" signal, the same fill as the one primary action.
  Trade-off: colour carries the sorting, so the tag text must always name the status (never colour alone).
- **Active in:** `src/styles/components/tag.css`. Shape changed on 2026-12-23: see "Compact tags".

## Round 4f – header and navigation

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/nav/`, source: `src/styles/variants/nav/`):
  - **A – Underline:** white bar, thin bottom edge, cobalt line under the current page; side nav with a cobalt left line.
  - **B – Tinted pill:** header on the page colour, current page a soft cobalt pill, hover a grey pill.
  - **C – Segmented:** links in a grey track, current page a raised white segment.
- **Shared:** `aria-current="page"`, nav links as `.ds-nav-link` (no underline: navigation is identified by its place, not
  by colour), the header is a size container that folds the nav behind a real Menu button (`aria-expanded`) below 46rem of
  its own width, 44px rows when folded, `.ds-sidenav` with a heading. Round pages now use a 64rem column (demo site only).
- **Marc's feedback (2026-12-20):** "I prefer A in general but – not like blue cobalt combination in here – I prefer also
  background color (or at least see it in action to compare) in the active item (together with the left border)".
  Offered A1 ink line + grey fill, A2 ink line only, A3 grey line + grey fill.
- **Pick (Marc, 2026-12-20):** "A1 – Ink line + grey fill".
- **Why it holds up:** two cues for "you are here" (a line and a fill) make the current page findable in a glance without
  colour, and keeping cobalt out of the navigation saves it for actions and links, so cobalt keeps meaning "you can act
  here". The dark line also separates "current" (ink) from "hover" (grey) by contrast alone. The keyboard focus ring stays
  cobalt for visibility.
- **Active in:** `src/styles/components/nav.css`.

## Round 4g – tabs

- **Date offered:** 2026-12-20
- **Variants** (page: `/rounds/tabs/`, source: `src/styles/variants/tabs/`):
  - **A – Line:** a thin rule under the row; the current tab marked by a dark line and a grey fill (the 4f nav language).
  - **B – Enclosed:** folder tabs; the current tab is white and opens into a framed panel.
  - **C – Segmented:** a grey track with the current tab raised in white.
- **Shared:** ARIA tabs pattern (`role="tablist"`/`tab`/`tabpanel`, `aria-selected`, only the selected tab in the Tab order,
  arrow keys handled by the page script), one font weight for all tabs so the row never shifts, counts as `.ds-badge`,
  disabled tab, empty and loading panels, the tab row scrolls sideways when it does not fit.
- **Pick (Marc, 2026-12-20):** "A – Line" (chosen from the three options, no tweak).
- **Why it holds up:** tabs and navigation now share one mark for "current" (dark line + grey fill), so it is learned once
  and never confused with an action (cobalt). The light rule keeps the panel part of the page instead of boxing it in,
  which suits views of the same content. Trade-off: the tab-to-panel link relies on proximity rather than a frame, so keep
  the panel directly under the tabs.
- **Active in:** `src/styles/components/tabs.css`.

## Round 1b – neutral warmth

- **Date offered:** 2026-12-20
- **Why a round:** next to an Anthropic-style design file, B's stone neutrals read as too grey.
- **Variants** (page: `/rounds/warmth/`, source: `tokens/colour.mjs`), only the neutrals change; all keep B's cobalt
  accent (hue 262) and the status hues:
  - **B0 – Stone (today):** hue 85, chroma 0.005.
  - **B1 – Warm stone:** hue 80, chroma 0.008 (round 1's A neutrals, now with cobalt).
  - **B2 – Paper:** hue 75, chroma 0.012.
- **Pick (Marc, 2026-12-21):** "B1 Warm stone" (chosen from the three options, no tweak).
- **Why it holds up:** a small step in warmth makes surfaces feel softer and less clinical without becoming a colour of
  their own, so cobalt stays the only saturated hue and keeps its "you can act" pop-out. B1 avoids B2's brown cast in
  dark mode. Contrast is unchanged in practice: lowest light text 5.02:1, UI 3.34:1; dark 8.07:1 / 3.84:1.
- **Active in:** `tokens/config.mjs` → `colourVariant: 'B1'` (replaces round 1's `'B'`).

## Showcase decisions – fixes and next rounds

- **Date:** 2026-12-22. Source: `docs/showcase-findings.md`.
- **Fixed without a round (Marc's pick, all six):**
  - B2: `.ds-table-wrap` is positioned, so a hidden label no longer widens the page (`table.css`).
  - B3: the callout bar and close button mirror in right-to-left text (`card.css`).
  - B4: dark tokens apply to screens only, so print is always light (`scripts/build-css.mjs`).
  - B5: a chart's closed data table prints (`layout.css`; needs a browser with `::details-content`).
  - B7: the stat value steps down in a tile up to 12rem of inner width, so 7 digits stay on one line (`data.css`).
  - B13: unknown progress shows stripes over the whole track, with or without motion (`data.css`).
- **Fixed after that (Marc: "Fix them"):**
  - B17: `hidden` hides every Calma part (`layout.css`).
  - B18: a hidden error no longer draws the fieldset's red bar (`field.css`).
  - B19: the current-page line of the side and folded nav mirrors in right-to-left text (`nav.css`).
- **Rounds, in Marc's order:** Charts, Overlays, Wayfinding, Data display, Layout, Sortable list.
- **Undo:** revert the two "Fix pass" commits.

## Charts round – chart text, scale legend, "Other", midpoint

- **Date offered:** 2026-12-23. Page: `/rounds/charts/`, source: `src/styles/variants/chart-*/`.
- **Why a round:** the showcase found chart text at about 7px on a phone (B1), no legend for "how much" (P13, B10), no
  colour for "Other" (P12) and a midpoint that almost disappears (B14).
- **Picks (Marc, 2026-12-23, chosen from the options, no tweak and no reason given):**
  1. Chart text: "1C Redraw by script" (the recommendation was 1A, words outside the drawing).
  2. Scale legend: "2B Words and values".
  3. "Other" colour: "3B Mid grey".
  4. Midpoint: "4B One step stronger" (the recommendation was 4A, a thin edge).
- **Why it holds up:**
  - 1C: text keeps one size on every screen, and the chart can also adapt what it says (fewer labels, shorter names). Any
    kind of chart works, so a new kind needs no new Calma layout. Trade-off: Calma is no longer only CSS, each chart is a
    small function instead of markup, and without the script the box is empty; the table and a `<noscript>` line cover that.
  - 2B: the joined bar reads as one scale, and the values let you read a rough amount from any cell.
  - 3B: 3:1 or more in both themes, and quieter than the leading series, so the eye does not start at the leftovers.
  - 4B: nothing extra to draw, and the segment is visible in both themes. Trade-off: about 2:1 on the card, under 3:1, and
    as strong as its neighbours, so "Neither" weighs as much as a mild answer. The legend and the table carry the value.
- **Came with it:** step classes `ds-seq-1..5` and `ds-div-1..7`; legend swatches, the scale legend, progress and meter now
  print (they were missing on paper); steps keep their colour in forced-colours mode.
- **Active in:** `src/scripts/calma-charts.js`, `src/styles/components/data.css`, `tokens/chart.mjs`.
- **Undo:** revert the "Charts round" build commit.

## Compact tags – lower, more rectangular tags

- **Date:** 2026-12-23. Sample page: `~/Claude/pages/2026-12-23-calma-compact-tags.html` (outside the repo).
- **Why:** Marc disliked the pills on a real page: "could they have less heigth and be more rectangular (not loosing the
  border-radius)". Read-only tags measured 31px, not the intended 24px: padding and border were added on top of the
  minimum height. In 16px text they pushed the lines from 25.6px to as much as 31px apart.
- **Options (all with 4px corners):** A – Low (20px, regular weight; the recommendation), B – Lowest (18px, tighter sides,
  regular weight), C – Low and firmer (20px, medium weight).
- **Pick (Marc, 2026-12-23):** "C – Low and firmer" (no tweak and no reason given). It replaces the shape of 4e's
  "A – Soft pills"; the colours stay.
- **Came with it:** filter chips and removable tags are 24px (WCAG 2.5.8); filter chips take the button's 6px corners.
- **Why it holds up:** the tag fits inside a line of text, so lines keep an even rhythm, and table rows with a tag drop from
  48px to 38.5px. Medium weight keeps small coloured text firm, in dark mode too. Height and edge now say "you can click
  this", instead of roundness. Trade-off: the highlight tag (`--accent`) also has an edge, so it sits closer to a filter
  chip than before; only its height and corners tell them apart.
- **Unchanged:** `.ds-badge` stays a round count bubble; next to rectangular tags it reads as a different thing.
- **Active in:** `src/styles/components/tag.css`.
- **Undo:** revert the "Compact tags" commit, then run `npm run tokens`.

## Projects update themselves

- **Date:** 2026-12-23. **Why:** a page kept showing the old tags because its project has its own copy of the CSS. Marc: "it
  shouldn't be done by hand".
- **Choice:** pushing `master` updates every listed project (`scripts/sync-projects.mjs`, `scripts/hooks/pre-push`). Only
  released versions spread, never a work branch, and a hand-edited copy is never overwritten.
- **Undo:** `git config --unset core.hooksPath` stops it; in a project, revert the "Calma updated to …" commit.

## One hosted file instead of copies

- **Date:** 2026-12-23. **Why:** Marc wants GitHub to be the source of truth, so a change spreads without copies.
- **Choice:** the repo is public and GitHub Pages serves `design-system.css`, `fonts/`, `calma-charts.js` and `starter.html` at
  `https://marcvidalmoreno.github.io/calma-design-system/`. `.github/workflows/verify.yml` publishes them only when `master` passes every check.
- **Trade-off (accepted):** a change reaches every page at once, and pages need internet. A page that must not change keeps a copy.
- **Not hosted:** the docs site. Its links start with `/` and would break under `/calma-design-system/`.
- **Done 2026-12-24:** resume and taste moved to the hosted file, so `sync-projects.mjs`, the pre-push hook and `npm run sync` are gone.
- **Undo:** turn Pages off in the repo settings and revert the two commits; pages then need their local link back.

## Next steps – callout colour, Overlays, Atlassian ideas

- **Date:** 2026-12-24. Source: `~/Claude/pages/2026-12-24-calma-status-decisions.html` (outside the repo).
- **Info callout:** Marc keeps cobalt (the recommendation was grey, so that cobalt only means "you can act"). It is now
  written down as the one exception to rule 3 in `CLAUDE-USAGE.md`. No CSS changed.
- **Overlays round:** all four parts in one round: confirm dialog, toast, row menu, tooltip (the recommendation was dialog
  and toast first).
- **Atlassian comparison:** all ideas join the plan. The overlay surface for dark mode comes first in the Overlays round, the
  date label joins Data display, and icon and writing rules become a new last round. See `docs/showcase-findings.md`.
- **Undo:** each is a text change; revert the commit "Log the decisions of 24 December".

## Overlays round – confirm dialog, toast, row menu, tooltip

- **Date:** 2026-12-24. Options: `/rounds/overlays/`; Marc picked on `~/Claude/pages/2026-12-24-overlays-picks.html` (outside the repo).
- **Options:** surface – as a card, or half a step lighter in dark mode. Dialog – 1A words only, 1B shows what goes, 1C weighted
  warning. Toast – 2A inverted bar, 2B callout card, 2C one at a time. Row menu – 3A plain words, 3B icons and a divider, 3C names
  the row. Tooltip – 4A inverted label, 4B quiet label, 4C name and one line.
- **Picks (Marc, 2026-12-24):** surface OK; 1B + 1C; 2B; 3B + 3C (no option ticked, his note said "3b and 3c", read as "combine"); 4C.
- **How they were combined:** dialog – item box and button band from B; warning icon, solid red button and phone sheet from C.
  Row menu – icons and divider from B; row name on top and tinted row from C.
- **Three adjustments from Claude, not confirmed by Marc yet:** (a) the solid red dialog is only for what nobody can undo; what can be
  undone happens at once, with a toast and Undo. (b) On the phone sheet the safe button is lowest; in 1C the red one was under the
  thumb. (c) The tooltip's second line is optional; the name always shows.
- **Why it holds up:** recognising the item beats recalling it, which catches a wrong click. The toast reuses the callout, so there is
  one look for "this happened". The menu covers the rows below, so it says who you act on. Half a step lighter, not a full one: a full
  step puts control edges at 2.88:1, under 3:1. Trade-offs: the dialog is loud and tall, the toast is quieter than an inverted bar,
  and every menu item needs an icon before Calma has icon rules.
- **Rules that come with it:** order on screen is menu, dialog, toast, tooltip (a toast waits until an open dialog closes,
  because the browser makes everything outside a dialog dead); a dialog never opens a dialog; exits are faster than
  entrances; toasts stay until closed; no tooltip on a disabled button; the safe button has the first focus.
- **Known limit:** on the phone sheet, Tab goes from the safe button up to the red one, because the markup order fits the desktop.
- **Active in:** `tokens/colour.mjs`, `src/styles/components/{dialog,toast,menu,tooltip}.css`, `src/scripts/calma-overlays.js`.
- **Undo:** revert the "Overlays round built" commit, then run `npm run tokens`.

## Status group (2026-12-27)

- **Pick:** tinted header band (icon, heading, count) over rows; waiting has a warning border, running a dashed one, done a
  success tint, plain is neutral. Marc approved the look on the job board sample (`~/Claude/pages/2026-12-24-jobs-sample.html`)
  and asked for it in Calma.
- **Why:** plain headings did not separate the sets; a box per status groups the rows (common region).
- **Active in:** `src/styles/components/status-group.css`, `ds-tag > svg` in `tag.css`, `/components/status-group/`.
- **Undo:** revert the "Status group" commit, then run `npm run tokens`.

## Plan hub – steps, decision, label-value list, timeline, sidebar layout (2026-12-30)

- **What:** one page for a plan with open decisions: Overview, Evidence, Decisions, Record, and for a plan with an event in it Live, Look back and Extra. Marc reads it, decides, copies his
  answers into the session, and the same page follows the work. Design: `~/Claude/pages/2026-12-28-plan-hub-design.html` (outside the repo).
- **Decided by Marc on that design:** the page holds only the content and `calma-hub.js` draws it (not full pages, not a generator);
  no round of variants, the parts keep the look of the two model pages (the Desk plan and the offer hubs); each claim is marked
  verified, inferred or guessed; decided questions stay on the page. On 2026-12-30 he added a link and a button back to the session on every page.
- **Tabs:** all seven now, Marc's answer on 2026-12-30 (the suggestion was four). A tab without content stays hidden, so a normal plan still
  shows four. Live, Look back and Extra follow the offer hubs without their countdown, salary and CV parts; each hub sets their labels.
  They were tested with made-up content only, not in a real event. A later tab is one more line in `TABS`; other pages do not change.
- **Why it holds up:** facts and choices in separate tabs lower the load of each; "Your turn" says what waits without searching; one
  script means one look and one fix for every hub. Trade-off: a hub needs internet, and a bad change to the script reaches all of them
  at once, so `scripts/hub-states.mjs` uses the template like a reader on every push.
- **Choices made while building, not confirmed by Marc yet:** (a) `round` in the content clears the comments that were sent, so they are
  not sent twice; (b) the side list shows from three sections on, and not below 56rem; (c) the timeline has rows with a date column, as on both
  model pages, not the dots of the showcase prototype; the showcase now uses the new parts; (d) if a plan has no decisions, the
  send part moves to the first tab with comment fields; (e) live notes and look-back answers are copied as a message of their own, and a new
  round never clears them, because they are a record and not an answer.
- **Active in:** `src/styles/components/{steps,decision,dl,timeline,hub}.css`, `ds-layout-sidebar` in `layout.css`, `src/scripts/calma-hub.js`,
  `templates/plan-hub.html`, `scripts/{check-hub,hub-states}.mjs`, `/components/plan-hub/`.
- **Undo:** revert the two "Plan hub" commits, then run `npm run tokens`. Hubs made in the meantime then show only the "needs internet" line.

## Disclosure – expandable card (2026-12-30)

- **Pick (Marc):** B, the thin border of the card, with a tint of the whole row on hover. Compared on
  `~/Claude/pages/2026-12-30-expandable-card-variants.html` with a shadow (A) and one shared frame (C), and with an underline or only the arrow as the hover cue.
- **Why:** one card edge in the whole system, and it stays visible in dark mode, where a shadow does not. An underline would promise a link; the tint shows
  that the whole row is the target.
- **Choices made while building, not confirmed by Marc yet:** the name `ds-disclosure`; the facts move under the title below 36rem of row width;
  print shows every row's details.
- **Active in:** `src/styles/components/disclosure.css`, `/components/disclosure/`.
- **Undo:** revert the "Disclosure" commit, then run `npm run tokens`.

## Quick wins from "Practical UI" (2026-12-30)

- **Pick (Marc, 2026-12-29):** the seven quick wins, U1–U7 in `docs/showcase-findings.md`. They have no new look to judge, so there was no round.
- **Touch:** `--ds-control-height` becomes 44px under `(pointer: coarse)`. It follows the main pointer, not the width: a narrow window with a mouse stays
  compact, and a tablet grows. Tabs, filter chips, removable tags, checkbox labels, sort buttons and "show the numbers" folds follow it.
- **Pressed:** a part with an edge is pushed in, like a button (filter chips); a flat part gets one step darker (nav links, tabs, menu items, sort buttons,
  disclosure heads). Darker than the fill of the current page or tab, so a press there answers too.
- **Button order:** main button first in forms and pages, last in dialogs. The button page said "primary last" and the starter did the opposite. First lines up with the
  fields, where the eye already is; in a dialog the safe button comes first on purpose.
- **Why it holds up:** a finger covers about 1cm, so small targets cost misses and slow people down (Fitts's law). A tap has no hover, so the pressed look is
  the only sign that it landed. Trade-off: on touch, table rows with buttons and rows of chips are taller, so fewer rows fit on the screen.
- **Choices made while building, not confirmed by Marc yet:** (a) filter chips and removable tags really grow to 44px and to 14px text, instead of keeping a small chip
  with a larger invisible target; (b) "few options" means 5 or fewer; (c) `data-ds-sample` marks an option on a page that compares options, so the
  checker counts primary buttons per option.
- **Known limit:** the checker reads the HTML as written, so it does not see what a script draws later.
- **Active in:** `scripts/build-css.mjs` (the touch token), `src/styles/components/{nav,tabs,tag,table,menu,disclosure,field,card,data,hub,layout}.css`, `CLAUDE-USAGE.md`
  sections 2 and 6, `scripts/{check-page,touch-sizes,lint}.mjs`.
- **Undo:** revert the "Quick wins" commit, then run `npm run tokens`.

## Show progress, or only the next step? (2026-12-30)

- **Options:** A the total so far, B only the next step. Working examples for this and the next six entries: `~/Claude/pages/2026-12-30-calma-seven-picks.html` (outside the repo).
- **Pick (Marc, 2026-12-28):** B, only the next step. His reason: "i can be handy". Claude picked B too.
- **Why it holds up:** for a habit, the next step is the only thing to act on, and a total adds a judgement nobody asked for. It does not hold for work with a
  real end, such as a form or an upload: there the total tells people whether to stay.
- **Active in:** nothing yet. The rule waits for Marc's yes.
- **Undo:** take the rule out of `CLAUDE-USAGE.md` if it was added, and write a new entry here.

## What does an error say first? (2026-12-30)

- **Options:** A the reason, then the fix. B the fix, then the reason. C only the fix, with the reason on demand.
- **Pick (Marc, 2026-12-28):** B, the fix, then the reason. His reason: "I want to move on fast" (chosen from answers Claude suggested). Claude picked B too.
- **Why it holds up:** people scan the first words and act, and the reason stays visible for when the fix does not work. Writing rule 7 already asks for the fix; this
  adds the order. If there is no fix, the reason has to come first.
- **Active in:** nothing yet. The rule waits for Marc's yes.
- **Undo:** take the rule out of `CLAUDE-USAGE.md` if it was added, and write a new entry here.

## How does a long list end? (2026-12-30)

- **Options:** A pages, B show more, C search first.
- **Pick (Marc, 2026-12-28):** his own answer, "A + C". Confirmed on 2026-12-30: search on top and pages below. His reason: "more in control". Claude picked C.
- **Why it holds up:** search serves people who can name what they want, and pages serve those who cannot and give a sense of place. That covers the weak spot of search
  alone, so his answer is better than Claude's pick for lists people also browse. Trade-off: two controls to understand, and a new search must go back to page 1.
- **Active in:** nothing yet. The rule waits for Marc's yes. Pages are planned (P4 in `docs/showcase-findings.md`); search above a list is not.
- **Undo:** take the rule out of `CLAUDE-USAGE.md` if it was added, and write a new entry here.

## Ask before, or offer Undo after? (2026-12-30)

- **Options:** A ask before, B do it and offer Undo, C ask only when it cannot come back.
- **Pick (Marc, 2026-12-28):** A, ask before. On 2026-12-30 he set the reach: every delete. Archiving and other easy things keep the toast with Undo.
  His reason: "I may miss the Undo" (chosen from answers Claude suggested). Claude picked C.
- **Where Claude disagrees:** a question people see often gets confirmed without reading, so it protects least when it matters most. Calma's toast also stays until
  closed, which makes a missed Undo less likely. For the pick: every "Delete" then behaves the same, and the dialog names the item.
- **Changes an earlier choice:** adjustment (a) in "Overlays round", which Marc had not confirmed: the dialog only for what nobody can undo.
- **Active in:** nothing yet. The rule waits for Marc's yes. Until then the confirm dialog row in `CLAUDE-USAGE.md` still says the opposite.
- **Undo:** put the old sentence back in the confirm dialog row, take the rule out if it was added, and write a new entry here.

## How do you say "saved"? (2026-12-30)

- **Options:** A a Save button, B save by itself and say nothing, C save by itself with a quiet line.
- **Pick (Marc, 2026-12-28):** C, save by itself with a quiet line. His reason: "i see reasons to use sometimes A and sometimes C". Claude picked C too.
- **Why it holds up:** one quiet line in a fixed place answers "is my work safe?" without asking for anything. He is right that A has its place: when a change
  affects others at once, a button is a decision and not a chore. Marc did not say where the border is; that border is Claude's proposal.
- **Active in:** nothing yet. The rule waits for Marc's yes. Calma has no quiet "Saved" line yet.
- **Undo:** take the rule out of `CLAUDE-USAGE.md` if it was added, and write a new entry here.

## How does Claude say how sure it is? (2026-12-30)

- **Options:** A a label on each finding, B in the words themselves, C plain, with the basis one click away.
- **Pick (Marc, 2026-12-28):** A, a label on each finding. His reason: "visually much more easy to see". Claude picked B.
- **Where Claude disagrees:** a label alone says that someone judged, not why, and "likely" means something different to everyone. For the pick: in a list, a label is
  the only thing people can scan. Plan hubs join the two: a label (verified, inferred, guessed) with the source beside it.
- **Active in:** plan hubs already work this way. The general rule waits for Marc's yes.
- **Undo:** take the rule out of `CLAUDE-USAGE.md` if it was added, and write a new entry here.

## What does a number say? (2026-12-30)

- **Options:** A the number alone, B with a comparison, C as a sentence.
- **Pick (Marc, 2026-12-28):** B, with a comparison. His reason: "I would use B only when the comparison is meaningful, otherwise only the number". Claude picked B too.
- **Why it holds up:** "compared with what?" is the first question a number raises. His condition makes it better than the plain pick: a comparison that means nothing
  still asks for a reaction.
- **Active in:** nothing yet. The rule waits for Marc's yes. The stat tile already has a line for the comparison (`ds-stat-delta`).
- **Undo:** take the rule out of `CLAUDE-USAGE.md` if it was added, and write a new entry here.

## The seven picks become rules (2026-12-30)

- **What:** the seven entries above are now rules in `CLAUDE-USAGE.md`, section 2, "Choosing a pattern". This replaces their line "nothing yet".
- **Approved by Marc on 2026-12-30:** the seven rules as shown to him, with two parts that Claude proposed: the border between saving by itself and a Save button
  (does it affect others at once?), and the basis beside each label. Also the change to the confirm dialog: for every delete, no longer only for what nobody can undo.
- **Active in:** `CLAUDE-USAGE.md` (section 2 and the confirm dialog row), `src/content/docs/components/dialog.mdx`, the comment in `src/styles/components/dialog.css`.
  No component and no token changed.
- **Undo:** take out "Choosing a pattern", put the old sentence back in those three files, then run `npm run tokens`.

## Dark chart colours – wider steps, and names on the chart (2027-01-01)

- **Offered:** `~/Claude/pages/2027-01-01-calma-dark-chart-colours.html` (outside the repo), three options: 1 colours of today, 2 wider steps (the
  recommendation), 3 wider steps and names on the chart.
- **Pick (Marc, 2027-01-01):** "3 – Wider steps, and names on the chart" (no tweak and no reason given).
- **Why:** in dark mode series 1 and 3 looked like one blue (1.22:1, ΔE 4.9), and so did oranges 2 and 4. In December only neighbours were compared
  (1 with 2, 2 with 3), always a blue and an orange, so 1 and 3 were never tested. All six values also sat in a narrow band of lightness.
- **Colours:** same two hues. 1 and 2 a little darker, 3 and 4 lighter, 5 and 6 much lighter. The closest of all 15 pairs goes from ΔE 4.9 to 15.1, and
  from 4.9 to 14.4 with red-green colour blindness. Light mode, not changed, is at 14.3. Lowest contrast 3.10:1, on a card.
- **Names:** up to 4 series in a line chart or in upright stacked bars also have their name on the chart. The legend stays, and does it alone when the
  chart is narrow.
- **Why it holds up:** lightness is what colour-blind readers and grey prints keep, so the steps carry the difference. A name beside its line saves the
  trip to the legend and back (proximity, less to hold in memory). Trade-off: 5 and 6 are bright, so large areas of them glow on a dark page; in a
  dialog 1 and 2 reach only 2.71:1 (orange 2 had 2.96:1 before); each chart needs a few more lines of code, and older charts do not get names by themselves.
- **Left out:** smaller steps with calmer light colours (ΔE 11.0, and 10.8 colour-blind): under light mode.
- **Came with it:** `npm run check:contrast` compares every pair of series in both themes and fails under ΔE 14. The old dark values fail it.
- **Active in:** `tokens/chart.mjs`, `tokens/oklch.mjs`, `scripts/check-contrast.mjs`, `CLAUDE-USAGE.md` (Chart frame), `/components/data/`.
- **Undo:** revert the "Dark chart colours" commit, then run `npm run tokens`.

## Stepper – green path, dark now, border around the steps

- **Date:** 2027-01-01
- **Variants** (pages on Marc's laptop: `~/Claude/pages/2027-01-01-calma-stepper-options.html` with sources, then
  `…-calma-stepper-in-screens.html`), three rounds of samples. Last round: five colour sets (1 green path, dark now;
  2 all green; 3 green path, cobalt now; 4 all cobalt; 5 green path, amber when it is your turn) and three borders
  (none, around the steps, around the steps and the note).
- **Pick (Marc):** "1 – Green path, dark now, border around the steps". The old row of names with small marks made it
  hard to see where you are, where you come from and what is next.
- **Why it holds up:** the dark block is the strongest contrast in the row, so "now" pops out first. A solid green line
  behind it and a plain line ahead show past and future by continuity (Gestalt), with ticks so colour is not the only
  sign. No cobalt: blue means "you can click this", and the steps are read-only. The border makes the steps one object
  and keeps the note beside it apart (common region). Known trade-offs: in a form it can look like an input, in a card
  it is a box in a box.
- **Active in:** `src/styles/components/steps.css` (classes `ds-steps`, `ds-steps-done`, `ds-steps-name`),
  `src/styles/components/hub.css`, `src/scripts/calma-hub.js`.
- **Undo:** revert the commit that added this entry.

## Stepper – a light green dot in the current step

- **Date:** 2027-01-01
- **Variants** (page on Marc's laptop: `~/Claude/pages/2027-01-01-calma-stepper-dot.html`): no dot, a white dot or a
  light green dot, each still, with a flash or with a wink.
- **Pick (Marc):** "Dot in the current step: Light green, soft flash". Reason not given.
- **Trade-offs he saw:** green also means done in the same row, and motion draws the eye.
- **How it behaves:** 8px dot before the name; a ring spreads three times after 0.3s and stops (4.8s, under the 5s of
  WCAG 2.2.2); still with `prefers-reduced-motion`; not on the last step (it has a tick), not below 17rem, not in print
  or forced colours; silent for screen readers. New token `--ds-color-success-inverse`, 10.1:1 light and 7.2:1 dark.
- **Active in:** `src/styles/components/steps.css`, `keyframes.css`, `tokens/colour.mjs`.
- **Undo:** revert the "Steps: green dot" commit, then run `npm run tokens`.

## Session bar – the same bar and a place for feedback on every page Claude makes

- **Date:** 2027-01-01, built into the system on 2027-01-02
- **Variants** (pages on Marc's laptop: `~/Claude/pages/2027-01-01-session-bar.html`, then the built sample `…-session-bar-sample.html`).
- **Pick (Marc, on the built sample):** "Yes, use it".
- **How it looks:** link left, count, "Copy", "Copy and open session". At the top and at the bottom, in the page flow; nothing floats. Both
  buttons are there even when there is nothing to copy.
- **Same place:** the bar sits outside `<main>` with its own width (`--ds-measure-page`), so it does not move between a narrow, a normal and
  a wide page.
- **Exception to "one primary button per view":** "Copy and open session" is blue in both bars. It is one action in two places, and on a long
  page only one of them is in view.
- **Feedback:** a field under each item and one for the whole page at the end. Each note is copied with the name of its item. Without decisions the
  bar counts notes.
- **Why it holds up:** a fixed place becomes a habit, so the eye does not search for the way back. A field beside the thing keeps the
  thought and its subject together (proximity), and the copied name saves writing "the second picture on the left".
- **Plan hub:** the bar replaces the link in the head and both send parts, and copies answers and notes as one text. Only when the page loads
  `calma-bar.js`: older hubs look and work as before, and so does a new hub when that script does not load.
- **Not in the public starter:** an app has no session to go back to. The build adds the bar to the copy in `~/Claude/pages/calma/`, as it does with the tab icon.
- **Trade-offs:** on a hub there are two strips at the top, the bar and the name of the plan. The bar needs JavaScript and internet.
- **Active in:** `src/scripts/calma-bar.js`, `src/styles/components/session-bar.css`, `src/scripts/calma-hub.js`, `templates/plan-hub.html`,
  `scripts/build-css.mjs`, `CLAUDE-USAGE.md` (sections 1, 2, 4 and 5).
- **Undo:** revert the commit that added this entry, then run `npm run tokens`. Pages that load `calma-bar.js` then lose both bars.

## Answered or not – the session bar says it

- **Date:** 2027-01-02. Marc: "It is not clear whether it was responded or not in the interface. Make it more evident."
- **The case:** he had sent 16 choices and all were handled, but the page still said "16 files wait here" and looked the same as before.
- **How it looks:** a tag in both bars. "Waiting for you", "Not sent yet", "Partly answered" and "Changed" are amber. Once answered, the whole bar is green
  with a check, "Answered" and the time. Each decision says "Open" or "Answered" after its question.
- **Two sources:** the page only knows that the text was copied, in this browser, so it says "Copied on …". That Claude has it comes from Claude:
  `claude-answered` in the `<head>`. The copied text asks for that line.
- **Why it holds up:** the answered bar differs in area and colour, so it shows before reading, at the place where the eye already goes. Only the
  finished state fills the bar: two filled states would compete.
- **Limits:** plan hubs keep their own "Your turn" and get no tag in the bar. Pages answered before this show only the count, until Claude marks them.
- **Active in:** `src/scripts/calma-bar.js`, `src/styles/components/{session-bar,decision}.css`, `scripts/bar-states.mjs`, `CLAUDE-USAGE.md` (section 5).
- **Undo:** revert the commit that added this entry, then run `npm run tokens`.

## Diff and code block – two parts on one base

- **Date:** 2027-01-02
- **Options** (page on Marc's laptop: `~/Claude/pages/2027-01-02-diff-and-code-block.html`): both, only the diff, neither for now.
- **Pick (Marc):** both. It started with the diff on his git routine page ("love this"). Claude first suggested only the diff, then both: at least 6
  pages had a hand-made style for code, prompts or messages, and 3 had a diff.
- **Why it holds up:** they answer two questions, "do you agree with this change?" and "take this text". Colour shows where to look, the signs carry the
  meaning without it. One base for type and wrapping, so they read as one family.
- **What changed from the page he liked:** wrapped text stays under its own line, so the signs form one column; signs are not copied; screen readers hear
  "Added" and "Removed"; no scroll inside the card unless the text is very long. Trade-off: an open diff is taller.
- **Choices made while building, not confirmed by Marc yet:** (a) the page holds plain text and a fourth hosted script, `calma-code.js`, draws the lines, so a
  page is short to write and still readable without it; (b) the script adds the Copy button, so there is never a dead one; (c) a limit of 22 lines is opt-in
  (`ds-code--limit`), for more than about 60 lines; (d) the page checker reports a diff or code block without its script.
- **Left out on purpose:** line numbers, syntax colours, before and after side by side.
- **Active in:** `src/styles/components/code.css`, `src/scripts/calma-code.js`, `scripts/{code-states,check-page}.mjs`, `/components/{diff,code-block}/`.
- **Undo:** revert the "Diff and code block" commit, then run `npm run tokens`.
