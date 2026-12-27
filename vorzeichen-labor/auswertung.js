/* =========================================================================
   Vorzeichen-Labor – Auswertung der Runden (gemeinsam für vorzeichen-labor/lehrkraft.html
   und die Übersicht der Lernplattform). Bezeichnungen, Stufen, Förderhinweise.
   Eine Runde = Eintrag in act/<Code> mit g: 'vorzeichen-labor' und
   z: {stufe, anzahl, gespielt, punkte, hilfe, bereit, abgebrochen, dauer, liste, regel}.
   regel (ab 2.0, nur Stufe 2): {gleich, versch} = Regel beim ersten Antippen richtig.
   muster (ab 3.0, nur Stufe 2): {a, f1, f2} = Muster-Reihe: (a)·(−1) bzw. (a)·(−2) beim ersten Antippen richtig.
   Ab 3.0 in der Liste: vh = Vorhersage (Stufe 2, zählt als erste Eingabe), tausch = 1 bei Tauschaufgaben (zwei Monster).
   Liste je Aufgabe: a, b (Faktoren), r (Ergebnis), ok (am Ende gelöst; ab Version 1.2 immer true, weil bis zur Lösung gespielt wird), v (Versuche), h (Hilfen),
   e (falsche Eingaben), d (Fehlerarten: vz, add (ab 2.0: plus statt mal gerechnet), eins, beides), k (falsch eingestellt: blick, lauf, zahl).
   Ab 2.0 kommen auch Aufgaben mit 1 oder −1 als Faktor vor (ab Stufe 2).
   Ab 3.4: eintr = Regel selbst in die Tafel eingetragen (true = gleich richtig), z.probe = Tausch-Probe am Ende von Stufe 2 {a, b, v, h},
   muster jetzt mit Vorhersage auf dem Zahlenstrahl. Stufe 5 „Drei Zahlen“: c (dritter Faktor), weg (schritt | zaehlen), z1 (Zwischenergebnis gleich richtig).
   ========================================================================= */
