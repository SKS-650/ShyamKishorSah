/* ============================================================
   SERVICE WORKER — sw.js
   Portfolio | Shyam Kishor Sah
   Strategy: Cache-First for static assets,
             Network-First for HTML pages,
             graceful offline fallback.
   ============================================================ */

const CACHE_NAME    = 'shyam-portfolio-v3';
const OFFLINE_PAGE  = '/index.html';

/* ── Pre-cache manifest ──────────────────────────────────────
   List every file the app needs to work offline.
   External CDN URLs (fonts, FontAwesome, AOS, Swiper) are
   handled with a Stale-While-Revalidate runtime strategy so
   they don't block install but are still cached after first
   load.
   ─────────────────────────────────────────────────────────── */
const PRECACHE_ASSETS = [
  /* ── HTML pages ───────────────────────────────────────── */
  '/',
  '/index.html',
  '/projects.html',
  '/certificates.html',
  '/experience.html',
  '/gallery.html',
  '/notes.html',
  '/contact.html',
  '/404.html',

  /* ── PWA manifest ─────────────────────────────────────── */
  '/manifest.json',

  /* ── CSS ──────────────────────────────────────────────── */
  '/assets/css/variables.css',
  '/assets/css/style.css',
  '/assets/css/components.css',
  '/assets/css/animations.css',
  '/assets/css/responsive.css',
  '/assets/css/ultra-animations.css',
  '/assets/css/mobile-splash.css',

  /* ── JS ───────────────────────────────────────────────── */
  '/assets/js/main.js',
  '/assets/js/animations.js',
  '/assets/js/cursor.js',
  '/assets/js/loader.js',
  '/assets/js/particles.js',
  '/assets/js/theme.js',
  '/assets/js/three-bg.js',
  '/assets/js/pwa.js',
  '/assets/js/ultra-animations.js',

  /* ── Icons ────────────────────────────────────────────── */
  '/assets/images/icons/icon-192.png',
  '/assets/images/icons/icon-512.png',
  '/assets/images/icons/icon-192-maskable.png',
  '/assets/images/icons/icon-512-maskable.png',
  '/assets/images/icons/favicon.svg',
  '/assets/images/icons/favicon-img.jpg',
  '/assets/images/icons/favicon-img.webp',
  '/assets/images/icons/apple-touch-icon.svg',

  /* ── Profile images (pages reference the .webp builds) ── */
  '/assets/images/profile/profile.webp',
  '/assets/images/profile/profile2.webp',
  '/assets/images/profile/profile3.webp',
  '/assets/images/profile/profile4.webp',
  '/assets/images/profile/profile5.webp',
  '/assets/images/profile/profile6.webp',
  '/assets/images/profile/og-image.svg',
  '/assets/images/profile/profile.svg',

  /* ── Project SVGs ─────────────────────────────────────── */
  '/assets/images/projects/ai-healthcare.svg',
  '/assets/images/projects/face-disease.svg',
  '/assets/images/projects/gate-calculator.svg',
  '/assets/images/projects/shopnepal.svg',
  '/assets/images/projects/smart-home.svg',
  '/assets/images/projects/student-mgmt.svg',
  '/assets/images/projects/suspension-simulator.svg',

  /* ── Resume ───────────────────────────────────────────── */
  '/assets/resume/resume.pdf',
  '/assets/resume/resume.png',

  /* ── Background music (referenced by every page footer) ─ */
  '/assets/BackgroundMusic/bg_music.mp3',
];

/* ── CDN / external origins cached at runtime ───────────── */
const CDN_ORIGINS = [
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com',
  'https://cdnjs.cloudflare.com',
  'https://unpkg.com',
];

/* ── External links — never cache, pass through ─────────── */
const PASSTHROUGH_ORIGINS = [
  'https://github.com',
  'https://www.linkedin.com',
  'https://www.youtube.com',
  'https://www.instagram.com',
  'https://www.facebook.com',
  'https://drive.google.com',
  'https://docs.google.com',
  'https://forms.google.com',
];

/* ═══════════════════════════════════════════════════════════
   INSTALL — pre-cache core assets
   ═══════════════════════════════════════════════════════════ */
