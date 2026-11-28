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
| inference-fieldbook | Cloudflare Pages | inference-fieldbook | direct upload |
| rust-traits-atlas | Cloudflare Pages | rust-traits-atlas | direct upload |
| cmake-clinic | Cloudflare Pages | cmake-clinic | git-bound to legacy repo cmake-clinic: sync folder into it and push |
| little-inference | Cloudflare Pages | little-inference | git-bound to legacy repo little-inference: sync folder into it and push |
| learn-esp32 | Vercel | learn-esp32-xi | binding check pending |
| learn-arduino | Vercel | learn-arduino-red | binding check pending |
| llm-inference-map | Vercel | llm-inference-drab | binding check pending |
| siphon-lab | Vercel | siphon-lab | binding check pending |
| token-traffic | Vercel | token-traffic | binding check pending |
| kv-cache | Netlify | kv-cache | binding check pending |
| kv-cache-preemption | Netlify | kv-cache-preemption | binding check pending |
| prefill-and-decode | Netlify | prefill-and-decode | binding check pending |

Folders mirror the deployed web file set only.
