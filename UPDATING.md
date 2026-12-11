# Updating an app

Fleet rule: **edit in the category repo first; repo `main` always equals live.**

Typography rule (fleet-wide): **uppercase is for labels, never for a sentence.** All-caps is only for a word or two that reads as a mark (a badge, a brand, a silkscreen part name, an axis or diagram label, a one- or two-word control). Never for a question, an instruction, a caption, a step title or a lesson title, whether the caps come from `text-transform`, a literal all-caps string, or `.toUpperCase()` on authored text. Fix the mechanism, not the wording. Full text and the measured example: `science-concepts/KIDS-APP-STANDARDS.md` § Typography.

Cue rule (fleet-wide): **the cue's wait scales with the sentence, and the copy recedes to .70 while the ring is up.** Never a flat dwell; never below .70, which is where body text still clears AA in both themes; never hide the sentence. A cue that marks an answer belongs on the question phase; a cue that marks a tap target keeps its place and gets the wait plus the fade. Old pattern to grep: `CUE_DWELL`, `+ CUE_DWELL`, `performance.now() + (RM2 ? 900 : 1500)`. Full text: `science-concepts/KIDS-APP-STANDARDS.md` § Cue timing and the question sentence.


1. Edit files in the app's folder here. Commit and push.
2. Deploy the folder to the app's existing host project (binding table below). Never create a new project or change the URL.
3. Run `scripts/verify-live.sh`. If live was edited directly (drift), re-sync the folder from live first.

## Deploy binding table

| App | Host | Project | Deploy method |
|---|---|---|---|
| borrow-room | Cloudflare Pages | borrow-room | direct upload (`wrangler pages deploy <folder>`) |
| debug-foundry | Cloudflare Pages | debugfoundry | direct upload |
| fountain-pen | Netlify | fountain-pen (85b22291-5533-4082-8cd7-f530fe872144) | direct upload of the folder to the existing site (`netlify deploy --prod --dir=<folder>`) |
| inference-fieldbook | Cloudflare Pages | inference-fieldbook | direct upload |
| rust-traits-atlas | Cloudflare Pages | rust-traits-atlas | direct upload |
| cmake-clinic | Cloudflare Pages | cmake-clinic | git-bound to legacy repo cmake-clinic: sync folder into it and push |
| little-inference | Cloudflare Pages | little-inference | git-bound to legacy repo little-inference: sync folder into it and push |
| learn-esp32 | Vercel | learn-esp32 (domain learn-esp32-xi) | git-connected to repo learn-esp32: sync folder into it and push (checked 2026-11-28) |
| learn-arduino | Vercel | unknown (no arduino project on the main team; serves learn-arduino-red.vercel.app) | Vercel CLI deploy of folder; project location unresolved as of 2026-11-28 |
| llm-inference-map | Vercel | llm-inference (domain llm-inference-drab) | git-connected to repo llm-inference: sync folder into it and push (checked 2026-11-28) |
| siphon-lab | Vercel | siphon-lab | not git-connected: Vercel CLI deploy of folder (checked 2026-11-28) |
| token-traffic | Vercel | token-traffic | git-connected to repo token-traffic: sync folder into it and push (checked 2026-11-28) |
| kv-cache | Netlify | kv-cache | not linked to git (API-verified 2026-11-28): dashboard/API upload of folder |
| kv-cache-preemption | Netlify | kv-cache-preemption | not linked to git (API-verified 2026-11-28): dashboard/API upload of folder |
| prefill-and-decode | Netlify | prefill-and-decode | not linked to git (API-verified 2026-11-28): dashboard/API upload of folder |
| continuous-batching-lab | Netlify | continuous-batching-lab (a9323820-a6a8-4573-b03b-8a47bc68dccf) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |
| flashattention-tiling-lab | Netlify | flashattention-tiling-lab (7af9a85e-eefc-49ce-9d6e-15bf234832e3) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |
| number-precision-lab | Netlify | number-precision-lab (157b938c-4ecd-4343-b7b6-002d878efd39) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |
| one-pass-then-many | Netlify | one-pass-then-many (cbb7451c-3043-466b-8ea0-5680279f81d8) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |
| paged-shelf-lab | Netlify | paged-shelf-lab (6af0d6f6-d145-4d01-a14f-9df1be501fc7) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |
| speculative-decoding-lab | Netlify | speculative-decoding-lab (af23d24d-b852-4faa-a7ae-43775c9b22cd) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |
| the-kv-shelf | Netlify | the-kv-shelf (215e2eef-cb50-4e2c-b31f-494e1a07df06) | not linked to git (API-verified 2026-12-11): direct upload of the folder (`netlify deploy --prod --dir=<folder>`) |

Folders mirror the deployed web file set only.
