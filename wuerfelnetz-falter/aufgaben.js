/* Würfelnetz-Falter – alle Aufgaben. Jede Stufe ist eine Funktion (i, ue) → Aufgabe A mit
   A.view() → {q, sag, tipp, bank, fen, kn, ziel} und A.tap(w, el). i = Nummer der Aufgabe (0 … 4), ue = Übungsaufgabe.
   ziel ist immer der nächste richtige Tipp: Übung und Hilfe 2 markieren ihn, Hilfe 3 führt ihn aus. */
'use strict';
const zufall = l => l[Math.floor(Math.random() * l.length)];
const mische = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const bis = (n, fn) => { for (let t = 0; t < 600; t++) { const v = fn(t); if (v) return v; } return fn(0) || null; };
const PL = { boden: 'Boden', deckel: 'Deckel', vorn: 'vorn', hinten: 'hinten', links: 'links', rechts: 'rechts' };
const QUADER = [[3, 2, 1], [4, 2, 3], [3, 2, 2], [4, 3, 2], [5, 3, 2], [4, 2, 2], [3, 4, 2], [4, 1, 2]];
const wuerfelDims = () => WUERFEL;
/* Plaetze liegen wie im Netz: hinten oben, vorn unten, links und rechts neben dem Boden */
const kreuz = liste => '<div class="kreuz">' + liste.map(w => knopf(w, PL[w])).join('') + (liste.includes('boden') ? '' : '<span class="mitte">Boden</span>') + '</div>';
const quaderDims = () => zufall(QUADER);
const groesse = c => [c.w, c.h].sort((a, b) => a - b).join('×');
const yawStart = () => 30 + 90 * Math.floor(Math.random() * 4);
const YAW = { vorn: 25, rechts: 115, hinten: 205, links: -65 };
function blick(A, pl) { if (YAW[pl] !== undefined) { A.yaw = YAW[pl]; A.el = 34; } else A.el = pl === 'boden' ? -40 : 40; }
function sichtbarAuf(N, yaw, el) {   // Flächen der geschlossenen Kiste, die man gerade sieht
  const P = sicht(yaw, el), n = { vorn: [0, 1, 0], hinten: [0, -1, 0], rechts: [1, 0, 0], links: [-1, 0, 0], deckel: [0, 0, 1], boden: [0, 0, -1] };
  return N.f.map((c, i) => i).filter(i => n[N.pl[i]] && P(n[N.pl[i]])[2] > .05);
}
const knopf = (w, t, kl) => '<button class="kn' + (R.wrong === w ? ' falsch' : '') + (kl ? ' ' + kl : '') + '" data-w="' + w + '">' + t + '</button>';
const jaNein = () => knopf('ja', 'Ja', 'blau') + knopf('nein', 'Nein', 'blau');
const zahlen = l => l.map(z => knopf('z' + z, z)).join('');
const drehKn = () => '<button class="kn" data-w="dreh">⟲ Drehen</button><button class="kn" data-w="kipp">⇅ Umdrehen</button>';
function drehen(A, w) { if (w === 'dreh') { A.yaw += 90; zeichne(); return true; } if (w === 'kipp') { A.el = -A.el; zeichne(); return true; } return false; }
const zu = N => N.f.map(() => 1), flach = N => N.f.map(() => 0);
/* Alle Flächen zuklappen (Deckel zuletzt); A[feld] sind die Winkel */
function klappZu(A, N, feld, ende, dauer) {
  animiere(dauer || 1600, k => N.f.forEach((c, j) => { if (j !== N.root) A[feld][j] = j === N.deckel ? Math.max(0, k * 2 - 1) : Math.min(1, k * 2); }), ende);
}
function spaeter(ms, fn) { const r = R, A = R.A; R.busy = true; setTimeout(() => { if (R === r && R.A === A) { R.busy = false; fn(); zeichne(); } }, ruhig() ? 60 : ms); }
const rotDoppelt = (N) => { const d = new Set(doppelte(N.f, N.root)); return i => d.has(i) ? ROT : null; };

/* =====================================================================
   Gemeinsame Aufgabenarten (Würfel und Quader)
   ===================================================================== */
