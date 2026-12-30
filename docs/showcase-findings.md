# Showcase findings – what broke and what was missing (2026-12-21)

The showcase app (`templates/showcase/`, served at `/showcase/`) is a 4-page demo of "Calma Research":
Studies (`index.html`), Study detail (`study.html`), Participants (`participants.html`), Reports (`reports.html`).
It uses every `ds-` class and pushes each part to its edges. This file lists what broke and what was missing,
ranked, so Marc can choose which become decision rounds.

**Marc's decisions (2026-12-22):** fix B2, B3, B4, B5, B7 and B13 without a round, then also B17–B19 (done, see "Round" column);
then the rounds in the order below.

How the showcase handles a problem:

- **Prototype** (`sc-` class in `templates/showcase/showcase.css`): a part Calma does not have. It carries a visible
  "Not in Calma yet · <name>" label on its page. 4 prototypes left, 4 labels. Check: `grep -c "Not in Calma yet" templates/showcase/*.html` gives 2 + 1 + 0 + 1 = 4.
- **Break** (B entries): an existing Calma part that fails under stress. Logged here. The workarounds the showcase
  carried for B2, B4 and B5 were removed when Calma was fixed.

Checks: `node scripts/showcase-coverage.mjs` (all classes used), `npm run verify` (build, lint, axe and reflow on
the 4 pages at 1920/1280/768/375, light and dark).

## Top 5

1. **B1 – Chart text scales with the chart.** Labels are about 17px at 1280 and about 7px at 375. Every chart is
   unreadable on a phone. High.
2. **B2 – A hidden label inside a scrolling table makes the whole page scroll sideways.** One line of CSS fixes it
   (`position: relative` on `.ds-table-wrap`). High, failed the reflow check until patched.
3. **B4 – Printing in dark mode gives dark cards on white paper.** Reports are the pages people print. High.
4. **P1 + P2 – Confirm dialog and toast.** Every destructive or slow action needs them; the showcase had to build
   both on its first page. High.
5. **B6 + P5 – "Where am I" on a detail page.** The nav cannot mark a section (only the exact page), and there are
   no breadcrumbs. Medium, but it touches every app with detail pages.

## Rounds, in Marc's order (2026-12-22)

| Order | Theme | Entries |
| --- | --- | --- |
| Done | Fix pass | B2, B3, B4, B5, B7, B13, B17, B18, B19 |
| Done | Charts (2026-12-23) | B1 chart text, P12 "Other" colour, P13 step classes and scale legend, B10, B14 |
| Done | Overlays (2026-12-24, all four in one round) | B21 overlay surface first, then P1 confirm dialog, P2 toast, P10 row menu, P6 tooltip |
| 3 | Wayfinding | B6 nav section state, P5 breadcrumbs, P4 pagination |
| 4 | Data display | P3 sticky table header (with B8), P9 avatar, B11 compact checkbox list, B12 row alignment, P15 date label |
| 5 | Layout | B9 project CSS and layers, B15 header at 375, B16 inline select |
| 6 | Sortable list | P14 |
| 7 | Writing and icons | B22 icon rules (B23 writing rules moved up to the quick wins below) |

## From the book "Practical UI" (2026-12-29)

Calma was compared with "Practical UI" by Adham Dannaway. Marc picked 20 of 22 improvements on
`~/Claude/pages/2026-12-29-calma-practical-ui-plan.html` (outside the repo; it holds the evidence and the book page for each).
They come before the rounds above, in this order. Not now: a second contrast report (APCA) and warm shadows.

