/* =========================================================================
   Bruch-Pizzeria – Auswertung der Runden (gemeinsam für bruch-pizzeria/lehrkraft.html
   und die Übersicht der Lernplattform). Aufbau wie prozent-laden/auswertung.js.
   Eine Runde = Eintrag in act/<Code> mit g: 'bruch-pizzeria' und
   z: {bereich (1–5, 6 = Dienst), stufe, anzahl, gespielt, punkte, hilfe, bereit, abgebrochen, dauer, nenner, vorgabe, muenzen, laden, liste}.
   Liste je Aufgabe: ber, st (Bereich und Stufe der Aufgabe), f (Aufgabenart), Bruchangaben (z/n, a/b/c/d, M, …),
   ok, v (Versuche), h (Hilfen), e (falsche Eingaben), d (Fehlerarten), k (abgefangene Knöpfe), dienst, zw (Zwillingsaufgabe), p (Punkt, ab 2.1).
   Ab Version 2.1 hat Bereich 1 sechs Stufen (neu: 6 „Zwei Beläge“) und Bereich 2 fünf Stufen (neu: 2 „Gleich fein schneiden“).
   Runden älterer Versionen aus Bereich 2 ab Stufe 2 werden auf die neue Zählung umgerechnet.
   ========================================================================= */