/* Klebestreifen abziehen: aus der Kiste wird das Netz */
function streifenListe(N) {
  const T = falten(N.f, N.B, zu(N)), m = {};
  N.f.forEach((c, k) => DIRS.forEach(d => {
    if (N.f.some((o, j) => { if (j === k) return false; const n = nachbar(c, o); return n && n[0] === d[0] && n[1] === d[1]; })) return;
    const [x, y] = kantenMitte(c, d), key = T[k]([x, y, 0]).map(v => Math.round(v * 2)).join(',');
    if (!m[key]) m[key] = { i: k, d, key, f: [k] }; else m[key].f.push(k);
  }));
  const tiefe = k => N.B.par[k] ? 1 + tiefe(N.B.par[k].p) : 0;
  return Object.values(m).sort((x, y) => Math.max(...y.f.map(tiefe)) - Math.max(...x.f.map(tiefe)));
}
function flachNach(N, streifen, k) {
  const ab = new Set(streifen.slice(0, k).map(s => s.key)), kinder = i => N.f.map((c, j) => j).filter(j => N.B.par[j] && N.B.par[j].p === i);
  const teil = i => [i].concat(...kinder(i).map(teil));
  return N.f.map((c, i) => i !== N.root && teil(i).every(j => streifen.every(s => !s.f.includes(j) || ab.has(s.key))));
}
function klebestreifen(dims) {
  const N = zufallsNetz(dims, { reihe: true }), sl = streifenListe(N);
  const A = { a: zu(N), k: 0, yaw: 30, el: 42, phase: 'kleben' };
  const drehZu = s => { const T = falten(N.f, N.B, A.a), c = N.f[s.i], r = N.f[N.root], [mx, my] = kantenMitte(c, s.d), h = T[s.i]([mx, my, 0]), x = h[0] - r.x - r.w / 2, y = h[1] - r.y - r.h / 2;
    if (Math.hypot(x, y) > .2) A.yaw = Math.atan2(x, y) * 180 / Math.PI + 25; };
  drehZu(sl[0]);
  A.view = () => {
    const fl_ = flachNach(N, sl, A.k), nur = new Set(N.f.map((c, i) => i).filter(i => i === N.root || fl_[i]));
    return {
      q: A.phase === 'fertig' ? 'Das flache Bild heißt Netz.' : A.phase === 'kleben' ? 'Klapp die Kiste auf.' : 'Wie viele Flächen hängen zusammen?',
      sag: A.phase === 'kleben' ? 'Tippe auf den blauen Streifen.' : 'Zähle auf der Werkbank.',
      tipp: A.phase === 'kleben' ? 'Such den blauen Streifen mit gelbem Rand.' : 'Tippe mit dem Finger auf jede Fläche.',
      fen: A.phase === 'zaehlen' ? '<div class="leer">Die Kiste ist offen.</div>' : kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 110, streifen: A.phase === 'kleben' && !R.busy ? sl.slice(A.k).map((x, n) => Object.assign({ aktiv: n === 0 }, x)) : [] }),
      bank: netzSVG(N.f, { nur, text: i => i === N.root ? 'Boden' : '' }),
      kn: A.phase === 'zaehlen' ? zahlen([4, 5, 6, 7]) : '',
      ziel: A.phase === 'kleben' ? 'streifen' : A.phase === 'zaehlen' ? 'z6' : null
    };
  };
  A.tap = w => {
    if (A.phase === 'zaehlen') { if (w !== 'z6') return falsch(w, 'Zähle noch einmal.'); return fertig('Richtig! 6 Flächen bilden ein Netz.'); }
    if (w !== 'streifen') return;
    const vor = flachNach(N, sl, A.k); A.k++; const jetzt = flachNach(N, sl, A.k), neu = N.f.map((c, i) => i).filter(i => jetzt[i] && !vor[i]); weiter();
    const danach = () => { if (A.k >= sl.length) A.phase = 'zaehlen'; else drehZu(sl[A.k]); };
    if (neu.length) animiere(650, k => neu.forEach(i => A.a[i] = 1 - k), danach); else { danach(); zeichne(); }
  };
  return A;
}
/* Fläche für Fläche zuklappen */
function zuklappen(dims, i) {
  const N = zufallsNetz(dims, { reihe: i < 2 });
  const A = { a: flach(N), oben: new Set([N.root]), yaw: 30, el: 38, phase: 'klappen' };
  const kann = j => !A.oben.has(j) && N.B.par[j] && A.oben.has(N.B.par[j].p) && (j !== N.deckel || A.oben.size === 5);
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Die Kiste ist zu!' : 'Klapp die Kiste zu.',
    sag: A.oben.size === 1 ? 'Tippe eine Fläche neben dem Boden an.' : 'Tippe die nächste Fläche an.', tipp: A.oben.size === 1 ? 'Welche Fläche hängt am Boden?' : 'Welche Fläche hängt am Boden oder an einer Wand?',
    fen: kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120 }),
    bank: netzSVG(N.f, { text: j => j === N.root ? 'Boden' : A.oben.has(j) ? '✓' : '', farbe: j => A.oben.has(j) ? '#e2bb83' : null, tippbar: j => A.phase === 'klappen' && !A.oben.has(j) }),
    ziel: A.phase === 'klappen' ? 'f:' + N.B.order.find(kann) : null
  });
  A.tap = w => {
    const j = +w.slice(2); if (w.slice(0, 2) !== 'f:' || A.oben.has(j)) return;
    if (!kann(j)) return falsch(null, j === N.deckel ? 'Der Deckel kommt ganz zum Schluss.' : 'Erst die Wand daneben.');
    A.oben.add(j); weiter();
    animiere(600, k => A.a[j] = k, () => { if (A.oben.size === 6) { A.plopp = true; fertig('Super, alles zugeklappt!', true); } });
  };
  return A;
}
/* Wohin kommt die blaue Fläche? */
function wohin(dims, i) {
  const N = zufallsNetz(dims, { reihe: i < 3 }), andere = N.f.map((c, k) => k).filter(k => k !== N.root && k !== N.deckel);
  const A = { a: flach(N), fragen: i < 2 ? [N.deckel].concat(mische(andere).slice(0, 1)) : mische(andere).slice(0, 2).concat([N.deckel]), k: 0, gefunden: new Set(), yaw: 30, el: 38, phase: 'wo' };
  A.view = () => {
    const frage = A.phase === 'wo' ? A.fragen[A.k] : -1, hf = j => j === frage ? BLAU : null;
    return {
      q: A.phase === 'fertig' ? 'Die Kiste ist zu!' : 'Wohin kommt die blaue Fläche?',
      sag: 'Klapp im Kopf. Der Boden bleibt liegen.', tipp: 'Auf welcher Seite vom Boden liegt sie im Netz?',
      fen: kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120, farbe: hf }),
      bank: netzSVG(N.f, { leuchtet: frage, farbe: hf, text: j => j === N.root ? 'Boden' : A.gefunden.has(j) ? PL[N.pl[j]] : '' }),
      kn: A.phase === 'wo' ? kreuz(['hinten', 'links', 'deckel', 'rechts', 'vorn']) : '',
      ziel: A.phase === 'wo' ? N.pl[frage] : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'wo') return;
    const j = A.fragen[A.k]; if (w !== N.pl[j]) return falsch(w, 'Noch nicht. Klapp es im Kopf hoch.', 'gegen');
    A.gefunden.add(j); weiter(); A.k++;
    if (A.k >= A.fragen.length) { A.k--; A.phase = 'schau'; A.yaw = 30; klappZu(A, N, 'a', () => { A.plopp = true; fertig('Richtig gefaltet im Kopf!', true); }); }
    else zeichne();
  };
  return A;
}
/* Plätze verteilen: Boden wählen, jeder Fläche einen Platz geben */
function falscherKoerper(N0) {   // eine Fläche versetzen, sodass kein Netz mehr entsteht
  return bis(0, () => {
    const lv = blaetter(N0.f), j = zufall(lv), rest = N0.f.filter((c, k) => k !== j), c = N0.f[j];
    const s = mische(anlegbar(rest, c.w, c.h).concat(c.w !== c.h ? anlegbar(rest, c.h, c.w) : [])).find(n => { const g = rest.concat([n]); return !istNetz(g) && !hatBlock(g) && g.every((o, r) => analyse(g, r).platz.every(p => PL[p])); });
    return s ? { f: verschieben(rest.concat([s])), j: 5 } : null;
  });
}
const blaetter = f => f.map((c, i) => i).filter(i => zusammen(f.filter((o, k) => k !== i)));
const besterBoden = f => bis(0, () => { const r = Math.floor(Math.random() * f.length), N = netzObj(f, r); return !N.B.par.some(v => v && v.p === N.deckel) || Math.random() < .05 ? N : null; });
function plaetze(dimsFn, i) {
  const gut = i === 0 || i === 2 || i === 4 ? Math.random() < .75 : Math.random() < .35;
  const N0 = zufallsNetz(dimsFn(), {}), f = gut ? N0.f : falscherKoerper(N0).f;
  const direkt = i >= 4;
  const A = { a: f.map(() => 0), root: direkt ? N0.root % 6 : null, k: 0, platz: {}, yaw: 30, el: 38, phase: direkt ? 'netz' : 'boden' };
  let N = netzObj(f, A.root || 0);
  const reihe = () => N.B.order.slice(1);
  const pruefen = () => { A.phase = 'netz'; };
  A.view = () => {
    const akt = A.phase === 'platz' ? reihe()[A.k] : -1, ist = istNetz(f);
    const rot = A.phase === 'fertig' && !ist ? rotDoppelt(N) : null;
    return {
      q: A.phase === 'fertig' ? (ist ? 'Ja, das ist ein Netz.' : 'Nein, das ist kein Netz.') : A.phase === 'boden' ? 'Welche Fläche ist der Boden?' : A.phase === 'platz' ? 'Wohin kommt die blaue Fläche?' : 'Ist das ein Netz?',
      sag: A.phase === 'boden' ? 'Tippe eine Fläche an.' : A.phase === 'platz' ? 'Klapp im Kopf.' : direkt ? 'Gibt es jeden Platz nur einmal?' : 'Schau auf die Namen.',
      tipp: A.phase === 'boden' ? 'Am besten eine Fläche in der Mitte.' : A.phase === 'platz' ? 'Schau, wo sie vom Boden aus liegt.' : 'Ist ein Platz doppelt?',
      fen: kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120, farbe: j => (rot && rot(j)) || (j === akt ? BLAU : null) }),
      bank: netzSVG(f, { farbe: j => (rot && rot(j)) || (j === akt ? BLAU : null), tippbar: () => A.phase === 'boden',
        text: j => A.phase === 'boden' ? '' : j === N.root ? 'Boden' : A.platz[j] ? PL[A.platz[j]] : '' }),
      kn: A.phase === 'platz' ? kreuz(['hinten', 'links', 'deckel', 'rechts', 'vorn', 'boden']) : A.phase === 'netz' ? jaNein() : '',
      ziel: A.phase === 'boden' ? (R.zeigen ? 'f:' + besterBoden(f).root : null) : A.phase === 'platz' ? N.pl[akt] : A.phase === 'netz' ? (ist ? 'ja' : 'nein') : null
    };
  };
  A.tap = w => {
    if (A.phase === 'boden') { if (w.slice(0, 2) !== 'f:') return; A.root = +w.slice(2); N = netzObj(f, A.root); A.phase = 'platz'; weiter(); return zeichne(); }
    if (A.phase === 'platz') {
      const j = reihe()[A.k]; if (w !== N.pl[j]) return falsch(w, 'Noch nicht. Klapp es im Kopf hoch.');
      A.platz[j] = w; A.k++; weiter(); if (A.k >= reihe().length) pruefen(); return zeichne();
    }
    if (A.phase === 'netz') {
      const ist = istNetz(f);
      if (w !== (ist ? 'ja' : 'nein')) return falsch(w, ist ? 'Schau noch einmal: Jeder Platz ist nur einmal da.' : 'Zwei Flächen wollen an denselben Platz.', 'ueberlappt');
      weiter(); A.phase = 'schau';
      klappZu(A, N, 'a', () => { A.plopp = ist; fertig(ist ? 'Richtig! Die Kiste geht zu.' : 'Richtig! Die rote Fläche ist doppelt.', true); });
    }
  };
  return A;
}
/* Prüfliste: Anzahl → Block / Paare → Wird es eine Kiste? */
function pruefliste(quader, i, fall) {
  const dims = quader ? bis(0, () => { const d = quaderDims(); return istWuerfel(d) ? null : d; }) : WUERFEL;
  const N0 = zufallsNetz(dims, {});
  let f = N0.f, art = fall;
  if (art === 'sechs') f = N0.f;
  if (art === 'anzahl') {
    if (Math.random() < .5) { const weg_ = zufall(blaetter(N0.f)); f = verschieben(N0.f.filter((c, k) => k !== weg_)); }
    else { const c = N0.f[0]; f = verschieben(N0.f.concat([zufall(anlegbar(N0.f, c.w, c.h).concat(anlegbar(N0.f, c.h, c.w)))])); }
  }
  if (art === 'block') f = zufall(SECHSLINGE.filter(s => hatBlock(s) && zusammen(s)));
  if (art === 'paare') f = bis(0, () => { const j = zufall(blaetter(N0.f)), c = N0.f[j], rest = N0.f.filter((o, k) => k !== j), d = zufall([-1, 1]), neu = quaderGroesse(c, d);
    if (!neu) return null; const s = zufall(anlegbar(rest, neu[0], neu[1]).concat(anlegbar(rest, neu[1], neu[0]))); return s && !paareOk(rest.concat([s])) ? verschieben(rest.concat([s])) : null; });
  if (art === 'ueberlappt') f = quader ? falscherKoerper(N0).f : zufall(SECHSLINGE.filter(s => !hatBlock(s) && !istNetz(s)));
  const N = netzObj(f, f === N0.f ? N0.root : Math.min(2, f.length - 1));
  const nurLetzte = i >= 4;
  const A = { a: f.map(() => 0), yaw: 30, el: 38, phase: nurLetzte ? 'kiste' : 'zahl' };
  const ist = f.length === 6 && istNetz(f);
  const schluss = (satz) => { fertig(satz, true); };
  A.view = () => {
    const rot = (A.phase === 'fertig') && !ist && f.length === 6 ? rotDoppelt(N) : null, ph = A.phase;
    return {
      q: ph === 'fertig' ? (ist ? 'Ja, das wird eine Kiste.' : 'Nein, das wird keine Kiste.') : ph === 'zahl' ? (quader ? 'Wie viele Rechtecke sind es?' : 'Wie viele Flächen sind es?') : ph === 'mitte' ? (quader ? 'Gibt es 3 gleiche Paare?' : 'Siehst du einen 2×2-Block?') : 'Wird es eine Kiste?',
      sag: ph === 'zahl' ? 'Zähle die Flächen.' : ph === 'mitte' ? (quader ? 'Immer zwei sind gleich groß.' : 'Vier Flächen wie ein Fenster.') : 'Klapp im Kopf.',
      tipp: ph === 'zahl' ? 'Tippe mit dem Finger auf jede Fläche.' : ph === 'mitte' ? (quader ? 'Zähle die Kästchen an den Seiten.' : 'Liegen 4 Flächen um einen Punkt?') : 'Kommen zwei Flächen an denselben Platz?',
      fen: kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120, farbe: rot }),
      bank: netzSVG(f, { raster: quader, farbe: rot }),
      kn: ph === 'zahl' ? zahlen([5, 6, 7, 8]) : ph === 'mitte' || ph === 'kiste' ? jaNein() : '',
      ziel: ph === 'zahl' ? 'z' + f.length : ph === 'mitte' ? ((quader ? paareOk(f) : hatBlock(f)) ? 'ja' : 'nein') : ph === 'kiste' ? (ist ? 'ja' : 'nein') : null
    };
  };
  A.tap = w => {
    if (A.phase === 'zahl') {
      if (w !== 'z' + f.length) return falsch(w, 'Zähle noch einmal.');
      weiter(); if (f.length !== 6) return schluss('Richtig gezählt. Es müssen 6 Flächen sein.');
      A.phase = 'mitte'; return zeichne();
    }
    if (A.phase === 'mitte') {
      const ja = quader ? paareOk(f) : hatBlock(f);
      if (w !== (ja ? 'ja' : 'nein')) return falsch(w, quader ? 'Vergleiche die Größen noch einmal.' : 'Schau noch einmal auf die Ecken.', quader ? 'masse' : 'nur6');
      weiter();
      if (!quader && ja) return schluss('Richtig! Mit 2×2-Block wird es keine Kiste.');
      if (quader && !ja) return schluss('Richtig! Ohne 3 Paare wird es keine Kiste.');
      A.phase = 'kiste'; return zeichne();
    }
    if (A.phase === 'kiste') {
      if (w !== (ist ? 'ja' : 'nein')) return falsch(w, ist ? 'Schau noch einmal. Keine Fläche ist doppelt.' : 'Sechs Flächen allein reichen nicht.', ist ? null : (f.length === 6 ? 'ueberlappt' : 'nur6'));
      weiter(); A.phase = 'schau';
      if (f.length !== 6) return fertig('Richtig! Es sind nicht 6 Flächen.');
      klappZu(A, N, 'a', () => { A.plopp = ist; schluss(ist ? 'Richtig! Die Maschine macht eine Kiste.' : 'Richtig! Die roten Flächen liegen übereinander.'); });
    }
  };
  return A;
}
const paareOk = f => { const m = {}; f.forEach(c => m[groesse(c)] = (m[groesse(c)] || 0) + 1); return f.length === 6 && Object.values(m).every(n => n % 2 === 0); };
const quaderGroesse = (c, d) => c.h + d >= 1 ? [c.w, c.h + d] : [c.w, c.h + 1];

