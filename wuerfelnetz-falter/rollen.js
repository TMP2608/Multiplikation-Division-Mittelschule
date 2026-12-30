/* Würfelnetz-Falter – Pausenraum „Würfel rollen“ (3.1.0, 30.12.2026).
   Der Würfel wird Feld für Feld gekippt. Die verlangte Augenzahl muss im Ziel UNTEN liegen.
   Vier Pakete mit je drei Feldern, eines je geschaffter Halle. Keine Runden, keine Auswertung. */
'use strict';
/* Feld: . frei, # Kiste, S Start, Z Ziel · w = Zahl, die unten liegen muss */
const ROLL_FELDER = [
  { m: ['SZ.'], w: 3 }, { m: ['S.Z'], w: 1 }, { m: ['S.', '.Z'], w: 2 },
  { m: ['S.#', '..Z'], w: 1 }, { m: ['S..', '...', '..Z'], w: 6 }, { m: ['S..', '...', '#.Z'], w: 4 },
  { m: ['S...', '#...', '...Z'], w: 6 }, { m: ['S#..', '...#', '...Z'], w: 6 }, { m: ['S.##', '...Z', '....'], w: 2 },
  { m: ['S...', '....', '#.#.', '#..Z'], w: 3 }, { m: ['S...', '#...', '#..Z', '..#.'], w: 2 }, { m: ['S.#.', '.#..', '....', '#.#Z'], w: 3 }];
const ROLL_START = { t: 1, u: 6, n: 5, s: 2, o: 3, w: 4 };
const ROLL_R = { o: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] };
function rollKippen(a, r) {
  if (r === 'o') return { t: a.w, o: a.t, u: a.o, w: a.u, n: a.n, s: a.s };
  if (r === 'w') return { t: a.o, w: a.t, u: a.w, o: a.u, n: a.n, s: a.s };
  if (r === 's') return { t: a.n, s: a.t, u: a.s, n: a.u, o: a.o, w: a.w };
  return { t: a.s, n: a.t, u: a.n, s: a.u, o: a.o, w: a.w };
}
function rollLese(f) {
  const B = f.m[0].length, H = f.m.length; let S, Z;
  f.m.forEach((z, y) => [...z].forEach((c, x) => { if (c === 'S') S = [x, y]; if (c === 'Z') Z = [x, y]; }));
  return { B, H, S, Z, frei: (x, y) => x >= 0 && y >= 0 && x < B && y < H && f.m[y][x] !== '#' };
}
/* kürzester Weg bis: im Ziel liegt die verlangte Zahl unten */
function rollWeg(f) {
  const L = rollLese(f), q = [[L.S[0], L.S[1], ROLL_START, []]], gesehen = new Set();
  while (q.length) {
    const [x, y, a, p] = q.shift(), k = [x, y, a.t, a.s, a.o].join(); if (gesehen.has(k)) continue; gesehen.add(k);
    if (x === L.Z[0] && y === L.Z[1] && a.u === f.w) return p;
    for (const r in ROLL_R) { const X = x + ROLL_R[r][0], Y = y + ROLL_R[r][1]; if (L.frei(X, Y)) q.push([X, Y, rollKippen(a, r), p.concat(r)]); }
  }
  return null;
}
/* Flächen des Würfels: Normale und zwei Achsen (x rechts, y auf dem Feld nach unten, z hoch) */
const ROLL_FL = { t: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], u: [[0, 0, -1], [1, 0, 0], [0, -1, 0]], n: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], s: [[0, 1, 0], [1, 0, 0], [0, 0, -1]], o: [[1, 0, 0], [0, -1, 0], [0, 0, -1]], w: [[-1, 0, 0], [0, 1, 0], [0, 0, -1]] };
const ROLL_SX = .17, ROLL_SY = .3, ROLL_MAX = ROLL_FELDER.length;
let RO = null;
const rollPakete = () => testkind() ? 4 : [1, 2, 3, 4].filter(s => geschafft('h', s)).length;
/* offen: so viele Pakete wie geschaffte Hallen */
const rollFeldOffen = i => testkind() || geschafft('h', Math.floor(i / 3) + 1);
const rollOffen = () => rollPakete() > 0;
function rollSterne() { const o = {}; daten().roll.forEach(e => { const [i, s] = e.split(':').map(Number); o[i] = Math.max(o[i] || 0, s); }); return o; }

