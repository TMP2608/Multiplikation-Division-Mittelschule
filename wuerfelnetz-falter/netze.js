/* Würfelnetz-Falter – Geometrie und Zeichnen. Eine Fläche = {x,y,w,h} in Kästchen. Alle Netze werden berechnet, nichts von Hand. */
'use strict';
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const fl = (x, y, w, h) => ({ x, y, w: w || 1, h: h || 1 });
function nachbar(a, b) {   // hängt b mit einer ganzen Kante an a?
  if (b.y === a.y && b.h === a.h) { if (b.x === a.x + a.w) return [1, 0]; if (b.x + b.w === a.x) return [-1, 0]; }
  if (b.x === a.x && b.w === a.w) { if (b.y === a.y + a.h) return [0, 1]; if (b.y + b.h === a.y) return [0, -1]; }
  return null;
}
const kantenMitte = (a, d) => [a.x + a.w / 2 + d[0] * a.w / 2, a.y + a.h / 2 + d[1] * a.h / 2];
function baum(f, root) {
  const par = f.map(() => null), order = [root], seen = new Set([root]);
  for (let q = 0; q < order.length; q++) { const i = order[q];
    f.forEach((c, j) => { if (seen.has(j)) return; const d = nachbar(f[i], c); if (d) { seen.add(j); par[j] = { p: i, d, h: kantenMitte(f[i], d) }; order.push(j); } }); }
  return { par, order, ganz: order.length === f.length };
}
function falten(f, B, a) {   // a[i] = 0 (flach) … 1 (um 90° hochgeklappt)
  const T = f.map(() => p => p);
  B.order.forEach(i => { const v = B.par[i]; if (!v) return;
    const [dx, dy] = v.d, h = v.h, w = a[i] * Math.PI / 2, C = Math.cos(w), S = Math.sin(w), Tp = T[v.p];
    T[i] = p => { const u = (p[0] - h[0]) * dx + (p[1] - h[1]) * dy, z = p[2], nu = u * C - z * S, nz = u * S + z * C; return Tp([p[0] + (nu - u) * dx, p[1] + (nu - u) * dy, nz]); };
  });
  return T;
}
const ecken = c => [[c.x, c.y, 0], [c.x + c.w, c.y, 0], [c.x + c.w, c.y + c.h, 0], [c.x, c.y + c.h, 0]];
const ueberlappt = (a, b) => a.x < b.x + b.w - .01 && b.x < a.x + a.w - .01 && a.y < b.y + b.h - .01 && b.y < a.y + a.h - .01;
const rund = v => Math.round(v * 100) / 100;
/* Zugeklappt: Welche Seite der Kiste nimmt jede Fläche ein? Boden = Fläche root. */
function analyse(f, root) {
  const B = baum(f, root), T = falten(f, B, f.map(() => 1)), P = f.map((c, i) => ecken(c).map(p => T[i](p).map(rund)));
  const alle = [].concat(...B.order.map(i => P[i])), lo = [0, 1, 2].map(k => Math.min(...alle.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...alle.map(p => p[k])));
  const NAMEN = [['links', 'rechts'], ['hinten', 'vorn'], ['boden', 'deckel']];
  const platz = f.map((c, i) => { for (let k = 2; k >= 0; k--) { if (!P[i].every(p => p[k] === P[i][0][k])) continue;
    const s = P[i][0][k] === lo[k] ? 0 : P[i][0][k] === hi[k] ? 1 : -1; return s < 0 ? 'innen' + i : NAMEN[k][s]; } return null; });
  const seitenflaeche = k => [0, 1, 2].filter(j => j !== k).reduce((a, j) => a * (hi[j] - lo[j]), 1);
  const passt = platz.every((p, i) => { const k = NAMEN.findIndex(n => n.includes(p)); return k >= 0 && Math.abs(seitenflaeche(k) - f[i].w * f[i].h) < .01; });
  return { B, T, platz, lo, hi, passt };
}
function istNetz(f) {
  if (f.length !== 6) return false;
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (ueberlappt(f[i], f[j])) return false;
  if (hatBlock(f)) return false;
  const a = analyse(f, 0); return a.B.ganz && a.passt && new Set(a.platz).size === 6;
}
function hatBlock(f) {   // vier Flächen um einen Punkt
  return f.some(a => [f.some(b => b.x === a.x + a.w && b.y === a.y), f.some(b => b.x === a.x && b.y === a.y + a.h), f.some(b => b.x === a.x + a.w && b.y === a.y + a.h)].every(Boolean));
}
/* Flächen, die im fertigen Körper denselben Platz hätten */
function doppelte(f, root) { const a = analyse(f, root); return f.map((c, i) => i).filter(i => a.platz.filter(p => p === a.platz[i]).length > 1); }

