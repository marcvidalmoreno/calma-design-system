# Using Calma in another project

Calma is one CSS file: `public/design-system.css`. It holds the tokens, the base styles and every component.
Five small scripts go with it: `public/calma-charts.js` for charts, `public/calma-overlays.js` for the confirm dialog, toast, row menu and tooltip, `public/calma-code.js` for the diff and the code block, `public/calma-hub.js`, which draws a whole plan hub, and `public/calma-bar.js`, the session bar on every page Claude makes.
This guide tells another project, or Claude working in it, how to use the file. Live docs: the `/foundations/` and
`/components/` pages of this site. Working example: [`templates/starter.html`](templates/starter.html).

## 1. Add the file

1. Link the hosted file in the page `<head>`: `<link rel="stylesheet" href="https://marcvidalmoreno.github.io/calma-design-system/design-system.css">`.
   The fonts load from the same place. It also works in a page opened with a double-click. It needs internet.
2. Do not copy the file. A change on `master` reaches every linked page by itself, about 15 minutes after the push.
   Only a page that must work offline or must never change keeps its own copy: `public/design-system.css` with `public/fonts/` next to it.
3. Put `class="ds"` on `<body>`. Base styles apply only inside `.ds`.
4. If the page has charts, add `<script src="https://marcvidalmoreno.github.io/calma-design-system/calma-charts.js"></script>` before your chart code.
5. If the page has a confirm dialog, toast, row menu or tooltip, add `<script src="https://marcvidalmoreno.github.io/calma-design-system/calma-overlays.js"></script>` before your own script. It also works for rows and buttons you add later.
6. If the page has a diff or a code block, add `<script src="https://marcvidalmoreno.github.io/calma-design-system/calma-code.js"></script>`. If your own script adds one later, call `calmaCode()` after it.
7. If the page has the Menu button or tabs, copy the script at the end of `templates/starter.html`.
8. If the page is a plan with open decisions, start from `templates/plan-hub.html` instead: see section 5.
9. If Claude makes the page for Marc, load the session bar: see section 5. An app or a site does not get it.

The file uses cascade layers (`ds.tokens`, `ds.base`, `ds.components`). Any unlayered project CSS wins over Calma.
Dark mode follows the system. To force a theme, set `data-theme="light"` or `data-theme="dark"` on `<html>`.

## 2. Rules

1. Use tokens only. Do not write hex, `rgb()` or pixel values that are not on the 4px grid.
2. Use colour roles (`--ds-color-*`). Do not use ramp steps (`--ds-neutral-700`) in components.
3. Use cobalt (`accent`) only for things the user can act on: the primary button, links, the focus ring, an active filter chip. One exception: the info callout (`ds-callout` with no modifier) has a cobalt bar, icon and tint. Do not add others.
4. Show one primary button per view. Make the other actions secondary or ghost. One exception: the session bar has the same primary button at the top and at the bottom. It is one action in two places, so give the page itself no other primary button.
5. Keep links underlined. Nav links (`.ds-nav-link`) are the only exception.
6. Mark "you are here" with `aria-current="page"` (nav) or `aria-selected="true"` (tabs). Do not mark it with cobalt.
7. Give every status colour a word or an icon. Colour alone never carries meaning.
8. Write labels in sentence case. Start button labels with a verb ("Save changes").
9. Do nothing for touch: controls grow from 32px to 44px by themselves when a finger is the main pointer (`pointer: coarse`). Do not set a fixed height on a control. Use the `lg` sizes only for a control that must be 44px with a mouse too: `.ds-btn--lg`, `.ds-input--lg`, `.ds-select--lg`.
10. Use the class names below. Do not invent new `ds-` classes in a project. Put project classes in your own namespace.
11. Group with space first, cards second. Make the gap between groups clearly larger than the gap inside a group (`space-8` and `space-4`). Use a card only for a thing that stands alone, such as one study or one result. Do not put a card inside a card.
12. Put the main button first in forms and pages, then secondary, then ghost. Put it last in dialogs: the safe button comes first there.

### Writing

