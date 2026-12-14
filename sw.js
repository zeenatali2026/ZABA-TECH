/* ZABA tech service worker.
   - Only same-origin GET requests are handled. Firebase, gstatic and the zaba AI function (/.netlify/) are never touched or cached.
   - Pages (index.html with any ?master= / ?menu= query): network first, so your updates always arrive; the last good copy is the offline fallback.
   - Icons / manifest: cache first, refreshed in the background.
   Orders and all shop data still need the internet: the app opens offline, but Firebase is not available offline.
   To force every phone to refresh the cached shell after a big change, change VERSION below. */
const VERSION = 'zaba-shell-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
const SCOPE_PATH = new URL('./', self.registration.scope).pathname;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('zaba-shell-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;           // Firebase / gstatic / anything external
  if (u.pathname.startsWith('/.netlify/')) return;          // zaba AI function
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (res.ok && (u.pathname === SCOPE_PATH || u.pathname.endsWith('/index.html'))) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(new URL('./index.html', self.registration.scope).href, copy));
      }
      return res;
    }).catch(() => caches.match(new URL('./index.html', self.registration.scope).href).then(m => m || caches.match(SCOPE_PATH))
      .then(m => m || new Response('You are offline and the app has not been opened online yet.', { status: 503, headers: { 'content-type': 'text/plain' } }))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
