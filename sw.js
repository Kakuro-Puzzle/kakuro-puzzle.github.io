// Kakuro: uygulama dosyalarını önbelleğe alır, internetsiz açılır.
const CACHE = 'kakuro-v5';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/rubik-latin-400-normal.woff2', 'fonts/rubik-latin-500-normal.woff2', 'fonts/rubik-latin-700-normal.woff2',
  'fonts/rubik-latin-ext-400-normal.woff2', 'fonts/rubik-latin-ext-500-normal.woff2', 'fonts/rubik-latin-ext-700-normal.woff2'
];

// Sunucu bazen dosyayı boş (0 bayt) gönderebiliyor. Boş cevap hiçbir zaman önbelleğe
// yazılmaz; böyle bir durumda önbellekteki son sağlam kopya kullanılır.
const usable = async r => r && r.ok && (await r.clone().arrayBuffer()).byteLength > 0;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f =>
    fetch(f, {cache: 'no-cache'}).then(async r => { if (await usable(r)) await c.put(f, r); }).catch(() => {})
  ))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const fromCache = req => caches.match(req, {ignoreSearch: true})
  .then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const own = new URL(req.url).origin === location.origin;
  // Önce ağ (güncel sürüm); ağ yoksa ya da cevap boşsa önbellek.
  e.respondWith((async () => {
    let r;
    try { r = await fetch(req); } catch (err) { return (await fromCache(req)) || Response.error(); }
    if (!own) return r;
    if (await usable(r)) {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return r;
    }
    return (await fromCache(req)) || r;
  })());
});