1. Start headings, labels, links and list items with the word people look for: "Password rules", not "Some information about passwords".
2. Name the destination in the link: "See the March report". Do not write "click here", "here", "read more" or "learn more".
3. Use one word for one thing on the whole page. If the button says "Archive", the toast says "archived", not "stored".
4. Write numbers as numerals: "3 studies", not "three studies".
5. End full sentences with a full stop. Leave it out after headings, labels, buttons, tags and one-line hints or errors.
6. Do not write "my" in the interface: "Studies" or "Your studies", not "My studies".
7. Say in an error what to do: "Add the part after @, for example marta.puig@studio.cat". Do not write "Invalid input", and do not blame the reader.
8. Word a checkbox as what happens when it is ticked: "Send me updates", not "Do not send me updates".
9. In an empty state, say what is missing, then give the next step.
10. In a confirmation, say what is done: "Study archived". Write dates with the month as a word: "18 March 2027".

### Forms

1. Never disable the submit button. Let people press it, then show an error at each field that needs a fix and move the focus to the first one.
2. If there are 5 options or fewer, use radios. If there are more, use a select.
3. If a field applies to only some people, hide it behind a checkbox and show it right below when they tick it.
4. Check a field when people leave it, not while they type. Clear the error as soon as the value is right.
5. Use one column. Put one field on each row, in the order people think about them.
6. Give every field a visible label. A placeholder is an example, never the label.

### Choosing a pattern

1. Show only the next step when the work is a habit or has no real end. Not when it has an end, such as a form or an upload: show the total there.
2. Start an error with the fix, then give the reason, when people can do something about it. Not when there is no fix: start with the honest reason.
3. Put search on top and pages below when a list is longer than one screen and people both look things up and browse. A new search goes back to page 1. Not when the list is short (show it all) or when people only explore, as with images (use "Show more").
4. Ask before every delete, even if it could be restored, and name the item in the question. Not for what is easy to reverse, such as archiving: do it, with a toast and Undo.
5. Save by itself, with a quiet line in a fixed place ("Saved 14:32"), when the change affects only the person's own work. Not when it affects others at once, such as a published price: use a Save button.
6. Put a label on each finding ("Verified", "Guessed") when Claude lists findings or claims, with the basis beside it ("2 of 6 people"). Not for a single finding: say the doubt in the sentence.
7. Show a number with a comparison when the comparison changes how people read it, and name what it compares with. Not when it means nothing: show only the number.

## 3. Tokens

| Group | Tokens |
| --- | --- |
| Surfaces | `--ds-color-bg`, `-surface`, `-surface-sunken`, `-border-subtle` (dividers), `-border` (control edges). Floating parts: `-surface-overlay`, `-border-overlay`, `-scrim` (behind a dialog) |
| Text | `--ds-color-text`, `-text-muted` |
| Action | `--ds-color-accent`, `-accent-hover`, `-on-accent`, `-accent-soft`, `-accent-soft-text`, `-focus` |
| Status | `--ds-color-success`, `-warning`, `-danger`, each with `-soft`; `-danger-hover`, `-on-danger`; `-success-inverse` (on a block filled with `-text`) |
| Type | `--ds-font-sans`, `-heading`, `-mono`; `--ds-text-{xs,sm,base,lg,xl,2xl,3xl}` with `--ds-leading-*`; `--ds-weight-{regular,medium,semibold,bold}` |
| Space | `--ds-space-{1,2,3,4,5,6,8,10,12,16}` (4px steps: `space-4` = 16px) |
| Shape | `--ds-radius-{sm,md,lg,full}`, `--ds-shadow-{1,2,3}`, `--ds-control-height` (32px; 44px on touch), `--ds-control-height-lg` (44px), `--ds-card-pad` |
| Chart | `--ds-chart-{1..6}` (series, in order), `--ds-chart-other`, `--ds-chart-seq-{1..5}` (magnitude), `--ds-chart-div-{1..7}` (diverging, 4 = midpoint). Data only, never actions. |
| Motion | `--ds-duration-{fast,base,slow}`, `--ds-ease-{standard,enter,exit}`. Reduced motion sets durations to 0. |

The tables above and below write names in short form. For a full name, its light and dark value, or the token behind a value, run
`node calma-find.mjs <word>` next to `check-page.mjs`: `calma-find accent`, `calma-find btn primary`, `calma-find 12px`. Add `--json` for the whole list.

## 4. Components

