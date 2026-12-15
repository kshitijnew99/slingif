# Slingif Agent Instructions

## Deployment Reminder (Cloudflare Workers)

- Slingif uses `@cloudflare/vite-plugin` v2 with `app/cloudflare.config.ts` and `cf` (no `wrangler.jsonc`).
- `npm run deploy` inside `app/` (`vinext-cloudflare deploy`) builds the app and deploys via `cf`. The public site is `https://slingif.com`.
- Keep `workersDev: false` and `previewUrls: false` in `app/cloudflare.config.ts`. Every deploy must leave the `workers.dev` addresses off so Google only sees `slingif.com`.
- `wrangler deploy` does **not** apply here unless `app/cloudflare.config.ts` is replaced with a `wrangler.jsonc` config.
- `cf` requires Node `v26.15.0` (`C:\Users\Asus\AppData\Local\node-v26.15.0-win-x64` on `PATH`); it crashes on default Node `v23.4.0`.
- **Release order for `app/` code, routes, or config:** commit the change, push it to GitHub, and only then deploy. Do not run `npm run deploy` for uncommitted or unpushed work.
- After the push succeeds, deploy to Cloudflare Workers with `npm run deploy` inside `app/` on Node `v26.15.0`, and offer to run that deploy. If any new binding/secret is added to `app/cloudflare.config.ts`, set that secret on the `slingif` Worker before or during the deploy.
