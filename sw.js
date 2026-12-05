/* Marmara Deprem ve Zemin — service worker
   Uygulama kabuğunu önbelleğe alır (çevrimdışı açılır), canlı verileri her zaman ağdan çeker
   ve sunucudan gelen Web Push bildirimlerini gösterir. */
const CACHE = 'mdz-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const live = /afad\.gov\.tr|seismicportal|usgs\.gov|open-meteo|macrostrat\.org\/api|nominatim|overpass|turkiyeapi/.test(u.host + u.pathname);
  if (live) return; // canlı veri: önbellek yok, her zaman güncel
  const tile = /basemaps\.cartocdn|arcgisonline|tiles\.macrostrat/.test(u.host);
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok && (tile || u.origin === location.origin || /cdnjs|fonts\.g/.test(u.host))) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { title: 'Deprem bildirimi', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Deprem bildirimi', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [600, 200, 600], tag: 'deprem', renotify: true, requireInteraction: true, data: d.url || './#deprem' }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow(e.notification.data || './')); });
