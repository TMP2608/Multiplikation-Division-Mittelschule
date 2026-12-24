/* =========================================================================
   Bruch-Pizzeria – Auswertung der Runden (gemeinsam für bruch-pizzeria/lehrkraft.html
   und die Übersicht der Lernplattform). Aufbau wie prozent-laden/auswertung.js.
   Eine Runde = Eintrag in act/<Code> mit g: 'bruch-pizzeria' und
   z: {bereich (1–6), stufe, anzahl, gespielt, punkte, hilfe, bereit, abgebrochen, dauer, nenner, vorgabe, liste}.
   Liste je Aufgabe: ber, st, f (Aufgabenart), Bruchangaben, ok, v (Versuche), h (Hilfen, die den Punkt kosten), hf (Denkanstöße),
   e (falsche Eingaben), d (Fehlerarten), p (Punkt).
   Ab Version 3.0 gibt es sechs neue Bereiche (Plan Bruch-Pizzeria 3.0). Runden älterer Versionen werden auf die neuen
   Bereiche und Stufen umgerechnet; Runden aus dem früheren Pizzeria-Dienst zählen als Bereich 0 („Dienst, alt“).
   ========================================================================= */
(function () {
  'use strict';
  const SPIEL = 'bruch-pizzeria';
  const BEREICHE = { 1: 'Brüche verstehen', 2: 'Erweitern, Kürzen und Vergleichen', 3: 'Addieren und Subtrahieren', 4: 'Unechte Brüche und gemischte Zahlen', 5: 'Zahlenstrahl', 6: 'Malnehmen' };
  const BEREICHE_ALLE = Object.assign({ 0: 'Pizzeria-Dienst (alt)' }, BEREICHE);
  const BEREICH_IDS = [1, 2, 3, 4, 5, 6];
  const STUFEN = {
    1: ['Zähler und Nenner (Wort → Bruch)', 'Gleich große Teile (Gerecht geteilt?)', 'Brüche darstellen (Bruch → Pizza)', 'Brüche ablesen (Wie viel ist noch da?)', 'Vergleichen: gleicher Nenner', 'Vergleichen: gleicher Zähler'],
    2: ['Erweitern am Bild (feiner schneiden)', 'Erweitern rechnen (Faktor finden)', 'Kürzen (Stücke zusammenlegen)', 'Gemeinsamer Nenner (gleich fein schneiden)', 'Ungleichnamige Brüche vergleichen'],
    3: ['Gleichnamige Brüche addieren', 'Gleichnamige Brüche subtrahieren', 'Ungleichnamige Brüche addieren', 'Ungleichnamige Brüche subtrahieren'],
    4: ['Unechte Brüche', 'Gemischte Zahlen', 'Gemischte Zahl → unechter Bruch', 'Unechter Bruch → gemischte Zahl'],
    5: ['Den Zahlenstrahl einteilen', 'Brüche einordnen (Haus setzen)', 'Gemischte Zahlen einordnen', 'Unechte Brüche einordnen (erst umwandeln)', 'Am Zahlenstrahl ablesen'],
    6: ['Zahl mal Bruch (Reste in den Karton)', 'Bruchteil einer Menge (auf Teller verteilen)', 'Brüche multiplizieren am Bild (Partypizza)', 'Brüche multiplizieren rechnen']
  };
  const stufeName = (b, s) => (STUFEN[b] && STUFEN[b][s - 1]) || (b === 0 ? 'gemischte Aufträge (alte Version)' : '');
  const NENNER = [2, 3, 4, 5, 6, 8, 10, 12], NENNER_STD = [2, 3, 4, 6, 8];
  const LADEN = {};   // Laden der Version 2 entfällt (die eigene Pizzeria kommt mit Etappe 5)
  /* Ab Version 3.2: Eine Stufe ist geschafft nach 2 Runden mit mindestens 9 Punkten (ohne Hilfe richtig), nicht unbedingt hintereinander.
     Dann öffnet sich die nächste Stufe. Die Runde meldet in z.bereit, ob die Stufe danach geschafft ist.
     Ältere Runden (bis 3.1) zählen nach der alten Regel (7 Punkte, höchstens 3 Hilfen); was so geschafft war, bleibt geschafft. */
  const BEREIT = 7, MAXHILFE = 3, G_PUNKTE = 9, G_RUNDEN = 2;
  const punkteVon = z => +z.punkte || 0;
  const istBereit = z => !z.abgebrochen && (z.bereit != null ? !!z.bereit : punkteVon(z) >= BEREIT && (+z.hilfe || 0) <= MAXHILFE);
  const ist9 = z => !z.abgebrochen && (+z.gespielt || 0) >= (+z.anzahl || 10) && punkteVon(z) >= G_PUNKTE;
  const vKlein = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; };
  /* Umrechnung älterer Runden (Zählung ab 2.1): alter Bereich → [neuer Bereich, neue Stufe] */
  const ALT = { 1: [null, [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [3, 1]], 2: [null, [2, 1], [2, 5], [2, 2], [2, 3], [2, 3]], 3: [null, [1, 3], [1, 4], [4, 1], [4, 2]], 4: [null, [5, 1], [5, 2], [5, 3], [5, 5]], 5: [null, [6, 1], [6, 2], [6, 3], [6, 4]] };
  function posVon(r) {
    const z = (r && r.z) || {}; let b = +z.bereich || 0, s = +z.stufe || 0;
    /* 3.2: Bereich 5 neu geordnet. Die alten Stufen 1 (einordnen) und 2 (selbst einteilen) zählen als Stufe 2 „Brüche einordnen“. */
    if (!vKlein(r && r.v, '3.0.0')) return b === 5 && s <= 2 && vKlein(r.v, '3.2.0') ? [5, 2] : [b, s];
    if (b === 6) return [0, 1];
    if (vKlein(r.v, '2.1.0') && b === 2 && s >= 2) s++;
    const m = ALT[b] && ALT[b][s]; return m ? (m[0] === 5 && m[1] <= 2 ? [5, 2] : m.slice()) : [0, 0];
  }
  const bereichVon = r => posVon(r)[0];
  const stufeVon = r => posVon(r)[1];

  // Aufgabentypen für die Lehrkraft (zusammengefasst aus den Aufgabenarten f; alte Arten mit eingeordnet)
  const FAELLE = [
    ['teil', 'Brüche verstehen', 'Zähler und Nenner, gleich große Teile, darstellen, ablesen'],
    ['vergleich', 'Brüche vergleichen', 'gleicher Nenner, gleicher Zähler, verschiedene Nenner'],
    ['erweitern', 'Erweitern', 'am Bild und gerechnet'],
    ['kuerzen', 'Kürzen', 'so weit wie möglich, nicht kürzbar erkennen'],
    ['nenner', 'Gemeinsamer Nenner', 'kleinstes gemeinsames Vielfaches'],
    ['plus', 'Addieren und Subtrahieren', 'gleiche und verschiedene Nenner'],
    ['unecht', 'Unechte Brüche und gemischte Zahlen', 'schreiben und umwandeln'],
    ['strahl', 'Zahlenstrahl', 'einordnen, einteilen, ablesen'],
    ['mal', 'Malnehmen', 'Zahl mal Bruch, Bruch von einer Menge, Bruch mal Bruch'],
    ['rezept', 'Rezepte im Dienst (alt)', 'mehrere Beläge auf einer Pizza']
  ];
  const FALL_VON = { bilden: 'teil', detektiv: 'teil', darstellen: 'teil', da: 'teil', weg: 'teil', streifen: 'teil', blech: 'teil',
    nn: 'vergleich', zz: 'vergleich', gw: 'vergleich', vv: 'vergleich', vglFein: 'vergleich',
    erwBild: 'erweitern', erwNenner: 'erweitern', feiner: 'erweitern', kuerzNenner: 'kuerzen', kuerzen: 'kuerzen', kuerzBild: 'kuerzen', kuerzVoll: 'kuerzen', hauptnenner: 'nenner',
    plus: 'plus', plusG: 'plus', minusG: 'plus', plusV: 'plus', minusV: 'plus',
    unecht: 'unecht', gemischt: 'unecht', gemZuUnecht: 'unecht', unechtZuGem: 'unecht',
    strahl: 'strahl', strahlTeilen: 'strahl', strahlEinteilen: 'strahl', strahlGross: 'strahl', strahlGem: 'strahl', strahlUnecht: 'strahl', strahlAblesen: 'strahl',
    malGanz: 'mal', malGanzR: 'mal', menge: 'mal', mengeGramm: 'mal', blechMal: 'mal', partyMal: 'mal', malBruch: 'mal', rezept: 'rezept' };
  const fall = t => FALL_VON[t.f] || 'teil';
  const ART = { bilden: 'Bruchwort legen', detektiv: 'Gerecht geteilt?', darstellen: 'Bruch darstellen', da: 'Ablesen (noch da)', weg: 'Ablesen (genascht, alt)', streifen: 'Streifen belegen (alt)', blech: 'Blech ablesen (alt)',
    nn: 'Vergleich, gleicher Nenner', zz: 'Vergleich, gleicher Zähler', gw: 'Vergleich, gleich viel (alt)', vv: 'Vergleich, verschiedene Nenner (alt)', vglFein: 'Vergleich, verschiedene Nenner',
    erwBild: 'Erweitern am Bild', erwNenner: 'Erweitern rechnen', feiner: 'Feiner schneiden (alt)', kuerzNenner: 'Kürzen auf Nenner (alt)', kuerzen: 'Kürzen', kuerzBild: 'Stücke zusammenlegen (alt)', kuerzVoll: 'Vollständig kürzen (alt)', hauptnenner: 'Gemeinsamer Nenner',
    plus: 'Addieren (alt)', plusG: 'Addieren, gleicher Nenner', minusG: 'Subtrahieren, gleicher Nenner', plusV: 'Addieren, verschiedene Nenner', minusV: 'Subtrahieren, verschiedene Nenner',
    unecht: 'Unechter Bruch', gemischt: 'Gemischte Zahl', gemZuUnecht: 'Gemischte Zahl → unechter Bruch', unechtZuGem: 'Unechter Bruch → gemischte Zahl',
    strahl: 'Zahlenstrahl einordnen', strahlTeilen: 'Einteilen und einordnen', strahlEinteilen: 'Zahlenstrahl einteilen (ein Stück)', strahlGross: 'Zahlenstrahl bis 2 und 3 (alt)', strahlGem: 'Gemischte Zahl einordnen', strahlUnecht: 'Unechten Bruch einordnen', strahlAblesen: 'Zahlenstrahl ablesen',
    malGanz: 'Zahl mal Bruch', malGanzR: 'Zahl mal Bruch (alt)', menge: 'Bruch von einer Menge', mengeGramm: 'Bruch von Gramm (alt)', blechMal: 'Bruch mal Bruch am Blech (alt)', partyMal: 'Bruch mal Bruch an der Partypizza', malBruch: 'Bruch mal Bruch rechnen', rezept: 'Rezept (alt)' };
  // Fehlerarten (d), so wie das Spiel sie an der Eingabe erkennt
  const FEHLER = {
    tausch: 'Zähler und Nenner vertauscht', rest: 'Den Rest gezählt statt der gemeinten Teile', nenner: 'Nenner falsch (Zähler stimmt)', zaehler: 'Zähler falsch (Nenner stimmt)', beides: 'Zähler und Nenner falsch', falsch: 'Falsche Zahl',
    gleichwert: 'Feiner geschnitten, aber zu wenige Stücke belegt', schneiden: 'Falsch geschnitten (Nenner)', belegen: 'Falsch belegt (Zähler)', verhaeltnis: 'Gegessene zu übrigen Stücken (statt zum Ganzen)',
    nichtErkannt: 'Gleich große Stücke für ungleich gehalten', ungleichUebersehen: 'Ungleich große Stücke nicht erkannt',
    mehrStuecke: 'Gleicher Zähler: mehr Stücke im Ganzen für mehr gehalten', weniger: 'Gleicher Nenner falsch verglichen', gleich: 'Verschiedene Brüche für gleich gehalten', verschieden: 'Verschiedene Nenner falsch verglichen',
    gleichFalsch: 'Keinen gemeinsamen Nenner gefunden', nichtKlein: 'Gemeinsamen Nenner gefunden, aber nicht den kleinsten',
    schnitt: 'Falsch feiner geschnitten', nurNenner: 'Beim Erweitern nur den Nenner verändert', addiert: 'Plus statt mal (Erweitern, Kürzen, Malnehmen)', faktor: 'Faktor beim Erweitern falsch',
    garNicht: 'Kürzbaren Bruch für nicht kürzbar gehalten', nichtVoll: 'Nicht vollständig gekürzt', nurEine: 'Teiler passt nur zu Zähler oder Nenner',
    nennerAddiert: 'Nenner mitaddiert', nurEiner: 'Beim Addieren nur einen Teil gezählt', nennerSub: 'Nenner mitsubtrahiert', plusStattMinus: 'Plus statt minus', minusStattPlus: 'Minus statt plus', ohneErweitern: 'Alte Zähler ohne Erweitern verrechnet',
    alleStuecke: 'Alle Stücke aller Pizzen als Nenner', nurEinePizza: 'Nur die Stücke einer Pizza gezählt', angefangen: 'Angefangene Pizza als ganze gezählt', ganzeFalsch: 'Ganze falsch bestimmt', restFalsch: 'Reststücke falsch',
    plus: 'Plus statt mal', ganzeAlsEins: 'Eine ganze Pizza als 1 Stück gezählt', rechnen: 'Rechenfehler', nurRest: 'Ganze vergessen', zuViel: 'Zu viele Ganze (Division)', zuWenig: 'Zu wenige Ganze (Division)', restZuGross: 'Rest so groß wie ein Ganzes oder größer',
    alsZahl: 'Bruch als ganze Kilometer eingetragen', ganzeVergessen: 'Ganze Kilometer vergessen', striche: 'Striche statt Sprünge gezählt', rechts: 'Zu weit rechts eingetragen', links: 'Zu weit links eingetragen', teilung: 'Zahlenstrahl falsch eingeteilt',
    nichtGemischt: 'Nicht als gemischte Zahl geschrieben', stricheNenner: 'Striche statt Sprünge gezählt (Nenner)', alleNenner: 'Sprünge bis 3 km gezählt (Nenner)',
    nennerMal: 'Nenner mitmultipliziert (Zahl mal Bruch)', tellerFalsch: 'Falsch viele Teller (Nenner)', nehmenFalsch: 'Falsch viele Teller genommen (Zähler)', nurGeteilt: '„von“: nur geteilt, nicht malgenommen', malGenommen: '„von“: malgenommen statt geteilt', zaehlen: 'Falsch gezählt',
    senkrecht: 'Partypizza falsch senkrecht geteilt', waagrecht: 'Partypizza falsch waagrecht geteilt', salamiFalsch: 'Salami falsch gelegt', pilzeFalsch: 'Pilze falsch gelegt',
    nurSalami: 'Bruch mal Bruch: nur einen Faktor gezählt', nurPilze: 'Bruch mal Bruch: nur einen Faktor gezählt', feldNenner: 'Felder addiert statt multipliziert', kreuz: 'Über Kreuz multipliziert', nurZaehler: 'Nur den Zähler multipliziert',
    // ab 3.2
    wasGleich: 'Nicht erkannt, ob Zähler oder Nenner gleich ist', nurDa: 'Beim Nenner nur die Stücke gezählt, die noch da sind', alle: 'Alle Stücke statt der gemeinten gezählt', feiner: 'Feiner geschnitten statt nach dem Nenner',
    gekuerzt: 'Richtig, aber gekürzt statt Stücke gezählt', minus: 'Minus statt geteilt', teilen: 'Falsch geteilt', ganzerKm: 'Ein Stück für einen ganzen Kilometer gehalten', nennerAlsKm: 'Nenner als Kilometer gelesen',
    // ältere Versionen
    gruppeGemischt: 'Gruppen ohne gemeinsamen Teiler gebildet', reihe: 'Nur eine Reihe des Blechs gezählt', nurSosse: 'Bruch mal Bruch: nur einen Faktor gezählt', nurKaese: 'Bruch mal Bruch: nur einen Faktor gezählt',
    geteiltZaehler: '„von“: durch den Zähler geteilt', party: 'Ganze Pizzen falsch bestimmt', querFalsch: 'Quer falsch geschnitten', kaeseFalsch: 'Käse falsch belegt', mehrFalsch: '„Mehr oder weniger?“ falsch eingeschätzt', nichtGleich: 'Gleichwertigkeit nicht erkannt'
  };
  const FOERDER = {
    teil: ['Brüche verstehen', 'Unten: in wie viele gleich große Stücke ist das Ganze geteilt? Oben: wie viele davon sind gemeint? An der Pizza zeigen und zählen lassen.'],
    vergleich: ['Brüche vergleichen', 'Erst gleicher Nenner (mehr Stücke = mehr), dann gleicher Zähler (weniger Stücke im Ganzen = größere Stücke), dann auf einen gemeinsamen Nenner bringen.'],
    erweitern: ['Erweitern', 'Jedes Stück wird gleich oft geteilt: Zähler und Nenner mal dieselbe Zahl. Erst den Faktor unten suchen, dann oben genauso.'],
    kuerzen: ['Kürzen', 'Gemeinsamen Teiler (2, 3, 5) suchen, oben und unten teilen, wiederholen. Prüfen: Geht es noch?'],
    nenner: ['Gemeinsamer Nenner', 'Einmaleins-Reihen beider Nenner nebeneinander schreiben und die kleinste gemeinsame Zahl suchen. Nenner mal Nenner geht immer.'],
    plus: ['Addieren und Subtrahieren', 'Nur gleich große Stücke kann man zusammenzählen: Der Nenner bleibt. Bei verschiedenen Nennern zuerst erweitern.'],
    unecht: ['Unechte Brüche und gemischte Zahlen', 'Eine ganze Pizza hat so viele Stücke, wie unten steht. Ganze · Nenner + Rest bzw. Zähler : Nenner = Ganze Rest.'],
    strahl: ['Zahlenstrahl', 'Von 0 bis 1 ist ein Ganzes. Sprünge zählen, nicht Striche. Bei unechten Brüchen zuerst in eine gemischte Zahl umwandeln.'],
    mal: ['Malnehmen mit Brüchen', 'Zahl mal Bruch: nur der Zähler. „von“ heißt: erst teilen, dann malnehmen. Bruch mal Bruch an der Partypizza: senkrecht und waagrecht teilen.'],
    rezept: ['Rezepte (alt)', 'Mehrere Beläge: jeder Anteil hat denselben Nenner. Erst schneiden, dann je Belag abzählen.'],
    tausch: ['Zähler und Nenner', 'Vertauscht oben und unten. Merksatz: Unten steht, in wie viele Stücke geteilt ist.'],
    rest: ['Gemeinte Teile zählen', 'Zählt die anderen Teile. Vor dem Zählen fragen: Was ist gemeint – belegt, noch da, gegessen?'],
    ungleichUebersehen: ['Gleich große Stücke', 'Erkennt ungleiche Stücke nicht. Nur gleich große Stücke ergeben einen Bruch. Stücke ausschneiden und vergleichen lassen.'],
    mehrStuecke: ['Gleicher Zähler', 'Hält mehr Stücke im Ganzen für mehr. Zwei gleich große Pizzen in 3 und 8 Stücke schneiden und ein Stück vergleichen.'],
    verschieden: ['Verschiedene Nenner vergleichen', 'Vergleicht ohne gleichen Nenner. Erst beide Brüche auf denselben Nenner bringen, dann die Zähler vergleichen.'],
    gleichFalsch: ['Gemeinsamer Nenner', 'Findet keine Zahl, in die beide Nenner passen. Einmaleins-Reihen beider Nenner nebeneinander schreiben.'],
    nennerAddiert: ['Nenner bleibt beim Addieren', 'Addiert auch die Nenner. An der Pizza zeigen: Die Stücke werden nicht kleiner, wenn man mehr nimmt.'],
    ohneErweitern: ['Erst erweitern, dann rechnen', 'Rechnet mit den alten Zählern. Nach dem Erweitern nur noch mit den neuen Brüchen weiterrechnen.'],
    nurNenner: ['Erweitern: auch der Zähler', 'Ändert nur den Nenner. Beim Feiner-Schneiden wird auch jedes belegte Stück geteilt.'],
    addiert: ['Mal statt plus', 'Rechnet beim Erweitern, Kürzen oder Malnehmen plus oder minus. Am Bild zeigen: Jedes Stück wird geteilt.'],
    nichtVoll: ['Vollständig kürzen', 'Hört zu früh auf. Nach jedem Kürzen prüfen: Geht es noch einmal durch 2, 3 oder 5?'],
    garNicht: ['Kürzbar erkennen', 'Hält kürzbare Brüche für nicht kürzbar. Teilbarkeit durch 2, 3 und 5 an Zähler und Nenner prüfen.'],
    ganzeAlsEins: ['Ganze in Stücke umrechnen', 'Zählt eine ganze Pizza als 1 Stück. Eine Pizza hat so viele Stücke, wie unten steht.'],
    alleStuecke: ['Nenner bei mehreren Ganzen', 'Nimmt alle Stücke aller Pizzen als Nenner. Der Nenner gehört zu einer einzigen Pizza.'],
    striche: ['Sprünge statt Striche', 'Zählt Striche und beginnt bei der 0 mit 1. Die Sprünge mit dem Finger nachfahren lassen.'],
    alsZahl: ['Bruch und ganze Zahl', 'Setzt 3/4 auf die 3. Ein Stück ist nur ein Teil des Weges von 0 bis 1.'],
    nennerMal: ['Zahl mal Bruch', 'Nimmt auch den Nenner mal. Die Stücke bleiben gleich groß, nur ihre Anzahl wächst.'],
    malGenommen: ['„von“ heißt teilen, dann mal', '3/4 von 12: erst 12 : 4, dann mal 3. Mit Tellern verteilen lassen.'],
    kreuz: ['Bruch mal Bruch', 'Rechnet über Kreuz. Zähler mal Zähler, Nenner mal Nenner – an der Partypizza zeigen.']
  };
  const NAME = k => (FOERDER[k] && FOERDER[k][0]) || FEHLER[k] || k;

  function leer() { return { runden: [], aufgaben: 0, ohne: 0, punkte: 0, hilfe: 0, hilfen: 0, best: {}, bereit: {}, r9: {}, stufen: {}, fall: {}, fallF: {}, art: {}, artF: {}, nen: {}, nenF: {}, rf: {}, rfA: {}, fehlerAufg: [], zuletzt: 0, dauer: 0, letzte: null, muenzen: 0, dienst: 0, schicht: 0 }; }
  const zahlenAus = x => typeof x === 'string' && /^\d+\/\d+$/.test(x) ? [+x.split('/')[1]] : [];
  function nennerVon(t) {
    if (['blechMal', 'malBruch', 'partyMal'].includes(t.f)) return [+t.b, +t.d].filter(Boolean);
    if (typeof t.a === 'string') return zahlenAus(t.a).concat(zahlenAus(t.b));
    return [+t.n].filter(Boolean);
  }
  const istPunkt = t => t.p != null ? !!t.p : !!t.ok && (t.v || 1) === 1;
  function auswerten(liste) {
    const a = leer();
    liste.filter(r => r && r.g === SPIEL).sort((x, y) => y.t - x.t).forEach(r => {
      const z = r.z || {}, [b, st] = posVon(r), key = b + '-' + st;
      a.runden.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0; a.muenzen += +z.muenzen || 0;
      if (!a.letzte) a.letzte = { b, s: st };
      if (z.schicht) a.schicht++; else if (b === 0) a.dienst++;
      if (b >= 1 && b <= 6 && st) { a.stufen[key] = (a.stufen[key] || 0) + 1; if (!z.abgebrochen) a.best[key] = Math.max(a.best[key] || 0, punkteVon(z)); if (istBereit(z)) a.bereit[key] = true;
        if (ist9(z)) { a.r9[key] = (a.r9[key] || 0) + 1; if (a.r9[key] >= G_RUNDEN) a.bereit[key] = true; } }
      (z.liste || []).forEach(t => {
        const fa = fall(t), erst = istPunkt(t), falsch = !t.ok || (t.v || 1) > 1;
        a.aufgaben++; if (erst) a.punkte++; if (!falsch && !t.h) a.ohne++; if (t.h || falsch) { a.hilfe++; a.hilfen += +t.h || 0; }
        a.fall[fa] = (a.fall[fa] || 0) + 1; if (falsch) a.fallF[fa] = (a.fallF[fa] || 0) + 1;
        a.art[t.f] = (a.art[t.f] || 0) + 1; if (falsch) a.artF[t.f] = (a.artF[t.f] || 0) + 1;
        nennerVon(t).forEach(n => { a.nen[n] = (a.nen[n] || 0) + 1; if (falsch || t.h) a.nenF[n] = (a.nenF[n] || 0) + 1; });
        (t.d || []).forEach(d => { a.rf[d] = (a.rf[d] || 0) + 1; });
        Array.from(new Set(t.d || [])).forEach(d => { a.rfA[d] = (a.rfA[d] || 0) + 1; });
        if (falsch || t.h) { const tb = z.schicht ? +t.ber || 0 : b, ts = z.schicht ? +t.st || 0 : st; a.fehlerAufg.push(Object.assign({ t: r.t, bereich: tb, stufe: ts, schicht: z.schicht ? 1 : undefined }, t, { ber: tb, st: ts })); }
      });
    });
    return a;
  }
  // Empfehlung wie im Spiel: je Bereich eine Stufe über der höchsten, in der eine Runde „bereit“ war
  const anzahl = b => (STUFEN[b] || []).length;
  const empfohlen = (a, b) => { let hi = 0; Object.keys(a.bereit).forEach(k => { const [x, s] = k.split('-').map(Number); if (x === b) hi = Math.max(hi, s); }); return Math.min(hi + 1, anzahl(b) || 1); };
  const geschafft = a => Object.keys(a.bereit).length;
  const STUFEN_GESAMT = BEREICH_IDS.reduce((n, b) => n + anzahl(b), 0);

  // Förderhinweise: Aufgabentyp mit mind. 2 Fehlern und 30 % Fehlerquote; Fehlerarten ab 2 Aufgaben
  function hinweise(a) {
    const h = [];
    if (!a || !a.aufgaben) return h;
    FAELLE.forEach(([k]) => { const n = a.fallF[k] || 0, m = a.fall[k] || 0; if (n >= 2 && n / m >= 0.3) h.push({ k, n, von: m, w: n / m + 0.1 }); });
    Object.keys(FEHLER).forEach(k => { const n = a.rfA[k] || 0; if (n >= 2 && k !== 'beides' && k !== 'falsch') h.push({ k, n, w: n / a.aufgaben + (FOERDER[k] ? 0.05 : 0), mal: true }); });
    h.sort((x, y) => y.w - x.w);
    return h.slice(0, 3);
  }
  const hinweisTxt = (x, kurz) => x.mal ? 'bei ' + x.n + ' Aufgaben' : x.n + ' von ' + x.von + (kurz ? '' : ' Aufgaben');
  const foerderText = k => (FOERDER[k] && FOERDER[k][1]) || 'Kommt wiederholt vor. Die Aufgabe mit dem Kind am Bild besprechen.';
  const posText = (b, s) => b === 0 ? 'Pizzeria-Dienst (alt)' : 'Bereich ' + b + ' · Stufe ' + s;

  /* Kurzfassung je Kind für Übersichten (Zeile mit Stand und genau einem Hinweis). */
  function ueberblick(a) {
    if (!a || !a.runden.length) return null;
    const l = a.letzte || { b: 0, s: 0 }, key = l.b + '-' + l.s, h = hinweise(a)[0];
    const e = l.b >= 1 && l.b <= 6 ? empfohlen(a, l.b) : 0;
    return { n: a.runden.length, bereich: l.b, stufe: l.s, pos: posText(l.b, l.s), stufeName: stufeName(l.b, l.s), punkte: a.best[key] || 0, bereit: !!a.bereit[key], geschafft: geschafft(a),
      aufgaben: a.aufgaben, ohne: a.ohne, zuletzt: a.zuletzt, alt: l.b === 0,
      hinweis: h ? { t: NAME(h.k) + ' · ' + hinweisTxt(h, true), k: 'warn' } : e > l.s && a.bereit[key] ? { t: 'bereit für Stufe ' + e, k: 'ok' } : { t: '', k: '' } };
  }
  /* Sichtbare Bereiche einer Vorgabe (v:3 = neue Bereiche; ältere Vorgaben werden umgerechnet) */
  const ALT_BER = { 1: [1, 3], 2: [2], 3: [4], 4: [5], 5: [6], 6: [] };
  function bereicheVon(v) {
    if (!v || !Array.isArray(v.bereiche)) return BEREICH_IDS.slice();
    let l = v.bereiche.map(Number); if (+v.v !== 3) l = [].concat(...l.map(b => ALT_BER[b] || []));
    l = BEREICH_IDS.filter(b => l.includes(b)); return l.length ? l : BEREICH_IDS.slice();
  }
  // Vorgabe als Text (ohne Vorgabe: Halbe bis Achtel ohne Fünftel, alle Bereiche)
  const vgText = v => {
    v = v || {};
    const n = Array.isArray(v.nenner) && v.nenner.length ? v.nenner : NENNER_STD, b = bereicheVon(v);
    const f = v.frei && typeof v.frei === 'object' ? Object.keys(v.frei).filter(k => b.includes(+k)).map(k => +v.frei[k] ? 'B' + k + ' bis Stufe ' + v.frei[k] : 'B' + k) : [];
    return 'Nenner ' + n.join(', ') + ' · ' + (b.length === 6 ? 'alle Bereiche' : 'Bereiche ' + b.join(', ')) + (f.length ? ' · freigeschaltet: ' + f.join(', ') : '')
      + (v.pizzeria === 'aus' ? ' · Pizzeria geschlossen' : +v.gaeste && +v.gaeste !== 8 ? ' · ' + v.gaeste + ' Gäste pro Schicht' : '');
  };
  window.BPAuswertung = { SPIEL, BEREICHE, BEREICHE_ALLE, BEREICH_IDS, STUFEN, stufeName, anzahl, STUFEN_GESAMT, NENNER, NENNER_STD, LADEN, BEREIT, MAXHILFE, G_PUNKTE, G_RUNDEN, ist9, punkteVon, istBereit, stufeVon, bereichVon, posVon, posText,
    FAELLE, FALL_VON, ART, FEHLER, FOERDER, NAME, foerderText, fall, leer, auswerten, empfohlen, geschafft, hinweise, hinweisTxt, ueberblick, bereicheVon, vgText };
})();
