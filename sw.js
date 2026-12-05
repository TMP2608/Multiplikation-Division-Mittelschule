// Offline-Dienst für das MuDi-Monster.
// Lädt die Seite immer zuerst frisch aus dem Netz (damit Updates sofort ankommen)
// und nimmt nur ohne Internet die zuletzt gespeicherte Fassung.
// Anfragen an Firebase (andere Adresse) werden NIE zwischengespeichert.
const CACHE = 'mudi-1.25.0';
const CORE = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  // Lernplattform und Übung Zehnerübergang (fehlende Dateien werden einfach übersprungen)
  './plattform.html', './plattform/kern.js', './plattform/katalog.js', './plattform/app.js', './plattform/ds.css', './plattform/style.css',
  './plattform/icons.js', './uebung-zehneruebergang.html',
  // Kontospiel und Einstellungen-Bausatz (je nach Ablageort einer von beiden)
  './kontospiel.html', './plattform/einstellungen.js', './kern/einstellungen.js',
  // Monster-Bausteine (gemeinsam für alle Monster-Spiele)
  './kern/monster-teile.js', './kern/monster.js',
  './Multiplikations-%20und%20Divisionsmonster.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mudi-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // Firebase & Co. gehen direkt ins Netz
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(req, {cache: 'no-cache', signal: ctrl.signal}); clearTimeout(t);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, {ignoreSearch: true});
      if (hit) return hit;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || (await cache.match('./'));
      return new Response('', {status: 504, statusText: 'offline'});
    }
  })());
});