| # | Improvement | Step | State |
| --- | --- | --- | --- |
| U1 | Controls grow to 44px on touch screens | 1 Quick wins | Built 2026-12-30 |
| U2 | A pressed look for nav links, tabs, filter chips, menu items, sort buttons and disclosure heads | 1 Quick wins | Built 2026-12-30 |
| U3 | Writing rules in CLAUDE-USAGE (this is B23) | 1 Quick wins | Built 2026-12-30 |
| U4 | Form rules in CLAUDE-USAGE | 1 Quick wins | Built 2026-12-30 |
| U5 | Group with space first, cards second; a blur test in "Check your page" | 1 Quick wins | Built 2026-12-30 |
| U6 | One rule for button order: first in forms and pages, last in dialogs | 1 Quick wins | Built 2026-12-30 |
| U7 | The page checker finds generic links, two primary buttons, disabled submit buttons and fields without a label | 1 Quick wins | Built 2026-12-30 |
| U8 | Running text stops at 64ch | 2 Sample page first | To do |
| U9 | More space above a heading than below it (today 16px and 12px) | 2 Sample page first | To do |
| U10 | Short, medium and full field widths | 2 Sample page first | To do |
| U11 | Ghost button looks clickable at rest | 2 Sample page first | Open: always underlined, only on touch, or as today |
| U12 | The two largest text sizes step down on phones | 2 Sample page first | To do |
| U13 | Form buttons stack at full width on phones | 2 Sample page first | To do |
| U14 | 24px between cards (today 16px) | 2 Sample page first | To do |
| U15 | Long text style for reports and articles | 3 Round | To do |
| U16 | Choice cards, options side by side | 3 Round | Check first what `ds-decision` does not cover |
| U17 | Show more | 3 Round | Probably covered by `ds-disclosure`; Marc to confirm |
| U18 | Form kit: error list with links, switch, number stepper, short fields side by side, B11 compact checkbox list, B16 inline select | 3 Round | To do |
| U19 | Form in steps, with `ds-steps` | 3 Round | To do |
| U20 | Search-as-you-type field | 3 Round, last | To do |

## Breaks in existing parts

