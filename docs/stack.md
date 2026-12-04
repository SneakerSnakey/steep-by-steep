# Stack: Tea steep timer

- Presentation: React, with Tailwind and shadcn, following DESIGN.md
- Logic: JavaScript, running in the browser
- Data: the browser's storage (my setup: the water temperature I can reach and my pot or gaiwan size)
- Build: Vite
- Save: git, backed up on GitHub
- Host: Cloudflare

## What Tea steep timer needs from it
Pick my tea from eight types, get the recipe with leaf amount and steep times adjusted for my water and teaware, and a one-button steep timer that flashes and plays a sound when it's time to pour off. The brewing info for the eight teas is built into the app, my setup is saved on my device, and it all works with no signal. The screen stays awake during a session.

## Past the line (possible future scope)
- The alert still firing when the phone is locked or the app is closed: needs something that runs while the app is closed, like push notifications sent from a server, or an installed phone app.