(function () {
  'use strict';
  const SPIEL = 'vorzeichen-labor';
  const STUFEN = ['', 'Mit Sicherheitsnetz', 'Selbst einstellen', 'Rechnen und prüfen', 'Ohne Monster', 'Drei Zahlen'];
  const BEREIT = 7, MAXHILFE = 3;   // nächste Stufe ab 7 von 10 Punkten und höchstens 3 Aufgaben mit Hilfe
  const punkteVon = z => +z.punkte || 0;
  const istBereit = z => !z.abgebrochen && (z.bereit != null ? !!z.bereit : punkteVon(z) >= BEREIT && (+z.hilfe || 0) <= MAXHILFE);
  // die vier Aufgabentypen nach den Vorzeichen der beiden Faktoren
  const FAELLE = [
    ['pp', '(+) · (+)', 'rechts schauen, vorwärts springen: Ergebnis positiv'],
    ['np', '(−) · (+)', 'links schauen, vorwärts springen: Ergebnis negativ'],
    ['pn', '(+) · (−)', 'rechts schauen, rückwärts springen: Ergebnis negativ'],
    ['nn', '(−) · (−)', 'links schauen, rückwärts springen: Ergebnis positiv']
  ];
  const fall = t => (t.a < 0 ? 'n' : 'p') + (t.b < 0 ? 'n' : 'p');
  const RECHEN = { vz: 'Zahl richtig, Vorzeichen falsch', add: 'Plus statt mal gerechnet', eins: 'Vorzeichen richtig, Zahl falsch', beides: 'Vorzeichen und Zahl falsch' };
  const EINSTELLEN = { blick: 'Blickrichtung falsch eingestellt (erste Zahl)', lauf: 'Laufrichtung falsch eingestellt (zweite Zahl)', zahl: 'Sprunglänge oder Anzahl falsch eingestellt' };
  const FOERDER = {
    pp: ['Plus mal Plus: (+) · (+)', 'Fehler schon ohne negative Zahlen. Zuerst das Einmaleins prüfen. In Stufe 1 das Monster nach rechts schauen und vorwärts springen lassen.'],
    np: ['Minus mal Plus: (−) · (+)', 'Das Monster schaut nach links und springt vorwärts, also nach links ins Minus. In Stufe 1 oder 2 einstellen und beobachten lassen.'],
    pn: ['Plus mal Minus: (+) · (−)', 'Das Monster schaut nach rechts und springt rückwärts, also nach links ins Minus. Auf das Warnlicht beim Rückwärtsspringen achten lassen.'],
    nn: ['Minus mal Minus: (−) · (−)', 'Das Monster schaut nach links und springt rückwärts, also nach rechts ins Plus. Vor dem Rechnen fragen: „Wohin schaut es? Springt es vor oder zurück?“ Danach in Stufe 3 erst rechnen, dann prüfen.'],
    vz: ['Vorzeichen des Ergebnisses', 'Die Zahl stimmt, das Vorzeichen nicht. Vor der Eingabe fragen: „Landet das Monster links oder rechts von 0?“'],
    add: ['Plus statt mal', 'Addiert die Zahlen, z. B. (−3) · (−4) = −7. Am Monster zeigen: 4-mal springen, jedes Mal 3 weit. Mal heißt: wie oft · wie weit.'],
    eins: ['Einmaleins', 'Das Vorzeichen stimmt, die Zahl nicht. Einmaleins wiederholen. In Stufe 1 oder 2 die Sprünge am Zahlenstrahl mitzählen lassen.'],
    beides: ['Vorzeichen und Zahl', 'Vorzeichen und Zahl sind falsch. Zurück in Stufe 1 oder 2 und jede Aufgabe mit dem Monster einstellen lassen.'],
    blick: ['Blickrichtung (erste Zahl)', 'Stellt die Blickrichtung falsch ein. Merksatz: + heißt nach rechts schauen, − heißt nach links schauen.'],
    lauf: ['Laufrichtung (zweite Zahl)', 'Stellt die Laufrichtung falsch ein. Merksatz: + heißt vorwärts, − heißt rückwärts.'],
    zahl: ['Sprunglänge und Anzahl', 'Stellt Sprunglänge oder Anzahl falsch ein. Die erste Zahl sagt, wie weit ein Sprung ist, die zweite, wie oft das Monster springt.'],
    muster: ['Muster-Reihe', 'Hat die Reihe (a) · 1, (a) · 0, (a) · (−1) … nicht gleich fortgesetzt. Am Zahlenstrahl zeigen: Das Ergebnis wird jedes Mal um gleich viel größer, auch nach der 0.'],
    eintr: ['Regel eintragen', 'Hat eine neue Regel nicht gleich richtig in die Regel-Tafel eingetragen. Am Monster fragen: „Steht es links oder rechts von 0?“ Links ist minus, rechts ist plus.'],
    drei: ['Drei Zahlen', 'Fehler bei Aufgaben mit drei Zahlen (Stufe 5). Schritt für Schritt rechnen lassen: erst die ersten zwei Zahlen, dann mal die dritte. Danach die Minus zählen: gerade Anzahl ergibt plus, ungerade ergibt minus.'],
    regel: ['Vorzeichenregel', 'Hat am Ende von Stufe 2 die Regel nicht gleich gefunden. Mit der Regel-Tafel besprechen: gleiche Vorzeichen ergeben plus, verschiedene ergeben minus.']
  };

  function leer() { return { runden: [], aufgaben: 0, ohne: 0, punkte: 0, hilfe: 0, hilfen: 0, bereit: {}, fall: {}, fallF: {}, rf: {}, rfA: {}, kf: {}, kfA: {}, fehlerAufg: [], zuletzt: 0, dauer: 0, best: {}, stufen: {}, regelN: 0, regelF: 0, musterN: 0, musterF: 0 }; }
  function auswerten(liste) {
    const a = leer();
    liste.filter(r => r && r.g === SPIEL).sort((x, y) => y.t - x.t).forEach(r => {
      const z = r.z || {}, st = +z.stufe || 0;
      a.runden.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0;
      if (z.regel) { a.regelN++; if (!z.regel.gleich || !z.regel.versch) a.regelF++; }
      if (z.muster) { a.musterN++; if (!z.muster.f1 || !z.muster.f2) a.musterF++; }
      if (st) { a.stufen[st] = (a.stufen[st] || 0) + 1; if (!z.abgebrochen) a.best[st] = Math.max(a.best[st] || 0, punkteVon(z)); if (istBereit(z)) a.bereit[st] = true; }
      (z.liste || []).forEach(t => {
        const fa = fall(t), erst = !!t.ok && (t.v || 1) === 1, falsch = !erst, drei = t.c != null;
        a.aufgaben++; if (erst) a.punkte++; if (erst && !t.h) a.ohne++; if (t.h || (t.v || 1) > 1) { a.hilfe++; a.hilfen += +t.h || 0; }
        if (t.eintr === false) a.eintrF = (a.eintrF || 0) + 1;
        if (drei) { a.dreiN = (a.dreiN || 0) + 1; if (falsch) a.dreiF = (a.dreiF || 0) + 1; }
        else { a.fall[fa] = (a.fall[fa] || 0) + 1; if (falsch) a.fallF[fa] = (a.fallF[fa] || 0) + 1; }
        (t.d || []).forEach(d => { a.rf[d] = (a.rf[d] || 0) + 1; });
        Array.from(new Set(t.d || [])).forEach(d => { a.rfA[d] = (a.rfA[d] || 0) + 1; });
        Object.entries(t.k || {}).forEach(([k, n]) => { a.kf[k] = (a.kf[k] || 0) + (+n || 0); a.kfA[k] = (a.kfA[k] || 0) + 1; });
        if (falsch || t.h || (t.k && Object.keys(t.k).length)) a.fehlerAufg.push(Object.assign({ t: r.t, stufe: st }, t));
      });
    });
    return a;
  }
  const hoechste = a => { const s = Object.keys(a.stufen).map(Number); return s.length ? Math.max(...s) : 0; };
  // Empfehlung wie im Spiel: eine Stufe über der höchsten, in der eine Runde „bereit“ war
  const empfohlen = a => { let hi = 0; Object.keys(a.bereit).forEach(s => { hi = Math.max(hi, +s); }); return Math.min(hi + 1, 5); };

  // Förderhinweise: Aufgabentyp mit mind. 2 Fehlern und 30 % Fehlerquote; Fehlerarten und Einstellfehler ab 2 Aufgaben
  function hinweise(a) {
    const h = [];
    if (!a || !a.aufgaben) return h;
    FAELLE.forEach(([k]) => { const n = a.fallF[k] || 0, m = a.fall[k] || 0; if (n >= 2 && n / m >= 0.3) h.push({ k, n, von: m, w: n / m + 0.1 }); });
    ['vz', 'add', 'eins', 'beides'].forEach(k => { const n = a.rfA[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben + 0.05, mal: true }); });
    ['blick', 'lauf', 'zahl'].forEach(k => { const n = a.kfA[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben, mal: true }); });
    if ((a.eintrF || 0) >= 2) h.push({ k: 'eintr', n: a.eintrF, w: 0.15, mal: true });
    if ((a.dreiF || 0) >= 2 && a.dreiF / a.dreiN >= 0.3) h.push({ k: 'drei', n: a.dreiF, von: a.dreiN, w: a.dreiF / a.dreiN + 0.1 });
    if (a.regelF >= 2) h.push({ k: 'regel', n: a.regelF, w: 0.2, mal: true, runden: true });
    if (a.musterF >= 2) h.push({ k: 'muster', n: a.musterF, w: 0.2, mal: true, runden: true });
    h.sort((x, y) => y.w - x.w);
    return h.slice(0, 3);
  }
  const hinweisTxt = (x, kurz) => x.runden ? 'in ' + x.n + ' Runden' : x.mal ? 'bei ' + x.n + ' Aufgaben' : x.n + ' von ' + x.von + (kurz ? '' : ' Aufgaben');

  /* Kurzfassung je Kind für Übersichten (Zeile mit Stand und genau einem Hinweis).
     a = auswerten(Runden im Zeitraum). Liefert null, wenn im Zeitraum nicht gespielt. */
  function ueberblick(a) {
    if (!a || !a.runden.length) return null;
    const hs = hoechste(a), e = empfohlen(a), b = a.best[hs] || 0, h = hinweise(a)[0];
    return { n: a.runden.length, stufe: hs, punkte: b, bereit: !!a.bereit[hs], stufeName: STUFEN[hs] || '', aufgaben: a.aufgaben, ohne: a.ohne, zuletzt: a.zuletzt,
      hinweis: h ? { t: FOERDER[h.k][0] + ' · ' + hinweisTxt(h, true), k: 'warn' } : e > hs ? { t: 'bereit für Stufe ' + e, k: 'ok' } : { t: '', k: '' } };
  }
  window.RLAuswertung = { SPIEL, STUFEN, BEREIT, MAXHILFE, punkteVon, istBereit, FAELLE, RECHEN, EINSTELLEN, FOERDER, fall, leer, auswerten, hoechste, empfohlen, hinweise, hinweisTxt, ueberblick };
})();
