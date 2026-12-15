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
  },
  {
    id: 'vorzeichen-labor',
    icon: 'vorzeichen-labor/icons/icon-192.png',        // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Vorzeichen-Labor',
    kurz: 'Vorzeichen-Labor',
    symbol: '<img src="vorzeichen-labor/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Entdecken',
    beschreibung: 'Multiplikation negativer Zahlen mit einem Roboter auf dem Zahlenstrahl: Die erste Zahl gibt Blickrichtung und Sprunglänge an, die zweite vorwärts oder rückwärts und wie oft. Die Kinder füllen eine Regel-Tafel und finden die Vorzeichenregel selbst. Vier Stufen von „Mit Sicherheitsnetz“ bis „Ohne Roboter“.',
    start: 'vorzeichen-labor/index.html',              // Ordner vorzeichen-labor/ neben plattform.html
    auswertung: 'vorzeichen-labor/lehrkraft.html',     // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'vorzeichen-labor')
    auswertungKind: 'vorzeichen-labor/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    seiten: [['uebersicht', 'Übersicht', 'home', 'vorzeichen-labor/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'vorzeichen-labor/lehrkraft.html#/fehler']],
    bereit: true
  },
  {
    id: 'plumi-arena',
    icon: 'plumi-monster/icons/icon-192.png',                // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Additions- und Subtraktionsmonster',
    kurz: 'PluMi-Monster',
    symbol: '<img src="plumi-monster/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Festigen',
    beschreibung: 'Plus und Minus für die Klassen 1 bis 4: je Jahrgang eine Welt mit 21 Inseln, vom Zehnerraum bis zur Million. Sinnvolle Rechenwege, Belohnungen und eigener Monster-Pass (PluMiverse).',
    start: 'plumi-monster/index.html',              // Ordner plumi-monster/ (eigener Spielstand: msaves/plumi-arena/<Code>)
    auswertung: 'plumi-monster/index.html#lehrer',  // Auswertung und Spiel-Einstellungen im Monster
    auswertungKind: 'plumi-monster/index.html#lehrer/kind/',
    seiten: [['uebersicht', 'Übersicht', 'home', 'plumi-monster/index.html#lehrer/uebersicht'], ['lernstand', 'Lernstand', 'table', 'plumi-monster/index.html#lehrer/lernstand'],
      ['fehler', 'Fehleranalyse', 'report', 'plumi-monster/index.html#lehrer/fehler'], ['einstellungen', 'Einstellungen', 'gear', 'plumi-monster/index.html#lehrer/einstellungen']],
    bereit: true
  },
  {
    id: 'prozent-laden',
    icon: 'prozent-laden/icons/icon-192.png',             // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Prozent-Laden',
    kurz: 'Prozent-Laden',
    symbol: '<img src="prozent-laden/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Verstehen',
    beschreibung: 'Einführung der Prozentrechnung (Klasse 7 bis 9) im Laden und in Situationen aus der Berufsorientierung. Gesucht ist der Prozentwert, der Grundwert oder der Prozentsatz; in der Mischrunde entscheiden die Kinder selbst, was gesucht ist. Vor dem Rechnen wird geschätzt. Gerechnet wird mit einem Werkzeug: Dreisatz, Formel-Dreieck, Faktor oder Prozentstreifen. Ein Taschenrechner ist immer dabei. Die Lehrkraft schaltet Wege und Bereiche frei und wählt die Zahlen (leicht, mittel, schwer). Vier Stufen von „Mit Sicherheitsnetz“ bis „Sachaufgaben“.',
    start: 'prozent-laden/index.html',                   // Ordner prozent-laden/ neben plattform.html
    auswertung: 'prozent-laden/lehrkraft.html',          // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'prozent-laden')
    auswertungKind: 'prozent-laden/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    seiten: [['uebersicht', 'Übersicht', 'home', 'prozent-laden/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'prozent-laden/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'prozent-laden/lehrkraft.html#/vorgaben']],
    bereit: true
  },
  {
    id: 'bruch-pizzeria',
    icon: 'bruch-pizzeria/icons/icon-192.png',            // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Bruch-Pizzeria',
    kurz: 'Bruch-Pizzeria',
    symbol: '<img src="bruch-pizzeria/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Verstehen',
    beschreibung: 'Brüche in der Pizzeria: schneiden, belegen, ablesen und vergleichen, zwei Beläge zusammenzählen, feiner und gröber schneiden (Erweitern und Kürzen), Streifen, Blech und gemischte Zahlen, Brüche auf dem Zahlenstrahl und Malnehmen. Fünf Bereiche mit vier bis sechs Stufen (Pizza schneiden: 6, Feiner und gröber schneiden: 5, sonst je 4), jeweils vom Handeln am Bild zum Rechnen. Im Pizzeria-Dienst kommen gemischte Aufträge aus geschafften Stufen; mit dem Trinkgeld richten die Kinder ihre eigene Pizzeria ein. Die Lehrkraft wählt die Nenner, die sichtbaren Bereiche und den Laden (auch als Grundpaket für Förderklassen).',
    start: 'bruch-pizzeria/index.html',                  // Ordner bruch-pizzeria/ neben plattform.html
    auswertung: 'bruch-pizzeria/lehrkraft.html',         // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'bruch-pizzeria')
    auswertungKind: 'bruch-pizzeria/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    seiten: [['uebersicht', 'Übersicht', 'home', 'bruch-pizzeria/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'bruch-pizzeria/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'bruch-pizzeria/lehrkraft.html#/vorgaben']],
    bereit: true
  }
];
