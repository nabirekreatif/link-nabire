/* Link Nabire — service worker: utamakan jaringan, cadangan cache saat sinyal hilang. Naikkan VERSI tiap rilis. */
const VERSI = 'ln-1.10.0';
const SHELL = ['./', 'index.html', 'admin.html', 'css/app.css', 'js/config.js', 'js/ikon.js', 'js/core.js', 'js/app.js', 'js/admin.js', 'js/qr.js', 'assets/logo.png', 'assets/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(SHELL)).catch(() => { })); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // API Google & gambar luar tidak disentuh
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const salin = r.clone(); caches.open(VERSI).then(c => c.put(e.request, salin)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