self.addEventListener('install', (event) => {
  console.log('[SW] Installing cache:', CACHE_NAME);

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Add assets one-by-one so a single 404 doesn't abort the whole install
      return Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('[SW] Pre-cache skipped:', url, err.message);
          })
        )
      );
    }).then(() => {
      console.log('[SW] Pre-cache complete.');
      return self.skipWaiting(); // activate immediately
    })
  );
});

/* ═══════════════════════════════════════════════════════════
   ACTIVATE — clean up stale caches
   ═══════════════════════════════════════════════════════════ */
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating:', CACHE_NAME);

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim()) // take control of all pages immediately
  );
});

/* ═══════════════════════════════════════════════════════════
   FETCH — routing strategies
   ═══════════════════════════════════════════════════════════ */
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  /* ── 1. Skip non-GET requests ───────────────────────────── */
  if (request.method !== 'GET') return;

  /* ── 2. Skip external social / GitHub / Drive links ──────
         These should always go to the network; failing silently
         is acceptable offline (the user can't follow links anyway). */
  const isExternalSocial =
    url.hostname !== self.location.hostname &&
    !CDN_ORIGINS.some((origin) => request.url.startsWith(origin));

  if (isExternalSocial) {
    event.respondWith(
      fetch(request).catch(() => {
        // Return a minimal offline response for external navigations
        return new Response('', {
          status: 503,
          statusText: 'Offline — external resource unavailable',
        });
      })
    );
    return;
  }

  /* ── 3. CDN assets (fonts, FontAwesome, AOS, Swiper) ──────
         Stale-While-Revalidate: serve from cache instantly,
         update in background. */
  if (CDN_ORIGINS.some((origin) => request.url.startsWith(origin))) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  /* ── 4. HTML navigation requests ──────────────────────────
         Network-First: try fresh HTML, fall back to cache,
         then fall back to index.html as the offline shell. */
  if (request.mode === 'navigate' || request.headers.get('Accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithOfflineFallback(request));
    return;
  }

  /* ── 5. All other same-origin assets (CSS, JS, images) ────
         Cache-First: serve from cache; fetch & cache on miss. */
  event.respondWith(cacheFirst(request));
});

/* ═══════════════════════════════════════════════════════════
   STRATEGY HELPERS
   ═══════════════════════════════════════════════════════════ */

/**
 * Cache-First — ideal for versioned static assets.
 * Serves the cached copy instantly; falls back to network on miss.
 */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // For images, return a transparent placeholder rather than an error
    if (request.destination === 'image') {
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
      );
    }
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

/**
 * Network-First — for HTML pages so users always get fresh content when online.
 * Falls back to cached version, then to the offline shell (/index.html).
 */
async function networkFirstWithOfflineFallback(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;

    // Ultimate fallback: serve the offline shell
    const offlineFallback = await caches.match(OFFLINE_PAGE);
    return offlineFallback || new Response(
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Offline — Shyam Portfolio</title>
  <style>
    body { font-family: 'Inter', sans-serif; background: #050816; color: #fff;
           display: flex; flex-direction: column; align-items: center;
           justify-content: center; min-height: 100vh; margin: 0; padding: 2rem; text-align: center; }
    h1   { font-size: 2rem; margin-bottom: 1rem; }
    p    { color: #A1A1AA; max-width: 40ch; line-height: 1.7; }
    a    { color: #3B82F6; }
    .icon { font-size: 4rem; margin-bottom: 1.5rem; }
  </style>
</head>
<body>
  <div class="icon">📡</div>
  <h1>You're offline</h1>
  <p>It looks like you've lost your internet connection.
     Reconnect and <a href="/">reload</a> to continue browsing the portfolio.</p>
</body>
</html>`,
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

/**
 * Stale-While-Revalidate — for CDN assets (fonts, icon libraries).
 * Returns the cached version immediately; refreshes the cache in the background.
 */
async function staleWhileRevalidate(request) {
  const cache  = await caches.open(CACHE_NAME);
  const cached = await caches.match(request);

  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => null);

  return cached || await fetchPromise || new Response('', { status: 503 });
}
