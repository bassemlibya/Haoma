// Service worker — HAOMA EDU (Phase 3: versioned, update-aware, offline-capable).
const CACHE_VERSION = 'haoma-edu-v4';
const PREV_CACHE_VERSION = 'haoma-edu-v3';
const RUNTIME_CACHE = 'haoma-edu-runtime-v4';
const KNOWN_CACHES = [CACHE_VERSION, PREV_CACHE_VERSION, RUNTIME_CACHE];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_VERSION).then((c) => c.addAll(['/index.html', '/manifest.json']).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !KNOWN_CACHES.includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of clients) {
      try { c.postMessage({ type: 'SW_UPDATED', version: CACHE_VERSION, previous: PREV_CACHE_VERSION }); } catch (err) {}
    }
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  // API: network-first, no caching of sensitive responses.
  if (url.pathname.startsWith('/api/')) {
    e.respondWith(
      fetch(req).catch(() => new Response(JSON.stringify({ ok: false, offline: true, error: 'offline' }), {
        status: 503, headers: { 'Content-Type': 'application/json' }
      }))
    );
    return;
  }
  // Static assets: cache-first, then network, then offline fallback.
  e.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type !== 'opaque') {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      return new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    }
  })());
});

self.addEventListener('message', (e) => {
  if (!e.data) return;
  if (e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data.type === 'GET_VERSION') {
    if (e.ports && e.ports[0]) e.ports[0].postMessage({ version: CACHE_VERSION, previous: PREV_CACHE_VERSION });
  }
  // Rollback: keep previous cache; drop runtime cache to force re-fetch.
  if (e.data.type === 'ROLLBACK') {
    e.waitUntil((async () => {
      await caches.delete(RUNTIME_CACHE);
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of clients) try { c.postMessage({ type: 'SW_ROLLED_BACK', version: PREV_CACHE_VERSION }); } catch (err) {}
    })());
  }
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
      for (const c of all) {
        if ('focus' in c) return c.focus().then(() => c).catch(() => null).then((r) => r || (self.clients.openWindow ? self.clients.openWindow(url) : null));
      }
      return self.clients.openWindow ? self.clients.openWindow(url) : null;
    })
  );
});