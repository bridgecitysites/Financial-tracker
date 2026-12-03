// MHAP Financials offline support: the app itself loads without a connection.
// Your financial data is never stored here; it comes from your account each time.
const CACHE = 'mhap-v15';
const SHELL = ['./', './index.html', './config.js', './fr.js', './themes.css', './mhap-effects.css', './phone.css', './art.js', './icons/cursor-aniki.png', './icons/cursor-rapho.png', './icons/cursor-rapho-sun.png', './icons/cursor-donna.png', './icons/cursor-prio.png', './icons/cursor-prio-r.png', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './assets/brand/katana-pale.svg', './assets/brand/katana-crimson.svg', './assets/brand/katana-black.svg', './assets/brand/katana-lilac.svg', './assets/brand/katana-sheath.svg', './assets/sounds/rapho-drums.mp3',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const own = url.origin === location.origin, lib = url.hostname === 'cdn.jsdelivr.net', fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !lib && !fonts) return; // database and Claude calls always go to the network
  if (req.mode === 'navigate' || (own && /(index\.html|config\.js)$/.test(url.pathname))) {
    // network first, so updates arrive straight away
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })));
});
