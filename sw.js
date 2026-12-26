// Offline-Dienst für die Lernplattform und alle Spiele.
// Lädt die Seiten immer zuerst frisch aus dem Netz (damit Updates sofort ankommen)
// und nimmt nur ohne Internet die zuletzt gespeicherte Fassung.
// Anfragen an Firebase (andere Adresse) werden NIE zwischengespeichert.
// Ordner: jedes Spiel in einem eigenen Ordner neben plattform.html, App-Icons im Unterordner icons/.
const CACHE = 'mudi-1.91.0';
const CORE = ['./', './index.html', './config.js',
  // Lernplattform
  './plattform.html', './plattform/kern.js', './plattform/katalog.js', './plattform/rahmen.js', './plattform/app.js', './plattform/ds.css', './plattform/style.css',
  './plattform/icons.js', './plattform/einstellungen.js', './plattform/qrcode.js', './plattform/lernstand.js', './plattform/fehler.js', './plattform/manifest.webmanifest', './plattform/icons/favicon.svg', './plattform/icons/icon.svg', './plattform/icons/icon-192.png', './plattform/icons/icon-512.png', './plattform/icons/apple-touch-icon-180.png', './plattform/sperre.js', './plattform/endseite.js', './plattform/spiele.css', './plattform/kopfleiste.js', './plattform/stufen.js', './plattform/stufen-lehrkraft.js', './plattform/spielkern.js', './plattform/vorgaben-lehrkraft.js', './plattform/auswertung-lehrkraft.js', './plattform/auftrag.js', './plattform/vorlesen.js', './plattform/meldung.js', './plattform/weltstart.js', './kontospiel/auswertung.js', './zehneruebergang/auswertung.js', './vorzeichen-labor/auswertung.js', './prozent-laden/auswertung.js', './bruch-pizzeria/auswertung.js',
  // Verwaltung (Plattform-Betrieb)
  './verwaltung/', './verwaltung/index.html', './verwaltung/app.js', './verwaltung/verwaltung.css',
  // Monster-Bausteine (gemeinsam für alle Monster-Spiele)
  './kern/monster-plumi.js', './kern/monster-pizza.js', './kern/monster-wuerfel.js', './kern/monster-teile.js', './kern/monster.js', './kern/muenzen.js', './kern/testmodus.js', './kern/monster-profil.js', './kern/monster-herkunft.js', './kern/monster-szenen.js', './kern/umkleiden-knopf.js', './kern/einrichten.js',
  // Umkleidezimmer (gemeinsames Monster)
  './umkleide/', './umkleide/index.html', './umkleide/umkleide.js',
  // MuDiverse
  './mudi-monster/index.html', './mudi-monster/manifest.webmanifest',
  './mudi-monster/icons/icon-192.png', './mudi-monster/icons/icon-512.png', './mudi-monster/icons/icon-maskable-512.png', './mudi-monster/icons/apple-touch-icon-180.png',
  './mudi-monster/gegner/md-dschungel-01.webp', './mudi-monster/gegner/md-dschungel-02.webp', './mudi-monster/gegner/md-dschungel-03.webp', './mudi-monster/gegner/md-dschungel-04.webp', './mudi-monster/gegner/md-dschungel-05.webp', './mudi-monster/gegner/md-dschungel-06.webp', './mudi-monster/gegner/md-dschungel-07.webp', './mudi-monster/gegner/md-dschungel-08.webp', './mudi-monster/gegner/md-dschungel-09.webp', './mudi-monster/gegner/md-dschungel-10.webp', './mudi-monster/gegner/md-eis-01.webp', './mudi-monster/gegner/md-eis-02.webp', './mudi-monster/gegner/md-eis-03.webp', './mudi-monster/gegner/md-eis-04.webp', './mudi-monster/gegner/md-eis-05.webp', './mudi-monster/gegner/md-eis-06.webp', './mudi-monster/gegner/md-eis-07.webp', './mudi-monster/gegner/md-eis-08.webp', './mudi-monster/gegner/md-eis-09.webp', './mudi-monster/gegner/md-eis-10.webp', './mudi-monster/gegner/md-end-dschungel.webp', './mudi-monster/gegner/md-end-eis.webp', './mudi-monster/gegner/md-end-vulkan.webp', './mudi-monster/gegner/md-end-weltraum.webp', './mudi-monster/gegner/md-vulkan-02.webp', './mudi-monster/gegner/md-vulkan-03.webp', './mudi-monster/gegner/md-vulkan-04.webp', './mudi-monster/gegner/md-vulkan-05.webp', './mudi-monster/gegner/md-vulkan-06.webp', './mudi-monster/gegner/md-vulkan-07.webp', './mudi-monster/gegner/md-vulkan-08.webp', './mudi-monster/gegner/md-vulkan-09.webp', './mudi-monster/gegner/md-vulkan-10.webp', './mudi-monster/gegner/md-weltraum-02.webp', './mudi-monster/gegner/md-weltraum-03.webp', './mudi-monster/gegner/md-weltraum-04.webp', './mudi-monster/gegner/md-weltraum-05.webp', './mudi-monster/gegner/md-weltraum-06.webp', './mudi-monster/gegner/md-weltraum-07.webp', './mudi-monster/gegner/md-weltraum-08.webp', './mudi-monster/gegner/md-weltraum-09.webp', './mudi-monster/gegner/md-weltraum-10.webp', './mudi-monster/gegner/md-zw-dschungel-1.webp', './mudi-monster/gegner/md-zw-dschungel-2.webp', './mudi-monster/gegner/md-zw-dschungel-3.webp', './mudi-monster/gegner/md-zw-eis-1.webp', './mudi-monster/gegner/md-zw-eis-2.webp', './mudi-monster/gegner/md-zw-eis-3.webp', './mudi-monster/gegner/md-zw-vulkan-1.webp', './mudi-monster/gegner/md-zw-vulkan-2.webp', './mudi-monster/gegner/md-zw-vulkan-3.webp', './mudi-monster/gegner/md-zw-weltraum-1.webp', './mudi-monster/gegner/md-zw-weltraum-2.webp', './mudi-monster/gegner/md-zw-weltraum-3.webp',
  // PluMiverse (Plus und Minus, PluMiverse)
  './plumi-monster/index.html', './plumi-monster/manifest.webmanifest',
  './plumi-monster/gegner/pm-end-meer.webp', './plumi-monster/gegner/pm-end-wald.webp', './plumi-monster/gegner/pm-end-wolken.webp', './plumi-monster/gegner/pm-end-zahnraeder.webp', './plumi-monster/gegner/pm-meer-01.webp', './plumi-monster/gegner/pm-meer-02.webp', './plumi-monster/gegner/pm-meer-03.webp', './plumi-monster/gegner/pm-meer-04.webp', './plumi-monster/gegner/pm-meer-05.webp', './plumi-monster/gegner/pm-meer-06.webp', './plumi-monster/gegner/pm-meer-07.webp', './plumi-monster/gegner/pm-meer-08.webp', './plumi-monster/gegner/pm-meer-09.webp', './plumi-monster/gegner/pm-meer-10.webp', './plumi-monster/gegner/pm-minus-1.webp', './plumi-monster/gegner/pm-minus-2.webp', './plumi-monster/gegner/pm-minus-3.webp', './plumi-monster/gegner/pm-minus-4.webp', './plumi-monster/gegner/pm-minus-5.webp', './plumi-monster/gegner/pm-minus-6.webp', './plumi-monster/gegner/pm-minus-7.webp', './plumi-monster/gegner/pm-minus-8.webp', './plumi-monster/gegner/pm-wald-01.webp', './plumi-monster/gegner/pm-wald-02.webp', './plumi-monster/gegner/pm-wald-03.webp', './plumi-monster/gegner/pm-wald-04.webp', './plumi-monster/gegner/pm-wald-05.webp', './plumi-monster/gegner/pm-wald-06.webp', './plumi-monster/gegner/pm-wald-07.webp', './plumi-monster/gegner/pm-wald-08.webp', './plumi-monster/gegner/pm-wald-09.webp', './plumi-monster/gegner/pm-wald-10.webp', './plumi-monster/gegner/pm-wolken-01.webp', './plumi-monster/gegner/pm-wolken-02.webp', './plumi-monster/gegner/pm-wolken-03.webp', './plumi-monster/gegner/pm-wolken-04.webp', './plumi-monster/gegner/pm-wolken-05.webp', './plumi-monster/gegner/pm-wolken-06.webp', './plumi-monster/gegner/pm-wolken-07.webp', './plumi-monster/gegner/pm-wolken-08.webp', './plumi-monster/gegner/pm-wolken-09.webp', './plumi-monster/gegner/pm-wolken-10.webp', './plumi-monster/gegner/pm-zahnraeder-01.webp', './plumi-monster/gegner/pm-zahnraeder-02.webp', './plumi-monster/gegner/pm-zahnraeder-03.webp', './plumi-monster/gegner/pm-zahnraeder-04.webp', './plumi-monster/gegner/pm-zahnraeder-05.webp', './plumi-monster/gegner/pm-zahnraeder-06.webp', './plumi-monster/gegner/pm-zahnraeder-07.webp', './plumi-monster/gegner/pm-zahnraeder-08.webp', './plumi-monster/gegner/pm-zahnraeder-09.webp', './plumi-monster/gegner/pm-zahnraeder-10.webp', './plumi-monster/gegner/pm-zw-meer-1.webp', './plumi-monster/gegner/pm-zw-meer-2.webp', './plumi-monster/gegner/pm-zw-meer-3.webp', './plumi-monster/gegner/pm-zw-wald-1.webp', './plumi-monster/gegner/pm-zw-wald-2.webp', './plumi-monster/gegner/pm-zw-wald-3.webp', './plumi-monster/gegner/pm-zw-wolken-1.webp', './plumi-monster/gegner/pm-zw-wolken-2.webp', './plumi-monster/gegner/pm-zw-wolken-3.webp', './plumi-monster/gegner/pm-zw-zahnraeder-1.webp', './plumi-monster/gegner/pm-zw-zahnraeder-2.webp', './plumi-monster/gegner/pm-zw-zahnraeder-3.webp',
  './plumi-monster/icons/icon-192.png', './plumi-monster/icons/icon-512.png', './plumi-monster/icons/icon-maskable-512.png', './plumi-monster/icons/apple-touch-icon-180.png',
  // Gleichungs-Waage (Obststand)
  './gleichungs-waage/index.html', './gleichungs-waage/mathe.js', './gleichungs-waage/spiel.js', './gleichungs-waage/bilder/markt.webp', './gleichungs-waage/auswertung.js', './gleichungs-waage/lehrkraft.html', './gleichungs-waage/icons/icon-192.png', './gleichungs-waage/icons/apple-touch-icon-180.png',
  // Kontospiel
  './kontospiel/index.html', './kontospiel/lehrkraft.html', './kontospiel/icons/icon-192.png', './kontospiel/icons/apple-touch-icon-180.png',
  // Übung Zehnerübergang
  './zehneruebergang/index.html', './zehneruebergang/bilder/park.webp', './zehneruebergang/lehrkraft.html', './zehneruebergang/icons/icon-192.png', './zehneruebergang/icons/apple-touch-icon-180.png',
  // Vorzeichen-Labor (Multiplikation negativer Zahlen)
  './vorzeichen-labor/index.html', './vorzeichen-labor/lehrkraft.html', './vorzeichen-labor/icons/icon-192.png', './vorzeichen-labor/icons/apple-touch-icon-180.png',
  // Prozent-Laden (Einführung der Prozentrechnung)
  './prozent-laden/index.html', './prozent-laden/lehrkraft.html', './prozent-laden/welt.js', './prozent-laden/welt.css', './prozent-laden/laden.js', './prozent-laden/werkstatt.js', './prozent-laden/berater.js',
  './prozent-laden/bilder/strasse.webp', './prozent-laden/bilder/kaufhaus.webp', './prozent-laden/bilder/werkstatt.webp', './prozent-laden/bilder/laden-raum.webp', './prozent-laden/bilder/laden-gross.webp',
  './prozent-laden/bilder/pl-pflanze.webp', './prozent-laden/bilder/pl-einkaufswagen.webp', './prozent-laden/bilder/pl-kleiderstaender.webp', './prozent-laden/bilder/pl-obst-gemuese.webp', './prozent-laden/icons/icon-192.png', './prozent-laden/icons/apple-touch-icon-180.png',
  // Bruch-Pizzeria (Brüche: Bruchbegriff, Vergleichen, Addieren, Erweitern und Kürzen, Zahlenstrahl, Malnehmen)
  './bruch-pizzeria/index.html', './bruch-pizzeria/pizzeria.js', './bruch-pizzeria/pizzeria-raum.js', './bruch-pizzeria/bilder/aquarium.webp', './bruch-pizzeria/bilder/jukebox.webp', './bruch-pizzeria/bilder/kraeuterbeet.webp', './bruch-pizzeria/bilder/lichterkette.webp', './bruch-pizzeria/bilder/motorroller.webp', './bruch-pizzeria/bilder/olivenbaum.webp', './bruch-pizzeria/bilder/pizzaofen-2.webp', './bruch-pizzeria/bilder/pizzaofen-3-gold.webp', './bruch-pizzeria/bilder/pizzaofen-3.webp', './bruch-pizzeria/bilder/pizzaofen-start.webp', './bruch-pizzeria/bilder/rutsche-verbunden.webp', './bruch-pizzeria/bilder/sonnenschirm.webp', './bruch-pizzeria/bilder/tretroller.webp', './bruch-pizzeria/bilder/ufo.webp', './bruch-pizzeria/bilder/gasse.webp', './vorzeichen-labor/bilder/labor.webp', './kontospiel/bilder/bank.webp',
  './bruch-pizzeria/merkheft.js', './bruch-pizzeria/merk-bilder.js', './bruch-pizzeria/lehrkraft.html', './bruch-pizzeria/icons/icon-192.png', './bruch-pizzeria/icons/apple-touch-icon-180.png',
  './wuerfelnetz-falter/index.html', './wuerfelnetz-falter/bilder/fabrik-raum-blau.webp', './wuerfelnetz-falter/bilder/regal.webp', './wuerfelnetz-falter/bilder/foerderband.webp', './wuerfelnetz-falter/bilder/maschine-neu.webp', './wuerfelnetz-falter/bilder/stapler.webp', './wuerfelnetz-falter/bilder/lieferwagen.webp', './wuerfelnetz-falter/fabrik-raum.js', './wuerfelnetz-falter/netze.js', './wuerfelnetz-falter/aufgaben.js', './wuerfelnetz-falter/spiel.js', './wuerfelnetz-falter/auswertung.js', './wuerfelnetz-falter/lehrkraft.html', './wuerfelnetz-falter/bilder/fabrik-raum.webp', './wuerfelnetz-falter/bilder/faltmaschine.webp', './wuerfelnetz-falter/bilder/fabrik.webp', './wuerfelnetz-falter/icons/icon-192.png', './wuerfelnetz-falter/icons/apple-touch-icon-180.png'];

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