/* Eine Fläche fehlt */
const nichtUeber = l => l.every((a, i) => l.every((b, j) => i >= j || !ueberlappt(a, b)));
function alleSlots(f, c) { const l = anlegbar(f, c.w, c.h); if (c.w !== c.h) anlegbar(f, c.h, c.w).forEach(n => { if (!l.some(o => o.x === n.x && o.y === n.y && o.w === n.w && o.h === n.h)) l.push(n); }); return l; }
function fehlt(dimsFn, i) {
  const anzahl = i < 2 ? 1 : i < 4 ? 2 : 3;
  const D = bis(0, () => {
    const N0 = zufallsNetz(dimsFn(), {}), j = zufall(blaetter(N0.f)), f5 = N0.f.filter((c, k) => k !== j), c = N0.f[j];
    const alle = alleSlots(f5, c), ok = alle.filter(s => istNetz(f5.concat([s]))), nicht = alle.filter(s => !istNetz(f5.concat([s])));
    if (ok.length < anzahl || nicht.length < 2) return null;
    const erst = zufall(ok), drei = mische([erst].concat(mische(nicht).slice(0, 2)));
    return nichtUeber(drei) ? { f5, c, alle, ok, drei, nicht } : null;
  });
  const { f5, alle, ok, drei } = D;
  const A = { gef: [], test: null, a: null, yaw: 30, el: 38, phase: 'wahl' };
  const slotsJetzt = () => A.gef.length === 0 ? drei : alle.filter(s => !A.gef.includes(s));
  const N = () => A.test || netzObj(f5.concat([ok[0]]), 0);
  A.view = () => {
    const rot = A.test && A.test.rot ? rotDoppelt(A.test) : null, sl = slotsJetzt();
    const zeigNetz = A.test || netzObj(f5.concat([A.gef.length ? A.gef[A.gef.length - 1] : ok[0]]), 0);
    const sichtb = { yaw: A.yaw, el: A.el }; if (!A.test && A.phase !== 'fertig' && (R.zeigen || R.h)) blick(sichtb, zeigNetz.pl[5]);
    return {
      q: A.phase === 'fertig' ? 'Jetzt ist es ein Netz.' : A.gef.length === 0 ? 'Eine Fläche fehlt. Wo gehört sie hin?' : A.gef.length === 1 ? 'Geht auch eine andere Stelle?' : 'Findest du noch eine Stelle?',
      sag: A.gef.length === 0 ? 'Tippe auf eine gestrichelte Stelle.' : 'Such eine neue Stelle.',
      tipp: 'Welche Seite der Kiste ist noch offen?',
      fen: kisteSVG({ netz: zeigNetz, a: A.a || (R.zeigen || R.h || A.phase === 'fertig' ? zu(zeigNetz) : flach(zeigNetz)), yaw: sichtb.yaw, el: sichtb.el, mass: 120, farbe: rot, weg: A.test || A.phase === 'fertig' ? null : new Set([5]) }),
      bank: netzSVG(f5, { slots: A.test || A.phase === 'fertig' ? [] : sl.map(s => ({ w: 's:' + alle.indexOf(s), r: s })), raster: alle[0].w * alle[0].h > 1 }),
      ziel: A.phase === 'wahl' && !A.test ? 's:' + alle.indexOf(sl.find(s => ok.includes(s) && !A.gef.includes(s))) : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'wahl' || w.slice(0, 2) !== 's:') return;
    const s = alle[+w.slice(2)], f = f5.concat([s]), gut = istNetz(f);
    A.test = netzObj(f, 0); A.a = f.map(() => 0); weiter();
    klappZu(A, A.test, 'a', () => {
      if (!gut) { A.test.rot = true; zeichne(); falsch(null, 'Da liegen Flächen übereinander.', 'ueberlappt'); return spaeter(2200, () => { A.test = null; A.a = null; }); }
      A.gef.push(s); A.plopp = true; zeichne();
      if (A.gef.length >= anzahl) return fertig(anzahl > 1 ? 'Super! Du hast ' + anzahl + ' Stellen gefunden.' : 'Richtig! Die Kiste geht zu.', true);
      spaeter(1500, () => { A.test = null; A.a = null; });
    });
  };
  return A;
}
/* Eine Fläche versetzen */
function versetzen(dimsFn, i) {
  const suchen = i >= 2, zwei = i >= 4;
  const D = bis(0, () => {
    const N0 = zufallsNetz(dimsFn(), {}), K = falscherKoerper(N0); if (!K) return null; const f = K.f;
    const loesungen = j => { const c = f[j], rest = f.filter((o, k) => k !== j); return alleSlots(rest, c).filter(s => !(s.x === c.x && s.y === c.y && s.w === c.w) && istNetz(rest.concat([s]))); };
    const stoer = blaetter(f).filter(j => loesungen(j).length >= (zwei ? 2 : 1)); if (!stoer.length) return null;
    return { f, stoer, loesungen, start: stoer.includes(5) ? 5 : stoer[0] };
  });
  const { f, stoer, loesungen } = D;
  const A = { j: suchen ? null : D.start, gef: [], test: null, a: null, yaw: 30, el: 38, phase: suchen ? 'suchen' : 'setzen' };
  A.view = () => {
    const rest = A.j === null ? f : f.filter((o, k) => k !== A.j), c = A.j === null ? null : f[A.j];
    const alle = c ? alleSlots(rest, c).filter(s => !(s.x === c.x && s.y === c.y && s.w === c.w)) : [];
    const rot = A.test && A.test.rot ? rotDoppelt(A.test) : null, N = A.test || netzObj(f, 0);
    const neu = c ? loesungen(A.j).find(s => !A.gef.some(g => g.x === s.x && g.y === s.y && g.w === s.w)) : null;
    const slots = A.phase === 'setzen' && !A.test ? alle.filter(s => !A.gef.some(g => g.x === s.x && g.y === s.y && g.w === s.w)).map((s, n) => ({ w: 's:' + s.x + ':' + s.y + ':' + s.w + ':' + s.h, r: s })) : [];
    return {
      q: A.phase === 'fertig' ? 'Jetzt ist es ein Netz.' : A.phase === 'suchen' ? 'Welche Fläche stört?' : A.gef.length ? 'Findest du eine zweite Lösung?' : 'Versetze die Fläche.',
      sag: A.phase === 'suchen' ? 'Diese Fläche muss an eine andere Stelle.' : A.gef.length ? 'Such eine neue Stelle.' : 'Tippe auf eine gestrichelte Stelle.',
      tipp: A.phase === 'suchen' ? 'Welche zwei Flächen wollen an denselben Platz?' : 'Welche Seite der Kiste ist noch offen?',
      fen: kisteSVG({ netz: N, a: A.a || N.f.map(() => 0), yaw: A.yaw, el: A.el, mass: 120, farbe: rot || (j => !A.test && A.phase !== 'fertig' && j === A.j ? BLAU : null) }),
      bank: netzSVG(A.phase === 'fertig' ? rest.concat([A.gef[A.gef.length - 1]]) : f, { tippbar: j => A.phase === 'suchen', farbe: j => A.phase === 'setzen' && j === A.j ? BLAU : null, slots, leuchtet: A.phase === 'setzen' ? A.j : -1 }),
      ziel: A.test ? null : A.phase === 'suchen' ? 'f:' + D.start : A.phase === 'setzen' && neu ? 's:' + neu.x + ':' + neu.y + ':' + neu.w + ':' + neu.h : null
    };
  };
  A.tap = w => {
    if (A.phase === 'suchen') { if (w.slice(0, 2) !== 'f:') return; const j = +w.slice(2); if (!stoer.includes(j)) return falsch(null, 'Diese Fläche passt schon.', 'ueberlappt'); A.j = j; A.phase = 'setzen'; weiter(); return zeichne(); }
    if (A.phase !== 'setzen' || w.slice(0, 2) !== 's:') return;
    const [x, y, wi, h] = w.slice(2).split(':').map(Number), s = fl(x, y, wi, h), rest = f.filter((o, k) => k !== A.j), g = rest.concat([s]), gut = istNetz(g);
    A.test = netzObj(g, 0); A.a = g.map(() => 0); weiter();
    klappZu(A, A.test, 'a', () => {
      if (!gut) { A.test.rot = true; zeichne(); falsch(null, 'So geht die Kiste nicht zu.', 'ueberlappt'); return spaeter(2200, () => { A.test = null; A.a = null; }); }
      A.gef.push(s); A.plopp = true; zeichne();
      if (A.gef.length >= (zwei ? 2 : 1)) return fertig(zwei ? 'Super! Zwei Lösungen gefunden.' : 'Richtig! Die Kiste geht zu.', true);
      spaeter(1500, () => { A.test = null; A.a = null; });
    });
  };
  return A;
}

