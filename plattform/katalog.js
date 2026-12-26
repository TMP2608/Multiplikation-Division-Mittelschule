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
    titel: 'MuDiverse',
    kurz: 'MuDiverse',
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
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels; „deine Stufe“ = die Stufe, an der das Kind gerade arbeitet
    auftragBereiche: [{ id: 'k', name: 'Kontospiel', stufen: ['Mit Sicherheitsnetz', 'Karten allein legen', 'Rechnen und prüfen', 'Kopfrechnen'] }],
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
    seiten: [['uebersicht', 'Übersicht', 'home', 'kontospiel/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'kontospiel/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'kontospiel/lehrkraft.html#/vorgaben']],
    bereit: true
  },
  {
    id: 'rechentrainer',                          // Kennung bleibt (wie in der Verwaltung)
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels; „deine Stufe“ = die Stufe, an der das Kind gerade arbeitet
    auftragBereiche: [20, 100, 1000].flatMap(rg => [['p', 'Plus'], ['m', 'Minus'], ['pm', 'Plus und Minus']].map(([k, n]) => ({ id: k + rg, name: n + ' bis ' + rg, stufen: ['Geführt', 'Frei'] }))),
    icon: 'zehneruebergang/icons/icon-192.png',                 // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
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
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels; „deine Stufe“ = die Stufe, an der das Kind gerade arbeitet
    auftragBereiche: [{ id: 'v', name: 'Vorzeichen-Labor', stufen: ['Mit Sicherheitsnetz', 'Selbst einstellen', 'Rechnen und prüfen', 'Ohne Monster'] }],
    icon: 'vorzeichen-labor/icons/icon-192.png',        // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Vorzeichen-Labor',
    kurz: 'Vorzeichen-Labor',
    symbol: '<img src="vorzeichen-labor/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Entdecken',
    beschreibung: 'Multiplikation negativer Zahlen mit dem eigenen Monster auf dem Zahlenstrahl: Die erste Zahl gibt Blickrichtung und Sprunglänge an, die zweite vorwärts oder rückwärts und wie oft. Die Kinder füllen eine Regel-Tafel und finden die Vorzeichenregel selbst. Vier Stufen von „Mit Sicherheitsnetz“ bis „Ohne Roboter“.',
    start: 'vorzeichen-labor/index.html',              // Ordner vorzeichen-labor/ neben plattform.html
    auswertung: 'vorzeichen-labor/lehrkraft.html',     // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'vorzeichen-labor')
    auswertungKind: 'vorzeichen-labor/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    seiten: [['uebersicht', 'Übersicht', 'home', 'vorzeichen-labor/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'vorzeichen-labor/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'vorzeichen-labor/lehrkraft.html#/vorgaben']],
    bereit: true
  },
  {
    id: 'plumi-arena',
    icon: 'plumi-monster/icons/icon-192.png',                // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'PluMiverse',
    kurz: 'PluMiverse',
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
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels; „deine Stufe“ = die Stufe, an der das Kind gerade arbeitet
    auftragBereiche: [{ id: 'W', name: 'Prozentwert (Rabattschilder)', stufen: [] }, { id: 'G', name: 'Grundwert (Inventur)', stufen: [] }, { id: 'p', name: 'Prozentsatz (Preistafel)', stufen: [] }],
    auftragOrte: [{ k: 'laden', t: 'Schichten im eigenen Laden', kurz: 'im Laden' }],
    icon: 'prozent-laden/icons/icon-192.png',             // App-Icon (Seitenleiste des Lehrkraft-Bereichs)
    titel: 'Prozent-Laden',
    kurz: 'Prozent-Laden',
    symbol: '<img src="prozent-laden/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',   // App-Icon
    bereich: 'Zahlen und Rechnen',
    zweck: 'Verstehen',
    beschreibung: 'Prozent-Welt (Klasse 7 bis 9): In der Werkstatt entdecken die Kinder in 8 Stationen, was Prozent bedeutet, und sammeln Merksätze im Werkstattheft. Im Kaufhaus üben sie in drei Abteilungen (Prozentwert W, Grundwert G, Prozentsatz p) mit vier Stufen nacheinander. Im eigenen Laden bedienen sie Kunden mit gemischten Fragen und richten den Laden mit Prozent-Coins ein. Wie im Heft ordnen sie immer zuerst, was gegeben und was gesucht ist, und rechnen mit Dreisatz, Formel oder Faktor.',
    start: 'prozent-laden/index.html',                   // Ordner prozent-laden/ neben plattform.html
    auswertung: 'prozent-laden/lehrkraft.html',          // Auswertung für Lehrkräfte (Runden aus act/<Code>, g = 'prozent-laden')
    auswertungKind: 'prozent-laden/lehrkraft.html#/kind/',   // + Code: Seite eines Kindes
    // Teile für Aufträge der Lehrkraft (Spiele und Auftrag → „Was genau?“). Das Spiel zählt ab dem Auftrag selbst mit.
    auftragTeile: [
      { k: 'abt-W', t: 'Abteilung W (Prozentwert) auf der eigenen Stufe', einheit: 'Runden' },
      { k: 'abt-G', t: 'Abteilung G (Grundwert) auf der eigenen Stufe', einheit: 'Runden' },
      { k: 'abt-p', t: 'Abteilung p (Prozentsatz) auf der eigenen Stufe', einheit: 'Runden' },
      { k: 'laden', t: 'Schichten im eigenen Laden', einheit: 'Schichten' },
      { k: 'werkstatt', t: 'Stationen in der Werkstatt (die nächsten offenen)', einheit: 'Stationen' }
    ],
    seiten: [['uebersicht', 'Übersicht', 'home', 'prozent-laden/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'prozent-laden/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'prozent-laden/lehrkraft.html#/vorgaben']],
    bereit: true
  },
  {
    id: 'bruch-pizzeria',
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels; „deine Stufe“ = die Stufe, an der das Kind gerade arbeitet
    auftragBereiche: [['Brüche verstehen'], ['Erweitern, Kürzen und Vergleichen'], ['Addieren und Subtrahieren'], ['Unechte Brüche und gemischte Zahlen'], ['Zahlenstrahl'], ['Malnehmen']].map(([n], i) => ({ id: 'b' + (i + 1), name: 'Bereich ' + (i + 1) + ' (' + n + ')', stufen: [] })),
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
  },
  {
    id: 'gleichungs-waage',
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels; „deine Stufe“ = die Stufe, an der das Kind gerade arbeitet
    auftragBereiche: [{ id: 'g', name: 'Gleichungs-Waage', stufen: ['Plus-Gleichungen', 'Minus-Gleichungen', 'Mal-Gleichungen', 'Geteilt-Gleichungen', 'Alles gemischt', 'Textaufgaben', 'Zwei Schritte'] }],
    icon: 'gleichungs-waage/icons/icon-192.png',
    titel: 'Gleichungs-Waage',
    kurz: 'Gleichungs-Waage',
    symbol: '<img src="gleichungs-waage/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',
    bereich: 'Zahlen und Rechnen',
    zweck: 'Verstehen',
    beschreibung: 'Gleichungen lösen an der Obst-Waage (ab Klasse 7, auch für Förderklassen): auf beiden Seiten dasselbe machen, bis x allein steht – mit Rechenheft und Gegenprobe. Sieben Stufen bis zu Textaufgaben und zwei Schritten.',
    start: 'gleichungs-waage/index.html',
    auswertung: 'gleichungs-waage/lehrkraft.html',
    auswertungKind: 'gleichungs-waage/lehrkraft.html#/kind/',
    seiten: [['uebersicht', 'Übersicht', 'home', 'gleichungs-waage/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'gleichungs-waage/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'gleichungs-waage/lehrkraft.html#/vorgaben']],
    bereit: true
  },
  {
    // Würfelnetz-Falter: noch im Aufbau (nur Bereich 1). Sichtbar NUR für Testkinder (Testmodus in der Verwaltung).
    // Wenn das Spiel fertig ist: die Zeile „get bereit()“ durch „bereit: true“ ersetzen.
    id: 'wuerfelnetz',
    // Pflicht-Aufträge (plattform/auftrag.js): Bereiche wie in plattform/stufen.js des Spiels
    auftragBereiche: [
      { id: 'w1', name: 'Würfel verstehen', stufen: ['Teile sammeln', 'Klebestreifen', 'Fläche für Fläche', 'Wohin kommt sie?'] },
      { id: 'w2', name: 'Würfelnetze', stufen: ['Prüfliste', 'Plätze verteilen', 'Eine Fläche fehlt', 'Versetzen', 'Kundenauftrag'] },
      { id: 'w3', name: 'Gegenüber und nebeneinander', stufen: ['Gegenüber am Würfel', 'Gegenüber im Netz', 'Kanten, die sich treffen', 'Bedruckte Kiste'] },
      { id: 'q1', name: 'Quader verstehen', stufen: ['Teile sammeln', 'Gleiche Paare', 'Länge, Breite, Höhe', 'Klebestreifen', 'Fläche für Fläche', 'Wohin kommt sie?'] },
      { id: 'q2', name: 'Quadernetze', stufen: ['Prüfliste', 'Plätze verteilen', 'Ein Rechteck fehlt', 'Rechteck versetzen', 'Kundenauftrag'] },
      { id: 'q3', name: 'Wie viel Karton?', stufen: ['Kästchen zählen', 'Fläche für Fläche', 'Paare nutzen', 'Ohne Netz', 'Reicht der Karton?'] }],
    icon: 'wuerfelnetz-falter/icons/icon-192.png',
    titel: 'Würfelnetz-Falter',
    kurz: 'Würfelnetz-Falter',
    symbol: '<img src="wuerfelnetz-falter/icons/icon-192.png" alt="" style="width:1.6em;height:1.6em;display:inline-block;vertical-align:middle;border-radius:22%">',
    bereich: 'Raum und Form',
    zweck: 'Verstehen',
    beschreibung: 'Würfel und Quader verstehen (Klasse 5 und 6, auch für Förderklassen). Sechs Bereiche: Würfel verstehen, Würfelnetze, Gegenüber und nebeneinander, Quader verstehen, Quadernetze und Wie viel Karton (Oberfläche). Alle Netze klappen in 3D zu. Jede Aufgabe hat Hilfe in drei Stufen, jede Stufe einen Merksatz im Merkheft. In der Kistenfabrik bauen die Kinder Kisten für Kunden und verdienen Würfel-Coins.',
    start: 'wuerfelnetz-falter/index.html',
    auswertung: 'wuerfelnetz-falter/lehrkraft.html',
    auswertungKind: 'wuerfelnetz-falter/lehrkraft.html#/kind/',
    seiten: [['uebersicht', 'Übersicht', 'home', 'wuerfelnetz-falter/lehrkraft.html#/'], ['fehler', 'Fehleranalyse', 'crosshairs', 'wuerfelnetz-falter/lehrkraft.html#/fehler'],
      ['vorgaben', 'Vorgaben', 'gear', 'wuerfelnetz-falter/lehrkraft.html#/vorgaben']],
    // Vorerst nur für Testkinder sichtbar. Für alle freigeben: die nächste Zeile durch „bereit: true“ ersetzen.
    get bereit() { return !!(window.ZTest && ZTest.jetzt()); }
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
    'Jedes Kind hat ein eigenes Monster. Es wächst mit jedem Üben und begleitet das Kind über die Schuljahre hinweg. Heute ist es in den Monster-Spielen und im Prozent-Laden dabei; nach und nach kommt es in weitere Spiele. Die Kinder statten es mit Gegenständen aus, die sie sich erspielen. Das Monster belohnt Üben, nicht Glück oder Geld.',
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
      { titel: 'Multiplikation mit negativen Zahlen', ab: 6, zweck: 'Entdecken', punkte: ['Das eigene Monster springt auf dem Zahlenstrahl. Die Kinder füllen eine Regel-Tafel und finden die Vorzeichenregel selbst.', 'Vier Stufen von „Mit Sicherheitsnetz“ bis „Ohne Roboter“'] }] },
    'prozent-laden': { kurz: 'Die Prozent-Welt hat drei Orte: Werkstatt, Kaufhaus und den eigenen Laden. Die Kinder ordnen immer zuerst, was gegeben und was gesucht ist. Prozent-Coins aus dem Laden fließen in die Einrichtung, Erfahrung in das Monster.', teile: [
      { titel: 'Werkstatt: Was ist Prozent?', ab: 7, zweck: 'Entdecken und Verstehen', punkte: ['8 Stationen: Hunderterfeld, das Ganze ist 100 %, Teil und Ganzes, wichtige Anteile, G p W ordnen, Dreisatz, Faktor, Formel-Dreieck', 'Ausprobieren, drei Fragen, dann ein Merksatz fürs Werkstattheft. Keine Prozent-Coins, kein Zeitdruck.', 'Die Stationen 6 bis 8 gibst du frei (Vorgaben).'] },
      { titel: 'Kaufhaus: Prozentwert, Grundwert, Prozentsatz', ab: 7, zweck: 'Üben', punkte: ['Drei Abteilungen: W (Rabattschilder), G (Inventur), p (Preistafel)', 'Je vier Stufen nacheinander, von „Mit Sicherheitsnetz“ bis Sachaufgaben. Geschafft: mindestens 7 Punkte, höchstens 3 Aufgaben mit Hilfe.', 'Rechnen mit Dreisatz, Formel-Dreieck, Faktor oder Prozentstreifen, Taschenrechner immer dabei'] },
      { titel: 'Eigener Laden: gemischt anwenden', ab: 7, zweck: 'Festigen', punkte: ['Schichten mit 10 Kunden, die gemischt nach W, G oder p fragen. Die Schwierigkeit passt sich je Typ an.', 'Öffnet ab Stufe 2 einer Abteilung, sofort oder gar nicht (deine Wahl). Aufträge mit Anzahl (z. B. 3 Schichten) zählt das Spiel selbst.'] }
    ] },
    'gleichungs-waage': { kurz: 'Die Waage bleibt gerade, wenn auf beiden Seiten dasselbe passiert. Die Kinder wählen die Umformung selbst, rechnen im Rechenheft mit und prüfen ihr Ergebnis. Die Stufen öffnen sich nacheinander; in den Vorgaben können Sie sie freigeben.', teile: [
      { titel: 'Ein Rechenschritt', ab: 7, zweck: 'Verstehen', punkte: ['Plus-, Minus-, Mal- und Geteilt-Gleichungen, dann gemischt'] },
      { titel: 'Textaufgaben und zwei Schritte', ab: 7, zweck: 'Verstehen und Üben', punkte: ['Gleichung zur Geschichte finden oder bauen', 'Gleichungen wie 3x + 4 = 19'] }] },
    'wuerfelnetz': { kurz: 'Sechs Bereiche zu Würfel und Quader in kleinen Stufen mit Hilfe in drei Stufen. Netze klappen in 3D zu. Die Bereiche öffnen sich nacheinander; Sie können in den Vorgaben freischalten. In der Kistenfabrik verdienen die Kinder Würfel-Coins.', teile: [
      { titel: 'Würfel verstehen', ab: 5, zweck: 'Verstehen', punkte: ['Flächen, Netz, Falten'] },
      { titel: 'Würfelnetze', ab: 5, zweck: 'Verstehen', punkte: ['Netze prüfen, ergänzen, reparieren und bauen'] },
      { titel: 'Gegenüber und nebeneinander', ab: 5, zweck: 'Verstehen', punkte: ['Gegenflächen, Kanten, bedruckte Kiste'] },
      { titel: 'Quader verstehen', ab: 5, zweck: 'Verstehen', punkte: ['Ecken, Kanten, Flächen, Länge, Breite, Höhe'] },
      { titel: 'Quadernetze', ab: 5, zweck: 'Verstehen', punkte: ['Quadernetze prüfen und bauen'] },
      { titel: 'Wie viel Karton?', ab: 6, zweck: 'Verstehen', punkte: ['Oberfläche von Quadern'] } ] },
    'bruch-pizzeria': { kurz: 'Sechs Bereiche mit vier bis sechs Stufen. Jede Aufgabe läuft in kleinen Schritten mit Hilfe in drei Stufen; die erste Aufgabe erklärt das Monster. Eine Stufe öffnet sich nach 2 Runden mit mindestens 9 Punkten in der Stufe davor. Du wählst die Nenner und die sichtbaren Bereiche (auch als Grundpaket für Förderklassen) und kannst Stufen freischalten. In der eigenen Pizzeria bedienen die Kinder in einer Schicht Gäste mit Aufgaben aus geschafften Stufen, verdienen Pizza-Coins und richten ihre Pizzeria ein (Sie können die Pizzeria schließen und die Zahl der Gäste festlegen).', teile: [
      { titel: 'Brüche verstehen', ab: 6, zweck: 'Verstehen', punkte: ['Zähler und Nenner, gleich große Teile, Brüche darstellen, ablesen und vergleichen'] },
      { titel: 'Erweitern, Kürzen und Vergleichen', ab: 6, zweck: 'Verstehen und Üben', punkte: ['Mit gemeinsamem Nenner vergleichen'] },
      { titel: 'Addieren und Subtrahieren', ab: 6, zweck: 'Verstehen und Üben', punkte: [] },
      { titel: 'Unechte Brüche und gemischte Zahlen', ab: 6, zweck: 'Verstehen und Üben', punkte: ['Umwandeln in beide Richtungen'] },
      { titel: 'Brüche am Zahlenstrahl', ab: 6, zweck: 'Verstehen', punkte: ['Der Zahlenstrahl als Lieferroute von 0 bis 3 km'] },
      { titel: 'Malnehmen', ab: 6, zweck: 'Verstehen', punkte: ['Zahl mal Bruch, Bruch von einer Menge, Bruch mal Bruch an der Partypizza'] }] }
  };
  (window.KATALOG || []).forEach(k => { if (I[k.id]) k.info = I[k.id]; });
})();
