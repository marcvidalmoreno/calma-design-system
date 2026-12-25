# Calma as a Design System artifact (2026-12-22)

- Artifact: https://claude.ai/artifact/Q2CEX5Z6WNFzYsc6nruySj (slug ba6cdb07-57b2-4f28-bfbc-6b582a69edc4), private (owner only), 68 files.
- Last published on 2026-12-25 from master@cbd02d5 (artifact version `1798201635-20ba`): Overlays round (confirm dialog, toast, row menu and tooltip, with `templates/calma-overlays.js`). Later CSS or script changes are not in the artifact until someone republishes.
- Removing CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC worked: the publishing tools appear in new sessions.

To update it after Calma changes (run from `scripts/calma-artifact/`; `out/` and `shots/` are ignored by git):
1. `node build.mjs` (writes `out/project`), `node check.mjs` (renders, opens the overlay parts, axe, compares every token with the CSS; look at `shots/`), `node build.mjs` again (writes the measured heights). A new token stops the build with "no usage": add its note to `src/usage.json`.
2. Send the changed files with `publish_files`: this slug, the live version as base_version, mode patch. Also send `project/design-system.json` with a new `lastChange` (read the live one first and keep its other keys). Read the live files first, in case something was edited on the page.
3. Never create it from the type again: that makes a second one.

`src/`: README.md (main guide), guides.txt (one block per component), previews.txt, overlays-demo.js (what the overlay previews do on a click), usage.json (token notes), cover.html.