/* ---------- Netz selbst bauen (Kundenauftrag, Fabrik) ---------- */
const ALBUM_KEY = () => SPIEL_ID + '_album:' + (kindJetzt().code || 'gast');
const album = () => { try { const v = JSON.parse(merke(ALBUM_KEY()) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const VORGABEN = [
  { t: 'Genau 4 Flächen in einer Reihe.', ok: f => laengsteReihe(f) === 4 },
  { t: 'Höchstens 3 Flächen in einer Reihe.', ok: f => laengsteReihe(f) <= 3 },
  { t: 'Genau 3 Flächen in einer Reihe.', ok: f => laengsteReihe(f) === 3 }
];
/* eine Netz-Lage, die die gebauten Quadrate enthält (für Hilfe und Übung) */
function naechstesQuadrat(f, passt) {
  const key = c => c.x + ',' + c.y, da = f.map(key);
  for (const n of NETZE) { if (passt && !passt(n)) continue;
    for (const a of n) { const dx = f[0].x - a.x, dy = f[0].y - a.y, g = n.map(c => fl(c.x + dx, c.y + dy)), k = new Set(g.map(key));
      if (da.every(x => k.has(x))) { const s = g.find(c => !da.includes(key(c)) && f.some(o => nachbar(o, c))); if (s) return s; } } }
  return null;
}
/* o: {dims, vorgabe, neu, vorrat: Liste von [a,b] (null = nur Quadrate), mal (jedes nur so oft wie nötig), frage, sag, gutGemacht} */
function bauen(o) {
  const dims = o.dims, wuerfel = istWuerfel(dims), V = o.vorgabe;
  const soll = {}; [[dims[0], dims[1]], [dims[0], dims[2]], [dims[1], dims[2]]].forEach(p => { const g = groesse(fl(0, 0, p[0], p[1])); soll[g] = (soll[g] || 0) + 2; });
  const ziel0 = wuerfel ? null : zufallsNetz(dims, {});
  const A = { f: wuerfel ? [fl(0, 0)] : [], wahl: null, a: null, test: null, yaw: 30, el: 38, phase: 'bauen', vorrat: o.vorrat || null };
  const slots = () => { if (A.test || A.phase !== 'bauen' || A.f.length >= 6) return [];
    if (wuerfel) return anlegbar(A.f, 1, 1);
    if (!A.wahl || !A.f.length) return [];
    const [a, b] = A.wahl; return alleSlots(A.f, fl(0, 0, a, b)); };
  const kennung = s => 's:' + [s.x, s.y, s.w, s.h].join(':');
  const passtDims = f => { const m = {}; f.forEach(c => m[groesse(c)] = (m[groesse(c)] || 0) + 1); return Object.keys(soll).every(g => m[g] === soll[g]); };
  const rest = () => { const m = Object.assign({}, soll); A.f.forEach(c => { const g = groesse(c); m[g] = (m[g] || 0) - 1; }); return m; };
  /* nächster richtiger Tipp */
  const tipp = () => {
    if (A.f.length === 6) { const g = A.f; if (istNetz(g) && passtDims(g) && (!V || V.ok(g)) && !(o.neu && album().includes(freiSchluessel(g)))) return 'falten'; }
    if (wuerfel) { const s = A.f.length < 6 ? naechstesQuadrat(A.f, n => (!V || V.ok(n)) && !(o.neu && album().includes(freiSchluessel(n)))) : null; if (s) return kennung(s);
      return 'f:' + zufall(blaetter(A.f).filter(j => j)); }
    if (!A.f.length) return 'v:' + groesse(ziel0.f[0]);
    /* Quader: passt das Gebaute in ein Netz? Sonst letzte Fläche wieder weg */
    for (const N0 of QUADERNETZE(dims)) for (const a of N0) { const c0 = A.f[0]; if (a.w !== c0.w || a.h !== c0.h) continue;
      const g = N0.map(c => fl(c.x + c0.x - a.x, c.y + c0.y - a.y, c.w, c.h)), da = A.f.map(c => [c.x, c.y, c.w, c.h].join());
      const gk = g.map(c => [c.x, c.y, c.w, c.h].join()); if (!da.every(x => gk.includes(x))) continue;
      const s = g.find(c => !da.includes([c.x, c.y, c.w, c.h].join()) && A.f.some(q => nachbar(q, c))); if (!s) continue;
      if (!A.wahl || groesse(fl(0, 0, A.wahl[0], A.wahl[1])) !== groesse(s)) return 'v:' + groesse(s);
      return kennung(s); }
    return 'f:' + zufall(blaetter(A.f));
  };
  A.view = () => {
    const rot = A.test && A.test.rot ? rotDoppelt(A.test) : null, sl = slots();
    const N = A.test || (A.f.length ? netzObj(A.f, 0) : null);
    const r = rest();
    let kn = '';
    if (A.phase === 'bauen' && !A.test) {
      if (A.vorrat) kn = A.vorrat.map(([a, b]) => { const g = groesse(fl(0, 0, a, b)), aus = o.mal && (r[g] || 0) <= 0, an = A.wahl && groesse(fl(0, 0, A.wahl[0], A.wahl[1])) === g;
        return '<button class="kn teil' + (an ? ' an' : '') + '" data-w="v:' + g + '"' + (aus ? ' disabled' : '') + ' aria-label="Rechteck ' + a + ' mal ' + b + '"><i style="width:' + a * 11 + 'px;height:' + b * 11 + 'px"></i>' + a + ' · ' + b + (o.mal ? ' <small>' + Math.max(0, r[g] || 0) + '×</small>' : '') + '</button>'; }).join('');
      kn += '<button class="kn blau' + (R.wrong === 'falten' ? ' falsch' : '') + '" data-w="falten"' + (A.f.length === 6 ? '' : ' disabled') + '>Falten</button>';
    }
    return {
      q: A.phase === 'fertig' ? 'Die Kiste ist zu!' : o.frage, sag: o.sag + (V ? ' ' + V.t : '') + (o.neu ? ' Bau ein neues Netz (Album: ' + album().length + ' von 11).' : ''),
      tipp: A.f.length === 6 ? 'Tippe auf Falten.' : wuerfel ? 'Vier Flächen in einer Reihe, links und rechts je eine.' : 'Gegenüber liegen gleiche Rechtecke.',
      fen: N ? kisteSVG({ netz: N, a: A.a || N.f.map(() => 0), yaw: A.yaw, el: A.el, mass: 110, farbe: rot }) : '<div class="leer">Hier entsteht deine Kiste.</div>',
      bank: netzSVG(A.f, { raster: !wuerfel, max: wuerfel ? 90 : 62, slots: sl.map(s => ({ w: kennung(s), r: s })), tippbar: j => A.phase === 'bauen' && !A.test && (wuerfel ? j > 0 : true), farbe: rot }),
      kn, ziel: A.phase === 'bauen' && !A.test ? (R.zeigen ? tipp() : null) : null, tippe: tipp
    };
  };
  A.tap = w => {
    if (A.phase !== 'bauen' || A.test) return;
    if (w.slice(0, 2) === 'v:') { const p = w.slice(2).split('×').map(Number), v = (A.vorrat || []).find(x => groesse(fl(0, 0, x[0], x[1])) === w.slice(2)) || p;
      A.wahl = v; if (!A.f.length) A.f = [fl(0, 0, v[0], v[1])]; R.note = ''; R.wrong = null; return zeichne(); }
    if (w.slice(0, 2) === 's:') { const [x, y, wi, h] = w.slice(2).split(':').map(Number); A.f.push(fl(x, y, wi, h)); if (o.mal && A.wahl && (rest()[groesse(fl(0, 0, A.wahl[0], A.wahl[1]))] || 0) <= 0) A.wahl = null; R.note = ''; R.wrong = null; if (R.h < 2) R.h = 0; return zeichne(); }
    if (w.slice(0, 2) === 'f:') { const j = +w.slice(2), g = A.f.filter((c, k) => k !== j); if ((wuerfel && !j) || !zusammen(g)) return falsch(null, 'Dann hängt das Netz nicht mehr zusammen.', null, true); A.f = g; R.note = ''; return zeichne(); }
    if (w === 'falten' && A.f.length === 6) {
      const g = A.f.slice(), netz = istNetz(g), masse = passtDims(g);
      if (netz && masse && V && !V.ok(g)) return falsch(w, 'Das ist ein Netz. Aber: ' + V.t);
      if (netz && masse && o.neu && album().includes(freiSchluessel(g))) return falsch(w, 'Das Netz hast du schon im Album. Bau ein anderes.');
      A.test = netzObj(g, 0); A.a = g.map(() => 0); weiter();
      klappZu(A, A.test, 'a', () => {
        if (!netz || !masse) { A.test.rot = true; zeichne(); falsch(null, !masse ? 'Die Maße passen nicht.' : 'So geht die Kiste nicht zu.', !masse ? 'masse' : 'ueberlappt'); return spaeter(2400, () => { A.test = null; A.a = null; }); }
        if (wuerfel && !R.fabrik) { const al = album(), k = freiSchluessel(g); if (!al.includes(k)) { al.push(k); merke(ALBUM_KEY(), JSON.stringify(al)); } }
        A.plopp = true; fertig(o.gutGemacht || 'Super, dein Netz passt!', true);
      }, 1900);
    }
  };
  return A;
}
/* alle Lagen der Quadernetze zu den Maßen (einmal berechnet) */
const QN = {};
function QUADERNETZE(dims) {
  const key = dims.join();
  if (!QN[key]) { const l = [], da = new Set(); NETZE.forEach(n => n.forEach((c, r) => { const f = quaderAus(n, r, dims); if (!f) return; const k = f.map(q => [q.x, q.y, q.w, q.h].join()).sort().join(';'); if (!da.has(k)) { da.add(k); l.push(f); } })); QN[key] = l; }
  return QN[key];
}

/* =====================================================================
   Bereich 1 und Quader: Teile sammeln
   ===================================================================== */
function sammeln(dims, i, nurWuerfel) {
  const N = zufallsNetz(dims, { reihe: true });
  const A = { weg: new Set(), yaw: yawStart(), el: 32, phase: 'sammeln' };
  const fuss = () => sichtbarAuf(N, A.yaw, A.el).filter(j => !A.weg.has(j));
  if (nurWuerfel && i >= 2) sichtbarAuf(N, A.yaw, A.el).forEach(j => A.weg.add(j));   // nur noch die versteckten Flaechen suchen
  const wenden = () => sichtbarAuf(N, A.yaw, -A.el).some(j => !A.weg.has(j)) ? 'kipp' : 'dreh';   // sonst haengt die Hilfe
  A.view = () => {
    const stapel = A.phase === 'gleich' || A.phase === 'fertig', blau = R.zeigen && A.phase === 'sammeln' ? fuss()[0] : null;
    let fen = kisteSVG({ netz: N, a: zu(N), yaw: A.yaw, el: A.el, weg: A.weg, tippbar: () => A.phase === 'sammeln' });
    if (A.weg.size === 6) fen = '<div class="leer">Alle Flächen sind abgebaut.</div>';
    const bank = '<svg viewBox="0 0 640 460" aria-label="Gesammelte Flächen">' + [...A.weg].map((j, k) => { const c = N.f[j], e = istWuerfel(dims) ? 150 : 42, w = c.w * e, h = c.h * e;
      const x = stapel ? 320 - w / 2 + k * 8 : 110 + (k % 3) * 210 - w / 2, y = stapel ? 200 - h / 2 + k * 8 : 120 + Math.floor(k / 3) * 180 - h / 2;
      return '<rect class="teil" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + TON.pappe + '" stroke="' + TON.rand + '" stroke-width="3"/>'; }).join('')
      + '<text x="320" y="440" text-anchor="middle" font-size="24" font-weight="800" fill="#3b2a12">Gesammelt: ' + A.weg.size + '</text></svg>';
    return {
      q: A.phase === 'fertig' ? (nurWuerfel ? 'Ein Würfel hat 6 gleich große Quadrate.' : 'Ein Quader hat 6 Rechtecke.') : A.phase === 'gleich' ? 'Sind alle Flächen gleich groß?' : A.phase === 'zahl' ? 'Wie viele Flächen sind es?' : nurWuerfel && i >= 2 ? 'Bau auch die anderen Flächen ab.' : 'Bau alle Flächen ab.',
      sag: A.phase === 'sammeln' ? (fuss().length ? 'Tippe eine Fläche an.' : wenden() === 'kipp' ? 'Tippe auf Umdrehen.' : 'Tippe auf Drehen.') : A.phase === 'zahl' ? 'Zähle die Flächen auf der Werkbank.' : 'Schau dir den Stapel an.',
      tipp: A.phase === 'sammeln' ? 'Hast du schon hinten und unten geschaut?' : A.phase === 'zahl' ? 'Zähle jede Fläche einmal.' : 'Schaut eine Fläche am Rand hervor?',
      bank, fen, kn: A.phase === 'sammeln' ? drehKn() : A.phase === 'zahl' ? zahlen([4, 5, 6, 8]) : A.phase === 'gleich' ? jaNein() : '',
      ziel: A.phase === 'sammeln' ? (blau === null ? null : blau === undefined ? wenden() : 'f:' + blau) : A.phase === 'zahl' ? 'z6' : A.phase === 'gleich' ? 'ja' : null,
      tippe: A.phase === 'sammeln' ? () => { const v = fuss()[0]; return v === undefined ? wenden() : 'f:' + v; } : null
    };
  };
  A.tap = (w, el) => {
    if (drehen(A, w)) return;
    if (A.phase === 'sammeln') {
      const j = +w.slice(2); if (w.slice(0, 2) !== 'f:' || A.weg.has(j)) return;
      const von = el && el.getBoundingClientRect(); A.weg.add(j); weiter(); zeichne(); if (von) fliegen(von);
      if (A.weg.size === 6) spaeter(800, () => { A.phase = 'zahl'; });
      return;
    }
    if (A.phase === 'zahl') { if (w !== 'z6') return falsch(w, 'Zähle noch einmal.'); weiter(); if (!nurWuerfel) return fertig('Richtig! Es sind 6 Rechtecke.'); A.phase = 'gleich'; return zeichne(); }
    if (A.phase === 'gleich') { if (w !== 'ja') return falsch(w, 'Keine Fläche schaut über.'); return fertig('Richtig! Alle 6 sind gleich groß.'); }
  };
  return A;
}
function fliegen(von) {
  const nach = app.querySelectorAll('.bank rect.teil'), z = nach[nach.length - 1]; if (!z || ruhig()) return;
  const b = z.getBoundingClientRect(), f = document.createElement('div'); f.className = 'flug'; f.style.cssText = 'left:' + von.left + 'px;top:' + von.top + 'px;width:' + von.width + 'px;height:' + von.height + 'px;background:' + TON.pappe; document.body.appendChild(f); z.style.opacity = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = b.left + 'px'; f.style.top = b.top + 'px'; f.style.width = b.width + 'px'; f.style.height = b.height + 'px'; })); setTimeout(() => { f.remove(); z.style.opacity = 1; }, 650);
}

/* =====================================================================
   Bereich Gegenüber und nebeneinander
   ===================================================================== */
const gegenDe = { boden: 'deckel', deckel: 'boden', vorn: 'hinten', hinten: 'vorn', links: 'rechts', rechts: 'links' };
const gegen = (N, i) => N.pl.indexOf(gegenDe[N.pl[i]]);
const nachbarn = (N, i) => N.f.map((c, k) => k).filter(k => k !== i && k !== gegen(N, i));
/* Paare färben: erst eine freie Fläche, dann ihr Gegenüber */
function paare(N, P) {
  return {
    farbe: j => { const n = P.paare.findIndex(p => p.includes(j)); return n >= 0 ? PAARFARBEN[n] : j === P.erste ? PAARFARBEN[P.paare.length] : null; },
    ziel: () => P.erste === null ? N.f.map((c, k) => k).find(k => !P.paare.some(p => p.includes(k))) : gegen(N, P.erste),
    tipp: j => { if (P.paare.some(p => p.includes(j))) return null;
      if (P.erste === null) { P.erste = j; weiter(); return true; }
      if (j === P.erste) return null;
      if (j !== gegen(N, P.erste)) return false;
      P.paare.push([P.erste, j]); P.erste = null; weiter(); return true; }
  };
}
function gegenWuerfel(i) {
  const N = zufallsNetz(WUERFEL, {}), art = i < 2 ? 1 : i < 4 ? 2 : 3;
  const marke = zufall(sichtbarAuf(N, 25, 34).concat());
  const A = { yaw: 25, el: 34, marke, gef: new Set(), paare: [], erste: null, phase: art === 2 ? 'nachbarn' : art === 3 ? 'farben' : 'gegen' };
  const P = paare(N, A);
  const sicht_ = j => sichtbarAuf(N, A.yaw, A.el).includes(j);
  A.view = () => {
    const farbe = j => art === 3 ? P.farbe(j) : j === A.marke ? BLAU : A.gef.has(j) ? (A.phase === 'fertig' && j === gegen(N, A.marke) ? BLAU : ORANGE) : null;
    let z = null;
    if (A.phase === 'nachbarn') z = nachbarn(N, A.marke).find(j => !A.gef.has(j)); else if (A.phase === 'gegen') z = gegen(N, A.marke); else if (A.phase === 'farben') z = P.ziel();
    const tippe = z === null || z === undefined ? null : sicht_(z) ? 'f:' + z : (N.pl[z] === 'boden' || N.pl[z] === 'deckel' ? 'kipp' : 'dreh');
    return {
      q: A.phase === 'fertig' ? 'Gegenüber heißt: auf der anderen Seite.' : art === 3 ? 'Färbe gegenüberliegende Flächen gleich.' : A.phase === 'nachbarn' ? 'Welche Flächen liegen neben der blauen?' : 'Welche Fläche liegt gegenüber der blauen?',
      sag: art === 3 ? 'Tippe eine Fläche an, dann ihr Gegenüber.' : A.phase === 'nachbarn' ? 'Tippe alle 4 an. Dreh die Kiste.' : 'Tippe die Fläche gegenüber an.',
      tipp: A.phase === 'nachbarn' ? 'Nachbarn haben eine Kante gemeinsam.' : 'Gegenüber berührt die blaue Fläche nicht.',
      fen: kisteSVG({ netz: N, a: zu(N), yaw: A.yaw, el: A.el, farbe, tippbar: () => A.phase !== 'fertig' }),
      bank: netzSVG(N.f, { farbe }),
      kn: A.phase === 'fertig' ? '' : drehKn(), ziel: tippe, tippe: () => tippe
    };
  };
  A.tap = w => {
    if (drehen(A, w)) return; if (w.slice(0, 2) !== 'f:') return; const j = +w.slice(2);
    if (A.phase === 'gegen') { if (j === A.marke) return; if (j !== gegen(N, A.marke)) return falsch(null, 'Die liegt neben der blauen Fläche.', 'gegen'); A.gef.add(j); return fertig('Richtig! Das ist das Gegenüber.'); }
    if (A.phase === 'nachbarn') { if (j === A.marke || A.gef.has(j)) return; if (j === gegen(N, A.marke)) return falsch(null, 'Die berührt die blaue Fläche nicht.', 'gegen'); A.gef.add(j); weiter(); if (A.gef.size === 4) A.phase = 'gegen'; return zeichne(); }
    const r = P.tipp(j); if (r === false) return falsch(null, 'Das ist ein Nachbar, nicht das Gegenüber.', 'gegen'); if (r) { if (A.paare.length === 3) return fertig('Super! 3 Paare liegen gegenüber.'); zeichne(); }
  };
  return A;
}
function gegenNetz(i) {
  const N = zufallsNetz(WUERFEL, { reihe: i < 4 });
  const A = { a: flach(N), paare: [], erste: null, yaw: 30, el: 38, phase: 'wahl', marke: null };
  const P = paare(N, A), alle = i >= 2;
  if (!alle) { const k = zufall(N.f.map((c, j) => j)); A.marke = k; A.erste = k; }
  A.view = () => ({
    q: A.phase === 'fertig' ? 'In einer Reihe liegt eine Fläche dazwischen.' : alle ? 'Färbe die 3 Paare im Netz.' : 'Welche Fläche liegt gegenüber?',
    sag: alle ? 'Tippe eine Fläche an, dann ihr Gegenüber.' : 'Klapp im Kopf.',
    tipp: 'Gegenüber berührt sich nie. Schau, was dazwischen liegt.',
    fen: kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120, farbe: P.farbe }),
    bank: netzSVG(N.f, { farbe: P.farbe, tippbar: () => A.phase === 'wahl' }),
    ziel: A.phase === 'wahl' ? 'f:' + P.ziel() : null
  });
  A.tap = w => {
    if (A.phase !== 'wahl' || w.slice(0, 2) !== 'f:') return;
    const r = P.tipp(+w.slice(2)); if (r === false) return falsch(null, 'Die beiden stoßen aneinander.', 'gegen'); if (!r) return;
    if (A.paare.length === (alle ? 3 : 1)) { A.phase = 'schau'; return klappZu(A, N, 'a', () => { A.plopp = true; fertig(alle ? 'Super! Alle 3 Paare stimmen.' : 'Richtig! Sie liegen gegenüber.', true); }); }
    zeichne();
  };
  return A;
}
/* Kanten, die sich treffen */
function randKanten(N) {
  const T = falten(N.f, N.B, zu(N)), l = [];
  N.f.forEach((c, k) => DIRS.forEach(d => {
    if (N.f.some(o => { const n = nachbar(c, o); return n && n[0] === d[0] && n[1] === d[1]; })) return;
    const [x, y] = kantenMitte(c, d), lx = Math.abs(d[1]) * c.w * .42, ly = Math.abs(d[0]) * c.h * .42;
    l.push({ i: k, p: [x - lx, y - ly], q: [x + lx, y + ly], key: T[k]([x, y, 0]).map(v => Math.round(v * 2)).join(',') });
  }));
  return l;
}
function kanten(i) {
  const N = zufallsNetz(WUERFEL, {}), E = randKanten(N), anzahl = i < 2 ? 1 : i < 4 ? 2 : 3;
  const partner = k => E.findIndex((e, j) => j !== k && e.key === E[k].key);
  const gewaehlt = mische(E.map((e, k) => k).filter(k => k < partner(k))).slice(0, anzahl);
  const A = { a: flach(N), k: 0, yaw: 30, el: 38, phase: 'wahl' };
  const FB = ['#1d4ed8', '#ea580c', '#15803d'];
  A.view = () => {
    const lst = E.map((e, j) => { const n = gewaehlt.findIndex((k, m) => m <= A.k && (k === j || (m < A.k && partner(k) === j)));
      return { w: 'e:' + j, p: e.p, q: e.q, tipp: A.phase === 'wahl', farbe: n >= 0 ? FB[n] : null }; });
    return {
      q: A.phase === 'fertig' ? 'Diese Kanten treffen sich.' : anzahl > 1 ? 'Färbe die Kanten, die sich treffen.' : 'Welche Kante trifft die blaue Kante?',
      sag: 'Tippe die Partner-Kante an.', tipp: 'Klapp im Kopf. Welche Kante kommt von der anderen Seite?',
      fen: kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120 }),
      bank: netzSVG(N.f, { kanten: lst }),
      ziel: A.phase === 'wahl' ? 'e:' + partner(gewaehlt[A.k]) : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'wahl' || w.slice(0, 2) !== 'e:') return; const j = +w.slice(2), k = gewaehlt[A.k];
    if (j === k) return;
    if (j !== partner(k)) return falsch(null, 'Diese zwei Kanten treffen sich nicht.', 'gegen');
    A.k++; weiter();
    if (A.k >= anzahl) { A.phase = 'schau'; return klappZu(A, N, 'a', () => { A.plopp = true; fertig('Richtig! Dort kommen sie zusammen.', true); }); }
    zeichne();
  };
  return A;
}
/* Bedruckte Kiste */
const RICHTUNG = [['0,-1', '⬆'], ['1,0', '➡'], ['0,1', '⬇'], ['-1,0', '⬅']];
function zeigtHoch(N, j, d) { const T = falten(N.f, N.B, zu(N)), c = N.f[j], x = c.x + c.w / 2, y = c.y + c.h / 2; return T[j]([x + d[0] * .3, y + d[1] * .3, 0])[2] - T[j]([x, y, 0])[2] > .1; }
function bedruckt(i, kurz) {
  const N = zufallsNetz(WUERFEL, {}), art = kurz ? 1 : i < 2 ? 1 : i < 4 ? 2 : 3;
  const seiten = mische(['vorn', 'rechts', 'links', 'hinten']), jPfeil = N.pl.indexOf(seiten[0]), jStern = N.pl.indexOf(seiten[1]);
  const yaw = YAW[seiten[0]] + (((YAW[seiten[1]] - YAW[seiten[0]] + 540) % 360) - 180) / 2;
  const nebeneinander = gegenDe[seiten[0]] !== seiten[1];
  const hochD = j => DIRS.find(d => zeigtHoch(N, j, d));
  const auftraege = [{ typ: 'logo', j: N.deckel, text: 'Das Logo kommt auf den Deckel.' }];
  if (art >= 2) auftraege.push({ typ: 'pfeil', j: jPfeil, dir: hochD(jPfeil), text: 'Der Pfeil kommt ' + seiten[0] + ' hin und zeigt nach oben.' });
  if (art >= 3) auftraege.push({ typ: 'stern', j: jStern, text: 'Der Stern kommt ' + seiten[1] + ' hin.' });
  const A = { a: flach(N), k: 0, dirJ: null, yaw: art >= 3 && nebeneinander ? yaw : art >= 2 ? YAW[seiten[0]] : 30, el: 36, phase: 'ort' };
  if (art === 3 && !nebeneinander) A.drehbar = true;
  const marken = bisK => auftraege.slice(0, bisK).map(a => ({ i: a.j, typ: a.typ, dir: a.dir }));
  A.view = () => {
    const a = auftraege[A.k] || auftraege[auftraege.length - 1], muster = art === 3;
    const drauf = marken(A.k).concat(A.phase === 'richtung' ? [{ i: a.j, typ: a.typ }] : []);
    return {
      q: A.phase === 'fertig' ? 'Fertig bedruckt!' : muster ? 'Bau die Kiste des Kunden nach.' : a.text,
      sag: A.phase === 'richtung' ? 'Wohin muss die Spitze zeigen?' : muster ? 'Tippe die Fläche für ' + ({ logo: 'das Logo (grüner Punkt)', pfeil: 'den Pfeil', stern: 'den Stern' })[a.typ] + ' an.' : 'Tippe die richtige Fläche an.',
      tipp: a.typ === 'logo' ? 'Welche Fläche liegt gegenüber vom Boden?' : A.phase === 'richtung' ? 'Oben ist weg vom Boden.' : 'Wo liegt die Fläche vom Boden aus?',
      fen: muster && A.phase !== 'fertig' && A.phase !== 'schau'
        ? '<div class="kunde">So will es der Kunde:</div>' + kisteSVG({ netz: N, a: zu(N), yaw: A.yaw, el: A.el, zeichen: marken(3) })
        : kisteSVG({ netz: N, a: A.a, yaw: A.yaw, el: A.el, mass: 120, zeichen: drauf }),
      bank: netzSVG(N.f, { tippbar: () => A.phase === 'ort', text: j => j === N.root ? 'Boden' : '', zeichen: drauf }),
      kn: A.phase === 'richtung' ? RICHTUNG.map(([w, p]) => knopf('r' + w, p)).join('') : muster && A.phase === 'ort' ? '<button class="kn" data-w="dreh">⟲ Drehen</button>' : '',
      ziel: A.phase === 'ort' ? 'f:' + a.j : A.phase === 'richtung' ? 'r' + a.dir.join() : null
    };
  };
  const weiterK = () => { A.k++; A.phase = 'ort'; weiter(); if (A.k >= auftraege.length) { A.k = auftraege.length; A.phase = 'schau'; return klappZu(A, N, 'a', () => { A.plopp = true; fertig('Super! So sieht die Kiste richtig aus.', true); }); } zeichne(); };
  A.tap = w => {
    if (drehen(A, w)) return; const a = auftraege[A.k];
    if (A.phase === 'ort') { if (w.slice(0, 2) !== 'f:') return; if (+w.slice(2) !== a.j) return falsch(null, 'Dort landet es woanders.', 'gegen'); if (a.dir) { A.phase = 'richtung'; weiter(); return zeichne(); } return weiterK(); }
    if (A.phase === 'richtung') { if (w.slice(1) !== a.dir.join()) return falsch(w, 'Dann zeigt der Pfeil nicht nach oben.', 'gegen'); return weiterK(); }
  };
  return A;
}

