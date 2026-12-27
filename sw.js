/* Keeps a copy of the page on the phone. The newest version always comes first; the copy is used when the connection is slow or gone. */
const V = 'mtc-b9ac8461f9', CORE = ['./', 'fonts/grotesk.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mtc-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const save = (key, r) => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(key, c)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), home = new URL('./', self.location); if (e.request.method !== 'GET' || u.origin !== home.origin || !u.pathname.startsWith(home.pathname)) return;
  if (u.pathname === home.pathname) return e.respondWith((async () => {
    const copy = await caches.match('./'), net = fetch(u.href, { cache: 'no-cache' }).then(r => save('./', r)); if (!copy) return net;
    return Promise.race([net.catch(() => copy), new Promise(k => setTimeout(() => k(copy), 3000))]);
  })());
  if (u.pathname.includes('/fonts/')) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => save(e.request, x))));
});
