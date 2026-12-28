/* Gleichungs-Waage – Oberfläche und Abläufe. Rechnen: mathe.js. Rahmen: Bausteine aus ../plattform und ../kern. */
(function () {
'use strict';
const M = window.GWMathe, Q = M.Q, MINUS = '−', VERSION = '0.16.0', SPIEL_ID = 'gleichungs-waage', SPIEL_NAME = 'Gleichungs-Waage';
const app = document.getElementById('app'), PE = window.PlattformEinstellungen || null;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kopie = o => JSON.parse(JSON.stringify(o));
const lies = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };

const STUFEN = [null,
  ['Plus-Gleichungen', 'x + 4 = 9'], ['Minus-Gleichungen', 'x − 4 = 5'], ['Mal-Gleichungen', '3x = 15'],
  ['Geteilt-Gleichungen', 'x : 3 = 4'], ['Alles gemischt', '+  −  ·  :'], ['Textaufgaben', 'Text → Gleichung'], ['Zwei Schritte', '3x + 4 = 19']];
const OPS = [['+', 'plus', 'plus'], [MINUS, 'minus', 'minus'], ['·', 'mal', 'mal'], [':', 'geteilt', 'geteilt']];
const einst = Object.assign({ probe: true, laenge: 5, darst: 'auto' }, lies('gw_einst', {}));
/* Kind, Postausgang, Nachricht der Lehrkraft (plattform/spielkern.js). Ohne Baustein läuft das Spiel als Gast. */
const K = window.ZSpielkern ? ZSpielkern.start({ id: SPIEL_ID, name: SPIEL_NAME, version: VERSION,
  postausgangKey: c => SPIEL_ID + '_out_v1:' + c, nameKey: c => SPIEL_ID + '_name:' + c, vorgabeKey: c => SPIEL_ID + '_vg_v1:' + c,
  beiVorgabe: v => { if (window.ZStufen) ZStufen.vorgabe(v); if (typeof G !== 'undefined' && G.seite === 'start') zeichne(); } })
  : { kind: () => ({ code: '', name: '' }), rundeMerken: () => false, peOptionen: x => x || {}, vorgabe: () => null };
const kindJetzt = () => K.kind();
const jeKind = k => kindJetzt().code ? k + ':' + kindJetzt().code : k;   // geteilte iPads: jedes Kind hat seinen eigenen Stand
const niveau = lies(jeKind('gw_niveau'), {});   // Bild-Niveau je Stufe: 0 Äpfel · 1 Zahlenblöcke · 2 Rechnung · 3 größere Zahlen
let G = { seite: 'start' }, sperre = 0;

/* ================= Aufgaben ================= */
function zahlen(typ, gross, benutzt) {
  let a, x, b, c, v;
  for (let n = 0; n < 60; n++) {                // höchstens 60 Versuche, danach darf sich eine Aufgabe wiederholen
    if (typ === 1) { a = gross ? rnd(12, 48) : rnd(2, 5); x = gross ? rnd(11, 70) : rnd(2, 8); b = x + a; }
    else if (typ === 2) { a = gross ? rnd(12, 40) : rnd(2, 4); x = a + (gross ? rnd(11, 50) : rnd(2, 6)); b = x - a; }
    else if (typ === 3) { a = gross ? rnd(3, 9) : rnd(2, 4); x = gross ? rnd(6, 15) : rnd(2, 6); b = a * x; }
    else if (typ === 4) { a = gross ? rnd(3, 9) : rnd(2, 4); b = gross ? rnd(6, 12) : rnd(2, 6); x = a * b; }
    else {
      a = gross ? rnd(3, 8) : rnd(2, 4); x = gross ? rnd(4, 12) : rnd(2, 6);
      c = rnd(1, Math.min(gross ? 25 : 6, typ === 7 ? 99 : a * x - 1)); v = typ === 7 ? 1 : -1; b = a * x + v * c;
    }
    const key = [typ, a, b, c].join();
    if (!benutzt.has(key) || n === 59) { benutzt.add(key); break; }
  }
  return { typ, a, b, c, x };
}
function gleichungVon(t) {
  if (t.typ === 1) return M.gl(Q(1), Q(t.a), Q(t.b));
  if (t.typ === 2) return M.gl(Q(1), Q(-t.a), Q(t.b));
  if (t.typ === 3) return M.gl(Q(t.a), Q(0), Q(t.b));
  if (t.typ === 4) return M.gl(Q(1, t.a), Q(0), Q(t.b));
  return M.gl(Q(t.a), Q(t.typ === 7 ? t.c : -t.c), Q(t.b));
}
function typenPlan(st, n) {
  if (st <= 4) return Array(n).fill(st);
  if (st === 7) return [...Array(n).keys()].map(i => i < Math.ceil(n / 2) ? 7 : 8);
  const p = [...Array(n).keys()].map(i => i % 4 + 1);
  for (let i = n - 1; i > 0; i--) { const j = rnd(0, i); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}
const NAMEN = ['Mia', 'Tom', 'Ali', 'Lena', 'Ben', 'Sara'];
function geschichte(t) {
  const n = NAMEN[rnd(0, NAMEN.length - 1)], { a, b } = t;
  return [
    [['In einer Kiste sind Äpfel.', `${n} legt ${a} Äpfel dazu.`, `Jetzt sind es ${b} Äpfel.`], 'Wie viele Äpfel waren zuerst in der Kiste?'],
    [['In einer Kiste sind Äpfel.', `${n} nimmt ${a} Äpfel heraus.`, `Jetzt sind noch ${b} Äpfel in der Kiste.`], 'Wie viele Äpfel waren zuerst in der Kiste?'],
    [[`Am Stand stehen ${a} volle Kisten.`, 'In jeder Kiste sind gleich viele Äpfel.', `Zusammen sind es ${b} Äpfel.`], 'Wie viele Äpfel sind in einer Kiste?'],
    [['In einer Kiste sind Äpfel.', `${a} Kinder teilen alle Äpfel gerecht.`, `Jedes Kind bekommt ${b} Äpfel.`], 'Wie viele Äpfel waren in der Kiste?']][t.typ - 1];
}
function auswahl(t) {
  const { a, b, typ } = t, p = `x + ${a} = ${b}`, m = `x ${MINUS} ${a} = ${b}`, ml = `${a}x = ${b}`, d = `x : ${a} = ${b}`;
  const l = [[p, m, `x + ${b} = ${a}`, ml], [m, p, `${a} ${MINUS} x = ${b}`, `x ${MINUS} ${b} = ${a}`], [ml, p, d, `${b}x = ${a}`], [d, ml, m, `x : ${b} = ${a}`]][typ - 1];
  return l.map((text, i) => ({ text, ok: i === 0 })).sort(() => Math.random() - .5);
}

/* ================= Runde und Aufgabe ================= */
function stufenNiveau(st) {
  let v = niveau[st] || 0;
  if (einst.darst === 'bild') v = Math.min(v, 1);
  if (einst.darst === 'ohne') v = Math.max(v, 2);
  return v;
}
/* ---------- Stufen freischalten (plattform/stufen.js, Entscheidung 23.12.2026) ---------- */
const ZS = () => window.ZStufen || null;
const stufeOffen = s => !ZS() || ZS().offen('g', s);
const stufeStand = s => ZS() ? ZS().zustand('g', s) : 'offen';
function starteRunde(st) {
  if (!stufeOffen(st)) return false;
  merke(jeKind('gw_letzte'), st);
  const Z = window.ZEinfuehrung, ue = !!(Z && UE_TXT[st] && Z.erstesMal(SP, 'uebung-' + st, gwGespielt(st)));
  G = { liste: [], t0: Date.now(), gemeldet: false, seite: 'spiel', stufe: st, n: einst.laenge, i: 0, typen: typenPlan(st, einst.laenge), benutzt: new Set(), geloest: 0, allein: 0, mitHilfe: 0, gutReihe: 0, schwerReihe: 0, ue: ue ? st : null };
  if (ue && UE_FIX[st]) G.typen[0] = UE_FIX[st].typ;
  neueAufgabe();
  if (Z && !ue && GW_SATZ[st] && Z.erstesMal(SP, 'satz-' + st, gwGespielt(st))) { gwSatz = true; setTimeout(() => Z.satz(GW_SATZ[st], () => { gwSatz = false; Z.merken(SP, 'satz-' + st); }), 0); }
  return true;
}
/* ---------- Nur beim ersten Mal (0.15.0, Regel Tobias 27.12.2026, claude/Einfuehrungen_Regel.md) ----------
   Die erste Aufgabe einer neuen Stufe läuft geführt (Minus, Mal, Geteilt, Textaufgaben, Zwei Schritte). Alles gemischt: ein Satz. */
const SP = 'gleichungs-waage';
const UE_FIX = { 2: { typ: 2, a: 4, b: 5, x: 9 }, 3: { typ: 3, a: 3, b: 15, x: 5 }, 4: { typ: 4, a: 3, b: 4, x: 12 }, 7: { typ: 7, a: 3, c: 4, b: 19, x: 5 } };
const UE_TXT = {
  2: { op: ['Bei x wurden 4 weggenommen. Das machst du rückgängig mit Plus.', 'Tippe auf +.', '+'], zahl: ['Wie viel? Genau die 4, die weggenommen wurden.', 'Tippe 4. Dann OK.'], ende: 'Geschafft! Minus machst du mit Plus rückgängig.' },
  3: { op: ['3x heißt: 3 gleiche Kisten. Mal machst du rückgängig mit Geteilt.', 'Tippe auf :.', ':'], zahl: ['Durch welche Zahl? Durch die 3.', 'Tippe 3. Dann OK.'], ende: 'Geschafft! Mal machst du mit Geteilt rückgängig.' },
  4: { op: ['x : 3 heißt: Eine Kiste wurde in 3 Teile geteilt. Du hast nur 1 Teil. Geteilt machst du rückgängig mit Mal.', 'Tippe auf ·.', '·'], zahl: ['Mit welcher Zahl? Mit der 3.', 'Tippe 3. Dann OK.'], ende: 'Geschafft! Geteilt machst du mit Mal rückgängig.' },
  6: { wahl: ['Neu: Zuerst machst du aus dem Text eine Gleichung. x ist die Zahl, die du suchst.', 'Lies den Text. Welche Gleichung passt?'], op: ['Gut! Jetzt löst du die Gleichung wie immer.', 'Wie bekommst du x allein?'], ende: 'Geschafft! Erst die Gleichung, dann lösen.' },
  7: { op: ['Hier musst du zweimal umformen. Zuerst nimmst du die 4 weg.', 'Tippe auf ' + MINUS + '.', MINUS], op2: ['Jetzt steht da 3x = 15. Das kennst du schon: geteilt durch 3.', 'Tippe auf :.', ':'], zahl: ['Wie viel?', 'Tippe die Zahl. Dann OK.'], ende: 'Geschafft! Erst das Plus oder Minus weg, dann das Mal oder Geteilt.' } };
let gwSatz = false;
const GW_SATZ = { 5: 'Jetzt kommen alle Rechenarten gemischt. Schau zuerst: Was wird mit x gerechnet?' };
const gwGespielt = st => { try { return !!(ZS() && ZS().info && ZS().info('g', st).runden > 0); } catch (e) { return false; } };
function ueEnde() { const st = G && G.ue; if (G) G.ue = null; if (window.ZEinfuehrung) { ZEinfuehrung.aus(); if (st) ZEinfuehrung.merken(SP, 'uebung-' + st); } }
function ueGuide() {
  const Z = window.ZEinfuehrung, S = G.S, st = G.ue, T2 = UE_TXT[st], a = auftrag();
  const b = { beiSkip: ueEnde, meiden: [['#app .aufgabe', 45], ['#app .aktion', 50], ['#app .tasten', 50], ['#app .heft', 6], ['#app .bild', 25]], sprechen: t => sprechText(t) };
  let id = 'gwue' + st + '|' + S.phase + '|' + (S.tun || '') + '|' + S.zeilen.length, text, tun = a.filter(Boolean).join(' '), ziel = () => app.querySelector('.aktion'), x = {};
  if (S.phase === 'wahl' || S.phase === 'bau') { text = (T2.wahl || ['Welche Gleichung passt?'])[0]; tun = (T2.wahl || [, a[0]])[1]; }
  else if (S.phase === 'op') { const o = (S.zeilen.length > 1 && T2.op2) ? T2.op2 : T2.op; text = o[0]; tun = o[1]; if (o[2]) ziel = () => app.querySelector('.aktion [data-a="op:' + o[2] + '"]') || app.querySelector('.aktion'); }
  else if (S.phase === 'zahl') { text = (T2.zahl || ['Wie viel?'])[0]; tun = (T2.zahl || [, 'Tippe die Zahl. Dann OK.'])[1]; ziel = () => app.querySelector('.seite'); }
  else if (S.phase === 'tun') text = 'Mach auf beiden Seiten dasselbe. So bleibt die Waage gerade.';
  else if (S.phase === 'rechne') { text = st === 7 ? 'Rechne die rechte Seite aus.' : 'Jetzt steht x allein.'; ziel = () => app.querySelector('.seite'); }
  else if (S.phase === 'probe') { text = 'Gegenprobe: Du prüfst dein Ergebnis.'; ziel = () => app.querySelector('.seite'); }
  else if (S.phase === 'vergleich') text = 'Vergleiche die beiden Ergebnisse.';
  else if (S.phase === 'fertig') { text = T2.ende; tun = ''; x = { weiter: 'Zum Spiel', ende: true, beiWeiter: ueEnde }; }
  else text = a[0] || '';
  Z.zeigen(Object.assign({ id, text: esc(text), tun: esc(tun), ziel }, b, x));
  Z.fehler(S.msg && S.msg.art === 'fehler' ? S.msg.text : '');
}
/* In der Übung einer Stufe ist nur der richtige nächste Schritt antippbar (0.16.0). null = keine Sperre (Gleichung bauen). */
function ueErlaubt() {
  if (!G || G.seite !== 'spiel' || !G.ue || !G.S) return null;
  const S = G.S, taste = soll => !/^\d+$/.test(soll) ? null : S.eingabe === soll ? ['ok'] : soll.startsWith(S.eingabe) ? ['z:' + soll[S.eingabe.length]] : ['loesch'];
  switch (S.phase) {
    case 'wahl': return ['wahl:' + G.optionen.findIndex(o => o.ok)];
    case 'frage': return ['frage:' + G.t.typ];
    case 'op': return ['op:' + ziel()[0]];
    case 'zahl': return taste(String(ziel()[1]));
    case 'tun':
      if (S.tun === 'aepfel' || S.tun === 'bloecke') return [S.weg.l < (S.tun === 'bloecke' ? 1 : S.k) ? 'korb:l' : 'korb:r'];
      if (S.tun === 'gruppen') return [...Array(S.k).keys()].map(i => 'gruppe:' + i);
      return S.tun === 'teile' ? ['teil'] : ['mach'];
    case 'rechne': return taste(M.fmt(S.e.r));
    case 'probe': return taste(M.fmt(probeZahl(S.vermutung)));
    case 'vergleich': return ['gleich:' + (String(S.probeWert) === String(M.num(start().r)) ? 1 : 0)];
    case 'fertig': return ['weiter'];
  }
  return null;
}
function sperren() {
  const nur = ueErlaubt(); if (!nur) return;
  app.querySelectorAll('button[data-a]').forEach(k => { const a = k.getAttribute('data-a'); if (!/^(laut|start|zahnrad)(:|$)/.test(a) && !nur.includes(a)) k.disabled = true; });
}
function neueAufgabe() {
  const typ = G.typen[G.i], L = stufenNiveau(G.stufe);
  let t = zahlen(typ, L >= 3, G.benutzt);
  if (G.ue && UE_FIX[G.ue] && (G.i === 0 || G.ueJetzt)) t = Object.assign({}, UE_FIX[G.ue]);
  else if (G.ue && G.i > 0 && !G.ueJetzt) ueEnde();
  G.ueJetzt = false;
  G.L = L; G.hilfe = 0; G.hilfeGenutzt = false; G.fehler = 0; G.fehlerWo = []; G.verlauf = [];
  G.t = t; G.S = { e: gleichungVon(t), zeilen: [], phase: 'op', eingabe: '', msg: null, op: null, k: 0, tun: null, weg: { l: 0, r: 0 }, teile: 1, gruppe: null, vermutung: null, probeWert: null, tokens: [], bildAn: false };
  G.S.zeilen.push(zeile(G.S.e));
  if (G.stufe === 6) {
    G.story = geschichte(t); G.S.zeilen = [];
    if (G.i < Math.ceil(G.n * .4)) { G.S.phase = 'wahl'; G.optionen = auswahl(t); } else G.S.phase = 'bau';
  } else {
    G.story = null;
    if (G.stufe === 5 && G.i < 2) G.S.phase = 'frage';
    if (typ === 3 && G.i === 0) sag(`${t.a}x bedeutet ${t.a} · x.`, '');
    if (typ === 2 && G.i === 0 && L === 0) { sag(`Aus der x-Kiste wurden ${t.a} Äpfel genommen.`, ''); G.zeigeEntnahme = true; }
  }
}
const zeile = (e, mehr) => Object.assign({ l: e.text, r: M.fmt(e.r) }, mehr || {});
function sag(text, art) { G.S.msg = { text, art }; }
function fehler(text) {
  const p = G.S.phase, wo = p === 'wahl' || p === 'bau' ? 'gleichung' : p === 'rechne' ? 'rechnen' : p === 'probe' || p === 'vergleich' ? 'probe' : 'umformen';
  G.fehler++; if (G.fehlerWo && !G.fehlerWo.includes(wo)) G.fehlerWo.push(wo); sag(text, 'fehler');
  if (!G.einfuehrung && !G.ue && window.ZEinfuehrung) ZEinfuehrung.antwort(false, nochmal);
}
/* „Zeig's mir nochmal“: Übung der Stufe mit der Beispielaufgabe, Stufe 5 der Satz, Stufe 1 die Einführung */
function nochmal() {
  if (!G || G.seite !== 'spiel' || G.einfuehrung) return;
  const st = G.stufe, Z = window.ZEinfuehrung;
  if (UE_TXT[st]) { G.ue = st; if (UE_FIX[st]) { G.ueJetzt = true; G.typen[G.i] = UE_FIX[st].typ; neueAufgabe(); } return zeichne(); }
  if (GW_SATZ[st] && Z) { gwSatz = true; return Z.satz(GW_SATZ[st], () => { gwSatz = false; }); }
  einfuehrungStart(G); zeichne();
}
function merkeZustand() { G.verlauf.push(kopie(G.S)); if (G.verlauf.length > 80) G.verlauf.shift(); }
function zurueck() {
  if (!G.verlauf.length) return;
  G.S = G.verlauf.pop(); G.S.msg = null; G.S.eingabe = ''; G.hilfe = 0;
}
/* Ist der Zustand mit Äpfeln, Blöcken und Kisten zeigbar? */
function zeigbar(e) {
  const p = e.p, q = e.q, r = e.r;
  return M.isInt(q) && M.isInt(r) && r.n >= 0 && r.n <= 150 && Math.abs(q.n) <= 150 && ((M.isInt(p) && p.n >= 1 && p.n <= 9) || (p.n === 1 && p.d <= 9 && q.n === 0));
}
const alsAepfel = e => zeigbar(e) && G.L === 0 && e.r.n <= 45 && Math.abs(e.q.n) <= 8 && (M.isInt(e.p) ? e.p.n <= 4 : e.p.d <= 6);
const bildArt = e => !zeigbar(e) ? null : (G.L >= 2 && !G.S.bildAn) ? null : alsAepfel(e) ? 'aepfel' : 'bloecke';

/* ---------- Umformung ausgewählt und Zahl bestätigt ---------- */
function zahlOk() {
  const S = G.S, k = Number(S.eingabe);
  if (S.eingabe === '') return sag('Tippe zuerst eine Zahl.', 'fehler');
  const art = M.bewerte(S.e, S.op, k);
  if (art === 'div0') { S.eingabe = ''; return fehler('Durch 0 darfst du nicht teilen.'); }
  if (art === 'mal0') { S.eingabe = ''; return fehler('Mal 0 löscht die Information über x.'); }
  if (art === 'nichts') { S.eingabe = ''; return sag(S.op === '·' || S.op === ':' ? 'Mit 1 ändert sich nichts. Nimm eine andere Zahl.' : 'Mit 0 ändert sich nichts. Nimm eine andere Zahl.', ''); }
  merkeZustand(); S.k = k; S.eingabe = ''; S.msg = null; G.hilfe = 0;
  S.zeilen[S.zeilen.length - 1].op = S.op + ' ' + k;          // noch nicht ausgeführt: nur der Strich
  S.phase = 'tun'; S.weg = { l: 0, r: 0 }; S.teile = 1; S.gruppe = null;
  const bild = bildArt(S.e), e = S.e;
  if (art === 'umweg' || !bild) S.tun = 'knopf';
  else if ((S.op === MINUS && e.q.n > 0) || (S.op === '+' && e.q.n < 0)) S.tun = bild === 'aepfel' && k <= 8 ? 'aepfel' : 'bloecke';
  else if (S.op === ':' && e.q.n === 0) S.tun = 'gruppen';
  else if (S.op === '·' && e.q.n === 0) S.tun = 'teile';
  else S.tun = 'knopf';
  S.art = art;
}
/* ---------- Die Umformung ist auf beiden Seiten ausgeführt ---------- */
function ausgefuehrt() {
  const S = G.S, alt = S.e, neu = M.wende(alt, S.op, S.k);
  S.alt = alt; S.e = neu; S.tun = null; G.hilfe = 0; S.msg = null;
  if (S.art === 'umweg') {
    S.zeilen.push(zeile(neu)); S.phase = 'umweg';
    let t = 'Die Waage bleibt gerade. Aber x steht noch nicht allein.';
    if (!zeigbar(neu)) t += ' Diese Rechnung stimmt. Mit Äpfeln kann man sie nicht zeigen.';
    return sag(t, 'hilfe');
  }
  S.rechnung = `${M.fmt(alt.r)} ${S.op} ${S.k}`;
  S.zeilen.push({ l: neu.text, r: S.rechnung }); S.phase = 'rechne';
}
function weiterUmformen() { merkeZustand(); G.S.phase = 'op'; G.S.msg = null; G.hilfe = 0; }

/* ---------- Ergebnis ---------- */
function ergebnisOk() {
  const S = G.S; if (S.eingabe === '') return sag('Tippe zuerst eine Zahl.', 'fehler');
  const v = Number(S.eingabe), soll = M.num(S.e.r), fertigNach = M.geloest(S.e);
  S.eingabe = '';
  if (fertigNach && einst.probe) {                       // noch ungeprüft: „Dein Ergebnis“
    merkeZustand(); S.vermutung = v; S.phase = 'probe'; S.msg = null; G.hilfe = 0; return;
  }
  if (v !== soll) return fehler(rechenTipp());
  merkeZustand(); S.zeilen.push(zeile(S.e)); G.hilfe = 0; S.msg = null;
  if (fertigNach) fertig(); else { S.phase = 'op'; }
}
function rechenTipp() {
  if (bildArt(G.S.e) === 'aepfel') return 'Zähle die Äpfel auf der rechten Schale.';
  const a = G.S.k, o = G.S.op, r = M.num(G.S.alt.r);
  if (o === ':') return `Wie oft passt ${a} in ${r}? Gehe die ${a}er-Reihe.`;
  if (o === '·') return `${r} · ${a} heißt: ${a}-mal die ${r}.`;
  const z = a - a % 10, e = a % 10;
  return z && e ? `Rechne zuerst ${r} ${o} ${z}. Dann noch ${o} ${e}.` : `Gehe von ${r} in kleinen Schritten.`;
}
/* Probe in der ursprünglichen Gleichung */
const start = () => gleichungVon(G.t);
const eingesetzt = v => { const t = G.t; return [null, `${v} + ${t.a}`, `${v} ${MINUS} ${t.a}`, `${t.a} · ${v}`, `${v} : ${t.a}`, null, null, `${t.a} · ${v} + ${t.c}`, `${t.a} · ${v} ${MINUS} ${t.c}`][t.typ]; };
const probeZahl = v => { const e = start(); return M.add(M.mul(e.p, Q(v)), e.q); };
function probeOk() {
  const S = G.S; if (S.eingabe === '') return sag('Tippe zuerst eine Zahl.', 'fehler');
  const roh = S.eingabe, soll = probeZahl(S.vermutung); S.eingabe = '';
  if (!M.gleich(Q(Number(roh)), soll)) return fehler(`Rechne noch einmal ${eingesetzt(S.vermutung)}.`);
  merkeZustand(); S.probeWert = Number(roh); S.phase = 'vergleich'; S.msg = null; G.hilfe = 0;
}
function vergleich(gleichGesagt) {
  const S = G.S, istGleich = M.gleich(Q(S.probeWert), start().r);
  if (gleichGesagt !== istGleich) return fehler('Schau dir beide Zahlen noch einmal an.');
  if (istGleich) { merkeZustand(); S.zeilen.push({ l: 'x', r: M.fmt(S.e.r) }); return fertig(); }
  merkeZustand(); S.phase = 'rechne'; S.vermutung = null; S.probeWert = null; fehler('Die Ergebnisse sind nicht gleich. Prüfe deinen Wert für x.');
}
function fertig() {
  const S = G.S; S.phase = 'fertig'; G.hilfe = 0; if (!G.einfuehrung && window.ZEinfuehrung) ZEinfuehrung.antwort(true);
  S.zeilen.forEach(z => { delete z.neu; });
  const allein = !G.hilfeGenutzt && !G.fehler;
  G.geloest++; if (allein) G.allein++; if (G.hilfeGenutzt) G.mitHilfe++;
  if (allein) { G.gutReihe++; G.schwerReihe = 0; } else if (G.hilfeGenutzt || G.fehler > 1) { G.schwerReihe++; G.gutReihe = 0; } else { G.gutReihe = 0; G.schwerReihe = 0; }
  if (G.einfuehrung) return sag(`Richtig! x = ${M.fmt(S.e.r)}.`, 'gut');
  G.liste.push({ typ: G.t.typ, ok: allein ? 1 : 0, h: G.hilfeGenutzt ? 1 : 0, d: G.fehlerWo.slice() });
  let v = niveau[G.stufe] || 0;
  if (G.gutReihe >= 2) { v = Math.min(3, v + 1); G.gutReihe = 0; }
  if (G.schwerReihe >= 2) { v = Math.max(0, v - 1); G.schwerReihe = 0; }
  niveau[G.stufe] = v; merke(jeKind('gw_niveau'), niveau);
  sag(`Richtig! x = ${M.fmt(S.e.r)}.`, 'gut');
}
function naechste() {
  if (G.einfuehrung) { G = { seite: 'start' }; return; }
  if (G.i + 1 >= G.n) return ende();
  G.i++; neueAufgabe();
}
/* Runde melden (nur mit angemeldetem Kind; die Einführung zählt nie). c = ganz allein gelöst. */
function melden(abgebrochen) {
  if (!G || G.einfuehrung || G.gemeldet || !G.liste || !G.liste.length) return; G.gemeldet = true;
  K.rundeMerken({ c: G.allein, f: G.liste.length - G.allein, z: { stufe: G.stufe, anzahl: G.n, gespielt: G.liste.length, hilfe: G.mitHilfe, abgebrochen: abgebrochen ? 1 : 0, dauer: Math.round((Date.now() - G.t0) / 1000), liste: G.liste } });
}
function ende() {
  const st = G.stufe, g = G.geloest, n = G.n, allein = G.allein;
  const zr = ZS() ? ZS().runde('g', st, { richtig: allein, gesamt: n, mitHilfe: G.mitHilfe }) : null;   // vor melden(): der Spielkern hängt die Stufe an die Runde
  melden(false);
  const knoepfe = [{ text: 'Nochmal üben', aktion: () => { starteRunde(st); zeichne(); } }];
  const weiter = { text: 'Nächste Stufe', aktion: () => { starteRunde(st + 1); zeichne(); } };
  if (st < 7 && stufeOffen(st + 1)) { if (zr && zr.neuOffen) knoepfe.unshift(weiter); else knoepfe.push(weiter); }
  knoepfe.push({ text: 'Zur Auswahl', aktion: () => { G = { seite: 'start' }; zeichne(); } });
  G = { seite: 'ende', geloest: g, allein, n, stufe: st };
  if (window.ZEndseite) {
    ZEndseite.zeigen({ richtig: g, gesamt: n, name: kindJetzt().name, wort: 'gelöst', satz: allein + ' davon ganz allein.', knoepfe,
      hinweis: zr && zr.text ? { text: zr.text, art: zr.neuOffen ? 'neu' : zr.nachher } : null });
    if (K.monsterXP) try { K.monsterXP(allein); } catch (e) { /* ohne Monster */ }
  }
}

/* ================= Stufe 6 ================= */
function geschichteGeloest(getippt) {
  const S = G.S, e = gleichungVon(G.t), std = [null, `x + ${G.t.a}`, `x ${MINUS} ${G.t.a}`, `${G.t.a}x`, `x : ${G.t.a}`][G.t.typ];
  S.e = e; S.zeilen = [];
  if (getippt && getippt !== std + ' = ' + G.t.b) {
    const [l, r] = getippt.split(' = '); S.zeilen.push({ l, r }); S.zeilen.push({ voll: 'Anders geschrieben:' });
  }
  S.zeilen.push({ l: std, r: String(G.t.b) }); S.phase = 'op'; G.hilfe = 0;
  sag('Richtig. Das ist die Gleichung zur Geschichte.', 'gut');
}
function waehle(i) { const o = G.optionen[i]; if (o.ok) { merkeZustand(); geschichteGeloest(); } else fehler('Das passt nicht zur Geschichte. Was passiert mit den Äpfeln?'); }
function bauOk() {
  const tok = G.S.tokens, erg = M.pruefeBau(tok, G.t.typ, G.t.a, G.t.b);
  if (erg === 'ok') { merkeZustand(); geschichteGeloest(tok.join(' ')); }
  else if (erg === 'unfertig') fehler('Die Gleichung ist noch nicht fertig.');
  else if (erg === 'loesung') fehler('Das ist schon die Rechnung. Baue zuerst, was in der Geschichte passiert.');
  else fehler('Das passt noch nicht zur Geschichte. Lies den zweiten Satz noch einmal.');
}

/* ================= Einführung ================= */
/* 0.16.0 (28.12.2026, Sätze und Schritte von Tobias): eine Aufgabe x + 2 = 5, Schritt für Schritt. Antippbar ist nur,
   was zum Schritt gehört. Die Sprechblase hat oben einen eigenen freien Platz und verdeckt nichts. */
function einfuehrungStart(vorher) {
  merke('gw_intro', true); if (window.ZEinfuehrung) ZEinfuehrung.merken(SP, 'spiel');
  G = { seite: 'intro', s: 1, teil: 0, weg: { l: 0, r: 0 }, eingabe: '', vorher: vorher || null };
}
const rot = '<span class="n">' + MINUS + '</span>';
/* text: was das Monster sagt · hell: was aufleuchtet · tippen: was antippbar ist · weiter: ▼ in der Blase */
function introSchritt() {
  const q = x => '#app ' + x, t = G.teil;
  switch (G.s) {
    case 1: return { text: 'Wir wissen nicht, wie viele Äpfel in der Kiste sind. Deshalb schreiben wir ein x auf die Kiste.', hell: q('.ei-kiste'), weiter: true };
    case 2: return { text: 'Auf der linken Seite der Waage ist die Kiste mit x Äpfeln und 2 weiteren Äpfeln.', hell: q('.ei-links'), weiter: true };
    case 3: return { text: 'Auf der rechten Seite der Waage sind 5 Äpfel.', hell: q('.ei-rechts'), weiter: true };
    case 4: return { text: 'Die Waage ist im Gleichgewicht. Das heißt, auf beiden Seiten sind gleich viele Äpfel.', hell: q('.bild'), weiter: true };
    case 5: return { text: 'So schreibt man das: x <span class="p">+</span> 2 = 5', hell: q('.heft .zeilen'), weiter: true };
    case 6: return { text: 'Wir wollen wissen, wie viele Äpfel in der Kiste sind. Nimm links die 2 Äpfel weg.', hell: q('[data-a="ei:korb:l"]'), auch: q('.ei-lapf'), tippen: ['ei:korb:l'] };
    case 7: return { text: 'Oh, die Waage ist nicht mehr im Gleichgewicht. Nimm rechts auch 2 Äpfel weg.', hell: q('[data-a="ei:korb:r"]'), auch: q('.ei-rapf'), tippen: ['ei:korb:r'] };
    case 8: return { text: 'Jetzt ist die Waage wieder im Gleichgewicht. Das heißt, wir müssen auf beiden Seiten immer das Gleiche machen.', hell: q('.bild'), weiter: true };
    case 9: return [
      { text: 'Das schreiben wir ins Heft. Tippe auf ' + rot + '.', hell: q('[data-a="ei:op"]'), tippen: ['ei:op'] },
      { text: 'Tippe auf 2.', hell: q('[data-a="ei:z:2"]'), auch: q('.heft .feld'), tippen: ['ei:z:2'] },
      { text: 'Tippe OK.', hell: q('[data-a="ei:ok"]'), auch: q('.heft .feld'), tippen: ['ei:ok'] }][t];
    case 10: return [
      { text: 'Rechne jetzt 5 ' + rot + ' 2. Tippe 3.', hell: q('[data-a="ei:z:3"]'), auch: q('.heft .zeilen'), tippen: ['ei:z:3'] },
      { text: 'Tippe OK.', hell: q('[data-a="ei:ok"]'), auch: q('.heft .feld'), tippen: ['ei:ok'] }][t];
    default: return { text: 'Jetzt steht im Heft x = 3. Wir wissen jetzt also, dass in der Kiste 3 Äpfel sind.', hell: q('.heft .zeilen'), auch: q('.ei-links'), weiter: true, ende: true };
  }
}
function introBeenden() { if (window.ZEinfuehrung) ZEinfuehrung.aus(); G = (G && G.vorher) || { seite: 'start' }; }
function introTu(a) {
  if (a === 'ei:weiter') {
    if (!introSchritt().weiter) return false;
    if (G.s === 11) { introBeenden(); return true; }
    G.s++; return true;
  }
  if (!(introSchritt().tippen || []).includes(a)) return false;
  if (a === 'ei:korb:l' || a === 'ei:korb:r') {
    const s = a.slice(-1);
    const von = punkt(app.querySelector('.bild svg'), s === 'l' ? .32 : .72, .5), nach = punkt(app.querySelector(`[data-a="${a}"] svg`), .5, .4);
    G.weg[s]++; fliegen(von, nach, 1); if (G.weg[s] >= 2) G.s++; return true;
  }
  if (a === 'ei:op') G.teil = 1;
  else if (a.startsWith('ei:z:')) { G.eingabe = a.slice(5); G.teil = G.s === 9 ? 2 : 1; }
  else if (a === 'ei:ok') { G.s++; G.teil = 0; G.eingabe = ''; }
  return true;
}

/* ================= Texte ================= */
const aepfel = n => n === 1 ? '1 Apfel' : n + ' Äpfel';
function auftrag() {
  const S = G.S, k = S.k;
  switch (S.phase) {
    case 'wahl': return ['Welche Gleichung passt?'];
    case 'bau': return ['Baue die Gleichung.'];
    case 'frage': return ['Was wird mit x gerechnet?'];
    case 'op': return ['Wie bekommst du x allein?'];
    case 'zahl': return [{ '+': 'Wie viel kommt dazu?', [MINUS]: 'Wie viel nimmst du weg?', '·': 'Mit welcher Zahl malnehmen?', ':': 'Durch welche Zahl teilen?' }[S.op]];
    case 'tun': {
      const plus = S.op === '+';
      if (S.tun === 'aepfel') {
        const l = k - S.weg.l, r = k - S.weg.r, v = plus ? 'Lege' : 'Nimm', w = plus ? 'dazu' : 'weg';
        return [`${v} auf beiden Seiten ${aepfel(k)} ${w}.`, l ? `${v} links noch ${aepfel(l)} ${w}.` : `${v} rechts noch ${aepfel(r)} ${w}.`];
      }
      if (S.tun === 'bloecke') return [`Auf beiden Seiten: ${S.op} ${k}.`, !S.weg.l && !S.weg.r ? 'Tippe auf beide Seiten.' : S.weg.l ? 'Jetzt die rechte Seite.' : 'Jetzt die linke Seite.'];
      if (S.tun === 'gruppen') return [`Teile beide Seiten in ${k} gleiche Gruppen.`, 'Wähle eine Gruppe.'];
      if (S.tun === 'teile') return [`Eine Kiste wurde in ${k} gleiche Teile geteilt.`, `Du hast ${S.teile} von ${k} Teilen. Füge noch ${k - S.teile === 1 ? '1 Teil' : (k - S.teile) + ' Teile'} hinzu.`];
      return [`Mach auf beiden Seiten dasselbe: ${S.op} ${k}.`];
    }
    case 'umweg': return [M.weiterMoeglich(S.e) ? 'Geh zurück oder forme weiter um.' : 'Geh zurück.'];
    case 'rechne': return [`Rechne ${S.rechnung}.`];
    case 'probe': return [`Rechne mit ${S.vermutung} statt x.`];
    case 'vergleich': return ['Sind beide Ergebnisse gleich?'];
    default: return [G.einfuehrung ? 'Die Einführung ist geschafft.' : M.geloest(S.e) ? `x = ${M.fmt(S.e.r)}` : ''];
  }
}
/* die nächste sinnvolle Umformung */
function ziel() {
  const e = G.S.e;
  if (e.q.n > 0) return [MINUS, e.q.n];
  if (e.q.n < 0) return ['+', -e.q.n];
  if (M.isInt(e.p)) return [':', e.p.n];
  return ['·', e.p.d];
}
function hilfen() {
  const S = G.S, t = G.t;
  if (S.phase === 'wahl' || S.phase === 'bau') return [['x ist die Zahl der Äpfel in einer Kiste. Was passiert in der Geschichte?'],
    [['Dazulegen heißt plus.', 'Herausnehmen heißt minus.', `${t.a} gleiche Kisten heißt ${t.a} · x.`, 'Gerecht teilen heißt geteilt.'][t.typ - 1]],
    [`Die Gleichung heißt ${[null, `x + ${t.a}`, `x − ${t.a}`, `${t.a}x`, `x : ${t.a}`][t.typ]} = ${t.b}.`]].map(a => a[0]);
  if (S.phase === 'frage') return ['Schau auf das Zeichen neben x.', t.typ === 3 ? `Zwischen ${t.a} und x steht kein Zeichen. Das heißt mal.` : 'Das Zeichen sagt, was gerechnet wird.', `Tippe auf „${karten()[t.typ - 1][0]}“.`];
  if (S.phase === 'op' || S.phase === 'zahl') {
    const [o, k] = ziel(), e = S.e;
    const a = e.q.n > 0 ? `Bei x wurde ${e.q.n} dazugezählt. Wie kannst du das rückgängig machen?` : e.q.n < 0 ? `Bei x wurde ${-e.q.n} abgezogen. Wie kannst du das rückgängig machen?` : M.isInt(e.p) ? `x wurde mit ${e.p.n} malgenommen. Wie kannst du das rückgängig machen?` : `x wurde durch ${e.p.d} geteilt. Wie kannst du das rückgängig machen?`;
    const b = { [MINUS]: 'Wegnehmen macht Dazulegen rückgängig.', '+': 'Dazulegen macht Wegnehmen rückgängig.', ':': 'Teilen macht Malnehmen rückgängig.', '·': 'Malnehmen macht Teilen rückgängig.' }[o];
    return [a, b, `Rechne auf beiden Seiten ${o} ${k}.`];
  }
  if (S.phase === 'tun') return ['Was du links machst, machst du auch rechts.',
    { aepfel: 'Tippe auf die Körbe.', bloecke: 'Tippe einmal links und einmal rechts.', gruppen: 'Alle Gruppen sind gleich groß. Eine davon reicht.', teile: 'Jeder neue Teil kommt links und rechts dazu.', knopf: 'Der grüne Knopf macht es auf beiden Seiten.' }[S.tun],
    { aepfel: `Tippe links ${S.k}-mal und rechts ${S.k}-mal.`, bloecke: 'Tippe auf „Links“ und auf „Rechts“.', gruppen: 'Tippe auf „Gruppe 1“.', teile: 'Tippe auf „Noch ein Teil dazu“, bis die Kiste ganz ist.', knopf: 'Tippe auf den grünen Knopf.' }[S.tun]];
  if (S.phase === 'umweg') return ['Schau auf die linke Seite. Steht x allein?', 'Noch nicht. Du kannst zurückgehen.', 'Tippe auf „Zurück“.'];
  if (S.phase === 'rechne') { const r = M.num(S.alt.r); return ['Die rechte Seite zeigt, wie groß x ist.', S.op === ':' ? `Wie oft passt ${S.k} in ${r}?` : S.op === '·' ? `${r} · ${S.k} heißt ${S.k}-mal die ${r}.` : 'Rechne erst die Zehner, dann die Einer.', `${S.rechnung} = ${M.fmt(S.e.r)}. Tippe ${M.fmt(S.e.r)} ein.`]; }
  if (S.phase === 'probe') return [`Setze für x die Zahl ${S.vermutung} ein.`, `Rechne ${eingesetzt(S.vermutung)}.`, `${eingesetzt(S.vermutung)} = ${M.fmt(probeZahl(S.vermutung))}.`];
  if (S.phase === 'vergleich') { const l = S.probeWert, r = M.num(start().r); return ['Vergleiche beide Zahlen.', `Links: ${l}. Rechts: ${r}.`, l === r ? 'Tippe auf „Gleich“.' : 'Tippe auf „Nicht gleich“.']; }
  return ['Tippe auf „Weiter“.'];
}
/* Ziel der dritten Hilfe auf dem Bildschirm */
function zielKnopf() {
  const S = G.S; if (G.hilfe < 3) return '';
  if (S.phase === 'op') return 'op:' + ziel()[0];
  if (S.phase === 'tun') return { aepfel: S.weg.l < S.k ? 'korb:l' : 'korb:r', bloecke: S.weg.l ? 'korb:r' : 'korb:l', gruppen: 'gruppe:0', teile: 'teil', knopf: 'mach' }[S.tun];
  if (S.phase === 'wahl') return 'wahl:' + G.optionen.findIndex(o => o.ok);
  if (S.phase === 'frage') return 'frage:' + G.t.typ;
  return { umweg: 'zurueck', fertig: 'weiter' }[S.phase] || '';
}
const karten = () => { const a = G.t.a; return [[`x + ${a}`, `x plus ${a}`], [`x − ${a}`, `x minus ${a}`], [`${a} · x`, `${a} mal x`], [`x : ${a}`, `x geteilt durch ${a}`]]; };

/* ================= Bild ================= */
const R = (x, y, w, h, r, f, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e || ''}/>`;
const T = (x, y, t, s, f, extra) => `<text x="${x}" y="${y}" font-size="${s || 22}" fill="${f || '#24393f'}" text-anchor="middle" font-weight="800" ${extra || ''}>${esc(t)}</text>`;
const apfel = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k || 1})"><circle cx="-5" cy="2" r="10" fill="#7fa64d"/><circle cx="5" cy="2" r="10" fill="#6c9440"/><circle cx="-7" cy="-2" r="3.5" fill="#b9d37e"/><path d="M0 -6q0 -8 4 -11" stroke="#7a5230" stroke-width="3" fill="none"/><ellipse cx="9" cy="-13" rx="6" ry="3" fill="#4f7d46"/></g>`;
function holz(x, y, w, h, label, fs) {       // Holzkiste aus der bisherigen Probe
  const st = 'stroke="#86582c" stroke-width="3"'; let o = R(x, y + 12, w, h - 12, 4, '#d8a86c', st);
  for (const f of [.33, .66]) o += `<path d="M${x} ${y + 12 + (h - 12) * f}h${w}" stroke="#a9763f" stroke-width="2.5"/>`;
  for (const bx of [x, x + w - 9]) o += R(bx, y + 12, 9, h - 12, 3, '#b98049', st);
  o += R(x - 4, y, w + 8, 14, 5, '#c4894f', st) + R(x + 10, y + 21, w - 20, h - 28, (h - 28) / 2, '#f3d9ae', st);
  return o + `<text x="${x + w / 2}" y="${y + 21 + (h - 28) / 2 + fs * .34}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#4a2f1c">${label}</text>`;
}
const block = (cx, boden, text, farbe) => R(cx - 46, boden - 52, 92, 52, 11, '#e8d9a8', 'stroke="#b59a55" stroke-width="3"') + T(cx, boden - 17, text, 28, farbe);
/* Teilstück einer Kiste: ein Streifen aus k Teilen, der Rest ist nur angedeutet */
function teilKiste(x, boden, k, voll, beschriftet) {
  const w = 120, h = 68, y = boden - h, b = w / k; let o = '';
  if (voll >= k) return holz(x, y, w, h, 'x', 30);
  o += R(x, y + 12, w, h - 12, 4, 'none', 'stroke="#a9763f" stroke-width="2" stroke-dasharray="6 5"');
  for (let i = 0; i < voll; i++) {
    const px = x + i * b;
    o += R(px, y + 12, b, h - 12, 0, '#d8a86c', 'stroke="#86582c" stroke-width="3"') + R(px, y, b, 14, 0, '#c4894f', 'stroke="#86582c" stroke-width="3"') +
      `<path d="M${px} ${y + 31}h${b}M${px} ${y + 50}h${b}" stroke="#a9763f" stroke-width="2"/>`;
  }
  if (beschriftet) o += T(x + w / 2, y - 8, 'x : ' + k, 24);
  return o;
}
/* Äpfel in Reihen, ohne Überlappung; (cx, boden) = Mitte unten */
function haufen(cx, boden, n, jeReihe) {
  let o = '';
  for (let i = 0; i < n; i++) { const reihe = Math.floor(i / jeReihe), inR = Math.min(jeReihe, n - reihe * jeReihe); o += apfel(cx - (inR - 1) * 16.5 + (i % jeReihe) * 33, boden - 13 - reihe * 31); }
  return o;
}
/* Inhalt der Schalen aus der Gleichung und dem, was schon getan ist. Ursprung: Mitte des Schalenbodens. */
function inhalt(art) {
  const S = G.S, e = S.e, tun = S.phase === 'tun' ? S.tun : null, p = e.p, q = e.q.n;
  let L = '', Rr = '';
  let r = e.r.n;
  const plusFertig = seite => tun === 'aepfel' ? S.weg[seite] : tun === 'bloecke' ? S.weg[seite] * S.k : 0;
  if (tun === 'gruppen') {                      // k gleiche Gruppen übereinander
    const k = S.k, h = Math.min(62, 200 / k), pj = e.p.n / k, rj = r / k;
    for (let i = 0; i < k; i++) {
      const b = -i * h, aus = S.gruppe !== null && S.gruppe !== i, stil = `opacity="${aus ? .18 : 1}"`;
      const rahmen = R(-118, b - h + 3, 236, h - 6, 10, S.gruppe === i ? '#fff3cf' : 'none', `stroke="${S.gruppe === i ? '#d99b00' : '#7f9290'}" stroke-width="3"`);
      let l = '', re = '';
      for (let j = 0; j < pj; j++) l += `<g transform="translate(${(j - (pj - 1) / 2) * 46},${b - 6}) scale(${Math.min(.62, (h - 10) / 72)})">${holz(-34, -64, 68, 64, 'x', 28)}</g>`;
      if (art === 'aepfel' && rj <= 8) for (let j = 0; j < rj; j++) re += apfel((j - (rj - 1) / 2) * 27, b - h / 2 + 3, Math.min(.82, (h - 8) / 34));
      else re = T(0, b - h / 2 + 9, '?', 26);
      L += `<g data-a="gruppe:${i}" style="cursor:pointer" ${stil}>${rahmen}${l}</g>`;
      Rr += `<g data-a="gruppe:${i}" style="cursor:pointer" ${stil}>${rahmen}${re}</g>`;
    }
    return [L, Rr];
  }
  if (tun === 'teile' || (!M.isInt(p))) {       // x : k
    const k = tun === 'teile' ? S.k : p.d, voll = tun === 'teile' ? S.teile : 1;
    L = teilKiste(-60, 0, k, voll, tun !== 'teile' || voll < k) + (tun === 'teile' && voll < k ? '' : '');
    const gruppen = tun === 'teile' ? voll : 1;
    if (art === 'aepfel' && r <= 6) for (let i = 0; i < gruppen; i++) {
      const h = 34, b = -i * h; Rr += R(-100, b - h + 2, 200, h - 4, 9, 'none', gruppen > 1 || tun === 'teile' ? 'stroke="#7f9290" stroke-width="2"' : 'stroke="none"');
      for (let j = 0; j < r; j++) Rr += apfel((j - (r - 1) / 2) * 30, b - h / 2 + 4);
    } else for (let i = 0; i < gruppen; i++) Rr += `<g transform="translate(${(i % 2 ? 1 : -1) * (gruppen > 1 ? 50 : 0)},${-Math.floor(i / 2) * 40}) scale(${gruppen > 2 ? .72 : 1})">${block(0, 0, r)}</g>`;
    return [L, Rr];
  }
  /* n Kisten, dazu Plus-Äpfel oder eine Kiste, aus der etwas fehlt */
  const n = p.n, fehlt = q < 0 ? -q - plusFertig('l') : 0, extra = q > 0 ? q - plusFertig('l') : 0;
  const kw = n === 1 ? 92 : Math.min(62, 232 / n - 6), kh = 62, gesamt = n * (kw + 6);
  const x0 = extra > 0 && n <= 2 ? -125 : -gesamt / 2 + 3, unten = extra > 0 && n > 2 ? -66 : 0;
  for (let i = 0; i < n; i++) {
    const minus = i === n - 1 && fehlt > 0, label = minus ? `x<tspan fill="#c23a2e">−${fehlt}</tspan>` : 'x';
    L += holz(x0 + i * (kw + 6), unten - kh, kw, kh, label, minus ? Math.min(26, kw * .34) : Math.min(30, kw * .5));
  }
  if (extra > 0) {
    const cx = n <= 2 ? (x0 + gesamt + 125) / 2 : 0;
    L += art === 'aepfel' ? haufen(cx, 0, extra, n <= 2 ? (n === 1 ? 4 : 2) : 8) : block(cx, 0, (n > 2 ? '+ ' : '') + extra);
  }
  r += plusFertig('r') * (q < 0 ? 1 : -1);
  if (art === 'aepfel') Rr = haufen(0, 0, r, 8); else Rr = block(0, 0, S.phase === 'rechne' ? S.rechnung : r);   // Ergebnis nicht verraten
  return [L, Rr];
}
function waage(L, Rr, kipp, beschriftung, klick) {
  const dy = kipp * 26, pan = (x, d, innen, a, label) =>
    `<g class="bew" data-y="${d}" style="transform:translate(${x}px,${d}px)">` + R(-135, 40, 270, 210, 16, '#f6f8ef', 'stroke="#b9c6bd" stroke-width="2"') +
    `<g transform="translate(0,244)">${innen}</g>` + R(-135, 246, 270, 18, 9, '#98aba1') + `<path d="M0 264v40" stroke="#7f9290" stroke-width="16"/>` +
    (klick ? `<rect data-a="${a}" x="-135" y="40" width="270" height="224" fill="transparent" style="cursor:pointer"><title>${label}</title></rect>` : '') + '</g>';
  return `<svg viewBox="0 0 600 380" role="img" aria-label="${esc(beschriftung)}"><path class="bew" d="M160 ${304 + dy}L440 ${304 - dy}" stroke="#476062" stroke-width="15" stroke-linecap="round"/>` +
    '<path d="M281 304h38l22 62h-82z" fill="#7f9290"/><circle cx="300" cy="304" r="21" fill="#526c6c"/><circle cx="300" cy="304" r="10" fill="#cbd5ca"/>' + R(214, 362, 172, 16, 8, '#526c6c') +
    pan(160, dy, L, klick && klick[0], 'linke Schale') + pan(440, -dy, Rr, klick && klick[1], 'rechte Schale') + '</svg>';
}
const sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;
function bildHTML() {
  const S = G.S;
  if (S.phase === 'wahl' || S.phase === 'bau') return geschichtenBild();
  if ((S.phase === 'probe' || S.phase === 'vergleich') && (G.L < 2 || S.bildAn)) {   // eigene Waage mit den eingesetzten Zahlen
    const l = probeZahl(S.vermutung), r = start().r;
    return '<span class="bildtitel">Probe mit deinem Ergebnis</span>' + waage(block(0, 0, S.phase === 'vergleich' ? M.fmt(l) : '?'), block(0, 0, M.fmt(r)),
      S.phase === 'vergleich' ? sgn(M.num(l) - M.num(r)) : 0, `Probe: ${eingesetzt(S.vermutung)} und ${M.fmt(r)}`);
  }
  const art = bildArt(S.e); if (!art) return '';
  const [L, Rr] = inhalt(art);
  /* Kippung aus den wirklichen Mengen: was links und rechts schon verändert ist */
  const kipp = S.phase === 'tun' && (S.tun === 'aepfel' || S.tun === 'bloecke') ? sgn((S.weg.r - S.weg.l) * (S.op === MINUS ? 1 : -1)) : 0;
  const klick = S.phase === 'tun' && (S.tun === 'aepfel' || S.tun === 'bloecke') ? ['korb:l', 'korb:r'] : null;
  return waage(L, Rr, kipp, kipp ? (kipp > 0 ? 'Waage: links ist schwerer' : 'Waage: rechts ist schwerer') : `Waage im Gleichgewicht: ${S.e.text} = ${S.phase === 'rechne' ? S.rechnung : M.fmt(S.e.r)}`, klick);
}
function geschichtenBild() {
  const t = G.t, a = t.a; let o = '';
  const kiste = (x, y, w) => holz(x, y, w || 120, 90, '?', 40);
  const viele = (x, y, n) => n <= 8 ? haufen(x, y, n, 4) : block(x, y, n + ' Äpfel');
  if (t.typ === 1) o = kiste(90, 130) + `<path d="M400 175H240m0 0l20-14m-20 14l20 14" stroke="#2876c8" stroke-width="7" fill="none"/>` + viele(490, 220, a);
  else if (t.typ === 2) o = kiste(90, 130) + `<path d="M240 175H400m0 0l-20-14m20 14l-20 14" stroke="#c23a2e" stroke-width="7" fill="none"/>` + viele(490, 220, a);
  else if (t.typ === 3) { const n = Math.min(a, 9), w = Math.min(100, 540 / n - 10); for (let i = 0; i < n; i++) o += kiste(300 - n * (w + 10) / 2 + i * (w + 10) + 5, 90, w); o += R(60, 205, 480, 8, 4, '#7f9290') + T(300, 260, `zusammen ${t.b} Äpfel`, 30); }
  else { o = kiste(240, 30); const n = Math.min(a, 9), s = 540 / n; for (let i = 0; i < n; i++) { const x = 30 + s * i + s / 2; o += `<path d="M300 130L${x} 215" stroke="#7f9290" stroke-width="3"/><path d="M${x - 24} 222h48l-8 34h-32z" fill="#c9935b" stroke="#8d5f30" stroke-width="3"/>`; } o += T(300, 300, `jedes Kind: ${t.b} Äpfel`, 28); }
  return `<svg viewBox="0 0 600 330" role="img" aria-label="Bild zur Geschichte">${o}</svg>`;
}
const korbBild = n => `<svg viewBox="0 0 92 56" aria-hidden="true">${n > 0 ? apfel(32, 22) + (n > 1 ? apfel(52, 20) : '') + (n > 2 ? apfel(68, 24) : '') : ''}<path d="M8 24h76l-10 30H18z" fill="#c9935b" stroke="#8d5f30" stroke-width="3"/><path d="M6 24h80" stroke="#8d5f30" stroke-width="6" stroke-linecap="round"/><path d="M12 39h68M32 26v26M58 26v26" stroke="#a9763f" stroke-width="2.5"/></svg>`;

/* ================= Aufbau der Seite ================= */
const laut = welches => window.ZVorlesen && ZVorlesen.kann() ? `<button type="button" class="zv-knopf" data-a="laut:${welches}" data-laut aria-label="Vorlesen">${ZVorlesen.icon()}</button>` : '';
function sprechText(s) {
  return s.replace(/x : (\d+)/g, 'x geteilt durch $1').replace(/ : /g, ' geteilt durch ').replace(/ · /g, ' mal ').replace(/(\d)x/g, '$1 x')
    .replace(/ \+ /g, ' plus ').replace(/ − (\d)/g, ' minus $1').replace(/ = /g, ' gleich ').replace(/\|/g, '');
}
/* eigenes Monster des Kindes (0.14.0): Aussehen aus dem Monster-Profil, ohne Anmeldung das Startmonster */
function monsterBild() { try { const M = window.MonsterProfil, d = M && M.zeichenDaten ? M.zeichenDaten({}) : {}; return monsterStage(Object.assign({}, d, { blink: true, size: 72, deko: 0, expr: 'freude' })); } catch (e) { return ''; } }
if (window.MonsterProfil && MonsterProfil.beiAenderung) MonsterProfil.beiAenderung(() => document.querySelectorAll('#app .mon').forEach(m => { m.innerHTML = monsterBild(); }));
function knopf(a, inhalt, klasse, extra) { const z = zielKnopf(); return `<button type="button" class="${klasse || 'btn'}${z === a ? ' ziel' : ''}" data-a="${a}" ${extra || ''}>${inhalt}</button>`; }

/* Hilfe 2: die Stelle bei x hervorheben */
const markiert = l => esc(l).replace(/( [+−] \d+| : \d+|^\d+(?=x))(?!.*[+−:])/, '<mark style="background:#fbe7bd;border-radius:6px">$1</mark>');
function heftHTML() {
  const S = G.S, zellen = [];
  const op = t => { const k = t[0] === '+' ? 'plus' : t[0] === MINUS ? 'minus' : ''; return `<span class="st ${k}">${esc(t)}</span>`; };
  const reihe = (l, r, o) => `<span class="l">${l}</span><span>=</span><span>${r}</span>${o ? op(o) : '<span></span>'}`;
  const feld = () => `<span class="feld" aria-label="Eingabefeld">${esc(S.eingabe) || '&nbsp;'}</span>`;
  const offen = S.zeilen[S.zeilen.length - 1];
  S.zeilen.forEach((z, i) => {
    if (z.voll) return zellen.push(`<span class="voll">${esc(z.voll)}</span>`);
    let o = z.op; if (S.phase === 'zahl' && i === S.zeilen.length - 1) o = null;
    if (S.phase === 'zahl' && z === offen) zellen.push(`<span class="l">${esc(z.l)}</span><span>=</span><span>${esc(z.r)}</span><span class="st ${S.op === '+' ? 'plus' : S.op === MINUS ? 'minus' : ''}">${S.op} ${feld()}</span>`);
    else zellen.push(reihe(G.hilfe === 2 && S.phase === 'op' && z === offen ? markiert(z.l) : esc(z.l), esc(z.r), o));
  });
  if (S.phase === 'rechne') zellen.push(reihe(esc(S.e.text), feld()));
  if (S.phase === 'probe' || S.phase === 'vergleich') {
    zellen.push(`<span class="voll">Dein Ergebnis: x = ${S.vermutung}</span><span class="voll">Gegenprobe:</span>`);
    zellen.push(reihe(esc(eingesetzt(S.vermutung)), S.phase === 'probe' ? feld() : S.probeWert));
    if (S.phase === 'vergleich') zellen.push(`<span class="l">${S.probeWert}</span><span>?</span><span>${M.fmt(start().r)}</span><span></span>`);
  }
  if (S.phase === 'fertig' && einst.probe) zellen.push(`<span class="voll">Gegenprobe:</span>` + reihe(esc(eingesetzt(M.fmt(S.e.r))), M.fmt(start().r) + ' ✓'));
  if (S.phase === 'bau') zellen.push(`<span class="voll" style="font-size:1.1em;color:var(--ink)">${esc(S.tokens.join(' ')) || ''} □</span><span class="voll">x = Äpfel in einer Kiste</span>`);
  if (S.phase === 'wahl') zellen.push('<span class="voll">x = Äpfel in einer Kiste</span>');
  const lang = S.zeilen.some(z => z.l && (z.l + z.r).length > 14);
  return `<div class="zeilen${lang ? ' lang' : ''}">${zellen.join('')}</div>`;
}
const EINGABE = ['zahl', 'rechne', 'probe'];
function seiteHTML() {
  const S = G.S;
  if (S.phase === 'frage') return `<div class="heft">${heftHTML()}</div><div class="karten">${karten().map(([a, b], i) => knopf('frage:' + (i + 1), `${a}<small>${b}</small>`)).join('')}</div>`;
  if (S.phase === 'wahl') return `<div class="karten">${G.optionen.map((o, i) => knopf('wahl:' + i, esc(o.text))).join('')}</div>`;
  const bildKnopf = G.L >= 2 && !G.einfuehrung && zeigbar(S.e) && !['bau'].includes(S.phase) ? knopf('bild', S.bildAn ? '▣ Bild aus' : '▣ Bild zeigen', 'btn klein', `aria-pressed="${S.bildAn}"`) : '';
  let o = `<div class="heftkopf"><span>Rechenheft</span>${bildKnopf}</div><div class="heft">${heftHTML()}</div>`;
  if (EINGABE.includes(S.phase)) o += `<div class="tasten" role="group" aria-label="Zahlenfeld">${['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(z => knopf('z:' + z, z, 'taste')).join('')}<span></span>${knopf('z:0', '0', 'taste')}${knopf('loesch', '⌫', 'taste', 'aria-label="Ziffer löschen"')}${knopf('ok', 'OK', 'ok')}</div>`;
  return o;
}
function aktionHTML() {
  const S = G.S, z = (G.verlauf.length && S.phase !== 'fertig') ? knopf('zurueck', '↶ Zurück', 'btn klein') : '';
  if (S.phase === 'op') return OPS.map(([o, n, k]) => knopf('op:' + o, `<i aria-hidden="true">${o}</i>${n}`, 'op ' + k, `aria-label="${n}"`)).join('') + z;
  if (S.phase === 'bau') {
    const t = G.t, teile = ['x', ...[...new Set([t.a, t.b])].sort((p, q) => p - q).map(String), '=', '+', MINUS, '·', ':'];
    return `<div class="bausteine">${teile.map(k => knopf('tok:' + k, k)).join('')}${knopf('tokdel', '⌫', 'btn', 'aria-label="letzten Baustein löschen"')}${knopf('bauok', 'OK', 'btn haupt')}</div>`;
  }
  if (S.phase === 'tun') {
    if (S.tun === 'aepfel' || S.tun === 'bloecke') {
      const b = s => {
        const wo = s === 'l' ? 'links' : 'rechts', voll = S.weg[s] >= (S.tun === 'bloecke' ? 1 : S.k);
        if (S.tun === 'bloecke') return knopf('korb:' + s, `${wo === 'links' ? 'Links' : 'Rechts'} ${S.op} ${S.k}${voll ? ' ✓' : ''}`, 'btn');
        const text = S.op === '+' ? `dazu: ${S.weg[s]}` : `entfernt: ${S.weg[s]}`;
        return knopf('korb:' + s, `${korbBild(S.op === '+' ? 3 : S.weg[s])}<span>${S.op === '+' ? 'Vorrat ' : ''}${wo}</span><span>${text}</span>`, 'korb' + (voll ? '' : ' aktiv'), `aria-label="${wo}: einen Apfel ${S.op === '+' ? 'dazulegen' : 'wegnehmen'}, ${text}"`);
      };
      return b('l') + z + b('r');
    }
    if (S.tun === 'gruppen') return [...Array(S.k).keys()].map(i => knopf('gruppe:' + i, 'Gruppe ' + (i + 1))).join('') + z;
    if (S.tun === 'teile') return knopf('teil', 'Noch ein Teil dazu', 'btn haupt') + z;
    return knopf('mach', `Auf beiden Seiten ${S.op} ${S.k}`, 'btn haupt') + z;
  }
  if (S.phase === 'umweg') return knopf('zurueck', '↶ Zurück') + (M.weiterMoeglich(S.e) ? knopf('weiterum', 'Weiter umformen') : '');
  if (S.phase === 'vergleich') return knopf('gleich:1', '= Gleich') + knopf('gleich:0', '≠ Nicht gleich') + z;
  if (S.phase === 'fertig') return knopf('weiter', G.einfuehrung ? 'Zum Start' : 'Weiter →', 'btn haupt');
  return z;
}
function blaseDaten() {
  const S = G.S;
  if (G.hilfe) return { text: `Hilfe ${G.hilfe}: ${hilfen()[G.hilfe - 1]}`, art: 'hilfe' };
  if (S.msg) return S.msg;
  if (S.phase === 'tun' && S.tun === 'aepfel' && (Math.abs(S.weg.l - S.weg.r) > 1 || (S.weg.l !== S.weg.r && Math.max(S.weg.l, S.weg.r) >= S.k))) return { text: 'Links und rechts muss gleich viel verändert werden.', art: '' };
  if (S.phase === 'rechne' && S.op === ':' && S.alt && M.isInt(S.alt.p)) return { text: `Eine von ${S.k} gleichen Gruppen bleibt.`, art: '' };
  if (S.phase === 'rechne' && S.op === '·') return { text: `${S.k} Teile ergeben eine ganze Kiste.`, art: '' };
  return null;
}
function kopf(mitte) {
  return window.ZKopf ? ZKopf.html(mitte) : `<header class="zr-kopf"><button data-a="start">Zurück</button><h1>Obststand</h1></header>`;
}
/* Welt-Startseite „Wochenmarkt“ (plattform/weltstart.js, 0.10.0, 26.12.2026): je Stufe ein Marktstand, Plus blau, Minus rot.
   Der große Stand in der Mitte bleibt frei (Reserve für den eigenen Obststand). Auf jedem Schild ein Kästchen für den Stand der Stufe (0.11.0). */
const WELT_STAND = [null, [41, 577, 128, 48], [222, 577, 121, 48], [390, 577, 121, 48], [901, 577, 118, 48], [1065, 577, 119, 48], [1230, 576, 118, 49], [1393, 576, 116, 49]];
/* Graue Ausschnitte der Marktstände (bilder/grau/) – gesperrte Stufen grau (0.12.0) */
const WELT_STAND_GRAU = [null, ['bilder/grau/markt-s1.webp', 11, 494, 187, 368], ['bilder/grau/markt-s2.webp', 195, 494, 173, 368], ['bilder/grau/markt-s3.webp', 365, 494, 172, 368], ['bilder/grau/markt-s4.webp', 877, 494, 168, 368], ['bilder/grau/markt-s5.webp', 1042, 494, 167, 368], ['bilder/grau/markt-s6.webp', 1206, 494, 168, 368], ['bilder/grau/markt-s7.webp', 1371, 494, 163, 368]];
const WELT_TITEL = [null, 'Plus', 'Minus', 'Mal', 'Geteilt', 'Gemischt', 'Textaufgaben', 'Zwei Schritte'];
const WELT_UNTER = [null, 'x + 4 = 9', 'x − 4 = 5', '3x = 15', 'x : 3 = 4', '+  −  ·  :', 'aus Geschichten', '3x + 4 = 19'];
function weltHTML() {
  const orte = WELT_STAND.slice(1).map((f, i) => { const n = i + 1, offen = stufeOffen(n), zuText = 'Schaffe zuerst „' + STUFEN[n - 1 || 1][0] + '“.';
    return { x: f[0], y: f[1], w: f[2], h: f[3], grau: WELT_STAND_GRAU[n], titel: WELT_TITEL[n], name: 'Stufe ' + n + ': ' + STUFEN[n][0], unter: WELT_UNTER[n], zu: !offen, zuText,
      stufen: [stufeStand(n)], attrs: offen ? 'data-a="stufe:' + n + '"' : 'data-zw-zu="' + esc(zuText) + '"' }; });
  const e = ZS() ? ZS().empfehlung() : null, gemerkt = +lies(jeKind('gw_letzte'), 0) || 0, neu = !gemerkt;
  const letzte = e ? e.stufe : Math.min(7, Math.max(1, gemerkt || 1));
  // eigenes Monster mit Kulisse (0.14.1): ohne monster setzt der Baustein das eigene Monster ein und frischt es nach dem Laden auf
  const tipp = { monster: null,
    text: neu ? '<b>Willkommen auf dem Markt!</b><small>Fang beim blauen Stand an oder tippe auf „Los geht\'s“.</small>' : 'Weiter geht\'s mit <b>' + esc(STUFEN[letzte][0]) + '</b><small>Oder tippe auf einen anderen Stand.</small>',
    knopf: { text: 'Los geht\'s', attrs: 'data-a="stufe:' + letzte + '"' } };
  const andere = einst.laenge === 5 ? 10 : 5;
  return kopf({ titel: 'Obststand', hell: true, zahnrad: 'data-a="zahnrad"' }) + ZWelt.html({ bild: 'bilder/markt.webp', breite: 1536, hoehe: 1024, himmel: '#9dcffc', boden: '#d3cac8', orte, tipp, schrift: 0.8, tippBoden: true,
    knoepfe: `<button class="zw-einf" type="button" data-a="laenge:${andere}" aria-label="Runde mit ${andere} Aufgaben wählen">Runde: ${einst.laenge} Aufgaben</button><button class="zw-einf" type="button" data-a="intro">Einführung</button>` });
}
function startHTML() {
  if (window.ZWelt) return weltHTML();
  return kopf({ titel: 'Obststand', hell: true, zahnrad: 'data-a="zahnrad"' }) + `<div class="start"><h1>Gleichungs-Waage</h1>
  <div class="wahl" role="group" aria-label="Länge der Runde">${[5, 10].map(n => `<button class="btn" data-a="laenge:${n}" aria-pressed="${einst.laenge === n}">${n === 5 ? 'Kurze' : 'Normale'} Runde: ${n} Aufgaben</button>`).join('')}<button class="btn" data-a="intro">Einführung ansehen</button></div>
  <div class="stufen">${STUFEN.slice(1).map(([t, f], i) => `<button class="stufe ${ZS() ? ZS().klasse('g', i + 1) : ''}" data-a="stufe:${i + 1}"><b>Stufe ${i + 1}</b><strong>${t}</strong><span>${f}</span>${ZS() ? ZS().markeHTML('g', i + 1) : ''}</button>`).join('')}</div></div>`;
}
function introWaage() {
  const l = 2 - G.weg.l, r = 5 - G.weg.r, auf = G.s === 11;
  let L = `<g class="ei-kiste">${holz(-98, -62, 92, 62, 'x', 38)}</g>`;
  if (auf) L += `<g class="ei-kiste">${haufen(-52, -64, 3, 3)}</g>`;   // die Kiste geht auf: 3 Äpfel
  L += `<g class="ei-lapf">${haufen(56, 0, l, 2)}</g>`;
  const Rr = `<g class="ei-rapf">${haufen(0, 0, r, 5)}</g>`, kipp = sgn(G.weg.r - G.weg.l);
  return waage(L, Rr, kipp, kipp ? 'Waage: rechts ist schwerer' : 'Waage im Gleichgewicht');
}
function introHeft() {
  if (G.s < 5) return '<div class="zeilen"></div>';
  const feld = `<span class="feld" aria-label="Eingabefeld">${esc(G.eingabe) || '&nbsp;'}</span>`;
  const reihe = (l, r, o, kl) => `<span class="l ${kl || ''}">${l}</span><span class="${kl || ''}">=</span><span class="${kl || ''}">${r}</span>${o || '<span></span>'}`;
  const strich = G.s > 9 ? `<span class="st minus">${MINUS} 2</span>` : G.s === 9 && G.teil ? `<span class="st minus">${MINUS} ${feld}</span>` : '';
  let o = reihe('x <span class="plus">+</span> 2', '5', strich);
  if (G.s >= 10) o += reihe('x', `5 <span class="minus">${MINUS}</span> 2`, '', 'ei-rechnung');
  if (G.s === 10) o += reihe('x', feld);
  if (G.s === 11) o += reihe('x', '3', '', 'ei-ergebnis');
  return `<div class="zeilen">${o}</div>`;
}
function introHTML() {
  const s = introSchritt(), darf = a => (s.tippen || []).includes(a);
  const b = (a, inhalt, kl, extra) => `<button type="button" class="${kl}" data-a="${a}" ${darf(a) ? '' : 'disabled'} ${extra || ''}>${inhalt}</button>`;
  let akt = '', tasten = '';
  if (G.s === 6 || G.s === 7) akt = ['l', 'r'].map(k => { const n = G.weg[k], wo = k === 'l' ? 'links' : 'rechts';
    return b('ei:korb:' + k, `${korbBild(n)}<span>${wo}</span><span>entfernt: ${n}</span>`, 'korb' + (darf('ei:korb:' + k) ? ' aktiv' : ''), `aria-label="${wo}: einen Apfel wegnehmen, entfernt: ${n}"`); }).join('');
  else if (G.s === 9 && !G.teil) akt = OPS.map(([o, n, k]) => b('ei:op' + (o === MINUS ? '' : ':' + n), `<i aria-hidden="true">${o}</i>${n}`, 'op ' + k, `aria-label="${n}"`)).join('');
  if ((G.s === 9 && G.teil) || G.s === 10) tasten = `<div class="tasten" role="group" aria-label="Zahlenfeld">${['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(z => b('ei:z:' + z, z, 'taste')).join('')}<span></span>${b('ei:z:0', '0', 'taste')}<span></span>${b('ei:ok', 'OK', 'ok')}</div>`;
  G.text = reintext(s.text);
  return kopf({ titel: 'Einführung', hell: true, monster: false, heim: false }) +
    `<main class="ei"><div class="ei-platz"></div><div class="bild karte ei-waage">${introWaage()}</div>
     <div class="ei-akt">${akt}</div>
     <aside class="seite karte" aria-label="Rechenheft"><div class="heftkopf"><span>Rechenheft</span></div><div class="heft">${introHeft()}</div>${tasten}</aside></main>`;
}
const reintext = h => String(h).replace(/<[^>]*>/g, '');
const PHASE = { wahl: 'Gleichung finden', bau: 'Gleichung finden', frage: 'Umformen', op: 'Umformen', zahl: 'Umformen', tun: 'Umformen', umweg: 'Umformen', rechne: 'Rechnen', probe: 'Gegenprobe', vergleich: 'Gegenprobe', fertig: 'Geschafft' };
function spielHTML() {
  const S = G.S, a = auftrag(), b = blaseDaten();
  let aufgabe;
  if (G.story) {
    const [saetze, frage] = G.story, hi = S.phase === 'bau' ? (S.tokens.includes('=') ? 2 : S.tokens.some(k => '+−·:'.includes(k)) ? 1 : 0) : -1;
    aufgabe = `<div class="story">${saetze.map((s, i) => i === hi ? `<mark>${s}</mark>` : `<span>${s}</span>`).join('<br>')}<b>${frage}</b></div>${laut('aufgabe')}`;
  } else aufgabe = `<div class="gl">${esc(start().text)} = ${M.fmt(start().r)}</div>`;
  const bild = bildHTML();
  G.text = a.join(' '); G.blase = b ? b.text : '';
  return kopf({ titel: 'Obststand', zurueck: 'data-a="start"', hell: true, infos: [G.einfuehrung ? 'Einführung 3 von 3' : `Aufgabe ${G.i + 1}/${G.n}`, PHASE[S.phase]], zahnrad: 'data-a="zahnrad"',
    knoepfe: [{ icon: 'hilfe', text: 'Hilfe', attrs: 'data-a="hilfe"', aria: 'Hilfe' }].concat(G.einfuehrung ? [] : [{ html: '<button type="button" class="zr-chip" data-a="nochmal" aria-label="Zeig\'s mir nochmal" title="Zeig\'s mir nochmal">↺ <span class="zk-wort">Zeig\'s mir nochmal</span></button>' }]), fortschritt: (G.i + (S.phase === 'fertig' ? 1 : 0)) / G.n }) +
    `<main class="spielfeld${EINGABE.includes(S.phase) ? ' eingabe' : ''}${bild ? '' : ' ohnebild'}">
      <div class="aufgabe karte">${aufgabe}</div>
      <div class="bild karte">${bild}</div>
      <div class="auftrag"><div><div class="t1">${esc(a[0])}</div>${a[1] ? `<div class="t2">${esc(a[1])}</div>` : ''}</div>${a[0] ? laut('auftrag') : ''}</div>
      <div class="aktion">${aktionHTML()}</div>
      <aside class="seite karte" aria-label="Rechenheft">${seiteHTML()}</aside>
      <div class="monster${b ? '' : ' still'}"><div class="mon" aria-hidden="true">${monsterBild()}</div>
        <div class="blase karte ${b ? b.art : ''}" ${b ? '' : 'hidden'}><span>${b ? esc(b.text) : ''}</span>${G.hilfe && G.hilfe < 3 ? '<button class="btn klein" data-a="hilfe">Mehr Hilfe</button>' : ''}${laut('blase')}</div></div>
    </main>`;
}
let letzteAnsage = '';
function zeichne() {
  if (G.seite === 'ende') return;
  const f = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-a');
  const alt = [...app.querySelectorAll('.bew[data-y]')].map(e => +e.dataset.y);
  if (window.ZVorlesen) ZVorlesen.stopp();
  app.innerHTML = G.seite === 'start' ? startHTML() : G.seite === 'intro' ? introHTML() : spielHTML();
  /* Schalen weich von der alten zur neuen Höhe */
  const neu = [...app.querySelectorAll('.bew[data-y]')];
  if (alt.length === neu.length) neu.forEach((e, i) => { const ziel = e.style.transform; if (alt[i] !== +e.dataset.y) { e.style.transform = ziel.replace(/,[^,]*\)$/, `, ${alt[i]}px)`); e.getBoundingClientRect(); e.style.transform = ziel; } });
  sperren();
  if (f) { const n = app.querySelector(`[data-a="${CSS.escape(f)}"]`); if (n) n.focus({ preventScroll: true }); }
  const h = app.querySelector('.heft'); if (h) h.scrollTop = h.scrollHeight;
  const ansage = G.seite === 'spiel' ? (G.blase || G.text) : G.text || '';
  if (ansage !== letzteAnsage) { letzteAnsage = ansage; document.getElementById('ansage').textContent = sprechText(ansage || ''); }
  einfuehrungGuide();
  if (G.seite === 'spiel' && G.zeigeEntnahme) { G.zeigeEntnahme = false; const b = app.querySelector('.bild svg'); fliegen(punkt(b, .25, .6), punkt(b, .08, .98), G.t.a); }
}
/* Einführung mit dem eigenen Monster (0.13.0): gemeinsamer Baustein plattform/einfuehrung.js, wie im Kontospiel.
   Die Blase zeigt den Hinweis und den Auftrag, die wichtige Stelle bleibt hell, der Rest ist abgedunkelt. */
function einfuehrungGuide() {
  const Z = window.ZEinfuehrung; if (!Z) return;
  const ueberspringen = () => { G = { seite: 'start' }; zeichne(); };
  if (G.seite === 'intro') {
    const s = introSchritt(), el = app.querySelectorAll('.ei-waage .bew[data-y]');
    if (el.length === 2) { el[0].classList.add('ei-links'); el[1].classList.add('ei-rechts'); }
    Z.zeigen({ id: 'ei' + G.s + '.' + G.teil, text: s.text, platz: '#app .ei-platz', ziel: s.hell, auch: s.auch ? [s.auch] : [],
      weiter: s.weiter ? (s.ende ? 'Zum Spiel' : 'Weiter') : '', ende: !!s.ende, beiWeiter: () => handle('ei:weiter'),
      beiSkip: () => { introBeenden(); zeichne(); }, sprechen: t => sprechText(t) });
    Z.fehler(''); return;
  }
  if (G.seite === 'spiel' && G.ue && !G.einfuehrung && G.S) return ueGuide();
  if (!gwSatz) Z.aus();
}
/* kleine Apfel-Flüge; nur Zierde, der Zustand ist vorher schon geändert. von/nach: Punkte auf dem Bildschirm */
const punkt = (el, fx, fy) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width * fx - 15, y: r.top + r.height * fy - 16 }; };
function fliegen(von, nach, n) {
  if (!von || !nach || !document.body.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-pe-bewegung') === 'wenig') return;
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'flug'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<svg viewBox="-16 -18 32 34">${apfel(0, 0)}</svg>`;
    d.style.left = von.x + 'px'; d.style.top = von.y + 'px'; document.body.appendChild(d);
    d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${nach.x - von.x}px,${nach.y - von.y}px)`, opacity: .3 }], { duration: 550, delay: i * 140, easing: 'ease-in', fill: 'both' }).onfinish = () => d.remove();
  }
}

