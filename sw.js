const CACHE = 'skv-1';
const LIBS = ['cdn.jsdelivr.net', 'unpkg.com', 'storage.googleapis.com'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const lib = LIBS.includes(u.hostname), own = u.origin === location.origin;
  if (!lib && !own) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (lib){ const hit = await c.match(r); if (hit) return hit; }
    try {
      const res = await fetch(r);
      if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await c.match(r); if (hit) return hit; throw err;
    }
  })());
});
