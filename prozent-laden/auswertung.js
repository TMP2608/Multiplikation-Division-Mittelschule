/* =========================================================================
   Prozent-Laden – Auswertung der Runden (gemeinsam für prozent-laden/lehrkraft.html
   und die Übersicht der Lernplattform). Aufbau wie bruch-pizzeria/auswertung.js.
   Eine Runde = Eintrag in act/<Code> mit g: 'prozent-laden' und
   z: {stufe, anzahl, gespielt, punkte, hilfe, bereit, abgebrochen, dauer, zahlen, vorgabe, liste}.
   z (ab Version 2) zusätzlich: bereich (W, G, p; ab Version 3 auch M = Mischrunde), wege (freie Wege).
   Vorgabe stufen: freie Stufen (ab Version 3.1). Die Schreibweise W/P gilt für die ganze Klasse: Vorgabe 'prozent-laden-klasse' = {zeichen}.
   Ab Version 3: Weg s = Prozentstreifen, je Aufgabe m = 1 (aus einer Mischrunde), Fehlerarten gesucht, zuordnen (auch im Satz), schaetzen.
   Ab Version 4: Aufgaben immer gemischt (bereich = M); gesucht = Karte in die falsche Spalte (gegeben/gesucht) gezogen,
   zuordnen = Wert zum falschen Buchstaben gezogen oder im Werkzeug an die falsche Stelle gesetzt. Schätzen gibt es nicht mehr.
   Liste je Aufgabe: b (Bereich), w (Weg d = Dreisatz, f = Formel, k = Faktor), c (Situation), G, p, ok, v (Prüfversuche),
   h (Hilfen), d (Fehlerarten), ww (Wegwechsel). Runden der Version 1 (f, e, k) werden weiter gelesen.
   ========================================================================= */