/* ---------- alle Sechslinge und Würfelnetze ---------- */
const norm = z => { const mx = Math.min(...z.map(q => q[0])), my = Math.min(...z.map(q => q[1])); return z.map(q => [q[0] - mx, q[1] - my]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
const freiSchluessel = f => { const l = []; for (let m = 0; m < 2; m++) for (let r = 0; r < 4; r++) l.push(norm(f.map(c => { let x = c.x, y = c.y; if (m) x = -x; for (let k = 0; k < r; k++) [x, y] = [-y, x]; return [x, y]; })).join(';')); return l.sort()[0]; };
const SECHSLINGE = (() => {
  let formen = new Map([['0,0', [[0, 0]]]]);
  for (let n = 1; n < 6; n++) { const neu = new Map();
    formen.forEach(f => f.forEach(([x, y]) => DIRS.forEach(([dx, dy]) => { const c = [x + dx, y + dy];
      if (f.some(q => q[0] === c[0] && q[1] === c[1])) return; const z = norm(f.concat([c])); neu.set(z.join(';'), z); })));
    formen = neu; }
  return [...formen.values()].map(z => z.map(q => fl(q[0], q[1])));
})();
const NETZE = SECHSLINGE.filter(istNetz);
const breite = f => Math.max(...f.map(c => c.x + c.w)) - Math.min(...f.map(c => c.x));
const hoehe = f => Math.max(...f.map(c => c.y + c.h)) - Math.min(...f.map(c => c.y));
const viererReihe = f => [0, 1, 2, 3, 4].some(v => f.filter(c => c.x === v).length >= 4 || f.filter(c => c.y === v).length >= 4);
const laengsteReihe = f => Math.max(...f.map(a => { let n = 1, m = 1; while (f.some(b => b.y === a.y && b.x === a.x + n)) n++; while (f.some(b => b.x === a.x && b.y === a.y + m)) m++; return Math.max(n, m); }));
/* Würfelnetz (Kästchen) → Quadernetz mit Maßen [Länge, Breite, Höhe]; root ist der Boden */
function quaderAus(netz, root, dims) {
  const a = analyse(netz, root), B = a.B;
  const gr = netz.map((c, i) => [[1, 0], [0, 1]].map(([u, v]) => { const p = a.T[i]([c.x, c.y, 0]), q = a.T[i]([c.x + u, c.y + v, 0]); return dims[[0, 1, 2].findIndex(k => Math.abs(q[k] - p[k]) > .5)]; }));
  const out = netz.map((c, i) => fl(0, 0, gr[i][0], gr[i][1]));
  B.order.forEach(i => { const v = B.par[i]; if (!v) return; const p = out[v.p], c = out[i], [dx, dy] = v.d;
    c.x = dx === 1 ? p.x + p.w : dx === -1 ? p.x - c.w : p.x; c.y = dy === 1 ? p.y + p.h : dy === -1 ? p.y - c.h : p.y; });
  return istNetz(out) ? verschieben(out) : null;
}
const verschieben = f => { const mx = Math.min(...f.map(c => c.x)), my = Math.min(...f.map(c => c.y)); return f.map(c => fl(c.x - mx, c.y - my, c.w, c.h)); };
const WUERFEL = [1, 1, 1];
const istWuerfel = d => d[0] === d[1] && d[1] === d[2];
/* Ein zufälliges Netz. opt: {reihe: true/false, maxH} – der Deckel hängt am Rand (kommt zuletzt) */
function zufallsNetz(dims, opt) {
  opt = opt || {}; const l = [];
  NETZE.forEach(n => { if (hoehe(n) > (opt.maxH || 4)) return; if (opt.reihe !== undefined && viererReihe(n) !== opt.reihe) return;
    n.forEach((c, root) => l.push([n, root])); });
  for (let t = 0; t < 400; t++) { const [n, root] = l[Math.floor(Math.random() * l.length)], f = quaderAus(n, root, dims); if (!f) continue;
    const a = analyse(f, root), deckel = a.platz.indexOf('deckel'); if (a.B.par.some(v => v && v.p === deckel)) continue;
    return { f, root, B: a.B, pl: a.platz, deckel, dims }; }
  throw new Error('kein Netz');
}
const netzObj = (f, root) => { const a = analyse(f, root); return { f, root, B: a.B, pl: a.platz, deckel: a.platz.indexOf('deckel') }; };
/* Freie Kanten, an die ein Rechteck mit den Seiten a×b passt */
function anlegbar(f, a, b) {
  const out = [], da = new Set();
  f.forEach(c => DIRS.forEach(([dx, dy]) => {
    const kante = dx ? c.h : c.w, andere = a === kante ? b : b === kante ? a : null; if (andere === null) return;
    const n = dx ? fl(dx > 0 ? c.x + c.w : c.x - andere, c.y, andere, c.h) : fl(c.x, dy > 0 ? c.y + c.h : c.y - andere, c.w, andere), key = [n.x, n.y, n.w, n.h].join(',');
    if (!da.has(key) && !f.some(o => ueberlappt(o, n))) { da.add(key); out.push(n); }
  }));
  return out;
}
const zusammen = f => !f.length || baum(f, 0).ganz;

/* ---------- Zeichnen ---------- */
const TON = { aussen: ['#f0cf9c', '#e2bb83', '#d3a86e'], innen: '#c99f70', rand: '#8a5a2b', pappe: '#f6dcb4' };
const BLAU = '#7fb2ff', ROT = '#f59a9a', GRUEN = '#9fd8a8', ORANGE = '#ffc277';
const PAARFARBEN = [BLAU, ORANGE, GRUEN];
const sicht = (yaw, el) => { const cy = Math.cos(yaw * Math.PI / 180), sy = Math.sin(yaw * Math.PI / 180), se = Math.sin(el * Math.PI / 180), ce = Math.cos(el * Math.PI / 180);
  return p => { const x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy; return [x, y * se - p[2] * ce, y * ce + p[2] * se]; }; };
/* Zeichen auf einer Fläche, in Koordinaten -0.5 … 0.5; dir = Richtung „oben“ des Zeichens im Netz */
const FORMEN = {
  pfeil: [[0, -.34], [.26, -.04], [.1, -.04], [.1, .32], [-.1, .32], [-.1, -.04], [-.26, -.04]],
  stern: Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? .13 : .31, w = -Math.PI / 2 + k * Math.PI / 5; return [r * Math.cos(w), r * Math.sin(w)]; }),
  logo: Array.from({ length: 16 }, (_, k) => { const w = k * Math.PI / 8; return [.3 * Math.cos(w), .3 * Math.sin(w)]; })
};
const ZFARBE = { pfeil: '#1d4ed8', stern: '#f59e0b', logo: '#16a34a' };
function zeichenPunkte(c, m) {
  const [dx, dy] = m.dir || [0, -1], s = Math.min(c.w, c.h), mx = c.x + c.w / 2, my = c.y + c.h / 2;
  return FORMEN[m.typ].map(([u, v]) => [mx + s * (-u * dy - v * dx), my + s * (u * dx - v * dy), 0]);
}
const punkteStr = l => l.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const tippAttr = (w, name) => ' class="tipp" data-w="' + w + '" role="button" tabindex="0" aria-label="' + name + '"';
/* o: {netz:{f,B}, a, yaw, el, mass, weg:Set, farbe(i), tippbar(i), streifen, zeichen:[{i,typ,dir}], kanten:[{w,p,q,farbe,tipp,text}], punkte:[{w,p,farbe,tipp}]} */
function kisteSVG(o) {
  /* Flaches Netz ohne etwas zum Antippen: nicht doppelt zeigen, das Netz liegt schon auf der Werkbank */
  if (!o.tippbar && !(o.streifen && o.streifen.length) && !o.kanten && !o.punkte && o.a.every(v => !v)) return '<div class="leer">Hier faltet sich die Kiste.</div>';
  const { f, B } = o.netz, P = sicht(o.yaw, o.el), T = falten(f, B, o.a);
  const rahmen = a => { const U = falten(f, B, a), pts = []; f.forEach((c, i) => ecken(c).forEach(p => pts.push(P(U[i](p)))));
    const x = pts.map(p => p[0]), y = pts.map(p => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    return { m: Math.min(o.mass || 130, 340 / (x1 - x0), 320 / (y1 - y0)), x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; };
  const t = o.a.reduce((n, v, i) => n + (B.par[i] ? v : 0), 0) / Math.max(1, f.length - 1), F0 = rahmen(f.map(() => 0)), F1 = rahmen(f.map(() => 1));
  const F = { m: F0.m + (F1.m - F0.m) * t, x: F0.x + (F1.x - F0.x) * t, y: F0.y + (F1.y - F0.y) * t };
  const pr = q => { const v = P(q); return [200 + (v[0] - F.x) * F.m, 190 + (v[1] - F.y) * F.m, v[2]]; };
  const faces = f.map((c, i) => {
    const pts = ecken(c).map(p => pr(T[i](p))), mx = c.x + c.w / 2, my = c.y + c.h / 2, mitte = pr(T[i]([mx, my, 0])), innen = pr(T[i]([mx, my, 1]))[2] - mitte[2] > 0.01;
    return { i, c, pts, mitte, innen };
  }).filter(x => !(o.weg && o.weg.has(x.i))).sort((a, b) => a.mitte[2] - b.mitte[2]);
  let s = faces.map(x => {
    const steil = Math.abs(x.pts[1][1] - x.pts[0][1]) > Math.abs(x.pts[1][0] - x.pts[0][0]) * .2;
    let fill = x.innen ? TON.innen : TON.aussen[x.i % 2 ? 1 : steil ? 2 : 0];
    if (o.farbe && o.farbe(x.i)) fill = o.farbe(x.i);
    const tipp = !x.innen && o.tippbar && o.tippbar(x.i);
    let g = '<polygon points="' + punkteStr(x.pts) + '" fill="' + fill + '"' + (o.glas ? ' fill-opacity="0.4"' : '') + ' stroke="' + TON.rand + '" stroke-width="3" stroke-linejoin="round"' + (tipp ? tippAttr('f:' + x.i, 'Fläche antippen') : '') + '/>';
    if (!x.innen) (o.zeichen || []).filter(m => m.i === x.i).forEach(m => { g += '<polygon points="' + punkteStr(zeichenPunkte(x.c, m).map(p => pr(T[x.i](p)))) + '" fill="' + ZFARBE[m.typ] + '" pointer-events="none"/>'; });
    return g;
  }).join('');
  s += (o.streifen || []).map(st => {
    const c = f[st.i], [dx, dy] = st.d, [x, y] = kantenMitte(c, st.d), lx = Math.abs(dy) * c.w * .4, ly = Math.abs(dx) * c.h * .4;
    const p = pr(T[st.i]([x - lx, y - ly, 0])), q = pr(T[st.i]([x + lx, y + ly, 0])), l = 'x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke-linecap="round"';
    return st.aktiv ? '<g' + tippAttr('streifen', 'Klebestreifen abziehen') + '><line ' + l + ' stroke="#fff" stroke-width="44" opacity="0.01"/><line class="leuchtet" ' + l + ' stroke="#ffd23f" stroke-width="28"/><line ' + l + ' stroke="#2563eb" stroke-width="13"/></g>'
      : '<line ' + l + ' stroke="#f3e7c4" stroke-width="12" opacity="' + (p[2] + q[2] > 0 ? .95 : 0) + '" pointer-events="none"/>';
  }).join('');
  const aussen = (p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, l = Math.hypot(x - 200, y - 190) || 1; return [x + (x - 200) / l * 26, y + (y - 190) / l * 26]; };
  s += (o.kanten || []).map(k => { const p = pr(k.p), q = pr(k.q), l = 'x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke-linecap="round"';
    return '<g' + (k.tipp ? tippAttr(k.w, 'Kante') : '') + '><line ' + l + ' stroke="#fff" stroke-width="30" opacity="0.01"/>' + (k.farbe ? '<line ' + l + ' stroke="' + k.farbe + '" stroke-width="11"/>' : '')
      + (k.text ? '<text x="' + aussen(p, q)[0] + '" y="' + (aussen(p, q)[1] + 7) + '" text-anchor="middle" font-size="21" font-weight="800" fill="#3b2a12" stroke="#fff" stroke-width="6" paint-order="stroke">' + k.text + '</text>' : '') + '</g>'; }).join('');
  s += (o.punkte || []).map(k => { const p = pr(k.p); return '<g' + (k.tipp ? tippAttr(k.w, 'Ecke') : '') + '><circle cx="' + p[0] + '" cy="' + p[1] + '" r="21" fill="#fff" opacity="0.01"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="10" fill="' + (k.farbe || '#fff') + '" stroke="#3b2a12" stroke-width="3"/></g>'; }).join('');
  return '<svg class="kiste" viewBox="0 0 400 380" role="img" aria-label="Kiste">' + s + '</svg>';
}
/* Kanten und Ecken des geschlossenen Körpers, nur die sichtbaren */
function koerperKanten(netz, yaw, el) {
  const a = analyse(netz.f, netz.root), P = sicht(yaw, el), sieht = (k, s) => { const n = [0, 0, 0]; n[k] = s ? 1 : -1; return P(n)[2] > .05; };
  const kanten = [], punkte = [], V = (x, y, z) => [x ? a.hi[0] : a.lo[0], y ? a.hi[1] : a.lo[1], z ? a.hi[2] : a.lo[2]];
  for (let k = 0; k < 3; k++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) {
    const [i, j] = [0, 1, 2].filter(x => x !== k), s = [0, 0, 0]; s[i] = u; s[j] = v; const t = s.slice(); t[k] = 1;
    kanten.push({ id: kanten.length, achse: k, p: V(...s), q: V(...t), sichtbar: sieht(i, u) || sieht(j, v), laenge: rund(a.hi[k] - a.lo[k]) });
  }
  for (let n = 0; n < 8; n++) { const s = [n & 1, n >> 1 & 1, n >> 2 & 1]; punkte.push({ id: n, p: V(...s), sichtbar: s.some((v, k) => sieht(k, v)) }); }
  return { kanten, punkte };
}
/* Flaches Netz. o: {nur:Set, farbe(i), tippbar(i), text(i), leuchtet, slots:[{w,r,farbe}], zeichen, kanten:[{w,p,q,farbe,tipp}], raster, masse, gitter} */
function netzSVG(f, o) {
  o = o || {}; const alle = f.concat((o.slots || []).map(s => s.r));
  if (!alle.length) alle.push(fl(0, 0));
  const x0 = Math.min(...alle.map(c => c.x)), y0 = Math.min(...alle.map(c => c.y)), w = breite(alle), h = hoehe(alle), s = Math.min(o.max || 100, 580 / w, 380 / h);
  const X = x => (640 - w * s) / 2 + (x - x0) * s, Y = y => 34 + (392 - h * s) / 2 + (y - y0) * s;
  const R = (c, extra) => '<rect x="' + X(c.x) + '" y="' + Y(c.y) + '" width="' + c.w * s + '" height="' + c.h * s + '" ' + extra + '/>';
  let out = (o.slots || []).map(sl => '<g' + tippAttr(sl.w, 'Platz für ein Quadrat') + '>' + R(sl.r, 'fill="' + (sl.farbe || 'rgba(255,255,255,.35)') + '" stroke="#6b4a24" stroke-width="3" stroke-dasharray="9 7"') + '</g>').join('');
  out += f.map((c, i) => {
    if (o.nur && !o.nur.has(i)) return '';
    const tipp = o.tippbar && o.tippbar(i), farbe = (o.farbe && o.farbe(i)) || TON.pappe, t = o.text && o.text(i);
    let g = '<g' + (tipp ? tippAttr('f:' + i, 'Fläche antippen') : '') + '>' + R(c, 'fill="' + farbe + '" stroke="' + TON.rand + '" stroke-width="3"' + (o.leuchtet === i ? ' class="leuchtet"' : ''));
    if (o.raster) { for (let k = 1; k < c.w; k++) g += '<line x1="' + X(c.x + k) + '" y1="' + Y(c.y) + '" x2="' + X(c.x + k) + '" y2="' + Y(c.y + c.h) + '" stroke="#b78a52" stroke-width="1.5"/>';
      for (let k = 1; k < c.h; k++) g += '<line x1="' + X(c.x) + '" y1="' + Y(c.y + k) + '" x2="' + X(c.x + c.w) + '" y2="' + Y(c.y + k) + '" stroke="#b78a52" stroke-width="1.5"/>'; }
    const au = o.augen && o.augen(i);
    if (au) g += AUGENPOS[au].map(([u, v]) => '<circle class="auge" cx="' + X(c.x + u) + '" cy="' + Y(c.y + v) + '" r="' + s * .088 + '" fill="#2f2012" pointer-events="none"/>').join('');
    (o.zeichen || []).filter(m => m.i === i).forEach(m => { g += '<polygon points="' + zeichenPunkte(c, m).map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ') + '" fill="' + ZFARBE[m.typ] + '" pointer-events="none"/>'; });
    if (o.masse) { const fs = Math.min(28, s * .4); g += '<g font-size="' + fs + '" font-weight="800" fill="#3b2a12" text-anchor="middle" pointer-events="none"><text x="' + X(c.x + c.w / 2) + '" y="' + (Y(c.y) + fs + 2) + '">' + c.w + '</text><text x="' + (X(c.x) + fs * .7) + '" y="' + (Y(c.y + c.h / 2) + fs * .35) + '">' + c.h + '</text></g>'; }
    if (t) g += '<text x="' + X(c.x + c.w / 2) + '" y="' + (Y(c.y + c.h / 2) + 7) + '" text-anchor="middle" font-size="' + Math.max(12, Math.min(22, (c.w * s - (o.masse ? 24 : 4)) / Math.max(3, String(t).length * .62))) + '" font-weight="800" fill="#3b2a12" pointer-events="none">' + t + '</text>';
    return g + '</g>';
  }).join('');
  out += (o.kanten || []).map(k => { const l = 'x1="' + X(k.p[0]) + '" y1="' + Y(k.p[1]) + '" x2="' + X(k.q[0]) + '" y2="' + Y(k.q[1]) + '" stroke-linecap="round"';
    return '<g' + (k.tipp ? tippAttr(k.w, 'Kante') : '') + '><line ' + l + ' stroke="#fff" stroke-width="34" opacity="0.01"/>' + (k.farbe ? '<line ' + l + ' stroke="' + k.farbe + '" stroke-width="13"/>' : '') + '</g>'; }).join('');
  return '<svg viewBox="0 0 640 460" role="group" aria-label="Netz auf der Werkbank">' + out + '</svg>';
}
if (typeof module !== 'undefined') module.exports = { NETZE, SECHSLINGE, istNetz, analyse, quaderAus, zufallsNetz, anlegbar, fl, hatBlock, viererReihe, freiSchluessel };
