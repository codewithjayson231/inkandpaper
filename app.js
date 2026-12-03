// =============================================
// INK & PAPER - Main Application
// =============================================

// Initialize Firebase
let db;
let articlesRef;
let analyticsRef;
let commentsRef;
let likesRef;
let reactionsRef;

// Canonical site address — all share links, canonical tags and the sitemap use it.
const SITE_URL = (window.InkSlug && window.InkSlug.SITE_URL) || 'https://inkandpaper.work';
const DEFAULT_OG_IMAGE = SITE_URL + '/og-image.png';

function initFirebase() {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.database();
        articlesRef = db.ref('articles');
        analyticsRef = db.ref('analytics');
        commentsRef = db.ref('comments');
        likesRef = db.ref('likes');
        reactionsRef = db.ref('reactions');
        console.log('Firebase initialized successfully');
        return true;
    } catch (error) {
        console.error('Firebase initialization failed:', error);
        return false;
    }
}

// =============================================
// ICONS
// =============================================

const icons = {
    lock: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
    dashboard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    clap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>',
    comment: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>',
    heartFilled: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 0 000-7.78z"/></svg>',
    facebook: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
    twitter: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    whatsapp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    copyLink: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>',
    send: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    filter: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    bookmark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>',
    bookmarkFilled: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>',
    clock2: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    articles: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    analytics: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    upload: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    image: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    bold: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z"/><path d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z"/></svg>',
    italic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>',
    underline: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3v7a6 6 0 006 6 6 6 0 006-6V3"/><line x1="4" y1="21" x2="20" y2="21"/></svg>',
    quote: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3z"/></svg>',
    link: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>',
    list: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    orderedList: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>',
    alignLeft: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>',
    alignCenter: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="18" y1="18" x2="6" y2="18"/></svg>',
    eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    logout: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>',
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 22V12h6v10"/></svg>',
    warning: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
    reddit: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 01-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 01.042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 014.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 01.14-.197.35.35 0 01.238-.042l2.906.617a1.214 1.214 0 011.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 00-.231.094.33.33 0 000 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 00.029-.463.33.33 0 00-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 00-.232-.095z"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>'
};

// =============================================
// APP STATE
// =============================================

let articles = [];
let analytics = {
    dailyVisits: [],
    totalVisits: 0,
    uniqueVisitors: 0,
    avgTimeOnSite: '0:00'
};

let state = {
    isAdmin: false,
    adminUser: null,      // Firebase Auth user when the admin is signed in
    authReady: false,
    currentView: 'home',
    selectedArticle: null,
    selectedCategory: 'All',
    searchQuery: '',
    filterStatus: 'all',
    showMobileMenu: false,
    showPreview: false,
    adminTheme: localStorage.getItem('adminTheme') || 'dark',
    publicTheme: localStorage.getItem('publicTheme') || 'light',
    editingArticle: null,
    loading: true,
    error: null,
    // New state for likes, comments, share
    showShareDropdown: false,
    articleComments: {},
    articleLikes: {},
    userLikes: JSON.parse(localStorage.getItem('userLikes') || '{}'),
    newComment: { name: '', text: '' },
    showAdvancedFilters: false,
    filterAuthor: '',
    filterDateFrom: '',
    filterDateTo: '',
    filterTags: [],
    sortBy: 'date', // date, title, views
    sortOrder: 'desc',
    currentPage: 1,
    // Reactions system
    articleReactions: {},
    userReactions: JSON.parse(localStorage.getItem('userReactions') || '{}'),
    // Reading history
    readingHistory: JSON.parse(localStorage.getItem('readingHistory') || '[]'),
    readingProgress: JSON.parse(localStorage.getItem('readingProgress') || '{}'),
    currentScrollProgress: 0,
    formData: {
        title: '',
        excerpt: '',
        content: '',
        author: '',
        category: 'Design',
        tags: [],
        image: '',
        featured: false,
        status: 'draft',
        scheduledDate: '',
        seriesName: '',
        seriesPart: ''
    }
};

// =============================================
// FIREBASE DATA OPERATIONS
// =============================================

let articlesQuery = null;
let resolveRouteOnNextLoad = true;

// Visitors only ask for PUBLISHED articles — drafts and scheduled articles are
// readable only by the signed-in admin (see database.rules.json).
function loadArticles(includeDrafts) {
    if (articlesQuery) articlesQuery.off();
    articlesQuery = includeDrafts ? articlesRef : articlesRef.orderByChild('status').equalTo('published');
    resolveRouteOnNextLoad = true;
    articlesQuery.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            articles = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
            articles.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else {
            articles = [];
        }
        slugCache = null;
        state.loading = false;
        state.error = null;
        // A direct link (or a static article page) is routed before any
        // articles have loaded, so resolve the article again once they arrive.
        const resolveRoute = resolveRouteOnNextLoad;
        resolveRouteOnNextLoad = false;
        if (resolveRoute && state.currentView === 'detail') {
            handleRoute({ keepScroll: true });
        } else {
            render();
        }
    }, (error) => {
        console.error('Error loading articles:', error);
        // On a static article page, keep showing the pre-rendered article.
        if (document.getElementById('app').hasAttribute('data-prerendered')) return;
        state.error = 'Failed to load articles. Please check your Firebase configuration.';
        state.loading = false;
        render();
    });
}

function loadAnalytics() {
    analyticsRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            analytics = data;
        }
    });
}

async function saveArticleToFirebase(articleData) {
    try {
        if (articleData.id && typeof articleData.id === 'string') {
            const { id, ...data } = articleData;
            await articlesRef.child(id).update(data);
            return id;
        } else {
            const { id, ...data } = articleData;
            const newRef = await articlesRef.push(data);
            return newRef.key;
        }
    } catch (error) {
        console.error('Error saving article:', error);
        throw error;
    }
}

async function deleteArticleFromFirebase(articleId) {
    try {
        await articlesRef.child(articleId).remove();
    } catch (error) {
        console.error('Error deleting article:', error);
        throw error;
    }
}

async function trackVisit(articleId = null) {
    const today = new Date().toISOString().split('T')[0];
    
    try {
        // Only count one site visit per session
        if (!articleId) {
            const sessionVisited = sessionStorage.getItem('siteVisited');
            if (sessionVisited) return; // Already counted this session
            
            sessionStorage.setItem('siteVisited', 'true');
            
            await analyticsRef.child('totalVisits').transaction((current) => {
                return (current || 0) + 1;
            });
            
            await analyticsRef.child(`dailyVisits/${today}`).transaction((current) => {
                return (current || 0) + 1;
            });
        }
        
        // Only count one view per article per session
        if (articleId) {
            const viewedKey = 'viewed_' + articleId;
            const alreadyViewed = sessionStorage.getItem(viewedKey);
            if (alreadyViewed) return;
            
            sessionStorage.setItem(viewedKey, 'true');
            
            await articlesRef.child(`${articleId}/views`).transaction((current) => {
                return (current || 0) + 1;
            });
        }
    } catch (error) {
        console.error('Error tracking visit:', error);
    }
}

// =============================================
// LIKES SYSTEM
// =============================================

function loadArticleLikes(articleId) {
    likesRef.child(articleId).on('value', (snapshot) => {
        const count = snapshot.val() || 0;
        state.articleLikes[articleId] = count;
        render();
    });
}

async function toggleLike(articleId) {
    const hasLiked = state.userLikes[articleId];
    
    try {
        if (hasLiked) {
            // Unlike
            await likesRef.child(articleId).transaction((current) => {
                return Math.max(0, (current || 0) - 1);
            });
            delete state.userLikes[articleId];
        } else {
            // Like
            await likesRef.child(articleId).transaction((current) => {
                return (current || 0) + 1;
            });
            state.userLikes[articleId] = true;
        }
        localStorage.setItem('userLikes', JSON.stringify(state.userLikes));
        render();
    } catch (error) {
        console.error('Error toggling like:', error);
    }
}

// =============================================
// COMMENTS SYSTEM
// =============================================

function loadArticleComments(articleId) {
    commentsRef.child(articleId).orderByChild('timestamp').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            state.articleComments[articleId] = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            })).sort((a, b) => b.timestamp - a.timestamp);
        } else {
            state.articleComments[articleId] = [];
        }
        render();
    });
}

async function submitComment(articleId) {
    const name = state.newComment.name.trim();
    const text = state.newComment.text.trim();
    
    if (!name || !text) {
        showToast('Please enter your name and comment.');
        return;
    }
    
    if (name.length > 50) {
        showToast('Name is too long (max 50 characters).');
        return;
    }
    
    if (text.length > 2000) {
        showToast('Comment is too long (max 2000 characters).');
        return;
    }
    
    // Simple rate limiting — 1 comment per 10 seconds
    const lastCommentTime = parseInt(localStorage.getItem('lastCommentTime') || '0');
    if (Date.now() - lastCommentTime < 10000) {
        showToast('Please wait a moment before posting again.');
        return;
    }
    
    try {
        await commentsRef.child(articleId).push({
            name: name,
            text: text,
            timestamp: Date.now(),
            date: new Date().toISOString()
        });
        state.newComment = { name: '', text: '' };
        localStorage.setItem('lastCommentTime', Date.now().toString());
        render();
    } catch (error) {
        console.error('Error submitting comment:', error);
        showToast('Failed to post comment. Please try again.');
    }
}

function updateCommentField(field, value) {
    state.newComment[field] = value;
}

// Sanitize user input to prevent XSS
function sanitizeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

// =============================================
// SHARE SYSTEM
// =============================================

function toggleShareDropdown() {
    state.showShareDropdown = !state.showShareDropdown;
    render();
}

function closeShareDropdown() {
    state.showShareDropdown = false;
    render();
}

function shareOnFacebook(article) {
    const url = encodeURIComponent(getArticleUrl(article));
    const text = encodeURIComponent(article.title);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`, '_blank', 'width=600,height=400');
    closeShareDropdown();
}

function shareOnTwitter(article) {
    const url = encodeURIComponent(getArticleUrl(article));
    const text = encodeURIComponent(article.title + ' — ' + (article.excerpt || '').substring(0, 100));
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
    closeShareDropdown();
}

function shareOnWhatsApp(article) {
    const url = getArticleUrl(article);
    const excerpt = article.excerpt ? '\n' + article.excerpt.substring(0, 150) + '...' : '';
    const text = encodeURIComponent('*' + article.title + '*' + excerpt + '\n\n' + url);
    
    // Use api.whatsapp.com for better mobile/desktop compatibility
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
        window.open(`whatsapp://send?text=${text}`, '_blank');
    } else {
        window.open(`https://web.whatsapp.com/send?text=${text}`, '_blank', 'width=800,height=600');
    }
    closeShareDropdown();
}

function shareOnReddit(article) {
    const url = encodeURIComponent(getArticleUrl(article));
    const title = encodeURIComponent(article.title);
    window.open(`https://www.reddit.com/submit?url=${url}&title=${title}`, '_blank', 'width=600,height=500');
    closeShareDropdown();
}

function copyArticleLink() {
    const link = getArticleUrl(state.selectedArticle);
    navigator.clipboard.writeText(link).then(() => {
        showToast('Link copied to clipboard!');
        closeShareDropdown();
    }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = link;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showToast('Link copied to clipboard!');
        closeShareDropdown();
    });
}

// Toast notification
function showToast(message) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// =============================================
// REACTIONS SYSTEM (👏 🔥 💡 ❤️)
// =============================================

const REACTION_TYPES = [
    { id: 'clap', emoji: '👏', label: 'Clap' },
    { id: 'fire', emoji: '🔥', label: 'Fire' },
    { id: 'idea', emoji: '💡', label: 'Insightful' },
    { id: 'heart', emoji: '❤️', label: 'Love' }
];

function loadArticleReactions(articleId) {
    reactionsRef.child(articleId).on('value', (snapshot) => {
        const data = snapshot.val() || {};
        state.articleReactions[articleId] = {
            clap: data.clap || 0,
            fire: data.fire || 0,
            idea: data.idea || 0,
            heart: data.heart || 0
        };
        render();
    });
}

async function toggleReaction(articleId, reactionType) {
    const userKey = `${articleId}_${reactionType}`;
    const hasReacted = state.userReactions[userKey];
    
    try {
        if (hasReacted) {
            // Remove reaction
            await reactionsRef.child(`${articleId}/${reactionType}`).transaction((current) => {
                return Math.max(0, (current || 0) - 1);
            });
            delete state.userReactions[userKey];
        } else {
            // Add reaction
            await reactionsRef.child(`${articleId}/${reactionType}`).transaction((current) => {
                return (current || 0) + 1;
            });
            state.userReactions[userKey] = true;
            
            // Animate the reaction
            animateReaction(reactionType);
        }
        localStorage.setItem('userReactions', JSON.stringify(state.userReactions));
    } catch (error) {
        console.error('Error toggling reaction:', error);
    }
}

