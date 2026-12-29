/* =========================================================================
   Gleichungs-Waage – Auswertung für Lehrkräfte (lehrkraft.html)
   Grundlage sind nur die gemeldeten Runden: c (ganz allein gelöst), f, z mit stufe, hilfe, abgebrochen, dauer,
   liste (je Aufgabe: ok, h = Hilfe benutzt, d = Schritte mit Fehler).
   ========================================================================= */
(function () {
  'use strict';
  const STUFEN = ['Plus-Gleichungen', 'Minus-Gleichungen', 'Mal-Gleichungen', 'Geteilt-Gleichungen', 'Alles gemischt', 'Textaufgaben', 'Zwei Schritte'];   // wie STUFEN in spiel.js
  const IDS = ['plus', 'minus', 'mal', 'geteilt', 'gemischt', 'text', 'zwei'], TEILE = ['Mit Waage', 'Ohne Waage'];   // wie in spiel.js
  const BEREICHE = STUFEN.map((n, i) => ({ id: IDS[i], name: n, stufen: TEILE }));
  const ZEILEN = []; STUFEN.forEach((n, i) => TEILE.forEach((t, j) => ZEILEN.push({ key: (i + 1) + '-' + (j + 1), name: n + ' · ' + t })));
  const FEHLER = { gleichung: 'Fehler beim Aufstellen der Gleichung', umformen: 'Fehler beim Umformen', rechnen: 'Fehler beim Rechnen', probe: 'Fehler bei der Gegenprobe' };
  const stufeName = s => STUFEN[s - 1] || '–';
  const ort = r => { const z = (r && r.z) || {}, s = +z.stufe; return s ? stufeName(s) + ' · ' + TEILE[(+z.teil || 1) - 1] : '–'; };
  function leer() { return { runden: [], aufgaben: 0, ohne: 0, hilfe: 0, fehler: {}, stufe: {} }; }
  function auswerten(rs) {
    const a = leer();
    (rs || []).slice().sort((x, y) => (y.t || 0) - (x.t || 0)).forEach(r => {
      const z = r.z || {}, n = (+r.c || 0) + (+r.f || 0); a.runden.push(r); a.aufgaben += n; a.ohne += +r.c || 0; a.hilfe += +z.hilfe || 0;
      (z.liste || []).forEach(t => (t.d || []).forEach(x => { if (FEHLER[x]) a.fehler[x] = (a.fehler[x] || 0) + 1; }));
      const s = +z.stufe; if (!(s >= 1 && s <= STUFEN.length)) return;
      const key = s + '-' + (+z.teil === 2 ? 2 : 1), q = a.stufe[key] = a.stufe[key] || { runden: 0, n: 0, ok: 0, hilfe: 0 };
      q.runden++; q.n += n; q.ok += +r.c || 0; q.hilfe += +z.hilfe || 0;
    });
    return a;
  }
  window.GWAuswertung = { STUFEN, ZEILEN, BEREICHE, FEHLER, stufeName, ort, leer, auswerten };
})();
