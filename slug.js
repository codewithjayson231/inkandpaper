// =============================================
// ARTICLE SLUGS — shared by the browser (app.js) and the build script
// (scripts/build.mjs) so that both always produce the same URLs.
// =============================================
(function (root) {
    'use strict';

    var SITE_URL = 'https://inkandpaper.work';

    // "Why African Parents Will Never Say "I Love You" — And Why That's Okay"
    //   -> "why-african-parents-will-never-say-i-love-you-and-why-thats-okay"
    function slugify(text) {
        var s = String(text || '')
            .normalize('NFKD')
            .replace(/[̀-ͯ]/g, '')      // strip accents
            .toLowerCase()
            .replace(/['‘’"“”]/g, '') // drop quotes/apostrophes
            .replace(/&/g, ' and ')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
        if (s.length > 80) {
            s = s.slice(0, 80).replace(/-[^-]*$/, '') || s.slice(0, 80);
        }
        return s || 'article';
    }

    // Given the list of PUBLISHED articles ({id, title, date, slug?}), return
    // a map of article id -> unique slug. The oldest article keeps the plain
    // slug; a later article with the same title gets a short id suffix, so
    // existing URLs never change when a duplicate title is published.
    function assignSlugs(articles) {
        var sorted = (articles || []).slice().sort(function (a, b) {
            var da = String(a.date || ''), dbb = String(b.date || '');
            if (da !== dbb) return da < dbb ? -1 : 1;
            return String(a.id) < String(b.id) ? -1 : (String(a.id) > String(b.id) ? 1 : 0);
        });
        var used = {};
        var map = {};
        sorted.forEach(function (a) {
            var base = slugify(a.slug || a.title);
            var slug = base;
            if (used[slug]) {
                slug = base + '-' + String(a.id).replace(/[^a-zA-Z0-9]/g, '').slice(-6).toLowerCase();
            }
            var n = 2;
            while (used[slug]) slug = base + '-' + (n++);
            used[slug] = true;
            map[a.id] = slug;
        });
        return map;
    }

    function articlePath(slug) {
        return '/article/' + slug + '/';
    }

    function articleUrl(slug) {
        return SITE_URL + articlePath(slug);
    }

    var api = {
        SITE_URL: SITE_URL,
        slugify: slugify,
        assignSlugs: assignSlugs,
        articlePath: articlePath,
        articleUrl: articleUrl
    };

    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    } else {
        root.InkSlug = api;
    }
})(typeof window !== 'undefined' ? window : this);
