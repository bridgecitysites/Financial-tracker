// MHAP Financials offline support: the app itself loads without a connection.
// Your financial data is never stored here; it comes from your account each time.
const CACHE = 'mhap-v16'; // keep in step with APPV in index.html (src/extra12.js)
const SHELL = ['./', './index.html', './config.js', './fr.js', './themes.css', './mhap-effects.css', './phone.css', './art.js', './icons/cursor-aniki.png', './icons/cursor-rapho.png', './icons/cursor-rapho-sun.png', './icons/cursor-donna.png', './icons/cursor-prio.png', './icons/cursor-prio-r.png', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './assets/brand/katana-pale.svg', './assets/brand/katana-crimson.svg', './assets/brand/katana-black.svg', './assets/brand/katana-lilac.svg', './assets/brand/katana-sheath.svg', './assets/sounds/rapho-drums.mp3',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === location.origin, lib = url.hostname === 'cdn.jsdelivr.net', fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !lib && !fonts) return; // database and Claude calls always go to the network
  if (own) {
    // the app's own files: always ask the server first (a quick check when nothing changed), so a new
    // release shows up on the very next load; the saved copy is only used when you are offline
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
    return;
  }
  // the database library and fonts never change at a given address, so the saved copy is fine
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