function animateReaction(reactionType) {
    const emoji = REACTION_TYPES.find(r => r.id === reactionType)?.emoji;
    if (!emoji) return;
    
    const floater = document.createElement('div');
    floater.className = 'reaction-floater';
    floater.textContent = emoji;
    floater.style.left = Math.random() * 60 + 20 + '%';
    document.body.appendChild(floater);
    
    setTimeout(() => floater.remove(), 1000);
}

function getTotalReactions(articleId) {
    const reactions = state.articleReactions[articleId] || {};
    return (reactions.clap || 0) + (reactions.fire || 0) + (reactions.idea || 0) + (reactions.heart || 0);
}

// =============================================
// READING HISTORY & PROGRESS
// =============================================

function trackReadingHistory(article) {
    if (!article) return;
    
    // Remove if already in history
    state.readingHistory = state.readingHistory.filter(h => h.id !== article.id);
    
    // Add to front
    state.readingHistory.unshift({
        id: article.id,
        title: article.title,
        image: article.image,
        category: article.category,
        author: article.author,
        readTime: article.readTime,
        lastRead: Date.now(),
        progress: state.readingProgress[article.id] || 0
    });
    
    // Keep only last 20
    state.readingHistory = state.readingHistory.slice(0, 20);
    localStorage.setItem('readingHistory', JSON.stringify(state.readingHistory));
}

function updateReadingProgress(articleId, progress) {
    state.readingProgress[articleId] = progress;
    state.currentScrollProgress = progress;
    localStorage.setItem('readingProgress', JSON.stringify(state.readingProgress));
    
    // Update progress bar
    const progressBar = document.querySelector('.reading-progress-bar');
    if (progressBar) {
        progressBar.style.width = progress + '%';
    }
    
    // Update in history
    const historyItem = state.readingHistory.find(h => h.id === articleId);
    if (historyItem) {
        historyItem.progress = progress;
        historyItem.lastRead = Date.now();
        localStorage.setItem('readingHistory', JSON.stringify(state.readingHistory));
    }
}

function setupScrollTracking(articleId) {
    let ticking = false;
    
    const handleScroll = () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const article = document.querySelector('.article-body');
                if (article) {
                    const rect = article.getBoundingClientRect();
                    const articleTop = window.scrollY + rect.top;
                    const articleHeight = rect.height;
                    const scrolled = window.scrollY - articleTop + window.innerHeight * 0.3;
                    const progress = Math.min(100, Math.max(0, (scrolled / articleHeight) * 100));
                    updateReadingProgress(articleId, Math.round(progress));
                }
                ticking = false;
            });
            ticking = true;
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    
    // Store cleanup function
    window.currentScrollHandler = handleScroll;
}

function cleanupScrollTracking() {
    if (window.currentScrollHandler) {
        window.removeEventListener('scroll', window.currentScrollHandler);
        window.currentScrollHandler = null;
    }
}

function getReadingHistory() {
    return state.readingHistory.filter(h => {
        // Check if article still exists
        return articles.some(a => a.id === h.id);
    }).slice(0, 5);
}

function clearReadingHistory() {
    state.readingHistory = [];
    state.readingProgress = {};
    localStorage.setItem('readingHistory', JSON.stringify(state.readingHistory));
    localStorage.setItem('readingProgress', JSON.stringify(state.readingProgress));
    render();
}

function continueReading(articleId) {
    const progress = state.readingProgress[articleId] || 0;
    navigate('#/article/' + articleId);
    
    // Scroll to position after render
    setTimeout(() => {
        const article = document.querySelector('.article-body');
        if (article && progress > 0) {
            const articleTop = article.getBoundingClientRect().top + window.scrollY;
            const articleHeight = article.offsetHeight;
            const scrollTo = articleTop + (articleHeight * progress / 100) - window.innerHeight * 0.3;
            window.scrollTo({ top: scrollTo, behavior: 'smooth' });
        }
    }, 100);
}

function formatTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + 'm ago';
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + 'd ago';
    return new Date(timestamp).toLocaleDateString();
}

// =============================================
// ADVANCED FILTERING
// =============================================

function toggleAdvancedFilters() {
    state.showAdvancedFilters = !state.showAdvancedFilters;
    render();
}

function updateFilterAuthor(value) {
    state.filterAuthor = value;
    render();
}

function updateFilterDateFrom(value) {
    state.filterDateFrom = value;
    render();
}

function updateFilterDateTo(value) {
    state.filterDateTo = value;
    render();
}

function toggleFilterTag(tag) {
    if (state.filterTags.includes(tag)) {
        state.filterTags = state.filterTags.filter(t => t !== tag);
    } else {
        state.filterTags.push(tag);
    }
    render();
}

function updateSortBy(value) {
    state.sortBy = value;
    render();
}

function updateSortOrder(value) {
    state.sortOrder = value;
    render();
}

function clearAllFilters() {
    state.selectedCategory = 'All';
    state.searchQuery = '';
    state.filterAuthor = '';
    state.filterDateFrom = '';
    state.filterDateTo = '';
    state.filterTags = [];
    state.sortBy = 'date';
    state.sortOrder = 'desc';
    state.currentPage = 1;
    render();
}

function loadMoreArticles() {
    state.currentPage = (state.currentPage || 1) + 1;
    render();
}

function getAllTags() {
    const tags = new Set();
    getPublishedArticles().forEach(article => {
        if (article.tags) {
            article.tags.forEach(tag => tags.add(tag));
        }
    });
    return Array.from(tags).sort();
}

function getAllAuthors() {
    const authors = new Set();
    getPublishedArticles().forEach(article => {
        if (article.author) {
            authors.add(article.author);
        }
    });
    return Array.from(authors).sort();
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function getPublishedArticles() {
    return articles.filter(a => a.status === 'published');
}

function getFilteredArticles() {
    let published = getPublishedArticles();
    
    // Category filter
    if (state.selectedCategory !== 'All') {
        published = published.filter(a => a.category === state.selectedCategory);
    }
    
    // Search filter
    if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        published = published.filter(article => 
            article.title.toLowerCase().includes(query) ||
            article.excerpt.toLowerCase().includes(query) ||
            (article.author && article.author.toLowerCase().includes(query)) ||
            (article.tags && article.tags.some(tag => tag.toLowerCase().includes(query)))
        );
    }
    
    // Author filter
    if (state.filterAuthor) {
        published = published.filter(a => a.author === state.filterAuthor);
    }
    
    // Date range filter
    if (state.filterDateFrom) {
        published = published.filter(a => new Date(a.date) >= new Date(state.filterDateFrom));
    }
    if (state.filterDateTo) {
        published = published.filter(a => new Date(a.date) <= new Date(state.filterDateTo));
    }
    
    // Tags filter
    if (state.filterTags.length > 0) {
        published = published.filter(a => 
            a.tags && state.filterTags.some(tag => a.tags.includes(tag))
        );
    }
    
    // Sorting
    published.sort((a, b) => {
        let comparison = 0;
        switch (state.sortBy) {
            case 'title':
                comparison = a.title.localeCompare(b.title);
                break;
            case 'views':
                comparison = (a.views || 0) - (b.views || 0);
                break;
            case 'date':
            default:
                comparison = new Date(a.date) - new Date(b.date);
                break;
        }
        return state.sortOrder === 'desc' ? -comparison : comparison;
    });
    
    return published;
}

function getAdminFilteredArticles() {
    return articles.filter(a => {
        const matchesSearch = a.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
            (a.author && a.author.toLowerCase().includes(state.searchQuery.toLowerCase()));
        const matchesStatus = state.filterStatus === 'all' || a.status === state.filterStatus;
        return matchesSearch && matchesStatus;
    });
}

function getStats() {
    return {
        total: articles.length,
        published: articles.filter(a => a.status === 'published').length,
        drafts: articles.filter(a => a.status === 'draft').length,
        totalViews: articles.reduce((sum, a) => sum + (a.views || 0), 0)
    };
}

function getWordCount() {
    const text = state.formData.content.replace(/<[^>]*>/g, ' ');
    return text.split(/\s+/).filter(w => w).length;
}

function getCategories() {
    return ['All', ...(SITE_CONFIG?.categories || ['Design', 'Culture', 'Fiction', 'Food', 'Essays', 'Environment', 'Technology'])];
}

// Number of published articles per category.
function getCategoryCounts() {
    const counts = {};
    getPublishedArticles().forEach(function(a) {
        if (a.category) counts[a.category] = (counts[a.category] || 0) + 1;
    });
    return counts;
}

function categoryHasArticles(category) {
    return !!getCategoryCounts()[category];
}

// Category tabs shown to readers: only categories with published articles.
function getPublicCategories() {
    const counts = getCategoryCounts();
    const configured = getCategories().filter(function(c) { return c !== 'All'; });
    const extra = Object.keys(counts).filter(function(c) { return configured.indexOf(c) === -1; }).sort();
    return ['All'].concat(configured.filter(function(c) { return counts[c]; }), extra);
}

// =============================================
// ARTICLE URLS (/article/<slug>/ — see slug.js and scripts/build.mjs)
// =============================================

let slugCache = null;

function getSlugMap() {
    if (!slugCache) {
        slugCache = window.InkSlug ? window.InkSlug.assignSlugs(getPublishedArticles()) : {};
    }
    return slugCache;
}

function getArticleSlug(article) {
    return article ? (getSlugMap()[article.id] || null) : null;
}

// Public, shareable URL of an article, e.g. https://inkandpaper.work/article/my-story/
function getArticleUrl(article) {
    const slug = getArticleSlug(article);
    if (slug) return window.InkSlug.articleUrl(slug);
    return SITE_URL + '/#/article/' + (article ? article.id : '');
}

// Find an article by its Firebase id or by its slug.
function findArticle(key) {
    if (!key) return undefined;
    try { key = decodeURIComponent(key); } catch (e) { /* keep raw key */ }
    const byId = articles.find(function(a) { return a.id === key; });
    if (byId) return byId;
    const map = getSlugMap();
    const id = Object.keys(map).find(function(k) { return map[k] === key; });
    return id ? articles.find(function(a) { return a.id === id; }) : undefined;
}

// On a static article page (/article/<slug>/), returns the slug.
function getPathArticleKey() {
    const m = window.location.pathname.match(/^\/article\/([^\/]+)\/?$/);
    return m ? m[1] : null;
}

function isOnSiteRoot() {
    const p = window.location.pathname;
    return p === '/' || p === '/index.html';
}

// =============================================
// ROUTER
// =============================================

function handleRoute(options) {
    const hash = window.location.hash || '#/';
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    
    // Close share dropdown on navigation
    state.showShareDropdown = false;
    
    // Cleanup scroll tracking from previous article
    cleanupScrollTracking();
    
    if (hash.startsWith('#/admin/' + ADMIN_SECRET_PATH)) {
        state.isAdmin = true;
        const subRoute = hash.replace('#/admin/' + ADMIN_SECRET_PATH, '');
        if (subRoute === '/articles') state.currentView = 'articles';
        else if (subRoute === '/editor') state.currentView = 'editor';
        else if (subRoute === '/analytics') state.currentView = 'analytics';
        else if (subRoute === '/certificate') state.currentView = 'certificate';
        else if (subRoute === '/ai') state.currentView = 'ai';
        else if (subRoute === '/submissions') state.currentView = 'submissions';
        else if (subRoute === '/subscribers') state.currentView = 'subscribers';
        else state.currentView = 'dashboard';
        document.title = 'Admin — ' + siteName;
    } else if (hash.startsWith('#/admin')) {
        state.isAdmin = true;
        state.currentView = 'accessDenied';
        document.title = 'Access Denied — ' + siteName;
    } else {
        state.isAdmin = false;
        trackVisit();
        if (hash === '#/articles') {
            state.currentView = 'articles';
            document.title = 'Articles — ' + siteName;
            resetMetaTags();
        } else if (hash === '#/submit') {
            state.currentView = 'submit';
            document.title = 'Submit Your Story — ' + siteName;
            resetMetaTags();
        } else if (hash.startsWith('#/article/') || ((hash === '#/' || hash === '#') && getPathArticleKey())) {
            const key = hash.startsWith('#/article/') ? hash.split('/')[2] : getPathArticleKey();
            state.selectedArticle = findArticle(key);
            state.currentView = 'detail';
            if (state.selectedArticle) {
                const id = state.selectedArticle.id;
                document.title = state.selectedArticle.title + ' — ' + siteName;
                // Update all meta tags for social sharing & SEO
                updateMetaTags(state.selectedArticle);
                trackVisit(id);
                loadArticleLikes(id);
                loadArticleReactions(id);
                loadArticleComments(id);
                trackReadingHistory(state.selectedArticle);
                setTimeout(() => setupScrollTracking(id), 100);
            } else if (!state.loading) {
                // (While articles are still loading, keep the current title.)
                document.title = 'Article Not Found — ' + siteName;
            }
        } else {
            state.currentView = 'home';
            document.title = siteName + ' — Stories & Articles';
            resetMetaTags();
        }
    }
    
    // Scroll to top on navigation (not when re-routing after data loads)
    if (!(options && options.keepScroll)) window.scrollTo(0, 0);
    
    render();
}