/* =====================================================================
   Quader verstehen
   ===================================================================== */
const MASSFARBE = ['#1d4ed8', '#ea580c', '#15803d'], MASSNAME = ['Länge', 'Breite', 'Höhe'];
const quaderVerschieden = () => zufall(QUADER.filter(d => new Set(d).size === 3));
function quaderTeile(i) {
  if (i < 2) return sammeln(quaderVerschieden(), i, false);
  const N = zufallsNetz(quaderVerschieden(), {});
  const A = { gef: new Set(), k: 0, yaw: 30, el: 34, phase: i === 2 ? 'ecken' : i === 3 ? 'kanten' : 'quiz' };
  const soll = [['Flächen', 6], ['Ecken', 8], ['Kanten', 12]];
  A.view = () => {
    const G = koerperKanten(N, A.yaw, A.el), ph = A.phase;
    const naechste = ph === 'ecken' ? G.punkte.find(p => !A.gef.has(p.id)) : ph === 'kanten' ? G.kanten.find(k => !A.gef.has(k.id)) : null;
    const was = ph === 'ecken' ? 'Ecken' : 'Kanten';
    return {
      q: ph === 'fertig' ? 'Ein Quader hat 6 Flächen, 8 Ecken und 12 Kanten.' : ph === 'quiz' ? 'Wie viele ' + soll[A.k][0] + ' hat der Quader?' : 'Tippe alle ' + was + ' an.',
      sag: ph === 'quiz' ? 'Die Kiste hilft dir beim Zählen.' : was + ' gefunden: ' + A.gef.size, tipp: ph === 'quiz' ? 'Denk auch an hinten und unten.' : 'Denk auch an die hinteren ' + was + '.',
      fen: kisteSVG({ netz: N, a: zu(N), yaw: A.yaw, el: A.el, glas: true,
        punkte: ph === 'ecken' || (i === 2 && ph === 'fertig') ? G.punkte.map(p => ({ w: 'p:' + p.id, p: p.p, tipp: ph === 'ecken', farbe: A.gef.has(p.id) ? '#1d4ed8' : null })) : [],
        kanten: ph === 'kanten' || (i === 3 && ph === 'fertig') ? G.kanten.map(k => ({ w: 'e:' + k.id, p: k.p, q: k.q, tipp: ph === 'kanten', farbe: A.gef.has(k.id) ? '#1d4ed8' : null })) : [] }),
      bank: netzSVG(N.f, {}),
      kn: ph === 'quiz' ? zahlen([6, 8, 10, 12]) : '',
      ziel: ph === 'quiz' ? 'z' + soll[A.k][1] : naechste ? (ph === 'ecken' ? 'p:' : 'e:') + naechste.id : null
    };
  };
  A.tap = w => {
    if (A.phase === 'quiz') { if (w !== 'z' + soll[A.k][1]) return falsch(w, 'Zähle noch einmal.'); A.k++; weiter(); if (A.k >= 3) { A.k = 2; return fertig('Richtig! Alles stimmt.'); } return zeichne(); }
    const ecke = A.phase === 'ecken'; if (w.slice(0, 2) !== (ecke ? 'p:' : 'e:')) return; const j = +w.slice(2); if (A.gef.has(j)) return;
    A.gef.add(j); weiter(); if (A.gef.size === (ecke ? 8 : 12)) return fertig(ecke ? 'Richtig! 8 Ecken.' : 'Richtig! 12 Kanten.'); zeichne();
  };
  return A;
}
function gleichePaare(i) {
  const d = i < 2 ? quaderVerschieden() : zufall(QUADER.filter(x => x.join() !== '4,1,2')), N = zufallsNetz(d, {});
  const ordnung = mische([0, 1, 2, 3, 4, 5]), mw = Math.max(...N.f.map(c => c.w)), mh = Math.max(...N.f.map(c => c.h));
  const lage = []; ordnung.forEach((j, k) => { const c = N.f[j]; lage[j] = fl((k % 3) * (mw + 1) + (mw - c.w) / 2, Math.floor(k / 3) * (mh + 1) + (mh - c.h) / 2, c.w, c.h); });
  const A = { paare: [], erste: null, phase: 'wahl', yaw: 30, el: 34 };
  const nr = j => A.paare.findIndex(p => p.includes(j));
  const farbe = j => nr(j) >= 0 ? PAARFARBEN[nr(j)] : j === A.erste ? PAARFARBEN[A.paare.length] : null;
  const passend = () => { if (A.erste === null) return N.f.map((c, k) => k).find(k => nr(k) < 0); return N.f.map((c, k) => k).find(k => k !== A.erste && nr(k) < 0 && groesse(N.f[k]) === groesse(N.f[A.erste])); };
  A.view = () => ({
    q: A.phase === 'fertig' ? 'Ein Quader hat 3 Paare gleicher Rechtecke.' : 'Welche Rechtecke sind gleich groß?',
    sag: 'Tippe zwei gleiche an.', tipp: 'Zähle die Kästchen an beiden Seiten.',
    fen: kisteSVG({ netz: N, a: zu(N), yaw: A.yaw, el: A.el, farbe }),
    bank: netzSVG(lage, { raster: true, farbe, tippbar: j => A.phase === 'wahl' && nr(j) < 0 }),
    kn: A.phase === 'wahl' ? drehKn() : '', ziel: A.phase === 'wahl' ? 'f:' + passend() : null
  });
  A.tap = w => {
    if (drehen(A, w)) return; if (w.slice(0, 2) !== 'f:' || A.phase !== 'wahl') return; const j = +w.slice(2); if (nr(j) >= 0 || j === A.erste) return;
    if (A.erste === null) { A.erste = j; weiter(); return zeichne(); }
    if (groesse(N.f[j]) !== groesse(N.f[A.erste])) return falsch(null, 'Die sind nicht gleich groß.', 'masse');
    A.paare.push([A.erste, j]); A.erste = null; weiter(); if (A.paare.length === 3) return fertig('Super! 3 Paare.'); zeichne();
  };
  return A;
}
/* je Maß eine gut sichtbare (möglichst tiefe) Kante */
function massKanten(N, yaw, el) {
  const G = koerperKanten(N, yaw, el), P = sicht(yaw, el), tief = k => P(k.p)[1] + P(k.q)[1];
  return [0, 1, 2].map(a => G.kanten.filter(k => k.achse === a && k.sichtbar).sort(a === 2 ? (x, y) => P(x.p)[0] - P(y.p)[0] : (x, y) => tief(y) - tief(x) || P(x.p)[0] - P(y.p)[0])[0]);
}
function laengeBreiteHoehe(i) {
  const N = zufallsNetz(quaderVerschieden(), {});
  const achsen = i < 2 ? [i] : i < 4 ? [i === 2 ? 2 : 0, i === 2 ? 0 : 1] : [0, 1, 2];
  const A = { k: 0, gef: new Set(), yaw: 30, el: 32, phase: 'wahl' };
  const M = massKanten(N, 30, 32);
  A.view = () => {
    const G = koerperKanten(N, A.yaw, A.el), ax = achsen[Math.min(A.k, achsen.length - 1)];
    const lst = G.kanten.map(k => { const n = achsen.indexOf(k.achse), start = M[k.achse].id === k.id, fertigA = n >= 0 && n < A.k;
      const an = A.phase === 'fertig' ? n >= 0 : fertigA || (k.achse === ax && (start || A.gef.has(k.id)));
      return { w: 'e:' + k.id, p: k.p, q: k.q, tipp: A.phase === 'wahl', farbe: an ? MASSFARBE[k.achse] : null, text: start && an ? MASSNAME[k.achse] : null }; });
    const n = G.kanten.find(k => k.achse === ax && k.id !== M[ax].id && !A.gef.has(k.id));
    return {
      q: A.phase === 'fertig' ? '4 Kanten sind immer gleich lang.' : 'Welche Kanten sind so lang wie die ' + MASSNAME[ax] + '?',
      sag: 'Tippe die 3 anderen Kanten an.', tipp: 'Gleich lange Kanten laufen in die gleiche Richtung.',
      fen: kisteSVG({ netz: N, a: zu(N), yaw: A.yaw, el: A.el, glas: true, kanten: lst }),
      bank: netzSVG(N.f, { raster: true }),
      ziel: A.phase === 'wahl' && n ? 'e:' + n.id : null
    };
  };
  A.tap = w => {
    if (A.phase !== 'wahl' || w.slice(0, 2) !== 'e:') return; const G = koerperKanten(N, A.yaw, A.el), ax = achsen[A.k], j = +w.slice(2), k = G.kanten[j];
    if (j === M[ax].id || A.gef.has(j)) return;
    if (k.achse !== ax) return falsch(null, 'Die läuft in eine andere Richtung.', 'masse');
    A.gef.add(j); weiter(); if (A.gef.size === 3) { A.k++; A.gef = new Set(); if (A.k >= achsen.length) return fertig('Richtig! Immer 4 Kanten sind gleich.'); } zeichne();
  };
  return A;
}