/* ================= Eingaben ================= */
function tu(a) {
  const [was, wert] = [a.split(':')[0], a.slice(a.indexOf(':') + 1)];
  const S = G.S;
  if (was === 'laut') { if (window.ZVorlesen) ZVorlesen.sprechen(sprechText(wert === 'blase' ? G.blase : wert === 'aufgabe' ? G.story[0].join(' ') + ' ' + G.story[1] : G.text)); return false; }
  if (was === 'zahnrad') { if (PE) PE.oeffnen(); return false; }
  if (was === 'start') {
    if (G.seite === 'spiel' && !G.einfuehrung && (G.i > 0 || G.verlauf.length) && window.ZMeldung) {
      ZMeldung.frage({ titel: 'Runde beenden?', text: 'Diese Runde zählt dann nicht für die Stufe.' }).then(ja => { if (ja) { melden(true); G = { seite: 'start' }; zeichne(); } }); return false;
    }
    G = { seite: 'start' }; return true;
  }
  if (was === 'stufe') return starteRunde(+wert);
  if (was === 'nochmal') return nochmal();
  if (was === 'laenge') { einst.laenge = +wert; merke('gw_einst', einst); return true; }
  if (was === 'intro') { einfuehrungStart(); return true; }
  if (G.seite === 'intro') return introTu(a);
  if (G.seite !== 'spiel') return false;
  const P = S.phase;
  if (was === 'hilfe') { if (P === 'fertig') return false; G.hilfe = Math.min(3, G.hilfe + 1); G.hilfeGenutzt = true; return true; }
  if (was === 'zurueck') { zurueck(); return true; }
  if (was === 'bild') { S.bildAn = !S.bildAn; return true; }
  if (was === 'op' && P === 'op') { merkeZustand(); S.op = wert; S.phase = 'zahl'; S.eingabe = ''; S.msg = null; G.hilfe = 0; return true; }
  if (was === 'z' && EINGABE.includes(P)) { if (S.eingabe.length < 3) S.eingabe += wert; if (S.msg && S.msg.art === 'fehler') S.msg = null; G.hilfe = 0; return true; }
  if (was === 'loesch' && EINGABE.includes(P)) { S.eingabe = S.eingabe.slice(0, -1); return true; }
  if (was === 'ok' && EINGABE.includes(P)) { G.hilfe = 0; if (P === 'zahl') zahlOk(); else if (P === 'rechne') ergebnisOk(); else probeOk(); return true; }
  if (was === 'frage' && P === 'frage') { if (+wert === G.t.typ) { merkeZustand(); S.phase = 'op'; sag('Richtig.', 'gut'); G.hilfe = 0; } else fehler('Schau noch einmal auf das Zeichen neben x.'); return true; }
  if (was === 'wahl' && P === 'wahl') { G.hilfe = 0; waehle(+wert); return true; }
  if (was === 'tok' && P === 'bau') { if (S.tokens.length < 11) S.tokens.push(wert); S.msg = null; G.hilfe = 0; return true; }
  if (was === 'tokdel' && P === 'bau') { S.tokens.pop(); S.msg = null; return true; }
  if (was === 'bauok' && P === 'bau') { G.hilfe = 0; bauOk(); return true; }
  if (was === 'korb' && P === 'tun' && (S.tun === 'aepfel' || S.tun === 'bloecke')) {
    const max = S.tun === 'bloecke' ? 1 : S.k, seite = wert;
    if (S.weg[seite] >= max) { sag(`${seite === 'l' ? 'Links' : 'Rechts'} ist genug. Jetzt die andere Seite.`, ''); return true; }
    merkeZustand(); S.weg[seite]++; S.msg = null; G.hilfe = 0;
    if (S.tun === 'aepfel') {
      const bild = punkt(app.querySelector('.bild svg'), seite === 'l' ? .3 : .72, .55), korb = punkt(app.querySelector(`.korb[data-a="korb:${seite}"] svg`), .5, .4);
      if (S.op === '+') fliegen(korb, bild, 1); else fliegen(bild, korb, 1);
    }
    if (S.weg.l >= max && S.weg.r >= max) ausgefuehrt();
    return true;
  }
  if (was === 'gruppe' && P === 'tun' && S.tun === 'gruppen') {
    if (S.gruppe !== null) return false;
    merkeZustand(); S.gruppe = +wert; S.msg = { text: `Eine von ${S.k} gleichen Gruppen bleibt.`, art: '' }; G.hilfe = 0;
    const marke = G.S; setTimeout(() => { if (G.S === marke && G.S.phase === 'tun' && G.S.gruppe !== null) { ausgefuehrt(); zeichne(); } }, window.GW.pause);
    return true;
  }
  if (was === 'teil' && P === 'tun' && S.tun === 'teile') {
    if (S.teile >= S.k) return false;
    merkeZustand(); S.teile++; S.msg = null; G.hilfe = 0; if (S.teile >= S.k) ausgefuehrt(); return true;
  }
  if (was === 'mach' && P === 'tun' && S.tun === 'knopf') { merkeZustand(); ausgefuehrt(); return true; }
  if (was === 'weiterum' && P === 'umweg') { weiterUmformen(); return true; }
  if (was === 'gleich' && P === 'vergleich') { G.hilfe = 0; vergleich(wert === '1'); return true; }
  if (was === 'weiter' && P === 'fertig') { naechste(); return true; }
  return false;
}
function handle(a) {
  const jetzt = Date.now(); if (jetzt < sperre) return;
  const nur = ueErlaubt(); if (nur && !/^(laut|start|zahnrad)(:|$)/.test(a) && !nur.includes(a)) return;
  const vorher = G.seite + (G.S ? G.S.phase : '') + G.i;
  if (tu(a)) { zeichne(); if (vorher !== G.seite + (G.S ? G.S.phase : '') + G.i) sperre = jetzt + window.GW.sperre; }   // kein Doppeltipp auf den nächsten Schritt
}
document.addEventListener('click', ev => { const el = ev.target.closest && ev.target.closest('#app [data-a]'); if (el) handle(el.getAttribute('data-a')); });
/* Tippen mit Maus/Finger setzt keinen Tastaturfokus – so gilt Enter danach als OK */
document.addEventListener('mousedown', ev => { if (ev.target.closest && ev.target.closest('#app button')) ev.preventDefault(); });
document.addEventListener('keydown', ev => {
  if (G.seite !== 'spiel' || (window.ZMeldung && ZMeldung.offen()) || ev.ctrlKey || ev.metaKey) return;
  if (ev.target.closest && ev.target.closest('plattform-einstellungen')) return;
  const P = G.S.phase, knopfFokus = ev.target.closest && ev.target.closest('button');
  let a = null;
  if (/^[0-9]$/.test(ev.key) && EINGABE.includes(P)) a = 'z:' + ev.key;
  else if (ev.key === 'Backspace' && EINGABE.includes(P)) a = 'loesch';
  else if (ev.key === 'Enter' && !knopfFokus) a = EINGABE.includes(P) ? 'ok' : P === 'fertig' ? 'weiter' : P === 'bau' ? 'bauok' : null;
  if (a) { ev.preventDefault(); handle(a); }
});

