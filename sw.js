const CACHE_NAME = 'avista-v21-0-labirynt-s1a';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png'
];
const INDEX_URL = new URL('./index.html', self.location.href).href;
const CACHE_FIRST = new Set([
  new URL('./manifest.webmanifest', self.location.href).pathname,
  new URL('./icons/icon-192.png', self.location.href).pathname,
  new URL('./icons/icon-512.png', self.location.href).pathname,
  new URL('./icons/icon-512-maskable.png', self.location.href).pathname,
  new URL('./icons/apple-touch-icon.png', self.location.href).pathname
]);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('avista-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirstIndex(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.status === 200) {
      await cache.put(request, response.clone());
      await cache.put(INDEX_URL, response.clone());
    }
    return response;
  } catch (error) {
    return (await cache.match(INDEX_URL)) || (await cache.match('./index.html')) || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.status === 200) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    return Response.error();
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' || url.pathname === new URL(INDEX_URL).pathname) {
    event.respondWith(networkFirstIndex(request));
    return;
  }
  if (CACHE_FIRST.has(url.pathname)) event.respondWith(cacheFirst(request));
});