| # | Page | What broke | Severity | Proposed fix | Round |
| --- | --- | --- | --- | --- | --- |
| B1 | study, reports | `.ds-figure svg` scales to its box (`inline-size: 100%`, max 40rem), so `ds-chart-text` (xs) scales with it: about 17px at 1280, about 7px at 375. Axis labels become unreadable on phones. | High | Draw labels in HTML around the SVG (bar rows as a CSS grid with an SVG bar per row), or a documented rule: keep the viewBox at the rendered width and give `.ds-figure` a minimum width with sideways scroll. Decide in a round. | Done 2026-12-23: `calma-charts.js` redraws each chart at its real width (1C) |
| B2 | participants | `.ds-table-wrap` scrolls (`overflow-x: auto`) but is not positioned. A `.ds-visually-hidden` label in a header cell (`position: absolute`) escapes the scroll box and widened the page by 294px at 375 (axe reflow failure). Workaround: `sc-fix-contain`. | High | Add `position: relative` to `.ds-table-wrap`. | Fixed 2026-12-22 |
| B3 | participants (RTL sample) | The callout bar is a physical `box-shadow: inset 4px 0 0`, so in `dir="rtl"` the bar stays on the left while the icon and padding mirror to the right. `.ds-callout-close` also uses a physical right margin. | Medium | Draw the bar with `border-inline-start` (or flip the shadow under `:dir(rtl)`); use `margin-inline-end` on the close button. | Fixed 2026-12-22 |
| B4 | reports | Print sets a white page (`.ds { background: Canvas }`) but keeps dark-theme tokens, so with `data-theme="dark"` (or a dark system) cards, tiles and figures print dark on white. Measured: tile background `rgb(40, 38, 34)` in print. Workaround: `showcase.js` switches to light on `beforeprint`. | High | Emit the light semantic tokens inside `@media print` (build-css already has them). | Fixed 2026-12-22 |
| B5 | study, reports | A chart's data table lives in a closed `<details>`; print hides it, so the printout has the chart but no numbers. Workaround: `showcase.js` opens every `<details>` on `beforeprint`. | Medium | In `@media print`: `details::details-content { content-visibility: visible; }` plus a note in CLAUDE-USAGE (older browsers need the script). | Fixed 2026-12-22 |
| B6 | study | The nav styles only `aria-current="page"`. On a detail page the right value is `aria-current="true"` on Studies, which Calma does not style: the header shows no location at all. | Medium | Style `.ds-nav-link[aria-current="true"]` like the page state (or with the line only), and document when to use it. | Wayfinding |
| B7 | reports | `.ds-stat-value` has `overflow-wrap: anywhere`. At the minimum tile width (12rem) "1,204,388" breaks onto two lines in the middle of the number. | Medium | Never break inside a number (`overflow-wrap: normal`) and step the size down in a narrow tile (container query on `.ds-stat`). | Fixed 2026-12-22 |
| B8 | index | No sticky table header is possible inside `.ds-table-wrap`: its `overflow-x: auto` makes it the scroll box, so `position: sticky` sticks to the wrap, not to the window. See P3. | Medium | See P3. | Data display |
| B9 | study | Project CSS is unlayered and so beats every Calma rule, whatever the specificity. A showcase class that set `color` on a legend item recoloured the legend text, and axe failed it on contrast. Fixed in `showcase.css`. | Medium | One line in CLAUDE-USAGE: "Your CSS always wins over Calma. Do not set colour or size on Calma elements; add your own element inside." Or give the step classes (P13) to Calma so projects do not need to. | Layout |
| B10 | reports | The sequential palette flips in dark mode (light = more, for contrast on dark). Caption copy such as "darker is more" is false in one theme; the showcase first had it wrong. | Low | CLAUDE-USAGE rule: describe magnitude as "stronger colour = more" and always show a Fewer–More scale (P13). | Done 2026-12-23: rule in CLAUDE-USAGE, `ds-scale` (2B) |
| B11 | participants | Calma's guided fieldset turns every checkbox into a full tile. A filters panel with 6 options is very tall, and on a phone the table starts two screens down. | Medium | A compact modifier, for example `ds-fieldset--list`, for filters and settings lists. | Data display |
| B12 | participants | Table cells are top-aligned. With a 32px avatar in the name cell, the text in the other cells sits higher than the name. | Low | Align cell text to the first line's baseline, or `vertical-align: middle` for rows with an avatar. | Data display |
| B13 | study | An indeterminate `ds-progress` (no value) looks like an empty track at rest and fully empty with reduced motion; it reads as 0%. The showcase pairs it with text ("Waiting for the first"). | Low | A static striped fill for the indeterminate state, so it never depends on motion. | Fixed 2026-12-22 |
| B14 | study | The diverging midpoint (`--ds-chart-div-4`) is close to the surface colour, more so in dark: the "Neither" segment and its legend swatch almost disappear. | Low | A 1px edge on legend swatches and on the midpoint mark, or a midpoint one step darker. | Done 2026-12-23: one step stronger (4B) |
| B15 | all pages at 375 | When the header folds, the actions (theme switch, user) drop to a second row under the brand and Menu, so the header is two rows tall. | Low | Move header actions into the opened menu below 46rem, or allow icon-only actions there. | Layout |
| B16 | all pages | `.ds-select` is block-level and fills its box; a select in the header or a toolbar needs a project width class (`sc-theme`). | Low | An inline modifier, for example `ds-select--inline` (width from content). | Layout |
| B17 | decision page | The `hidden` attribute does not hide `.ds-fieldset`, `.ds-check` or `.ds-field`: Calma sets `display` on them, which beats the browser's `[hidden]` rule. A question meant to stay hidden showed at once. | Medium | One rule in base: `.ds [hidden] { display: none; }`, with the print exception for tab panels kept. | Fixed 2026-12-22 |
| B18 | decision page | `.ds-fieldset` draws the red error bar when a `ds-field-error` exists, also when that error has `hidden`. The bar stays after the error is solved. Pages must add and remove the element. | Medium | Match `.ds-field-error:not([hidden])`. | Fixed 2026-12-22 |
| B24 | study, participants | The close button of a callout is 24 × 32px with a mouse, not 32 × 32: its negative margin narrows the grid column and `max-inline-size: 100%` follows. Found 2026-12-30 while measuring touch sizes; on touch it is 44 × 44. | Low | `max-inline-size: none` on `.ds-callout-close` for every pointer. Moves the ✕ by a few pixels. | Not planned |
| B19 | participants (side nav), folded header | The current-page line in `ds-sidenav` and the folded nav is a physical `inset 2px 0 0` shadow, so in `dir="rtl"` it stays on the left. Same cause as B3. | Low | Same `:dir(rtl)` flip as the callout. | Fixed 2026-12-22 |