/* ================= Einstellungen (Baustein) ================= */
function einstellungenBereich(platz) {
  const gruppe = (titel, name, werte) => `<p style="margin:10px 0 4px;font-weight:700">${titel}</p><div style="display:flex;gap:6px;flex-wrap:wrap">${werte.map(([v, t]) => `<button type="button" data-e="${name}" data-v="${v}" style="min-height:44px;padding:0 14px;border-radius:12px;border:2px solid #48806a;font:inherit;font-weight:700;cursor:pointer;background:${String(einst[name]) === v ? '#48806a' : '#fff'};color:${String(einst[name]) === v ? '#fff' : '#24393f'}">${t}</button>`).join('')}</div>`;
  const male = () => {
    platz.innerHTML = '<p style="margin:0;color:#5d7275;font-weight:700">Für Lehrkräfte</p>' + gruppe('Gegenprobe', 'probe', [['true', 'An'], ['false', 'Aus']]) + gruppe('Darstellung', 'darst', [['auto', 'Automatisch'], ['bild', 'Mit Bild'], ['ohne', 'Ohne Bild']]);
    platz.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => {
      const n = b.dataset.e; einst[n] = n === 'probe' ? b.dataset.v === 'true' : b.dataset.v; merke('gw_einst', einst); male();
      if (n === 'darst' && G.seite === 'spiel' && !G.einfuehrung) { G.L = stufenNiveau(G.stufe); if (G.S.phase !== 'tun') zeichne(); }
    }));
  };
  male();
}
if (PE) PE.init(K.peOptionen({ spielName: 'Obststand', version: VERSION, knopf: false, funktionen: { ton: false, musik: false }, spielBereich: einstellungenBereich, beiAenderung: () => zeichne() }));
if (ZS()) {
  ZStufen.init({ spiel: SPIEL_ID, kind: kindJetzt, bereiche: [{ id: 'g', name: SPIEL_NAME, stufen: STUFEN.slice(1).map(x => x[0]) }], beiAenderung: () => { if (G.seite === 'start') zeichne(); } });
  ZStufen.vorgabe(K.vorgabe()); ZStufen.laden();
}

window.GW = { pause: 900, sperre: 250, handle, stand: () => G, einst, niveau, zeichne, version: VERSION };
zeichne();
(window.ZEinfuehrung ? ZEinfuehrung.laden(SP) : Promise.resolve()).then(() => {
if (!lies('gw_intro', false) && !(window.ZEinfuehrung && ZEinfuehrung.gesehen(SP, 'spiel')) && window.ZMeldung && G.seite === 'start') {
  merke('gw_intro', true); if (window.ZEinfuehrung) ZEinfuehrung.merken(SP, 'spiel');
  ZMeldung.einfuehrung({ titel: 'Obststand', satz: 'Ich zeige dir kurz, wie die Waage geht.' }).then(w => { if (w === 'los') { einfuehrungStart(); zeichne(); } });
}});
})();
