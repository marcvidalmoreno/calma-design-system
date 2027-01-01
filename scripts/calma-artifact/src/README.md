Calma is a design system for calm, low-effort interfaces: quiet surfaces, one clear action per view, and colour that means something. It is plain HTML classes and one stylesheet. Three small scripts go with it: `templates/calma-charts.js` for charts, `templates/calma-overlays.js` for the confirm dialog, toast, row menu and tooltip, and `templates/calma-hub.js`, which draws a whole plan hub. There are no React components: write the markup shown in each component's guidelines.

## Start a page

1. Load `components/bundle.css`. It holds every token, the base styles and all components. Keep the four files of `fonts/` one level above it (`../fonts/`), or change the four `url()` paths.
2. Put `class="ds"` on `<body>`. Base styles apply only inside `.ds`.
3. Start from `templates/starter.html`: a complete working page. Copy the script at its end when the page has a Menu button, tabs or a loading button.
4. If the page has a confirm dialog, toast, row menu or tooltip, add `templates/calma-overlays.js` in a `<script>` before your own script.
5. Dark mode follows the system. To force a theme, set `data-theme="light"` or `data-theme="dark"` on `<html>`.
6. If the page is a plan with open decisions, start from `templates/plan-hub.html` instead: see PlanHub.

Tokens are CSS variables with the same names as in `tokens.json`: `ds-color-text` is `var(--ds-color-text)`. A text style such as `ds-text-lg` is the pair `var(--ds-text-lg)` and `var(--ds-leading-lg)`.

The stylesheet uses cascade layers (`ds.tokens`, `ds.base`, `ds.components`), so any CSS outside a layer wins over Calma.

## The rules

1. Use tokens only. No hex, no `rgb()`, no pixel values off the 4px grid.
2. Use colour roles (`ds-color-*`), never ramp steps (`ds-neutral-700`) in a design. Roles switch for dark mode; ramps do not.
3. Use cobalt (`ds-color-accent`) only for things people can act on: the primary button, links, the focus ring, an active filter chip, a checked box. The info callout is the one exception; do not add others.
4. Show one primary button per view. Everything else is secondary or ghost.
5. Keep links underlined. Navigation links are the only exception.
6. Mark "you are here" with a dark line and a grey fill (`aria-current="page"` or `aria-selected="true"`), never with cobalt.
7. Give every status colour a word or an icon. Colour alone never carries meaning.
8. Write labels in sentence case. Start button labels with a verb.
9. Do nothing for touch: controls grow from 32px to 44px by themselves when a finger is the main pointer (`pointer: coarse`). Do not set a fixed height on a control. Use the `lg` sizes only for a control that must be 44px with a mouse too: `ds-btn--lg`, `ds-input--lg`, `ds-select--lg`.
10. Use the class names listed here. Do not invent new `ds-` classes; put your own in another namespace.
11. Group with space first, cards second. Make the gap between groups clearly larger than the gap inside a group (`ds-space-8` and `ds-space-4`). Use a card only for a thing that stands alone, such as one study or one result. Do not put a card inside a card.
12. Put the main button first in forms and pages, then secondary, then ghost. Put it last in dialogs: the safe button comes first there.

## Words

- Speak plainly and to the person: "You can still edit the questions."
- Buttons are a verb and its object, and make sense out of context: "Save changes", "Delete survey", "Send a reminder".
- Put the rule before the mistake, in the hint: "We only use it to send the weekly summary."
- An error says what went wrong and how to fix it, with an example: "Add the part after @, for example marta.puig@studio.cat".
- An empty state says what is missing and what happens next: "No archived studies. Closed studies move here after 90 days."
- Shorten long numbers past 7 digits ("1.2 bn"). Write the sign or a word on a change ("+12%", "No change").
- Mark the exception: if most fields are required, mark the optional ones "(optional)".
- Start headings, labels, links and list items with the word people look for: "Password rules", not "Some information about passwords".
- Name the destination in the link: "See the March report". Do not write "click here", "here", "read more" or "learn more".
- Use one word for one thing on the whole page. If the button says "Archive", the toast says "archived", not "stored".
- Write numbers as numerals: "3 studies", not "three studies".
- End full sentences with a full stop. Leave it out after headings, labels, buttons, tags and one-line hints or errors.
- Do not write "my" in the interface: "Studies" or "Your studies", not "My studies".
- Do not blame the reader in an error, and do not write "Invalid input".
- Word a checkbox as what happens when it is ticked: "Send me updates", not "Do not send me updates".
- In a confirmation, say what is done: "Study archived". Write dates with the month as a word: "18 March 2027".
- No capitals for sentences. No emoji: Calma's own copy has none.

