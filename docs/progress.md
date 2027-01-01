# Progress – Calma design system (2026-12-20)

Brief: the side-session brief "Marc's design system" (9 parts). Checklist state:

- [x] 1 Astro + Starlight set up; `npm run dev` → localhost:4325 (launch config: `~/Projects/.claude/launch.json`, name `design-system`). Git is local only; no GitHub repo yet (ask Marc).
- [x] 2 Inventory page `/inventory/` (`src/data/inventory.mjs`).
- [x] 3 Tokens: `tokens/colour.mjs`, `type.mjs`, `shape.mjs`, `foundations.mjs`, active picks in `tokens/config.mjs`. `scripts/build-css.mjs` writes `public/design-system.css` (fonts in `public/fonts/`) and `src/styles/generated/*`.
- [x] 4 `npm run check:contrast` (add `-- --variants` for all round-1 palettes).
- [x] 5 Round 1 colour → B Stone & cobalt.
- [x] 6 Round 2 type → B Atkinson Hyperlegible (scale ×1.25).
- [x] 7 Round 3 shape → A Crisp & compact (32px controls: add a 44px `lg` size for touch in round 4).
- [x] Name → Calma.
- [x] 8 Round 4 – 4a button+link picked (A + C's weighted primary → `src/styles/components/button.css`). Pattern for the rest:
  variants as plain CSS in `src/styles/variants/<group>/<A|B|C>.css` (final class names), names/pitches in `src/data/round4.mjs`,
  demo markup in `src/components/round4/<Group>Demo.astro`, page `src/content/docs/rounds/<group>.mdx` using `Round4.astro`.
  `build-css.mjs` scopes each file under `.r4[data-v='<group>-<key>']` and maps :hover/:focus-visible/:active to `[data-force~=…]`
  for frozen states. Promote a pick = copy its file to `src/styles/components/`. 4b field picked (C Guided → `src/styles/components/field.css`). 4c card + callout picked (A + coloured callout bar → `src/styles/components/card.css`, also holds `.ds-skeleton`). 4d table picked (A Lined → `src/styles/components/table.css`). 4e tag/badge picked (A Soft pills → `src/styles/components/tag.css`). 4f header/nav picked (A tweaked to A1, ink line + grey fill → `src/styles/components/nav.css`). 4g tabs picked (A Line → `src/styles/components/tabs.css`). Round 4 complete.
  Demo ids use `__v__` (Round4.astro replaces it per variant). Dev server on 4325 won't see new pages: preview the build on 4322
  (`design-system-4322` in `~/Projects/.claude/launch.json`, `npm run build` after each change). No-hex check passes (2026-12-20): button press shadows moved to tokens `--ds-shadow-edge`, `--ds-shadow-pressed`, `--ds-shadow-pressed-soft` (`tokens/shape.mjs`, same in every feel); component CSS has no hex and no raw rgb. Round pages use a 64rem column (`Round4.astro`). Next: step 9 docs pages.
  Original item: Round 4 components in small groups (button, link, input/select/checkbox, card, callout, table, tag/badge, header/nav, tabs); states: hover, focus-visible, disabled, error, empty, loading. Component CSS goes in `src/styles/components/*.css`, tokens only (no hex). Same pattern as rounds 1–3: a `/rounds/<group>/` page with 2–3 stacked variants, Marc picks with AskUserQuestion, log in `docs/decisions.md`.
- [x] 9 Docs pages (2026-12-20): `/foundations/{colour,type,shape}/`, `/components/{button,field,card,table,tag,nav,tabs}/`. Live demo via `src/components/docs/Live.astro` (round-4 demo markup in the `<group>-picked` scope, so frozen states still show), `DoDont.astro`, `Swatches`, `TypeScale`, `ShapeTokens`; page script for Menu and tabs in `src/components/docs/behaviour.ts`.
- [x] 10 `templates/starter.html` (header/nav, callout, cards, tabs with table and form, inline script) – checked light, dark and forced colours.
- [x] 11 `CLAUDE-USAGE.md` – how another project or Claude uses the file: rules, tokens, classes, ARIA, patterns.
- [x] 12 Quality pass: axe-core 4.14 (WCAG 2.2 A/AA) on 14 pages + starter at 1920/1440/1024/768, light and dark: 120 runs, 0 violations, no sideways scroll. ux-reviewer serious items fixed: forced-colours fallbacks (nav, tabs, callout bar, input focus, checkbox ticks), folded header visual order = Tab order, any non-label child of `.ds-field` sits after the error. Also: invalid field keeps its red edge on focus, "!" icon silent for screen readers, Starlight search "Ctrl K" hint hidden (axe label-in-name). Reviewer moderate/minor items fixed (2026-12-20): error bar drawn in the gutter (no shift); hints and errors 14px; buttons and tags wrap long labels (min height, not fixed); badge neutral and `--accent` tag a neutral highlight (cobalt stays "you can act"); scroll-driven edge fade on a scrolling tab row; a tab panel that holds something focusable drops its own tabindex (script); Esc closes the Menu; group error pattern for checkbox/radio fieldsets; card meta/body wrap long words. Docs site: `src/styles/layer-order.css` puts Calma's layers above Starlight's reset, so demo buttons are 14px as in real use. axe: 72 runs (8 pages + starter, 1920–768, light and dark), 0 issues.
- [x] 13 delegate-judge verdict; then ask Marc about Vercel. Vercel: not now (2026-12-20); docs stay local.
- [x] 17 High contrast (2026-12-24, emulated in Chrome, not on a real Windows theme): both legend swatches turned white while the bars kept their colours. Fixed in `data.css`; chart text and lines now take the user's text colour.
- [x] 14 (done 2026-12-24, `ChartPalette.astro`) Data page: show the full chart palette. `/components/data/` lists `--ds-chart-1` to `-6` in words, but its demo draws only series 1 and 2; add a six-swatch row (light and dark). All six are drawn today only in the Showcase report (`templates/showcase/reports.html`).
- [x] 15 (done 2026-12-24: Firefox draws it full height and rounded, no change needed) Meter in Firefox: check that the `ds-meter` fill has full height and rounded ends, like `ds-progress`. Commit 32c52f4 fixed and checked this in Chrome only; Firefox uses `::-moz-meter-bar` in `src/styles/components/data.css`.
- [x] 18 Overlays round (offered, picked and built 2026-12-24; **on a branch, waiting for Marc's OK to merge**): `/rounds/overlays/`.
  Picks (Marc): surface OK; dialog 1B + 1C; toast 2B; row menu 3B + 3C (his note said "3b and 3c", no option ticked); tooltip 4C.
  Built: tokens `surface-overlay`, `border-overlay`, `scrim`; `src/styles/components/{dialog,toast,menu,tooltip}.css`; hosted script
  `src/scripts/calma-overlays.js`; docs pages `/components/{dialog,toast,menu,tooltip}/`; showcase prototypes replaced;
  `scripts/overlay-states.mjs` opens each part in `npm run a11y`. The round page still shows the options as offered: its frames load
  `round-frames.css` (Calma without the four parts) and `src/components/overlays/overlays.js`.
  Calma artifact republished on 2026-12-25 from master@cbd02d5, with the four overlay parts (`scripts/calma-artifact/HANDOVER.md`). Not yet seen on the live page.
  Republished on 2027-01-01 from master@ec0d2db, with disclosure, status group, the plan hub and its parts, and the quick wins rules. Not yet seen on the live page.
  Republished on 2027-01-01 from master@4e5415d, with the new dark chart colours and the names-on-the-chart rule. Not yet seen on the live page.

Marc's preferences: variants stacked one per line, not side by side; scoped class names (`ds-` prefix).
