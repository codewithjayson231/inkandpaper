# Deploying inkandpaper.work

The site is a single-page app (`index.html`, `app.js`, …) plus static pages
generated from Firebase by `scripts/build.mjs`. **The folder to deploy is
`dist/`** (built by the script), not the repo root.

```
node scripts/build.mjs        # or: npm run build   (Node 18+, no dependencies)
```

This writes:

| Output | What it is |
| --- | --- |
| `dist/index.html`, `app.js`, `styles.css`, … | the app, copied as-is |
| `dist/article/<slug>/index.html` | one real page per published article: full text, title, description, Open Graph, JSON-LD, canonical `https://inkandpaper.work/article/<slug>/` |
| `dist/article/<slug>/cover.jpg` | the cover image as a real file (Firebase stores it as base64), used for social previews |
| `dist/sitemap.xml` | home page + every published article |
| `dist/404.html` | real 404 page. Cloudflare Pages returns it with status 404 for unknown URLs |
| `dist/build-id.txt` | fingerprint of the build (lets the workflow skip unchanged deploys) |

Slugs come from the article title (`slug.js`, shared by the app and the build).
If an article's title changes, its URL changes too. To pin a URL, add a `slug`
field to the article in Firebase.

---

## Order of steps (important)

1. **Firebase Auth**: turn on sign-in for the admin (below). The new admin
   area asks for a sign-in.
2. **Deploy the new code** (see *How the site goes live* below).
3. **Publish the new database rules** (`database.rules.json`). Do this *after*
   step 2: the old `app.js` reads the whole `/articles` node, which the new
   rules refuse.

### 1. Admin sign-in (Firebase Authentication)

1. Firebase console → project **ink-and-paper** → **Build → Authentication** →
   *Get started* → **Sign-in method** → enable **Email/Password**.
2. **Users → Add user**: your admin email and a strong password.
3. Copy that user's **User UID**.
4. Optional but recommended: in **Settings → User actions**, untick
   *Enable create (sign-up)* so nobody else can create accounts.

The admin is still at `https://inkandpaper.work/#/admin/<your secret path>`;
it now shows a sign-in form first. "Exit Admin" signs you out.

### 3. Database rules

1. `database.rules.json` already contains the admin UID
   (`sAHUCRwWbvOF3Du3FhdoaLWquuq2`, user codewithjayson231@gmail.com). If you
   ever change the admin account, replace it everywhere in the file.
2. Firebase console → **Realtime Database → Rules** → paste → **Publish**
   (or `firebase deploy --only database`).

What they do:

* `/articles`: visitors can read **published articles only** (the query
  `orderBy status = published`, or a single published article). Drafts and
  scheduled articles are readable by the admin only. Only the admin can write.
  Visitors can only add +1 to a published article's `views`.
* `/submissions`, `/subscribers`: anyone can *add* an entry (the submit form,
  the newsletter box), with size limits. Only the admin can read or delete.
* `/comments`: public read. Anyone can add a comment (name ≤ 50, text ≤ 2000
  characters) but not edit or delete one. The admin can delete.
* `/likes`, `/reactions`, `/analytics`: public read. Visitors can only change
  counters by ±1.

Check in the console's **Rules Playground**:
* read `/articles` unauthenticated → **denied**
* read `/articles/<a draft id>` unauthenticated → **denied**
* read `/articles/<a published id>` unauthenticated → **allowed**

You can also check by opening
`https://ink-and-paper-default-rtdb.firebaseio.com/articles.json` in a
browser. It should say `Permission denied`.

> Scheduled articles: before, every visitor's browser could publish a
> scheduled article. Visitors can no longer see those, so a scheduled
> article now goes live the next time you have the admin open (it checks
> every minute).

---

## How the site goes live

```
push to main / hourly / "Run workflow"
   → GitHub Actions: node scripts/build.mjs  (reads Firebase)
   → dist/ is pushed to the  site  branch   (only when it changed)
   → Cloudflare Pages project "inkandpaper-site" (connected to this repo,
     production branch = site, no build command) deploys it
   → inkandpaper.work and www.inkandpaper.work
```

* A newly published article goes live within the hour. To make it live
  right away: GitHub → **Actions → Build static article pages → Run workflow**.
* Code changes go live when they are pushed to `main`.
* The `site` branch is generated. Don't edit it by hand: each build replaces it.

Cloudflare Pages project settings (Workers & Pages → inkandpaper-site →
Settings → Build):

| Setting | Value |
| --- | --- |
| Git repository | codewithjayson231/inkandpaper |
| Production branch | `site` |
| Build command | *(empty)* |
| Build output directory | `/` |
| Preview deployments | none (optional) |
| Custom domains | inkandpaper.work, www.inkandpaper.work |

Zone setting: **Caching → Configuration → Browser Cache TTL = Respect Existing
Headers**, so browsers always check for a new version (it was 4 hours).
The build also adds `?v=<hash>` to `app.js`, `config.js`, `slug.js` and
`styles.css` in every page.

The old Direct Upload project **inkandpaper** is no longer used. It can be
deleted once you're happy with the new one.

### Alternative: Direct Upload with Wrangler

If you ever go back to a Direct Upload project, add repository secrets
`CLOUDFLARE_API_TOKEN` (permission *Account → Cloudflare Pages → Edit*) and
`CLOUDFLARE_ACCOUNT_ID`, plus variables `CF_PAGES_PROJECT` / `CF_PAGES_BRANCH`
if they differ from `inkandpaper` / `main`. The workflow then also runs
`wrangler pages deploy dist`. To deploy by hand: run `node scripts/build.mjs`,
or download the `inkandpaper-site` artifact from a workflow run, then
**Create deployment** in the dashboard and upload the contents of `dist/`.

## After the first deploy

* `https://inkandpaper.work/sitemap.xml` lists every article.
* `https://inkandpaper.work/article/<slug>/`: View Source shows the full text.
* `https://inkandpaper.work/does-not-exist` returns status **404**.
* Google Search Console → Sitemaps → submit `https://inkandpaper.work/sitemap.xml`.
* Note: GitHub pauses scheduled workflows after 60 days without repo activity.
  If hourly builds stop, re-enable them in the Actions tab.
