// Keeps the page on the device: it opens from the saved copy at once, online or offline,
// and fetches any newer version in the background for the next opening.
const C = 'duet-v2';
const fresh = async key => { const r = await fetch(new Request(key, { cache: 'no-cache' })); if (r.ok) await (await caches.open(C)).put(key, r); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fresh(self.registration.scope)); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('duet-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const key = self.registration.scope;
  e.respondWith(caches.match(key).then(hit => { if (!hit) return fetch(e.request); e.waitUntil(fresh(key).catch(() => {})); return hit; }));
});
