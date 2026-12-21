const CACHE = 'lumiere-v70';
const FILES = ['./', './index.html', './manifest.json', './tools.js', './db.js', './share.js', './lpcities.js', './i18n.js', './i18n-en.js', './ux.js', './meter.js', './ar.js', './device.js', './extras.js', './satellite.min.js', './astro.js', './map.js',
  './leaflet/leaflet.js', './leaflet/leaflet.css', './leaflet/images/layers.png', './leaflet/images/layers-2x.png',
  './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Fichiers de l'app : réseau d'abord (mises à jour), cache si hors ligne.
// Autres sites (tuiles de carte, météo, ISS…) : jamais mis en cache ici, pour ne pas remplir le téléphone.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    const copy = r.clone(); if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
