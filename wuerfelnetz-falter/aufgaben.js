/* Würfelnetz-Falter 2.0 – Darstellung und alle Aufgaben.
   Feste Orientierung: Der Boden liegt immer unten auf dem Tisch, „vorne / hinten / links / rechts“ stehen daneben.
   Die Kiste wird nie auf den Kopf gedreht, nur seitlich gedreht. Gefaltet wird langsam, eine Fläche nach der anderen.
   Jede Stufe: mk(i) → A mit A.view() → {q, sag, tipp, bank, fen, kn, ziel}, A.tap(w), A.halb() (Hilfe 2). i = 0 … 9. */
'use strict';
const zufall = l => l[Math.floor(Math.random() * l.length)];
const mische = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const bis = fn => { for (let t = 0; t < 1500; t++) { const v = fn(t); if (v) return v; } throw new Error('keine Aufgabe'); };
const PL = { boden: 'Boden', deckel: 'Deckel', vorn: 'vorne', hinten: 'hinten', links: 'links', rechts: 'rechts' };
const PF = { boden: '#cfa76f', deckel: '#58c4c8', vorn: '#f7a94f', hinten: '#b9a0ee', links: '#85d092', rechts: '#f39db8' };
const KLAPPT = { deckel: 'der Deckel', vorn: 'die Vorderseite', hinten: 'die Rückseite', links: 'die linke Seite', rechts: 'die rechte Seite', boden: 'der Boden' };
const FRAGE = '#4f86f7', PAAR = ['#58c4c8', '#f7a94f', '#b9a0ee'];
const QUADER = [[3, 2, 1], [4, 3, 2], [4, 2, 1], [3, 1, 2], [2, 3, 1], [4, 3, 1]];   // Länge, Breite, Höhe – alle verschieden
const quaderDims = () => zufall(QUADER);
const groesse = c => [c.w, c.h].sort((a, b) => a - b).join('×');
const knopf = (w, t, kl) => '<button type="button" class="kn' + (R.wrong === w ? ' falsch' : '') + (kl ? ' ' + kl : '') + '" data-w="' + w + '">' + t + '</button>';
const jaNein = () => knopf('ja', 'Ja', 'blau') + knopf('nein', 'Nein', 'blau');
const kreuz = () => '<div class="kreuz">' + ['hinten', 'links', 'deckel', 'rechts', 'vorn'].map(w => knopf(w, w === 'deckel' ? 'Deckel' : PL[w])).join('') + '</div>';

