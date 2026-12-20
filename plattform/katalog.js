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
    beschreibung: 'Einführung der Prozentrechnung (Klasse 7 bis 9) im Laden und in Situationen aus der Berufsorientierung. Die Kinder ordnen wie im Heft zu, was gegeben und was gesucht ist (Prozentwert, Grundwert oder Prozentsatz, gemischt). Gerechnet wird mit einem Werkzeug: Dreisatz, Formel-Dreieck, Faktor oder Prozentstreifen. Ein Taschenrechner ist immer dabei. Die Lehrkraft schaltet Wege und Bereiche frei und wählt die Zahlen (leicht, mittel, schwer). Vier Stufen von „Mit Sicherheitsnetz“ bis „Sachaufgaben“.',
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
    beschreibung: 'Brüche in der Pizzeria (Klasse 5 bis 7, auch für Förderklassen). Sechs Bereiche mit vier bis sechs Stufen: Brüche verstehen (Zähler und Nenner, gleich große Teile, darstellen, ablesen, vergleichen), Erweitern, Kürzen und Vergleichen (mit gemeinsamem Nenner), Addieren und Subtrahieren, unechte Brüche und gemischte Zahlen, Zahlenstrahl als Lieferroute von 0 bis 3 km, Malnehmen (Zahl mal Bruch, Bruch von einer Menge, Bruch mal Bruch an der Partypizza). Jede Aufgabe läuft in kleinen Schritten mit Hilfe in drei Stufen. Die Lehrkraft wählt die Nenner und die sichtbaren Bereiche (auch als Grundpaket für Förderklassen).',
    start: 'bruch-pizzeria/index.html',                  // Ordner bruch-pizzeria/ neben plattform.html
    auswertung: 'bruch-pizzeria/lehrkraft.html',         // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'bruch-pizzeria')
    auswertungKind: 'bruch-pizzeria/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    seiten: [['uebersicht', 'Übersicht', 'home', 'bruch-pizzeria/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'bruch-pizzeria/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'bruch-pizzeria/lehrkraft.html#/vorgaben']],
    bereit: true
  }
];

/* =========================================================================
   Beschreibungen für Lehrkräfte (20.12.2026)
   Eine Quelle für „Über das Spiel“ (Lehrkraftbereich → Spiele) und die Hilfe
   („Über Zahlorama“, „Die Spiele im Überblick“).
   ab = laut LehrplanPLUS Bayern erstmals in dieser Jahrgangsstufe (1–4 Grundschule,
   ab 5 Mittelschule). Keine Einsatzgrenze: Die Spiele eignen sich auch zum
   Wiederholen und Fördern in späteren Klassen.
   zweck: Entdecken · Verstehen · Üben · Festigen
   ========================================================================= */