| Component | Classes | Required markup and ARIA |
| --- | --- | --- |
| Button | `ds-btn` + `--primary` / `--secondary` / `--ghost` / `--danger`; `--lg`, `--icon` | `<button type="button">`. Icon-only: `aria-label`, SVG `aria-hidden="true"`. Loading: `aria-busy="true"`, keep the label; the starter script then ignores clicks, Enter and Space. |
| Link | plain `<a>` inside `.ds`, or `ds-link`, `ds-link--standalone` | A button does something. A link goes somewhere. |
| Field | `ds-field` > `ds-label` (+ `ds-label-note`), `ds-input` (`--lg`), `ds-hint`, `ds-field-error` | Source order: label, input, hint, error. Link hint and error with `aria-describedby`. Error: `aria-invalid="true"`. |
| Select | `<span class="ds-select">` around `<select>` (`ds-select--lg`) | Label it like an input. |
| Checkbox, radio | `<label class="ds-check"><input type="checkbox"> Text</label>`; group in `<fieldset class="ds-fieldset">` with `<legend>` | Radios always in a fieldset. Group error: a `ds-field-error` right after the `<legend>`, its id in the fieldset's `aria-describedby`. Mixed: `input.indeterminate = true` in script. |
| Card | `ds-card` > `ds-card-header` (`ds-card-title`, `ds-card-meta`), `ds-card-body`, `ds-card-footer` | Link card: add `ds-card--link` and put one `<a>` in the title. Do not wrap the card in `<a>`. |
| Disclosure (expandable card) | `<details class="ds-disclosure">` > `<summary class="ds-disclosure-head">` (`ds-disclosure-no`, `ds-disclosure-title`, `ds-disclosure-meta`), `ds-disclosure-body`; rows in `<ul class="ds-disclosure-list">` | Title: a heading. Number and meta are optional. Same `name` on all rows: one open at a time. No script; the arrow comes from the CSS. Actions go in the body, never in the head. Do not underline the title. |
| Empty, loading | `ds-card--empty`; `ds-skeleton` (`--title`, `--short`) | Empty: say what is missing and give the next step. Loading: `aria-busy="true"` on the container. |
| Callout | `ds-callout` (info) or `--success` / `--warning` / `--danger`; `ds-callout-icon`, `-body`, `-title`, `-actions`, `-close` | `role="note"` by default, `role="status"` for confirmations, `role="alert"` only for new urgent problems. |
| Confirm dialog | `<dialog class="ds-dialog" id="…">` > `<form method="dialog">` > `ds-dialog-icon`, `ds-dialog-title` (h2), `ds-dialog-body` (with `ds-dialog-item`: `<strong>` name, `<span>` what goes with it), `ds-dialog-actions` | For every delete, also one that could be restored. What is easy to reverse, such as archiving: do it, with a toast and Undo. Open it with `data-ds-dialog="<id>"` on a button. `aria-labelledby` (title), `aria-describedby` (body). Buttons in this order: safe (`ds-btn--secondary`, `value="cancel"`, `autofocus`), then `ds-btn--danger` with `value="confirm"`. Labels repeat the action ("Keep study", "Delete study"). Act on it with `dialog.addEventListener('ds-confirm', …)` (`event.detail.opener`). Never open a dialog from a dialog. |
| Toast | `calmaToast('Study archived', { detail: '…', undo: function () { … } })`; the script writes the markup (`ds-toasts`, `ds-toast`) | Says what is done, never a problem (use a callout). `detail` and `undo` are optional. It stays until closed: do not add a timer. While a dialog is open it waits, and shows after. |
| Row menu | `<div class="ds-menu" id="…" popover>` > `ds-menu-title`, `<div role="menu" aria-labelledby="<title id>">` > `ds-menu-item` (`--danger`), `ds-menu-sep` | One menu for all rows, outside the table. Row button: `popovertarget="<id>" aria-haspopup="menu" aria-expanded="false" data-ds-row="<row name>"` and an `aria-label`. Items: `<button role="menuitem" type="button" tabindex="-1">`, an icon on all or none; the risky one last, after `<div class="ds-menu-sep" role="separator">`. Act on it with `menu.addEventListener('ds-pick', …)` (`event.detail.item`, `.opener`). An item with `data-ds-dialog` opens that dialog, with the row name in its `ds-dialog-item`, and is not a pick: act on the dialog's `'ds-confirm'` event. |
| Tooltip | `data-ds-tip` on an icon-only button; the script writes `ds-tooltip` | Shows the `aria-label`. Optional second line: `aria-describedby` to a `hidden` element. Nothing vital in it: touch users never see it. Not on a disabled button. |
| Table | `ds-table-wrap` > `table.ds-table`; `ds-num`, `ds-table-select`, `ds-table-sort`, `ds-table-empty` | `<caption>`. First cell of a row: `<th scope="row">`. If the wrap can scroll: `tabindex="0" role="region" aria-labelledby="<caption id>"`. Sort: `aria-sort` on the `th`, a `<button class="ds-table-sort">` inside. |
| Tag | `ds-tag` + `--accent` (neutral highlight with an edge) / `--success` / `--warning` / `--danger`; `ds-tag-list`, `ds-tag-remove` | Read-only tags are 20px high and fit inside running text; filter chips and removable tags are 24px (44px on touch). Filter chip: `<button class="ds-tag" aria-pressed="false">`. Remove button: `aria-label="Remove <name>"` (24px target, 44px on touch). |
| Status group | `<section class="ds-status-group">` (plain) + `--waiting` / `--running` / `--done` > `ds-status-group-head` (`ds-status-group-icon`, `ds-status-group-title`, `ds-badge`), `ul.ds-status-list` > `li` (`ds-status-state`, `ds-status-main`, `ds-status-meta`), or `ds-status-empty` | Name the section with its heading (`aria-labelledby`). Every status has a word and an icon (`aria-hidden`); plain groups have no head icon. Row tags: `ds-tag` + a 16×16 SVG + the word: waiting `--warning`, failed `--danger`, running `--accent`, done `--success`, to do neutral. Buttons in rows are secondary or ghost. Icon paths: `/components/status-group/`. |
| Steps | `<ol class="ds-steps">` > `li` > `span.ds-steps-name`, `ds-steps-done` on the ones before the current | `aria-label` on the list, `aria-current="step"` on the current one, `<span class="ds-visually-hidden"> (done)</span>` in the done ones. The marks and the border come from the CSS: put a note beside the list, not in it. Up to 34rem wide; below 28rem only the current and next step show their name. The current step has a green dot that flashes three times (not with reduced motion, not on the last step, not below 17rem). Names of 1 or 2 short words: five very long ones can stick out of the box. |
| Decision | `ds-decision` > `ds-decision-title`, a `<p>` with the reason, `ds-check` labels with `ds-decision-option` (`<span>` name, `<span>` what it brings) | Open: `<fieldset>` with a `<legend>`, radios, `aria-describedby` to the reason; write "(suggested)" after your pick and never tick it. Decided: a `<div>` with a heading, a `ds-tag ds-tag--success` "Decided" and the answer as text. |
| Label-value list | `ds-dl-wrap` > `<dl class="ds-dl">` | Facts about one thing. One column in a narrow box. Comparing things: use a table. |
| Timeline | `ds-timeline-wrap` > `<ol class="ds-timeline">` > `li` (`ds-timeline-when`, then `<p>` or `<div>`); `ds-timeline-next` | Newest first. Real dates in `<time datetime>`. |
| Badge | `ds-badge`, `ds-badge--dot` (neutral: counts are not actions) | A dot needs `role="img"` and `aria-label`. |
| Session bar | `calma-bar.js` writes it (`ds-session-bar`, `ds-item-note`, `ds-feedback`) | For pages Claude makes, not for apps. Never write these classes yourself. Mark what can get a note with `data-ds-note`. See section 5. |
| Header | `ds-header` > `ds-header-brand`, `ds-header-menu`, `ds-nav`, `ds-header-actions` | Menu: `<button aria-expanded="false" aria-controls="<nav id>">`; Esc closes it (script). The nav folds below 46rem of header width. |
| Navigation | `ds-nav` > `ul` > `li` > `a.ds-nav-link`; `ds-sidenav` + `ds-sidenav-heading` | Current page: `aria-current="page"`. Each `nav` gets its own `aria-label`. |
| Tabs | `ds-tablist` (`role="tablist"`, `aria-label`), `ds-tab` (`role="tab"`), `ds-tabpanel` (`role="tabpanel"`) | `aria-selected`, `aria-controls` and `id` on each tab. Panels: `aria-labelledby`, `tabindex="0"` only if the panel holds nothing focusable (the script removes it otherwise), `hidden` when not selected. Only the selected tab has no `tabindex="-1"`. |
| Page shell | `ds-shell` on `<main id="main">` (`--narrow`, `--wide`) | One per page. No page CSS: use these instead of your own width, padding or gap. |
| Skip link | `ds-skip-link` | First element in `<body>`: `<a class="ds-skip-link" href="#main">Skip to content</a>`. Hidden until keyboard focus. |
| Page head | `ds-page-head` > `ds-page-head-title` (the h1), `ds-page-head-lede`; actions as a second child | One h1 per page. |
| Stack, cluster | `ds-stack` (`--tight`, `--loose`); `ds-cluster` (`--between`, `--end`) | Stack: vertical gaps. Cluster: wrapping row of buttons or tags. |
| Sidebar layout | `ds-layout-sidebar` > the narrow column, the content | A `ds-sidenav` as first child stays in view while the content scrolls. One column below 56rem. |
| Grid | `ds-grid` (`--sm`, `--lg`, `--cols-2`, `--cols-3`) | Auto-fill columns. Keep source order equal to reading order. |
| Stat tile | `ds-stat` > `ds-stat-label`, `ds-stat-value`, `ds-stat-delta` (`--up` / `--down` / `--flat`) | Put tiles in `ds-grid ds-grid--sm`. The value steps down in a narrow tile; shorten numbers past 7 digits ("1.2 bn"). The delta always has a sign or a word ("+12%", "No change"); add `ds-visually-hidden` "up" / "down" for screen readers. |
| Progress, meter | `ds-progress` on `<progress>`; `ds-meter` on `<meter>` | A `<label>` and the value in visible text beside the bar. Meter: set `low`, `high`, `optimum`. Neutral fill: not cobalt. |
| Chart frame | `ds-figure` > `ds-figure-caption`, an empty `<div class="ds-chart" id="…">`, `ds-legend`, a table in `<details>`; marks use `ds-series-1`…`6`, `ds-series-other`, `ds-seq-1`…`5` or `ds-div-1`…`7` with `currentColor`; SVG parts `ds-chart-text`, `ds-chart-grid`, `ds-chart-axis` | Draw with `calmaChart('#id', function (w, t) { return '<svg viewBox="0 0 ' + w + ' …">…</svg>'; })`, no library: `w` is the real width and `t` the text size, both in px, and it runs again at every new width. Build all sizes from `w` and `t`. SVG text does not wrap: put a long name on its own line above the bar. Escape names users typed. SVG: `role="img"` and `aria-label` with the headline. Name every series in the legend and show values or a table. Up to 4 series in a line chart or in upright stacked bars: also write each name on the chart, in `ds-chart-text`, beside the end of its line or beside its part of the last bar. Keep the legend. Leave the names out when the chart is narrow (`w` under `20 * t`) or when 2 names would touch. One axis, never two. Colours in order: `--ds-chart-1`…`6`; magnitude `--ds-chart-seq-1`…`5`; diverging `--ds-chart-div-1`…`7`. 7th series: fold into "Other" (`ds-series-other`). |
| Scale legend | `ds-scale` > a word, `<ol class="ds-scale-steps" aria-hidden="true">` with `<li class="ds-seq-N"><span class="ds-scale-value">15</span></li>` per step, a word | For steps of "how much" (heatmap, map) or gained and lost. The value is where the step starts. Write "the stronger the colour, the more", never "darker is more": in dark mode the strongest step is the lightest. |
| Diff | `<pre class="ds-code ds-diff">`; `ds-code--limit` | For a change someone approves. Plain text inside, as `git diff` writes it: `+`, `-`, a space for a line that stays, `@@ … @@` or `…` for lines left out. Write `<` as `&lt;`. `role="group"` and `aria-label="Change in <file>"`. Put it in a disclosure with "4 lines in, 1 out" in the `ds-disclosure-meta`. The script draws the lines and signs: do not write them. No Copy button. |
| Code block | `<figure class="ds-code-block">` > `<figcaption class="ds-code-block-name">`, `<pre class="ds-code">`; `ds-code--limit` | For a text people take: a command, a prompt, a message. Only the final text inside. The name says what it is ("PowerShell", "Message for Marta"). The script adds the Copy button: do not write it. `ds-code--limit` (both parts) only past about 60 lines, with `role="region"`, `aria-label` and `tabindex="0"`. |
| Hidden text | `ds-visually-hidden` | Words only a screen reader hears. |
| Form | `ds-form` | Caps the form at 32rem; put buttons in a `ds-cluster`. Printing is handled for you (`@media print`): always light, and chart data tables in a closed `<details>` print too (older browsers: open them in a `beforeprint` script). |

