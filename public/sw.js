const CACHE_NAME = 'jacyson-pwa-v2';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
];

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Jacyson Logistics — Offline</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #0B0B0D; color: #FFFFFF; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .card { max-width: 420px; border: 1px solid #D4AF37; border-radius: 16px; padding: 32px; background: #141418; }
      h1 { color: #D4AF37; margin: 0 0 12px; font-size: 24px; }
      p { color: #D6D3CD; line-height: 1.6; margin: 0 0 20px; font-size: 14px; }
      a { display: inline-block; background: #D4AF37; color: #0B0B0D; text-decoration: none; font-weight: 600; padding: 10px 20px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Jacyson Logistics</h1>
      <p>You are currently offline. Please check your internet connection and try again.</p>
      <a href="/">Retry</a>
    </div>
  </body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            fetch(url, { cache: 'reload' }).then((response) => {
              if (response && response.ok) {
                return cache.put(url, response.clone());
              }
              return undefined;
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept or cache the service worker script itself
  if (url.pathname === '/sw.js') return;

  // Network-first for navigation requests with cached homepage / offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches
            .match('/')
            .then((cached) => cached || caches.match('/index.html'))
            .then(
              (cached) =>
                cached ||
                new Response(OFFLINE_HTML, {
                  status: 200,
                  headers: { 'Content-Type': 'text/html; charset=utf-8' },
                })
            )
        )
    );
    return;
  }

  // Cache-first with network fallback for core PWA assets
  if (PRECACHE_URLS.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