function updateMetaDescription(description) {
    let meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', description);
    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
}

function updateMetaTags(article) {
    if (!article) return;
    
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    const url = getArticleUrl(article);
    setCanonical(url);
    
    // Title
    document.title = article.title + ' — ' + siteName;
    
    // Description
    const desc = article.excerpt || article.title;
    updateMetaDescription(desc);
    
    // OG tags
    setMetaTag('property', 'og:title', article.title + ' — ' + siteName);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:url', url);
    setMetaTag('property', 'og:type', 'article');
    if (article.image && !article.image.startsWith('data:')) {
        setMetaTag('property', 'og:image', article.image);
    }
    
    // Twitter tags
    setMetaTag('name', 'twitter:title', article.title + ' — ' + siteName);
    setMetaTag('name', 'twitter:description', desc);
    if (article.image && !article.image.startsWith('data:')) {
        setMetaTag('name', 'twitter:image', article.image);
    }
    
    // JSON-LD structured data
    updateStructuredData(article);
}

function setCanonical(url) {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
    }
    link.setAttribute('href', url);
}

function setMetaTag(attr, name, content) {
    let tag = document.querySelector('meta[' + attr + '="' + name + '"]');
    if (tag) {
        tag.setAttribute('content', content);
    } else {
        tag = document.createElement('meta');
        tag.setAttribute(attr, name);
        tag.setAttribute('content', content);
        document.head.appendChild(tag);
    }
}

function updateStructuredData(article) {
    // Remove old structured data
    const old = document.getElementById('structured-data');
    if (old) old.remove();
    
    if (!article) return;
    
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    
    const schema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': article.title,
        'description': article.excerpt || '',
        'author': {
            '@type': 'Person',
            'name': article.author || 'Unknown'
        },
        'publisher': {
            '@type': 'Organization',
            'name': siteName + ' Stories',
            'url': 'https://inkandpaper.work/',
            'logo': {
                '@type': 'ImageObject',
                'url': 'https://inkandpaper.work/logo.png'
            }
        },
        'datePublished': article.date,
        'dateModified': article.date,
        'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': getArticleUrl(article)
        },
        'inLanguage': 'en',
        'isAccessibleForFree': true,
        'wordCount': article.content ? article.content.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(function(w) { return w; }).length : 0
    };
    
    if (article.image && !article.image.startsWith('data:')) {
        schema.image = {
            '@type': 'ImageObject',
            'url': article.image
        };
    }
    
    if (article.category) {
        schema.articleSection = article.category;
    }
    
    if (article.tags && article.tags.length) {
        schema.keywords = article.tags.join(', ');
    }
    
    if (article.readTime) {
        schema.timeRequired = 'PT' + parseInt(article.readTime) + 'M';
    }
    
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'structured-data';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
}

function resetMetaTags() {
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    const tagline = SITE_CONFIG?.siteTagline || 'A digital sanctuary for thoughtful writing.';
    
    setMetaTag('property', 'og:title', siteName + ' — Stories & Articles');
    setMetaTag('property', 'og:description', tagline);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', SITE_URL + '/');
    setMetaTag('property', 'og:image', DEFAULT_OG_IMAGE);
    setMetaTag('name', 'twitter:image', DEFAULT_OG_IMAGE);
    setCanonical(SITE_URL + '/');
    setMetaTag('name', 'twitter:title', siteName + ' — Stories & Articles');
    setMetaTag('name', 'twitter:description', tagline);
    updateMetaDescription(tagline);
    
    // Remove article structured data
    const old = document.getElementById('structured-data');
    if (old) old.remove();
}

function navigate(path) {
    if (!isOnSiteRoot()) {
        // On a static article page: go back to the app at the site root,
        // carrying over a chosen category filter.
        try {
            if (state.selectedCategory && state.selectedCategory !== 'All') {
                sessionStorage.setItem('pendingCategory', state.selectedCategory);
            }
        } catch (e) { /* storage unavailable */ }
        window.location.href = '/' + path;
        return;
    }
    if (window.location.hash === path) {
        handleRoute();
        return;
    }
    window.location.hash = path;
}

function adminNavigate(subPath) {
    window.location.hash = '#/admin/' + ADMIN_SECRET_PATH + subPath;
}

// =============================================
// EVENT HANDLERS
// =============================================

function handleLogout() {
    if (window.firebase && firebase.auth && state.adminUser) {
        firebase.auth().signOut().catch(function(e) { console.error('Sign-out failed:', e); });
    }
    navigate('#/');
}

// =============================================
// ADMIN SIGN-IN (Firebase Authentication)
// =============================================
// Drafts, submissions and subscribers are only readable by the admin account
// named in database.rules.json, so the admin area asks for a sign-in.

function initAuth() {
    if (!(window.firebase && firebase.auth)) {
        state.authReady = true;
        return;
    }
    firebase.auth().onAuthStateChanged(function(user) {
        const wasSignedIn = !!state.adminUser;
        state.adminUser = user || null;
        state.authReady = true;
        if (user && !wasSignedIn) {
            loadArticles(true);
            loadSubmissions();
            loadSubscribers();
        } else if (!user && wasSignedIn) {
            loadArticles(false);
            stopAdminData();
        }
        render();
    });
}

function handleAdminLogin(event) {
    if (event) event.preventDefault();
    const email = document.getElementById('adminEmail')?.value?.trim();
    const password = document.getElementById('adminPassword')?.value || '';
    const button = document.getElementById('adminLoginBtn');
    if (!email || !password) {
        showToast('Enter your email and password.');
        return;
    }
    if (button) { button.disabled = true; button.textContent = 'Signing in…'; }
    firebase.auth().signInWithEmailAndPassword(email, password).catch(function(error) {
        console.error('Sign-in failed:', error);
        const code = error && error.code || '';
        let message = 'Sign-in failed. Please try again.';
        if (code === 'auth/too-many-requests') message = 'Too many attempts. Wait a few minutes and try again.';
        else if (code === 'auth/network-request-failed') message = 'Network error. Check your connection.';
        else if (code.indexOf('auth/') === 0) message = 'Incorrect email or password.';
        showToast(message);
        if (button) { button.disabled = false; button.textContent = 'Sign in'; }
    });
}

function renderAdminLogin() {
    let body;
    if (!state.authReady) {
        body = '<p class="login-subtitle">Checking sign-in…</p>';
    } else if (!(window.firebase && firebase.auth)) {
        body = '<p class="login-subtitle">Sign-in could not load. Check your connection and refresh the page.</p>';
    } else {
        body = '<p class="login-subtitle">Sign in with the Ink &amp; Paper admin account.</p>' +
            '<form id="adminLoginForm" onsubmit="handleAdminLogin(event)" style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem; text-align: left;">' +
            '<div class="form-group"><label class="form-label" for="adminEmail">Email</label><input class="form-input" type="email" id="adminEmail" autocomplete="username" required></div>' +
            '<div class="form-group"><label class="form-label" for="adminPassword">Password</label><input class="form-input" type="password" id="adminPassword" autocomplete="current-password" required></div>' +
            '<button type="submit" class="btn-primary" id="adminLoginBtn">Sign in</button></form>';
    }
    return '<div class="login-container"><div class="login-card"><div class="login-icon" style="background: var(--admin-accent-soft); color: var(--admin-accent);">' + icons.lock + '</div><h1 class="login-title">Admin sign-in</h1>' + body + '<br><button class="btn-secondary" onclick="navigate(\'#/\')">← Back to Site</button></div></div>';
}

function toggleTheme() {
    state.adminTheme = state.adminTheme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('adminTheme', state.adminTheme);
    render();
}

function toggleMobileMenu() {
    state.showMobileMenu = !state.showMobileMenu;
    render();
}

function togglePublicTheme() {
    state.publicTheme = state.publicTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('publicTheme', state.publicTheme);
    render();
}

function filterByCategory(category) {
    state.selectedCategory = category;
    state.currentPage = 1;
    render();
}

function handleSearch(value) {
    state.searchQuery = value;
    state.currentPage = 1;
    render();
}

function handleFilterStatus(value) {
    state.filterStatus = value;
    render();
}

function viewArticle(id) {
    const article = articles.find(function(a) { return a.id === id; });
    navigate('#/article/' + (getArticleSlug(article) || id));
}

function startNewArticle() {
    state.editingArticle = {};
    state.formData = {
        title: '',
        excerpt: '',
        content: '',
        author: '',
        category: 'Design',
        tags: [],
        image: '',
        featured: false,
        status: 'draft',
        scheduledDate: '',
        seriesName: '',
        seriesPart: ''
    };
    state.currentView = 'editor';
    window.location.hash = '#/admin/' + ADMIN_SECRET_PATH + '/editor';
    render();
}

function editArticle(id) {
    const article = articles.find(a => a.id === id);
    if (article) {
        state.editingArticle = article;
        state.formData = { ...article, tags: [...(article.tags || [])] };
        state.currentView = 'editor';
        window.location.hash = '#/admin/' + ADMIN_SECRET_PATH + '/editor';
        render();
    }
}

async function deleteArticle(id) {
    if (confirm('Are you sure you want to delete this article? This cannot be undone.')) {
        try {
            await deleteArticleFromFirebase(id);
        } catch (error) {
            alert('Failed to delete article. Please try again.');
        }
    }
}

async function saveArticle(status) {
    const wordCount = getWordCount();
    const readTime = Math.max(1, Math.ceil(wordCount / 200)) + ' min';
    
    const articleData = {
        ...state.formData,
        id: state.editingArticle?.id || null,
        date: state.editingArticle?.date || new Date().toISOString().split('T')[0],
        readTime: readTime,
        status: status,
        views: state.editingArticle?.views || 0
    };
    
    // Handle scheduling
    if (status === 'scheduled' && state.formData.scheduledDate) {
        articleData.scheduledDate = state.formData.scheduledDate;
        articleData.status = 'scheduled';
    }
    
    try {
        await saveArticleToFirebase(articleData);
        adminNavigate('/articles');
    } catch (error) {
        alert('Failed to save article. Please try again.');
    }
}

// Check for scheduled articles that should now be published
function checkScheduledArticles() {
    // Only the signed-in admin can see (and publish) scheduled articles.
    if (!state.adminUser) return;
    const now = new Date();
    articles.forEach(async function(article) {
        if (article.status === 'scheduled' && article.scheduledDate) {
            const scheduledTime = new Date(article.scheduledDate);
            if (scheduledTime <= now) {
                try {
                    await articlesRef.child(article.id).update({ 
                        status: 'published', 
                        date: new Date().toISOString().split('T')[0] 
                    });
                } catch(e) { console.error('Error publishing scheduled article:', e); }
            }
        }
    });
}

// Run scheduler check every 60 seconds
setInterval(checkScheduledArticles, 60000);

function updateFormData(field, value) {
    state.formData[field] = value;
}

function handleCoverImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        // Allow large HD images up to 10MB
        if (file.size > 10 * 1024 * 1024) {
            showToast('Image too large. Please use an image under 10MB or paste a URL instead.');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            state.formData.image = e.target.result;
            render();
        };
        reader.readAsDataURL(file);
    }
}

function handleCoverImageUrl() {
    const input = document.getElementById('coverImageUrlInput');
    if (input && input.value) {
        state.formData.image = input.value;
        render();
    }
}

function removeCoverImage() {
    state.formData.image = '';
    render();
}

function addTag() {
    const input = document.getElementById('tagInput');
    if (input) {
        const tag = input.value.trim();
        if (tag && !state.formData.tags.includes(tag)) {
            state.formData.tags.push(tag);
            input.value = '';
            render();
        }
    }
}

function removeTag(tag) {
    state.formData.tags = state.formData.tags.filter(t => t !== tag);
    render();
}

// WYSIWYG Editor Functions
function execCommand(command, value) {
    document.execCommand(command, false, value || null);
    const editor = document.getElementById('wysiwygEditor');
    if (editor) editor.focus();
}

function insertHeading(level) {
    if (level) {
        execCommand('formatBlock', '<h' + level + '>');
    }
}

function insertLink() {
    const url = prompt('Enter URL:');
    if (url) execCommand('createLink', url);
}

function insertInlineImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(ev) {
                execCommand('insertImage', ev.target.result);
            };
            reader.readAsDataURL(file);
        }
    };
    input.click();
}

function insertImageFromUrl() {
    const url = prompt('Enter image URL:');
    if (url) execCommand('insertImage', url);
}

function updateEditorContent() {
    const editor = document.getElementById('wysiwygEditor');
    if (editor) state.formData.content = editor.innerHTML;
}

function togglePreview() {
    updateEditorContent();
    state.showPreview = !state.showPreview;
    render();
}

