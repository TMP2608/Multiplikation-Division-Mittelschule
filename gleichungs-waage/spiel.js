/* Gleichungs-Waage – Oberfläche und Abläufe. Rechnen: mathe.js. Rahmen: Bausteine aus ../plattform und ../kern. */
(function () {
'use strict';
const M = window.GWMathe, Q = M.Q, MINUS = '−', VERSION = '0.18.0', SPIEL_ID = 'gleichungs-waage', SPIEL_NAME = 'Gleichungs-Waage';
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
const einst = Object.assign({ probe: true }, lies('gw_einst', {}));
/* 0.17.0 (29.12.2026): je Marktstand ein Bereich mit 2 Stufen (1 mit Waage, 2 ohne), immer 10 Aufgaben je Runde. */
const RUNDE = 10;
const BEREICH = [null, 'plus', 'minus', 'mal', 'geteilt', 'gemischt', 'text', 'zwei'];
const TEILE = ['Mit Waage', 'Ohne Waage'];
/* Obst je Stand, passend zum Marktbild: [Einzahl, Mehrzahl] */
const OBST = [null, ['Apfel', 'Äpfel'], ['Birne', 'Birnen'], ['Orange', 'Orangen'], ['Pflaume', 'Pflaumen'], ['Traube', 'Trauben'], ['Banane', 'Bananen'], ['Kirsche', 'Kirschen']];
const obstNr = () => (typeof G !== 'undefined' && (G.seite === 'spiel' ? G.stufe : G.seite === 'intro' && G.st)) || 1;
const einObst = () => OBST[obstNr()][0], vielObst = () => OBST[obstNr()][1];
/* Kind, Postausgang, Nachricht der Lehrkraft (plattform/spielkern.js). Ohne Baustein läuft das Spiel als Gast. */
const K = window.ZSpielkern ? ZSpielkern.start({ id: SPIEL_ID, name: SPIEL_NAME, version: VERSION,
  postausgangKey: c => SPIEL_ID + '_out_v1:' + c, nameKey: c => SPIEL_ID + '_name:' + c, vorgabeKey: c => SPIEL_ID + '_vg_v1:' + c,
  beiVorgabe: v => { if (window.ZStufen) ZStufen.vorgabe(v); if (typeof G !== 'undefined' && G.seite === 'start') zeichne(); } })
  : { kind: () => ({ code: '', name: '' }), rundeMerken: () => false, peOptionen: x => x || {}, vorgabe: () => null };
const kindJetzt = () => K.kind();
const jeKind = k => kindJetzt().code ? k + ':' + kindJetzt().code : k;   // geteilte iPads: jedes Kind hat seinen eigenen Stand
let G = { seite: 'start' }, sperre = 0;

/* ================= Aufgaben ================= */
function zahlen(typ, gross, benutzt) {
  let a, x, b, c, v;
  for (let n = 0; n < 60; n++) {                // höchstens 60 Versuche, danach darf sich eine Aufgabe wiederholen
    if (typ === 1) { a = gross ? rnd(12, 48) : rnd(2, 5); x = gross ? rnd(11, 70) : rnd(2, 8); b = x + a; }
    else if (typ === 2) { a = gross ? rnd(12, 40) : rnd(2, 4); x = a + (gross ? rnd(11, 50) : rnd(2, 6)); b = x - a; }
    else if (typ === 3) { a = gross ? rnd(3, 9) : rnd(2, 4); x = gross ? rnd(6, 15) : rnd(2, 6); b = a * x; }
    else if (typ === 4) { a = gross ? rnd(3, 9) : rnd(2, 4); b = gross ? rnd(6, 12) : rnd(2, 6); x = a * b; }
    else if (typ >= 9) {
      a = rnd(2, 4); const m = rnd(2, 6); x = a * m; v = typ === 9 ? 1 : -1; c = rnd(1, typ === 9 ? 6 : m - 1); b = m + v * c;
    }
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
  if (t.typ >= 9) return M.gl(Q(1, t.a), Q(t.typ === 9 ? t.c : -t.c), Q(t.b));
  return M.gl(Q(t.a), Q(t.typ === 7 ? t.c : -t.c), Q(t.b));
}
function typenPlan(st, n) {
  if (st <= 4) return Array(n).fill(st);
  if (st === 7) { const l = [...Array(n).keys()].map(i => 7 + i % 4); for (let i = n - 1; i > 0; i--) { const j = rnd(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  const p = [...Array(n).keys()].map(i => i % 4 + 1);
  for (let i = n - 1; i > 0; i--) { const j = rnd(0, i); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}
const NAMEN = ['Mia', 'Tom', 'Ali', 'Lena', 'Ben', 'Sara'];
function geschichte(t) {
  const n = NAMEN[rnd(0, NAMEN.length - 1)], { a, b } = t, o = OBST[6][1];
  return [
    [[`In einer Kiste sind ${o}.`, `${n} legt ${a} ${o} dazu.`, `Jetzt sind es ${b} ${o}.`], `Wie viele ${o} waren zuerst in der Kiste?`],
    [[`In einer Kiste sind ${o}.`, `${n} nimmt ${a} ${o} heraus.`, `Jetzt sind noch ${b} ${o} in der Kiste.`], `Wie viele ${o} waren zuerst in der Kiste?`],
    [[`Am Stand stehen ${a} volle Kisten.`, `In jeder Kiste sind gleich viele ${o}.`, `Zusammen sind es ${b} ${o}.`], `Wie viele ${o} sind in einer Kiste?`],
    [[`In einer Kiste sind ${o}.`, `${a} Kinder teilen alle ${o} gerecht.`, `Jedes Kind bekommt ${b} ${o}.`], `Wie viele ${o} waren in der Kiste?`]][t.typ - 1];
}
function auswahl(t) {
  const { a, b, typ } = t, p = `x + ${a} = ${b}`, m = `x ${MINUS} ${a} = ${b}`, ml = `${a}x = ${b}`, d = `x : ${a} = ${b}`;
  const l = [[p, m, `x + ${b} = ${a}`, ml], [m, p, `${a} ${MINUS} x = ${b}`, `x ${MINUS} ${b} = ${a}`], [ml, p, d, `${b}x = ${a}`], [d, ml, m, `x : ${b} = ${a}`]][typ - 1];
  return l.map((text, i) => ({ text, ok: i === 0 })).sort(() => Math.random() - .5);
}

/* ================= Runde und Aufgabe ================= */
/* ---------- Stufen freischalten (plattform/stufen.js): Bereich = Stand, Stufe 1 mit Waage, Stufe 2 ohne.
   Weiter geht es nach 1 Runde mit mindestens 9 von 10 richtig; Stufe 2 zusätzlich höchstens 1× die Waage zeigen. ---------- */
const ZS = () => window.ZStufen || null;
const teilOffen = (st, teil) => !ZS() || ZS().offen(BEREICH[st], teil);
const stufeOffen = st => teilOffen(st, 1);
const teilStand = (st, teil) => ZS() ? ZS().zustand(BEREICH[st], teil) : 'offen';
const arbeitsTeil = st => ZS() ? ZS().arbeitsStufe(BEREICH[st]) : 1;
function starteRunde(st, teil) {
  teil = teil || arbeitsTeil(st);
  if (!teilOffen(st, teil)) return false;
  merke(jeKind('gw_letzte'), st);
  const Z = window.ZEinfuehrung;
  G = { liste: [], t0: Date.now(), gemeldet: false, seite: 'spiel', stufe: st, teil, n: RUNDE, i: 0, typen: typenPlan(st, RUNDE), benutzt: new Set(), geloest: 0, allein: 0, mitHilfe: 0, bildMal: 0 };
  neueAufgabe();
  if (teil === 1 && Z && Z.erstesMal(SP, st === 1 ? 'bereich-1' : 'erklaerung-' + st, gwGespielt(st))) einfuehrungStart(st, G);   // zählt nicht zu den 10
  return true;
}
function neueAufgabe() {
  const typ = G.typen[G.i];
  let t = zahlen(typ, false, G.benutzt);
  G.probe = einst.probe && G.i % 3 === 2;   // Gegenprobe nur ab und zu: Aufgabe 3, 6 und 9
  G.bild = false; G.hilfe = 0; G.hilfeGenutzt = false; G.fehler = 0; G.fehlerWo = []; G.verlauf = [];
  G.t = t; G.S = { e: gleichungVon(t), zeilen: [], phase: 'op', eingabe: '', msg: null, op: null, k: 0, tun: null, weg: { l: 0, r: 0 }, teile: 1, gruppe: null, vermutung: null, probeWert: null, tokens: [] };
  G.S.zeilen.push(zeile(G.S.e));
  if (G.stufe === 6) {
    G.story = geschichte(t); G.S.zeilen = [];
    if (G.i < Math.ceil(G.n * .4)) { G.S.phase = 'wahl'; G.optionen = auswahl(t); } else G.S.phase = 'bau';
  } else {
    G.story = null;
    if (G.stufe === 5 && G.i < 2) G.S.phase = 'frage';
    if (typ === 3 && G.i === 0) sag(`${t.a}x bedeutet ${t.a} · x.`, '');
    if (typ === 2 && G.i === 0 && G.teil === 1) { sag(`Aus der x-Kiste wurden ${t.a} ${vielObst()} genommen.`, ''); G.zeigeEntnahme = true; }
  }
}
const zeile = (e, mehr) => Object.assign({ l: e.text, r: M.fmt(e.r) }, mehr || {});
function sag(text, art) { G.S.msg = { text, art }; }
function fehler(text) {
  const p = G.S.phase, wo = p === 'wahl' || p === 'bau' ? 'gleichung' : p === 'rechne' ? 'rechnen' : p === 'probe' ? 'probe' : 'umformen';
  G.fehler++; if (G.fehlerWo && !G.fehlerWo.includes(wo)) G.fehlerWo.push(wo); sag(text, 'fehler');
  if (G.teil === 1 && window.ZEinfuehrung) ZEinfuehrung.antwort(false, nochmal);
}
/* „Zeig's mir nochmal“: die Erklärung des Stands */
function nochmal() {
  if (!G || G.seite !== 'spiel' || G.teil !== 1) return;
  einfuehrungStart(G.stufe, G); zeichne();
}
function merkeZustand() { G.verlauf.push(kopie(G.S)); if (G.verlauf.length > 80) G.verlauf.shift(); }
function zurueck() {
  if (!G.verlauf.length) return;
  G.S = G.verlauf.pop(); G.S.msg = null; G.S.eingabe = ''; G.hilfe = 0;
}
/* Ist der Zustand mit Äpfeln, Blöcken und Kisten zeigbar? */
function zeigbar(e) {
  const p = e.p, q = e.q, r = e.r;
  return M.isInt(q) && M.isInt(r) && r.n >= 0 && r.n <= 150 && Math.abs(q.n) <= 150 && ((M.isInt(p) && p.n >= 1 && p.n <= 9) || (p.n === 1 && p.d <= 9));
}
/* Passt der Zustand mit Obst auf die Waage? */
const malbar = e => zeigbar(e) && e.r.n <= 48 && Math.abs(e.q.n) <= 8 && (M.isInt(e.p) ? e.p.n <= 4 : e.p.d <= 6 && (e.q.n !== 0 || e.r.n <= 8));
const bildSichtbar = () => G.teil === 1 || G.bild;
const bildArt = e => malbar(e) && bildSichtbar() ? 'aepfel' : null;

/* ---------- Umformung ausgewählt und Zahl bestätigt ---------- */
function zahlOk() {
  const S = G.S, k = Number(S.eingabe);
  if (S.eingabe === '') return sag('Tippe zuerst eine Zahl.', 'fehler');
  const art = M.bewerte(S.e, S.op, k);
  if (art === 'div0') { S.eingabe = ''; return fehler('Durch 0 darfst du nicht teilen.'); }
  if (art === 'mal0') { S.eingabe = ''; return fehler('Mal 0 löscht die Information über x.'); }
  if (art === 'nichts') { S.eingabe = ''; return sag(S.op === '·' || S.op === ':' ? 'Mit 1 ändert sich nichts. Nimm eine andere Zahl.' : 'Mit 0 ändert sich nichts. Nimm eine andere Zahl.', ''); }
  if (G.teil === 1 && !malbar(M.wende(S.e, S.op, k))) { S.eingabe = ''; return fehler(S.e.q.n !== 0 && (S.op === '·' || S.op === ':') ? 'Zuerst muss das + oder − weg.' : 'So steht x nicht allein. Schau noch einmal auf die Waage.'); }
  merkeZustand(); S.k = k; S.eingabe = ''; S.msg = null; G.hilfe = 0;
  S.zeilen[S.zeilen.length - 1].op = S.op + ' ' + k;          // noch nicht ausgeführt: nur der Strich
  if (G.teil === 2) { S.art = art; return ausgefuehrt(); }        // Stufe 2: nur schreiben, keine Körbe
  S.phase = 'tun'; S.weg = { l: 0, r: 0 }; S.teile = 1; S.gruppe = null;
  const bild = bildArt(S.e), e = S.e;
  if (art === 'umweg' || !bild) S.tun = 'knopf';
  else if ((S.op === MINUS && e.q.n > 0) || (S.op === '+' && e.q.n < 0)) S.tun = bild === 'aepfel' && k <= 8 ? 'aepfel' : 'bloecke';
  else if (S.op === ':' && e.q.n === 0) S.tun = 'gruppen';
  else if (S.op === '·' && e.q.n === 0) S.tun = 'teile';
  else S.tun = 'knopf';
  S.art = art;
  if (art === 'nuetzlich' && (S.tun === 'gruppen' || S.tun === 'teile')) {   // erst rechnen (Tobias, 29.12.2026)
    S.vorab = true; S.neu = M.wende(S.e, S.op, k); S.alt = S.e; S.rechnung = `${M.fmt(S.e.r)} ${S.op} ${S.k}`;
    S.zeilen.push({ l: S.neu.text, r: S.rechnung }); S.phase = 'rechne';
  }
}
/* ---------- Die Umformung ist auf beiden Seiten ausgeführt ---------- */
function ausgefuehrt() {
  const S = G.S, alt = S.e, neu = M.wende(alt, S.op, S.k);
  S.alt = alt; S.e = neu; S.tun = null; G.hilfe = 0; S.msg = null;
  if (S.vorab) {                       // schon gerechnet: nach dem Sortieren geht es direkt weiter
    S.vorab = false;
    if (!M.geloest(neu)) { S.phase = 'op'; return; }
    if (G.probe) { S.vermutung = M.num(neu.r); S.phase = 'probe'; return; }
    return fertig();
  }
  if (S.art === 'umweg') {
    S.zeilen.push(zeile(neu)); S.phase = 'umweg';
    return sag(G.teil === 1 ? 'Die Waage bleibt gerade. Aber x steht noch nicht allein.' : 'Richtig gerechnet. Aber x steht noch nicht allein.', 'hilfe');
  }
  S.rechnung = `${M.fmt(alt.r)} ${S.op} ${S.k}`;
  S.zeilen.push({ l: neu.text, r: S.rechnung }); S.phase = 'rechne';
}
function weiterUmformen() { merkeZustand(); G.S.phase = 'op'; G.S.msg = null; G.hilfe = 0; }

/* ---------- Ergebnis ---------- */
function ergebnisOk() {
  const S = G.S; if (S.eingabe === '') return sag('Tippe zuerst eine Zahl.', 'fehler');
  const v = Number(S.eingabe), soll = M.num(S.vorab ? S.neu.r : S.e.r), fertigNach = M.geloest(S.e);
  S.eingabe = '';
  if (S.vorab) {
    if (v !== soll) return fehler(rechenTipp());
    merkeZustand(); S.zeilen.push(zeile(S.neu)); G.hilfe = 0; S.msg = null; S.phase = 'tun'; return;
  }
  const pz = fertigNach && G.probe ? probeZahl(v) : null;
  if (pz && M.isInt(pz) && pz.n >= 0) {   // sonst ließe sich die Probe nicht eintippen (kein Minus, kein Komma)                       // noch ungeprüft: „Dein Ergebnis“
    merkeZustand(); S.vermutung = v; S.phase = 'probe'; S.msg = null; G.hilfe = 0; return;
  }
  if (v !== soll) return fehler(rechenTipp());
  merkeZustand(); S.zeilen.push(zeile(S.e)); G.hilfe = 0; S.msg = null;
  if (fertigNach) fertig(); else { S.phase = 'op'; }
}
function rechenTipp() {
  if (!G.S.vorab && bildArt(G.S.e) === 'aepfel') return `Zähle die ${vielObst()} auf der rechten Schale.`;
  const a = G.S.k, o = G.S.op, r = M.num(G.S.alt.r);
  if (o === ':') return `Wie oft passt ${a} in ${r}? Gehe die ${a}er-Reihe.`;
  if (o === '·') return `${r} · ${a} heißt: ${a}-mal die ${r}.`;
  const z = a - a % 10, e = a % 10;
  return z && e ? `Rechne zuerst ${r} ${o} ${z}. Dann noch ${o} ${e}.` : `Gehe von ${r} in kleinen Schritten.`;
}
/* Probe in der ursprünglichen Gleichung */
const start = () => gleichungVon(G.t);
const eingesetzt = v => { const t = G.t; return [null, `${v} + ${t.a}`, `${v} ${MINUS} ${t.a}`, `${t.a} · ${v}`, `${v} : ${t.a}`, null, null, `${t.a} · ${v} + ${t.c}`, `${t.a} · ${v} ${MINUS} ${t.c}`, `${v} : ${t.a} + ${t.c}`, `${v} : ${t.a} ${MINUS} ${t.c}`][t.typ]; };
const probeZahl = v => { const e = start(); return M.add(M.mul(e.p, Q(v)), e.q); };
function probeOk() {
  const S = G.S; if (S.eingabe === '') return sag('Tippe zuerst eine Zahl.', 'fehler');
  const roh = S.eingabe, soll = probeZahl(S.vermutung); S.eingabe = '';
  if (!M.gleich(Q(Number(roh)), soll)) return fehler(`Rechne noch einmal ${eingesetzt(S.vermutung)}.`);
  merkeZustand(); S.probeWert = Number(roh); S.msg = null; G.hilfe = 0;
  if (M.gleich(Q(S.probeWert), start().r)) { S.zeilen.push({ l: 'x', r: M.fmt(S.e.r) }); return fertig(); }   // gleich sieht man direkt
  S.phase = 'rechne'; S.vermutung = null; S.probeWert = null; fehler('Die Gegenprobe passt nicht. Rechne x noch einmal.');
}
function fertig() {
  const S = G.S; S.phase = 'fertig'; G.hilfe = 0; if (G.teil === 1 && window.ZEinfuehrung) ZEinfuehrung.antwort(true);
  S.zeilen.forEach(z => { delete z.neu; });
  const allein = !G.hilfeGenutzt && !G.fehler;
  G.geloest++; if (allein) G.allein++; if (G.hilfeGenutzt) G.mitHilfe++;
  G.liste.push({ typ: G.t.typ, ok: allein ? 1 : 0, h: G.hilfeGenutzt ? 1 : 0, b: G.bild ? 1 : 0, d: G.fehlerWo.slice() });
  sag(`Richtig! x = ${M.fmt(S.e.r)}.`, 'gut');
}
function naechste() {
  if (G.i + 1 >= G.n) return ende();
  G.i++; neueAufgabe();
}
/* Runde melden (nur mit angemeldetem Kind; die Einführung zählt nie). c = ganz allein gelöst. */
function melden(abgebrochen) {
  if (!G || G.gemeldet || !G.liste || !G.liste.length) return; G.gemeldet = true;
  K.rundeMerken({ c: G.allein, f: G.liste.length - G.allein, z: { stufe: G.stufe, teil: G.teil, bild: G.bildMal, anzahl: G.n, gespielt: G.liste.length, hilfe: G.mitHilfe, abgebrochen: abgebrochen ? 1 : 0, dauer: Math.round((Date.now() - G.t0) / 1000), liste: G.liste } });
}
function ende() {
  const st = G.stufe, teil = G.teil, g = G.geloest, n = G.n, allein = G.allein, bildMal = G.bildMal;
  const zr = ZS() ? ZS().runde(BEREICH[st], teil, { richtig: allein, gesamt: n, mitHilfe: teil === 2 ? bildMal : 0 }) : null;   // vor melden(): der Spielkern hängt die Stufe an die Runde
  melden(false);
  const geschafft = allein >= 9 && (teil === 1 || bildMal <= 1);
  const spiele = (s, t) => () => { starteRunde(s, t); zeichne(); };
  const knoepfe = [{ text: 'Nochmal üben', aktion: spiele(st, teil) }];
  const weiter = teil === 1 ? (teilOffen(st, 2) ? { text: 'Stufe 2: ohne Waage', aktion: spiele(st, 2) } : null)
    : (st < 7 && geschafft && stufeOffen(st + 1) ? { text: 'Nächster Stand', aktion: spiele(st + 1, 1) } : { text: 'Stufe 1: mit Waage', aktion: spiele(st, 1) });
  if (weiter) { if (geschafft) knoepfe.unshift(weiter); else knoepfe.push(weiter); }
  knoepfe.push({ text: 'Zur Auswahl', aktion: () => { G = { seite: 'start' }; zeichne(); } });
  const text = geschafft ? (teil === 1 ? 'Super! Jetzt kommt Stufe 2 ohne Waage.' : st < 7 ? 'Super! Der nächste Stand ist offen.' : 'Super! Du hast alle Stände geschafft.')
    : allein < 9 ? 'Für die nächste Stufe brauchst du 9 von 10 richtig.' : 'Fast! Zeige die Waage höchstens 1-mal.';
  G = { seite: 'ende', geloest: g, allein, n, stufe: st };
  if (window.ZEndseite) {
    ZEndseite.zeigen({ richtig: g, gesamt: n, name: kindJetzt().name, wort: 'gelöst', satz: allein + ' davon ganz allein.', knoepfe,
      hinweis: { text, art: geschafft ? 'neu' : (zr && zr.nachher) || 'offen' } });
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
function waehle(i) { const o = G.optionen[i]; if (o.ok) { merkeZustand(); geschichteGeloest(); } else fehler(`Das passt nicht zur Geschichte. Was passiert mit den ${vielObst()}?`); }
function bauOk() {
  const tok = G.S.tokens, erg = M.pruefeBau(tok, G.t.typ, G.t.a, G.t.b);
  if (erg === 'ok') { merkeZustand(); geschichteGeloest(tok.join(' ')); }
  else if (erg === 'unfertig') fehler('Die Gleichung ist noch nicht fertig.');
  else if (erg === 'loesung') fehler('Das ist schon die Rechnung. Baue zuerst, was in der Geschichte passiert.');
  else fehler('Das passt noch nicht zur Geschichte. Lies den zweiten Satz noch einmal.');
}

/* ================= Einführung ================= */
/* 0.18.0 (29.12.2026, Abläufe von Tobias freigegeben, claude/Gleichungs-Waage_Erklaerungen_Entwurf.md): je Stand eine
   Aufgabe Schritt für Schritt, alle nach dem Vorbild des Plus-Stands. Antippbar ist nur, was zum Schritt gehört.
   Die Sprechblase hat oben einen eigenen festen Platz. Bei Mal und Geteilt: erst rechnen, dann sortiert bzw. legt man. */
const rot = '<span class="n">' + MINUS + '</span>', blau = '<span class="p">+</span>';
const sz = o => o === '+' ? blau : o === MINUS ? rot : o;
const q = x => '#app ' + x, knopfSel = a => q(`[data-a="${a}"]`);
/* Rechenheft: Zeile links = rechts | Umformung */
const HZ = (l, r, o, kl) => `<span class="l ${kl || ''}">${l}</span><span class="${kl || ''}">=</span><span class="${kl || ''}">${r}</span>${o || '<span></span>'}`;
const HO = (o, k) => `<span class="st ${o === '+' ? 'plus' : o === MINUS ? 'minus' : ''}">${o} ${k}</span>`;
const feld = () => `<span class="feld" aria-label="Eingabefeld">${esc(G.eingabe) || '&nbsp;'}</span>`;

/* Schritte */
const sag_ = (t, hell, bild, heft, mehr) => Object.assign({ t, hell, bild, heft, w: true }, mehr);
const tipp_ = (t, hell, tap, bild, heft, mehr) => Object.assign({ t, hell, tap, bild, heft }, mehr);
/* Umformung ins Heft: Zeichen, Zahl, OK. zeile(op) baut das Heft mit der Spalte rechts. */
function eintragen(start, o, k, bild, zeile) {
  return [
    tipp_(start + 'Tippe auf ' + sz(o) + '.', knopfSel('ei:op:' + o), ['ei:op:' + o], bild, () => zeile(''), { akt: 'ops' }),
    tipp_('Tippe auf ' + k + '.', knopfSel('ei:z:' + k), ['ei:z:' + k], bild, () => zeile(HO(o, feld())), { keys: true, auch: q('.heft .feld') }),
    tipp_('Tippe OK.', knopfSel('ei:ok'), ['ei:ok'], bild, () => zeile(HO(o, feld())), { keys: true, auch: q('.heft .feld'), ein: String(k) })];
}
function ausrechnen(text, erg, bild, vorher, mitFeld) {
  const ziffern = String(erg).split('').map(z => 'ei:z:' + z);
  return [
    tipp_(text + ' Tippe ' + erg + '.', knopfSel(ziffern[0]), ziffern, bild, () => vorher + mitFeld(feld()), { keys: true, auch: q('.heft .zeilen') }),
    tipp_('Tippe OK.', knopfSel('ei:ok'), ['ei:ok'], bild, () => vorher + mitFeld(feld()), { keys: true, auch: q('.heft .feld'), ein: String(erg) })];
}
/* Körbe: links oder rechts n-mal antippen */
const korb = (t, seite, mal, bild, heft, weg) => tipp_(t, knopfSel('ei:korb:' + seite), Array(mal).fill('ei:korb:' + seite), bild, heft, { akt: 'korb', weg, auch: q(seite === 'l' ? '.ei-lapf' : '.ei-rapf') });
const gleichViel = 'Jetzt ist die Waage wieder im Gleichgewicht. Das heißt, wir müssen auf beiden Seiten immer das Gleiche machen.';
const schief = 'Oh, die Waage ist nicht mehr im Gleichgewicht. ';

/* Mal-Teil (Mal-Stand und Schritt 2 bei „Zwei Schritte“): k Kisten = k·m Früchte */
function malTeil(k, m, obst, kopfZeilen) {
  const b = k * m, voll = { n: k, r: b }, gruppen = { gl: k, gr: { k, je: m } };
  const basis = o => kopfZeilen + HZ(k + 'x', b, o), rech = kopfZeilen + HZ(k + 'x', b, HO(':', k));
  const nach = rech + HZ('x', `${b} : ${k}`), fertigZ = rech + HZ('x', m, '', 'ei-ergebnis');
  return [
    sag_(`Es sind ${k} gleiche Kisten. Deshalb teilen wir durch ${k}.`, q('.ei-kiste'), voll, () => basis('')),
    ...eintragen('Das schreiben wir ins Heft. ', ':', k, voll, basis),
    ...ausrechnen(`Rechne jetzt ${b} : ${k}.`, m, voll, nach.replace(HZ('x', `${b} : ${k}`), '') + HZ('x', `${b} : ${k}`), f => HZ('x', f)),
    sag_(`Jetzt sind es ${k} Gruppen mit je ${m} ${obst}.`, q('.bild'), gruppen, () => fertigZ),
    tipp_('Wir brauchen nur 1 Kiste. Behalte links 1 Kiste.', q('.ei-akt'), null, gruppen, () => fertigZ, { akt: 'gl', k, wahl: [...Array(k).keys()].map(i => 'ei:gl:' + i), auch: q('.ei-links') }),
    tipp_(schief + 'Behalte rechts auch nur 1 Gruppe.', q('.ei-akt'), null, { gl: k, gr: { k, je: m }, selL: 0, kipp: -1 }, () => fertigZ, { akt: 'gr', k, wahl: [...Array(k).keys()].map(i => 'ei:gr:' + i), auch: q('.ei-rechts') }),
    sag_(gleichViel, q('.bild'), { gl: k, gr: { k, je: m }, selL: 0, selR: 0 }, () => fertigZ),
    sag_(`Jetzt steht im Heft x = ${m}. Wir wissen jetzt also, dass in 1 Kiste ${m} ${obst} sind.`, q('.heft .zeilen'), { n: 1, offen: m, r: m }, () => fertigZ, { auch: q('.ei-links'), ende: true })];
}

const SKRIPT = {
  1: () => {                                                                // x + 2 = 5 (Sätze von Tobias)
    const o = n => ({ n: 1, extra: 2 - n, r: 5 }), a = { n: 1, extra: 2, r: 5 }, nach = { n: 1, r: 3 };
    const z = s => HZ('x ' + blau + ' 2', '5', s), rech = z(HO(MINUS, 2)) + HZ('x', `5 ${rot} 2`);
    const h = () => z(''), leer = () => '', ende = () => z(HO(MINUS, 2)) + HZ('x', `5 ${rot} 2`) + HZ('x', '3', '', 'ei-ergebnis');
    return [
      sag_('Wir wissen nicht, wie viele Äpfel in der Kiste sind. Deshalb schreiben wir ein x auf die Kiste.', q('.ei-kiste'), a, leer),
      sag_('Auf der linken Seite der Waage ist die Kiste mit x Äpfeln und 2 weiteren Äpfeln.', q('.ei-links'), a, leer),
      sag_('Auf der rechten Seite der Waage sind 5 Äpfel.', q('.ei-rechts'), a, leer),
      sag_('Die Waage ist im Gleichgewicht. Das heißt, auf beiden Seiten sind gleich viele Äpfel.', q('.bild'), a, leer),
      sag_('So schreibt man das: x ' + blau + ' 2 = 5', q('.heft .zeilen'), a, h),
      korb('Wir wollen wissen, wie viele Äpfel in der Kiste sind. Nimm links die 2 Äpfel weg.', 'l', 2, n => Object.assign(o(n), { kipp: n ? -1 : 0 }), h, n => ({ l: n, r: 0 })),
      korb(schief + 'Nimm rechts auch 2 Äpfel weg.', 'r', 2, n => ({ n: 1, r: 5 - n, kipp: n < 2 ? -1 : 0 }), h, n => ({ l: 2, r: n })),
      sag_(gleichViel, q('.bild'), nach, h),
      ...eintragen('Das schreiben wir ins Heft. ', MINUS, 2, nach, z),
      ...ausrechnen(`Rechne jetzt 5 ${rot} 2.`, 3, nach, rech, f => HZ('x', f)),
      sag_('Jetzt steht im Heft x = 3. Wir wissen jetzt also, dass in der Kiste 3 Äpfel sind.', q('.heft .zeilen'), { n: 1, offen: 3, r: 3 }, ende, { auch: q('.ei-links'), ende: true })];
  },
  2: () => {                                                                // x − 2 = 3 (Birnen)
    const a = { n: 1, fehlt: 2, r: 3 }, voll = { n: 1, r: 5 };
    const z = s => HZ('x ' + rot + ' 2', '3', s), h = () => z(''), leer = () => '', rech = z(HO('+', 2)) + HZ('x', `3 ${blau} 2`);
    return [
      sag_('Wir wissen nicht, wie viele Birnen in der Kiste waren. Deshalb schreiben wir ein x auf die Kiste.', q('.ei-kiste'), { n: 1, r: 3 }, leer),
      sag_('Aus der Kiste wurden 2 Birnen genommen. Deshalb steht auf der Kiste x ' + rot + ' 2.', q('.ei-kiste'), a, leer, { raus: 2 }),
      sag_('Auf der rechten Seite der Waage sind 3 Birnen.', q('.ei-rechts'), a, leer),
      sag_('Die Waage ist im Gleichgewicht. Das heißt, auf beiden Seiten sind gleich viele Birnen.', q('.bild'), a, leer),
      sag_('So schreibt man das: x ' + rot + ' 2 = 3', q('.heft .zeilen'), a, h),
      korb('Wir wollen wissen, wie viele Birnen in der Kiste waren. Lege links die 2 Birnen zurück.', 'l', 2, n => ({ n: 1, fehlt: 2 - n, r: 3, kipp: n ? 1 : 0 }), h, n => ({ l: n, r: 0, dazu: true })),
      korb(schief + 'Lege rechts auch 2 Birnen dazu.', 'r', 2, n => ({ n: 1, r: 3 + n, kipp: n < 2 ? 1 : 0 }), h, n => ({ l: 2, r: n, dazu: true })),
      sag_(gleichViel, q('.bild'), voll, h),
      ...eintragen('Das schreiben wir ins Heft. ', '+', 2, voll, z),
      ...ausrechnen(`Rechne jetzt 3 ${blau} 2.`, 5, voll, rech, f => HZ('x', f)),
      sag_('Jetzt steht im Heft x = 5. Wir wissen jetzt also, dass in der Kiste 5 Birnen waren.', q('.heft .zeilen'), { n: 1, offen: 5, r: 5 }, () => rech + HZ('x', '5', '', 'ei-ergebnis'), { auch: q('.ei-links'), ende: true })];
  },
  3: () => {                                                                // 3x = 12 (Orangen)
    const a = { n: 3, r: 12 }, h = () => HZ('3x', '12'), leer = () => '';
    return [
      sag_('Wir wissen nicht, wie viele Orangen in einer Kiste sind. Deshalb schreiben wir ein x auf jede Kiste.', q('.ei-kiste'), a, leer),
      sag_('Auf der linken Seite der Waage sind 3 gleiche Kisten.', q('.ei-links'), a, leer),
      sag_('Auf der rechten Seite der Waage sind 12 Orangen.', q('.ei-rechts'), a, leer),
      sag_('Die Waage ist im Gleichgewicht. Das heißt, in den 3 Kisten sind zusammen 12 Orangen.', q('.bild'), a, leer),
      sag_('So schreibt man das: 3x = 12. 3x heißt 3 mal x.', q('.heft .zeilen'), a, h),
      sag_('Wir wollen wissen, wie viele Orangen in 1 Kiste sind.', q('.ei-kiste'), a, h),
      ...malTeil(3, 4, 'Orangen', '')];
  },
  4: () => {                                                                // x : 3 = 2 (Pflaumen)
    const a = { teil: 1, reihen: 1 }, h = () => HZ('x : 3', '2'), leer = () => '';
    const z = s => HZ('x : 3', '2', s), rech = z(HO('·', 3)) + HZ('x', '2 · 3'), fertigZ = z(HO('·', 3)) + HZ('x', '6', '', 'ei-ergebnis');
    return [
      sag_('Wir wissen nicht, wie viele Pflaumen in der ganzen Kiste sind. Deshalb schreiben wir ein x auf die Kiste.', q('.ei-kiste'), { teil: 3, reihen: 1 }, leer),
      sag_('Die Kiste wird in 3 gleiche Teile geteilt. Links steht nur 1 Teil.', q('.ei-links'), a, leer),
      sag_('Auf der rechten Seite der Waage sind 2 Pflaumen.', q('.ei-rechts'), a, leer),
      sag_('Die Waage ist im Gleichgewicht. Das heißt, beide Seiten sind gleich schwer.', q('.bild'), a, leer),
      sag_('So schreibt man das: x : 3 = 2', q('.heft .zeilen'), a, h),
      sag_('Wir wollen wissen, wie viele Pflaumen in der ganzen Kiste sind.', q('.ei-kiste'), a, h),
      sag_('Die Kiste wurde in 3 Teile geteilt. Deshalb rechnen wir mal 3.', q('.ei-kiste'), a, h),
      ...eintragen('Das schreiben wir ins Heft. ', '·', 3, a, z),
      ...ausrechnen('Rechne jetzt 2 · 3.', 6, a, rech, f => HZ('x', f)),
      tipp_('Lege links die 2 Teile dazu.', knopfSel('ei:teil'), ['ei:teil', 'ei:teil'], n => ({ teil: 1 + n, reihen: 1, kipp: n ? 1 : 0 }), () => fertigZ, { akt: 'teil', auch: q('.ei-links') }),
      korb(schief + 'Lege rechts auch 2-mal 2 Pflaumen dazu.', 'r', 2, n => ({ teil: 3, reihen: 1 + n, kipp: n < 2 ? 1 : 0 }), () => fertigZ, n => ({ r: n, dazu: true, nurR: true, je: 2 })),
      sag_(gleichViel, q('.bild'), { teil: 3, reihen: 3 }, () => fertigZ),
      sag_('Jetzt steht im Heft x = 6. Wir wissen jetzt also, dass in der Kiste 6 Pflaumen sind.', q('.heft .zeilen'), { teil: 3, reihen: 3 }, () => fertigZ, { auch: q('.ei-links'), ende: true })];
  },
  5: () => {                                                                // gemischt: x + 3 = 5 (Trauben)
    const a = { n: 1, extra: 3, r: 5 }, nach = { n: 1, r: 2 };
    const z = s => HZ('x <span class="ei-rz">' + blau + ' 3</span>', '5', s), h = () => z(''), rech = z(HO(MINUS, 3)) + HZ('x', `5 ${rot} 3`);
    return [
      sag_('Jetzt kommen alle Rechenarten gemischt.', q('.heft .zeilen'), a, h),
      sag_('Schau zuerst: Was wird mit x gerechnet? Hier steht ' + blau + ' 3.', q('.ei-rz'), a, h),
      sag_('Plus machst du mit Minus rückgängig. Mal machst du mit Geteilt rückgängig.', q('.ei-akt'), a, h, { akt: 'ops' }),
      ...eintragen('', MINUS, 3, a, z),
      ...ausrechnen(`Rechne jetzt 5 ${rot} 3.`, 2, nach, rech, f => HZ('x', f)),
      sag_('x = 2. Du hast es geschafft.', q('.heft .zeilen'), nach, () => rech + HZ('x', '2', '', 'ei-ergebnis'), { ende: true })];
  },
  6: () => {                                                                // Textaufgabe (Bananen)
    const a = { n: 1, extra: 2, r: 5 }, nach = { n: 1, r: 3 };
    const z = s => HZ('x ' + blau + ' 2', '5', s), h = () => z(''), leer = () => '', rech = z(HO(MINUS, 2)) + HZ('x', `5 ${rot} 2`);
    const teile = ['x', '+', '2', '=', '5'];
    const bauen = teile.map((t, i) => tipp_((i ? '' : 'Baue die Gleichung. ') + 'Tippe ' + sz(t) + '.', knopfSel('ei:tok:' + t), ['ei:tok:' + t], a, () => `<span class="voll ei-bauzeile">${teile.slice(0, i).join(' ')} □</span>`, { akt: 'bau', auch: q('.heft .zeilen') }));
    return [
      sag_('Das ist eine Geschichte. Daraus machen wir eine Gleichung.', q('.ei-story'), {}, leer),
      sag_('In der Kiste sind Bananen. Wie viele, wissen wir nicht. Dafür schreiben wir x.', q('.ei-s1'), { n: 1 }, leer, { auch: q('.ei-kiste') }),
      sag_('Tom legt 2 Bananen dazu. Das heißt ' + blau + ' 2.', q('.ei-s2'), { n: 1, extra: 2 }, leer, { auch: q('.ei-lapf') }),
      sag_('Jetzt sind es 5 Bananen. Das heißt = 5.', q('.ei-s3'), a, leer, { auch: q('.ei-rechts') }),
      ...bauen,
      tipp_('Tippe OK.', knopfSel('ei:tok:ok'), ['ei:tok:ok'], a, () => '<span class="voll ei-bauzeile">x + 2 = 5 □</span>', { akt: 'bau', auch: q('.heft .zeilen') }),
      sag_('So schreibt man die Geschichte: x ' + blau + ' 2 = 5', q('.heft .zeilen'), a, h),
      ...eintragen('Jetzt rechnest du wie beim Plus-Stand. ', MINUS, 2, a, z),
      ...ausrechnen(`Rechne jetzt 5 ${rot} 2.`, 3, nach, rech, f => HZ('x', f)),
      sag_('Zuerst waren 3 Bananen in der Kiste.', q('.ei-frage'), { n: 1, offen: 3, r: 3 }, () => rech + HZ('x', '3', '', 'ei-ergebnis'), { auch: q('.heft .zeilen'), ende: true })];
  },
  7: () => {                                                                // 2x + 1 = 7 (Kirschen): Plus-Schritt, dann Mal-Schritt
    const a = { n: 2, extra: 1, r: 7 }, nach = { n: 2, r: 6 };
    const z = s => HZ('2x ' + blau + ' 1', '7', s), h = () => z(''), leer = () => '', rech = z(HO(MINUS, 1)) + HZ('2x', `7 ${rot} 1`), nachZ = z(HO(MINUS, 1));
    return [
      sag_('Wir wissen nicht, wie viele Kirschen in einer Kiste sind. Deshalb schreiben wir ein x auf jede Kiste.', q('.ei-kiste'), a, leer),
      sag_('Auf der linken Seite der Waage sind 2 gleiche Kisten und 1 Kirsche.', q('.ei-links'), a, leer),
      sag_('Auf der rechten Seite der Waage sind 7 Kirschen.', q('.ei-rechts'), a, leer),
      sag_('Die Waage ist im Gleichgewicht. Das heißt, auf beiden Seiten sind gleich viele Kirschen.', q('.bild'), a, leer),
      sag_('So schreibt man das: 2x ' + blau + ' 1 = 7', q('.heft .zeilen'), a, h),
      korb('Wir wollen wissen, wie viele Kirschen in 1 Kiste sind. Nimm links die 1 Kirsche weg.', 'l', 1, n => ({ n: 2, extra: 1 - n, r: 7, kipp: n ? -1 : 0 }), h, n => ({ l: n, r: 0 })),
      korb(schief + 'Nimm rechts auch 1 Kirsche weg.', 'r', 1, n => ({ n: 2, r: 7 - n, kipp: n ? 0 : -1 }), h, n => ({ l: 1, r: n })),
      sag_(gleichViel, q('.bild'), nach, h),
      ...eintragen('Das schreiben wir ins Heft. ', MINUS, 1, nach, z),
      ...ausrechnen(`Rechne jetzt 7 ${rot} 1.`, 6, nach, rech, f => HZ('2x', f)),
      sag_('Jetzt steht im Heft 2x = 6.', q('.heft .zeilen'), nach, () => nachZ + HZ('2x', '6')),
      ...malTeil(2, 3, 'Kirschen', nachZ)];
  }
};
const SP = 'gleichungs-waage';
const gwGespielt = st => { try { return !!(ZS() && ZS().info && ZS().info(BEREICH[st], 1).runden > 0); } catch (e) { return false; } };
function einfuehrungStart(st, vorher) {
  if (window.ZEinfuehrung) ZEinfuehrung.merken(SP, st === 1 ? 'bereich-1' : 'erklaerung-' + st);
  G = { seite: 'intro', st, vorher: vorher || null, s: 0, z: 0, eingabe: '' };
  G.liste_ = SKRIPT[st]();
}
const introSchritt = () => G.liste_[G.s];
function introBeenden() { if (window.ZEinfuehrung) ZEinfuehrung.aus(); G = (G && G.vorher) || { seite: 'start' }; }
function introWeiter() {
  G.s++; G.z = 0; const s = introSchritt();
  G.eingabe = s.ein || '';
}
function introTu(a) {
  const s = introSchritt();
  if (a === 'ei:weiter') { if (!s.w) return false; if (s.ende) introBeenden(); else introWeiter(); return true; }
  if (s.wahl) { if (!s.wahl.includes(a)) return false; introWeiter(); return true; }
  if (!s.tap || s.tap[G.z] !== a) return false;
  if (a.startsWith('ei:korb:')) {
    const seite = a.slice(-1), w = s.weg(G.z + 1);
    const bild = punkt(app.querySelector('.ei-waage svg'), seite === 'l' ? .32 : .72, .5), k = punkt(app.querySelector(`[data-a="${a}"] svg`), .5, .4);
    if (w.dazu) fliegen(k, bild, w.je || 1); else fliegen(bild, k, 1);
  }
  if (a.startsWith('ei:z:')) G.eingabe += a.slice(5);
  G.z++;
  if (G.z >= s.tap.length) { const e = G.eingabe; introWeiter(); if (!introSchritt().ein && e && a.startsWith('ei:z:')) G.eingabe = e; }
  return true;
}

/* ================= Texte ================= */
const aepfel = n => n + ' ' + (n === 1 ? einObst() : vielObst());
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
    default: return [M.geloest(S.e) ? `x = ${M.fmt(S.e.r)}` : ''];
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
  if (S.phase === 'wahl' || S.phase === 'bau') return [[`x ist die Zahl der ${vielObst()} in einer Kiste. Was passiert in der Geschichte?`],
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
  if (S.phase === 'rechne') { const r = M.num(S.alt.r); return ['Die rechte Seite zeigt, wie groß x ist.', S.op === ':' ? `Wie oft passt ${S.k} in ${r}?` : S.op === '·' ? `${r} · ${S.k} heißt ${S.k}-mal die ${r}.` : 'Rechne erst die Zehner, dann die Einer.', `${S.rechnung} = ${M.fmt((S.vorab ? S.neu : S.e).r)}. Tippe ${M.fmt((S.vorab ? S.neu : S.e).r)} ein.`]; }
  if (S.phase === 'probe') return [`Setze für x die Zahl ${S.vermutung} ein.`, `Rechne ${eingesetzt(S.vermutung)}.`, `${eingesetzt(S.vermutung)} = ${M.fmt(probeZahl(S.vermutung))}.`];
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
const blatt = '<ellipse cx="9" cy="-13" rx="6" ry="3" fill="#4f7d46"/>';
const FRUCHT = [null, null,
  '<path d="M0 -10C6 -10 4 -3 9 1C16 7 10 14 0 14C-10 14 -16 7 -9 1C-4 -3 -6 -10 0 -10Z" fill="#b5c233"/><circle cx="-5" cy="6" r="3.5" fill="#dbe37a"/><path d="M0 -9q0 -5 4 -8" stroke="#7a5230" stroke-width="3" fill="none"/>',
  '<circle cx="0" cy="1" r="13" fill="#f39a1e"/><circle cx="-5" cy="-4" r="3.5" fill="#ffc766"/>' + blatt,
  '<ellipse cx="0" cy="2" rx="11" ry="13" fill="#6b4a9c"/><path d="M1 -10q4 10 0 23" stroke="#4d3278" stroke-width="2" fill="none"/><circle cx="-5" cy="-3" r="3" fill="#a68bd0"/>' + blatt,
  '<g fill="#8fb63a" stroke="#5f8023" stroke-width="1"><circle cx="-7" cy="-5" r="5.5"/><circle cx="3" cy="-6" r="5.5"/><circle cx="9" cy="0" r="5.5"/><circle cx="-2" cy="1" r="5.5"/><circle cx="3" cy="8" r="5.5"/><circle cx="-7" cy="6" r="5"/></g><path d="M0 -9q0 -5 4 -7" stroke="#7a5230" stroke-width="3" fill="none"/>',
  '<path d="M-13 -9C-12 8 2 15 14 8C3 8 -5 2 -7 -11Z" fill="#f6cf2e" stroke="#b98f12" stroke-width="2"/><path d="M-12 -10l4 -4" stroke="#6d5416" stroke-width="3"/>',
  '<path d="M0 -4Q0 -13 8 -16" stroke="#4f7d46" stroke-width="2.5" fill="none"/><circle cx="0" cy="5" r="11" fill="#c8202f"/><circle cx="-4" cy="1" r="3.5" fill="#f08a92"/>'];
const apfel = (x, y, k) => FRUCHT[obstNr()] ? `<g transform="translate(${x},${y}) scale(${k || 1})">${FRUCHT[obstNr()]}</g>` : `<g transform="translate(${x},${y}) scale(${k || 1})"><circle cx="-5" cy="2" r="10" fill="#7fa64d"/><circle cx="5" cy="2" r="10" fill="#6c9440"/><circle cx="-7" cy="-2" r="3.5" fill="#b9d37e"/><path d="M0 -6q0 -8 4 -11" stroke="#7a5230" stroke-width="3" fill="none"/><ellipse cx="9" cy="-13" rx="6" ry="3" fill="#4f7d46"/></g>`;
function holz(x, y, w, h, label, fs) {       // Holzkiste aus der bisherigen Probe
  const st = 'stroke="#86582c" stroke-width="3"'; let o = R(x, y + 12, w, h - 12, 4, '#d8a86c', st);
  for (const f of [.33, .66]) o += `<path d="M${x} ${y + 12 + (h - 12) * f}h${w}" stroke="#a9763f" stroke-width="2.5"/>`;
  for (const bx of [x, x + w - 9]) o += R(bx, y + 12, 9, h - 12, 3, '#b98049', st);
  o += R(x - 4, y, w + 8, 14, 5, '#c4894f', st) + R(x + 10, y + 21, w - 20, h - 28, (h - 28) / 2, '#f3d9ae', st);
  return o + `<text x="${x + w / 2}" y="${y + 21 + (h - 28) / 2 + fs * .34}" font-size="${fs}" font-weight="800" text-anchor="middle" fill="#4a2f1c">${label}</text>`;
}
const block = (cx, boden, text, farbe) => R(cx - 46, boden - 52, 92, 52, 11, '#e8d9a8', 'stroke="#b59a55" stroke-width="3"') + T(cx, boden - 17, text, 28, farbe);
/* Teilstück einer Kiste: ein Streifen aus k Teilen, der Rest ist nur angedeutet */
function teilKiste(x, boden, k, voll, beschriftet, name) {
  const w = 120, h = 68, y = boden - h, b = w / k; let o = '';
  if (voll >= k) return holz(x, y, w, h, name || 'x', 30);
  o += R(x, y + 12, w, h - 12, 4, 'none', 'stroke="#a9763f" stroke-width="2" stroke-dasharray="6 5"');
  for (let i = 0; i < voll; i++) {
    const px = x + i * b;
    o += R(px, y + 12, b, h - 12, 0, '#d8a86c', 'stroke="#86582c" stroke-width="3"') + R(px, y, b, 14, 0, '#c4894f', 'stroke="#86582c" stroke-width="3"') +
      `<path d="M${px} ${y + 31}h${b}M${px} ${y + 50}h${b}" stroke="#a9763f" stroke-width="2"/>`;
  }
  if (beschriftet) o += T(x + w / 2, y - 8, (name || 'x') + ' : ' + k, 24);
  return o;
}
/* Äpfel in Reihen, ohne Überlappung; (cx, boden) = Mitte unten */
function haufen(cx, boden, n, jeReihe) {
  let o = '';
  for (let i = 0; i < n; i++) { const reihe = Math.floor(i / jeReihe), inR = Math.min(jeReihe, n - reihe * jeReihe); o += apfel(cx - (inR - 1) * 16.5 + (i % jeReihe) * 33, boden - 13 - reihe * 31); }
  return o;
}
/* k gleiche Gruppen übereinander: links je pj Kisten, rechts je rj Früchte; die nicht gewählten verblassen */
function gruppenSVG(k, pj, rj, selL, selR, obst, aL, aR) {
  const h = Math.min(62, 200 / k); let L = '', Rr = '';
  for (let i = 0; i < k; i++) {
    const b = -i * h, stil = sel => `opacity="${sel !== null && sel !== i ? .18 : 1}"`;
    const rahmen = sel => R(-118, b - h + 3, 236, h - 6, 10, sel === i ? '#fff3cf' : 'transparent', `stroke="${sel === i ? '#d99b00' : '#7f9290'}" stroke-width="3"`);
    let l = '', re = '';
    for (let j = 0; j < pj; j++) l += `<g class="ei-kiste" transform="translate(${(j - (pj - 1) / 2) * 46},${b - 6}) scale(${Math.min(.62, (h - 10) / 72)})">${holz(-34, -64, 68, 64, 'x', 28)}</g>`;
    if (obst && rj <= 8) for (let j = 0; j < rj; j++) re += apfel((j - (rj - 1) / 2) * 27, b - h / 2 + 3, Math.min(.82, (h - 8) / 34));
    else re = T(0, b - h / 2 + 9, '?', 26);
    L += `<g data-a="${aL}${i}" style="cursor:pointer" ${stil(selL)}>${rahmen(selL)}${l}</g>`;
    Rr += `<g data-a="${aR}${i}" style="cursor:pointer" ${stil(selR)}>${rahmen(selR)}${re}</g>`;
  }
  return [L, Rr];
}
/* Inhalt der Schalen aus der Gleichung und dem, was schon getan ist. Ursprung: Mitte des Schalenbodens. */
function inhalt(art, gleichung, name) {
  const S = G.S, e = gleichung || S.e, X = name || 'x', tun = S.phase === 'tun' ? S.tun : null, p = e.p, q = e.q.n;
  let L = '', Rr = '';
  let r = e.r.n;
  const plusFertig = seite => tun === 'aepfel' ? S.weg[seite] : tun === 'bloecke' ? S.weg[seite] * S.k : 0;
  if (tun === 'gruppen') return gruppenSVG(S.k, e.p.n / S.k, r / S.k, S.gruppe, S.gruppe, art === 'aepfel', 'gruppe:', 'gruppe:');
  if (tun === 'teile' || (!M.isInt(p))) {       // x : k, auch mit + c oder − c
    const k = tun === 'teile' ? S.k : p.d, voll = tun === 'teile' ? S.teile : 1;
    const fehlt = q < 0 ? -q - plusFertig('l') : 0, extra = q > 0 ? q - plusFertig('l') : 0;
    r += plusFertig('r') * (q < 0 ? 1 : -1);
    L = teilKiste(-60, 0, k, voll, (tun !== 'teile' || voll < k) && !fehlt, X);
    if (fehlt > 0) L += `<text x="0" y="-76" font-size="24" font-weight="800" text-anchor="middle" fill="#24393f">${X} : ${k} <tspan fill="#c23a2e">− ${fehlt}</tspan></text>`;
    if (extra > 0) L = `<g transform="translate(-48,0)">${L}</g>` + haufen(62, 0, extra, 3);
    const gruppen = tun === 'teile' ? voll : 1;
    if (tun !== 'teile' && art === 'aepfel') Rr = haufen(0, 0, r, 8);
    else if (art === 'aepfel' && r <= 6) for (let i = 0; i < gruppen; i++) {
      const h = 34, b = -i * h; Rr += R(-100, b - h + 2, 200, h - 4, 9, 'none', 'stroke="#7f9290" stroke-width="2"');
      for (let j = 0; j < r; j++) Rr += apfel((j - (r - 1) / 2) * 30, b - h / 2 + 4);
    } else for (let i = 0; i < gruppen; i++) Rr += `<g transform="translate(${(i % 2 ? 1 : -1) * (gruppen > 1 ? 50 : 0)},${-Math.floor(i / 2) * 40}) scale(${gruppen > 2 ? .72 : 1})">${block(0, 0, r)}</g>`;
    return [L, Rr];
  }
  /* n Kisten, dazu Plus-Äpfel oder eine Kiste, aus der etwas fehlt */
  const n = p.n, fehlt = q < 0 ? -q - plusFertig('l') : 0, extra = q > 0 ? q - plusFertig('l') : 0;
  const kw = n === 1 ? 92 : Math.min(62, 232 / n - 6), kh = 62, gesamt = n * (kw + 6);
  const x0 = extra > 0 && n <= 2 ? -125 : -gesamt / 2 + 3, unten = extra > 0 && n > 2 ? -66 : 0;
  for (let i = 0; i < n; i++) {
    const minus = i === n - 1 && fehlt > 0, label = minus ? `${X}<tspan fill="#c23a2e">−${fehlt}</tspan>` : X;
    L += holz(x0 + i * (kw + 6), unten - kh, kw, kh, label, minus ? Math.min(26, kw * .34) : Math.min(30, kw * .5));
  }
  if (extra > 0) {
    const cx = n <= 2 ? (x0 + gesamt + 125) / 2 : 0;
    L += art === 'aepfel' ? haufen(cx, 0, extra, n <= 2 ? (n === 1 ? 4 : 2) : 8) : block(cx, 0, (n > 2 ? '+ ' : '') + extra);
  }
  r += plusFertig('r') * (q < 0 ? 1 : -1);
  if (art === 'aepfel') Rr = haufen(0, 0, r, 8); else Rr = block(0, 0, S.phase === 'rechne' && !S.vorab ? S.rechnung : r);   // Ergebnis nicht verraten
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
  if (!bildSichtbar()) return '';
  if (S.phase === 'wahl' || S.phase === 'bau') return geschichtenBild();
  if (S.phase === 'probe') {   // Waage mit der eingesetzten Zahl auf der Kiste
    const a = start(); if (!bildArt(a)) return '';
    const [l, r] = inhalt('aepfel', a, String(S.vermutung));
    return '<span class="bildtitel">Gegenprobe</span>' + waage(l, r, 0, `Gegenprobe: ${eingesetzt(S.vermutung)}`);
  }
  const art = bildArt(S.e); if (!art) return '';
  const [L, Rr] = inhalt(art);
  /* Kippung aus den wirklichen Mengen: was links und rechts schon verändert ist */
  const kipp = S.phase === 'tun' && (S.tun === 'aepfel' || S.tun === 'bloecke') ? sgn((S.weg.r - S.weg.l) * (S.op === MINUS ? 1 : -1)) : 0;
  const klick = S.phase === 'tun' && (S.tun === 'aepfel' || S.tun === 'bloecke') ? ['korb:l', 'korb:r'] : null;
  return waage(L, Rr, kipp, kipp ? (kipp > 0 ? 'Waage: links ist schwerer' : 'Waage: rechts ist schwerer') : `Waage im Gleichgewicht: ${S.e.text} = ${S.phase === 'rechne' && !S.vorab ? S.rechnung : M.fmt(S.e.r)}`, klick);
}
function geschichtenBild() {
  const t = G.t, a = t.a; let o = '';
  const kiste = (x, y, w) => holz(x, y, w || 120, 90, '?', 40);
  const viele = (x, y, n) => n <= 12 ? haufen(x, y, n, 4) : block(x, y, n + ' ' + vielObst());
  if (t.typ === 1) o = kiste(90, 130) + `<path d="M400 175H240m0 0l20-14m-20 14l20 14" stroke="#2876c8" stroke-width="7" fill="none"/>` + viele(490, 220, a);
  else if (t.typ === 2) o = kiste(90, 130) + `<path d="M240 175H400m0 0l-20-14m20 14l-20 14" stroke="#c23a2e" stroke-width="7" fill="none"/>` + viele(490, 220, a);
  else if (t.typ === 3) { const n = Math.min(a, 9), w = Math.min(100, 540 / n - 10); for (let i = 0; i < n; i++) o += kiste(300 - n * (w + 10) / 2 + i * (w + 10) + 5, 90, w); o += R(60, 205, 480, 8, 4, '#7f9290') + T(300, 260, `zusammen ${t.b} ${vielObst()}`, 30); }
  else { o = kiste(240, 30); const n = Math.min(a, 9), s = 540 / n; for (let i = 0; i < n; i++) { const x = 30 + s * i + s / 2; o += `<path d="M300 130L${x} 215" stroke="#7f9290" stroke-width="3"/><path d="M${x - 24} 222h48l-8 34h-32z" fill="#c9935b" stroke="#8d5f30" stroke-width="3"/>`; } o += T(300, 300, `jedes Kind: ${t.b} ${vielObst()}`, 28); }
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
  if (S.phase === 'rechne') zellen.push(reihe(esc(S.vorab ? S.neu.text : S.e.text), feld()));
  if (S.phase === 'probe') {
    zellen.push(`<span class="voll">Gegenprobe: für x = ${S.vermutung}</span>`);
    zellen.push(reihe(esc(eingesetzt(S.vermutung)), feld()));
  }
  if (S.phase === 'fertig' && G.probe) zellen.push(`<span class="voll">Gegenprobe: für x = ${M.fmt(S.e.r)}</span>` + reihe(esc(eingesetzt(M.fmt(S.e.r))), M.fmt(start().r) + ' ✓'));
  if (S.phase === 'bau') zellen.push(`<span class="voll" style="font-size:1.1em;color:var(--ink)">${esc(S.tokens.join(' ')) || ''} □</span><span class="voll">x = ${vielObst()} in einer Kiste</span>`);
  if (S.phase === 'wahl') zellen.push(`<span class="voll">x = ${vielObst()} in einer Kiste</span>`);
  const lang = S.zeilen.some(z => z.l && (z.l + z.r).length > 14);
  return `<div class="zeilen${lang ? ' lang' : ''}">${zellen.join('')}</div>`;
}
const EINGABE = ['zahl', 'rechne', 'probe'];
function seiteHTML() {
  const S = G.S;
  if (S.phase === 'frage') return `<div class="heft">${heftHTML()}</div><div class="karten">${karten().map(([a, b], i) => knopf('frage:' + (i + 1), `${a}<small>${b}</small>`)).join('')}</div>`;
  if (S.phase === 'wahl') return `<div class="karten">${G.optionen.map((o, i) => knopf('wahl:' + i, esc(o.text))).join('')}</div>`;
  const bildKnopf = G.teil === 2 && !G.bild && S.phase !== 'fertig' && S.phase !== 'bau' && malbar(S.e) ? knopf('bild', '▣ Waage zeigen', 'btn klein') : '';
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
        return knopf('korb:' + s, `${korbBild(S.op === '+' ? 3 : S.weg[s])}<span>${S.op === '+' ? 'Vorrat ' : ''}${wo}</span><span>${text}</span>`, 'korb' + (voll ? '' : ' aktiv'), `aria-label="${wo}: 1 ${einObst()} ${S.op === '+' ? 'dazulegen' : 'wegnehmen'}, ${text}"`);
      };
      return b('l') + z + b('r');
    }
    if (S.tun === 'gruppen') return [...Array(S.k).keys()].map(i => knopf('gruppe:' + i, 'Gruppe ' + (i + 1))).join('') + z;
    if (S.tun === 'teile') return knopf('teil', 'Noch ein Teil dazu', 'btn haupt') + z;
    return knopf('mach', `Auf beiden Seiten ${S.op} ${S.k}`, 'btn haupt') + z;
  }
  if (S.phase === 'umweg') return knopf('zurueck', '↶ Zurück') + (M.weiterMoeglich(S.e) ? knopf('weiterum', 'Weiter umformen') : '');
  if (S.phase === 'fertig') return knopf('weiter', 'Weiter →', 'btn haupt');
  return z;
}
function blaseDaten() {
  const S = G.S;
  if (G.hilfe) return { text: `Hilfe ${G.hilfe}: ${hilfen()[G.hilfe - 1]}`, art: 'hilfe' };
  if (S.msg) return S.msg;
  if (S.phase === 'tun' && S.tun === 'aepfel' && (Math.abs(S.weg.l - S.weg.r) > 1 || (S.weg.l !== S.weg.r && Math.max(S.weg.l, S.weg.r) >= S.k))) return { text: 'Links und rechts muss gleich viel verändert werden.', art: '' };
  if (G.teil === 1 && !S.vorab && S.phase === 'rechne' && S.op === ':' && S.alt && M.isInt(S.alt.p)) return { text: `Eine von ${S.k} gleichen Gruppen bleibt.`, art: '' };
  if (G.teil === 1 && !S.vorab && S.phase === 'rechne' && S.op === '·') return { text: `${S.k} Teile ergeben eine ganze Kiste.`, art: '' };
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
  const orte = WELT_STAND.slice(1).map((f, i) => { const n = i + 1, offen = stufeOffen(n), zuText = 'Schaffe zuerst den Stand „' + WELT_TITEL[n - 1 || 1] + '“.';
    return { x: f[0], y: f[1], w: f[2], h: f[3], grau: WELT_STAND_GRAU[n], titel: WELT_TITEL[n], name: 'Stand ' + n + ': ' + STUFEN[n][0], unter: WELT_UNTER[n], zu: !offen, zuText,
      stufen: [teilStand(n, 1), teilStand(n, 2)], attrs: offen ? 'data-a="stufe:' + n + '"' : 'data-zw-zu="' + esc(zuText) + '"' }; });
  const e = ZS() ? ZS().empfehlung() : null, gemerkt = +lies(jeKind('gw_letzte'), 0) || 0, neu = !gemerkt;
  const letzte = e ? BEREICH.indexOf(e.bereich) : Math.min(7, Math.max(1, gemerkt || 1));
  // eigenes Monster mit Kulisse (0.14.1): ohne monster setzt der Baustein das eigene Monster ein und frischt es nach dem Laden auf
  const tipp = { monster: null,
    text: neu ? '<b>Willkommen auf dem Markt!</b><small>Fang beim blauen Stand an oder tippe auf „Los geht\'s“.</small>' : 'Weiter geht\'s mit <b>' + esc(WELT_TITEL[letzte]) + '</b><small>Oder tippe auf einen anderen Stand.</small>',
    knopf: { text: 'Los geht\'s', attrs: 'data-a="stufe:' + letzte + '"' } };
  return kopf({ titel: 'Obststand', hell: true, zahnrad: 'data-a="zahnrad"' }) + ZWelt.html({ bild: 'bilder/markt.webp', breite: 1536, hoehe: 1024, himmel: '#9dcffc', boden: '#d3cac8', orte, tipp, schrift: 0.8, tippBoden: true });
}
function startHTML() {
  if (window.ZWelt) return weltHTML();
  return kopf({ titel: 'Obststand', hell: true, zahnrad: 'data-a="zahnrad"' }) + `<div class="start"><h1>Gleichungs-Waage</h1>
  <div class="stufen">${STUFEN.slice(1).map(([t, f], i) => `<button class="stufe" data-a="stufe:${i + 1}" ${stufeOffen(i + 1) ? '' : 'disabled'}><b>Stand ${i + 1}</b><strong>${t}</strong><span>${f}</span></button>`).join('')}</div></div>`;
}
/* Bild der Einführung aus der Beschreibung des Schritts */
function introWaage() {
  const s = introSchritt(), P = typeof s.bild === 'function' ? s.bild(G.z) : s.bild, kipp = P.kipp || 0;
  let L = '', Rr = '';
  if (P.gl) {                                   // Gruppen: links je 1 Kiste, rechts je „je“ Früchte
    [L, Rr] = gruppenSVG(P.gl, 1, P.gr.je, P.selL === undefined ? null : P.selL, P.selR === undefined ? null : P.selR, true, 'ei:gl:', 'ei:gr:');
  } else if (P.teil) {
    L = `<g class="ei-kiste">${teilKiste(-60, 0, 3, P.teil, P.teil < 3)}</g>`;
    for (let i = 0; i < P.reihen; i++) Rr += haufen(0, -i * 34, 2, 2);
    Rr = `<g class="ei-rapf">${Rr}</g>`;
  } else {
    const n = P.n || 0, extra = P.extra || 0, kw = n === 1 ? 92 : 62, gesamt = n * (kw + 6) - 6;
    const links = extra > 0 || (s.weg && P.n && s.akt === 'korb') || s.auch === q('.ei-lapf');
    const x0 = links && n === 1 ? -98 : links && n === 2 ? -125 : -gesamt / 2;
    const label = P.fehlt > 0 ? `x<tspan fill="#c23a2e">−${P.fehlt}</tspan>` : 'x';
    let k = ''; for (let i = 0; i < n; i++) k += holz(x0 + i * (kw + 6), -62, kw, 62, label, n === 1 ? (P.fehlt > 0 ? 26 : 38) : 31);
    L = `<g class="ei-kiste">${k}</g>`;
    if (P.offen) L += `<g class="ei-kiste">${haufen(x0 + gesamt / 2, -64, P.offen, 3)}</g>`;   // die Kiste geht auf
    if (links) L += `<g class="ei-lapf">${haufen(n === 2 ? 66 : 56, 0, extra, 2)}</g>`;
    if (P.r) Rr = `<g class="ei-rapf">${haufen(0, 0, P.r, P.r > 8 ? 6 : 5)}</g>`;
  }
  return waage(L, Rr, kipp, kipp ? (kipp > 0 ? 'Waage: links ist schwerer' : 'Waage: rechts ist schwerer') : 'Waage im Gleichgewicht');
}
function introHeft() { return `<div class="zeilen">${introSchritt().heft()}</div>`; }
function introHTML() {
  const s = introSchritt(), darf = a => s.wahl ? s.wahl.includes(a) : !!s.tap && s.tap[G.z] === a;
  const b = (a, inhalt, kl, extra, zeigen) => `<button type="button" class="${kl}" data-a="${a}" ${darf(a) || zeigen ? '' : 'disabled'} ${extra || ''}>${inhalt}</button>`;
  let akt = '', tasten = '';
  if (s.akt === 'korb') { const w = s.weg(G.z);
    akt = (w.nurR ? ['r'] : ['l', 'r']).map(k => { const n = w[k], wo = k === 'l' ? 'links' : 'rechts', text = w.dazu ? `dazu: ${n * (w.je || 1)}` : `entfernt: ${n}`;
      return b('ei:korb:' + k, `${korbBild(w.dazu ? 3 : n)}<span>${w.dazu ? 'Vorrat ' : ''}${wo}</span><span>${text}</span>`, 'korb' + (darf('ei:korb:' + k) ? ' aktiv' : ''), `aria-label="${wo}: ${text}"`); }).join(''); }
  else if (s.akt === 'ops') akt = OPS.map(([o, n, k]) => b('ei:op:' + o, `<i aria-hidden="true">${o}</i>${n}`, 'op ' + k, `aria-label="${n}"`, !!s.w)).join('');
  else if (s.akt === 'teil') akt = b('ei:teil', 'Noch ein Teil dazu', 'btn haupt');
  else if (s.akt === 'gl' || s.akt === 'gr') akt = [...Array(s.k).keys()].map(i => b(`ei:${s.akt}:${i}`, (s.akt === 'gl' ? 'Kiste ' : 'Gruppe ') + (i + 1), 'btn')).join('');
  else if (s.akt === 'bau') akt = `<div class="bausteine">${['x', '2', '5', '=', '+', MINUS, '·', ':'].map(t => b('ei:tok:' + t, t, 'btn')).join('')}${b('ei:tok:ok', 'OK', 'btn haupt')}</div>`;
  if (s.keys) tasten = `<div class="tasten" role="group" aria-label="Zahlenfeld">${['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(z => b('ei:z:' + z, z, 'taste')).join('')}<span></span>${b('ei:z:0', '0', 'taste')}<span></span>${b('ei:ok', 'OK', 'ok')}</div>`;
  const story = G.st !== 6 ? '' : `<div class="ei-story"><span class="ei-s1">In einer Kiste sind Bananen.</span> <span class="ei-s2">Tom legt 2 Bananen dazu.</span> <span class="ei-s3">Jetzt sind es 5 Bananen.</span> <b class="ei-frage">Wie viele Bananen waren zuerst in der Kiste?</b></div>`;
  G.text = reintext(s.t);
  return kopf({ titel: 'Einführung', hell: true, monster: false, heim: false }) +
    `<main class="ei"><div class="ei-platz"></div><div class="bild karte ei-waage${story ? ' mit-story' : ''}">${story}${introWaage()}</div>
     <div class="ei-akt">${akt}</div>
     <aside class="seite karte" aria-label="Rechenheft"><div class="heftkopf"><span>Rechenheft</span></div><div class="heft">${introHeft()}</div>${tasten}</aside></main>`;
}
const reintext = h => String(h).replace(/<[^>]*>/g, '');
const PHASE = { wahl: 'Gleichung finden', bau: 'Gleichung finden', frage: 'Umformen', op: 'Umformen', zahl: 'Umformen', tun: 'Umformen', umweg: 'Umformen', rechne: 'Rechnen', probe: 'Gegenprobe', fertig: 'Geschafft' };
function spielHTML() {
  const S = G.S, a = auftrag(), b = blaseDaten();
  let aufgabe;
  if (G.story) {
    const [saetze, frage] = G.story, hi = S.phase === 'bau' ? (S.tokens.includes('=') ? 2 : S.tokens.some(k => '+−·:'.includes(k)) ? 1 : 0) : -1;
    aufgabe = `<div class="story">${saetze.map((s, i) => i === hi ? `<mark>${s}</mark>` : `<span>${s}</span>`).join('<br>')}<b>${frage}</b></div>${laut('aufgabe')}`;
  } else aufgabe = `<div class="gl">${esc(start().text)} = ${M.fmt(start().r)}</div>`;
  const bild = bildHTML();
  G.text = a.join(' '); G.blase = b ? b.text : '';
  return kopf({ titel: 'Obststand', zurueck: 'data-a="start"', hell: true, infos: [`Aufgabe ${G.i + 1}/${G.n}`, PHASE[S.phase]], zahnrad: 'data-a="zahnrad"',
    knoepfe: [{ icon: 'hilfe', text: 'Hilfe', attrs: 'data-a="hilfe"', aria: 'Hilfe' }].concat(G.teil !== 1 ? [] : [{ html: '<button type="button" class="zr-chip" data-a="nochmal" aria-label="Zeig\'s mir nochmal" title="Zeig\'s mir nochmal">↺ <span class="zk-wort">Zeig\'s mir nochmal</span></button>' }]), fortschritt: (G.i + (S.phase === 'fertig' ? 1 : 0)) / G.n }) +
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
  if (f) { const n = app.querySelector(`[data-a="${CSS.escape(f)}"]`); if (n) n.focus({ preventScroll: true }); }
  const h = app.querySelector('.heft'); if (h) h.scrollTop = h.scrollHeight;
  const ansage = G.seite === 'spiel' ? (G.blase || G.text) : G.text || '';
  if (ansage !== letzteAnsage) { letzteAnsage = ansage; document.getElementById('ansage').textContent = sprechText(ansage || ''); }
  einfuehrungGuide();
  if (G.seite === 'intro' && introSchritt().raus && G.geflogen !== G.s) { G.geflogen = G.s; const b = app.querySelector('.ei-waage svg'); fliegen(punkt(b, .25, .6), punkt(b, .08, .98), introSchritt().raus); }
  if (G.seite === 'spiel' && G.zeigeEntnahme) { G.zeigeEntnahme = false; const b = app.querySelector('.bild svg'); fliegen(punkt(b, .25, .6), punkt(b, .08, .98), G.t.a); }
}
/* Einführung mit dem eigenen Monster (0.13.0): gemeinsamer Baustein plattform/einfuehrung.js, wie im Kontospiel.
   Die Blase zeigt den Hinweis und den Auftrag, die wichtige Stelle bleibt hell, der Rest ist abgedunkelt. */
function einfuehrungGuide() {
  const Z = window.ZEinfuehrung; if (!Z) return;
  if (G.seite !== 'intro') return Z.aus();
  const s = introSchritt(), el = app.querySelectorAll('.ei-waage .bew[data-y]');
  if (el.length === 2) { el[0].classList.add('ei-links'); el[1].classList.add('ei-rechts'); }
  Z.zeigen({ id: 'ei' + G.st + '.' + G.s, text: s.t, platz: '#app .ei-platz', ziel: s.hell, auch: s.auch ? [s.auch] : [],
    weiter: s.w ? (s.ende ? 'Zum Spiel' : 'Weiter') : '', ende: !!s.ende, beiWeiter: () => handle('ei:weiter'),
    beiSkip: () => { introBeenden(); zeichne(); }, sprechen: t => sprechText(t) });
  Z.fehler('');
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
    if (G.seite === 'spiel' && (G.i > 0 || G.verlauf.length) && window.ZMeldung) {
      ZMeldung.frage({ titel: 'Runde beenden?', text: 'Diese Runde zählt dann nicht für die Stufe.' }).then(ja => { if (ja) { melden(true); G = { seite: 'start' }; zeichne(); } }); return false;
    }
    G = { seite: 'start' }; return true;
  }
  if (was === 'stufe') return starteRunde(+wert);
  if (was === 'nochmal') return nochmal();
  if (G.seite === 'intro') return introTu(a);
  if (G.seite !== 'spiel') return false;
  const P = S.phase;
  if (was === 'hilfe') { if (P === 'fertig') return false; G.hilfe = Math.min(3, G.hilfe + 1); G.hilfeGenutzt = true; return true; }
  if (was === 'zurueck') { zurueck(); return true; }
  if (was === 'bild') { if (G.teil !== 2 || G.bild) return false; G.bild = true; G.bildMal++; return true; }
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
  if (was === 'weiter' && P === 'fertig') { naechste(); return true; }
  return false;
}
function handle(a) {
  const jetzt = Date.now(); if (jetzt < sperre) return;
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
    platz.innerHTML = '<p style="margin:0;color:#5d7275;font-weight:700">Für Lehrkräfte</p>' + gruppe('Gegenprobe', 'probe', [['true', 'An'], ['false', 'Aus']]);
    platz.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => {
      const n = b.dataset.e; einst[n] = b.dataset.v === 'true'; merke('gw_einst', einst); male();
    }));
  };
  male();
}
if (PE) PE.init(K.peOptionen({ spielName: 'Obststand', version: VERSION, knopf: false, funktionen: { ton: false, musik: false }, spielBereich: einstellungenBereich, beiAenderung: () => zeichne() }));
if (ZS()) {
  ZStufen.init({ spiel: SPIEL_ID, kind: kindJetzt, bereiche: STUFEN.slice(1).map(([t], i) => ({ id: BEREICH[i + 1], name: t, stufen: TEILE })), sicherNach: 1, beiAenderung: () => { if (G.seite === 'start') zeichne(); } });
  ZStufen.vorgabe(K.vorgabe()); ZStufen.laden();
}

window.GW = { pause: 900, sperre: 250, handle, stand: () => G, einst, zeichne, version: VERSION };
zeichne();
if (window.ZEinfuehrung) ZEinfuehrung.laden(SP);
})();