/* =====================================================================
   Wie viel Karton?  Rechnungen bleiben stehen, „=“ untereinander
   ===================================================================== */
const flaecheVon = c => c.w * c.h;
function rechnung(o) {   // o: {zeilen:[{t, term, erg, fl:[Flächen]}], janein:{satz, soll}|null, …}
  const A = { k: 0, ein: '', phase: o.zeilen.length ? 'rechne' : 'janein', netzBis: 0 };
  const E = o.einheit;
  A.view = () => {
    const z = A.phase === 'rechne' ? o.zeilen[A.k] : null;
    const tab = o.zeilen.map((r, n) => '<tr class="' + (n === A.k && z ? 'jetzt' : '') + '"><th>' + r.t + '</th><td class="term">' + (r.summe && r.term ? o.zeilen.slice(0, n).map((x, m) => m < A.k ? x.erg : '▢').reduce((t, x, m) => t + (m ? (m === 3 && n > 4 ? ' +<br>' : ' + ') : '') + x, '') : r.term || '') + '</td><td>=</td><td><span class="feld' + (n === A.k && z && R.wrong === 'ok' ? ' falsch' : '') + '">'
      + (n < A.k ? r.erg : n === A.k && z ? A.ein || '?' : '') + '</span> ' + E + '</td></tr>').join('');
    const soll = z ? String(z.erg) : '';
    const naechste = z ? (A.ein === soll ? 'ok' : soll.startsWith(A.ein) ? 'd:' + soll[A.ein.length] : 'del') : null;
    const tasten = z ? '<div class="tasten">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => '<button class="kn" data-w="d:' + d + '">' + d + '</button>').join('') + '<button class="kn" data-w="del" aria-label="Löschen">⌫</button><button class="kn blau" data-w="ok">✓</button></div>' : '';
    const g = o.grafik(A, z);
    return {
      q: A.phase === 'fertig' ? o.merksatz : A.phase === 'janein' ? o.janein.satz : o.frage,
      sag: A.phase === 'janein' ? 'Vergleiche die beiden Zahlen.' : R.zeigen && z ? (/[·+]/.test(z.hilfe || '') ? 'Rechne: ' + z.hilfe + ' = ' + z.erg + '.' : 'Es sind ' + z.erg + '. Tippe die Zahl ein.') : o.sag,
      tipp: z ? (z.hilfe ? z.t + ': ' + z.hilfe : o.tipp) : 'Reicht es, wenn du weniger Karton hast?',
      bank: g.bank, fen: (o.oben || '') + (g.zusatz || '') + (tab ? '<table class="rechnung">' + tab + '</table>' : '') + tasten,
      kn: A.phase === 'janein' ? jaNein() : (g.kn || ''),
      ziel: A.phase === 'janein' ? (o.janein.soll ? 'ja' : 'nein') : naechste,
      tippe: A.phase === 'janein' ? null : () => { A.ein = soll; return 'ok'; }
    };
  };
  A.tap = w => {
    if (o.taste && o.taste(A, w)) return;
    if (A.phase === 'janein') { if (w !== (o.janein.soll ? 'ja' : 'nein')) return falsch(w, 'Vergleiche noch einmal.'); return fertig(o.janein.soll ? 'Richtig! Der Karton reicht.' : 'Richtig! Der Karton reicht nicht.'); }
    if (A.phase !== 'rechne') return;
    if (w.slice(0, 2) === 'd:') { if (A.ein.length < 3) A.ein += w.slice(2); R.wrong = null; return zeichne(); }
    if (w === 'del') { A.ein = A.ein.slice(0, -1); R.wrong = null; return zeichne(); }
    if (w !== 'ok' || !A.ein) return;
    const z = o.zeilen[A.k], v = +A.ein;
    if (v !== z.erg) { A.ein = ''; const fehlt_ = z.teile && z.teile.some(t => v === z.erg - t); return falsch('ok', fehlt_ ? 'Fehlt eine Fläche?' : 'Rechne noch einmal.', fehlt_ ? 'vergessen' : 'rechnen'); }
    A.ein = ''; A.k++; weiter();
    if (A.k >= o.zeilen.length) { A.k = o.zeilen.length; if (o.janein) { A.phase = 'janein'; return zeichne(); } return fertig(o.lob || 'Richtig gerechnet!'); }
    zeichne();
  };
  return A;
}
const PAARNAMEN = [['boden', 'deckel', 'Boden und Deckel'], ['vorn', 'hinten', 'vorn und hinten'], ['links', 'rechts', 'links und rechts']];
const summeZeile = (werte, mitTerm) => ({ summe: true, t: 'Zusammen', term: mitTerm ? werte.join(' + ') : '', erg: werte.reduce((a, b) => a + b, 0), teile: werte, hilfe: werte.join(' + ') });
function kartonNetz() { const d = zufall(QUADER.filter(q => Math.min(...q) >= 2)), N = zufallsNetz(d, {}); return { d, N, seiten: ['boden', 'deckel', 'vorn', 'hinten', 'links', 'rechts'].map(p => N.pl.indexOf(p)) }; }
const paarZeilen = (N, i) => PAARNAMEN.map(([a, , t]) => { const c = N.f[N.pl.indexOf(a)], voll = '2 · ' + c.w + ' · ' + c.h; return { t, term: i < 2 ? voll : i < 4 ? '2 · ▢ · ▢' : '', hilfe: voll, erg: 2 * c.w * c.h, fl: [N.pl.indexOf(a), N.pl.indexOf(gegenDe[a])] }; });
const netzGrafik = (N, extra) => (A, z) => ({ bank: netzSVG(N.f, Object.assign({ text: j => N.pl[j] === 'boden' ? 'Boden' : PL[N.pl[j]], farbe: j => z && z.fl && z.fl.includes(j) ? BLAU : null }, extra)) });
function kaestchen(i) {
  const { N, seiten } = kartonNetz();
  let z;
  if (i < 2) { z = seiten.map(j => ({ t: PL[N.pl[j]], erg: flaecheVon(N.f[j]), fl: [j], hilfe: 'die blauen Kästchen zählen' })); z.push(summeZeile(z.map(r => r.erg), true)); }
  else if (i < 4) { z = PAARNAMEN.map(([a, b, t]) => { const j = N.pl.indexOf(a); return { t, erg: 2 * flaecheVon(N.f[j]), fl: [j, N.pl.indexOf(b)], hilfe: 'alle blauen Kästchen zählen' }; }); z.push(summeZeile(z.map(r => r.erg), true)); }
  else z = [{ t: 'alle zusammen', erg: N.f.reduce((s, c) => s + flaecheVon(c), 0), teile: N.f.map(flaecheVon), hilfe: 'alle Kästchen zählen' }];
  return rechnung({ zeilen: z, einheit: '', frage: 'Wie viele Kästchen Karton sind es?', sag: 'Zähle die blauen Kästchen.', tipp: 'Zähle Reihe für Reihe.', merksatz: 'Der Karton ist so groß wie das Netz.',
    grafik: netzGrafik(N, { raster: true, text: j => PL[N.pl[j]] }) });
}
function flaechenweise(i) {
  const { N, seiten } = kartonNetz();
  const z = seiten.map(j => { const c = N.f[j], t = c.w + ' · ' + c.h; return { t: PL[N.pl[j]], term: i < 2 ? t : '', hilfe: t, erg: c.w * c.h, fl: [j] }; });
  z.push(summeZeile(z.map(r => r.erg), i < 4));
  return rechnung({ zeilen: z, einheit: 'cm²', frage: 'Wie viel Karton braucht die Kiste?', sag: 'Rechne Länge mal Breite.', tipp: 'Die Zahlen am Rechteck sind die Seiten in cm.', merksatz: 'Alle 6 Flächen zusammen ergeben die Oberfläche.',
    grafik: netzGrafik(N, { masse: true, text: j => PL[N.pl[j]] }) });
}
function paarweise(i) {
  const { N } = kartonNetz(), z = paarZeilen(N, i); z.push(summeZeile(z.map(r => r.erg), i < 4));
  return rechnung({ zeilen: z, einheit: 'cm²', frage: 'Nutze die Paare: Wie viel Karton?', sag: 'Gegenüber ist es gleich groß.', tipp: 'Zwei gleiche Flächen: mal 2.', merksatz: 'Gleiche Paare: jede Fläche mal 2.',
    grafik: netzGrafik(N, { masse: true, text: j => PL[N.pl[j]] }) });
}
function kistenBild(N, d, yaw, el) {
  return kisteSVG({ netz: N, a: zu(N), yaw, el, kanten: massKanten(N, yaw, el).map(k => ({ p: k.p, q: k.q, text: k.laenge + ' cm' })) });
}
function ohneNetz(i) {
  const { d, N } = kartonNetz(), z = paarZeilen(N, i);
  const cm = [d[0] + ' · ' + d[1], d[0] + ' · ' + d[2], d[1] + ' · ' + d[2]];
  z.forEach((r, n) => { r.hilfe = '2 · ' + cm[n]; r.term = i < 2 ? r.hilfe : i < 4 ? '2 · ▢ · ▢' : ''; delete r.fl; });
  z.push(summeZeile(z.map(r => r.erg), i < 4));
  let netzAn = false;
  return rechnung({ zeilen: z, einheit: 'cm²', frage: 'Wie viel Karton – ohne Netz?', sag: 'Länge ' + d[0] + ', Breite ' + d[1] + ', Höhe ' + d[2] + ' cm.', tipp: 'Welche Fläche ist wie lang und wie breit?', merksatz: 'Oberfläche = 2 · L · B + 2 · L · H + 2 · B · H',
    grafik: () => ({ bank: netzAn ? netzSVG(N.f, { masse: true, text: j => PL[N.pl[j]] }) : kistenBild(N, d, 30, 32), kn: '<button class="kn" data-w="netz">' + (netzAn ? 'Kiste zeigen' : 'Netz zeigen') + '</button>' }),
    taste: (A, w) => { if (w !== 'netz') return false; netzAn = !netzAn; if (netzAn && !R.zeigen) R.hmax = Math.max(R.hmax, 1); zeichne(); return true; } });
}
function reicht(i) {
  const { d, N } = kartonNetz(), O = N.f.reduce((s, c) => s + flaecheVon(c), 0);
  const da = O + zufall([-12, -6, -2, 0, 4, 10]), ja = da >= O;
  const paare_ = paarZeilen(N, 4); paare_.forEach((r, n) => { r.hilfe = '2 · ' + [d[0] + ' · ' + d[1], d[0] + ' · ' + d[2], d[1] + ' · ' + d[2]][n]; delete r.fl; });
  const sum = summeZeile(paare_.map(r => r.erg), false);
  const z = i < 2 ? paare_.concat([Object.assign(sum, { term: '▢' })]) : [{ t: 'Du brauchst', erg: O, teile: paare_.map(r => r.erg), hilfe: paare_.map(r => r.erg).join(' + ') }];
  return rechnung({ zeilen: z, einheit: 'cm²', frage: 'Du hast ' + da + ' cm² Karton. Wie viel brauchst du?', sag: 'Rechne zuerst.', tipp: 'Rechne die drei Paare.', merksatz: 'Erst rechnen, dann vergleichen.',
    janein: { satz: 'Du hast ' + da + ' cm², du brauchst ' + O + ' cm². Reicht der Karton?', soll: ja },
    grafik: () => ({ bank: kistenBild(N, d, 30, 32) }) });
}