// =============================================
// NEWSLETTER SIGNUP
// =============================================

// Submissions & Subscribers data
let submissions = [];
let subscribers = [];

let submissionsQuery = null;
let subscribersQuery = null;

function stopAdminData() {
    if (submissionsQuery) submissionsQuery.off();
    if (subscribersQuery) subscribersQuery.off();
    submissionsQuery = subscribersQuery = null;
    submissions = [];
    subscribers = [];
}

function loadSubmissions() {
    if (submissionsQuery) submissionsQuery.off();
    submissionsQuery = db.ref('submissions').orderByChild('date');
    submissionsQuery.on('value', function(snapshot) {
        const data = snapshot.val();
        if (data) {
            submissions = Object.keys(data).map(function(key) {
                return { id: key, ...data[key] };
            }).sort(function(a, b) { return new Date(b.date) - new Date(a.date); });
        } else {
            submissions = [];
        }
        if (state.isAdmin && (state.currentView === 'submissions' || state.currentView === 'dashboard')) render();
    });
}

function loadSubscribers() {
    if (subscribersQuery) subscribersQuery.off();
    subscribersQuery = db.ref('subscribers').orderByChild('date');
    subscribersQuery.on('value', function(snapshot) {
        const data = snapshot.val();
        if (data) {
            subscribers = Object.keys(data).map(function(key) {
                return { id: key, ...data[key] };
            }).sort(function(a, b) { return new Date(b.date) - new Date(a.date); });
        } else {
            subscribers = [];
        }
        if (state.isAdmin && (state.currentView === 'subscribers' || state.currentView === 'dashboard')) render();
    });
}

async function deleteSubmission(id) {
    if (confirm('Delete this submission?')) {
        try { await db.ref('submissions/' + id).remove(); } 
        catch(e) { showToast('Failed to delete.'); }
    }
}

async function approveSubmission(id) {
    const sub = submissions.find(function(s) { return s.id === id; });
    if (!sub) return;
    
    // Pre-fill the editor with the submission content
    state.editingArticle = {};
    state.formData = {
        title: sub.title || '',
        excerpt: '',
        content: '<p>' + (sub.content || '').replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>',
        author: sub.name || '',
        category: sub.category || 'Essays',
        tags: [],
        image: '',
        featured: false,
        status: 'draft',
        scheduledDate: '',
        seriesName: '',
        seriesPart: ''
    };
    state.currentView = 'editor';
    window.location.hash = '#/admin/' + ADMIN_SECRET_PATH + '/editor';
    render();
    showToast('Submission loaded into editor as draft. Review and publish when ready.');
}

async function deleteSubscriber(id) {
    if (confirm('Remove this subscriber?')) {
        try { await db.ref('subscribers/' + id).remove(); } 
        catch(e) { showToast('Failed to delete.'); }
    }
}

