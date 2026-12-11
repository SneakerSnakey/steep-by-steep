# Steep by steep

Pick your Chinese tea, tap once, and know when to pour.

A steep timer for people who brew Chinese tea at home in steeps (me first), and who don't know every kind of tea. Pick one of eight teas, set your leaf, teaware size and water temperature, and it works out each steep's time and tells you when to pour off. If your setup will spoil the tea, it says what to change.

It's brushed in sumi ink on old kraft paper. The paper ages with every steep, and a piece of calligraphy writes itself beside the gaiwan while you wait.

## Run it on your computer

```
npm install
npm run dev
```

Then open http://localhost:5173.

Run the checks:

```
npm test
```

## Built with

React, Tailwind and Vite, running entirely in the browser.

## Where data is saved

Only in each person's own browser: the last setup you used, and the current session (kept for 2 hours after your last pour). Nothing is sent anywhere.