## 5. Patterns

Field with hint and error:

```html
<div class="ds-field">
  <label class="ds-label" for="email">Email <span class="ds-label-note">(work address)</span></label>
  <input class="ds-input" id="email" type="email" aria-invalid="true" aria-describedby="email-hint email-err">
  <p class="ds-hint" id="email-hint">We only use it to send the weekly summary.</p>
  <p class="ds-field-error" id="email-err">Add the part after @, for example marta.puig@studio.cat</p>
</div>
```

Link card:

```html
<article class="ds-card ds-card--link">
  <header class="ds-card-header">
    <h3 class="ds-card-title"><a href="/studies/checkout/">Checkout usability test</a></h3>
    <p class="ds-card-meta">6 participants</p>
  </header>
  <div class="ds-card-body"><p>Three people missed the promo-code field.</p></div>
</article>
```

Header, tabs and table: copy them from `templates/starter.html`. Confirm dialog, toast, row menu and tooltip: copy them from
`templates/showcase/` (`index.html`, `participants.html`, `study.html`).

Plan hub (a plan with open decisions): copy `templates/plan-hub.html` and link the hosted files. The page holds only `window.CALMA_HUB`, plain data with
`overview`, `evidence`, `decisions` and `record`; [calma-hub.js](https://marcvidalmoreno.github.io/calma-design-system/calma-hub.js) draws the tabs, saves the
answers and copies them for Claude. Do not write `ds-hub` classes or markup yourself. Give every decision, option and step an id that never changes, and
add 1 to `round` each time answers or notes have been worked in. Keep both script lines in their order: the bar first, then the hub. For a plan with an event in it, add `live`, `lookBack` and `extra`. Then run `node check-hub.mjs <page>` next to `check-page.mjs`. All fields: `/components/plan-hub/`.

Session bar (every page Claude makes): a bar at the top and at the bottom with the way back to the session, a count, "Copy" and "Copy and open session", and
a place for feedback. [calma-bar.js](https://marcvidalmoreno.github.io/calma-design-system/calma-bar.js) draws all of it, outside `<main>`, at the same place on every page:

```html
<head>… <meta name="claude-session" content="local_…"></head>
<body class="ds">
  <a class="ds-skip-link" href="#main">Skip to content</a>
  <main class="ds-shell" id="main">
    <fieldset class="ds-decision">…</fieldset>            <!-- counts, and gets a note field -->
    <figure data-ds-note="Armchair by the window">…</figure> <!-- gets a note field; the name goes into the copied text -->
  </main>
  <script src="https://marcvidalmoreno.github.io/calma-design-system/calma-bar.js"></script> <!-- last in <body> -->
</body>
```

1. Put `data-ds-note` on each thing Marc can have an opinion on: an option, an image, a sample, a finding. Without a value, the name is its heading, caption or `alt`.
   A field for the whole page always comes at the end.
2. Write no link back to the session, no copy button and no notes field of your own.
3. If a script draws items later, call `calmaBar.scan()` after it.
4. Leave out the `claude-session` line if there is no session. The bar then has only "Copy".
5. The bar says if the page is answered: "Waiting for you", "Not sent yet", then a green bar with "Answered". Each decision has its own "Open" or "Answered". Do not write these tags yourself.
6. When Marc's answers reach you, put `<meta name="claude-answered" content="2027-01-02T14:20">` (date and time of his message) in the `<head>`. When the work is done, add
   `<meta name="claude-answered-note" content="All 16 files are handled.">`. The page is then green in every browser. Take both lines out if you add a question to the page.

## 6. Check your page

1. Open the page at 1920, 1440, 1024 and 768px wide. The page must not scroll sideways.
2. Switch the system to dark mode. All text must stay readable.
3. Press Tab through the page. Every control must show the cobalt focus ring.
4. Run axe (WCAG 2.2 AA). Fix every serious and critical result.
5. Blur the page (squint, or set `filter: blur(6px)` on `<body>`). The main thing and the main button must still stand out, and the groups must still be separate.
6. Run `node check-page.mjs <page>`. It reports a missing Calma link, raw colours, unknown `ds-` classes and `--ds-` tokens (with the closest real name), ramp steps, spacing off the 4px grid, links such as "click here", two primary buttons in one view, a disabled submit button, fields without a label, and a session bar written by hand.
   If a page shows options to compare, put `data-ds-sample` on the box around each option: the checker counts primary buttons per box.
