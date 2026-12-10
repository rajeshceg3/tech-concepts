# Updating an app

Fleet rule: **edit in the category repo first; repo `main` always equals live.**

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

Folders mirror the deployed web file set only.
