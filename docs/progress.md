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
- [ ] 8 Round 4 components in small groups (button, link, input/select/checkbox, card, callout, table, tag/badge, header/nav, tabs); states: hover, focus-visible, disabled, error, empty, loading. Component CSS goes in `src/styles/components/*.css`, tokens only (no hex). Same pattern as rounds 1–3: a `/rounds/<group>/` page with 2–3 stacked variants, Marc picks with AskUserQuestion, log in `docs/decisions.md`.
- [ ] 9–12 Docs pages per foundation and component, `templates/starter.html`, `CLAUDE-USAGE.md`, ux-reviewer + axe pass at 1920→768, delegate-judge at the end.

Marc's preferences: variants stacked one per line, not side by side; scoped class names (`ds-` prefix).