(function () {
  'use strict';
  const SPIEL = 'bruch-pizzeria';
  const BEREICHE = { 1: 'Pizza schneiden', 2: 'Feiner und gröber schneiden', 3: 'Mehr als eine Pizza', 4: 'Lieferstrecke', 5: 'Viele Gäste (Malnehmen)', 6: 'Pizzeria-Dienst' };
  const STUFEN = {
    1: ['Mit Sicherheitsnetz', 'Gerecht geteilt?', 'Selbst belegen', 'Wie viel wurde genascht?', 'Brüche vergleichen', 'Zwei Beläge'],
    2: ['Feiner schneiden', 'Gleich fein schneiden', 'Feiner rechnen', 'Größere Stücke', 'Kürzen rechnen'],
    3: ['Streifen belegen', 'Blech ablesen', 'Mehr als eine Pizza', 'Gemischte Zahlen'],
    4: ['Einordnen', 'Selbst einteilen', 'Bis 2 und 3', 'Ablesen'],
    5: ['Zusammenlegen', 'Bruch von einer Menge', 'Bruch von einem Bruch', 'Rechnen']
  };
  const stufeName = (b, s) => (STUFEN[b] && STUFEN[b][s - 1]) || '';
  const NENNER = [2, 3, 4, 5, 6, 8, 10, 12], NENNER_STD = [2, 3, 4, 6, 8];
  const LADEN = { ofen: 'Küche', werkzeug: 'Werkzeuge', liefer: 'Lieferdienst', rezept: 'Rezepte', belag: 'Beläge', raum: 'Gastraum', boden: 'Boden', baecker: 'Kleidung' };
  const BEREIT = 7, MAXHILFE = 3;   // nächste Stufe ab 7 von 10 Punkten und höchstens 3 Aufgaben mit Hilfe
  const punkteVon = z => +z.punkte || 0;
  const istBereit = z => !z.abgebrochen && (z.bereit != null ? !!z.bereit : punkteVon(z) >= BEREIT && (+z.hilfe || 0) <= MAXHILFE);
  const vKlein = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; };
  // Stufe einer Runde in der Zählung ab Version 2.1
  const stufeVon = r => { const z = r.z || {}, b = +z.bereich, s = +z.stufe || 0; return b === 2 && s >= 2 && vKlein(r.v, '2.1.0') ? s + 1 : s; };

  // Aufgabentypen für die Lehrkraft (zusammengefasst aus den Aufgabenarten f)
  const FAELLE = [
    ['teil', 'Brüche legen und ablesen', 'Pizza, Streifen, Blech, gerecht geteilt?'],
    ['vergleich', 'Brüche vergleichen', 'gleicher Nenner, gleicher Zähler, verschiedene Nenner'],
    ['plus', 'Brüche addieren', 'gleich große Stücke'],
    ['erweitern', 'Erweitern', 'feiner schneiden, auf einen Nenner bringen'],
    ['kuerzen', 'Kürzen', 'Stücke zusammenlegen, vollständig kürzen'],
    ['unecht', 'Mehr als ein Ganzes', 'unechte Brüche, gemischte Zahlen'],
    ['strahl', 'Zahlenstrahl', 'einordnen, einteilen, ablesen'],
    ['mal', 'Malnehmen', 'Bruch mal Zahl, Bruch von einer Menge, Bruch mal Bruch'],
    ['rezept', 'Rezepte im Dienst', 'mehrere Beläge auf einer Pizza']
  ];
  const FALL_VON = { bilden: 'teil', da: 'teil', weg: 'teil', streifen: 'teil', blech: 'teil', detektiv: 'teil', zz: 'vergleich', nn: 'vergleich', gw: 'vergleich', vv: 'vergleich', vglFein: 'vergleich', plus: 'plus',
    feiner: 'erweitern', erwNenner: 'erweitern', kuerzNenner: 'erweitern', kuerzBild: 'kuerzen', kuerzVoll: 'kuerzen', unecht: 'unecht', gemischt: 'unecht',
    strahl: 'strahl', strahlTeilen: 'strahl', strahlGross: 'strahl', strahlAblesen: 'strahl', malGanz: 'mal', malGanzR: 'mal', menge: 'mal', mengeGramm: 'mal', blechMal: 'mal', malBruch: 'mal', rezept: 'rezept' };
  const fall = t => FALL_VON[t.f] || 'teil';
  const ART = { bilden: 'Bruch legen', da: 'Ablesen (noch da)', weg: 'Ablesen (genascht)', streifen: 'Streifen belegen', blech: 'Blech ablesen', detektiv: 'Gerecht geteilt?',
    zz: 'Vergleich, gleicher Zähler', nn: 'Vergleich, gleicher Nenner', gw: 'Vergleich, gleich viel', vv: 'Vergleich, verschiedene Nenner', vglFein: 'Gleich fein schneiden und vergleichen', plus: 'Addieren',
    feiner: 'Feiner schneiden', erwNenner: 'Erweitern', kuerzNenner: 'Kürzen auf Nenner', kuerzBild: 'Stücke zusammenlegen', kuerzVoll: 'Vollständig kürzen', unecht: 'Unechter Bruch', gemischt: 'Gemischte Zahl',
    strahl: 'Zahlenstrahl einordnen', strahlTeilen: 'Zahlenstrahl einteilen', strahlGross: 'Zahlenstrahl bis 2 und 3', strahlAblesen: 'Zahlenstrahl ablesen',
    malGanz: 'Zusammenlegen (Zahl mal Bruch)', malGanzR: 'Zahl mal Bruch', menge: 'Bruch von einer Menge', mengeGramm: 'Bruch von Gramm', blechMal: 'Bruch mal Bruch am Blech', malBruch: 'Bruch mal Bruch', rezept: 'Rezept' };
  // Fehlerarten (d), so wie das Spiel sie an der Eingabe erkennt
  const FEHLER = {
    tausch: 'Zähler und Nenner vertauscht', rest: 'Den Rest gezählt statt der gemeinten Teile', nenner: 'Nenner falsch (Zähler stimmt)', zaehler: 'Zähler falsch (Nenner stimmt)',
    gleichwert: 'Gleichwertigen Bruch statt des verlangten geschrieben', beides: 'Zähler und Nenner falsch', schneiden: 'Falsch geschnitten (Nenner)', belegen: 'Falsch belegt (Zähler)',
    nichtErkannt: 'Gleich große Stücke für ungleich gehalten', ungleichUebersehen: 'Ungleich große Stücke nicht erkannt',
    mehrStuecke: 'Gleicher Zähler: mehr Stücke im Ganzen für mehr gehalten', weniger: 'Gleicher Nenner falsch verglichen', gleich: 'Verschiedene Brüche für gleich gehalten', nichtGleich: 'Gleichwertigkeit nicht erkannt',
    verschieden: 'Verschiedene Nenner falsch verglichen', gleichFalsch: 'Keinen gemeinsamen Nenner gewählt', nurEiner: 'Beim Addieren nur einen Teil gezählt', nennerAddiert: 'Nenner mitaddiert',
    nurNenner: 'Nur den Nenner verändert', addiert: 'Plus statt mal beim Erweitern oder Kürzen', schnitt: 'Falsch feiner geschnitten', gruppeGemischt: 'Gruppen ohne gemeinsamen Teiler gebildet',
    garNicht: 'Nicht gekürzt', nichtVoll: 'Nicht vollständig gekürzt', nurEine: 'Nur Zähler oder Nenner geteilt',
    reihe: 'Nur eine Reihe des Blechs gezählt', alleStuecke: 'Alle Stücke aller Pizzen als Nenner', restZuGross: 'Rest so groß wie ein Ganzes oder größer', ganzeFalsch: 'Ganze falsch bestimmt', restFalsch: 'Reststücke falsch', nurRest: 'Ganze vergessen', ganzeAlsEins: 'Eine ganze Pizza als 1 Stück gezählt',
    teilung: 'Zahlenstrahl falsch eingeteilt', striche: 'Striche statt Sprünge gezählt', stricheNenner: 'Striche statt Sprünge gezählt (Nenner)', alleNenner: 'Sprünge bis zum Ende gezählt (Nenner)', alsZahl: 'Bruch als ganze Zahl eingetragen', rechts: 'Zu weit rechts eingetragen', links: 'Zu weit links eingetragen',
    nennerMal: 'Nenner mitmultipliziert (Zahl mal Bruch)', plus: 'Plus statt mal', nurGeteilt: '„von“: nur geteilt, nicht malgenommen', malGenommen: '„von“: malgenommen statt geteilt', geteiltZaehler: '„von“: durch den Zähler geteilt',
    nurSosse: 'Bruch mal Bruch: nur einen Faktor gezählt', nurKaese: 'Bruch mal Bruch: nur einen Faktor gezählt', feldNenner: 'Felder addiert statt multipliziert', kreuz: 'Über Kreuz multipliziert', nurZaehler: 'Nur den Zähler multipliziert',
    tellerFalsch: 'Falsch verteilt (Nenner)', nehmenFalsch: 'Falsch viele Teile genommen (Zähler)', party: 'Ganze Pizzen falsch bestimmt', querFalsch: 'Quer falsch geschnitten', kaeseFalsch: 'Käse falsch belegt', mehrFalsch: '„Mehr oder weniger?“ falsch eingeschätzt'
  };
  const FOERDER = {
    teil: ['Brüche legen und ablesen', 'Unten: in wie viele gleich große Stücke ist das Ganze geteilt? Oben: wie viele davon sind gemeint? An der Pizza zeigen und zählen lassen.'],
    vergleich: ['Brüche vergleichen', 'Erst gleicher Nenner (mehr Stücke = mehr), dann gleicher Zähler (weniger Stücke im Ganzen = größere Stücke), dann gleich fein schneiden.'],
    plus: ['Brüche addieren', 'Gleich große Stücke werden gezählt: Zähler plus Zähler, der Nenner bleibt. Mit zwei Belägen auf einer Pizza zeigen.'],
    erweitern: ['Erweitern', 'Jedes Stück wird gleich oft geteilt: Zähler und Nenner mal dieselbe Zahl. Es bleibt gleich viel Pizza.'],
    kuerzen: ['Kürzen', 'Immer gleich viele Stücke zusammenlegen: Zähler und Nenner durch dieselbe Zahl. Teiler (2, 3, 5) suchen lassen.'],
    unecht: ['Mehr als ein Ganzes', 'Eine ganze Pizza hat so viele Stücke, wie unten steht. Ganze Pizzen abzählen, den Rest als Bruch schreiben.'],
    strahl: ['Zahlenstrahl', 'Von 0 bis 1 ist ein Ganzes. Sprünge zählen, nicht Striche. Mit dem Teigstreifen über dem Strahl zeigen.'],
    mal: ['Malnehmen mit Brüchen', 'Zahl mal Bruch: nur der Zähler. „von“ heißt: erst teilen, dann malnehmen. Bruch mal Bruch am Blech: Soße längs, Käse quer.'],
    rezept: ['Rezepte', 'Mehrere Beläge: jeder Anteil hat denselben Nenner. Erst schneiden, dann je Belag abzählen.'],
    tausch: ['Zähler und Nenner', 'Vertauscht oben und unten. Merksatz: Unten steht, in wie viele Stücke geteilt ist.'],
    rest: ['Gemeinte Teile zählen', 'Zählt die anderen Teile. Vor dem Zählen fragen: Was ist gemeint – belegt, noch da, gegessen?'],
    ungleichUebersehen: ['Gleich große Stücke', 'Erkennt ungleiche Stücke nicht. Nur gleich große Stücke ergeben einen Bruch. Stücke ausschneiden und vergleichen lassen.'],
    mehrStuecke: ['Gleicher Zähler', 'Hält mehr Stücke im Ganzen für mehr. Zwei Pizzen gleicher Größe in 3 und 8 Stücke schneiden und ein Stück vergleichen.'],
    verschieden: ['Verschiedene Nenner vergleichen', 'Vergleicht ohne gleichen Nenner. Erst beide Brüche gleich fein schneiden (erweitern), dann die Zähler vergleichen.'],
    gleichFalsch: ['Gemeinsamer Nenner', 'Findet keine Zahl, in die beide Nenner passen. Einmaleinsreihen beider Nenner nebeneinander schreiben.'],
    nennerAddiert: ['Nenner bleibt beim Addieren', 'Addiert auch die Nenner. An der Pizza zeigen: Die Stücke werden nicht kleiner, wenn man mehr nimmt.'],
    nurNenner: ['Erweitern: auch der Zähler', 'Ändert nur den Nenner. Beim Feiner-Schneiden wird auch jedes belegte Stück geteilt.'],
    addiert: ['Mal statt plus', 'Rechnet beim Erweitern oder Kürzen plus oder minus. Am Bild zeigen: Jedes Stück wird geteilt.'],
    nichtVoll: ['Vollständig kürzen', 'Hört zu früh auf. Nach jedem Kürzen prüfen: Geht es noch einmal durch 2, 3 oder 5?'],
    ganzeAlsEins: ['Ganze in Stücke umrechnen', 'Zählt eine ganze Pizza als 1 Stück. Eine Pizza hat so viele Stücke, wie unten steht.'],
    striche: ['Sprünge statt Striche', 'Zählt Striche und beginnt bei der 0 mit 1. Die Sprünge mit dem Finger nachfahren lassen.'],
    stricheNenner: ['Sprünge statt Striche', 'Zählt beim Nenner die Striche. Unten steht die Zahl der Sprünge von 0 bis 1.'],
    alsZahl: ['Bruch und ganze Zahl', 'Setzt 3/4 auf die 3. Ein Sprung ist nur ein Teil des Weges von 0 bis 1.'],
    nennerMal: ['Zahl mal Bruch', 'Nimmt auch den Nenner mal. Die Stücke bleiben gleich groß, nur ihre Anzahl wächst.'],
    malGenommen: ['„von“ heißt teilen, dann mal', '3/4 von 12: erst 12 : 4, dann mal 3. Mit Tellern verteilen lassen.'],
    kreuz: ['Bruch mal Bruch', 'Rechnet über Kreuz. Zähler mal Zähler, Nenner mal Nenner – am Blech zeigen.']
  };
  const NAME = k => (FOERDER[k] && FOERDER[k][0]) || FEHLER[k] || k;

  function leer() { return { runden: [], aufgaben: 0, ohne: 0, punkte: 0, hilfe: 0, hilfen: 0, best: {}, bereit: {}, stufen: {}, fall: {}, fallF: {}, art: {}, artF: {}, nen: {}, nenF: {}, rf: {}, rfA: {}, fehlerAufg: [], zuletzt: 0, dauer: 0, letzte: null, muenzen: 0, dienst: 0 }; }
  // Nenner einer Aufgabe (beim Vergleich beide)
  const zahlenAus = x => typeof x === 'string' && /^\d+\/\d+$/.test(x) ? [+x.split('/')[1]] : [];
  function nennerVon(t) {
    if (t.f === 'blechMal' || t.f === 'malBruch') return [+t.b, +t.d].filter(Boolean);
    if (typeof t.a === 'string') return zahlenAus(t.a).concat(zahlenAus(t.b));
    return [+t.n].filter(Boolean);
  }
  const istPunkt = t => t.p != null ? !!t.p : !!t.ok && (t.v || 1) === 1;
  function auswerten(liste) {
    const a = leer();
    liste.filter(r => r && r.g === SPIEL).sort((x, y) => y.t - x.t).forEach(r => {
      const z = r.z || {}, b = +z.bereich || 0, st = stufeVon(r), key = b + '-' + st;
      a.runden.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0; a.muenzen += +z.muenzen || 0;
      if (!a.letzte) a.letzte = { b, s: st };
      if (b === 6) a.dienst++;
      if (b >= 1 && b <= 5 && st) { a.stufen[key] = (a.stufen[key] || 0) + 1; if (!z.abgebrochen) a.best[key] = Math.max(a.best[key] || 0, punkteVon(z)); if (istBereit(z)) a.bereit[key] = true; }
      (z.liste || []).forEach(t => {
        const fa = fall(t), erst = istPunkt(t), falsch = !t.ok || (t.v || 1) > 1;
        a.aufgaben++; if (erst) a.punkte++; if (!falsch && !t.h) a.ohne++; if (t.h || falsch) { a.hilfe++; a.hilfen += +t.h || 0; }
        a.fall[fa] = (a.fall[fa] || 0) + 1; if (falsch) a.fallF[fa] = (a.fallF[fa] || 0) + 1;
        a.art[t.f] = (a.art[t.f] || 0) + 1; if (falsch) a.artF[t.f] = (a.artF[t.f] || 0) + 1;
        nennerVon(t).forEach(n => { a.nen[n] = (a.nen[n] || 0) + 1; if (falsch || t.h) a.nenF[n] = (a.nenF[n] || 0) + 1; });
        (t.d || []).forEach(d => { a.rf[d] = (a.rf[d] || 0) + 1; });
        Array.from(new Set(t.d || [])).forEach(d => { a.rfA[d] = (a.rfA[d] || 0) + 1; });
        if (falsch || t.h) a.fehlerAufg.push(Object.assign({ t: r.t, bereich: b, stufe: st }, t));
      });
    });
    return a;
  }
  // Empfehlung wie im Spiel: je Bereich eine Stufe über der höchsten, in der eine Runde „bereit“ war
  const anzahl = b => (STUFEN[b] || []).length;
  const empfohlen = (a, b) => { let hi = 0; Object.keys(a.bereit).forEach(k => { const [x, s] = k.split('-').map(Number); if (x === b) hi = Math.max(hi, s); }); return Math.min(hi + 1, anzahl(b) || 1); };
  const geschafft = a => Object.keys(a.bereit).length;
  const STUFEN_GESAMT = [1, 2, 3, 4, 5].reduce((n, b) => n + anzahl(b), 0);

  // Förderhinweise: Aufgabentyp mit mind. 2 Fehlern und 30 % Fehlerquote; Fehlerarten ab 2 Aufgaben
  function hinweise(a) {
    const h = [];
    if (!a || !a.aufgaben) return h;
    FAELLE.forEach(([k]) => { const n = a.fallF[k] || 0, m = a.fall[k] || 0; if (n >= 2 && n / m >= 0.3) h.push({ k, n, von: m, w: n / m + 0.1 }); });
    Object.keys(FEHLER).forEach(k => { const n = a.rfA[k] || 0; if (n >= 2 && k !== 'beides') h.push({ k, n, w: n / a.aufgaben + (FOERDER[k] ? 0.05 : 0), mal: true }); });
    h.sort((x, y) => y.w - x.w);
    return h.slice(0, 3);
  }
  const hinweisTxt = (x, kurz) => x.mal ? 'bei ' + x.n + ' Aufgaben' : x.n + ' von ' + x.von + (kurz ? '' : ' Aufgaben');
  const foerderText = k => (FOERDER[k] && FOERDER[k][1]) || 'Kommt wiederholt vor. Die Aufgabe mit dem Kind am Bild besprechen.';

  /* Kurzfassung je Kind für Übersichten (Zeile mit Stand und genau einem Hinweis).
     a = auswerten(Runden im Zeitraum). Liefert null, wenn im Zeitraum nicht gespielt. */
  function ueberblick(a) {
    if (!a || !a.runden.length) return null;
    const l = a.letzte || { b: 0, s: 0 }, key = l.b + '-' + l.s, h = hinweise(a)[0];
    const pos = l.b === 6 ? 'Pizzeria-Dienst' : 'Bereich ' + l.b + ' · Stufe ' + l.s;
    const e = l.b >= 1 && l.b <= 5 ? empfohlen(a, l.b) : 0;
    return { n: a.runden.length, bereich: l.b, stufe: l.s, pos, stufeName: l.b === 6 ? 'gemischte Aufträge' : stufeName(l.b, l.s), punkte: a.best[key] || 0, bereit: !!a.bereit[key], geschafft: geschafft(a),
      aufgaben: a.aufgaben, ohne: a.ohne, zuletzt: a.zuletzt,
      hinweis: h ? { t: NAME(h.k) + ' · ' + hinweisTxt(h, true), k: 'warn' } : e > l.s && a.bereit[key] ? { t: 'bereit für Stufe ' + e, k: 'ok' } : { t: '', k: '' } };
  }
  // Vorgabe als Text (ohne Vorgabe: Halbe bis Achtel, alle Bereiche, Laden mit allen Abteilungen)
  const vgText = v => {
    v = v || {};
    const n = Array.isArray(v.nenner) && v.nenner.length ? v.nenner : NENNER_STD, b = Array.isArray(v.bereiche) && v.bereiche.length ? v.bereiche.map(Number) : [1, 2, 3, 4, 5, 6];
    const k = Array.isArray(v.ladenKat) && v.ladenKat.length && v.ladenKat.length < Object.keys(LADEN).length ? v.ladenKat : null, df = Array.isArray(v.dienstFrei) ? v.dienstFrei : [];
    return 'Nenner ' + n.join(', ') + ' · ' + (b.length === 6 ? 'alle Bereiche' : 'Bereiche ' + b.map(x => x === 6 ? 'Dienst' : x).join(', '))
      + (v.laden === false ? ' · ohne Laden' : k ? ' · Laden: ' + k.map(x => LADEN[x] || x).join(', ') : '')
      + (df.length ? ' · im Dienst frei: Bereich ' + df.join(', ') : '');
  };
  window.BPAuswertung = { SPIEL, BEREICHE, STUFEN, stufeName, anzahl, STUFEN_GESAMT, NENNER, NENNER_STD, LADEN, BEREIT, MAXHILFE, punkteVon, istBereit, stufeVon, FAELLE, FALL_VON, ART, FEHLER, FOERDER, NAME, foerderText, fall, leer, auswerten, empfohlen, geschafft, hinweise, hinweisTxt, ueberblick, vgText };
})();