function rollSeite(nr) {
  kopf('rollen', false, true);
  const st = rollSterne(), offene = ROLL_FELDER.map((f, i) => i).filter(rollFeldOffen);
  if (nr === undefined) nr = offene.find(i => !st[i]); if (nr === undefined) nr = offene[0] || 0;
  app.innerHTML = '<div class="rollen"><div class="karte frage oben"><div><span class="q" id="rollq"></span></div><button class="laut" type="button" data-laut-roll="q" aria-label="Aufgabe vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div>'
    + '<div class="rollnr" id="rollnr"></div><div class="rollfeld karte"><canvas id="rollc" role="img" aria-label="Spielfeld mit Würfel"></canvas></div>'
    + '<div class="karte sag" role="status"><span id="rollsag"></span><button class="laut" type="button" data-laut-roll="sag" aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div>'
    + '<div class="rollknoepfe"><button type="button" class="kn" data-home>← Hallen</button><button type="button" class="kn" data-roll="zurueck">↶ Zurück</button><button type="button" class="kn" data-roll="neu">Nochmal</button><button type="button" class="kn" data-roll="hilfe" aria-pressed="false">Hilfe</button><button type="button" class="kn blau" data-roll="weiter">Weiter</button></div></div>';
  RO = { c: $('#rollc'), mon: rollMonster(), hilfe: false };
  RO.c.addEventListener('pointerdown', rollTippe);
  rollMass(); rollLaden(nr); rollMass();
}
function rollMonster() {
  const svg = monsterMitHelm(); if (!svg) return null;
  const m = new Image(); m.onload = () => rollZeichnen();
  m.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="260" height="290" ')); return m;
}
const rollDa = () => seite === 'rollen' && !!RO && RO.c.isConnected;
/* alles ohne Scrollen: Höhe ab Kopfzeile bis Bildschirmrand */
function rollMass() {
  if (!rollDa()) return; const e = $('.rollen');
  e.style.height = Math.max(340, innerHeight - e.getBoundingClientRect().top - window.scrollY - 10) + 'px'; if (RO.a) rollZeichnen();
}
addEventListener('resize', () => rollMass());
function rollLaden(i) {
  const L = rollLese(ROLL_FELDER[i]);
  Object.assign(RO, { i, x: L.S[0], y: L.S[1], a: Object.assign({}, ROLL_START), weg: [], anim: null, fertig: false });
  rollSag('Tippe auf ein Feld neben dem Würfel.'); rollStand(); rollZeichnen();
}
function rollSag(t) { $('#rollsag').textContent = t; }
function rollStand() {
  const st = rollSterne();
  $('#rollq').textContent = 'Die ' + ROLL_FELDER[RO.i].w + ' muss unten auf das grüne Feld!';
  $('#rollnr').innerHTML = ROLL_FELDER.map((f, i) => { const offen = rollFeldOffen(i);
    return '<button type="button" class="fach' + (i === RO.i ? ' an' : '') + (st[i] ? ' voll' : '') + '" data-rollnr="' + i + '"' + (offen ? '' : ' aria-disabled="true"') + ' aria-label="Feld ' + (i + 1) + (offen ? '' : ', gesperrt') + '">' + (offen ? (i + 1) + '<small>' + (st[i] ? '★'.repeat(st[i]) : '') + '</small>' : '🔒') + '</button>'; }).join('');
  app.querySelector('[data-roll="zurueck"]').disabled = !RO.weg.length || !!RO.anim;
  const n = RO.i + 1 < ROLL_MAX ? RO.i + 1 : 0;
  app.querySelector('[data-roll="weiter"]').style.display = RO.fertig && rollFeldOffen(n) ? '' : 'none';
}
function rollZeichnen() {
  if (!rollDa()) return;
  const c = RO.c, g = c.getContext('2d'), f = ROLL_FELDER[RO.i], L = rollLese(f), R_ = c.getBoundingClientRect(), d = devicePixelRatio || 1;
  if (!R_.width || R_.height < 40) return; c.width = R_.width * d; c.height = R_.height * d; g.setTransform(d, 0, 0, d, 0, 0);
  const s = Math.min((R_.width - 8) / (L.B + ROLL_SX + .1), (R_.height - 8) / (L.H + ROLL_SY + .15), 170);
  const geo = RO.geo = { s, x0: (R_.width - s * (L.B - ROLL_SX)) / 2, y0: (R_.height - s * (L.H - ROLL_SY)) / 2 };
  const kasten = (X, Y, rand, r) => { g.beginPath(); g.roundRect(geo.x0 + X * s + rand, geo.y0 + Y * s + rand, s - 2 * rand, s - 2 * rand, r); };
  const augen = (cx, cy, n, gr, farbe) => AUGENPOS[n].forEach(([u, v]) => { g.beginPath(); g.arc(cx + (u - .5) * gr, cy + (v - .5) * gr, gr * .085, 0, 7); g.fillStyle = farbe; g.fill(); });
  for (let Y = 0; Y < L.H; Y++) for (let X = 0; X < L.B; X++) {
    const kiste = f.m[Y][X] === '#';
    kasten(X, Y, 3, 10); g.fillStyle = kiste ? '#a8784a' : '#f3ead9'; g.fill();
    if (kiste) { g.strokeStyle = '#7a4f22'; g.lineWidth = 3; const a = geo.x0 + X * s + 11, b = geo.y0 + Y * s + 11, w = s - 22; g.beginPath(); g.moveTo(a, b); g.lineTo(a + w, b + w); g.moveTo(a + w, b); g.lineTo(a, b + w); g.stroke(); }
  }
  /* Ziel: dein Monster wartet, darunter das Würfelbild */
  const zx = geo.x0 + L.Z[0] * s, zy = geo.y0 + L.Z[1] * s;
  kasten(L.Z[0], L.Z[1], 3, 10); g.fillStyle = '#bbf7d0'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 4; g.stroke();
  const m = s * .5, mx = zx + s * .45 - m / 2 + s * .22, my = zy + s - m - s * .07;
  if (RO.mon && RO.mon.complete && RO.mon.naturalWidth) g.drawImage(RO.mon, zx + s * .02, zy + s * .05, s * .58, s * .65);
  g.fillStyle = '#fff'; g.strokeStyle = '#15803d'; g.lineWidth = 3; g.beginPath(); g.roundRect(mx, my, m, m, 8); g.fill(); g.stroke(); augen(mx + m / 2, my + m / 2, f.w, m, '#15803d');
  if (!RO.anim && !RO.fertig) for (const r in ROLL_R) {
    const X = RO.x + ROLL_R[r][0], Y = RO.y + ROLL_R[r][1]; if (!L.frei(X, Y)) continue;
    g.setLineDash([8, 6]); g.strokeStyle = '#2563eb'; g.lineWidth = 3; kasten(X, Y, 6, 8); g.stroke(); g.setLineDash([]);
    if (RO.hilfe) { const n = rollKippen(RO.a, r).u, k = s * .4, cx = geo.x0 + (X + .5) * s, cy = geo.y0 + (Y + .5) * s; g.fillStyle = '#ffd21f'; g.strokeStyle = '#b45309'; g.lineWidth = 3; g.beginPath(); g.roundRect(cx - k / 2, cy - k / 2, k, k, 6); g.fill(); g.stroke(); augen(cx, cy, n, k, '#451a03'); }
  }
  rollWuerfel(g, geo);
}
function rollWuerfel(g, geo) {
  const cx = RO.x + .5, cy = RO.y + .5, an = RO.anim, r = an && an.r, w = an ? an.p * Math.PI / 2 : 0, p0 = an ? [cx + ROLL_R[r][0] * .5, cy + ROLL_R[r][1] * .5] : null;
  const kipp = p => { if (!r) return p; const [X, Y, Z] = p, C = Math.cos(w), S = Math.sin(w), dx = ROLL_R[r][0], dy = ROLL_R[r][1];
    if (dx) { const k = X - p0[0]; return [p0[0] + k * C + dx * Z * S, Y, -dx * k * S + Z * C]; }
    const k = Y - p0[1]; return [X, p0[1] + k * C + dy * Z * S, -dy * k * S + Z * C]; };
  const pr = p => [geo.x0 + (p[0] - ROLL_SX * p[2]) * geo.s, geo.y0 + (p[1] - ROLL_SY * p[2]) * geo.s];
  const poly = (pts, fill, strich) => { g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = fill; g.fill(); if (strich) { g.strokeStyle = strich; g.lineWidth = 2.5; g.stroke(); } };
  for (const k in ROLL_FL) {
    const [n, u, v] = ROLL_FL[k], mitte = [cx + n[0] * .5, cy + n[1] * .5, .5 + n[2] * .5], P = (s, t) => mitte.map((m, j) => m + u[j] * s + v[j] * t);
    const a0 = kipp(mitte), N = kipp(mitte.map((m, j) => m + n[j])).map((q, j) => q - a0[j]);
    if (N[0] * ROLL_SX + N[1] * ROLL_SY + N[2] <= .001) continue;
    poly([P(-.47, -.47), P(.47, -.47), P(.47, .47), P(-.47, .47)].map(p => pr(kipp(p))), N[2] > .7 ? '#fbe8c4' : N[1] > .5 ? '#eecb92' : '#d5ab74', '#7a4f24');
    AUGENPOS[RO.a[k]].forEach(([p, q]) => poly(Array.from({ length: 18 }, (_, i) => { const h = i / 18 * 2 * Math.PI; return pr(kipp(P((p - .5) * .94 + .082 * Math.cos(h), (q - .5) * .94 + .082 * Math.sin(h)))); }), '#2f2012'));
  }
}
function rollZiehe(r, rueck) {
  const L = rollLese(ROLL_FELDER[RO.i]), X = RO.x + ROLL_R[r][0], Y = RO.y + ROLL_R[r][1]; if (RO.anim || !L.frei(X, Y)) return;
  const dauer = ruhig() ? 1 : 600 / TEMPO(), t0 = performance.now(), an = RO.anim = { r, p: 0 }; if (!rueck) RO.weg.push(r);
  rollSag(''); rollStand();
  const lauf = t => {
    if (!rollDa() || RO.anim !== an) return;
    an.p = Math.max(0, Math.min(1, (t - t0) / dauer)); rollZeichnen();
    if (an.p < 1) return requestAnimationFrame(lauf);
    RO.a = rollKippen(RO.a, r); RO.x = X; RO.y = Y; RO.anim = null;
    const f = ROLL_FELDER[RO.i];
    if (X === L.Z[0] && Y === L.Z[1]) {
      if (RO.a.u === f.w) rollGeschafft();
      else rollSag('Oben ist die ' + RO.a.t + ', also unten die ' + RO.a.u + '. Ich brauche unten die ' + f.w + '!');
    } else rollSag('Tippe auf ein Feld neben dem Würfel.');
    rollStand(); rollZeichnen();
  };
  requestAnimationFrame(lauf);
}
function rollGeschafft() {
  const min = rollWeg(ROLL_FELDER[RO.i]).length, n = RO.weg.length, sterne = n <= min ? 3 : n <= min + 2 ? 2 : 1;
  RO.fertig = true; rollSag('Geschafft! ' + '⭐'.repeat(sterne));
  if ((rollSterne()[RO.i] || 0) < sterne) { const d = daten(); d.roll.push(RO.i + ':' + sterne); datenSpeichern(d); }
}
function rollTippe(e) {
  if (!rollDa() || RO.fertig) return;
  const b = RO.c.getBoundingClientRect(), X = Math.floor((e.clientX - b.left - RO.geo.x0) / RO.geo.s), Y = Math.floor((e.clientY - b.top - RO.geo.y0) / RO.geo.s);
  for (const r in ROLL_R) if (X === RO.x + ROLL_R[r][0] && Y === RO.y + ROLL_R[r][1]) return rollZiehe(r);
}
addEventListener('keydown', e => { const r = { ArrowRight: 'o', ArrowLeft: 'w', ArrowUp: 'n', ArrowDown: 's' }[e.key]; if (r && rollDa() && !RO.fertig) { e.preventDefault(); rollZiehe(r); } });
function rollKlick(e) {
  let el;
  if ((el = e.target.closest('[data-laut-roll]'))) { if (window.ZVorlesen) ZVorlesen.sprechen($(el.dataset.lautRoll === 'q' ? '#rollq' : '#rollsag').textContent.replace(/⭐/g, '')); return true; }
  if ((el = e.target.closest('[data-rollnr]'))) { if (el.getAttribute('aria-disabled') === 'true') rollSag('Schaff zuerst eine Halle.'); else rollLaden(+el.dataset.rollnr); return true; }
  if (!(el = e.target.closest('[data-roll]')) || !rollDa()) return false;
  const w = el.dataset.roll;
  if (w === 'neu') rollLaden(RO.i);
  else if (w === 'weiter') rollLaden(RO.i + 1 < ROLL_MAX ? RO.i + 1 : 0);
  else if (w === 'hilfe') { RO.hilfe = !RO.hilfe; el.setAttribute('aria-pressed', RO.hilfe); if (!RO.anim) rollZeichnen(); }
  else if (w === 'zurueck' && !RO.anim && RO.weg.length) { const r = RO.weg.pop(); RO.fertig = false; rollZiehe({ o: 'w', w: 'o', n: 's', s: 'n' }[r], true); }
  return true;
}
