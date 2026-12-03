#!/usr/bin/env node
// =============================================
// INK & PAPER — static build
// =============================================
// Reads the PUBLISHED articles from Firebase and writes a deployable site to
// ./dist:
//   dist/index.html, app.js, styles.css, ...       (the single-page app)
//   dist/article/<slug>/index.html                (one real page per article:
//                                                  full text, meta, Open Graph,
//                                                  JSON-LD, canonical URL)
//   dist/article/<slug>/cover.<ext>               (cover image as a real file,
//                                                  when stored as base64)
//   dist/sitemap.xml                              (home + every article)
//   dist/404.html                                 (real 404 page)
//
// Usage:  node scripts/build.mjs
// Env (all optional):
//   FIREBASE_DB_URL   override the database URL (default: read from config.js)
//   ARTICLES_JSON     read articles from a local JSON file instead of Firebase
//   OUT_DIR           output folder (default: dist)
//
// No npm dependencies — needs Node 18+ (built-in fetch).

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { SITE_URL, assignSlugs, articlePath, articleUrl } = require(path.join(ROOT, 'slug.js'));

const SITE_NAME = 'Ink & Paper';
const DEFAULT_OG_IMAGE = SITE_URL + '/og-image.png';
const DEFAULT_CARD_IMAGE = 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800';
const OUT_DIR = path.resolve(ROOT, process.env.OUT_DIR || 'dist');

