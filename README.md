# Tech Concepts

Interactive tech and CS concept apps. One folder per app; every folder is byte-identical to the live deployment.

**Standing rule: edit in this repo first. `main` always equals live.** See UPDATING.md.

| Folder | Live URL | Host |
|---|---|---|
| borrow-room | https://borrow-room.pages.dev | Cloudflare Pages |
| cmake-clinic | https://cmake-clinic.pages.dev | Cloudflare Pages |
| debug-foundry | https://debugfoundry.pages.dev | Cloudflare Pages |
| fountain-pen | https://fountain-pen.netlify.app | Netlify |
| inference-fieldbook | https://inference-fieldbook.pages.dev | Cloudflare Pages |
| kv-cache | https://kv-cache.netlify.app | Netlify |
| kv-cache-preemption | https://kv-cache-preemption.netlify.app | Netlify |
| learn-arduino | https://learn-arduino-red.vercel.app | Vercel |
| learn-esp32 | https://learn-esp32-xi.vercel.app | Vercel |
| little-inference | https://little-inference.pages.dev | Cloudflare Pages |
| llm-inference-map | https://llm-inference-drab.vercel.app | Vercel |
| prefill-and-decode | https://prefill-and-decode.netlify.app | Netlify |
| rust-traits-atlas | https://rust-traits-atlas.pages.dev | Cloudflare Pages |
| siphon-lab | https://siphon-lab.vercel.app | Vercel |
| token-traffic | https://token-traffic.vercel.app | Vercel |
| continuous-batching-lab | https://continuous-batching-lab.netlify.app | Netlify |
| flashattention-tiling-lab | https://flashattention-tiling-lab.netlify.app | Netlify |
| number-precision-lab | https://number-precision-lab.netlify.app | Netlify |
| one-pass-then-many | https://one-pass-then-many.netlify.app | Netlify |
| paged-shelf-lab | https://paged-shelf-lab.netlify.app | Netlify |
| speculative-decoding-lab | https://speculative-decoding-lab.netlify.app | Netlify |
| the-kv-shelf | https://the-kv-shelf.netlify.app | Netlify |

Note: the seven lab apps above were added 2026-12-11. They had no source folder here before: they existed only as deployed files on Netlify, so this repo is now their source of record.

Note: "Little Continuous Batching" is not here: its live URL (shelf-mechanisms.vercel.app/continuous-batching/) currently returns 404 along with the whole shelf project family, so there is nothing live to mirror.

New tech-concept apps: add a folder here first, deploy from the folder, then add the row above.
Verify any folder against live: `scripts/verify-live.sh`.