/* ---------- Tisch: das Netz liegt auf dem Tisch und faltet sich dort ---------- */
const TISCH_W = 420, TISCH_H = 340, SCHRAEG = 30;
/* o: {N:{f,B,root,pl}, a, yaw, farbe(i), text(i), tipp(i), glas, raster, linie:[i,j]} */
function tischSVG(o) {
  const { f, B, root } = o.N, a = o.a;
  const t = a.reduce((n, v, i) => n + (B.par[i] ? v : 0), 0) / Math.max(1, B.order.length - 1);
  /* je weiter gefaltet, desto schräger der Blick: so sieht man vorne, oben und eine Seite (räumlich) */
  const yaw = (o.yaw || 0) + SCHRAEG * t, el = 86 - 52 * t, P = sicht(yaw, el), T = falten(f, B, a);
  const r = f[root], mx = r.x + r.w / 2, my = r.y + r.h / 2;
  const weit = (k, s) => Math.max(...f.map(c => s * ((k ? c.y + c.h : c.x + c.w) - (k ? my : mx)) ), ...f.map(c => s * ((k ? c.y : c.x) - (k ? my : mx))));
  const rand = (k, s, halb) => { const offen = weit(k, s), zu = halb; return offen + (zu - offen) * t + .42; };
  const marken = [['vorne', mx, my + rand(1, 1, r.h / 2) + .1], ['hinten', mx, my - rand(1, -1, r.h / 2)], ['links', mx - rand(0, -1, r.w / 2) - .12, my], ['rechts', mx + rand(0, 1, r.w / 2) + .2, my]];
  const rahmen = stand => { const U = falten(f, B, stand), Q = sicht(yaw, 86 - 52 * (stand[B.order[1]] || 0)), pts = [];
    f.forEach((c, i) => ecken(c).forEach(p => pts.push(Q(U[i](p)))));
    const x = pts.map(p => p[0]), y = pts.map(p => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
  const F0 = rahmen(f.map(() => 0)), F1 = rahmen(f.map(() => 1));
  /* Rand in Bildpunkten, damit die Wörter auch bei großen Netzen Platz haben */
  const box = F => ({ m: Math.min(95, (TISCH_W - 124) / (F[1] - F[0]), (TISCH_H - 76) / (F[3] - F[2])), x: (F[0] + F[1]) / 2, y: (F[2] + F[3]) / 2 });
  const G0 = box(F0), G1 = box(F1), G = { m: G0.m + (G1.m - G0.m) * t, x: G0.x + (G1.x - G0.x) * t, y: G0.y + (G1.y - G0.y) * t };
  const pr = q => { const v = P(q); return [TISCH_W / 2 + (v[0] - G.x) * G.m, TISCH_H / 2 + (v[1] - G.y) * G.m, v[2]]; };
  const faces = f.map((c, i) => { const q = ecken(c).map(p => T[i](p)), pts = q.map(pr), mitte = pr(T[i]([c.x + c.w / 2, c.y + c.h / 2, 0])); return { i, c, pts, mitte }; })
    .filter(x => B.order.includes(x.i)).sort((x, y) => (x.i === root ? -1e3 : x.mitte[2]) - (y.i === root ? -1e3 : y.mitte[2]));
  /* Die Wörter dürfen nie hinter der Kiste verschwinden: verdeckte Wörter wandern nach außen */
  const verdeckt = (x, y) => faces.some(F => [[-24, 0], [0, 0], [24, 0], [0, -9], [0, 9]].some(([dx, dy]) => { let drin = false; const q = F.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y + dy) !== (q[j][1] > y + dy) && x + dx < (q[j][0] - q[i][0]) * (y + dy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) drin = !drin;
    return drin; }));
  const boden = pr([mx, my, 0]);
  let s = marken.map(([txt, x, y]) => { const p = pr([x, y, 0]); let px = p[0], py = p[1];
    const dx = px - boden[0], dy = py - boden[1], l = Math.hypot(dx, dy) || 1;
    for (let k = 0; k < 40 && verdeckt(px, py); k++) { px += dx / l * 8; py += dy / l * 8; }
    px = Math.max(30, Math.min(TISCH_W - 30, px)); py = Math.max(14, Math.min(TISCH_H - 12, py));
    return '<text class="kompass" x="' + px.toFixed(1) + '" y="' + (py + 5).toFixed(1) + '" text-anchor="middle">' + txt + '</text>'; }).join('');
  s += faces.map(x => {
    const fill = (o.farbe && o.farbe(x.i)) || (x.i === root ? PF.boden : '#f6dcb4'), tipp = o.tipp && o.tipp(x.i);
    let g = '<g' + (tipp ? tippAttr('f:' + x.i, 'Fläche antippen') : '') + '><polygon points="' + punkteStr(x.pts) + '" fill="' + fill + '"' + (o.glas && x.i !== root ? ' fill-opacity="0.72"' : '') + ' stroke="#7a4f24" stroke-width="3" stroke-linejoin="round"/>';
    if (o.raster) { const c = x.c, L = (p, q) => { const u = pr(T[x.i](p)), v = pr(T[x.i](q)); return '<line x1="' + u[0] + '" y1="' + u[1] + '" x2="' + v[0] + '" y2="' + v[1] + '" stroke="#8a6438" stroke-width="1.3"/>'; };
      for (let k = 1; k < c.w; k++) g += L([c.x + k, c.y, 0], [c.x + k, c.y + c.h, 0]); for (let k = 1; k < c.h; k++) g += L([c.x, c.y + k, 0], [c.x + c.w, c.y + k, 0]); }
    const txt = o.text && o.text(x.i);
    if (txt) { const br = Math.max(...x.pts.map(p => p[0])) - Math.min(...x.pts.map(p => p[0])), hh = Math.max(...x.pts.map(p => p[1])) - Math.min(...x.pts.map(p => p[1]));
      if (br > 24 && hh > 16) { const cx = x.pts.reduce((n, p) => n + p[0], 0) / 4, cy = x.pts.reduce((n, p) => n + p[1], 0) / 4;
        g += '<text class="flname" x="' + cx.toFixed(1) + '" y="' + (cy + 6).toFixed(1) + '" text-anchor="middle" font-size="' + Math.max(12, Math.min(19, br / (String(txt).length * .66))).toFixed(0) + '">' + txt + '</text>'; } }
    return g + '</g>';
  }).join('');
  if (o.linie) { const [p, q] = o.linie.map(i => pr(T[i]([f[i].x + f[i].w / 2, f[i].y + f[i].h / 2, 0])));
    s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="#c0267a" stroke-width="5" stroke-dasharray="10 8" pointer-events="none"/>'; }
  return '<svg class="tisch" viewBox="0 0 ' + TISCH_W + ' ' + TISCH_H + '" role="img" aria-label="Kiste auf dem Tisch">' + s + '</svg>';
}

/* ---------- Netz-Objekte ---------- */
const flach = N => N.f.map(() => 0), zu = N => N.f.map(() => 1);
/* Faltreihenfolge: vom Boden nach außen, der Deckel zum Schluss */
function reihenfolge(N) {
  const l = N.B.order.slice(1), d = l.indexOf(N.deckel);
  if (d >= 0 && !N.B.par.some(v => v && v.p === N.deckel)) { l.splice(d, 1); l.push(N.deckel); }
  return l;
}
const standBei = (N, v) => { const l = reihenfolge(N), a = flach(N); l.forEach((j, k) => a[j] = Math.max(0, Math.min(1, v * l.length - k))); return a; };
const platzName = (N, i) => PL[N.pl[i]] || '';
const platzFarbe = (N, i) => PF[N.pl[i]] || null;
function netzAus(dims, reihe) { return zufallsNetz(dims, reihe === undefined ? {} : { reihe }); }
const blaetter = f => f.map((c, i) => i).filter(i => zusammen(f.filter((o, k) => k !== i)));
const gegenDe = { boden: 'deckel', deckel: 'boden', vorn: 'hinten', hinten: 'vorn', links: 'rechts', rechts: 'links' };
const gegen = (N, i) => N.pl.indexOf(gegenDe[N.pl[i]]);
/* Aufgelöste Ansicht nach einer richtigen Antwort: Namen und Farben auf Netz und Kiste */
const farbig = N => ({ farbe: i => platzFarbe(N, i), text: i => platzName(N, i) });
/* Netz auf der Werkbank; in der Lösung mit Farben und Namen wie an der Kiste */
function bankNetz(N, o) {
  o = o || {};
  return netzSVG(N.f, { farbe: i => (o.farbe && o.farbe(i)) || (i === N.root ? PF.boden : null), text: i => (o.text && o.text(i)) || (i === N.root ? 'Boden' : ''), tippbar: o.tippbar, raster: o.raster, leuchtet: o.leuchtet });
}
/* Grundgerüst: a = Faltstand, yaw = seitliche Drehung */
function basis(N, a) { return { N, a: a || flach(N), yaw: 0, phase: 'frage', dreh: false, regler: false }; }
/* richtig: langsam zuklappen, dann Lob */
function zeigZu(A, lob) { A.phase = 'schau'; A.yaw = 0; falteHin(A, 1, () => { A.dreh = A.regler = true; R.A.plopp = true; fertig(lob); }); }
/* Kleiner Blick: kurz anheben und wieder hinlegen (bei falscher Antwort) */
function anheben(A, wert) { const von = A.a.slice(); animiere(1100, k => A.a = standGleich(A.N, von, wert, k), () => animiere(900, k => A.a = standGleich(A.N, von, wert, 1 - k))); }
const standGleich = (N, von, wert, k) => von.map((v, j) => N.B.par[j] ? v + (wert - v) * k : v);
function halbHoch(A) { if (A.phase !== 'frage') return; const von = A.a.slice(); animiere(1600, k => A.a = standGleich(A.N, von, .5, k)); }

/* ---------- 1. Die Kiste geht auf (Einstieg) ---------- */
function aufklappen(dims, i) {
  const N = netzAus(dims, i < 1), A = basis(N, zu(N));
  let offen = false;
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Das flache Bild heißt Netz.' : 'Was steckt in der Kiste? Klapp sie auf.',
    sag: 'Tippe auf „Aufklappen“ und schau genau hin.', tipp: 'Tippe auf den blauen Knopf.',
    fen: { N, a: A.a, yaw: A.yaw, raster: !istWuerfel(dims) },
    bank: offen ? bankNetz(N, { raster: !istWuerfel(dims) }) : '<div class="leer">Hier siehst du gleich das Netz.</div>',
    kn: A.phase === 'frage' ? knopf('auf', 'Aufklappen', 'blau') : '', ziel: A.phase === 'frage' ? 'auf' : null
  });
  A.tap = w => { if (w !== 'auf' || A.phase !== 'frage') return; weiter(); A.phase = 'schau'; falteHin(A, 0, () => { offen = true; A.regler = true; fertig('Das ist ein Netz. Es hat 6 Flächen.'); }); };
  return A;
}
function zuklappen(dims, i) {
  const N = netzAus(dims, i < 3), A = basis(N), oben = new Set([N.root]);
  const kann = j => !oben.has(j) && N.B.par[j] && oben.has(N.B.par[j].p) && (j !== N.deckel || oben.size === 5);
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Die Kiste ist zu!' : 'Klapp die Kiste zu. Der Boden bleibt liegen.',
    sag: oben.size === 1 ? 'Tippe eine Fläche neben dem Boden an.' : 'Tippe die nächste Fläche an.',
    tipp: oben.size === 5 ? 'Nur noch der Deckel fehlt.' : 'Welche Fläche hängt am Boden oder an einer Wand, die schon steht?',
    fen: { N, a: A.a, yaw: A.yaw, raster: !istWuerfel(dims), farbe: j => oben.has(j) ? platzFarbe(N, j) : null, text: j => oben.has(j) ? platzName(N, j) : '' },
    bank: bankNetz(N, { raster: !istWuerfel(dims), farbe: j => oben.has(j) ? platzFarbe(N, j) : null, text: j => oben.has(j) ? platzName(N, j) : '', tippbar: j => A.phase === 'frage' && !oben.has(j) }),
    ziel: A.phase === 'frage' ? 'f:' + reihenfolge(N).find(kann) : null
  });
  A.tap = w => {
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2); if (oben.has(j)) return;
    if (!kann(j)) return falsch(null, j === N.deckel ? 'Der Deckel kommt ganz zum Schluss.' : 'Erst die Wand daneben.');
    oben.add(j); weiter(); R.note = 'Jetzt klappt ' + KLAPPT[N.pl[j]] + ' hoch.';
    animiere(1500, k => A.a[j] = k, () => { R.note = ''; if (oben.size === 6) { A.dreh = A.regler = true; A.plopp = true; fertig('Super, alles zugeklappt!'); } });
  };
  return A;
}
/* Seiten an der Kiste zeigen */
const ARTIKEL = { deckel: 'den Deckel', vorn: 'die Seite vorne', hinten: 'die Seite hinten', links: 'die linke Seite', rechts: 'die rechte Seite' };
function seitenZeigen(dims, i) {
  const N = netzAus(dims), A = basis(N, zu(N)), fragen = [['deckel', 'vorn'], ['rechts', 'hinten'], ['links', 'vorn', 'deckel']][i % 3], gef = new Set();
  A.dreh = true; let k = 0;
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Alle Seiten gefunden!' : 'Tippe an der Kiste ' + ARTIKEL[fragen[k]] + ' an.',
    sag: fragen[k] === 'hinten' || fragen[k] === 'links' ? 'Siehst du die Seite schlecht? Dreh die Kiste.' : 'Die Wörter auf dem Tisch helfen dir.',
    tipp: fragen[k] === 'deckel' ? 'Der Deckel ist oben.' : 'Schau, wo „' + PL[fragen[k]] + '“ auf dem Tisch steht.',
    fen: { N, a: A.a, yaw: A.yaw, farbe: j => gef.has(j) ? platzFarbe(N, j) : null, text: j => gef.has(j) ? platzName(N, j) : j === N.root ? 'Boden' : '', tipp: () => A.phase === 'frage' },
    bank: bankNetz(N, { farbe: j => gef.has(j) ? platzFarbe(N, j) : null, text: j => gef.has(j) ? platzName(N, j) : '' }),
    ziel: A.phase === 'frage' ? 'f:' + N.pl.indexOf(fragen[k]) : null
  });
  A.tap = w => {
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2);
    if (N.pl[j] !== fragen[k]) return falsch(null, 'Das ist ' + (N.pl[j] === 'deckel' ? 'der Deckel' : KLAPPT[N.pl[j]]) + '.');
    gef.add(j); weiter(); k++;
    if (k >= fragen.length) { k--; A.regler = true; fertig('Richtig! Du kennst die Seiten.'); } else zeichne();
  };
  A.halb = () => { const ziel = { vorn: 0, rechts: 45, hinten: 180, links: -45, deckel: 0 }[fragen[k]]; drehZu(A, ziel); };
  return A;
}
/* Kiste merken, aufklappen, Seite im Netz wiederfinden */
function wiederfinden(dims, i) {
  const N = netzAus(dims, i < 9), A = basis(N, zu(N));
  const fragen = i === 9 ? mische(['vorn', 'hinten', 'links', 'rechts']).slice(0, 2) : [i === 7 ? 'deckel' : zufall(['vorn', 'rechts', 'links', 'hinten'])];
  let k = 0, offen = false; const gef = new Set();
  A.phase = 'merken'; A.dreh = true;
  const sicht_ = j => !offen || gef.has(j) || A.phase === 'fertig';
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Wiedergefunden!' : !offen ? 'Merk dir die Farben. Dann klapp auf.' : 'Wo ist jetzt ' + (fragen[k] === 'deckel' ? 'der Deckel' : KLAPPT[fragen[k]]) + '? Tippe im Netz.',
    sag: !offen ? 'Schau dir die Kiste genau an.' : 'Stell dir vor, wie die Kiste zugeht.',
    tipp: !offen ? 'Tippe auf „Aufklappen“.' : 'Der Deckel liegt dem Boden gegenüber. Die Wände hängen um den Boden herum.',
    fen: { N, a: A.a, yaw: A.yaw, farbe: j => sicht_(j) ? platzFarbe(N, j) : null, text: j => sicht_(j) ? platzName(N, j) : j === N.root ? 'Boden' : '' },
    bank: offen ? bankNetz(N, { farbe: j => sicht_(j) ? platzFarbe(N, j) : null, text: j => sicht_(j) ? platzName(N, j) : '', tippbar: () => A.phase === 'frage' }) : '<div class="leer">Hier siehst du gleich das Netz.</div>',
    kn: A.phase === 'merken' ? knopf('auf', 'Aufklappen', 'blau') : '',
    ziel: A.phase === 'merken' ? 'auf' : A.phase === 'frage' ? 'f:' + N.pl.indexOf(fragen[k]) : null
  });
  A.tap = w => {
    if (A.phase === 'merken') { if (w !== 'auf') return; weiter(); A.phase = 'schau'; A.yaw = 0; A.dreh = false; return falteHin(A, 0, () => { offen = true; A.phase = 'frage'; }); }
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2);
    if (N.pl[j] !== fragen[k]) { falsch(null, 'Noch nicht. Schau, wie es hochklappt.'); return anheben(A, .55); }
    gef.add(j); weiter(); k++;
    if (k >= fragen.length) { k--; zeigZu(A, 'Richtig! Du hast die Seite wiedergefunden.'); } else zeichne();
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* Quader-Einstieg: gleiche Paare */
function paare(i) {
  const dims = quaderDims(), N = netzAus(dims, i < 7), A = basis(N), alle = i >= 7, gef = new Map();
  const start = alle ? null : zufall([0, 1, 2, 3, 4, 5]); let wahl = start;
  const partner = j => gegen(N, j);
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Gleich große Flächen liegen gegenüber.' : alle ? 'Finde alle 3 Paare mit gleich großen Flächen.' : 'Welche Fläche ist genau so groß wie die blaue?',
    sag: alle ? (wahl === null ? 'Tippe eine Fläche an.' : 'Tippe jetzt ihren Partner an.') : 'Zähle die Kästchen.',
    tipp: 'Zähle, wie viele Kästchen lang und breit jede Fläche ist.',
    fen: { N, a: A.a, yaw: A.yaw, raster: true, glas: A.phase === 'fertig', farbe: j => gef.get(j) || (j === wahl ? FRAGE : null) },
    bank: netzSVG(N.f, { raster: true, leuchtet: wahl === null ? -1 : wahl, farbe: j => gef.get(j) || (j === wahl ? FRAGE : null), tippbar: j => A.phase === 'frage' && !gef.has(j) && j !== wahl }),
    ziel: A.phase !== 'frage' ? null : wahl === null ? 'f:' + N.f.findIndex((c, j) => !gef.has(j)) : 'f:' + partner(wahl)
  });
  A.tap = w => {
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2); if (gef.has(j)) return;
    if (wahl === null) { wahl = j; weiter(); return zeichne(); }
    if (j === wahl) return;
    if (groesse(N.f[j]) !== groesse(N.f[wahl])) return falsch(null, 'Die sind verschieden groß. Zähle die Kästchen.', 'masse');
    if (j !== partner(wahl)) return falsch(null, 'Suche die Fläche, die beim Falten gegenüber liegt.', 'gegen');
    const farbe = PAAR[gef.size / 2]; gef.set(wahl, farbe); gef.set(j, farbe); wahl = null; weiter();
    if (!alle || gef.size === 6) zeigZu(A, 'Richtig! Sie liegen an der Kiste gegenüber.'); else zeichne();
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* Würfel: 1–2 aufklappen, 3–4 zuklappen, 5–7 Seiten zeigen, 8–10 wiederfinden. Quader: 1–2, 3–4, dann Paare. */
const einstiegWuerfel = i => i < 2 ? aufklappen(WUERFEL, i) : i < 4 ? zuklappen(WUERFEL, i) : i < 7 ? seitenZeigen(WUERFEL, i - 4) : wiederfinden(WUERFEL, i);
const einstiegQuader = i => i < 2 ? aufklappen(quaderDims(), i) : i < 4 ? zuklappen(quaderDims(), i) : paare(i);

