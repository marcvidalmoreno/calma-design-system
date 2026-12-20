# Progress – Calma design system (2026-12-20)

Brief: the side-session brief "Marc's design system" (9 parts). Checklist state:

- [x] 1 Astro + Starlight set up; `npm run dev` → localhost:4321 (launch config: `~/Projects/.claude/launch.json`, name `design-system`). Git is local only; no GitHub repo yet (ask Marc).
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
  Demo ids use `__v__` (Round4.astro replaces it per variant). Dev server on 4321 won't see new pages: preview the build on 4322
  (`design-system-4322` in `~/Projects/.claude/launch.json`, `npm run build` after each change). No-hex check passes (2026-12-20): button press shadows moved to tokens `--ds-shadow-edge`, `--ds-shadow-pressed`, `--ds-shadow-pressed-soft` (`tokens/shape.mjs`, same in every feel); component CSS has no hex and no raw rgb. Round pages use a 64rem column (`Round4.astro`). Next: step 9 docs pages.
  Original item: Round 4 components in small groups (button, link, input/select/checkbox, card, callout, table, tag/badge, header/nav, tabs); states: hover, focus-visible, disabled, error, empty, loading. Component CSS goes in `src/styles/components/*.css`, tokens only (no hex). Same pattern as rounds 1–3: a `/rounds/<group>/` page with 2–3 stacked variants, Marc picks with AskUserQuestion, log in `docs/decisions.md`.
- [ ] 9–12 Docs pages per foundation and component, `templates/starter.html`, `CLAUDE-USAGE.md`, ux-reviewer + axe pass at 1920→768, delegate-judge at the end.

Marc's preferences: variants stacked one per line, not side by side; scoped class names (`ds-` prefix).
