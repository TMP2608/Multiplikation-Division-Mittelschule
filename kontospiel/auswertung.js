/* =========================================================================
   Kontospiel – Auswertung der Partien (gemeinsam für kontospiel/lehrkraft.html
   und die Übersicht der Lernplattform). Bezeichnungen, Stufen, Förderhinweise.
   Eine Partie = Eintrag in act/<Code> mit g: 'kontospiel' und z: {stufe, punkte, hilfe, bereit, liste, …}.
   Ältere Partien (bis 1.7.0) haben statt punkte/hilfe/bereit das Feld sterne.
   ========================================================================= */
(function () {
  'use strict';
  /* ---------- Fachliche Bezeichnungen ---------- */
  const STUFEN = ['', 'Mit Sicherheitsnetz', 'Karten allein legen', 'Rechnen und prüfen', 'Kopfrechnen'];
  const BEREIT = 7, MAXHILFE = 3;   // nächste Stufe ab 7 von 10 Punkten und höchstens 3 Runden mit Hilfe
  const punkteVon = (z, r) => +(z.punkte != null ? z.punkte : z.sterne != null ? z.sterne : r && r.s) || 0;
  const istBereit = z => !z.abgebrochen && (z.bereit != null ? !!z.bereit : z.punkte != null ? z.punkte >= BEREIT && (+z.hilfe || 0) <= MAXHILFE : (+z.sterne || 0) >= BEREIT);
  // die vier Aufgabentypen (Rechenzeichen + Vorzeichen der Zahl)
  const FAELLE = [
    ['++', '+ (+)  Guthaben dazunehmen', 'Kontostand steigt'],
    ['+-', '+ (−)  Schulden dazunehmen', 'Kontostand sinkt'],
    ['-+', '− (+)  Guthaben abgeben', 'Kontostand sinkt'],
    ['--', '− (−)  Schulden abgeben', 'Kontostand steigt']
  ];
  const fall = t => t.o + (t.n > 0 ? '+' : '-');
  const RECHEN = { vz: 'Zahl richtig, Vorzeichen falsch', richtung: 'In die falsche Richtung gerechnet', betraege: 'Nur mit den Beträgen gerechnet', zaehlen: 'Um 1 daneben (verzählt)', sonst: 'Andere falsche Ergebnisse' };
  const KARTEN = { aktion: 'Nehmen und Abgeben verwechselt', farbe: 'Falsche Kartenfarbe', anzahl: 'Falsche Anzahl Karten', nullpaar: 'Guthaben-Schulden-Paare zur falschen Zeit oder vergessen', zufrueh: 'Zu früh „Fertig“ getippt' };
  const FOERDER = {
    '++': ['Guthaben dazunehmen: + (+)', 'Fehler schon bei der Grundaufgabe – vor allem bei negativem Kontostand. Am Zahlenstrahl zeigen: Ergebnis wird größer, Start bei der negativen Zahl.'],
    '+-': ['Schulden dazunehmen: + (−)', 'Wer Schulden dazunimmt, wird ärmer. In Stufe 1 oder 2 rote Karten nehmen lassen und beobachten, wie der Kontostand sinkt.'],
    '-+': ['Guthaben abgeben: − (+)', 'Vor allem, wenn nicht genug Guthaben da ist: Erst alle blauen Karten abgeben, dann Guthaben-Schulden-Paare holen. Am Zahlenstrahl über die 0 nach links gehen.'],
    '--': ['Schulden abgeben: − (−)', 'Wer Schulden abgibt, wird reicher. Am Kartenmodell begründen: Rote Karten abgeben lässt den Kontostand steigen. Danach in Stufe 3 erst rechnen, dann prüfen.'],
    vz: ['Vorzeichen des Ergebnisses', 'Die Zahl stimmt, das Vorzeichen fehlt. Vor der Eingabe fragen: „Liegen am Ende blaue oder rote Karten?“ bzw. „Liegt das Ergebnis über oder unter 0?“'],
    richtung: ['Rechenrichtung', 'Rechnet in die falsche Richtung, z. B. − (−) wie −. Zuerst Rechenzeichen und Vorzeichen benennen lassen: Wird der Kontostand größer oder kleiner?'],
    betraege: ['Vorzeichen der Zahlen beachten', 'Rechnet nur mit den Zahlen ohne Vorzeichen. Kontostand vorher einordnen lassen: Im Plus oder im Minus?'],
    zaehlen: ['Verzählt sich um 1', 'Häufig beim Übergang über die 0. Am Zahlenstrahl die Schritte über die 0 einzeln zeigen.'],
    aktion: ['Nehmen und Abgeben', 'Verwechselt „Nimm dazu!“ (+) und „Gib ab!“ (−). Das Rechenzeichen vor der Klammer zuerst laut benennen lassen.'],
    farbe: ['Farbe der Karten', 'Verwechselt Guthaben- und Schuldenkarten. Merksatz: Plus in der Klammer = blau, Minus in der Klammer = rot.'],
    nullpaar: ['Guthaben-Schulden-Paare', 'Holt oder gibt Guthaben-Schulden-Paare zur falschen Zeit ab. In Stufe 1 üben lassen – dort lässt das Spiel nur die richtige Reihenfolge zu.']
  };

  function leer() { return { partien: [], aufgaben: 0, ohne: 0, hilfe: 0, hilfen: 0, bereit: {}, fall: {}, fallF: {}, rf: {}, rfA: {}, kf: {}, fehlerAufg: [], zuletzt: 0, dauer: 0, best: {}, stufen: {} }; }
  function auswerten(liste) {
    const a = leer();
    liste.sort((x, y) => y.t - x.t).forEach(r => {
      const z = r.z || {}, st = +z.stufe || +r.l || 0;
      a.partien.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0;
      if (st) { a.stufen[st] = (a.stufen[st] || 0) + 1; if (!z.abgebrochen) a.best[st] = Math.max(a.best[st] || 0, punkteVon(z, r)); if (istBereit(z)) a.bereit[st] = true; }
      (z.liste || []).forEach(t => {
        const fa = fall(t), falsch = !t.ok || (t.v || 1) > 1;
        a.aufgaben++; if (!falsch && !t.h) a.ohne++; if (t.h) { a.hilfe++; a.hilfen += +t.h || 0; }
        a.fall[fa] = (a.fall[fa] || 0) + 1; if (falsch) a.fallF[fa] = (a.fallF[fa] || 0) + 1;
        const ds = Array.from(new Set(t.d || []));
        (t.d || []).forEach(d => { a.rf[d] = (a.rf[d] || 0) + 1; });
        ds.forEach(d => { a.rfA[d] = (a.rfA[d] || 0) + 1; });
        Object.entries(t.k || {}).forEach(([k, n]) => { a.kf[k] = (a.kf[k] || 0) + (+n || 0); });
        if (falsch || t.h || (t.k && Object.keys(t.k).length)) a.fehlerAufg.push(Object.assign({ t: r.t, stufe: st }, t));
      });
    });
    return a;
  }
  const hoechste = a => { const s = Object.keys(a.stufen).map(Number); return s.length ? Math.max(...s) : 0; };
  // Empfehlung wie im Spiel: eine Stufe über der höchsten, in der eine Partie „bereit“ war (≥ 7 Punkte, ≤ 3 Runden mit Hilfe)
  const empfohlen = a => { let hi = 0; Object.keys(a.bereit).forEach(s => { hi = Math.max(hi, +s); }); return Math.min(hi + 1, 4); };

  // Förderhinweise: Aufgabentyp mit mind. 2 Fehlern und 30 % Fehlerquote; Fehlerarten ab 2 Aufgaben
  function hinweise(a) {
    const h = [];
    if (!a || !a.aufgaben) return h;
    FAELLE.forEach(([k]) => { const n = a.fallF[k] || 0, m = a.fall[k] || 0; if (n >= 2 && n / m >= 0.3) h.push({ k, n, von: m, w: n / m + 0.1 }); });
    ['vz', 'richtung', 'betraege', 'zaehlen'].forEach(k => { const n = a.rfA[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben + 0.05, mal: true }); });
    ['aktion', 'farbe', 'nullpaar'].forEach(k => { const n = a.kf[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben, mal: true }); });
    h.sort((x, y) => y.w - x.w);
    return h.slice(0, 3);
  }
  const hinweisTxt = (x, kurz) => x.mal ? x.n + '×' : x.n + ' von ' + x.von + (kurz ? '' : ' Aufgaben');

  /* Kurzfassung je Kind für Übersichten (Zeile mit Stand und genau einem Hinweis).
     a = auswerten(Partien im Zeitraum). Liefert null, wenn im Zeitraum nicht gespielt. */
  function ueberblick(a) {
    if (!a || !a.partien.length) return null;
    const hs = hoechste(a), e = empfohlen(a), b = a.best[hs] || 0, h = hinweise(a)[0];
    return { n: a.partien.length, stufe: hs, punkte: b, sterne: b, bereit: !!a.bereit[hs], stufeName: STUFEN[hs] || '', aufgaben: a.aufgaben, ohne: a.ohne, zuletzt: a.zuletzt,
      hinweis: h ? { t: FOERDER[h.k][0] + ' · ' + hinweisTxt(h, true), k: 'warn' } : e > hs ? { t: 'bereit für Stufe ' + e, k: 'ok' } : { t: '', k: '' } };
  }
  window.KontoAuswertung = { STUFEN, BEREIT, MAXHILFE, punkteVon, istBereit, FAELLE, RECHEN, KARTEN, FOERDER, fall, leer, auswerten, hoechste, empfohlen, hinweise, hinweisTxt, ueberblick };
})();
