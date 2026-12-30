/* =========================================================================
   Würfelnetz-Falter – Auswertung (gemeinsam für lehrkraft.html und die Übersicht der Lernplattform)
   Grundlage sind nur die gemeldeten Runden (c, f, z mit bereich, stufe, hilfe, liste mit Fehlerarten).
   ========================================================================= */
(function () {
  'use strict';
  const b = (id, name, stufen) => ({ id, name, stufen });
  const BEREICHE = [   // wie WELTEN in spiel.js
    b('wk', 'Die Kiste geht auf', ['Auf und zu']),
    b('wf', 'Würfel: Im Kopf falten', ['Wohin kommt die Fläche?', 'Was liegt gegenüber?']),
    b('wn', 'Würfelnetze prüfen', ['Ist das ein Netz?', 'Eine Fläche fehlt']),
    b('qk', 'Die Schachtel geht auf', ['Auf und zu']),
    b('qf', 'Quader: Im Kopf falten', ['Wohin kommt die Fläche?', 'Welches Netz passt?']),
    b('qn', 'Quadernetze ergänzen', ['Eine Fläche fehlt'])
  ];
  const FEHLER = { wohin: 'Kann im Kopf noch nicht sagen, wohin eine Fläche klappt', gegen: 'Verwechselt gegenüber und nebeneinander',
    ueberlappt: 'Sieht nicht, dass Flächen übereinander liegen', masse: 'Verwechselt die Maße beim Quader' };
  const bereich = id => BEREICHE.find(x => x.id === id);
  const stufeName = (id, s) => { const d = bereich(id); return d ? d.stufen[s - 1] || '' : ''; };
  const STUFEN_GESAMT = BEREICHE.reduce((n, x) => n + x.stufen.length, 0);
  /* „geschafft“ wie plattform/stufen.js: mindestens 70 % richtig und höchstens 30 % mit Hilfe */
  const gut = r => { const z = r.z || {}, n = Math.max(1, +z.anzahl || 10); return !z.abgebrochen && (+r.c || 0) / n >= 0.7 - 1e-9 && (+z.hilfe || 0) / n <= 0.3 + 1e-9; };
  function leer() { return { runden: [], aufgaben: 0, ohne: 0, hilfe: 0, dauer: 0, zuletzt: 0, stufen: {}, geschafft: {}, fehler: {}, bereich: {} }; }
  function auswerten(rs) {
    const a = leer();
    (rs || []).slice().sort((x, y) => (y.t || 0) - (x.t || 0)).forEach(r => {
      const z = r.z || {}, n = (+r.c || 0) + (+r.f || 0); a.runden.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0;
      a.aufgaben += n; a.ohne += +r.c || 0; a.hilfe += +z.hilfe || 0;
      (z.liste || []).forEach(t => (t.d || []).forEach(x => { if (FEHLER[x]) a.fehler[x] = (a.fehler[x] || 0) + 1; }));
      if (!bereich(z.bereich)) return;
      const k = z.bereich + '-' + z.stufe, q = a.bereich[z.bereich] = a.bereich[z.bereich] || { n: 0, ok: 0 };
      q.n += n; q.ok += +r.c || 0; a.stufen[k] = (a.stufen[k] || 0) + 1; if (gut(r)) a.geschafft[k] = true;
    });
    return a;
  }
  const ort = r => { const z = (r && r.z) || {}; return bereich(z.bereich) ? bereich(z.bereich).name + ' · Stufe ' + z.stufe : '–'; };
  window.WNAuswertung = { BEREICHE, FEHLER, STUFEN_GESAMT, bereich, stufeName, ort, leer, auswerten };
})();
