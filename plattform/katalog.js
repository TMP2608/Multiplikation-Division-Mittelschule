/* =========================================================================
   Lernplattform – Spielekatalog
   Die Kennung (id) ist dieselbe wie im Spielekatalog der Verwaltung
   (Cloud: platform/games/<id>). Aktiv/inaktiv und Titel kommen von dort,
   wenn vorhanden. Hier steht, was die Cloud-Regeln nicht speichern dürfen:
   Startadresse, Adresse der Auswertung, Zweck und Kurzbeschreibung
   sowie die Unterseiten für die Seitenleiste des Lehrkraft-Bereichs (seiten).
   ========================================================================= */
// Jedes Spiel liegt in einem eigenen Ordner neben plattform.html (mit Unterordner icons/)
window.MONSTER_DATEI = 'mudi-monster/index.html';

window.KATALOG = [
  {
    id: 'mudi-arena',
    icon: 'mudi-monster/icons/icon-192.png',                 // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Multiplikations- und Divisionsmonster',
    kurz: 'Mathemonster',
    symbol: '<img src="mudi-monster/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Festigen',
    beschreibung: 'Einmaleins und Division automatisieren – in vier Welten mit Bossen, Belohnungen und Wochen-Boss.',
    start: window.MONSTER_DATEI,                 // Ordner mudi-monster/
    auswertung: window.MONSTER_DATEI + '#lehrer', // Auswertung und Spiel-Einstellungen im Monster
    auswertungKind: window.MONSTER_DATEI + '#lehrer/kind/',   // + Code: Lernstand dieses Kindes (ab Monster 1.25.4)
    // Unterseiten in der Seitenleiste des Lehrkraft-Bereichs (plattform/rahmen.js): [Kennung, Titel, Symbol, Adresse]
    seiten: [['uebersicht', 'Übersicht', 'home', window.MONSTER_DATEI + '#lehrer/uebersicht'], ['lernstand', 'Lernstand', 'table', window.MONSTER_DATEI + '#lehrer/lernstand'],
      ['fehler', 'Fehleranalyse', 'report', window.MONSTER_DATEI + '#lehrer/fehler'], ['wochenboss', 'Wochen-Boss', 'flame', window.MONSTER_DATEI + '#lehrer/wochenboss'],
      ['einstellungen', 'Einstellungen', 'gear', window.MONSTER_DATEI + '#lehrer/einstellungen']],
    bereit: true
  },
  {
    id: 'kontospiel',
    icon: 'kontospiel/icons/icon-192.png',                 // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Kontospiel',
    kurz: 'Kontospiel',
    symbol: '<img src="kontospiel/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Entdecken',
    beschreibung: 'Negative Zahlen mit Guthaben- und Schuldenkarten entdecken – vier Stufen von „Mit Sicherheitsnetz“ bis „Kopfrechnen“, mit Zahlenstrahl.',
    start: 'kontospiel/index.html',               // Ordner kontospiel/ neben plattform.html
    auswertung: 'kontospiel/lehrkraft.html',      // Auswertung für Lehrkräfte (Partien aus act/<Code>, g = 'kontospiel')
    auswertungKind: 'kontospiel/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    seiten: [['uebersicht', 'Übersicht', 'home', 'kontospiel/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'kontospiel/lehrkraft.html#/fehler']],
    bereit: true
  },
  {
    id: 'rechentrainer',
    icon: 'zehneruebergang/icons/icon-192.png',                 // App-Icon (Seitenleiste des Lehrkraft-Bereichs)                          // Kennung bleibt (wie in der Verwaltung)
    titel: 'Übung Zehnerübergang',
    kurz: 'Zehnerübergang',
    symbol: '<img src="zehneruebergang/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Üben',
    beschreibung: 'Strategie Zehnerübergang: zweite Zahl teilen, Zehner voll machen, Rest dazurechnen. Geführt oder frei, mit Zahlenstrahl oder Punkten.',
    start: 'zehneruebergang/index.html',          // Ordner zehneruebergang/
    auswertung: 'zehneruebergang/lehrkraft.html', // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'rechentrainer')
    auswertungKind: 'zehneruebergang/lehrkraft.html#/kind/',
    seiten: [['uebersicht', 'Übersicht', 'home', 'zehneruebergang/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'zehneruebergang/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'zehneruebergang/lehrkraft.html#/vorgaben']],
    bereit: true
  }
];