## Prototypes – parts Calma does not have yet

P3–P5 and P9 are in `templates/showcase/showcase.css` (tokens only) and labelled "Not in Calma yet" on their page. P1, P2, P6–P8 and P10–P13 are in Calma now. P14 came later, from the decision page.

| # | Prototype (`sc-` class) | Page | What was missing | Severity | Proposed fix | Round |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | Confirm dialog (`sc-dialog`) | index | "Delete studies" needs a confirmation. Native `<dialog>` with `showModal()`: focus moves in, Esc closes, the page is inert, focus returns to the Delete button. Safe action has `autofocus`. | High | Promote as `ds-dialog` with the native element; document "the safe choice gets focus". | Done 2026-12-24: `ds-dialog` (1B + 1C) |
| P2 | Toast (`sc-toast`, `sc-toast-region`) | index | "Archive" finishes after a wait and needs a confirmation with Undo. Region is `role="status"`; the toast stays until closed (no timeout, WCAG 2.2.1). | High | Promote as `ds-toast`; decide placement and whether it ever times out. | Done 2026-12-24: `ds-toast` (2B), never times out |
| P3 | Sticky table header (`sc-table-scroll`) | index | 46 rows lose their column names. The wrap gets a max height and its own scroll; `thead th` sticks. Cost: a scroll box inside the page (B8). | Medium | Offer `ds-table-wrap--sticky` with this trade-off documented, or a header that sticks to the window (needs `overflow: clip` and no sideways scroll). | Data display |
| P4 | Pagination (`sc-pagination`) | index | 132 studies in pages of 46. Links as ghost buttons; current page marked like the nav (dark line, grey fill), never cobalt. | Medium | Promote as `ds-pagination`. | Wayfinding |
| P5 | Breadcrumbs (`sc-breadcrumb`) | study | A detail page needs its path. Ordered list, "/" separators hidden from screen readers, last item `aria-current="page"`. | Medium | Promote as `ds-breadcrumb`, together with B6. | Wayfinding |
| P6 | Tooltip (`data-sc-tip`) | study | Icon-only buttons ("Copy link", "Export answers") have a name for screen readers but nothing for sighted mouse users. Shows on hover and keyboard focus, hoverable, Esc hides it (WCAG 1.4.13). | Medium | Promote as `ds-tooltip`, for icon-only buttons only. | Done 2026-12-24: `ds-tooltip` (4C) |
| P7 | Description list (`sc-dl`) | study, participants | Study facts and a profile are label → value pairs. Two columns, one column in a narrow card (container query). | Medium | Promote as `ds-dl`. | Done 2026-12-30: `ds-dl`, with the plan hub |
| P8 | Timeline (`sc-timeline`) | study | Study activity, newest first, with times. | Low | Promote as `ds-timeline`, or keep as a pattern on the docs site. | Done 2026-12-30: `ds-timeline`, rows instead of dots, with the plan hub |
| P9 | Avatar (`sc-avatar`, `sc-person`) | participants | 40 people in a table and a profile. Initials in a neutral circle, `aria-hidden` (the name is next to it). | Low | Promote as `ds-avatar` (2 sizes). | Data display |
| P10 | Row menu (`sc-menu`, popover) | participants | Row actions (message, reschedule, remove). One popover serves all 40 rows; it sits in the top layer, so the scrolling table does not clip it. Focus moves in, arrows move, Esc returns focus to the row's button, scrolling closes it. | Medium | Promote as `ds-menu` on the popover API. | Done 2026-12-24: `ds-menu` (3B + 3C), follows its row |
| P11 | Sidebar layout (`sc-layout-sidebar`) | participants | Calma has `ds-sidenav` but no layout to put it beside the content. 15rem column, one column below 56rem. | Medium | Promote as `ds-layout-sidebar`; decide whether filters fold into a disclosure on phones (B11). | Done 2026-12-30: `ds-layout-sidebar`, 13rem, with the plan hub; the filters question stays with B11 |
| P12 | "Other" series colour (`sc-series-other`) | reports | CLAUDE-USAGE says "fold a 7th series into Other" but gives no colour for it. Muted ink here. | Low | Add `ds-series-other` (and a matching `--ds-chart-other` token). | Done 2026-12-23: mid grey (3B) |
| P13 | Step classes and scale legend (`sc-seq-1…5`, `sc-div-1…7`, `sc-scale`) | study, reports | Sequential and diverging steps exist as tokens only; series have classes. A heatmap also needs a Fewer–More scale, which `ds-legend` (categorical) cannot show. | Medium | Add `ds-seq-N`, `ds-div-N` (mark colour and legend swatch) and `ds-scale`. | Done 2026-12-23: with values (2B) |
| P14 | Sortable list (`dec-rank`, not in the showcase) | decision page (`~/Claude/pages/2026-12-22-calma-round-decisions.html`) | Ranking had no control. Numbered rows, drag anywhere on the row (by the grip on touch), up and down buttons for the same result without dragging (WCAG 2.5.7), Esc cancels, new position announced. | Medium | Promote as `ds-sortable`: Calma owns look, markup and buttons; dragging is a small optional script, no library. | Sortable list |

