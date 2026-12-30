/* Würfelnetz-Falter 3.0 – Darstellung und alle Aufgaben.
   Ein Spielwürfel aus Karton mit Augenzahlen. Gegenüber sind zusammen immer 7. Keine Richtungswörter.
   Das rechte Fenster bleibt leer, bis wirklich gefaltet wird. Markiert wird nur die gefragte Fläche.
   Jede Stufe: mk(i) → A mit A.view() → {q, sag, tipp, bank, fen, kn, ziel, eins}, A.tap(w), A.halb() (Hilfe 2). i = 0 … 9. */
'use strict';
const zufall = l => l[Math.floor(Math.random() * l.length)];
const mische = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const bis = fn => { for (let t = 0; t < 1500; t++) { const v = fn(t); if (v) return v; } throw new Error('keine Aufgabe'); };
const BODEN = '#dcb27a', FRAGE = '#8fbcff', ROTF = '#f2908d', GUT = '#ffd96b';
const AUGENPOS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]],
  5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.3, .22], [.3, .5], [.3, .78], [.7, .22], [.7, .5], [.7, .78]] };
/* Augen-Würfel als Knopfbild */
const wuerfelBild = n => '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="8" fill="#f6dcb4" stroke="#7a4f24" stroke-width="3"/>' + AUGENPOS[n].map(([u, v]) => '<circle cx="' + (2 + u * 36) + '" cy="' + (2 + v * 36) + '" r="3.6" fill="#2f2012"/>').join('') + '</svg>';
const zahlKnoepfe = () => '<div class="zahlen">' + [1, 2, 3, 4, 5, 6].map(n => '<button type="button" class="kn auge-kn' + (R.wrong === 'z' + n ? ' falsch' : '') + '" data-w="z' + n + '" aria-label="' + n + '">' + wuerfelBild(n) + '</button>').join('') + '</div>';
/* ---------- Tisch: das Netz liegt auf dem Tisch und faltet sich dort ---------- */
const TISCH_W = 420, TISCH_H = 340, SCHRAEG = 30;
/* o: {N:{f,B,root,pl}, a, yaw, farbe(i), augen(i), tipp(i), glas} */
function tischSVG(o) {
  const { f, B, root } = o.N, a = o.a;
  const t = a.reduce((n, v, i) => n + (B.par[i] ? v : 0), 0) / Math.max(1, B.order.length - 1);
  /* je weiter gefaltet, desto schräger der Blick: so sieht man vorne, oben und eine Seite (räumlich) */
  const yaw = (o.yaw || 0) + SCHRAEG * t, el = 86 - 52 * t, P = sicht(yaw, el), T = falten(f, B, a);
  const r = f[root], mx = r.x + r.w / 2, my = r.y + r.h / 2;
  const rahmen = stand => { const U = falten(f, B, stand), Q = sicht(yaw, 86 - 52 * (stand[B.order[1]] || 0)), pts = [];
    f.forEach((c, i) => ecken(c).forEach(p => pts.push(Q(U[i](p)))));
    const x = pts.map(p => p[0]), y = pts.map(p => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
  const F0 = rahmen(f.map(() => 0)), F1 = rahmen(f.map(() => 1));
  /* Rand in Bildpunkten, damit die Wörter auch bei großen Netzen Platz haben */
  const box = F => ({ m: Math.min(95, (TISCH_W - 20) / (F[1] - F[0]), (TISCH_H - 16) / (F[3] - F[2])), x: (F[0] + F[1]) / 2, y: (F[2] + F[3]) / 2 });
  const G0 = box(F0), G1 = box(F1), G = { m: G0.m + (G1.m - G0.m) * t, x: G0.x + (G1.x - G0.x) * t, y: G0.y + (G1.y - G0.y) * t };
  const pr = q => { const v = P(q); return [TISCH_W / 2 + (v[0] - G.x) * G.m, TISCH_H / 2 + (v[1] - G.y) * G.m, v[2]]; };
  const faces = f.map((c, i) => { const q = ecken(c).map(p => T[i](p)), pts = q.map(pr), mitte = pr(T[i]([c.x + c.w / 2, c.y + c.h / 2, 0])); return { i, c, pts, mitte }; })
    .filter(x => B.order.includes(x.i)).sort((x, y) => (x.i === root ? -1e3 : x.mitte[2]) - (y.i === root ? -1e3 : y.mitte[2]));
  let s = faces.map(x => {
    const fill = (o.farbe && o.farbe(x.i)) || (x.i === root ? PF.boden : '#f6dcb4'), tipp = o.tipp && o.tipp(x.i);
    let g = '<g' + (tipp ? tippAttr('f:' + x.i, 'Fläche antippen') : '') + '><polygon points="' + punkteStr(x.pts) + '" fill="' + fill + '"' + (o.glas && x.i !== root ? ' fill-opacity="0.72"' : '') + ' stroke="#7a4f24" stroke-width="3" stroke-linejoin="round"/>';
    if (o.raster) { const c = x.c, L = (p, q) => { const u = pr(T[x.i](p)), v = pr(T[x.i](q)); return '<line x1="' + u[0] + '" y1="' + u[1] + '" x2="' + v[0] + '" y2="' + v[1] + '" stroke="#8a6438" stroke-width="1.3"/>'; };
      for (let k = 1; k < c.w; k++) g += L([c.x + k, c.y, 0], [c.x + k, c.y + c.h, 0]); for (let k = 1; k < c.h; k++) g += L([c.x, c.y + k, 0], [c.x + c.w, c.y + k, 0]); }
    const n = o.augen && o.augen(x.i);
    if (n) g += AUGENPOS[n].map(([u, v]) => '<polygon class="auge" points="' + punkteStr(Array.from({ length: 16 }, (_, k) => pr(T[x.i]([x.c.x + u + .088 * Math.cos(k * Math.PI / 8), x.c.y + v + .088 * Math.sin(k * Math.PI / 8), 0])))) + '" fill="#2f2012" stroke="none" pointer-events="none"/>').join('');
    const txt = o.text && o.text(x.i);
    if (txt) { const br = Math.max(...x.pts.map(p => p[0])) - Math.min(...x.pts.map(p => p[0])), hh = Math.max(...x.pts.map(p => p[1])) - Math.min(...x.pts.map(p => p[1]));
      if (br > 24 && hh > 16) { const cx = x.pts.reduce((n, p) => n + p[0], 0) / 4, cy = x.pts.reduce((n, p) => n + p[1], 0) / 4;
        g += '<text class="flname" x="' + cx.toFixed(1) + '" y="' + (cy + 6).toFixed(1) + '" text-anchor="middle" font-size="' + Math.max(12, Math.min(19, br / (String(txt).length * .66))).toFixed(0) + '">' + txt + '</text>'; } }
    return g + '</g>';
  }).join('');
  if (o.linie) { const [p, q] = o.linie.map(i => pr(T[i]([f[i].x + f[i].w / 2, f[i].y + f[i].h / 2, 0])));
    s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#c0267a" stroke-width="5" stroke-dasharray="10 8" pointer-events="none"/>'; }
  return '<svg class="tisch" viewBox="0 0 ' + TISCH_W + ' ' + TISCH_H + '" role="img" aria-label="Würfel auf dem Tisch">' + s + '</svg>';
}

/* ---------- Netz-Objekte ---------- */
const flach = N => N.f.map(() => 0), zu = N => N.f.map(() => 1);
/* Faltreihenfolge: vom Boden nach außen, der Deckel zum Schluss */
function reihenfolge(N) {
  const l = N.B.order.slice(1), d = l.indexOf(N.deckel);
  if (d >= 0 && !N.B.par.some(v => v && v.p === N.deckel)) { l.splice(d, 1); l.push(N.deckel); }
  return l;
}
const gegenDe = { boden: 'deckel', deckel: 'boden', vorn: 'hinten', hinten: 'vorn', links: 'rechts', rechts: 'links' };
const gegen = (N, i) => N.pl.indexOf(gegenDe[N.pl[i]]);
/* Augenzahlen: gegenüber zusammen 7 */
function augenFuer(N) {
  const out = [], paare = mische([[1, 6], [2, 5], [3, 4]]).map(p => mische(p));
  N.f.forEach((c, i) => { if (out[i]) return; const p = paare.pop(); out[i] = p[0]; out[gegen(N, i)] = p[1]; });
  return out;
}
/* reihe: true = vier Flächen in einer Reihe (leichter) */
const netzNeu = reihe => zufallsNetz(WUERFEL, reihe === undefined ? {} : { reihe });
const blaetter = f => f.map((c, i) => i).filter(i => zusammen(f.filter((o, k) => k !== i)));
const netzBild = (f, o) => netzSVG(f, o);
/* Grundgerüst: a = Faltstand, yaw = seitliche Drehung */
function basis(N, a) { return { N, a: a || flach(N), yaw: 0, phase: 'frage', dreh: false, regler: false, peek: false }; }
/* richtig: langsam zuklappen, dann Lob */
function zeigZu(A, lob) { A.phase = 'schau'; A.yaw = 0; A.a = flach(A.N); falteHin(A, 1, () => { A.dreh = A.regler = true; R.A.plopp = true; fertig(lob); }); }
const standGleich = (N, von, wert, k) => von.map((v, j) => N.B.par[j] ? v + (wert - v) * k : v);
/* Kleiner Blick: die Wände kurz anheben und wieder hinlegen */
function anheben(A, wert) { const von = flach(A.N); A.peek = true; animiere(1200, k => A.a = standGleich(A.N, von, wert, k), () => animiere(1000, k => A.a = standGleich(A.N, von, wert, 1 - k), () => { A.peek = false; })); }
function halbHoch(A) { if (A.phase !== 'frage') return; A.peek = true; const von = A.a.slice(); animiere(1600, k => A.a = standGleich(A.N, von, .5, k)); }

/* ---------- Stufe 1: Falten ---------- */
/* 1–3 selbst zuklappen · 4–6 zuklappen und die Gegenzahl am Würfel suchen · 7–10 fertiger Würfel: Was liegt unten? */
function falten1(i) {
  const N = netzNeu(i < 2 ? true : undefined), augen = augenFuer(N), bauen = i < 6, A = basis(N, bauen ? null : zu(N)), oben = new Set([N.root]);
  const kann = j => !oben.has(j) && N.B.par[j] && oben.has(N.B.par[j].p) && (j !== N.deckel || oben.size === 5);
  const von = bauen ? (i < 3 ? 0 : zufall(N.f.map((c, k) => k).filter(k => k !== N.root && k !== N.deckel))) : N.deckel;
  const ziel = gegen(N, von);
  let teil = bauen ? 'bauen' : 'frage';
  if (!bauen) A.dreh = true;
  A.view = () => ({
    eins: true,
    q: teil === 'bauen' ? 'Klapp den Würfel zu.' : A.phase === 'fertig' ? augen[von] + ' und ' + augen[ziel] + ' sind zusammen 7.'
      : bauen ? 'Welche Zahl ist gegenüber von der ' + augen[von] + '?' : 'Oben ist die ' + augen[von] + '. Welche Zahl ist unten?',
    sag: teil === 'bauen' ? (oben.size === 1 ? 'Tippe eine Fläche an. Sie klappt hoch.' : 'Tippe die nächste Fläche an.') : A.phase === 'fertig' ? '' : bauen ? 'Dreh den Würfel und schau nach.' : 'Gegenüber sind zusammen 7.',
    tipp: teil === 'bauen' ? (oben.size === 5 ? 'Jetzt fehlt nur noch der Deckel.' : 'Nimm eine Fläche, die neben einer stehenden Wand hängt.') : 'Gegenüber sind zusammen immer 7.',
    fen: { N, a: A.a, yaw: A.yaw, augen: j => augen[j], farbe: j => j === N.root ? BODEN : A.phase === 'fertig' && teil === 'frage' && j === ziel ? GUT : null, tipp: teil === 'bauen' && A.phase === 'frage' ? j => !oben.has(j) : null },
    kn: teil === 'frage' && A.phase === 'frage' ? zahlKnoepfe() : '',
    ziel: A.phase !== 'frage' ? null : teil === 'bauen' ? 'f:' + reihenfolge(N).find(kann) : 'z' + augen[ziel]
  });
  A.tap = w => {
    if (A.phase !== 'frage') return;
    if (teil === 'bauen') {
      if (w.slice(0, 2) !== 'f:') return; const j = +w.slice(2); if (oben.has(j)) return;
      if (!kann(j)) return falsch(null, j === N.deckel ? 'Der Deckel kommt ganz zum Schluss.' : 'Erst die Wand daneben.');
      oben.add(j); weiter(); R.note = j === N.deckel ? 'Zum Schluss klappt der Deckel zu.' : 'Die Fläche klappt hoch.';
      return animiere(1500, k => A.a[j] = k, () => { R.note = ''; if (oben.size < 6) return; A.dreh = true; A.plopp = true;
        if (i < 3) { A.regler = true; teil = 'frage'; fertig('Fertig! Oben die ' + augen[N.deckel] + ', unten die ' + augen[N.root] + '. Zusammen 7.'); } else teil = 'frage'; });
    }
    if (w[0] !== 'z') return;
    if (+w.slice(1) !== augen[ziel]) return falsch(w, bauen ? 'Dreh den Würfel. Schau auf die andere Seite.' : 'Rechne: ' + augen[von] + ' und wie viel sind 7?', 'zahl');
    weiter(); A.plopp = true; A.dreh = true; A.regler = true; fertig('Richtig!');
  };
  return A;
}
/* ---------- Stufe 2: Oben und unten – wohin kommt die Gegenzahl? ---------- */
function gegenStufe(i) {
  const N = netzNeu(i < 3 ? true : undefined), augen = augenFuer(N), A = basis(N);
  const von = i < 6 ? N.root : zufall(N.f.map((c, k) => k).filter(k => k !== N.root)), ziel = gegen(N, von);
  /* gefaltet wird immer mit der gegebenen Fläche unten */
  if (von !== N.root) { const M = netzObj(N.f, von); A.N = M; A.a = flach(M); }
  const a = augen[von], b = augen[ziel];
  A.view = () => {
    const gezeigt = A.phase !== 'frage' || A.peek, da = A.phase === 'fertig';
    const augenDa = j => j === von ? a : da && j === ziel ? b : 0;
    const farbe = j => j === von ? BODEN : da && j === ziel ? GUT : null;
    return {
      q: da ? 'Die ' + b + ' liegt gegenüber von der ' + a + '.' : 'Unten liegt die ' + a + '. Wo kommt die ' + b + ' hin?',
      sag: da ? '' : 'Tippe die Fläche an, die oben liegt.', tipp: 'Oben liegt der Deckel. Er berührt die ' + a + ' nie.',
      bank: netzBild(N.f, { augen: augenDa, farbe, tippbar: A.phase === 'frage' ? j => j !== von : null }),
      fen: gezeigt ? { N: A.N, a: A.a, yaw: A.yaw, augen: augenDa, farbe } : null,
      ziel: A.phase === 'frage' ? 'f:' + ziel : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2); if (j === von) return;
    if (j !== ziel) { falsch(null, 'Noch nicht. Schau, wie die Wände hochklappen.', 'gegen'); return anheben(A, .6); }
    weiter(); A.peek = false; zeigZu(A, 'Richtig! ' + a + ' und ' + b + ' sind zusammen 7.');
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* ---------- Stufe 3: Augen ergänzen ---------- */
function ergaenzen(i) {
  const N = netzNeu(i < 3 ? true : undefined), augen = augenFuer(N), A = basis(N);
  const paare = []; N.f.forEach((c, j) => { const g = gegen(N, j); if (j < g) paare.push([j, g]); });
  const da = new Set(), offen = [];
  paare.forEach(p => { const q = i < 3 && p.includes(N.root) ? [N.root, gegen(N, N.root)] : mische(p); da.add(q[0]); offen.push(q[1]); });
  const reihe = mische(offen); let k = 0;
  A.view = () => {
    const akt = A.phase === 'frage' ? reihe[k] : -1;
    const augenDa = j => da.has(j) ? augen[j] : 0, farbe = j => j === akt ? FRAGE : j === N.root ? BODEN : null;
    return {
      q: A.phase === 'fertig' ? 'Gegenüber sind zusammen 7.' : 'Welche Zahl gehört auf die blaue Fläche?',
      sag: A.phase === 'fertig' ? '' : 'Suche die Fläche gegenüber.', tipp: 'Gegenüber sind zusammen 7. Welche Fläche liegt der blauen gegenüber?',
      bank: netzBild(N.f, { augen: augenDa, farbe, leuchtet: akt }),
      fen: A.phase !== 'frage' || A.peek ? { N, a: A.a, yaw: A.yaw, augen: augenDa, farbe } : null,
      kn: A.phase === 'frage' ? zahlKnoepfe() : '',
      ziel: A.phase === 'frage' ? 'z' + augen[akt] : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage' || w[0] !== 'z') return; const j = reihe[k];
    if (+w.slice(1) !== augen[j]) { falsch(w, 'Schau beim Hochklappen: Was liegt der blauen Fläche gegenüber?', 'zahl'); return anheben(A, .6); }
    da.add(j); weiter(); A.peek = false; A.a = flach(N); k++;
    if (k >= reihe.length) { k--; zeigZu(A, 'Richtig! Dein Würfel stimmt.'); } else zeichne();
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* ---------- Stufe 4: Netz oder nicht? – eins von drei ist ein Netz ---------- */
/* leicht falsch: vier als Fenster oder mehr als vier in einer Reihe · knapp falsch: genau zwei Flächen landen aufeinander */
const LEICHT = SECHSLINGE.filter(f => !istNetz(f) && (hatBlock(f) || laengsteReihe(f) >= 5) && hoehe(f) <= 4 && breite(f) <= 5);
const KNAPP = (() => SECHSLINGE.filter(f => !hatBlock(f) && !istNetz(f) && laengsteReihe(f) < 5 && hoehe(f) <= 4 && breite(f) <= 5))();
function drehNetz(f) {   // zufällig gedreht und gespiegelt
  const m = Math.random() < .5 ? -1 : 1, d = zufall([0, 1, 2, 3]);
  let g = f.map(c => { let x = c.x * m, y = c.y; for (let k = 0; k < d; k++) [x, y] = [-y, x]; return fl(x, y); }); g = verschieben(g);
  return hoehe(g) > breite(g) ? verschieben(g.map(c => fl(c.y, c.x))) : g;
}
function welches(i) {
  const richtig = drehNetz(zufall(NETZE.filter(n => i < 4 ? viererReihe(n) : true)));
  const falsche = i < 3 ? mische(LEICHT).slice(0, 2) : i < 6 ? [zufall(LEICHT), zufall(KNAPP)] : mische(KNAPP).slice(0, 2);
  const karten = mische([richtig].concat(falsche.map(drehNetz))), gut = karten.indexOf(richtig);
  const obj = f => netzObj(f, mitteVon(f)), weg = new Set();
  const A = basis(obj(richtig)); let wahl = -1;
  A.view = () => {
    const t = wahl >= 0 && A.phase !== 'frage', dop = A.rot;
    return {
      q: A.phase === 'fertig' ? 'Nur dieses Netz wird ein Würfel.' : 'Welches Netz wird ein Würfel?',
      sag: A.phase === 'fertig' ? '' : 'Falte im Kopf.', tipp: 'Beim Würfel darf keine Fläche auf einer anderen landen.',
      bank: '<div class="wahl">' + karten.map((f, n) => '<button type="button" class="netzwahl' + (weg.has(n) ? ' falsch' : A.phase === 'fertig' && n === gut ? ' gut' : n === wahl && t ? ' an' : '') + '" data-w="n:' + n + '" aria-label="Netz ' + (n + 1) + '"' + (weg.has(n) || A.phase !== 'frage' ? ' disabled' : '') + '>' + miniNetz(f) + '</button>').join('') + '</div>',
      fen: t ? { N: A.N, a: A.a, yaw: A.yaw, glas: !!dop, farbe: j => dop && dop.has(j) ? ROTF : j === A.N.root ? BODEN : null } : null,
      ziel: A.phase === 'frage' ? 'n:' + gut : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'n:') return; const n = +w.slice(2); if (weg.has(n)) return;
    weiter(); wahl = n; A.N = obj(karten[n]); A.a = flach(A.N); A.yaw = 0; A.rot = null; A.dreh = A.regler = false; A.phase = 'schau';
    if (n === gut) return zeigZu(A, 'Richtig! Der Würfel geht zu.');
    falteHin(A, 1, () => { A.rot = new Set(doppelte(A.N.f, A.N.root)); weg.add(n); A.phase = 'frage';
      falsch(null, 'Die roten Flächen liegen aufeinander. Das wird kein Würfel.', 'ueberlappt'); A.phase = 'schau';
      spaeter(2800, () => { A.phase = 'frage'; wahl = -1; A.rot = null; }); });
  };
  return A;
}
/* Fläche möglichst in der Mitte als Boden: faltet am übersichtlichsten */
function mitteVon(f) { const mx = f.reduce((n, c) => n + c.x, 0) / f.length, my = f.reduce((n, c) => n + c.y, 0) / f.length;
  return f.map((c, i) => [Math.hypot(c.x - mx, c.y - my), i]).sort((a, b) => a[0] - b[0])[0][1]; }
/* ---------- Stufe 5: Eine Fläche fehlt ---------- */
function alleSlots(f) { return anlegbar(f, 1, 1); }
const nichtUeber = l => l.every((a, i) => l.every((b, j) => i >= j || !ueberlappt(a, b)));
function fehlt(i) {
  const art = i < 4 ? 'drei' : i < 7 ? 'eine' : 'alle';
  const D = bis(() => {
    const N0 = netzNeu(i < 4 ? true : undefined), j = zufall(blaetter(N0.f).filter(k => k !== N0.root)); if (j === undefined) return null;
    const f5 = N0.f.filter((c, k) => k !== j), root = N0.root - (j < N0.root ? 1 : 0);
    const alle = alleSlots(f5), ok = alle.filter(s => istNetz(f5.concat([s]))), nicht = alle.filter(s => !istNetz(f5.concat([s])) && !hatBlock(f5.concat([s])));
    if (!ok.length || nicht.length < 2 || (art === 'alle' && (ok.length < 2 || ok.length > 4))) return null;
    const drei = mische([zufall(ok)].concat(mische(nicht).slice(0, 2)));
    return art !== 'drei' || nichtUeber(drei) ? { f5, root, alle, ok, drei } : null;
  });
  const { f5, root, alle, ok, drei } = D, gef = [];
  const mit = s => netzObj(f5.concat([s]), root);
  const A = basis(mit(ok[0])); let test = null, rot = false;
  A.view = () => {
    const t = test || (A.phase === 'fertig' ? A.N : null), dop = rot && t ? new Set(doppelte(t.f, t.root)) : null;
    const farbe = j => dop && dop.has(j) ? ROTF : j === 5 ? FRAGE : j === root ? BODEN : null;
    const sl = art === 'drei' ? drei : alle.filter(s => !gef.includes(s) && !gef.some(g => ueberlappt(g, s)));
    /* Hilfe 2: die fünf Flächen falten sich, man sieht die offene Seite */
    const nur5 = A.peek && !t;
    return {
      q: A.phase === 'fertig' ? (art === 'alle' ? 'Alle ' + ok.length + ' Stellen gefunden!' : 'Jetzt wird es ein Würfel.') : art === 'alle' ? 'Finde alle ' + ok.length + ' Stellen für die 6. Fläche.' : 'Eine Fläche fehlt. Wo gehört sie hin?',
      sag: A.phase === 'fertig' ? '' : art === 'alle' && gef.length ? gef.length + ' von ' + ok.length + ' gefunden. Such weiter.' : 'Tippe auf eine gestrichelte Stelle.',
      tipp: 'Falte die 5 Flächen im Kopf. Welche Seite bleibt offen?',
      bank: t ? netzBild(t.f, { farbe }) : netzBild(f5, { farbe, slots: sl.map(s => ({ w: 's:' + alle.indexOf(s), r: s })).concat(gef.map((s, n) => ({ w: 'g' + n, r: s, farbe: '#bbf7d0' }))) }),
      fen: t ? { N: t, a: A.a, yaw: A.yaw, glas: !!dop, farbe } : nur5 ? { N: A.N5, a: A.a, yaw: A.yaw, farbe: j => j === root ? BODEN : null } : null,
      ziel: A.phase === 'frage' && !test ? 's:' + alle.indexOf(sl.find(s => ok.includes(s) && !gef.includes(s))) : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage' || test || w.slice(0, 2) !== 's:') return;
    const s = alle[+w.slice(2)]; if (!s || gef.includes(s)) return;
    const gut = ok.includes(s); weiter(); A.peek = false; test = mit(s); A.N = test; A.a = flach(test); A.yaw = 0; A.phase = 'schau'; rot = false;
    falteHin(A, 1, () => {
      if (gut) {
        gef.push(s);
        if (art !== 'alle' || gef.length === ok.length) { A.dreh = A.regler = true; A.plopp = true; test = null; A.phase = 'fertig'; return fertig('Richtig! Der Würfel geht zu.'); }
        R.note = 'Passt!'; return spaeter(1600, () => { R.note = ''; test = null; A.phase = 'frage'; });
      }
      rot = true; A.phase = 'frage'; falsch(null, 'Zwei Flächen liegen aufeinander. Eine Seite bleibt offen.', 'ueberlappt');
      A.phase = 'schau'; spaeter(2800, () => { test = null; rot = false; A.phase = 'frage'; });
    });
  };
  A.halb = () => {
    if (A.phase !== 'frage' || test) return;
    const N = mit(ok[0]); A.N5 = { f: N.f, B: { par: N.B.par.map((v, k) => k === 5 ? null : v), order: N.B.order.filter(k => k !== 5), ganz: true }, root: N.root, pl: N.pl, deckel: -1 };
    A.N = A.N5; A.a = flach(N); A.peek = true; A.dreh = true; falteHin(A, 1, null, reihenfolge(N).filter(k => k !== 5));
  };
  return A;
}
function miniNetz(f, w, farbe) {
  const s = Math.min(150 / breite(f), 150 / hoehe(f), 30), W = breite(f) * s, H = hoehe(f) * s;
  let g = f.map((c, i) => { let r = '<rect x="' + c.x * s + '" y="' + c.y * s + '" width="' + c.w * s + '" height="' + c.h * s + '" fill="' + ((farbe && farbe(i)) || '#f6dcb4') + '" stroke="#7a4f24" stroke-width="2.5"/>';
    for (let k = 1; k < c.w; k++) r += '<path d="M' + (c.x + k) * s + ' ' + c.y * s + 'v' + c.h * s + '" stroke="#b78a52" stroke-width="1"/>';
    for (let k = 1; k < c.h; k++) r += '<path d="M' + c.x * s + ' ' + (c.y + k) * s + 'h' + c.w * s + '" stroke="#b78a52" stroke-width="1"/>';
    return r; }).join('');
  return '<svg viewBox="-3 -3 ' + (W + 6) + ' ' + (H + 6) + '" aria-hidden="true">' + g + '</svg>';
}
