# Steep by steep

Pick your Chinese tea, tap once, and know when to pour: a steep timer worked out from the tea, grams, teaware ml and water temperature. Runs in the browser.

## Commands
- Start dev server: `npm run dev`
- Run checks: `npm test`
- Screenshots at phone and laptop widths (dev server running): `node scripts/shots.mjs`
- Live at: https://steep-by-steep.dom-ain.workers.dev (Cloudflare Workers, config in `wrangler.jsonc`)
- Ship updates as a candidate first: `npx wrangler versions upload`, check its preview link, then `npx wrangler versions deploy`. Never `npx wrangler deploy` straight to live.

## Key docs (read before building)
- Product terms and goals: `CONTEXT.md`
- Visual design (colors, fonts, spacing): `DESIGN.md`
- Stack choices: `docs/stack.md`
- Finished specs are history, not instructions: `docs/specs/archive/`. A new feature's spec goes in `docs/specs/`.
- Steep formula values: `docs/research/steep_formula.md`
- Earlier prototype, reference only (not the app): `docs/references/old_build/`

## Key files
- What the app does (session, saving, sound, Back, what the gaiwan shows): `src/use-tea.js`
- The look only draws it: calligraphy in `src/looks/ink.jsx` (styles in `src/index.css`, every size in `--u` units). A change to behavior goes in `use-tea.js`.
- Buttons: `src/components/buttons.jsx`; the painted timer: `src/components/painted-timer.jsx` with digits in `src/assets/digits`; the steep's seal: `src/components/steep-count.jsx`; drawing on the paper: `src/components/drawing.jsx` and `src/lib/ink-stroke.js`
- Shelved, nothing opens them: the water and night styles (`src/looks/modern.jsx`, `modern.css`, `ground.jsx`, `dial.jsx`, `look-picker.jsx`).
- How leaves lie, float and tumble: `src/lib/leaves.js`
- Session rules (pour, discard, finish, coming back within 2 h): `src/lib/session.js`
- Everything saved to browser storage goes through `src/lib/storage.js`
- Steep time formula: `src/lib/steep.js`; brew check levels and note wording: `src/lib/brew.js`
- The 8 teas and their base times: `src/data/teas.jsx`
- Calligraphy: pieces in `src/data/scrolls.js`, picking and writing pace in `src/lib/scrolls.js`, drawing in `src/components/scroll.jsx`
- Paper aging: `src/lib/age.js` and `src/components/paper.jsx`; pour-off: `src/components/alert.jsx`
- Sound (water, birds, mute): `src/lib/sound.js`; the bell: `src/lib/alert.js`
- Tea list banner: `src/components/tea-scroll.jsx`, its torn outline and holes in `src/lib/cloth.js`; the picked tea flying to the title and the gaiwan: `src/components/tea-flight.jsx`
- Other moving parts: what they should look like in `src/lib/motion.js`; gaiwan with leaves, water, steam and the pour in `src/components/gaiwan.jsx`; the ink countdown (WebGL) in `src/components/ink-water.jsx`; brush sliders in `src/components/ui/slider.jsx`

## Working habits
- Check screens in Playwright at phone (390px) and laptop (1280px) widths, with zero console errors.
- Save a git checkpoint after each completed slice or refining change.
- Push to GitHub (`git push`) when wrapping up a work session, after shipping an update, or when I ask for a backup. Not after every checkpoint.
- Add an `@source` line in `src/index.css` for each new folder under `src/`.
- `src/fonts/tea-glyphs.woff` holds only the characters the app writes today. A new text or character means cutting it again from Yuji Boku (`python3 -m fontTools.subset`).
