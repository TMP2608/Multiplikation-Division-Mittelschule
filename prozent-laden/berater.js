// Prozent-Laden – Lernberater: ein Satz und ein Knopf auf der Straße. Regeln aus dem Gesamtkonzept (Reihenfolge = Vorrang):
// 1. Pflicht-Auftrag der Lehrkraft (sobald die Plattform Aufträge hat)
// 2. typischer Fehler mindestens 2-mal in den letzten 20 Aufgaben → passende Station (Rest/Rechnen → 3, Richtung → 6, gesucht → 5)
// 3. Kundentyp im Laden unter 60 % richtig → Abteilung dieses Typs
// 4. Stufe geschafft → nächste Stufe
// 5. Grundlagen-Station (1–5) fehlt → diese Station
// 6. Begrüßung
// Urteile erst ab 10 Aufgaben.
(function () {
  'use strict';
  const FEHLER_STATION = { rechnen: 3, zwischen: 3, gesucht: 5, zuordnen: 5, rechenart: 6, faktor: 6, formelwahl: 6 };
  const GRUND = { rechnen: 'Beim Rechnen mit dem Teil', zwischen: 'Beim Zwischenschritt', gesucht: 'Beim Ordnen von gegeben und gesucht', zuordnen: 'Beim Ordnen von G, p und W',
    rechenart: 'Bei der Rechenrichtung', faktor: 'Beim Faktor', formelwahl: 'Bei der Formel' };
  const ABT = { W: 'Abteilung W (Rabattschilder)', G: 'Abteilung G (Inventur)', p: 'Abteilung p (Preistafel)' };
  /* ctx: {PR, auftrag, stationFrei(nr), stufeOffen(b, s), abteilungFrei(b), ladenOffen, name} */
  function tipp(ctx) {
    const PR = ctx.PR, vl = (PR.vl || []).slice(-20), name = ctx.name ? ctx.name + ', ' : '', hallo = 'Hallo' + (ctx.name ? ' ' + ctx.name : '') + '!';
    if (ctx.auftrag) return ctx.auftrag;   // fertig vorbereitet in welt.js (Text, Ziel, Knopf)
    if ((PR.vl || []).length >= 10) {
      const n = {};
      vl.forEach(x => (x.d || []).forEach(c => { const st = FEHLER_STATION[c]; if (!st) return; if ((PR.st && PR.st[st] || 0) > x.t) return; n[c] = (n[c] || 0) + 1; }));
      const top = Object.keys(n).sort((a, b) => n[b] - n[a]).find(c => n[c] >= 2 && ctx.stationFrei(FEHLER_STATION[c]));
      if (top) { const st = FEHLER_STATION[top]; return { text: (ctx.name ? ctx.name + ', ' : '') + (ctx.name ? GRUND[top].charAt(0).toLowerCase() + GRUND[top].slice(1) : GRUND[top]) + ' hakt es noch. In der Werkstatt, Station ' + st + ', kannst du das in Ruhe ausprobieren.', ziel: { art: 'station', nr: st }, knopf: 'Zu Station ' + st }; }
      const ls = PR.ls || {};
      const schwach = ['W', 'G', 'p'].filter(b => ls[b] && ls[b].n >= 5 && ls[b].ok / ls[b].n < 0.6 && ctx.abteilungFrei(b)).sort((a, b) => ls[a].ok / ls[a].n - ls[b].ok / ls[b].n)[0];
      if (schwach) { const s = ctx.aktuelleStufe(schwach); return { text: 'Im Laden fragen Kunden nach ' + (schwach === 'W' ? 'dem Teil (W)' : schwach === 'G' ? 'dem Ganzen (G)' : 'den Prozent (p)') + '. Das klappt noch nicht so oft. Übe in der ' + ABT[schwach] + '.', ziel: { art: 'abteilung', b: schwach, stufe: s }, knopf: 'Üben' }; }
    }
    const neu = PR.neuGeschafft;
    if (neu && ctx.stufeOffen(neu.b, neu.s + 1) && neu.s < 4 && !(PR.ab && PR.ab[neu.b] && PR.ab[neu.b][neu.s + 1])) return { text: 'Super! Du hast Stufe ' + neu.s + ' in der ' + ABT[neu.b] + ' geschafft. Probier jetzt Stufe ' + (neu.s + 1) + '.', ziel: { art: 'abteilung', b: neu.b, stufe: neu.s + 1 }, knopf: 'Stufe ' + (neu.s + 1) };
    for (let nr = 1; nr <= 5; nr++) if (!(PR.st && PR.st[nr]) && ctx.stationFrei(nr)) return { text: nr === 1 ? hallo + ' Starte in der Werkstatt. Dort siehst du, was Prozent bedeutet.' : 'Weiter geht es in der Werkstatt mit Station ' + nr + '.', ziel: { art: 'station', nr }, knopf: 'Zu Station ' + nr };
    if (ctx.ladenOffen) return { text: hallo + ' In deinem Laden warten Kunden. Mit jeder Schicht verdienst du Prozent-Coins für deinen Laden.', ziel: { art: 'laden' }, knopf: 'Zum Laden' };
    const b = ['W', 'G', 'p'].find(x => ctx.abteilungFrei(x)) || 'W';
    return { text: hallo + ' Im Kaufhaus übst du in den Abteilungen. Schaffe Stufe 2, dann öffnet dein eigener Laden.', ziel: { art: 'abteilung', b, stufe: ctx.aktuelleStufe(b) }, knopf: 'Ins Kaufhaus' };
  }
  window.PLBerater = { tipp, FEHLER_STATION };
})();
