# Calma as a Design System artifact (2026-12-22)

- Artifact: https://claude.ai/artifact/Q2CEX5Z6WNFzYsc6nruySj (slug ba6cdb07-57b2-4f28-bfbc-6b582a69edc4), private (owner only), 59 files.
- Last published on 2026-12-24 from master@2639f54: Charts round (with `templates/calma-charts.js`), compact tags, cobalt exception. Later CSS changes are not in the artifact until someone republishes.
- The commit and date of each build are written into `out/project/tokens.json`.
- Removing CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC worked: the publishing tools appear in new sessions.

To update it after Calma changes (run from `scripts/calma-artifact/`; `out/` and `shots/` are ignored by git):
1. `node build.mjs` (writes `out/project`), `node check.mjs` (renders, axe, compares every token with the CSS), `node build.mjs` again (writes the measured heights). A new token stops the build with "no usage": add its note to `src/usage.json`.
2. Send the changed files with `publish_files`: this slug, the live version as base_version, mode patch. Read the live files first, in case something was edited on the page.
3. Never create it from the type again: that makes a second one.

`src/`: README.md (main guide), guides.txt (one block per component), previews.txt, usage.json (token notes), cover.html.
