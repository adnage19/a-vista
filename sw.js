const CACHE_NAME = 'avista-v23-poprawki-ui-1-salamander-audio';
const AUDIO_CACHE = 'avista-audio-salamander-19-v1';
const AUDIO_DIR = new URL('audio/salamander/', self.registration.scope);
const AUDIO_URLS = new Set([
  'A1','C2','Ds2','Fs2','A2','C3','Ds3','Fs3','A3','C4',
  'Ds4','Fs4','A4','C5','Ds5','Fs5','A5','C6','Ds6'
].map(name => new URL(name + '.mp3', AUDIO_DIR).href));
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
      .then(cache => cache.addAll(PRECACHE.map(url =>
        new Request(new URL(url, self.registration.scope), { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('avista-') && key !== CACHE_NAME && key !== AUDIO_CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirstIndex(request) {
  const own = [new URL(self.registration.scope).pathname, new URL(INDEX_URL).pathname].includes(new URL(request.url).pathname);
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (own && response.status === 200) {
      await cache.put(request, response.clone());
      await cache.put(INDEX_URL, response.clone());
    }
    return response;
  } catch (error) {
    return (!own && await cache.match(request)) || (await cache.match(INDEX_URL)) || (await cache.match('./index.html')) || Response.error();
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
  // Only the explicit download in the page writes samples. Never treat
  // navigation inside this directory (even a 404) as an app document.
  if (url.pathname.startsWith(AUDIO_DIR.pathname)) {
    if (!request.headers.has('Range') && AUDIO_URLS.has(url.href)) {
      event.respondWith(caches.match(request, { cacheName: AUDIO_CACHE })
        .catch(() => undefined)
        .then(hit => hit || fetch(request)));
    }
    return;
  }
  if (request.mode === 'navigate' || url.pathname === new URL(INDEX_URL).pathname) {
    event.respondWith(networkFirstIndex(request));
    return;
  }
  if (CACHE_FIRST.has(url.pathname)) event.respondWith(cacheFirst(request));
});