function exportSubscribersCSV() {
    if (subscribers.length === 0) {
        showToast('No subscribers to export.');
        return;
    }
    let csv = 'Email,Date Subscribed\n';
    subscribers.forEach(function(s) {
        csv += '"' + (s.email || '').replace(/"/g, '""') + '","' + (s.date || '') + '"\n';
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ink-and-paper-subscribers-' + new Date().toISOString().split('T')[0] + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exported!');
}

function handleNewsletterSignup() {
    const emailInput = document.getElementById('newsletterEmail');
    if (!emailInput) return;
    const email = emailInput.value.trim();
    
    if (!email || !email.includes('@') || !email.includes('.')) {
        showToast('Please enter a valid email address.');
        return;
    }
    
    // Store subscriber (in production, connect to Mailchimp/Buttondown/etc.)
    const subscribers = JSON.parse(localStorage.getItem('newsletterSubscribers') || '[]');
    if (subscribers.includes(email)) {
        showToast('You\'re already subscribed!');
        return;
    }
    subscribers.push(email);
    localStorage.setItem('newsletterSubscribers', JSON.stringify(subscribers));
    
    // Also save to Firebase for admin to see
    try {
        db.ref('subscribers').push({ email: email, date: new Date().toISOString() });
    } catch(e) { /* silently fail if Firebase write fails */ }
    
    emailInput.value = '';
    showToast('Welcome aboard! You\'ll hear from us soon.');
}

// =============================================
// RELATED ARTICLES
// =============================================

function getRelatedArticles(article, count) {
    if (!article) return [];
    return getPublishedArticles()
        .filter(function(a) { return a.id !== article.id; })
        .filter(function(a) {
            // Same category or overlapping tags
            if (a.category === article.category) return true;
            if (a.tags && article.tags) {
                return a.tags.some(function(t) { return article.tags.includes(t); });
            }
            return false;
        })
        .slice(0, count || 3);
}

// =============================================
// RENDER FUNCTIONS - PUBLIC SITE
// =============================================

function renderPublicHeader() {
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    const themeIcon = state.publicTheme === 'light' ? icons.moon : icons.sun;
    // Only link to categories that have published articles.
    const storiesLink = categoryHasArticles('Fiction') ? '<span class="nav-link" onclick="filterByCategory(\'Fiction\'); navigate(\'#/articles\')" role="link" tabindex="0">Stories</span>' : '';
    const essaysLink = categoryHasArticles('Essays') ? '<span class="nav-link" onclick="filterByCategory(\'Essays\'); navigate(\'#/articles\')" role="link" tabindex="0">Essays</span>' : '';
    return '<header class="header" role="banner"><div class="header-inner"><div class="logo" onclick="navigate(\'#/\')" role="link" tabindex="0" aria-label="Go to homepage"><img src="/logo.png" alt="' + siteName + ' Stories - Home" class="logo-image"></div><nav class="nav" role="navigation" aria-label="Main navigation"><span class="nav-link ' + (state.currentView === 'home' ? 'active' : '') + '" onclick="navigate(\'#/\')" role="link" tabindex="0">Home</span><span class="nav-link ' + (state.currentView === 'articles' ? 'active' : '') + '" onclick="navigate(\'#/articles\')" role="link" tabindex="0">Articles</span>' + storiesLink + '' + essaysLink + '<span class="nav-link ' + (state.currentView === 'submit' ? 'active' : '') + '" onclick="navigate(\'#/submit\')" role="link" tabindex="0">Submit</span></nav><div class="header-actions"><button class="theme-toggle" onclick="togglePublicTheme()" title="Toggle theme" aria-label="Toggle dark/light theme">' + themeIcon + '</button><button class="mobile-menu-btn" onclick="toggleMobileMenu()" aria-label="Toggle navigation menu" aria-expanded="' + state.showMobileMenu + '"><div class="hamburger"></div></button></div></div>' + (state.showMobileMenu ? '<div class="mobile-menu" role="navigation" aria-label="Mobile navigation"><span class="nav-link" onclick="navigate(\'#/\')" role="link" tabindex="0">Home</span><span class="nav-link" onclick="navigate(\'#/articles\')" role="link" tabindex="0">Articles</span>' + storiesLink + '' + essaysLink + '<span class="nav-link" onclick="navigate(\'#/submit\')" role="link" tabindex="0">Submit</span></div>' : '') + '</header>';
}

function renderPublicFooter() {
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    const tagline = SITE_CONFIG?.siteTagline || 'Untold stories from Kenya and beyond.';
    // Only link to categories that have published articles.
    const footerCategoryLinks = ['Fiction', 'Essays', 'Culture', 'Design'].filter(categoryHasArticles).map(function(cat) {
        return '<li><a href="/#/articles" onclick="filterByCategory(\'' + cat + '\'); navigate(\'#/articles\'); return false;">' + cat + '</a></li>';
    }).join('');
    return '<div class="newsletter-banner"><div class="newsletter-inner"><div class="newsletter-text"><h3 class="newsletter-title">Get untold stories in your inbox</h3><p class="newsletter-subtitle">Weekly essays, fiction, and African perspectives — delivered every Friday.</p></div><div class="newsletter-form"><input type="email" class="newsletter-input" placeholder="Your email address" id="newsletterEmail"><button class="newsletter-btn" onclick="handleNewsletterSignup()">Subscribe</button></div></div></div>' +
    '<div class="writer-cta-banner"><div class="writer-cta-inner"><div class="writer-cta-badge">✍️ OPEN CALL</div><h3 class="writer-cta-title">Be our Writer of the Week</h3><p class="writer-cta-text">We celebrate the best voices from East Africa and beyond. Submit your story, essay, or fiction piece — our favourite each week receives a featured spotlight and a Writer of the Week certificate.</p><a href="/#/submit" onclick="navigate(\'#/submit\'); return false;" class="writer-cta-btn">Submit Your Writing →</a></div></div>' +
    '<footer class="footer"><div class="footer-inner"><div><div class="footer-brand">' + siteName.replace('&', '<span>&</span>') + '</div><p class="footer-text">' + tagline + '</p><p class="footer-text footer-origin">Voices from East Africa & beyond</p></div><div><h4 class="footer-title">Explore</h4><ul class="footer-links">' + footerCategoryLinks + '<li><a href="#" onclick="navigate(\'#/about\'); return false;">About</a></li></ul></div><div><h4 class="footer-title">Connect</h4><div class="social-links"><a href="https://www.instagram.com/__ink_and_paper/" target="_blank" rel="noopener" class="social-icon" title="Follow us on Instagram" aria-label="Instagram"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg></a><a href="https://x.com/StoriesWor80645" target="_blank" rel="noopener" class="social-icon" title="Follow us on X" aria-label="X (Twitter)"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a><a href="https://www.reddit.com/user/Equivalent-Toe7441/" target="_blank" rel="noopener" class="social-icon" title="Follow us on Reddit" aria-label="Reddit"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 01-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 01.042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 014.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 01.14-.197.35.35 0 01.238-.042l2.906.617a1.214 1.214 0 011.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 00-.231.094.33.33 0 000 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 00.029-.463.33.33 0 00-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 00-.232-.095z"/></svg></a><a href="mailto:worldstories001@gmail.com" class="social-icon" title="Email us" aria-label="Email"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></a></div></div></div><div class="footer-bottom">© ' + new Date().getFullYear() + ' ' + siteName + ' Stories. All rights reserved.</div></footer>';
}

function renderHomePage() {
    const featured = getPublishedArticles().filter(a => a.featured);
    const latest = getPublishedArticles().filter(a => !a.featured).slice(0, 3);
    const heroTitle = SITE_CONFIG?.heroTitle || 'Where stories find their voice, and ideas take flight.';
    const heroSubtitle = SITE_CONFIG?.heroSubtitle || 'A curated collection of essays, fiction, and thoughtful perspectives.';
    const readingHistory = getReadingHistory();
    
    let html = '<section class="hero"><h1 class="hero-title">' + heroTitle + '</h1><p class="hero-subtitle">' + heroSubtitle + '</p></section>';
    
    // Continue Reading section
    if (readingHistory.length > 0) {
        html += '<section class="continue-reading-section"><div class="section-header"><h2 class="section-title">' + icons.clock2 + ' Continue Reading</h2><span class="section-link" onclick="clearReadingHistory()">Clear history</span></div><div class="continue-reading-grid">';
        readingHistory.forEach(function(item) {
            const progress = item.progress || 0;
            const timeAgo = formatTimeAgo(item.lastRead);
            html += '<div class="continue-card" onclick="continueReading(\'' + item.id + '\')"><div class="continue-image-wrapper"><img src="' + (item.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + item.title + '" class="continue-image"><div class="continue-progress"><div class="continue-progress-bar" style="width: ' + progress + '%"></div></div></div><div class="continue-content"><span class="continue-category">' + item.category + '</span><h4 class="continue-title">' + item.title + '</h4><div class="continue-meta"><span>' + progress + '% complete</span><span>·</span><span>' + timeAgo + '</span></div></div><div class="continue-arrow">' + icons.arrowRight + '</div></div>';
        });
        html += '</div></section>';
    }
    
    if (featured.length > 0) {
        html += '<section class="featured-section"><div class="section-header"><h2 class="section-title">Featured</h2><span class="section-link" onclick="navigate(\'#/articles\')">View all →</span></div><div class="featured-grid">';
        featured.forEach(function(article) {
            html += '<article class="featured-card" onclick="viewArticle(\'' + article.id + '\')"><div class="featured-image-wrapper"><img src="' + (article.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + sanitizeHTML(article.title) + '" class="featured-image" loading="lazy"></div><div class="featured-content"><div class="article-meta"><span class="category-tag">' + article.category + '</span><span>' + (article.readTime || '5 min') + ' read</span></div><h3 class="featured-title">' + article.title + '</h3><p class="featured-excerpt">' + article.excerpt + '</p></div></article>';
        });
        html += '</div></section>';
    }
    
    // Most Popular section (by views)
    const mostPopular = getPublishedArticles().filter(function(a) { return (a.views || 0) > 0; }).sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 4);
    if (mostPopular.length > 0) {
        html += '<section class="articles-section"><div class="section-header"><h2 class="section-title">🔥 Most Popular</h2><span class="section-link" onclick="navigate(\'#/articles\')">View all →</span></div><div class="articles-grid">';
        mostPopular.forEach(function(article) {
            html += '<article class="article-card" onclick="viewArticle(\'' + article.id + '\')"><img src="' + (article.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + sanitizeHTML(article.title) + '" class="article-image" loading="lazy"><div class="article-meta"><span class="category-tag">' + article.category + '</span><span>' + (article.readTime || '5 min') + ' read</span><span>' + (article.views || 0).toLocaleString() + ' views</span></div><h3 class="article-title">' + article.title + '</h3><p class="article-excerpt">' + article.excerpt + '</p></article>';
        });
        html += '</div></section>';
    }
    
    if (latest.length > 0) {
        html += '<section class="articles-section"><div class="section-header"><h2 class="section-title">Latest</h2></div><div class="articles-grid">';
        latest.forEach(function(article) {
            html += '<article class="article-card" onclick="viewArticle(\'' + article.id + '\')"><img src="' + (article.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + sanitizeHTML(article.title) + '" class="article-image" loading="lazy"><div class="article-meta"><span class="category-tag">' + article.category + '</span><span>' + (article.readTime || '5 min') + ' read</span></div><h3 class="article-title">' + article.title + '</h3><p class="article-excerpt">' + article.excerpt + '</p></article>';
        });
        html += '</div></section>';
    }
    
    if (articles.length === 0 && !state.loading) {
        html += '<section class="articles-section"><div class="empty-state"><p>No articles yet. Check back soon!</p></div></section>';
    }
    
    return html;
}

function renderArticlesPage() {
    const categories = getPublicCategories();
    if (categories.indexOf(state.selectedCategory) === -1) state.selectedCategory = 'All';
    const filtered = getFilteredArticles();
    const allTags = getAllTags();
    const allAuthors = getAllAuthors();
    const hasActiveFilters = state.filterAuthor || state.filterDateFrom || state.filterDateTo || state.filterTags.length > 0;
    
    let html = '<section class="articles-section"><div class="filter-bar"><div class="categories">';
    categories.forEach(function(cat) {
        html += '<button class="category-btn ' + (state.selectedCategory === cat ? 'active' : '') + '" onclick="filterByCategory(\'' + cat + '\')">' + cat + '</button>';
    });
    html += '</div><div class="filter-actions"><input type="text" class="search-input" placeholder="Search articles..." value="' + state.searchQuery + '" oninput="handleSearch(this.value)"><button class="filter-toggle-btn ' + (state.showAdvancedFilters ? 'active' : '') + '" onclick="toggleAdvancedFilters()">' + icons.filter + '</button></div></div>';
    
    // Advanced filters panel
    if (state.showAdvancedFilters) {
        html += '<div class="advanced-filters"><div class="filters-grid">';
        
        // Author filter
        html += '<div class="filter-group"><label class="filter-label">' + icons.user + ' Author</label><select class="filter-select" onchange="updateFilterAuthor(this.value)"><option value="">All Authors</option>';
        allAuthors.forEach(function(author) {
            html += '<option value="' + author + '"' + (state.filterAuthor === author ? ' selected' : '') + '>' + author + '</option>';
        });
        html += '</select></div>';
        
        // Date range
        html += '<div class="filter-group"><label class="filter-label">' + icons.calendar + ' Date From</label><input type="date" class="filter-input" value="' + state.filterDateFrom + '" onchange="updateFilterDateFrom(this.value)"></div>';
        html += '<div class="filter-group"><label class="filter-label">' + icons.calendar + ' Date To</label><input type="date" class="filter-input" value="' + state.filterDateTo + '" onchange="updateFilterDateTo(this.value)"></div>';
        
        // Sort options
        html += '<div class="filter-group"><label class="filter-label">Sort By</label><select class="filter-select" onchange="updateSortBy(this.value)"><option value="date"' + (state.sortBy === 'date' ? ' selected' : '') + '>Date</option><option value="title"' + (state.sortBy === 'title' ? ' selected' : '') + '>Title</option><option value="views"' + (state.sortBy === 'views' ? ' selected' : '') + '>Views</option></select></div>';
        html += '<div class="filter-group"><label class="filter-label">Order</label><select class="filter-select" onchange="updateSortOrder(this.value)"><option value="desc"' + (state.sortOrder === 'desc' ? ' selected' : '') + '>Newest First</option><option value="asc"' + (state.sortOrder === 'asc' ? ' selected' : '') + '>Oldest First</option></select></div>';
        
        html += '</div>';
        
        // Tags filter
        if (allTags.length > 0) {
            html += '<div class="filter-tags-section"><label class="filter-label">Filter by Tags</label><div class="filter-tags">';
            allTags.forEach(function(tag) {
                const isActive = state.filterTags.includes(tag);
                html += '<button class="filter-tag-btn ' + (isActive ? 'active' : '') + '" onclick="toggleFilterTag(\'' + tag + '\')">#' + tag + '</button>';
            });
            html += '</div></div>';
        }
        
        // Clear filters button
        if (hasActiveFilters) {
            html += '<button class="clear-filters-btn" onclick="clearAllFilters()">Clear All Filters</button>';
        }
        
        html += '</div>';
    }
    
    // Results count
    html += '<div class="results-info"><span>' + filtered.length + ' article' + (filtered.length !== 1 ? 's' : '') + ' found</span></div>';
    
    html += '<div class="articles-grid">';
    
    if (filtered.length > 0) {
        // Pagination: show 12 articles per page
        const PAGE_SIZE = 12;
        const currentPage = state.currentPage || 1;
        const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
        const paginated = filtered.slice(0, currentPage * PAGE_SIZE);
        
        paginated.forEach(function(article) {
            let tagsHtml = '';
            if (article.tags && article.tags.length) {
                article.tags.forEach(function(tag) {
                    tagsHtml += '<span class="tag">#' + tag + '</span>';
                });
            }
            html += '<article class="article-card" onclick="viewArticle(\'' + article.id + '\')"><img src="' + (article.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + sanitizeHTML(article.title) + '" class="article-image" loading="lazy"><div class="article-meta"><span class="category-tag">' + article.category + '</span><span>' + (article.readTime || '5 min') + ' read</span><span>' + formatDate(article.date) + '</span></div><h3 class="article-title">' + article.title + '</h3><p class="article-excerpt">' + article.excerpt + '</p><div class="tags-list">' + tagsHtml + '</div></article>';
        });
        
        // Load More button
        if (currentPage * PAGE_SIZE < filtered.length) {
            html += '</div><div class="load-more-container"><button class="btn-load-more" onclick="loadMoreArticles()">Load More Articles (' + (filtered.length - paginated.length) + ' remaining)</button></div><div>';
        }
    } else {
        html += '<p class="no-results">No articles found matching your criteria.</p>';
    }
    
    html += '</div></section>';
    return html;
}

function renderArticleDetail() {
    const article = state.selectedArticle;
    if (!article) {
        // Build suggested articles
        const suggestions = getPublishedArticles().slice(0, 3);
        let suggestionsHtml = '';
        if (suggestions.length > 0) {
            suggestionsHtml = '<div class="notfound-suggestions"><h3>You might enjoy these instead</h3><div class="notfound-grid">';
            suggestions.forEach(function(a) {
                suggestionsHtml += '<article class="article-card" onclick="viewArticle(\'' + a.id + '\')"><img src="' + (a.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + sanitizeHTML(a.title) + '" class="article-image" loading="lazy"><div class="article-meta"><span class="category-tag">' + a.category + '</span><span>' + (a.readTime || '5 min') + ' read</span></div><h3 class="article-title">' + a.title + '</h3></article>';
            });
            suggestionsHtml += '</div></div>';
        }
        return '<section class="article-detail notfound-page"><div class="notfound-content"><div class="notfound-icon">📄</div><h1 class="notfound-title">Story not found</h1><p class="notfound-text">This story may have been moved, removed, or the link might be incorrect. But don\'t worry — there are plenty of untold stories waiting for you.</p><div class="notfound-actions"><button class="btn-primary" onclick="navigate(\'#/articles\')">Browse All Stories</button><button class="btn-secondary" onclick="navigate(\'#/\')">Go Home</button></div></div>' + suggestionsHtml + '</section>';
    }
    
    let tagsHtml = '';
    if (article.tags && article.tags.length) {
        article.tags.forEach(function(tag) {
            tagsHtml += '<span class="tag">#' + tag + '</span>';
        });
    }
    
    // Reactions
    const reactions = state.articleReactions[article.id] || { clap: 0, fire: 0, idea: 0, heart: 0 };
    const totalReactions = getTotalReactions(article.id);
    
    // Build reactions HTML
    let reactionsHtml = '<div class="reactions-bar">';
    REACTION_TYPES.forEach(function(r) {
        const userKey = article.id + '_' + r.id;
        const hasReacted = state.userReactions[userKey];
        const count = reactions[r.id] || 0;
        reactionsHtml += '<button class="reaction-btn ' + (hasReacted ? 'active' : '') + '" onclick="toggleReaction(\'' + article.id + '\', \'' + r.id + '\')" title="' + r.label + '"><span class="reaction-emoji">' + r.emoji + '</span><span class="reaction-count">' + count + '</span></button>';
    });
    reactionsHtml += '</div>';
    
    // Comments
    const comments = state.articleComments[article.id] || [];
    let commentsHtml = '<div class="comments-section"><h3 class="comments-title">' + icons.comment + ' Comments (' + comments.length + ')</h3>';
    
    // Comment form
    commentsHtml += '<div class="comment-form"><input type="text" class="comment-input" placeholder="Your name" value="' + sanitizeHTML(state.newComment.name || '') + '" oninput="updateCommentField(\'name\', this.value)" maxlength="50"><textarea class="comment-textarea" placeholder="Write a comment..." oninput="updateCommentField(\'text\', this.value)" maxlength="2000">' + sanitizeHTML(state.newComment.text || '') + '</textarea><button class="btn-comment" onclick="submitComment(\'' + article.id + '\')">' + icons.send + ' Post Comment</button></div>';
    
    // Comments list
    if (comments.length > 0) {
        commentsHtml += '<div class="comments-list">';
        comments.forEach(function(comment) {
            const commentDate = new Date(comment.timestamp).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            commentsHtml += '<div class="comment-item"><div class="comment-header"><span class="comment-author">' + icons.user + ' ' + sanitizeHTML(comment.name) + '</span><span class="comment-date">' + commentDate + '</span></div><p class="comment-text">' + sanitizeHTML(comment.text).replace(/\n/g, '<br>') + '</p></div>';
        });
        commentsHtml += '</div>';
    } else {
        commentsHtml += '<p class="no-comments">No comments yet. Be the first to share your thoughts!</p>';
    }
    commentsHtml += '</div>';
    
    // Floating action bar (left side)
    let floatingBarHtml = '<div class="floating-action-bar"><div class="floating-reactions">';
    REACTION_TYPES.forEach(function(r) {
        const userKey = article.id + '_' + r.id;
        const hasReacted = state.userReactions[userKey];
        const count = reactions[r.id] || 0;
        floatingBarHtml += '<button class="floating-reaction-btn ' + (hasReacted ? 'active' : '') + '" onclick="toggleReaction(\'' + article.id + '\', \'' + r.id + '\')" title="' + r.label + '"><span class="reaction-emoji">' + r.emoji + '</span>' + (count > 0 ? '<span class="floating-count">' + count + '</span>' : '') + '</button>';
    });
    floatingBarHtml += '</div><div class="floating-divider"></div><div class="floating-share">';
    floatingBarHtml += '<button class="floating-share-btn" onclick="shareOnTwitter(state.selectedArticle)" title="Share on X">' + icons.twitter + '</button>';
    floatingBarHtml += '<button class="floating-share-btn" onclick="shareOnFacebook(state.selectedArticle)" title="Share on Facebook">' + icons.facebook + '</button>';
    floatingBarHtml += '<button class="floating-share-btn" onclick="shareOnWhatsApp(state.selectedArticle)" title="Share on WhatsApp">' + icons.whatsapp + '</button>';
    floatingBarHtml += '<button class="floating-share-btn" onclick="shareOnReddit(state.selectedArticle)" title="Share on Reddit">' + icons.reddit + '</button>';
    floatingBarHtml += '<button class="floating-share-btn" onclick="copyArticleLink()" title="Copy link">' + icons.copyLink + '</button>';
    floatingBarHtml += '</div><div class="floating-total">' + totalReactions + ' reactions</div></div>';
    
    // Reading progress bar
    const progressHtml = '<div class="reading-progress-container"><div class="reading-progress-bar" style="width: ' + (state.readingProgress[article.id] || 0) + '%"></div></div>';
    
    // Related articles
    const related = getRelatedArticles(article, 3);
    let relatedHtml = '';
    if (related.length > 0) {
        relatedHtml = '<div class="related-articles"><h3 class="related-title">More stories you might enjoy</h3><div class="related-grid">';
        related.forEach(function(a) {
            relatedHtml += '<article class="article-card" onclick="viewArticle(\'' + a.id + '\')"><img src="' + (a.image || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800') + '" alt="' + sanitizeHTML(a.title) + '" class="article-image" loading="lazy"><div class="article-meta"><span class="category-tag">' + a.category + '</span><span>' + (a.readTime || '5 min') + ' read</span></div><h3 class="article-title">' + a.title + '</h3></article>';
        });
        relatedHtml += '</div></div>';
    }
    
    // Series navigation
    let seriesHtml = '';
    if (article.seriesName) {
        const seriesArticles = getPublishedArticles()
            .filter(function(a) { return a.seriesName === article.seriesName; })
            .sort(function(a, b) { return (parseInt(a.seriesPart) || 0) - (parseInt(b.seriesPart) || 0); });
        
        if (seriesArticles.length > 1) {
            seriesHtml = '<div class="series-nav"><div class="series-label">📚 Part ' + (article.seriesPart || '?') + ' of ' + seriesArticles.length + ' in <strong>' + sanitizeHTML(article.seriesName) + '</strong></div><div class="series-parts">';
            seriesArticles.forEach(function(sa) {
                const isCurrent = sa.id === article.id;
                seriesHtml += '<span class="series-part ' + (isCurrent ? 'current' : '') + '" onclick="' + (isCurrent ? '' : "viewArticle('" + sa.id + "')") + '">Part ' + (sa.seriesPart || '?') + (isCurrent ? ' (current)' : ': ' + sa.title) + '</span>';
            });
            seriesHtml += '</div></div>';
        } else {
            seriesHtml = '<div class="series-nav"><div class="series-label">📚 Part ' + (article.seriesPart || '1') + ' of <strong>' + sanitizeHTML(article.seriesName) + '</strong></div></div>';
        }
    }
    
    return progressHtml + floatingBarHtml + '<article class="article-detail"><span class="back-link" onclick="navigate(\'#/articles\')">← Back to articles</span>' + seriesHtml + '<header class="article-header"><div class="article-meta" style="margin-bottom: 1rem;"><span class="category-tag">' + article.category + '</span><span>' + (article.readTime || '5 min') + ' read</span></div><h1 class="article-detail-title">' + article.title + '</h1><div class="article-detail-meta"><span>By <span class="author-name">' + (article.author || 'Unknown') + '</span></span><span>' + formatDate(article.date) + '</span></div></header>' + (article.image ? '<img src="' + article.image + '" alt="' + article.title + '" class="article-detail-image">' : '') + '<div class="article-body">' + article.content + '</div><div class="article-engagement-inline">' + reactionsHtml + '</div><div class="article-tags"><div class="article-tags-title">Tagged</div><div class="tags-list">' + tagsHtml + '</div></div>' + commentsHtml + relatedHtml + '</article>';
}

// =============================================
// RENDER FUNCTIONS - ADMIN SITE
// =============================================

function renderAccessDenied() {
    return '<div class="login-container"><div class="login-card"><div class="login-icon">' + icons.warning + '</div><h1 class="login-title">Access Denied</h1><p class="login-subtitle">Invalid admin URL. Check your link.</p><br><button class="btn-primary" onclick="navigate(\'#/\')">← Back to Site</button></div></div>';
}

function renderAdminSidebar() {
    const siteName = SITE_CONFIG?.siteName || 'Ink & Paper';
    return '<aside class="sidebar"><div class="sidebar-header"><div class="sidebar-logo">' + siteName.replace('&', '<span>&</span>') + '<span class="sidebar-badge">ADMIN</span></div></div><nav class="sidebar-nav"><div class="admin-nav-item ' + (state.currentView === 'dashboard' ? 'active' : '') + '" onclick="adminNavigate(\'/dashboard\')">' + icons.dashboard + ' Dashboard</div><div class="admin-nav-item ' + (state.currentView === 'analytics' ? 'active' : '') + '" onclick="adminNavigate(\'/analytics\')">' + icons.analytics + ' Analytics</div><div class="admin-nav-item ' + (state.currentView === 'articles' || state.currentView === 'editor' ? 'active' : '') + '" onclick="adminNavigate(\'/articles\')">' + icons.articles + ' Articles</div><div class="admin-nav-item ' + (state.currentView === 'certificate' ? 'active' : '') + '" onclick="adminNavigate(\'/certificate\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg> Certificate</div><div class="admin-nav-item ' + (state.currentView === 'submissions' ? 'active' : '') + '" onclick="adminNavigate(\'/submissions\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Submissions</div><div class="admin-nav-item ' + (state.currentView === 'subscribers' ? 'active' : '') + '" onclick="adminNavigate(\'/subscribers\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> Subscribers</div><div class="admin-nav-item ' + (state.currentView === 'ai' ? 'active' : '') + '" onclick="adminNavigate(\'/ai\')"><img src="https://claude.ai/favicon.ico" width="20" height="20" style="border-radius:4px;" onerror="this.style.display=\'none\'"> AI Assistant</div><div class="admin-nav-item" onclick="navigate(\'#/\')">' + icons.home + ' View Site</div></nav><div class="sidebar-footer"><div class="theme-toggle" onclick="toggleTheme()">' + (state.adminTheme === 'dark' ? icons.sun : icons.moon) + '<span>' + (state.adminTheme === 'dark' ? 'Light' : 'Dark') + '</span><div class="toggle-switch ' + (state.adminTheme === 'light' ? 'active' : '') + '"></div></div><div class="admin-nav-item" onclick="handleLogout()">' + icons.logout + ' Exit Admin</div></div></aside>';
}

function renderDashboard() {
    const stats = getStats();
    
    let html = '<div class="page-header"><h1 class="page-title">Dashboard</h1><button class="btn-primary" onclick="startNewArticle()">' + icons.plus + ' New Article</button></div>';
    
    if (state.error) {
        html += '<div class="error-banner">' + state.error + '</div>';
    }
    
    html += '<div class="stats-grid"><div class="stat-card"><div class="stat-value">' + stats.total + '</div><div class="stat-label">Total Articles</div></div><div class="stat-card success"><div class="stat-value">' + stats.published + '</div><div class="stat-label">Published</div></div><div class="stat-card warning"><div class="stat-value">' + stats.drafts + '</div><div class="stat-label">Drafts</div></div><div class="stat-card accent"><div class="stat-value">' + stats.totalViews.toLocaleString() + '</div><div class="stat-label">Total Views</div></div></div>';
    
    html += '<div class="articles-table"><div class="table-wrapper"><table><thead><tr><th>Title</th><th>Status</th><th>Views</th><th>Date</th><th>Actions</th></tr></thead><tbody>';
    
    if (articles.length > 0) {
        articles.slice(0, 5).forEach(function(article) {
            html += '<tr><td class="article-title-cell"><span>' + article.title + '</span></td><td><span class="status-badge status-' + article.status + '">' + article.status + '</span></td><td style="color: var(--admin-text-muted)">' + (article.views || 0).toLocaleString() + '</td><td style="color: var(--admin-text-muted)">' + formatDate(article.date) + '</td><td><div class="table-actions"><button class="icon-btn" onclick="editArticle(\'' + article.id + '\')">' + icons.edit + '</button></div></td></tr>';
        });
    } else {
        html += '<tr><td colspan="5" style="text-align: center; color: var(--admin-text-muted);">No articles yet. Create your first one!</td></tr>';
    }
    
    html += '</tbody></table></div></div>';
    return html;
}

function renderAnalytics() {
    const stats = getStats();
    const topArticles = articles.slice().sort(function(a, b) { return (b.views || 0) - (a.views || 0); }).slice(0, 5);
    
    let dailyVisitsArray = [];
    if (analytics.dailyVisits) {
        Object.keys(analytics.dailyVisits).forEach(function(date) {
            dailyVisitsArray.push({ date: date, visits: analytics.dailyVisits[date] });
        });
        dailyVisitsArray.sort(function(a, b) { return new Date(a.date) - new Date(b.date); });
        dailyVisitsArray = dailyVisitsArray.slice(-7);
    }
    
    let maxVisits = 1;
    dailyVisitsArray.forEach(function(d) { if (d.visits > maxVisits) maxVisits = d.visits; });
    
    let html = '<div class="page-header"><h1 class="page-title">Analytics</h1></div>';
    
    html += '<div class="stats-grid"><div class="stat-card"><div class="stat-value">' + (analytics.totalVisits || 0).toLocaleString() + '</div><div class="stat-label">' + icons.eye + ' Total Page Views</div></div><div class="stat-card accent"><div class="stat-value">' + stats.totalViews.toLocaleString() + '</div><div class="stat-label">' + icons.articles + ' Article Views</div></div><div class="stat-card success"><div class="stat-value">' + stats.published + '</div><div class="stat-label">Published Articles</div></div><div class="stat-card warning"><div class="stat-value">' + (dailyVisitsArray.length > 0 ? dailyVisitsArray[dailyVisitsArray.length - 1].visits : 0) + '</div><div class="stat-label">Today\'s Visits</div></div></div>';
    
    html += '<div class="analytics-grid"><div class="analytics-card"><div class="analytics-card-title">Visits (Last 7 Days)</div><div class="bar-chart">';
    
    if (dailyVisitsArray.length > 0) {
        dailyVisitsArray.forEach(function(day) {
            const height = (day.visits / maxVisits) * 180;
            const dayName = new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' });
            html += '<div class="bar-wrapper"><div class="bar" style="height: ' + height + 'px" title="' + day.visits + ' visits"></div><div class="bar-label">' + dayName + '</div></div>';
        });
    } else {
        html += '<p style="color: var(--admin-text-muted); text-align: center; width: 100%;">No data yet</p>';
    }
    
    html += '</div></div><div class="analytics-card"><div class="analytics-card-title">Top Articles</div><div class="top-articles-list">';
    
    if (topArticles.length > 0) {
        topArticles.forEach(function(article) {
            html += '<div class="top-article-item"><span class="top-article-title">' + article.title + '</span><span class="top-article-views">' + (article.views || 0).toLocaleString() + ' views</span></div>';
        });
    } else {
        html += '<p style="color: var(--admin-text-muted); text-align: center;">No articles yet</p>';
    }
    
    html += '</div></div></div>';
    return html;
}

function renderArticlesList() {
    const filtered = getAdminFilteredArticles();
    
    let html = '<div class="page-header"><h1 class="page-title">All Articles</h1><button class="btn-primary" onclick="startNewArticle()">' + icons.plus + ' New Article</button></div>';
    
    html += '<div class="admin-filter-bar"><input type="text" class="admin-search-input" placeholder="Search articles..." value="' + state.searchQuery + '" oninput="handleSearch(this.value)"><select class="filter-select" onchange="handleFilterStatus(this.value)"><option value="all"' + (state.filterStatus === 'all' ? ' selected' : '') + '>All Status</option><option value="published"' + (state.filterStatus === 'published' ? ' selected' : '') + '>Published</option><option value="draft"' + (state.filterStatus === 'draft' ? ' selected' : '') + '>Drafts</option></select></div>';
    
    html += '<div class="articles-table"><div class="table-wrapper"><table><thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Status</th><th>Views</th><th>Actions</th></tr></thead><tbody>';
    
    if (filtered.length > 0) {
        filtered.forEach(function(article) {
            html += '<tr><td class="article-title-cell"><span>' + article.title + '</span></td><td style="color: var(--admin-text-muted)">' + (article.author || '-') + '</td><td style="color: var(--admin-text-muted)">' + article.category + '</td><td><span class="status-badge status-' + article.status + '">' + article.status + '</span></td><td style="color: var(--admin-text-muted)">' + (article.views || 0).toLocaleString() + '</td><td><div class="table-actions"><button class="icon-btn" onclick="editArticle(\'' + article.id + '\')">' + icons.edit + '</button><button class="icon-btn danger" onclick="deleteArticle(\'' + article.id + '\')">' + icons.trash + '</button></div></td></tr>';
        });
    } else {
        html += '<tr><td colspan="6" style="text-align: center; color: var(--admin-text-muted);">No articles found</td></tr>';
    }
    
    html += '</tbody></table></div></div>';
    return html;
}

function renderEditor() {
    const wordCount = getWordCount();
    const categories = getCategories().filter(function(c) { return c !== 'All'; });
    
    let html = '<div class="page-header"><h1 class="page-title">' + (state.editingArticle && state.editingArticle.id ? 'Edit Article' : 'New Article') + '</h1><div class="page-header-actions"><button class="btn-secondary" onclick="togglePreview()">' + icons.eye + ' Preview</button><button class="btn-secondary" onclick="adminNavigate(\'/articles\')">Cancel</button></div></div>';
    
    html += '<div class="editor-container"><div class="editor-main">';
    
    // Title input
    html += '<input type="text" class="title-input" placeholder="Article title..." value="' + (state.formData.title || '') + '" oninput="updateFormData(\'title\', this.value)">';
    
    // Excerpt input
    html += '<textarea class="excerpt-input" placeholder="Brief excerpt..." oninput="updateFormData(\'excerpt\', this.value)">' + (state.formData.excerpt || '') + '</textarea>';
    
    // WYSIWYG Toolbar and Editor
    html += '<div><div class="wysiwyg-toolbar">';
    html += '<button class="toolbar-btn" onclick="execCommand(\'bold\')" title="Bold">' + icons.bold + '</button>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'italic\')" title="Italic">' + icons.italic + '</button>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'underline\')" title="Underline">' + icons.underline + '</button>';
    html += '<div class="toolbar-divider"></div>';
    html += '<select class="toolbar-select" onchange="insertHeading(this.value); this.value=\'\'"><option value="">Heading</option><option value="1">H1</option><option value="2">H2</option><option value="3">H3</option></select>';
    html += '<div class="toolbar-divider"></div>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'insertUnorderedList\')" title="Bullet List">' + icons.list + '</button>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'insertOrderedList\')" title="Numbered List">' + icons.orderedList + '</button>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'formatBlock\', \'<blockquote>\')" title="Quote">' + icons.quote + '</button>';
    html += '<div class="toolbar-divider"></div>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'justifyLeft\')">' + icons.alignLeft + '</button>';
    html += '<button class="toolbar-btn" onclick="execCommand(\'justifyCenter\')">' + icons.alignCenter + '</button>';
    html += '<div class="toolbar-divider"></div>';
    html += '<button class="toolbar-btn" onclick="insertLink()" title="Link">' + icons.link + '</button>';
    html += '<button class="toolbar-btn" onclick="insertInlineImage()" title="Insert Image" style="background: var(--admin-accent-soft); color: var(--admin-accent);">' + icons.image + ' Image</button>';
    html += '<button class="toolbar-btn" onclick="insertImageFromUrl()" title="Image URL">URL</button>';
    html += '</div>';
    html += '<div id="wysiwygEditor" class="wysiwyg-editor" contenteditable="true" oninput="updateEditorContent()">' + (state.formData.content || '') + '</div></div>';
    
    // Editor footer
    html += '<div class="editor-footer"><div class="word-count">' + wordCount + ' words · ~' + Math.max(1, Math.ceil(wordCount / 200)) + ' min read</div></div>';
    
    html += '</div>'; // End editor-main
    
    // Sidebar
    html += '<div class="editor-sidebar">';
    
    // Cover Image
    html += '<div class="editor-card"><div class="editor-card-title">Cover Image</div>';
    if (state.formData.image) {
        html += '<div class="image-preview"><img src="' + state.formData.image + '" alt="Cover"><div class="image-actions"><button class="btn-secondary btn-sm btn-danger" onclick="removeCoverImage()">' + icons.trash + ' Remove</button></div></div>';
    } else {
        html += '<label class="image-upload-area"><input type="file" accept="image/*" onchange="handleCoverImageUpload(event)"><div class="upload-icon">' + icons.upload + '</div><div class="upload-text"><span>Upload cover</span></div></label>';
    }
    html += '<div style="margin-top: 1rem;"><input type="text" id="coverImageUrlInput" class="form-input" placeholder="Or paste URL..." style="font-size: 0.9rem;" onblur="handleCoverImageUrl()"></div></div>';
    
    // Details
    html += '<div class="editor-card"><div class="editor-card-title">Details</div>';
    html += '<div class="form-row"><label class="form-label">Author</label><input type="text" class="form-input" value="' + (state.formData.author || '') + '" placeholder="Author name" oninput="updateFormData(\'author\', this.value)"></div>';
    html += '<div class="form-row"><label class="form-label">Category</label><select class="form-select" onchange="updateFormData(\'category\', this.value)">';
    categories.forEach(function(cat) {
        html += '<option value="' + cat + '"' + (state.formData.category === cat ? ' selected' : '') + '>' + cat + '</option>';
    });
    html += '</select></div>';
    html += '<div class="form-row"><label class="checkbox-row"><input type="checkbox"' + (state.formData.featured ? ' checked' : '') + ' onchange="updateFormData(\'featured\', this.checked)"><span class="checkbox-label">Featured article</span></label></div>';
    html += '<div class="form-row"><label class="form-label">Schedule Publish Date</label><input type="datetime-local" class="form-input" value="' + (state.formData.scheduledDate || '') + '" oninput="updateFormData(\'scheduledDate\', this.value)"></div></div>';
    
    // Series / Collection
    html += '<div class="editor-card"><div class="editor-card-title">Series / Collection</div>';
    html += '<div class="form-row"><label class="form-label">Series Name</label><input type="text" class="form-input" value="' + (state.formData.seriesName || '') + '" placeholder="e.g. Nairobi Chronicles" oninput="updateFormData(\'seriesName\', this.value)"></div>';
    html += '<div class="form-row"><label class="form-label">Part Number</label><input type="number" class="form-input" value="' + (state.formData.seriesPart || '') + '" placeholder="e.g. 1" min="1" oninput="updateFormData(\'seriesPart\', this.value)"></div>';
    html += '<p style="font-size: 0.8rem; color: var(--admin-text-muted); margin-top: 0.25rem;">Leave empty if not part of a series.</p></div>';
    
    // Tags
    html += '<div class="editor-card"><div class="editor-card-title">Tags</div><div class="tags-container">';
    if (state.formData.tags && state.formData.tags.length) {
        state.formData.tags.forEach(function(tag) {
            html += '<span class="admin-tag">' + tag + '<button onclick="removeTag(\'' + tag + '\')">' + icons.x + '</button></span>';
        });
    }
    html += '</div><div class="tag-input-row"><input type="text" id="tagInput" class="tag-input" placeholder="Add tag..." onkeypress="if(event.key===\'Enter\'){event.preventDefault();addTag();}"><button class="btn-secondary btn-sm" onclick="addTag()">Add</button></div></div>';
    
    // Actions
    html += '<div class="editor-actions"><button class="btn-secondary" onclick="updateEditorContent(); saveArticle(\'draft\')">Save as Draft</button>';
    if (state.formData.scheduledDate) {
        html += '<button class="btn-primary" onclick="updateEditorContent(); saveArticle(\'scheduled\')" style="background: var(--admin-warning);">📅 Schedule</button>';
    }
    html += '<button class="btn-primary" onclick="updateEditorContent(); saveArticle(\'published\')">Publish Now</button></div>';
    
    html += '</div>'; // End editor-sidebar
    html += '</div>'; // End editor-container
    
    // Preview modal
    if (state.showPreview) {
        html += renderPreviewModal();
    }
    
    return html;
}

// =============================================
// SUBMIT YOUR STORY PAGE (Public)
// =============================================

function submitStory() {
    const name = document.getElementById('submitName')?.value?.trim();
    const email = document.getElementById('submitEmail')?.value?.trim();
    const title = document.getElementById('submitTitle')?.value?.trim();
    const category = document.getElementById('submitCategory')?.value;
    const content = document.getElementById('submitContent')?.value?.trim();
    
    if (!name || !email || !title || !content) {
        showToast('Please fill in all required fields.');
        return;
    }
    
    try {
        db.ref('submissions').push({
            name: name,
            email: email,
            title: title,
            category: category,
            content: content,
            date: new Date().toISOString(),
            status: 'pending'
        });
        showToast('Your story has been submitted! We\'ll review it shortly.');
        document.getElementById('submitName').value = '';
        document.getElementById('submitEmail').value = '';
        document.getElementById('submitTitle').value = '';
        document.getElementById('submitContent').value = '';
    } catch(e) {
        showToast('Failed to submit. Please try again or email us directly.');
    }
}

function renderSubmitPage() {
    const categories = getCategories().filter(function(c) { return c !== 'All'; });
    
    let html = '<section class="submit-page"><div class="submit-container">';
    html += '<div class="submit-header"><div class="submit-badge">✍️ OPEN CALL</div><h1 class="submit-title">Submit Your Story</h1><p class="submit-subtitle">We\'re looking for untold stories, fresh perspectives, and voices from East Africa and beyond. Fiction, essays, culture pieces — if it moves you, it\'ll move us too.</p></div>';
    
    html += '<div class="submit-form">';
    html += '<div class="submit-row"><div class="submit-field"><label>Your Name *</label><input type="text" id="submitName" placeholder="e.g. Wanjiku Muthoni"></div><div class="submit-field"><label>Your Email *</label><input type="email" id="submitEmail" placeholder="you@email.com"></div></div>';
    html += '<div class="submit-field"><label>Story Title *</label><input type="text" id="submitTitle" placeholder="e.g. The Last Train to Mombasa"></div>';
    html += '<div class="submit-field"><label>Category</label><select id="submitCategory">';
    categories.forEach(function(cat) {
        html += '<option value="' + cat + '">' + cat + '</option>';
    });
    html += '</select></div>';
    html += '<div class="submit-field"><label>Your Story *</label><textarea id="submitContent" rows="14" placeholder="Paste or write your story here... We accept fiction, essays, culture pieces, and more. No minimum or maximum length — just make it count."></textarea></div>';
    html += '<button class="submit-btn" onclick="submitStory()">Submit for Review →</button>';
    html += '<p class="submit-note">We read every submission. If selected, your piece will be featured on Ink & Paper Stories and you could be our Writer of the Week.</p>';
    html += '</div></div></section>';
    
    return html;
}

// =============================================
// CERTIFICATE GENERATOR (Admin)
// =============================================

function generateCertificatePreview() {
    const name = document.getElementById('certName')?.value || 'Writer Name';
    const article = document.getElementById('certArticle')?.value || 'Article Title';
    const week = document.getElementById('certWeek')?.value || 'Week of ___';
    const msg = document.getElementById('certMessage')?.value || '';
    
    const preview = document.getElementById('certPreviewContent');
    if (preview) {
        preview.innerHTML = '<div class="cert-corner tl"></div><div class="cert-corner tr"></div><div class="cert-corner bl"></div><div class="cert-corner br"></div>' +
            '<img src="/logo.png" alt="Logo" class="cert-logo" onerror="this.style.display=\'none\'">' +
            '<div class="cert-label">WRITER OF THE WEEK</div>' +
            '<div class="cert-main-title">Certificate of Recognition</div>' +
            '<div class="cert-divider"></div>' +
            '<div class="cert-presented">This certificate is proudly presented to</div>' +
            '<div class="cert-writer-name">' + sanitizeHTML(name) + '</div>' +
            '<div class="cert-article-label">For the outstanding article</div>' +
            '<div class="cert-article-title">"' + sanitizeHTML(article) + '"</div>' +
            (msg ? '<div class="cert-message">' + sanitizeHTML(msg) + '</div>' : '') +
            '<div class="cert-week">' + sanitizeHTML(week) + '</div>' +
            '<div class="cert-footer-text">inkandpaper.work · Untold stories from Kenya and beyond</div>';
    }
}

function downloadCertificatePDF() {
    const name = document.getElementById('certName')?.value?.trim();
    const article = document.getElementById('certArticle')?.value?.trim();
    const week = document.getElementById('certWeek')?.value?.trim();
    const msg = document.getElementById('certMessage')?.value?.trim();
    
    if (!name) { showToast('Please enter the writer\'s name.'); return; }
    if (!article) { showToast('Please enter the article title.'); return; }
    
    // Load jsPDF dynamically if not loaded
    if (!window.jspdf) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = function() { _buildCertPDF(name, article, week, msg); };
        document.head.appendChild(script);
    } else {
        _buildCertPDF(name, article, week, msg);
    }
}

function _buildCertPDF(name, article, week, msg) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210;

    // Background
    doc.setFillColor(250, 249, 247);
    doc.rect(0, 0, W, H, 'F');

    // Borders
    doc.setDrawColor(232, 228, 221);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, W - 20, H - 20);
    doc.setLineWidth(0.3);
    doc.rect(13, 13, W - 26, H - 26);

    // Accent corners
    doc.setDrawColor(196, 92, 62);
    doc.setLineWidth(1);
    var c = 15;
    doc.line(10, 10, 10 + c, 10); doc.line(10, 10, 10, 10 + c);
    doc.line(W-10, 10, W-10-c, 10); doc.line(W-10, 10, W-10, 10+c);
    doc.line(10, H-10, 10+c, H-10); doc.line(10, H-10, 10, H-10-c);
    doc.line(W-10, H-10, W-10-c, H-10); doc.line(W-10, H-10, W-10, H-10-c);

    var y = 36;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(196, 92, 62);
    doc.text('WRITER OF THE WEEK', W/2, y, {align:'center'}); y += 12;

    doc.setFont('times', 'bold'); doc.setFontSize(28); doc.setTextColor(26, 26, 26);
    doc.text('Certificate of Recognition', W/2, y, {align:'center'}); y += 8;

    doc.setDrawColor(196, 92, 62); doc.setLineWidth(0.8);
    doc.line(W/2-25, y, W/2+25, y); y += 10;

    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(107, 101, 96);
    doc.text('This certificate is proudly presented to', W/2, y, {align:'center'}); y += 12;

    doc.setFont('times', 'bolditalic'); doc.setFontSize(30); doc.setTextColor(196, 92, 62);
    doc.text(name, W/2, y, {align:'center'}); y += 12;

    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(107, 101, 96);
    doc.text('For the outstanding article', W/2, y, {align:'center'}); y += 8;

    doc.setFont('times', 'bolditalic'); doc.setFontSize(16); doc.setTextColor(26, 26, 26);
    var aw = doc.splitTextToSize('"' + article + '"', 180);
    doc.text(aw, W/2, y, {align:'center'}); y += aw.length * 7 + 4;

    if (msg) {
        doc.setFont('times', 'italic'); doc.setFontSize(10); doc.setTextColor(107, 101, 96);
        var mw = doc.splitTextToSize(msg, 180);
        doc.text(mw, W/2, y, {align:'center'}); y += mw.length * 5 + 6;
    }
    if (week) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(107, 101, 96);
        doc.text(week, W/2, y, {align:'center'});
    }

    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(154, 148, 141);
    doc.text('inkandpaper.work  \u2022  Untold stories from Kenya and beyond', W/2, H-14, {align:'center'});

    doc.save('writer-of-the-week-' + name.toLowerCase().replace(/\s+/g, '-') + '.pdf');
    showToast('Certificate downloaded!');
}

function renderCertificate() {
    let html = '<div class="page-header"><h1 class="page-title"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg> Writer of the Week Certificate</h1></div>';
    
    html += '<div class="cert-generator"><div class="cert-form-panel"><div class="editor-card"><div class="editor-card-title">Certificate Details</div>';
    html += '<div class="form-row"><label class="form-label">Writer\'s Name</label><input type="text" class="form-input" id="certName" placeholder="e.g. Wanjiku Muthoni" oninput="generateCertificatePreview()"></div>';
    html += '<div class="form-row"><label class="form-label">Winning Article</label><input type="text" class="form-input" id="certArticle" placeholder="e.g. The Last Train to Mombasa" oninput="generateCertificatePreview()"></div>';
    html += '<div class="form-row"><label class="form-label">Week / Date</label><input type="text" class="form-input" id="certWeek" placeholder="e.g. Week of Feb 24, 2026" oninput="generateCertificatePreview()"></div>';
    html += '<div class="form-row"><label class="form-label">Personal Message (optional)</label><textarea class="form-input" id="certMessage" rows="3" placeholder="e.g. Your storytelling transported us to another world..." oninput="generateCertificatePreview()"></textarea></div>';
    html += '<button class="btn-primary" onclick="downloadCertificatePDF()" style="width:100%; margin-top: 1rem;">📄 Download PDF Certificate</button>';
    html += '</div></div>';
    
    html += '<div class="cert-preview-panel"><div class="editor-card"><div class="editor-card-title">Preview</div><div class="cert-preview-frame"><div class="cert-preview-inner" id="certPreviewContent">';
    html += '<div class="cert-corner tl"></div><div class="cert-corner tr"></div><div class="cert-corner bl"></div><div class="cert-corner br"></div>';
    html += '<img src="/logo.png" alt="Logo" class="cert-logo" onerror="this.style.display=\'none\'">';
    html += '<div class="cert-label">WRITER OF THE WEEK</div>';
    html += '<div class="cert-main-title">Certificate of Recognition</div>';
    html += '<div class="cert-divider"></div>';
    html += '<div class="cert-presented">This certificate is proudly presented to</div>';
    html += '<div class="cert-writer-name">Writer Name</div>';
    html += '<div class="cert-article-label">For the outstanding article</div>';
    html += '<div class="cert-article-title">"Article Title"</div>';
    html += '<div class="cert-week">Week of ___</div>';
    html += '<div class="cert-footer-text">inkandpaper.work · Untold stories from Kenya and beyond</div>';
    html += '</div></div></div></div></div>';
    
    return html;
}

// =============================================
// AI ASSISTANT (Admin - Embedded Claude)
// =============================================

function renderAIAssistant() {
    let html = '<div class="page-header"><h1 class="page-title"><img src="https://claude.ai/favicon.ico" width="24" height="24" style="border-radius:4px;vertical-align:middle;" onerror="this.style.display=\'none\'"> AI Assistant</h1><p style="color: var(--admin-text-muted); font-size: 0.9rem; margin-left: auto;">Generate articles, brainstorm ideas, rewrite drafts</p></div>';
    
    html += '<div class="ai-container"><iframe src="https://claude.ai/new" class="ai-iframe" allow="clipboard-write"></iframe></div>';
    
    return html;
}

// =============================================
// SUBMISSIONS INBOX (Admin)
// =============================================

function renderSubmissions() {
    let html = '<div class="page-header"><h1 class="page-title"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Submissions Inbox</h1><span style="color: var(--admin-text-muted); margin-left: auto;">' + submissions.length + ' total</span></div>';
    
    if (submissions.length === 0) {
        html += '<div class="empty-admin-state"><p style="color: var(--admin-text-muted); text-align: center; padding: 3rem;">No submissions yet. Once writers submit stories via the Submit page, they\'ll appear here.</p></div>';
        return html;
    }
    
    html += '<div class="submissions-list">';
    submissions.forEach(function(sub) {
        const date = new Date(sub.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const preview = (sub.content || '').substring(0, 200).replace(/</g, '&lt;');
        
        html += '<div class="submission-card">';
        html += '<div class="submission-header"><div class="submission-meta"><strong class="submission-title">' + sanitizeHTML(sub.title || 'Untitled') + '</strong><span class="submission-author">by ' + sanitizeHTML(sub.name || 'Unknown') + ' · ' + sanitizeHTML(sub.email || '') + '</span><span class="submission-date">' + date + '</span>' + (sub.category ? '<span class="status-badge status-published" style="font-size: 0.7rem;">' + sub.category + '</span>' : '') + '</div><div class="submission-actions"><button class="btn-primary btn-sm" onclick="approveSubmission(\'' + sub.id + '\')" title="Load into editor">✓ Approve</button><button class="icon-btn danger" onclick="deleteSubmission(\'' + sub.id + '\')" title="Delete">' + icons.trash + '</button></div></div>';
        html += '<div class="submission-preview">' + preview + (sub.content && sub.content.length > 200 ? '...' : '') + '</div>';
        html += '</div>';
    });
    html += '</div>';
    
    return html;
}

// =============================================
// SUBSCRIBERS LIST (Admin)
// =============================================

function renderSubscribers() {
    let html = '<div class="page-header"><h1 class="page-title"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> Subscribers</h1><div class="page-header-actions"><span style="color: var(--admin-text-muted); margin-right: 1rem;">' + subscribers.length + ' total</span><button class="btn-primary" onclick="exportSubscribersCSV()"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Export CSV</button></div></div>';
    
    if (subscribers.length === 0) {
        html += '<div class="empty-admin-state"><p style="color: var(--admin-text-muted); text-align: center; padding: 3rem;">No subscribers yet. Once people sign up via the newsletter form, they\'ll appear here.</p></div>';
        return html;
    }
    
    html += '<div class="articles-table"><div class="table-wrapper"><table><thead><tr><th>Email</th><th>Date Subscribed</th><th>Actions</th></tr></thead><tbody>';
    subscribers.forEach(function(sub) {
        const date = new Date(sub.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        html += '<tr><td>' + sanitizeHTML(sub.email || '') + '</td><td style="color: var(--admin-text-muted);">' + date + '</td><td><button class="icon-btn danger" onclick="deleteSubscriber(\'' + sub.id + '\')" title="Remove">' + icons.trash + '</button></td></tr>';
    });
    html += '</tbody></table></div></div>';
    
    return html;
}

function renderPreviewModal() {
    return '<div class="preview-overlay"><div class="preview-header"><span style="color: var(--admin-text-muted)">Preview Mode</span><button class="btn-secondary" onclick="togglePreview()">' + icons.x + ' Close</button></div><div class="preview-content"><h1 class="preview-title">' + (state.formData.title || 'Untitled') + '</h1><div class="preview-meta">By ' + (state.formData.author || 'Unknown') + ' · ' + state.formData.category + '</div>' + (state.formData.image ? '<img src="' + state.formData.image + '" class="preview-image">' : '') + '<div class="preview-body">' + state.formData.content + '</div></div></div>';
}

// =============================================
// MAIN RENDER
// =============================================

function render() {
    const app = document.getElementById('app');
    
    if (state.loading) {
        // Static article page: keep the pre-rendered article until data arrives.
        if (app.hasAttribute('data-prerendered')) return;
        app.innerHTML = '<div class="skeleton-page">' +
            '<div class="skeleton-header"><div class="skeleton-logo skeleton-pulse"></div><div class="skeleton-nav"><div class="skeleton-nav-item skeleton-pulse"></div><div class="skeleton-nav-item skeleton-pulse"></div><div class="skeleton-nav-item skeleton-pulse"></div></div></div>' +
            '<div class="skeleton-hero"><div class="skeleton-hero-title skeleton-pulse"></div><div class="skeleton-hero-subtitle skeleton-pulse"></div></div>' +
            '<div class="skeleton-section-title skeleton-pulse"></div>' +
            '<div class="skeleton-grid">' +
            '<div class="skeleton-card"><div class="skeleton-card-image skeleton-pulse"></div><div class="skeleton-card-meta skeleton-pulse"></div><div class="skeleton-card-title skeleton-pulse"></div><div class="skeleton-card-text skeleton-pulse"></div></div>' +
            '<div class="skeleton-card"><div class="skeleton-card-image skeleton-pulse"></div><div class="skeleton-card-meta skeleton-pulse"></div><div class="skeleton-card-title skeleton-pulse"></div><div class="skeleton-card-text skeleton-pulse"></div></div>' +
            '<div class="skeleton-card"><div class="skeleton-card-image skeleton-pulse"></div><div class="skeleton-card-meta skeleton-pulse"></div><div class="skeleton-card-title skeleton-pulse"></div><div class="skeleton-card-text skeleton-pulse"></div></div>' +
            '</div></div>';
        return;
    }
    
    if (state.isAdmin) {
        if (state.currentView === 'accessDenied') {
            app.className = 'admin-site admin-' + state.adminTheme;
            app.innerHTML = renderAccessDenied();
        } else if (!state.adminUser) {
            // Don't wipe what the admin is typing on background data updates.
            if (state.authReady && document.getElementById('adminLoginForm')) return;
            app.className = 'admin-site admin-' + state.adminTheme;
            app.innerHTML = renderAdminLogin();
        } else {
            app.className = 'admin-site admin-' + state.adminTheme;
            let content = '';
            switch (state.currentView) {
                case 'analytics': content = renderAnalytics(); break;
                case 'articles': content = renderArticlesList(); break;
                case 'editor': content = renderEditor(); break;
                case 'certificate': content = renderCertificate(); break;
                case 'ai': content = renderAIAssistant(); break;
                case 'submissions': content = renderSubmissions(); break;
                case 'subscribers': content = renderSubscribers(); break;
                default: content = renderDashboard();
            }
            app.innerHTML = '<div class="admin-app-container">' + renderAdminSidebar() + '<main class="admin-main-content">' + content + '</main></div>';
        }
    } else {
        app.className = 'public-site public-' + state.publicTheme;
        app.removeAttribute('data-prerendered');
        let content = '';
        switch (state.currentView) {
            case 'articles': content = renderArticlesPage(); break;
            case 'detail': content = renderArticleDetail(); break;
            case 'submit': content = renderSubmitPage(); break;
            default: content = renderHomePage();
        }
        app.innerHTML = renderPublicHeader() + '<main>' + content + '</main>' + renderPublicFooter();
    }
}

// =============================================
// INITIALIZE APP
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    // Check if Firebase config is set
    if (!firebaseConfig || firebaseConfig.apiKey === 'PASTE_YOUR_API_KEY_HERE') {
        state.loading = false;
        state.error = 'Firebase not configured. Please edit config.js with your Firebase credentials.';
        render();
        return;
    }
    
    // Initialize Firebase
    var initialized = initFirebase();
    if (!initialized) {
        state.loading = false;
        state.error = 'Failed to initialize Firebase. Check your configuration.';
        render();
        return;
    }
    
    // Category chosen on a static article page before coming back to the app
    try {
        const pendingCategory = sessionStorage.getItem('pendingCategory');
        if (pendingCategory) {
            state.selectedCategory = pendingCategory;
            sessionStorage.removeItem('pendingCategory');
        }
    } catch (e) { /* storage unavailable */ }
    
    // Load data (submissions & subscribers load after the admin signs in)
    loadArticles(false);
    loadAnalytics();
    initAuth();
    
    // Setup routing
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
});
