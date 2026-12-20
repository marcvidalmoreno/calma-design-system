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
