// Visión Nocturna: guarda la app en el teléfono para que abra sin señal.
const C = 'nocturna-v5';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      // Con señal: trae la versión más nueva (máx. 3,5 s) y la guarda.
      const net = await Promise.race([
        fetch(e.request, { cache: 'no-store' }),
        new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 3500))
      ]);
      if (net && net.ok) c.put(e.request, net.clone());
      return net;
    } catch (err) {
      // Sin señal: usa la copia guardada.
      return (await c.match(e.request, { ignoreSearch: true })) || (await c.match('index.html')) || Response.error();
    }
  })());
});
