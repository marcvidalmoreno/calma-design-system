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