## Forms

1. Never disable the submit button. Let people press it, then show an error at each field that needs a fix and move the focus to the first one.
2. If there are 5 options or fewer, use radios. If there are more, use a select.
3. If a field applies to only some people, hide it behind a checkbox and show it right below when they tick it.
4. Check a field when people leave it, not while they type. Clear the error as soon as the value is right.
5. Use one column. Put one field on each row, in the order people think about them.
6. Give every field a visible label. A placeholder is an example, never the label.

## Colour

Screens are almost colourless on purpose. Stone greys carry the structure and cobalt is the one saturated colour, so the eye finds the action before it reads a word. Green, amber and red appear only when something needs attention.

- Page on `ds-color-bg`; cards, header and inputs on `ds-color-surface`; wells, hover fills and "current" fills on `ds-color-surface-sunken`.
- Anything that floats over the page (dialog, toast, row menu) sits on `ds-color-surface-overlay` with a `ds-color-border-overlay` edge; `ds-color-scrim` dims the page behind a dialog.
- Text in `ds-color-text`; meta, hints and captions in `ds-color-text-muted`.
- `ds-color-border-subtle` is for decorative dividers and card edges. `ds-color-border` is for control edges that must be seen.
- Text on a cobalt fill is `ds-color-on-accent`, never white: in dark mode the fill is light and its text is dark.
- One cobalt fill per view. A second filled button splits attention.
- Never colour headings or icons cobalt for decoration: people will try to click them.

Every text pair in Calma reaches 4.5:1 and every control edge or icon 3:1, in both themes. The exceptions are `ds-color-border-subtle`, which is decoration, and two light-mode chart colours (see Charts).

## Type

Everything is set in Atkinson Hyperlegible Next, with Atkinson Hyperlegible Mono for code. The letters that are easy to confuse (I l 1, O 0, rn m) are pulled apart, so fewer words are misread at small sizes. One family keeps one voice: hierarchy comes from size and weight, not from switching fonts. Both are under the SIL Open Font License 1.1.

- Use the steps, with their own line height. Each is 1.25× the one below (small text sits closer).
- `h1` to `h4` inside `.ds` are already `ds-text-3xl`, `ds-text-2xl`, `ds-text-xl` and `ds-text-lg`, weight 700, tracking -0.01em.
- Body text and inputs are 16px (`ds-text-base`), so iOS never zooms into a field.
- Weights: `--ds-weight-regular` 400 for text, `--ds-weight-medium` 500 for tags and nav, `--ds-weight-semibold` 600 for labels and UI, `--ds-weight-bold` 700 for headings. No more than two in one block.
- Keep lines to about 64 characters (`ds-measure-prose`).
- Capitals only for tiny section labels (`ds-text-xs`, letter-spaced), never for sentences.

## Space, shape and layout

Calma is crisp and compact, so dense screens stay easy to scan.

- Space only with `ds-space-*`, a 4px grid. Related things sit closer than unrelated ones: label to field `ds-space-1` or `ds-space-2`, fields in a form `ds-space-4` or `ds-space-5`, cards in a grid `ds-space-4`, sections `ds-space-8` or more. The gaps alone should show the grouping.
- Corners are small: `ds-radius-sm` (4px) for checkboxes, callouts, tabs and read-only tags, `ds-radius-md` (6px) for buttons, inputs and filter chips, `ds-radius-lg` (8px) for cards. `ds-radius-full` is for badges and progress bars only. A read-only tag is told from a button by its height: 20px, with no edge.
- Controls are 32px high with a mouse and 44px on touch (`ds-control-height` changes by itself under `pointer: coarse`). `ds-control-height-lg` is 44px everywhere.
- Borders first, shadows rarely. Hold a surface with a 1px border. `ds-shadow-1` lifts the primary button, `ds-shadow-2` a link card on hover, `ds-shadow-3` is for overlays.
- Build pages from PageShell, PageHead, StackCluster, Grid and Form instead of your own widths and gaps.

## States

