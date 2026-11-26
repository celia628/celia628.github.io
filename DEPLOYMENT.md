# Celia Portfolio V3

- `portfolio-v3`: React / Vite source and deployment tools.
- `main`: built static website for https://celia628.github.io/.
- Visitor notes: separate Cloudflare Worker with persistent D1 storage.
- Production notes origin: `https://celia-portfolio-notes.jaxxi628.workers.dev`.
- Old Git commits remain available for rollback. Local preview notes, browser profiles and credentials are never published.

## Build the website

Use Node 22.12+ and run `npm ci`. Set `VITE_NOTES_API_URL` to the deployed notes Worker's HTTPS origin, without a trailing slash.

```sh
npm run check
node _dev/prepare-pages.cjs
```

Publish the contents of `dist` to the `main` branch. The preparation step creates direct-route entry pages, a 404 fallback, `.nojekyll`, and redirects for the old V1 project links.

## Notes API

`server/cloudflare/worker.mjs` serves only public notes. `schema.sql` initializes its D1 database without deleting existing data. Apply the schema once and deploy using the separate notes Wrangler configuration. Do not upload `.local-preview/guestbook.json`; it contains local/private test messages.

```sh
npx wrangler d1 execute celia-portfolio-notes --remote --file server/cloudflare/schema.sql --config wrangler.notes.jsonc
npx wrangler deploy --config wrangler.notes.jsonc
```

`wrangler.jsonc` is the original optional static-host template; the GitHub Pages release does not use it.

The API permits the production website origin, validates requests, uses parameterized SQL and a per-IP Worker rate limiter. Manage notes through the Cloudflare D1 console; no administrative credentials are exposed to the browser.
