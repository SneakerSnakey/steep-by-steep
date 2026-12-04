# Tea steep timer

Pick your Chinese tea, tap once, and know when to pour: a steep timer worked out from the tea, grams, teaware ml and water temperature. Runs in the browser.

## Commands
- Start dev server: `npm run dev`
- Run checks: `npm test`
- Screenshots at phone and laptop widths (dev server running): `node scripts/shots.mjs`

## Key docs (read before building)
- Product terms and goals: `CONTEXT.md`
- Visual design (colors, fonts, spacing): `DESIGN.md`
- Stack choices: `docs/stack.md`
- Active build spec: `docs/specs/`
- Steep formula values: `docs/research/steep_formula.md`
- Earlier prototype, reference only (not the app): `docs/references/old_build/`

## Working habits
- Check screens in Playwright at phone (390px) and laptop (1280px) widths, with zero console errors.
- Save a git checkpoint after each completed slice or refining change.
- Add an `@source` line in `src/index.css` for each new folder under `src/`.