(function () {
  'use strict';
  const SPIEL = 'prozent-laden';
  const STUFEN = ['', 'Mit Sicherheitsnetz', 'Zuordnen und rechnen', 'Selbst aufbauen', 'Sachaufgaben'];
  const WEGE = { d: 'Dreisatz', f: 'Formel', k: 'Faktor', s: 'Prozentstreifen' }, BEREICHE = { W: 'Prozentwert', G: 'Grundwert', p: 'Prozentsatz' };
  const BEREICHE_ALLE = Object.assign({ M: 'gemischt' }, BEREICHE);   // Anzeige der gespielten Runde (M = Mischrunde)
  const BEREIT = 7, MAXHILFE = 3;   // nächste Stufe ab 7 von 10 Punkten und höchstens 3 Aufgaben mit Hilfe
  const ZAHLEN = ['leicht', 'mittel', 'schwer'];
  const ZW = { leicht: 'leicht (10, 20, 25, 50, 75 %)', mittel: 'mittel (Prozentsätze in 5er-Schritten)', schwer: 'schwer (alle Prozentsätze, auch Cent)' };
  const punkteVon = z => +z.punkte || 0;
  const istBereit = z => !z.abgebrochen && (z.bereit != null ? !!z.bereit : punkteVon(z) >= BEREIT && (+z.hilfe || 0) <= MAXHILFE);
  // Bereiche (gesuchte Größe)
  const FAELLE = [
    ['W', 'Prozentwert gesucht', 'z. B. 25 % von 80 €'],
    ['G', 'Grundwert gesucht', 'z. B. 25 % sind 20 €'],
    ['p', 'Prozentsatz gesucht', 'z. B. 20 € von 80 €']
  ];
  const fall = t => t.b || String(t.f || 'W').slice(-1);
  const RECHEN = {
    schritt: 'Dreisatz: rechts nicht das Gleiche gerechnet wie links',
    richtung: 'Umgekehrt gerechnet (mal statt geteilt oder umgekehrt)',
    zwischen: 'Ungeeigneter Zwischenschritt im Dreisatz',
    faktor: 'Prozent nicht richtig als Faktor geschrieben (z. B. 25 statt 0,25)',
    rechenart: 'Falsches Rechenzeichen beim Faktor',
    kehr: 'Ganzes durch Teil statt Teil durch Ganzes',
    rest: 'Rest bis 100 % statt Prozentsatz',
    rechnen: 'Verrechnet',
    schaetzen: 'Falsch geschätzt (nur bis Version 3)',
    rRest: 'Rest statt Teil (Version 1)', formel: 'Falsch herum gerechnet (Version 1)', eMinus: 'Prozent und Euro verrechnet (Version 1)', aufschlag: 'Rabatt auf den neuen Preis bezogen (Version 1)'
  };
  const EINSTELLEN = {
    zuordnen: 'Werte falsch zugeordnet (G, p, W verwechselt)',
    formelwahl: 'Im Formel-Dreieck das Falsche als gesucht gewählt',
    gesucht: 'Gegeben und gesucht verwechselt',
    zTausch: 'Grundwert und Prozentwert verwechselt (Version 1)', zEinheit: 'Prozent und Euro vertauscht (Version 1)', zGesucht: 'Gesuchtes nicht erkannt (Version 1)', zRest: 'Rest beim neuen Preis (Version 1)', zSchieben: 'Schieber falsch gesetzt (Version 1)'
  };
  const FOERDER = {
    W: ['Prozentwert berechnen', 'Mit dem Dreisatz: 100 % sind der Grundwert. Über einen passenden Zwischenschritt (1 %, 5 %, 10 % …) zum Prozentsatz.'],
    G: ['Grundwert berechnen', 'Der bekannte Wert ist nur ein Teil. Im Dreisatz vom Prozentsatz über einen Zwischenschritt auf 100 %.'],
    p: ['Prozentsatz berechnen', 'Teil durch Ganzes. Im Dreisatz: Wie oft passt der Wert für 1 % in den Prozentwert?'],
    schritt: ['Dreisatz: beide Seiten', 'Rechnet links und rechts verschieden. Die Pfeile laut lesen lassen: „Links durch 100, also rechts auch durch 100.“'],
    richtung: ['Mal oder geteilt?', 'Rechnet in die falsche Richtung. Vor dem Rechnen schätzen lassen: Wird der Wert größer oder kleiner?'],
    zwischen: ['Zwischenschritt wählen', 'Wählt keinen sinnvollen Zwischenschritt. 1 % geht immer; bei 25 % oder 75 % lohnt sich 25 %, bei 30 % lohnt sich 10 %.'],
    faktor: ['Prozent als Faktor', 'Schreibt 25 % als 25 statt 0,25. Üben: Prozent : 100, das Komma rückt um zwei Stellen nach links.'],
    rechenart: ['Faktor: mal oder geteilt?', 'Wählt beim Faktor das falsche Rechenzeichen. Klären: Vom Ganzen zum Teil mal Faktor, vom Teil zum Ganzen geteilt durch den Faktor.'],
    kehr: ['Teil durch Ganzes', 'Teilt das Ganze durch den Teil. Merksatz: Prozentsatz = Prozentwert : Grundwert. Mit 50 % prüfen lassen.'],
    rest: ['Prozentsatz und Rest', 'Gibt den Rest bis 100 % an. Klären, welcher Teil gefragt ist.'],
    rechnen: ['Rechnen', 'Wählt den richtigen Weg, verrechnet sich aber. Rechnen mit 10 und 100 (Komma verschieben) üben oder den Rechner freischalten.'],
    zuordnen: ['G, p und W erkennen', 'Ordnet die Werte dem falschen Buchstaben zu. Im Text G, p und W markieren lassen: Was ist das Ganze (100 %)?'],
    gesucht: ['Gegeben und gesucht', 'Verwechselt, was gegeben und was gesucht ist. Die Frage lesen lassen: Was steht schon im Text, wonach wird gefragt?'],
    schaetzen: ['Schätzen', 'Schätzt falsch. Klären: 50 % ist die Hälfte, der Teil ist immer kleiner als das Ganze.'],
    formelwahl: ['Gesuchte Größe erkennen', 'Wählt im Dreieck das Falsche als gesucht. Die Frage unterstreichen und mit G, p oder W beschriften lassen.'],
    rRest: ['Teil und Rest unterscheiden', 'Verwechselt den Rabatt mit dem, was noch gezahlt wird.'],
    formel: ['Grundwert und Prozentwert', 'Rechnet falsch herum. Vor dem Rechnen fragen: Was ist das Ganze (100 %)?'],
    eMinus: ['Prozent und Euro trennen', 'Rechnet Prozent und Euro direkt miteinander.'],
    aufschlag: ['Bezugsgröße beim Rabatt', 'Der Rabatt bezieht sich immer auf den Preis vorher.'],
    zTausch: ['Grundwert und Prozentwert zuordnen', 'Hält den Teil für das Ganze (oder umgekehrt).'],
    zEinheit: ['Prozent und Euro', 'Vertauscht Prozent und Euro.'],
    zGesucht: ['Gesuchte Größe erkennen', 'Erkennt nicht, was gefragt ist.'],
    zRest: ['Rest beim neuen Preis', 'Neuer Preis = 100 % − Rabatt.'],
    zSchieben: ['Prozentstreifen nutzen', 'Setzt den Schieber falsch.']
  };

  function leer() { return { ab: { W: { best: {}, bereit: {} }, G: { best: {}, bereit: {} }, p: { best: {}, bereit: {} } }, laden: { schichten: 0, kunden: 0, ok: 0, gr: null }, werkstatt: null, runden: [], aufgaben: 0, ohne: 0, punkte: 0, hilfe: 0, hilfen: 0, bereit: {}, fall: {}, fallF: {}, weg: {}, wegF: {}, nen: {}, nenF: {}, rf: {}, rfA: {}, kf: {}, kfA: {}, fehlerAufg: [], zuletzt: 0, dauer: 0, best: {}, stufen: {} }; }
  // Nenner einer Aufgabe (beim Vergleich beide)
  const nennerVon = () => [];
  function auswerten(liste) {
    const a = leer();
    liste.filter(r => r && r.g === SPIEL).sort((x, y) => y.t - x.t).forEach(r => {
      const z = r.z || {}, laden = z.ort === 'laden', st = laden ? 0 : +z.stufe || 0;
      if (z.ort === 'werkstatt') { if (!a.werkstatt && Array.isArray(z.werkstatt)) a.werkstatt = z.werkstatt.slice(); a.zuletzt = Math.max(a.zuletzt, r.t || 0); return; }   // Werkstatt: nur der Stand des Hefts
      a.runden.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0;
      /* Ab 5.0 (Prozent-Welt): Abteilungen W, G, p mit eigenen Stufen, Schichten im Laden, Stationen der Werkstatt */
      if (!a.werkstatt && Array.isArray(z.werkstatt)) a.werkstatt = z.werkstatt.slice();
      if (laden) { a.laden.schichten++; if (!a.laden.gr && z.gr) a.laden.gr = z.gr; (z.liste || []).forEach(t => { a.laden.kunden++; if (t.ok && (t.v || 1) === 1 && !t.h) a.laden.ok++; }); }
      else if (z.ort === 'abteilung' && a.ab[z.bereich] && st) { const A = a.ab[z.bereich]; if (!z.abgebrochen) A.best[st] = Math.max(A.best[st] || 0, punkteVon(z)); if (istBereit(z)) A.bereit[st] = true; }
      if (st) { a.stufen[st] = (a.stufen[st] || 0) + 1; if (!z.abgebrochen) a.best[st] = Math.max(a.best[st] || 0, punkteVon(z)); if (istBereit(z)) a.bereit[st] = true; }
      (z.liste || []).forEach(t => {
        const fa = fall(t), erst = !!t.ok && (t.v || 1) === 1, falsch = !erst;
        a.aufgaben++; if (erst) a.punkte++; if (erst && !t.h) a.ohne++; if (t.h || (t.v || 1) > 1) { a.hilfe++; a.hilfen += +t.h || 0; }
        a.fall[fa] = (a.fall[fa] || 0) + 1; if (falsch) a.fallF[fa] = (a.fallF[fa] || 0) + 1;
        nennerVon(t).forEach(n => { a.nen[n] = (a.nen[n] || 0) + 1; if (falsch || t.h) a.nenF[n] = (a.nenF[n] || 0) + 1; });
        if (t.w) { a.weg[t.w] = (a.weg[t.w] || 0) + 1; if (falsch || t.h) a.wegF[t.w] = (a.wegF[t.w] || 0) + 1; }
        (t.d || []).forEach(d => { if (EINSTELLEN[d]) a.kf[d] = (a.kf[d] || 0) + 1; else a.rf[d] = (a.rf[d] || 0) + 1; });
        Array.from(new Set(t.d || [])).forEach(d => { if (EINSTELLEN[d]) a.kfA[d] = (a.kfA[d] || 0) + 1; else a.rfA[d] = (a.rfA[d] || 0) + 1; });
        Object.entries(t.k || {}).forEach(([k, n]) => { a.kf[k] = (a.kf[k] || 0) + (+n || 0); a.kfA[k] = (a.kfA[k] || 0) + 1; });
        if (falsch || t.h || (t.d && t.d.length) || (t.k && Object.keys(t.k).length)) a.fehlerAufg.push(Object.assign({ t: r.t, stufe: st }, t));
      });
    });
    return a;
  }
  const hoechste = a => { const s = Object.keys(a.stufen).map(Number); return s.length ? Math.max(...s) : 0; };
  // Empfehlung wie im Spiel: eine Stufe über der höchsten, in der eine Runde „bereit“ war
  const empfohlen = a => { let hi = 0; Object.keys(a.bereit).forEach(s => { hi = Math.max(hi, +s); }); return Math.min(hi + 1, 4); };

  // Förderhinweise: Aufgabentyp mit mind. 2 Fehlern und 30 % Fehlerquote; Fehlerarten und Einstellfehler ab 2 Aufgaben
  function hinweise(a) {
    const h = [];
    if (!a || !a.aufgaben) return h;
    FAELLE.forEach(([k]) => { const n = a.fallF[k] || 0, m = a.fall[k] || 0; if (n >= 2 && n / m >= 0.3) h.push({ k, n, von: m, w: n / m + 0.1 }); });
    Object.keys(RECHEN).forEach(k => { const n = a.rfA[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben + 0.05, mal: true }); });
    Object.keys(EINSTELLEN).forEach(k => { const n = a.kfA[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben, mal: true }); });
    h.sort((x, y) => y.w - x.w);
    return h.slice(0, 3);
  }
  const hinweisTxt = (x, kurz) => x.mal ? 'bei ' + x.n + ' Aufgaben' : x.n + ' von ' + x.von + (kurz ? '' : ' Aufgaben');

  /* Kurzfassung je Kind für Übersichten (Zeile mit Stand und genau einem Hinweis).
     a = auswerten(Runden im Zeitraum). Liefert null, wenn im Zeitraum nicht gespielt. */
  function ueberblick(a) {
    if (!a || !a.runden.length) return null;
    const hs = hoechste(a), e = empfohlen(a), b = a.best[hs] || 0, h = hinweise(a)[0];
    return { n: a.runden.length, stufe: hs, punkte: b, bereit: !!a.bereit[hs], stufeName: STUFEN[hs] || '', aufgaben: a.aufgaben, ohne: a.ohne, zuletzt: a.zuletzt,
      hinweis: h ? { t: FOERDER[h.k][0] + ' · ' + hinweisTxt(h, true), k: 'warn' } : e > hs ? { t: 'bereit für Stufe ' + e, k: 'ok' } : { t: '', k: '' } };
  }
  const zahlenText = z => ZW[z] || ZW.leicht;
  // Vorgabe als Text: Zahlen, Wege, Bereiche, Rechner (ohne Vorgabe: leicht, nur Dreisatz, alle Bereiche, kein Rechner)
  const LADEN = { an: 'Laden öffnet ab Stufe 2', aus: 'Laden geschlossen', direkt: 'Laden sofort offen' };
  const vgText = v => vgTextAlt(v) + (v && v.laden && v.laden !== 'an' ? ' · ' + LADEN[v.laden] : '') + (v && v.stufenOffen ? ' · alle Stufen offen' : '');
  const vgTextAlt = v => { v = v || {}; const w = (v.wege && v.wege.length ? v.wege : ['d']).map(x => WEGE[x]).filter(Boolean), b = (v.bereiche && v.bereiche.length ? v.bereiche : ['W', 'G', 'p']);
    return zahlenText(v.zahlen) + ' · Wege: ' + w.join(', ') + ' · ' + (b.length === 3 ? 'alle Bereiche' : 'gesucht: ' + b.map(x => BEREICHE[x]).join(', ')) + (Array.isArray(v.stufen) && v.stufen.length && v.stufen.length < 4 ? ' · Stufen ' + v.stufen.join(', ') : ''); };
  window.PLAuswertung = { LADEN, SPIEL, STUFEN, WEGE, BEREICHE, BEREICHE_ALLE, vgText, BEREIT, MAXHILFE, ZAHLEN, ZW, punkteVon, istBereit, FAELLE, RECHEN, EINSTELLEN, FOERDER, fall, leer, auswerten, hoechste, empfohlen, hinweise, hinweisTxt, ueberblick, zahlenText };
})();