/* ---------- Wohin kommt die Fläche? ---------- */
function wohin(dims, i) {
  const N = netzAus(dims, i < 7), A = basis(N), andere = mische(N.f.map((c, k) => k).filter(k => k !== N.root && k !== N.deckel));
  const tippen = i < 2, fragen = tippen ? [N.deckel] : i < 7 ? [i === 4 || i === 6 ? N.deckel : andere[0]] : andere.slice(0, 2);
  let k = 0; const gef = new Set(), q = !istWuerfel(dims);
  A.view = () => {
    const akt = tippen || A.phase !== 'frage' ? -1 : fragen[k], fertig_ = A.phase === 'fertig';
    const farbe = j => fertig_ || gef.has(j) ? platzFarbe(N, j) : j === akt ? FRAGE : null;
    const text = j => fertig_ || gef.has(j) ? platzName(N, j) : j === akt ? '?' : j === N.root ? 'Boden' : '';
    return {
      q: fertig_ ? 'So wird daraus die Kiste.' : tippen ? 'Welche Fläche wird der Deckel? Tippe sie an.' : 'Wohin kommt die blaue Fläche?',
      sag: 'Falte im Kopf. Der Boden bleibt liegen.', tipp: tippen ? 'Der Deckel liegt dem Boden gegenüber.' : 'Auf welcher Seite vom Boden liegt sie im Netz?',
      fen: { N, a: A.a, yaw: A.yaw, raster: q, farbe, text },
      bank: bankNetz(N, { raster: q, farbe, text, leuchtet: akt, tippbar: tippen && A.phase === 'frage' ? j => j !== N.root : null }),
      kn: !tippen && A.phase === 'frage' ? kreuz() : '',
      ziel: A.phase !== 'frage' ? null : tippen ? 'f:' + N.deckel : N.pl[fragen[k]]
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage') return;
    const richtig = tippen ? w === 'f:' + N.deckel : w === N.pl[fragen[k]];
    if (tippen && w.slice(0, 2) !== 'f:') return;
    if (!richtig) { falsch(tippen ? null : w, 'Noch nicht. Schau, wie es hochklappt.', 'wohin'); return anheben(A, .55); }
    gef.add(fragen[k]); weiter(); k++;
    if (k >= fragen.length) { k--; zeigZu(A, 'Richtig gefaltet im Kopf!'); } else zeichne();
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* ---------- Was liegt gegenüber? ---------- */
function gegenueber(i) {
  const logo = i >= 7, N = netzAus(WUERFEL, i < 4), A = basis(N);
  const start = logo || i < 2 ? N.root : zufall(N.f.map((c, k) => k).filter(k => k !== N.root && k !== N.deckel)), ziel = gegen(N, start);
  const PINK = '#f06aa8';
  A.view = () => {
    const fertig_ = A.phase === 'fertig' || A.phase === 'schau';
    const farbe = j => fertig_ ? (j === start || j === ziel ? PINK : null) : j === start ? (logo ? PF.boden : FRAGE) : null;
    const text = j => fertig_ && logo && j === ziel ? '★ Logo' : j === N.root ? 'Boden' : '';
    return {
      q: A.phase === 'fertig' ? (logo ? 'Das Logo ist auf dem Deckel.' : 'Diese zwei liegen gegenüber.') : logo ? 'Das Logo ★ soll auf den Deckel. Wo muss es hin?' : 'Welche Fläche liegt der blauen gegenüber?',
      sag: logo ? 'Tippe die Fläche im Netz an.' : 'Gegenüber heißt: Sie berühren sich nie.', tipp: 'In einer geraden Reihe liegt genau eine Fläche dazwischen.',
      fen: { N, a: A.a, yaw: A.yaw, glas: A.phase === 'fertig', linie: A.phase === 'fertig' ? [start, ziel] : null, farbe, text },
      bank: netzSVG(N.f, { farbe: j => farbe(j) || (j === N.root ? PF.boden : null), text, leuchtet: logo || A.phase !== 'frage' ? -1 : start, tippbar: j => A.phase === 'frage' && j !== start }),
      ziel: A.phase === 'frage' ? 'f:' + ziel : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2); if (j === start) return;
    if (j !== ziel) { falsch(null, 'Die beiden stoßen aneinander. Schau, wie es hochklappt.', 'gegen'); return anheben(A, .7); }
    weiter(); zeigZu(A, logo ? 'Richtig! Das Logo ist oben.' : 'Richtig! Sie liegen gegenüber.');
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* ---------- Ist das ein Netz? ---------- */
const FALSCHE = (() => { const l = [];
  SECHSLINGE.forEach(f => { if (hatBlock(f) || istNetz(f) || !zusammen(f)) return;
    f.forEach((c, root) => { const N = netzObj(f, root), m = {}; if (!N.pl.every(p => PL[p])) return; N.pl.forEach((p, j) => (m[p] = m[p] || []).push(j));
      const dop = Object.values(m).filter(x => x.length > 1); if (dop.length === 1 && dop[0].length === 2 && !dop[0].includes(root)) l.push({ f, root, paar: dop[0] }); }); });
  return l; })();
let JA_NEIN = [];
function neueFolge() { JA_NEIN = mische([true, false]).concat(mische([true, false, true, false])).concat(mische([true, false, true, false])); }
function istDasNetz(i) {
  const ja = JA_NEIN[i] !== undefined ? JA_NEIN[i] : Math.random() < .5;
  let N, paar = [];
  if (ja) N = netzAus(WUERFEL, i < 5);
  else { const x = bis(() => { const v = zufall(FALSCHE); return i < 5 && !viererReihe(v.f) ? null : v; }); N = netzObj(x.f, x.root); paar = x.paar; }
  const A = basis(N), gew = new Set(); const ROTF = '#f2736f';
  A.view = () => {
    const rot = j => !ja && (A.phase === 'fertig' || A.phase === 'schau') && paar.includes(j) ? ROTF : null;
    const farbe = j => rot(j) || (gew.has(j) ? FRAGE : null);
    return {
      q: A.phase === 'fertig' ? (ja ? 'Ja, das ist ein Netz.' : 'Kein Netz: Zwei Flächen liegen aufeinander.') : A.phase === 'paar' ? 'Welche 2 Flächen landen aufeinander?' : 'Wird daraus eine Kiste?',
      sag: A.phase === 'paar' ? 'Tippe beide im Netz an.' : 'Falte im Kopf. Der Boden bleibt liegen.', tipp: A.phase === 'paar' ? 'Suche zwei Flächen, die an dieselbe Seite klappen.' : 'Bekommt jede Seite der Kiste genau eine Fläche?',
      fen: { N, a: A.a, yaw: A.yaw, glas: A.phase === 'fertig' && !ja, farbe, text: j => j === N.root ? 'Boden' : A.phase === 'fertig' && ja ? platzName(N, j) : '' },
      bank: netzSVG(N.f, { farbe: j => farbe(j) || (j === N.root ? PF.boden : null), text: j => j === N.root ? 'Boden' : '', tippbar: j => A.phase === 'paar' && !gew.has(j) }),
      kn: A.phase === 'frage' ? jaNein() : '',
      ziel: A.phase === 'frage' ? (ja ? 'ja' : 'nein') : A.phase === 'paar' ? 'f:' + paar.find(j => !gew.has(j)) : null
    };
  };
  A.tap = w => {
    if (A.phase === 'frage') {
      if (w !== 'ja' && w !== 'nein') return;
      if (w !== (ja ? 'ja' : 'nein')) { falsch(w, 'Schau beim Hochklappen noch einmal genau hin.', 'ueberlappt'); return anheben(A, .6); }
      weiter(); if (ja) return zeigZu(A, 'Richtig! Die Kiste geht zu.'); A.phase = 'paar'; return zeichne();
    }
    if (A.phase !== 'paar' || w.slice(0, 2) !== 'f:') return; const j = +w.slice(2);
    if (!paar.includes(j)) return falsch(null, 'Diese Fläche hat ihren eigenen Platz.', 'ueberlappt');
    gew.add(j); weiter(); if (gew.size < 2) return zeichne();
    zeigZu(A, 'Richtig! Die roten Flächen liegen übereinander. Eine Seite bleibt offen.');
  };
  A.halb = () => halbHoch(A);
  return A;
}
/* ---------- Eine Fläche fehlt ---------- */
function alleSlots(f, c) { const l = anlegbar(f, c.w, c.h); if (c.w !== c.h) anlegbar(f, c.h, c.w).forEach(n => { if (!l.some(o => o.x === n.x && o.y === n.y && o.w === n.w && o.h === n.h)) l.push(n); }); return l; }
const nichtUeber = l => l.every((a, i) => l.every((b, j) => i >= j || !ueberlappt(a, b)));
function fehlt(dims, i) {
  const q = !istWuerfel(dims), art = i < 4 ? 'drei' : i < 7 ? 'eine' : 'alle';
  const D = bis(() => {
    const N0 = netzAus(dims, i < 4 ? true : undefined), j = zufall(blaetter(N0.f).filter(k => k !== N0.root)); if (j === undefined) return null;
    const f5 = N0.f.filter((c, k) => k !== j), root = N0.root - (j < N0.root ? 1 : 0), c = N0.f[j];
    const alle = alleSlots(f5, c), ok = alle.filter(s => istNetz(f5.concat([s]))), nicht = alle.filter(s => !istNetz(f5.concat([s])) && !hatBlock(f5.concat([s])));
    if (!ok.length || nicht.length < 2 || (art === 'alle' && (ok.length < 2 || ok.length > 4))) return null;
    const drei = mische([zufall(ok)].concat(mische(nicht).slice(0, 2)));
    return art !== 'drei' || nichtUeber(drei) ? { f5, root, alle, ok, drei } : null;
  });
  const { f5, root, alle, ok, drei } = D, gef = [];
  const mit = s => netzObj(f5.concat([s]), root);
  const A = basis(mit(ok[0])); let test = null, rot = false;
  const nur5 = N => ({ f: N.f, B: { par: N.B.par.map((v, k) => k === 5 ? null : v), order: N.B.order.filter(k => k !== 5), ganz: true }, root: N.root, pl: N.pl, deckel: -1 });
  A.basis5 = nur5(A.N);
  const zeige = () => test || (A.phase === 'fertig' ? mit(gef[gef.length - 1]) : null);
  A.view = () => {
    const t = zeige(), dop = rot && t ? new Set(doppelte(t.f, t.root)) : null;
    const N = t || A.basis5, farbe = j => dop && dop.has(j) ? '#f2736f' : j === 5 && t ? FRAGE : null;
    const sl = art === 'drei' ? drei : alle.filter(s => !gef.includes(s) && !(gef.length && gef.some(g => ueberlappt(g, s) && !ok.includes(s))));
    return {
      q: A.phase === 'fertig' ? (art === 'alle' ? 'Alle ' + ok.length + ' Stellen gefunden!' : 'Jetzt ist es ein Netz.') : art === 'alle' ? 'Finde alle ' + ok.length + ' Stellen für die fehlende Fläche.' : 'Eine Fläche fehlt. Wo gehört sie hin?',
      sag: art === 'alle' && gef.length ? gef.length + ' von ' + ok.length + ' gefunden. Such weiter.' : 'Tippe auf eine gestrichelte Stelle.',
      tipp: 'Falte die 5 Flächen im Kopf. Welche Seite bleibt offen?',
      fen: { N, a: A.a, yaw: A.yaw, raster: q, glas: !!dop, farbe, text: j => j === N.root ? 'Boden' : A.phase === 'fertig' ? platzName(N, j) : '' },
      bank: t ? netzSVG(t.f, { raster: q, farbe: j => farbe(j) || (j === t.root ? PF.boden : null), text: j => j === t.root ? 'Boden' : '' })
        : netzSVG(f5, { raster: q, farbe: j => j === root ? PF.boden : null, text: j => j === root ? 'Boden' : '', slots: sl.map(s => ({ w: 's:' + alle.indexOf(s), r: s, farbe: gef.includes(s) ? '#bbf7d0' : null })) }),
      ziel: A.phase === 'frage' && !test ? 's:' + alle.indexOf(sl.find(s => ok.includes(s) && !gef.includes(s))) : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'frage' || test || w.slice(0, 2) !== 's:') return;
    const s = alle[+w.slice(2)]; if (!s || gef.includes(s)) return;
    const gut = ok.includes(s); weiter(); test = mit(s); A.N = test; A.a = flach(test); A.yaw = 0; A.phase = 'schau'; rot = !gut;
    falteHin(A, 1, () => {
      if (gut) {
        gef.push(s);
        if (art !== 'alle' || gef.length === ok.length) { A.dreh = A.regler = true; A.plopp = true; const t = test; test = null; A.phase = 'fertig'; A.N = t; return fertig('Richtig! Die Kiste geht zu.'); }
        return spaeter(1400, () => { test = null; A.N = mit(ok[0]); A.a = flach(A.N); A.phase = 'frage'; });
      }
      A.phase = 'frage'; A.dreh = true; falsch(null, 'Zwei Flächen liegen aufeinander. Eine Seite bleibt offen.', 'ueberlappt');
      A.phase = 'schau'; spaeter(2600, () => { test = null; rot = false; A.dreh = false; A.yaw = 0; A.N = mit(ok[0]); A.a = flach(A.N); A.phase = 'frage'; });
    });
  };
  A.halb = () => { if (A.phase !== 'frage' || test) return; A.N = mit(ok[0]); falteHin(A, 1, () => { A.dreh = true; }, reihenfolge(A.N).filter(k => k !== 5)); };
  A.vor = () => { if (test === null && A.a.some(v => v)) { A.a = flach(A.N); A.dreh = false; A.yaw = 0; } };
  return A;
}
/* ---------- Welches Netz passt zur Schachtel? ---------- */
const masse = d => d[0] + ' lang, ' + d[1] + ' breit, ' + d[2] + ' hoch';
function miniNetz(f, w, farbe) {
  const s = Math.min(150 / breite(f), 150 / hoehe(f), 30), W = breite(f) * s, H = hoehe(f) * s;
  let g = f.map((c, i) => { let r = '<rect x="' + c.x * s + '" y="' + c.y * s + '" width="' + c.w * s + '" height="' + c.h * s + '" fill="' + ((farbe && farbe(i)) || '#f6dcb4') + '" stroke="#7a4f24" stroke-width="2.5"/>';
    for (let k = 1; k < c.w; k++) r += '<path d="M' + (c.x + k) * s + ' ' + c.y * s + 'v' + c.h * s + '" stroke="#b78a52" stroke-width="1"/>';
    for (let k = 1; k < c.h; k++) r += '<path d="M' + c.x * s + ' ' + (c.y + k) * s + 'h' + c.w * s + '" stroke="#b78a52" stroke-width="1"/>';
    return r; }).join('');
  return '<svg viewBox="-3 -3 ' + (W + 6) + ' ' + (H + 6) + '" aria-hidden="true">' + g + '</svg>';
}
function welchesNetz(i) {
  const d = quaderDims(), N = netzAus(d, i < 5), A = basis(N, zu(N));
  const andere = bis(() => { const k = Math.floor(Math.random() * 3), e = d.slice(); e[k] += 1; const M = netzAus(e, i < 5); return M.dims.join() === d.join() ? null : { M, d: e }; });
  const falschesNetz = () => bis(() => { const M = netzAus(d, i < 5), j = zufall(blaetter(M.f).filter(k => k !== M.root)); if (j === undefined) return null;
    const rest = M.f.filter((c, k) => k !== j), c = M.f[j], s = zufall(alleSlots(rest, c)); if (!s) return null; const g = rest.concat([s]);
    if (istNetz(g) || hatBlock(g)) return null; const G = netzObj(verschieben(g), M.root - (j < M.root ? 1 : 0)); return G.pl.every(p => PL[p]) && doppelte(G.f, G.root).length === 2 ? G : null; });
  const wahl = mische([{ N, gut: true }, { N: andere.M, d: andere.d }].concat(i >= 3 ? [{ N: falschesNetz(), kein: true }] : []));
  A.dreh = true; let gezeigt = null, rot = false;
  A.view = () => {
    const M = gezeigt ? gezeigt.N : N, dop = rot ? new Set(doppelte(M.f, M.root)) : null;
    return {
      q: A.phase === 'fertig' ? 'Dieses Netz passt.' : 'Die Schachtel ist ' + masse(d) + '. Welches Netz passt?',
      sag: 'Zähle die Kästchen an der Schachtel.', tipp: 'Vergleiche zuerst den Boden: ' + d[0] + ' lang und ' + d[1] + ' breit.',
      fen: { N: M, a: A.a, yaw: A.yaw, raster: true, glas: !!dop, farbe: j => dop && dop.has(j) ? '#f2736f' : null, text: j => j === M.root ? 'Boden' : '' },
      bank: '<div class="wahl n' + wahl.length + '">' + wahl.map((x, n) => '<button type="button" class="netzwahl' + (R.wrong === 'n' + n ? ' falsch' : '') + (A.phase === 'fertig' && x.gut ? ' gut' : '') + '" data-w="n' + n + '" aria-label="Netz ' + 'ABC'[n] + '"><b>' + 'ABC'[n] + '</b>' + miniNetz(x.N.f) + '</button>').join('') + '</div>',
      ziel: A.phase === 'frage' ? 'n' + wahl.findIndex(x => x.gut) : null
    };
  };
  const zurueck = () => { gezeigt = null; rot = false; A.N = N; A.a = zu(N); A.yaw = 0; A.phase = 'frage'; };
  A.tap = w => {
    if (A.phase !== 'frage' || w[0] !== 'n') return; const x = wahl[+w.slice(1)]; if (!x) return;
    weiter(); gezeigt = x; A.N = x.N; A.a = flach(x.N); A.yaw = 0; A.phase = 'schau';
    falteHin(A, 1, () => {
      if (x.gut) { A.regler = true; A.plopp = true; return fertig('Richtig! Genau diese Schachtel.'); }
      rot = !!x.kein; A.phase = 'frage';
      falsch(w, x.kein ? 'Zwei Flächen liegen aufeinander.' : 'Diese Kiste ist ' + masse(x.d) + '. Das ist zu groß.', x.kein ? 'ueberlappt' : 'masse');
      A.phase = 'schau'; spaeter(3000, zurueck);
    });
  };
  A.halb = () => { if (A.phase === 'frage') drehZu(A, 45); };
  return A;
}
