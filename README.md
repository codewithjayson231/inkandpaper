# Ink & Paper Stories — inkandpaper.work

Untold stories from Kenya and East Africa.

| File | Purpose |
| --- | --- |
| `index.html`, `app.js`, `styles.css` | the single-page app (hash routes: `#/articles`, `#/submit`, `#/article/<slug>`, admin) |
| `config.js` | Firebase config and site settings |
| `slug.js` | article URL slugs, shared by the app and the build |
| `scripts/build.mjs` | builds `dist/`: static `/article/<slug>/` pages, `sitemap.xml`, `404.html` |
| `.github/workflows/build.yml` | runs the build on push, hourly and on demand, and publishes `dist/` to the `site` branch, which Cloudflare Pages serves |
| `database.rules.json` | Firebase Realtime Database rules (published articles public, drafts admin-only) |
| `404.html` | 404 page for Cloudflare Pages |

Build: `node scripts/build.mjs` (Node 18+, no dependencies).

See **[DEPLOY.md](DEPLOY.md)** for deploying and the Firebase setup.