## From the Atlassian comparison (2026-12-22)

Marc asked for these to join the rounds. Source: Atlassian's public docs, mainly its
[DESIGN.md](https://atlassian.design/DESIGN.md), compared with Calma's code. Only rules are borrowed, no assets or code.
Marc added them all on 2026-12-24, in the places below. His order of rounds above does not change; "Writing and icons" is a new last round.

| # | What | Severity | Proposed fix | Round |
| --- | --- | --- | --- | --- |
| B20 | The info callout uses cobalt for its bar, icon and tint (`card.css`), but rule 3 in CLAUDE-USAGE says cobalt is only for things the user can act on. | Medium | Neutral grey tint and bar, keep the icon. If cobalt was on purpose, write it down as an exception to rule 3. | Decided 2026-12-24: keep cobalt, the one exception |
| B21 | The dialog and row menu prototypes use `--ds-color-surface`, the same as cards, and shadows are black at 8–12%. In dark mode little separates them from a card below. Checked on screen 2026-12-24: a menu over a card has the same colour (`#282622`), its edge is 1.34:1, and the dialog backdrop makes a dark page lighter. | Medium | A `--ds-color-surface-overlay` role: same as `surface` in light, half a step lighter in dark (`#32302c`; a full step puts control edges at 2.88:1), plus `border-overlay` and `scrim`. All pairs pass. | Done 2026-12-24: in Calma, with the Overlays round |
| B22 | No icon rules. The starter and showcase draw icons on 12, 16 and 20 unit grids. | Low | One grid, one stroke width, `currentColor`, and when an icon needs a name. | Writing and icons (new, 7) |
| B23 | Little writing guidance: labels only (CLAUDE-USAGE rule 8). | Medium | Rules for errors (reason, then fix), link text, empty states, confirmations and dates. | Built 2026-12-30: "Writing" in CLAUDE-USAGE section 2 |
| P15 | Date label: a due or overdue date with an icon and a real `<time datetime>`. No prototype yet. | Low | Try a `ds-tag` with an icon first; add a part only if that is not enough. | Data display |

Rules to settle inside the planned rounds:

- **Charts:** leave a gap between touching segments; put labels beside marks, not on them; give line charts a second cue
  besides colour (dash or direct label). "Other" colour and the midpoint are already options on the Charts round page.
- **Overlays:** one stacking order (menu, dialog, toast, tooltip); a dialog never opens another dialog; exits are faster
  than entrances; no tooltip on a disabled button; toasts stay until closed (keep Calma's rule, Atlassian lets some expire).
- **Wayfinding:** breadcrumbs sit above the page title; the middle items collapse when the path is long.
- **Layout:** primary button at the right end in dialogs, at the left end in full-page forms.
- **Any round:** prefer a button that stays pressable and explains what is missing over a disabled one.

Looked at and skipped: decorative accent hues, a "new feature" colour role, hover and pressed tokens per colour,
inline edit, date picker, product tours, table tree.

## Not a problem (checked and fine)

- Tabs: 8 tabs with badges overflow, scroll sideways with the edge fade; arrows, Home and End work.
- Mixed select-all (`indeterminate`), sort states (`aria-sort` moves, names sort with the page's collation so "Ł" and "Ø" land right), filter chips, removable tags (focus moves to the next tag), empty filter result, loading skeletons, busy button.
- Meters with `low`/`high`/`optimum` show good, fair and poor with words beside them.
- Radio fieldset group error and the `lg` touch sizes.
- Very long names and 7-digit numbers in cards, tables and tags wrap without overflow.
- Light printout of Reports: header, buttons and labels hidden, figures not split, chart tables open (Calma opens them since the B5 fix).

## Coverage – every `ds-` class and where the showcase uses it

Generated with `node scripts/showcase-coverage.mjs --map`.

| Class | Pages |
| --- | --- |
| `ds-badge` | study |
| `ds-badge--dot` | study |
| `ds-btn` | index, participants, reports, study |
| `ds-btn--danger` | index, participants |
| `ds-btn--ghost` | index, participants, reports, study |
| `ds-btn--icon` | participants, study |
| `ds-btn--lg` | study |
| `ds-btn--primary` | index, participants, study |
| `ds-btn--secondary` | index, participants, reports, study |
| `ds-callout` | index, participants, study |
| `ds-callout--danger` | participants, study |
| `ds-callout--success` | study |
| `ds-callout--warning` | index, participants, study |
| `ds-callout-actions` | index, participants, study |
| `ds-callout-body` | index, participants, study |
| `ds-callout-close` | participants, study |
| `ds-callout-icon` | index, participants, study |
| `ds-callout-title` | index, participants, study |
| `ds-card` | index, participants, reports, study |
| `ds-card--empty` | index |
| `ds-card--link` | index |
| `ds-card-body` | index, participants, reports, study |
| `ds-card-footer` | index, participants, reports |
| `ds-card-header` | index, participants, reports, study |
| `ds-card-meta` | index, participants, reports, study |
| `ds-card-title` | index, participants, reports, study |
| `ds-chart` | reports, study |
| `ds-chart-axis` | charts.js |
| `ds-chart-grid` | charts.js |
| `ds-chart-text` | charts.js |
| `ds-check` | index, participants, study |
| `ds-cluster` | index, participants, study |
| `ds-cluster--between` | index, study |
| `ds-cluster--end` | participants |
| `ds-dialog` | index |
| `ds-dialog-actions` | index |
| `ds-dialog-body` | index |
| `ds-dialog-icon` | index |
| `ds-dialog-item` | index |
| `ds-dialog-title` | index |
| `ds-div-1` | study, charts.js |
| `ds-div-2` | study, charts.js |
| `ds-div-3` | – |
| `ds-div-4` | study, charts.js |
| `ds-div-5` | – |
| `ds-div-6` | study, charts.js |
| `ds-div-7` | study, charts.js |
| `ds-field` | index, participants, study |
| `ds-field-error` | participants, study |
| `ds-fieldset` | participants, study |
| `ds-figure` | reports, study |
| `ds-figure-caption` | reports, study |
| `ds-form` | study |
| `ds-grid` | index, participants, reports, study |
| `ds-grid--cols-2` | study |
| `ds-grid--cols-3` | reports |
| `ds-grid--lg` | participants |
| `ds-grid--sm` | participants, reports |
| `ds-header` | index, participants, reports, study |
| `ds-header-actions` | index, participants, reports, study |
| `ds-header-brand` | index, participants, reports, study |
| `ds-header-menu` | index, participants, reports, study |
| `ds-hint` | index, study |
| `ds-input` | index, participants, study |
| `ds-input--lg` | study |
| `ds-label` | index, participants, study |
| `ds-label-note` | study |
| `ds-legend` | reports, study |
| `ds-link` | index, reports, study |
| `ds-link--standalone` | index, study |
| `ds-menu` | participants |
| `ds-menu-item` | participants |
| `ds-menu-item--danger` | participants |
| `ds-menu-sep` | participants |
| `ds-menu-title` | participants |
| `ds-meter` | study |
| `ds-nav` | index, participants, reports, study |
| `ds-nav-link` | index, participants, reports, study |
| `ds-num` | index, participants, reports, study |
| `ds-page-head` | index, participants, reports, study |
| `ds-page-head-lede` | index, participants, reports, study |
| `ds-page-head-title` | index, participants, reports, study |
| `ds-progress` | study |
| `ds-scale` | reports |
| `ds-scale-steps` | reports |
| `ds-scale-value` | reports |
| `ds-select` | index, participants, reports, study |
| `ds-select--lg` | study |
| `ds-seq-1` | reports |
| `ds-seq-2` | reports |
| `ds-seq-3` | reports |
| `ds-seq-4` | reports |
| `ds-seq-5` | reports |
| `ds-series-1` | reports, study, charts.js |
| `ds-series-2` | reports, charts.js |
| `ds-series-3` | reports, charts.js |
| `ds-series-4` | reports, charts.js |
| `ds-series-5` | reports, charts.js |
| `ds-series-6` | reports, charts.js |
| `ds-series-other` | reports, charts.js |
| `ds-shell` | index, participants, reports, study |
| `ds-shell--narrow` | reports |
| `ds-shell--wide` | participants |
| `ds-sidenav` | participants |
| `ds-sidenav-heading` | participants |
| `ds-skeleton` | index |
| `ds-skeleton--short` | index |
| `ds-skeleton--title` | index |
| `ds-skip-link` | index, participants, reports, study |
| `ds-stack` | index, participants, reports, study |
| `ds-stack--loose` | participants, reports, study |
| `ds-stack--tight` | study |
| `ds-stat` | participants, reports |
| `ds-stat-delta` | participants, reports |
| `ds-stat-delta--down` | reports |
| `ds-stat-delta--flat` | reports |
| `ds-stat-delta--up` | participants, reports |
| `ds-stat-label` | participants, reports |
| `ds-stat-value` | participants, reports |
| `ds-tab` | study |
| `ds-table` | index, participants, reports, study |
| `ds-table-empty` | index, participants |
| `ds-table-select` | index |
| `ds-table-sort` | index, participants |
| `ds-table-wrap` | index, participants, reports, study |
| `ds-tablist` | study |
| `ds-tabpanel` | study |
| `ds-tag` | index, participants, reports |
| `ds-tag--accent` | index, participants |
| `ds-tag--danger` | index, participants, reports |
| `ds-tag--success` | index, participants, reports |
| `ds-tag--warning` | index, participants, reports |
| `ds-tag-list` | index, participants |
| `ds-tag-remove` | index, participants |
| `ds-toast` | calma-overlays.js |
| `ds-toast-detail` | calma-overlays.js |
| `ds-toast-icon` | calma-overlays.js |
| `ds-toast-text` | calma-overlays.js |
| `ds-toasts` | calma-overlays.js |
| `ds-tooltip` | calma-overlays.js |
| `ds-visually-hidden` | index, participants, reports, study |

141 classes, all used.

## UX review (ux-reviewer agent, read from the code, 2026-12-21)

Fixed in the showcase: callout close moves focus to a visible heading (it focused a visually hidden one); "Try again"
writes "Attempt N failed …" into the callout, not only to a hidden live region; rows hidden by a filter are
unselected, and the delete dialog says how many ("Delete 2 studies?"); one primary button per view on the study page;
counts on the Studies page no longer contradict the filter; search announces once you pause; "–" sorts first in
"Last session"; the sticky header leaves room for focused rows; the Likert chart is now centred on "Neither"; the row
menu closes on page scroll only.

Left as they are (showcase demo limits, not Calma gaps): owner tags cannot be added back once removed; "Remove from
study" in the row menu has no confirmation (P1 would serve it); demo actions (Copy link, Share, Archive's Undo) change
nothing; the "Shared with you" skeleton never finishes loading; the radio group shows its error before any attempt.

Calma-level, added to the list above as notes: disabled buttons and chips give no reason, and keyboard users never
reach them to find out (guidance for CLAUDE-USAGE: prefer `aria-disabled` plus a hint, or say why next to the control).
