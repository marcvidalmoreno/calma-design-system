# Calma

My own design system for calm, low-effort interfaces: quiet surfaces, one clear action per view, and colour that
means something.

## Why it exists

1. **Learn to build a design system from zero** with Astro and Starlight: tokens, a build step, a docs site.
2. **Learn the parts of a design system** in depth: foundations, components, states, accessibility, usage rules.
3. **Use it for the web pages Claude makes with me.** When a piece of Claude's output becomes a page (a report, an
   interactive tool to help decide something, a prototype or a proof of concept), it uses Calma. All those pages
   then look the same, follow the same patterns and are easy to recognise. It is also practice for my day job, where
   I work with and build design systems.

## How it works

The whole system is one CSS file: [`public/design-system.css`](public/design-system.css). It holds the tokens, the
base styles and every component. Pages with charts add one small script,
[`public/calma-charts.js`](public/calma-charts.js); pages with a confirm dialog, toast, row menu or tooltip add
[`public/calma-overlays.js`](public/calma-overlays.js); pages with a diff or a code block add
[`public/calma-code.js`](public/calma-code.js). A plan with open decisions is a page of plain data that
[`public/calma-hub.js`](public/calma-hub.js) draws. Pages Claude makes for me also load
[`public/calma-bar.js`](public/calma-bar.js): a bar with the way back to the Claude session, and fields for my feedback. This repo also holds the docs site (Astro + Starlight) that shows and explains it.

## Use it in a project

1. Link the hosted file in the `<head>`; the fonts come with it:
   `<link rel="stylesheet" href="https://marcvidalmoreno.github.io/calma-design-system/design-system.css">`
2. Put `class="ds"` on `<body>`.
3. For the Menu button or tabs, copy the small script at the end of [`templates/starter.html`](templates/starter.html).
4. For charts, add `<script src="https://marcvidalmoreno.github.io/calma-design-system/calma-charts.js"></script>` too; for a confirm dialog, toast, row menu or tooltip, the same with `calma-overlays.js`; for a diff or a code block, with `calma-code.js`.

The hosted file is the single source of truth: every push to `master` that passes the checks replaces it, and every linked
page follows. A page that must work offline or must never change can keep its own copy of the CSS with `fonts/` next to it.

Dark mode follows the system. You can force a theme with `data-theme="light"` or `"dark"` on `<html>`.
Full rules, tokens, classes and ARIA: [`CLAUDE-USAGE.md`](CLAUDE-USAGE.md). Working example page:
[`templates/starter.html`](templates/starter.html).

## What's in it

- **Foundations:** colour (stone neutrals, cobalt accent, status colours), type (Atkinson Hyperlegible, ×1.25 scale),
  shape (4px grid, 32px controls with a 44px touch size, radii, shadows) and motion tokens.
- **Components:** button, link, field (input, select, checkbox, radio), card, disclosure, diff, code block, callout, table, tag and badge, status group,
  header and navigation, tabs, confirm dialog, toast, row menu, tooltip, steps, decision, label-value list, timeline. Each one has hover, focus, disabled, error, empty and loading states where they apply.

## Principles

- **Cobalt means "you can act."** It goes on primary buttons, links and the focus ring. The info callout is the one exception. "You are here"
  marks in nav and tabs stay neutral.
- **One primary button per view.** Everything else is secondary or ghost.
- **Links are always underlined,** except nav links.
- **Colour never carries meaning alone.** Every status colour comes with a word or an icon.
- **Tokens only.** Components use no raw hex or off-grid values.

## Keep projects up to date

Pages that link the hosted file need nothing: they follow `master`. A page with its own copy is updated by hand.

## Run the docs locally

```
npm install
npm run build
npm run preview
```

`npm run build` regenerates `public/design-system.css` from `tokens/`, checks contrast, runs the lint, then builds the site.
The preview serves the built site at http://localhost:4325 (add `-- --port 4322` to run it next to `npm run dev`).
Run `npm run build` again after each change, or the preview shows stale CSS. The docs site isn't hosted yet; only the CSS, fonts, scripts and [starter](https://marcvidalmoreno.github.io/calma-design-system/starter.html) are.

## Checks

| Command | What it checks |
| --- | --- |
| `npm run lint` | No raw colours in component CSS; the starter page and the plan hub pass the page check; every class CLAUDE-USAGE.md names exists |
| `npm run check:contrast` | Every text and UI colour pair meets WCAG AA, light and dark |
| `npm run a11y` | axe (WCAG 2.2 A/AA) and no sideways scroll on every docs page and the starter, at 1920, 1280, 768 and 375px, light and dark. Also opens the dialog, toast, row menu and tooltip and checks how they behave, and uses the plan hub and the session bar like a reader does. Needs a build first; `-- --quick` runs one width |
| `npm run verify` | All of the above, in order. GitHub Actions runs it on every push ([`.github/workflows/verify.yml`](.github/workflows/verify.yml)) |

## Layout

| Path | What it holds |
| --- | --- |
| `tokens/` | Token sources (colour, type, shape); `config.mjs` picks the active set |
| `scripts/` | `build-css.mjs` (writes the CSS file), `check-contrast.mjs`, `lint.mjs`, `check-page.mjs` (checks one HTML page), `a11y.mjs` (axe and reflow), `overlay-states.mjs` (the floating parts, open), `hub-states.mjs` (the plan hub, used), `bar-states.mjs` (the session bar, used), `check-hub.mjs` (checks the content of one plan hub) |
| `src/styles/components/` | Component CSS |
| `src/content/docs/` | Docs pages: `/foundations/`, `/components/` |
| `templates/starter.html` | A starter page using the system |
| `templates/plan-hub.html` | A plan hub with made-up content: copy it, change the content |
| `templates/page-icon.svg` | The tab icon of the pages Claude makes: the build puts it in the copies in `~/Claude/pages/calma/`, not in the public starter. The session bar goes into the starter the same way |
| `docs/` | [`progress.md`](docs/progress.md) (checklist) and [`decisions.md`](docs/decisions.md) (why each choice) |

## Status

Version 0.1. Foundations, components, docs, starter page and an accessibility pass (axe: 0 issues at 1920–768,
light and dark) are done; `npm run verify` re-checks accessibility on every push. Small open polish items are listed in [`docs/progress.md`](docs/progress.md).