window.ZAHLORAMA_INFO = {
  titel: 'Über Zahlorama',
  absaetze: [
    'Zahlorama ist eine Lernplattform mit Mathespielen für die Grund-, Mittel- und Förderschule.',
    'Die Kinder melden sich mit ihrem Code an und sehen nur die Spiele, die du freigeschaltet hast. Die Spiele zeigen Fehler nicht einfach an, sondern helfen in kleinen Schritten weiter.',
    'Du schaltest Spiele für die ganze Klasse oder einzelne Kinder frei, gibst Aufträge, legst Einstellungen je Spiel fest und siehst in den Auswertungen, wer übt, wo jedes Kind steht und wer Hilfe braucht. Alle Angaben beruhen nur auf echten Spieldaten.',
    'Jedes Kind hat ein eigenes Monster. Es wächst mit jedem Üben und begleitet das Kind über die Schuljahre hinweg. Heute ist es in den Monster-Spielen dabei; nach und nach kommt es in weitere Spiele. Die Kinder statten es mit Gegenständen aus, die sie sich erspielen. Das Monster belohnt Üben, nicht Glück oder Geld.',
    '„Im Lehrplan ab Jgst. …“ zeigt, wann ein Thema laut LehrplanPLUS Bayern zum ersten Mal vorkommt. Die Spiele eignen sich genauso zum Wiederholen und Fördern in späteren Klassen.'
  ],
  zwecke: [['Entdecken', 'eine Regel selbst herausfinden'], ['Verstehen', 'Neues schrittweise erlernen'], ['Üben', 'einen Rechenweg sicher anwenden'], ['Festigen', 'bis zur Automatisierung trainieren']]
};
(function () {
  const I = {
    'mudi-arena': { kurz: 'Vier Welten mit Inseln, Bossen und einem Endboss je Welt. Geübt wird Reihe für Reihe.', teile: [
      { titel: 'Kleines Einmaleins', ab: 2, welt: 'Dschungelwelt', zweck: 'Festigen bis zur Automatisierung', punkte: ['Malaufgaben Reihe für Reihe, mit Wiederholung und einem Boss je Reihe'] },
      { titel: 'Division im Einmaleins', ab: 2, welt: 'Eiswelt', zweck: 'Festigen', punkte: ['Geteiltaufgaben zu den Reihen, als Umkehrung der Malaufgaben'] },
      { titel: 'Platzhalteraufgaben', ab: 2, welt: 'Vulkanwelt', zweck: 'Festigen und Zusammenhänge sehen', punkte: ['Die fehlende Zahl finden (z. B. 7 · ? = 56)'] },
      { titel: 'Gemischte Aufgaben', ab: 2, welt: 'Weltraumwelt', zweck: 'Festigen', punkte: ['Mal-, Geteilt- und Platzhalteraufgaben bunt gemischt, als Abschluss'] }] },
    'plumi-arena': { kurz: 'Eine Welt je Jahrgangsstufe, je 21 Inseln mit Endboss. Plus und Minus sind gemischt. Es zählt der sinnvolle Rechenweg.', teile: [
      { titel: 'Plus und Minus bis 20', ab: 1, zweck: 'Üben und Festigen', punkte: ['Ohne und mit Zehnerübergang, Ergänzen, Verdoppeln und Halbieren, Nachbaraufgaben, drei Zahlen geschickt rechnen'] },
      { titel: 'Plus und Minus bis 100', ab: 2, zweck: 'Üben und Festigen', punkte: ['Zehner und Einer, mit Übergang, Verdoppeln, Nachbaraufgaben (z. B. 46 + 19), drei Zahlen'] },
      { titel: 'Plus und Minus bis 1000', ab: 3, zweck: 'Üben und Festigen', punkte: ['Hunderter, Zehner und Einer, geschicktes Rechnen (z. B. 345 + 99)'] },
      { titel: 'Plus und Minus bis zur Million', ab: 4, zweck: 'Üben und Festigen', punkte: ['Große Zahlen im Kopf mit runden Zahlen und Nachbaraufgaben', 'Schriftliche Verfahren sind nicht enthalten.'] }] },
    'rechentrainer': { teile: [
      { titel: 'Strategie Zehnerübergang', ab: 1, zweck: 'Üben eines Rechenwegs', punkte: ['Die zweite Zahl teilen, zum Zehner ergänzen, den Rest dazurechnen bzw. abziehen', 'Geführt (Schritt für Schritt) oder frei, mit Zahlenstrahl oder Punkten', 'Zahlenraum bis 20, bis 100 oder bis 1000'] }] },
    'kontospiel': { teile: [
      { titel: 'Negative Zahlen addieren und subtrahieren', ab: 6, zweck: 'Entdecken und Verstehen', punkte: ['Guthaben- und Schuldenkarten nehmen oder abgeben, den Kontostand am Zahlenstrahl verfolgen', 'Vier Stufen: Mit Sicherheitsnetz → Karten allein legen → Rechnen und prüfen → Kopfrechnen'] }] },
    'vorzeichen-labor': { teile: [
      { titel: 'Multiplikation mit negativen Zahlen', ab: 6, zweck: 'Entdecken', punkte: ['Ein Roboter springt auf dem Zahlenstrahl. Die Kinder füllen eine Regel-Tafel und finden die Vorzeichenregel selbst.', 'Vier Stufen von „Mit Sicherheitsnetz“ bis „Ohne Roboter“'] }] },
    'prozent-laden': { teile: [
      { titel: 'Prozentrechnung (Prozentwert, Grundwert, Prozentsatz)', ab: 7, zweck: 'Verstehen und Üben', punkte: ['Im Laden und in Situationen aus der Berufsorientierung: erst zuordnen, was gegeben und was gesucht ist, dann mit einem Werkzeug rechnen (Dreisatz, Formel-Dreieck, Faktor oder Prozentstreifen). Ein Taschenrechner ist immer dabei.', 'Vier Stufen bis zu Sachaufgaben. Du wählst Wege, Bereiche und Zahlen (leicht, mittel, schwer).'] }] },
    'bruch-pizzeria': { kurz: 'Sechs Bereiche mit vier bis sechs Stufen. Jede Aufgabe läuft in kleinen Schritten mit Hilfe in drei Stufen. Du wählst die Nenner und die sichtbaren Bereiche (auch als Grundpaket für Förderklassen).', teile: [
      { titel: 'Brüche verstehen', ab: 6, zweck: 'Verstehen', punkte: ['Zähler und Nenner, gleich große Teile, Brüche darstellen, ablesen und vergleichen'] },
      { titel: 'Erweitern, Kürzen und Vergleichen', ab: 6, zweck: 'Verstehen und Üben', punkte: ['Mit gemeinsamem Nenner vergleichen'] },
      { titel: 'Addieren und Subtrahieren', ab: 6, zweck: 'Verstehen und Üben', punkte: [] },
      { titel: 'Unechte Brüche und gemischte Zahlen', ab: 6, zweck: 'Verstehen und Üben', punkte: ['Umwandeln in beide Richtungen'] },
      { titel: 'Brüche am Zahlenstrahl', ab: 6, zweck: 'Verstehen', punkte: ['Der Zahlenstrahl als Lieferroute von 0 bis 3 km'] },
      { titel: 'Malnehmen', ab: 6, zweck: 'Verstehen', punkte: ['Zahl mal Bruch, Bruch von einer Menge, Bruch mal Bruch an der Partypizza'] }] }
  };
  (window.KATALOG || []).forEach(k => { if (I[k.id]) k.info = I[k.id]; });
})();
