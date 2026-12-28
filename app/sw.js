const V = 'gtr-6',
  F = [
    './',
    'app.css',
    'app.js',
    'ink.js',
    'logo.js',
    'icons.js',
    'map.js',
    'core.js',
    'engine.js',
    'places.js',
    'maplibre-gl.js',
    'maplibre-gl.css',
    'city.json',
    'fonts/it-latin.woff2',
    'fonts/it-latin-ext.woff2',
  ];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.addAll(F))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  ),
);
/* fresh copy first, saved copy when there is no signal */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const c = r.clone();
          caches.open(V).then((k) => k.put(e.request, c));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
