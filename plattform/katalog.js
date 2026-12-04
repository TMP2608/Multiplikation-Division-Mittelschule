/* =========================================================================
   Lernplattform – Spielekatalog
   Die Kennung (id) ist dieselbe wie im Spielekatalog der Verwaltung
   (Cloud: platform/games/<id>). Aktiv/inaktiv und Titel kommen von dort,
   wenn vorhanden. Hier steht, was die Cloud-Regeln nicht speichern dürfen:
   Startadresse, Adresse der Auswertung, Zweck und Kurzbeschreibung.
   ========================================================================= */
// Dateiname des Mathemonsters auf dem Server (Leerzeichen als %20)
window.MONSTER_DATEI = 'Multiplikations-%20und%20Divisionsmonster.html';

window.KATALOG = [
  {
    id: 'mudi-arena',
    titel: 'Multiplikations- und Divisionsmonster',
    kurz: 'Mathemonster',
    symbol: '👾',
    bereich: 'Zahlen und Rechnen',
    zweck: 'Festigen',
    beschreibung: 'Einmaleins und Division automatisieren – in vier Welten mit Bossen, Belohnungen und Wochen-Boss.',
    start: window.MONSTER_DATEI,                 // das Spiel (unverändert)
    auswertung: window.MONSTER_DATEI + '#lehrer', // Auswertung und Spiel-Einstellungen im Monster
    bereit: true
  },
  {
    id: 'kontospiel',
    titel: 'Kontospiel',
    kurz: 'Kontospiel',
    symbol: '<img src="kontospiel-icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon (Datei neben plattform.html)
    bereich: 'Zahlen und Rechnen',
    zweck: 'Entdecken',
    beschreibung: 'Negative Zahlen mit Guthaben- und Schuldenkarten entdecken – vier Stufen von „Mit Sicherheitsnetz“ bis „Kopfrechnen“, mit Zahlenstrahl.',
    start: 'kontospiel.html',                     // liegt neben plattform.html
    auswertung: 'kontospiel-lehrkraft.html',      // Auswertung für Lehrkräfte (Partien aus act/<Code>, g = 'kontospiel')
    bereit: true
  },
  {
    id: 'rechentrainer',                          // Kennung bleibt (wie in der Verwaltung)
    titel: 'Übung Zehnerübergang',
    kurz: 'Zehnerübergang',
    symbol: '🔟',
    bereich: 'Zahlen und Rechnen',
    zweck: 'Üben',
    beschreibung: 'Strategie Zehnerübergang: zweite Zahl teilen, Zehner voll machen, Rest dazurechnen. Geführt oder frei, mit Zahlenstrahl oder Punkten.',
    start: 'uebung-zehneruebergang.html',         // liegt neben plattform.html
    auswertung: 'uebung-zehneruebergang-lehrkraft.html', // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'rechentrainer')
    bereit: true
  }
];