- **Hover** uses a grey fill or a stronger line, only on devices that can hover.
- **Pressed**: a part with an edge is pushed in (the primary button swaps its raised bottom edge, `ds-shadow-edge`, for `ds-shadow-pressed`; filter chips do the same). A flat part gets one step darker: navigation links, tabs, menu items, sort buttons, disclosure heads. A tap has no hover, so this is the only sign that it landed.
- **Focus** is a solid 2px `ds-color-focus` ring, 2px outside the control. Inputs instead get a cobalt edge and a soft 4px halo. Never remove it.
- **Disabled** is a sunken fill with muted text. Use it only when the reason is visible nearby, and never on a submit button.
- **Loading** keeps the label and adds a spinner, or shows skeleton bars in the shape of the content, so nothing jumps.
- **Error** is a red bar on the leading edge, a red border and a message above the field.
- **Empty** says what is missing and offers the next step.

## Overlays

- Ask first, with a ConfirmDialog, only for what nobody can undo. Otherwise do it and show a Toast with Undo.
- A Toast says what is done, never a problem.
- A RowMenu holds the actions of one table row. A Tooltip names an icon-only button.
- On screen the order is menu, dialog, toast, tooltip. A dialog never opens a dialog, and a toast waits until the dialog closes.

## Motion

Fast and quiet: under about 200ms a change reads as an instant result.

| Variable | Value | Use |
| --- | --- | --- |
| `--ds-duration-fast` | 90ms | Colour and border changes on hover and press |
| `--ds-duration-base` | 140ms | Shadows, bar fills |
| `--ds-duration-slow` | 220ms | The longest step; also sets the spinner and skeleton speed |
| `--ds-ease-standard` | cubic-bezier(0.2, 0, 0, 1) | Changes in place |
| `--ds-ease-enter` | cubic-bezier(0, 0, 0, 1) | Things that open |
| `--ds-ease-exit` | cubic-bezier(0.4, 0, 1, 1) | Things that close |

Reduced motion sets every duration to 0. Always take durations from these variables, so this keeps working.

## Icons and logo

Calma ships no icon set and no logo. Set the name "Calma" in plain type (`ds-header-brand`).

The few icons in its own examples (search, add, close, info, success, warning, error) are inline SVG line drawings: 16 or 20 unit view box, `fill="none"`, `stroke="currentColor"`, stroke width 1.6 to 1.8, round ends. Match that when you need another. Give a decorative icon `aria-hidden="true"` and an icon-only button an `aria-label`.

## Charts

- Draw charts inside ChartFrame with `calmaChart` from `templates/calma-charts.js`. It gives your function the real width and text size and runs it again at every new width, so text keeps its size on a phone.
- Take series colours in order, `ds-chart-1` to `ds-chart-6`; never skip or cycle. Fold a 7th series into "Other" (`ds-chart-other`).
- Use `ds-chart-seq-1` to `ds-chart-seq-5` for one-hue magnitude, least to most, and `ds-chart-div-1` to `ds-chart-div-7` for diverging values, where 4 is the midpoint. Give steps a scale legend (`ds-scale`) and write "the stronger the colour, the more", never "darker is more".
- Always show value labels or a table, and name every series in the legend. In light mode `ds-chart-5` and `ds-chart-6` are below 3:1 on white.
- Up to 4 series in a line chart or in upright stacked bars: also write each name on the chart, in `ds-chart-text`, beside the end of its line or beside its part of the last bar. Keep the legend. Leave the names out when the chart is narrow (`w` under `20 * t`) or when 2 names would touch.
- One axis, never two. Chart colours name data, never actions.

## Check a page

1. Look at it at 1920, 1440, 1024 and 768px wide. It must not scroll sideways.
2. Switch to dark mode. All text stays readable.
3. Press Tab through it. Every control shows the focus ring.
4. Count the filled cobalt buttons: one per view.
5. Blur the page (squint, or set `filter: blur(6px)` on `<body>`). The main thing and the main button must still stand out, and the groups must still be separate.

## Limits of this copy

- The source is Calma's code. Change a value there first, then publish this copy again.
- `components/bundle.css` also holds the token values. Values edited on this page win in the previews here, but they do not reach the code.
- Editing the fonts or a text style on this page does not restyle the components: they read `--ds-font-*` and `--ds-text-*` from the stylesheet. The same is true for the four `ds-measure-*` sizes.
- Calma has only the components listed here. There is no switch, pagination or date picker, and the only menu is the row menu. Build the page without them, or say that the piece is outside the system.
