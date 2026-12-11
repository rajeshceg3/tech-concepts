# Legacy Next.js build, moved aside 2026-12-11

This folder holds the Next.js/Turbopack build of Learn Arduino that used to sit at
`learn-arduino/index.html`. It is not what the live app serves and nothing on the
site references it.

The live app at https://learn-arduino-red.vercel.app/ is a Vite build: its
`index.html` (22,119 bytes) and its `assets/` folder are at the root of
`learn-arduino/`. Live does not serve `/_next/` or `/media/` at all (both return
404 there), so nothing in this folder is reachable on the live site.

Kept rather than deleted so the older build is not lost:

- `index.html` - the Next entry document, 19,375 bytes, title "LearnArduino"
- `_next/` - 16 files (static chunks and two font files)
- `media/` - 6 woff2 files

Two apps in one folder is how this got confused in the first place. The rule for
this folder is: root is the app that is live, this subfolder is history.