// Files copied as-is into the deploy folder. Anything not listed here
// (scripts/, .github/, README, rules file...) is never published.
const STATIC_FILES = [
    'index.html', 'app.js', 'config.js', 'slug.js', 'styles.css',
    'logo.png', 'og-image.png', 'robots.txt', '404.html'
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fail(msg) {
    console.error('\n[build] ERROR: ' + msg + '\n');
    process.exit(1);
}

function esc(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function jsonLd(obj) {
    // Safe to embed inside <script>: no "</script>" or HTML comment openers.
    return JSON.stringify(obj, null, 2)
        .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function decodeEntities(s) {
    return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
        .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function plainText(html) {
    return decodeEntities(String(html || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function truncate(text, max) {
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    return cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).trim() + '…';
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function isoDate(dateStr) {
    const d = new Date(dateStr);
    return isNaN(d) ? null : d.toISOString().slice(0, 10);
}

function splitTags(tags) {
    // Tags are an array, but some articles store a single comma-separated entry.
    return (Array.isArray(tags) ? tags : [])
        .flatMap(t => String(t).split(','))
        .map(t => t.trim())
        .filter(Boolean);
}

function replaceBetween(html, startMarker, endMarker, replacement, name) {
    const start = html.indexOf(startMarker);
    const end = html.indexOf(endMarker);
    if (start === -1 || end === -1 || end < start) {
        fail('index.html is missing the ' + name + ' markers (' + startMarker + ' … ' + endMarker + ').');
    }
    return html.slice(0, start) + replacement + html.slice(end + endMarker.length);
}

// ---------------------------------------------------------------------------
// 1. Load published articles
// ---------------------------------------------------------------------------

function databaseUrl() {
    if (process.env.FIREBASE_DB_URL) return process.env.FIREBASE_DB_URL.replace(/\/+$/, '');
    const config = fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8');
    const m = config.match(/databaseURL\s*:\s*["']([^"']+)["']/);
    if (!m) fail('Could not find databaseURL in config.js');
    return m[1].replace(/\/+$/, '');
}

async function fetchJson(url) {
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
}

async function loadArticles() {
    if (process.env.ARTICLES_JSON) {
        console.log('[build] Reading articles from ' + process.env.ARTICLES_JSON);
        return JSON.parse(fs.readFileSync(path.resolve(process.env.ARTICLES_JSON), 'utf8'));
    }

    const db = databaseUrl();
    // Preferred: ask only for published articles. This is the query the
    // locked-down rules (database.rules.json) allow without signing in.
    const queryUrl = db + '/articles.json?orderBy=%22status%22&equalTo=%22published%22';
    console.log('[build] Fetching published articles from ' + db);
    let res = await fetchJson(queryUrl);

    if (!res.ok && res.status === 400 && /index not defined/i.test(res.text)) {
        // The current (old) rules have no ".indexOn": "status" yet — fall back
        // to reading the whole node and filtering here.
        console.log('[build] No status index yet; falling back to /articles.json');
        res = await fetchJson(db + '/articles.json');
    }
    if (!res.ok) {
        fail('Firebase returned HTTP ' + res.status + ': ' + res.text.slice(0, 300));
    }
    return JSON.parse(res.text);
}

function normalise(raw) {
    if (!raw || typeof raw !== 'object') return [];
    return Object.keys(raw)
        .map(id => ({ id, ...raw[id] }))
        .filter(a => a && a.status === 'published' && a.title && a.content);
}

// ---------------------------------------------------------------------------
// 2. Page rendering
// ---------------------------------------------------------------------------

function writeCover(article, dir) {
    const img = article.image || '';
    const m = img.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,(.+)$/s);
    if (m) {
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const file = 'cover.' + ext;
        fs.writeFileSync(path.join(dir, file), Buffer.from(m[2], 'base64'));
        return articlePath(article.slug) + file;
    }
    if (/^https?:\/\//i.test(img)) return img;
    return null;
}

function absolute(url) {
    return /^https?:\/\//i.test(url) ? url : SITE_URL + url;
}

function relatedFor(article, all) {
    const tags = new Set(splitTags(article.tags));
    const others = all.filter(a => a.id !== article.id);
    const related = others.filter(a => a.category === article.category || splitTags(a.tags).some(t => tags.has(t)));
    const rest = others.filter(a => !related.includes(a));
    return related.concat(rest).slice(0, 3);
}

function renderSeoBlock(a) {
    const title = a.title + ' — ' + SITE_NAME;
    const ogImage = a.coverUrl ? absolute(a.coverUrl) : DEFAULT_OG_IMAGE;
    const tags = splitTags(a.tags);
    const keywords = [a.category, ...tags].filter(Boolean).join(', ');
    const published = isoDate(a.date);
    const authorIsSite = !a.author || /^ink\s*(&|and)\s*paper/i.test(a.author);

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: a.title,
        description: a.description,
        image: [ogImage],
        datePublished: published || undefined,
        dateModified: published || undefined,
        author: authorIsSite
            ? { '@type': 'Organization', name: SITE_NAME + ' Stories', url: SITE_URL + '/' }
            : { '@type': 'Person', name: a.author },
        publisher: {
            '@type': 'Organization',
            name: SITE_NAME + ' Stories',
            url: SITE_URL + '/',
            logo: { '@type': 'ImageObject', url: SITE_URL + '/logo.png' }
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': a.url },
        url: a.url,
        articleSection: a.category || undefined,
        keywords: tags.length ? tags.join(', ') : undefined,
        wordCount: a.wordCount,
        timeRequired: a.readTime ? 'PT' + (parseInt(a.readTime, 10) || 5) + 'M' : undefined,
        inLanguage: 'en',
        isAccessibleForFree: true
    };

    const lines = [
        '<title>' + esc(title) + '</title>',
        '<meta name="description" content="' + esc(a.description) + '">',
        keywords ? '<meta name="keywords" content="' + esc(keywords) + '">' : '',
        '<meta name="author" content="' + esc(a.author || SITE_NAME) + '">',
        '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">',
        '<meta name="theme-color" content="#1a1a1a">',
        '<meta name="google" content="notranslate">',
        '<meta name="format-detection" content="telephone=no">',
        '<link rel="canonical" href="' + esc(a.url) + '">',
        '',
        '<!-- Open Graph -->',
        '<meta property="og:type" content="article">',
        '<meta property="og:title" content="' + esc(title) + '">',
        '<meta property="og:description" content="' + esc(a.description) + '">',
        '<meta property="og:image" content="' + esc(ogImage) + '">',
        a.coverUrl ? '' : '<meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="' + esc(a.title) + '">',
        '<meta property="og:url" content="' + esc(a.url) + '">',
        '<meta property="og:site_name" content="Ink &amp; Paper Stories">',
        '<meta property="og:locale" content="en_US">',
        published ? '<meta property="article:published_time" content="' + published + '">' : '',
        a.category ? '<meta property="article:section" content="' + esc(a.category) + '">' : '',
        ...tags.map(t => '<meta property="article:tag" content="' + esc(t) + '">'),
        '',
        '<!-- Twitter -->',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:title" content="' + esc(title) + '">',
        '<meta name="twitter:description" content="' + esc(a.description) + '">',
        '<meta name="twitter:image" content="' + esc(ogImage) + '">',
        '<meta name="twitter:site" content="@StoriesWor80645">',
        '',
        '<!-- JSON-LD Structured Data — Article (app.js replaces #structured-data on navigation) -->',
        '<script type="application/ld+json" id="structured-data">',
        jsonLd(schema),
        '</script>'
    ].filter(l => l !== '');
    return '<!-- PAGE-SEO: generated by scripts/build.mjs -->\n    ' + lines.join('\n    ') + '\n';
}

function renderCard(r) {
    const img = r.coverUrl || DEFAULT_CARD_IMAGE;
    return '<a class="article-card" href="' + esc(r.path) + '">' +
        '<img src="' + esc(img) + '" alt="' + esc(r.title) + '" class="article-image" loading="lazy">' +
        '<div class="article-meta"><span class="category-tag">' + esc(r.category) + '</span><span>' + esc(r.readTime || '5 min') + ' read</span></div>' +
        '<h3 class="article-title">' + esc(r.title) + '</h3></a>';
}

function renderArticleBody(a, related) {
    const tags = splitTags(a.tags);
    const published = isoDate(a.date);
    return `
        <header class="header" role="banner"><div class="header-inner">
            <a class="logo" href="/" aria-label="Go to homepage"><img src="/logo.png" alt="Ink &amp; Paper Stories - Home" class="logo-image"></a>
            <nav class="nav" role="navigation" aria-label="Main navigation">
                <a class="nav-link" href="/">Home</a>
                <a class="nav-link" href="/#/articles">Articles</a>
                <a class="nav-link" href="/#/submit">Submit</a>
            </nav>
        </div></header>
        <main>
        <article class="article-detail">
            <a class="back-link" href="/#/articles">← Back to articles</a>
            <header class="article-header">
                <div class="article-meta" style="margin-bottom: 1rem;"><span class="category-tag">${esc(a.category)}</span><span>${esc(a.readTime || '5 min')} read</span></div>
                <h1 class="article-detail-title">${esc(a.title)}</h1>
                <div class="article-detail-meta"><span>By <span class="author-name">${esc(a.author || 'Unknown')}</span></span>${published ? `<span><time datetime="${published}">${esc(formatDate(a.date))}</time></span>` : ''}</div>
            </header>
            ${a.coverUrl ? `<img src="${esc(a.coverUrl)}" alt="${esc(a.title)}" class="article-detail-image">` : ''}
            <div class="article-body">
${a.content}
            </div>
            ${tags.length ? `<div class="article-tags"><div class="article-tags-title">Tagged</div><div class="tags-list">${tags.map(t => '<span class="tag">#' + esc(t) + '</span>').join('')}</div></div>` : ''}
            ${related.length ? `<div class="related-articles"><h3 class="related-title">More stories you might enjoy</h3><div class="related-grid">${related.map(renderCard).join('')}</div></div>` : ''}
        </article>
        </main>
        <footer class="footer"><div class="footer-inner">
            <div><div class="footer-brand">Ink <span>&amp;</span> Paper</div><p class="footer-text">Untold stories from Kenya and beyond.</p><p class="footer-text footer-origin">Voices from East Africa &amp; beyond</p></div>
            <div><h4 class="footer-title">Explore</h4><ul class="footer-links"><li><a href="/">Home</a></li><li><a href="/#/articles">All articles</a></li><li><a href="/#/submit">Submit your writing</a></li></ul></div>
        </div><div class="footer-bottom">© ${new Date().getFullYear()} Ink &amp; Paper Stories. All rights reserved.</div></footer>
        <style>#app[data-prerendered] a.logo, #app[data-prerendered] a.back-link { text-decoration: none; } #app[data-prerendered] a.article-card { display: block; text-decoration: none; color: inherit; }</style>
`;
}

function renderArticlePage(template, a, related) {
    let html = template;
    html = replaceBetween(html, '<!-- PAGE-SEO:START', '<!-- PAGE-SEO:END -->', renderSeoBlock(a), 'PAGE-SEO');
    html = replaceBetween(html, '<!-- APP:START -->', '<!-- APP:END -->', renderArticleBody(a, related), 'APP');
    html = replaceBetween(html, '<!-- NOSCRIPT:START -->', '<!-- NOSCRIPT:END -->', '', 'NOSCRIPT');
    const appTag = '<div id="app">';
    if (!html.includes(appTag)) fail('index.html has no <div id="app">');
    html = html.replace(appTag, '<div id="app" class="public-site public-light" data-prerendered="' + esc(a.id) + '">');
    return html;
}

function renderSitemap(articles) {
    const newest = articles.map(a => isoDate(a.date)).filter(Boolean).sort().pop();
    const urls = [
        { loc: SITE_URL + '/', lastmod: newest },
        ...articles.map(a => ({ loc: a.url, lastmod: isoDate(a.date) }))
    ];
    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        urls.map(u => '    <url>\n        <loc>' + esc(u.loc) + '</loc>\n' +
            (u.lastmod ? '        <lastmod>' + u.lastmod + '</lastmod>\n' : '') +
            '    </url>').join('\n') +
        '\n</urlset>\n';
}

// Add ?v=<content hash> to the app's scripts and stylesheet in every HTML
// page, so browsers never mix a new page with an old cached app.js.
const VERSIONED_ASSETS = ['app.js', 'config.js', 'slug.js', 'styles.css'];
let assetVersions = {};

function versionAssets(html) {
    for (const f of VERSIONED_ASSETS) {
        const v = assetVersions[f];
        if (!v) continue;
        html = html.split('src="/' + f + '"').join('src="/' + f + '?v=' + v + '"')
                   .split('href="/' + f + '"').join('href="/' + f + '?v=' + v + '"');
    }
    return html;
}

function fingerprint(dir) {
    const hash = crypto.createHash('sha256');
    const walk = d => fs.readdirSync(d, { withFileTypes: true })
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(e => {
            const full = path.join(d, e.name);
            if (e.isDirectory()) return walk(full);
            hash.update(path.relative(dir, full) + '\0');
            hash.update(fs.readFileSync(full));
        });
    walk(dir);
    return hash.digest('hex').slice(0, 16);
}

// ---------------------------------------------------------------------------
// 3. Build
// ---------------------------------------------------------------------------

async function main() {
    const articles = normalise(await loadArticles());
    console.log('[build] ' + articles.length + ' published article(s)');

    // Fresh output folder (never the repo root itself).
    if (OUT_DIR === ROOT || !OUT_DIR.startsWith(ROOT + path.sep)) fail('OUT_DIR must be a sub-folder of the repo');
    fs.rmSync(OUT_DIR, { recursive: true, force: true });
    fs.mkdirSync(OUT_DIR, { recursive: true });

    for (const f of STATIC_FILES) {
        const src = path.join(ROOT, f);
        if (!fs.existsSync(src)) fail('Missing ' + f);
        fs.copyFileSync(src, path.join(OUT_DIR, f));
    }
    assetVersions = Object.fromEntries(VERSIONED_ASSETS.map(f => [f,
        crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 10)]));
    for (const f of ['index.html', '404.html']) {
        const out = path.join(OUT_DIR, f);
        fs.writeFileSync(out, versionAssets(fs.readFileSync(out, 'utf8')));
    }

    const slugs = assignSlugs(articles);
    articles.forEach(a => {
        a.slug = slugs[a.id];
        a.path = articlePath(a.slug);
        a.url = articleUrl(a.slug);
        const text = plainText(a.content);
        a.wordCount = text ? text.split(' ').length : 0;
        a.description = truncate(plainText(a.excerpt) || text || a.title, 200);
        const dir = path.join(OUT_DIR, 'article', a.slug);
        fs.mkdirSync(dir, { recursive: true });
        a.coverUrl = writeCover(a, dir);
    });

    // Newest first, like the site.
    articles.sort((x, y) => String(y.date || '').localeCompare(String(x.date || '')));

    const template = versionAssets(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
    for (const a of articles) {
        const page = renderArticlePage(template, a, relatedFor(a, articles));
        fs.writeFileSync(path.join(OUT_DIR, 'article', a.slug, 'index.html'), page);
        console.log('[build]   ' + a.path);
    }

    fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), renderSitemap(articles));
    console.log('[build] sitemap.xml: ' + (articles.length + 1) + ' URL(s)');

    // Fingerprint of the whole output, so the scheduled workflow can skip
    // deploying when nothing changed since the live version.
    const buildId = fingerprint(OUT_DIR);
    fs.writeFileSync(path.join(OUT_DIR, 'build-id.txt'), buildId + '\n');
    console.log('[build] build-id ' + buildId);
    console.log('[build] Done → ' + path.relative(ROOT, OUT_DIR) + '/');
}

main().catch(err => fail(err && err.stack || String(err)));
