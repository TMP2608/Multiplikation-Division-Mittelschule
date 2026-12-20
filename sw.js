// Offline-Dienst für die Lernplattform und alle Spiele.
// Lädt die Seiten immer zuerst frisch aus dem Netz (damit Updates sofort ankommen)
// und nimmt nur ohne Internet die zuletzt gespeicherte Fassung.
// Anfragen an Firebase (andere Adresse) werden NIE zwischengespeichert.
// Ordner: jedes Spiel in einem eigenen Ordner neben plattform.html, App-Icons im Unterordner icons/.
const CACHE = 'mudi-1.55.3';
const CORE = ['./', './index.html', './config.js',
  // Lernplattform
  './plattform.html', './plattform/kern.js', './plattform/katalog.js', './plattform/rahmen.js', './plattform/app.js', './plattform/ds.css', './plattform/style.css',
  './plattform/icons.js', './plattform/einstellungen.js', './plattform/qrcode.js', './plattform/lernstand.js', './plattform/fehler.js', './plattform/manifest.webmanifest', './plattform/icons/favicon.svg', './plattform/icons/icon.svg', './plattform/icons/icon-192.png', './plattform/icons/icon-512.png', './plattform/icons/apple-touch-icon-180.png', './plattform/sperre.js', './plattform/endseite.js', './plattform/spiele.css', './kontospiel/auswertung.js', './zehneruebergang/auswertung.js', './vorzeichen-labor/auswertung.js', './prozent-laden/auswertung.js', './bruch-pizzeria/auswertung.js',
  // Verwaltung (Plattform-Betrieb)
  './verwaltung/', './verwaltung/index.html', './verwaltung/app.js', './verwaltung/verwaltung.css',
  // Monster-Bausteine (gemeinsam für alle Monster-Spiele)
  './kern/monster-plumi.js', './kern/monster-teile.js', './kern/monster.js', './kern/muenzen.js', './kern/monster-profil.js', './kern/monster-herkunft.js', './kern/monster-szenen.js', './kern/umkleiden-knopf.js',
  // Umkleidezimmer (gemeinsames Monster)
  './umkleide/', './umkleide/index.html', './umkleide/umkleide.js',
  // MuDi-Monster
  './mudi-monster/index.html', './mudi-monster/manifest.webmanifest',
  './mudi-monster/icons/icon-192.png', './mudi-monster/icons/icon-512.png', './mudi-monster/icons/icon-maskable-512.png', './mudi-monster/icons/apple-touch-icon-180.png',
  // PluMi-Monster (Plus und Minus, PluMiverse)
  './plumi-monster/index.html', './plumi-monster/manifest.webmanifest',
  './plumi-monster/icons/icon-192.png', './plumi-monster/icons/icon-512.png', './plumi-monster/icons/icon-maskable-512.png', './plumi-monster/icons/apple-touch-icon-180.png',
  // Kontospiel
  './kontospiel/index.html', './kontospiel/lehrkraft.html', './kontospiel/icons/icon-192.png', './kontospiel/icons/apple-touch-icon-180.png',
  // Übung Zehnerübergang
  './zehneruebergang/index.html', './zehneruebergang/lehrkraft.html', './zehneruebergang/icons/icon-192.png', './zehneruebergang/icons/apple-touch-icon-180.png',
  // Vorzeichen-Labor (Multiplikation negativer Zahlen)
  './vorzeichen-labor/index.html', './vorzeichen-labor/lehrkraft.html', './vorzeichen-labor/icons/icon-192.png', './vorzeichen-labor/icons/apple-touch-icon-180.png',
  // Prozent-Laden (Einführung der Prozentrechnung)
  './prozent-laden/index.html', './prozent-laden/lehrkraft.html', './prozent-laden/icons/icon-192.png', './prozent-laden/icons/apple-touch-icon-180.png',
  // Bruch-Pizzeria (Brüche: Bruchbegriff, Vergleichen, Addieren, Erweitern und Kürzen, Zahlenstrahl, Malnehmen)
  './bruch-pizzeria/index.html', './bruch-pizzeria/lehrkraft.html', './bruch-pizzeria/icons/icon-192.png', './bruch-pizzeria/icons/apple-touch-icon-180.png'];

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
      // ohne Internet: unbekannte Seite → Lernplattform
      if (req.mode === 'navigate') return (await cache.match('./plattform.html')) || (await cache.match('./'));
      return new Response('', {status: 504, statusText: 'offline'});
    }
  })());
});
