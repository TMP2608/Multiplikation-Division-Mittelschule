// Bruch-Pizzeria – die eigene Pizzeria in der Ansicht von vorn (28.12.2026, abgenommener Entwurf „Deine Pizzeria von vorn“).
// Gemalte Räume (Gastraum, Garten, Terrasse) in bilder/vorn/, Gegenstände als Bilder, frei verschiebbar.
// Szene 1800 × 1000, Wand bis y 538, Boden darunter. Maßstab 1,9 Pixel je cm an der Rückwand, nach vorn bis 1,18-mal größer.
// Einrichten wie in Aufbauspielen: Laden → Gegenstand erscheint im Raum → verschieben (grün = passt) → ✓ kaufen.
// Verbesserungen (Ofen, Theke, Schild, Lieferfahrzeug) haben je 3 Stufen und einen festen Platz.
// pizzeria.js gibt den Stand (PR.vorn) und die Kasse über ein Host-Objekt herein: window.PZVorn.zeige(el, host).
(function () {
  'use strict';
  const B = 'bilder/vorn/';
  const MASSE = {"beet":[190,172],"brunnen":[263,296],"laterne":[135,416],"ufo":[280,210],"olive":[398,412],"schirm":[381,380],"rutsche":[491,330],"gartenbank":[277,149],"fahrzeug-1":[273,220],"fahrzeug-2":[331,264],"fahrzeug-3":[520,316],"ofen-1":[351,306],"ofen-2":[387,361],"ofen-3":[443,413],"ofen-gold":[445,415],"garderobe":[194,395],"tomate":[157,264],"statue":[235,375],"standuhr":[200,418],"pflanze":[293,364],"kaktus":[116,182],"lampe":[151,416],"blumen":[337,209],"schild-1":[520,213],"schild-2":[520,226],"schild-3":[520,179],"tisch":[520,299],"tisch-gross":[520,254],"sofa":[520,304],"teppich":[520,226],"theke-1":[520,191],"theke-2":[520,253],"theke-3":[520,333],"aquarium":[286,299],"jukebox":[270,346],"kuehl":[241,415],"kicker":[277,207],"licht":[520,226],"schieber":[162,433],"blumenkasten":[252,172],"spiegel":[216,219],"bild":[421,357],"uhr":[281,288],"tafel":[490,326],"regal":[520,264]};
  const asp = b => MASSE[b][0] / MASSE[b][1];
  /* pass: gibt es nur im Pizzeria-Pass (nicht im Laden zu kaufen) */
  const KATALOG = [
    { id: 'bild', n: 'Pizza-Bild', p: 40, art: 'wand', w: 80 },
    { id: 'uhr', n: 'Wanduhr', p: 60, art: 'wand', w: 45 },
    { id: 'tafel', n: 'Tafel', p: 90, art: 'wand', w: 100 },
    { id: 'regal', n: 'Regal', p: 80, art: 'wand', w: 110 },
    { id: 'licht', n: 'Lichterkette', p: 120, art: 'wand', w: 160 },
    { id: 'blumenkasten', n: 'Blumenkasten', p: 70, art: 'wand', w: 75 },
    { id: 'spiegel', n: 'Spiegel', p: 90, art: 'wand', w: 65 },
    { id: 'schieber', n: 'Goldener Pizzaschieber', pass: true, art: 'wand', h: 120 },
    { id: 'tisch', n: 'Tisch für 2', p: 150, art: 'boden', h: 90, max: 6, tisch: 2 },
    { id: 'tisch-gross', n: 'Tisch für 4', p: 260, art: 'boden', h: 90, max: 3, tisch: 4 },
    { id: 'sofa', n: 'Sofa', p: 200, art: 'boden', h: 85, max: 2 },
    { id: 'teppich', n: 'Teppich', p: 120, art: 'boden', w: 170, flach: true, max: 2 },
    { id: 'pflanze', n: 'Große Pflanze', p: 80, art: 'boden', h: 140, max: 3 },
    { id: 'kaktus', n: 'Kaktus', p: 50, art: 'boden', h: 70, max: 3 },
    { id: 'lampe', n: 'Stehlampe', p: 100, art: 'boden', h: 160, max: 2 },
    { id: 'blumen', n: 'Blumenkübel', p: 90, art: 'boden', h: 75, max: 3 },
    { id: 'aquarium', hinten: true, n: 'Aquarium', p: 400, art: 'boden', h: 130 },
    { id: 'jukebox', hinten: true, n: 'Jukebox', p: 600, art: 'boden', h: 150 },
    { id: 'kuehl', hinten: true, n: 'Kühlschrank', p: 350, art: 'boden', h: 180 },
    { id: 'kicker', n: 'Tischkicker', p: 500, art: 'boden', h: 90 },
    { id: 'garderobe', hinten: true, n: 'Garderobe', p: 120, art: 'boden', h: 180 },
    { id: 'tomate', n: 'Tomatenpflanze', pass: true, art: 'boden', h: 115, max: 2 },
    { id: 'statue', n: 'Pizza-Statue', pass: true, art: 'boden', h: 170 },
    { id: 'standuhr', hinten: true, n: 'Pizza-Standuhr', pass: true, art: 'boden', h: 195 },
    { id: 'olive', n: 'Olivenbaum', pass: true, art: 'draussen', h: 250, max: 3 },
    { id: 'schirm', n: 'Sonnenschirm', p: 150, art: 'draussen', h: 230, max: 4, tisch: 2 },
    { id: 'rutsche', n: 'Rutsche', p: 300, art: 'draussen', h: 190 },
    { id: 'gartenbank', n: 'Gartenbank', p: 120, art: 'draussen', h: 85, max: 3, tisch: 2 },
    { id: 'beet', n: 'Kräuterbeet', p: 90, art: 'draussen', h: 70, max: 4 },
    { id: 'brunnen', n: 'Brunnen', p: 400, art: 'draussen', h: 130 },
    { id: 'laterne', n: 'Laterne', p: 110, art: 'draussen', h: 190, max: 4 },
    { id: 'ufo', n: 'Ufo', p: 900, art: 'draussen', w: 130 }
  ];
  const K = Object.fromEntries(KATALOG.map(d => [d.id, Object.assign(d, { b: d.id })]));
  const TABS = [['wand', '🖼️', 'Wand'], ['boden', '🪑', 'Boden'], ['draussen', '🌳', 'Draußen'], ['lager', '📦', 'Meine Sachen']];
  const WAENDE = [['pfirsich', '#f9b87c', 0, 'h'], ['kalk', '#eee8da', 60, 'h'], ['vanille', '#f3e6c4', 60, 'h'], ['sand', '#e2d0ae', 60, 'h'], ['hellgrau', '#d9d9d4', 60, 'h'], ['mintgrau', '#c6d6cc', 60, 'h'], ['salbei', '#b5c2a2', 60, 'h'], ['altrosa', '#dcb3ac', 60, 'h'], ['pastellblau', '#c4d6e6', 60, 'h'],
    ['ocker', '#dba95e', 120, 'k'], ['ziegel', '#b5553c', 120, 'k'], ['weinrot', '#7d2f3a', 120, 'k'], ['oliv', '#8d8f55', 120, 'k'], ['petrol', '#3f7378', 120, 'k'], ['taube', '#a8b8c6', 120, 'k']];
  const BOEDEN = [['terrakotta', '#d6704a', 0, 'h'], ['kalkstein', '#e0dacd', 80, 'h'], ['elfenbein', '#ece4cf', 80, 'h'], ['sandstein', '#cbb189', 80, 'h'], ['sandgelb', '#d9bb72', 80, 'h'], ['taubengrau', '#a3a39f', 80, 'h'],
    ['cotto', '#9c4e32', 150, 'k'], ['rotbraun', '#7e3f2c', 150, 'k'], ['bodenocker', '#c08a3e', 150, 'k'], ['graugruen', '#7d8c78', 150, 'k'], ['schiefer', '#6e7278', 150, 'k'], ['anthrazit', '#45484c', 150, 'k']];
  const ORTE = [{ id: 'garten', n: 'Garten', preis: 2000 }, { id: 'gastraum', n: 'Gastraum', preis: 0 }, { id: 'terrasse', n: 'Terrasse', preis: 3000 }];
  /* Stücke mit Verbesserungen: fester Platz, Stufen mit Bild, Größe (h = Höhe oder w = Breite in cm) und Preis */
  const BONUS = '+5 % Pizza-Coins';
  const FEST = {
    ofen: { n: 'Ofen', ort: 'gastraum', x: 1560, y: 575, stufen: [{ b: 'ofen-1', h: 165, p: 0 }, { b: 'ofen-2', h: 190, p: 2000 }, { b: 'ofen-3', h: 215, p: 5000 }], extra: '+1 Schicht pro Tag' },
    theke: { n: 'Theke', ort: 'gastraum', x: 1480, y: 860, stufen: [{ b: 'theke-1', w: 200, p: 0 }, { b: 'theke-2', w: 200, p: 800 }, { b: 'theke-3', w: 200, p: 2000 }], extra: BONUS },
    schild: { n: 'Schild', ort: 'gastraum', x: 900, y: 150, stufen: [{ b: 'schild-1', h: 70, p: 0 }, { b: 'schild-2', h: 70, p: 500 }, { b: 'schild-3', h: 65, p: 1500 }], wand: true, extra: BONUS },
    fahrzeug: { n: 'Lieferfahrzeug', ort: 'garten', x: 1460, y: 975, stufen: [{ b: 'fahrzeug-1', h: 100, p: 0 }, { b: 'fahrzeug-2', h: 120, p: 600 }, { b: 'fahrzeug-3', h: 170, p: 1800 }], extra: BONUS }
  };
  const BEREICH = { wand: { x0: 40, x1: 1760, y0: 170, y1: 490 }, boden: { x0: 40, x1: 1760, y0: 585, y1: 990 }, draussen: { x0: 40, x1: 1760, y0: 585, y1: 990 } };
  const HINDERNIS = { gastraum: { wand: [[520, 150, 1275, 475]] } };
  const MON = { x: 1500, y: 745 };
  const FUSS = {"aquarium":[0.05,0.95],"beet":[0.1,0.92],"blumen":[0.14,0.82],"brunnen":[0.29,0.71],"garderobe":[0.06,0.84],"gartenbank":[0.03,0.97],"jukebox":[0.05,0.96],"kaktus":[0.1,0.9],"kicker":[0.04,0.95],"kuehl":[0.08,0.92],"lampe":[0.19,0.81],"laterne":[0.19,0.81],"olive":[0.32,0.66],"pflanze":[0.31,0.65],"rutsche":[0,0.98],"schirm":[0.1,0.93],"sofa":[0.04,0.96],"standuhr":[0.09,0.92],"statue":[0.15,0.84],"teppich":[0.12,0.88],"tisch-gross":[0.02,0.97],"tisch":[0.03,0.98],"tomate":[0.22,0.78],"ufo":[0.2,0.81]};

  /* ---------- Stand ---------- */
  function leer() {
    return { dinge: [{ k: 1, id: 'tisch', ort: 'gastraum', x: 520, y: 800 }], nr: 10, besitz: { tisch: 1 }, stufe: { ofen: 1, theke: 1, schild: 1, fahrzeug: 1 }, wand: 'pfirsich', boden: 'terrakotta', farben: { pfirsich: 1, terrakotta: 1 }, goldAn: false };
  }
  function ausfuellen(v) {
    const n = Object.assign(leer(), v || {});
    n.dinge = Array.isArray(n.dinge) ? n.dinge.filter(d => d && K[d.id] && ORTE.some(o => o.id === d.ort)) : [];
    ['besitz', 'stufe', 'farben'].forEach(k => { n[k] = n[k] && typeof n[k] === 'object' ? n[k] : {}; });
    Object.keys(FEST).forEach(id => { n.stufe[id] = Math.max(1, Math.min(FEST[id].stufen.length, +n.stufe[id] || 1)); });
    if (!WAENDE.some(x => x[0] === n.wand)) n.wand = 'pfirsich';
    if (!BOEDEN.some(x => x[0] === n.boden)) n.boden = 'terrakotta';
    n.farben.pfirsich = n.farben.terrakotta = 1;
    n.nr = Math.max(+n.nr || 10, ...n.dinge.map(d => (+d.k || 0) + 1));
    return n;
  }

  /* ---------- Zustand der Ansicht ---------- */
  let H = null, S = null, W = null, edit = false, akt = null, tab = 'boden', ladenOffen = false, farbProbe = null, ausbauFrage = false, ort = 'gastraum', k = 1, ox = 0, oy = 0, zug = null, ro = null;
  const $ = id => W ? W.querySelector('#' + id) : null;
  const fmt = n => (H && H.fmt) ? H.fmt(n) : Number(n).toLocaleString('de-DE');
  const coins = () => (H && H.coins) ? H.coins() : 0;
  const hat = id => S.besitz[id] || 0;
  const offen = o => o === 'gastraum' || !!(H && H.offen && H.offen(o));
  const imRaum = id => S.dinge.filter(d => d.id === id && !(akt && akt.neu && d.k === akt.k)).length;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ---------- Maße ---------- */
  const PX = 1.9;
  const tiefeY = y => 1 + 0.18 * Math.max(0, Math.min(1, (y - 560) / 440));
  const tiefe = d => K[d.id].art === 'wand' ? 1 : tiefeY(d.y);
  function masz(b, h, w, t) { const s = PX * t; return w ? [w * s, w * s / asp(b)] : [h * s * asp(b), h * s]; }
  function gr(d) { const f = K[d.id]; return masz(f.b, f.h, f.w, tiefe(d)); }
  function fussVon(d) { const [w] = gr(d), f = FUSS[K[d.id].b] || [0, 1]; const l = d.flip ? 1 - f[1] : f[0], r = d.flip ? 1 - f[0] : f[1]; return [d.x - w / 2 + l * w, d.x - w / 2 + r * w]; }
  const eng = (b, p) => { const dx = (b[2] - b[0]) * p; return [b[0] + dx, b[1], b[2] - dx, b[3]]; };
  function box(d) { const [w, h] = gr(d); return [d.x - w / 2, d.y - h, d.x + w / 2, d.y]; }
  function stufeBild(st, id, s) { const f = FEST[id], x = f.stufen[s - 1]; if (id === 'ofen' && st.goldAn && H && H.gold && H.gold()) return Object.assign({}, x, { b: 'ofen-gold' }); return x; }
  function festMasz(st, id, s) { const f = FEST[id], x = stufeBild(st, id, s || st.stufe[id]); return masz(x.b, x.h, x.w, f.wand ? 1 : tiefeY(f.y)); }
  function festBox(st, id) { const f = FEST[id], [w, h] = festMasz(st, id); return [f.x - w / 2, f.y - h, f.x + w / 2, f.y]; }
  function hindernisse(st, o, art) {
    const l = ((HINDERNIS[o] || {})[art] || []).slice();
    Object.entries(FEST).forEach(([id, f]) => {
      if (f.ort !== o) return; const b = festBox(st, id);
      if (id === 'schild') { if (art === 'wand') l.push(b); return; }
      if (art === 'wand' && id === 'ofen') l.push(b);
      if (art !== 'wand') l.push(id === 'theke' ? [b[0], b[1], 1800, 1000] : id === 'ofen' ? [b[0], b[1], b[2], 1000] : b);
    });
    if (o === 'gastraum' && art !== 'wand') l.push([1180, 560, 1800, 1000]); /* Platz für das Monster hinter der Theke */
    return l;
  }
  function frei(d, st) {
    st = st || S; const f = K[d.id], a = f.art, b = box(d);
    const schneidet = (p, q) => Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > 2 && Math.min(p[3], q[3]) - Math.max(p[1], q[1]) > 2;
    const sf = a === 'wand' ? b : (() => { const fu = fussVon(d); return [fu[0], d.y - 30, fu[1], d.y]; })();
    for (const h of hindernisse(st, d.ort, a)) if (schneidet(sf, h)) return false;
    for (const o of st.dinge) {
      if (o.k === d.k || o.ort !== d.ort || K[o.id].art !== a || !!K[o.id].flach !== !!f.flach) continue;
      const ob = box(o);
      if (a === 'wand' || f.flach) { if (schneidet(eng(b, 0.08), eng(ob, 0.08))) return false; continue; }
      /* am Boden zählt nur die Standfläche: Blätter, Lampenschirme und Schirme dürfen darüber ragen */
      const fa = fussVon(d), fb = fussVon(o);
      if (Math.min(fa[1], fb[1]) - Math.max(fa[0], fb[0]) > 0 && Math.abs(o.y - d.y) < Math.max(45, 0.2 * Math.max(b[3] - b[1], ob[3] - ob[1]))) return false;
    }
    return true;
  }
  function klemme(d) { const f = K[d.id], b = BEREICH[f.art], [w] = gr(d); d.x = Math.max(b.x0 + w / 2, Math.min(b.x1 - w / 2, d.x)); d.y = Math.max(b.y0, Math.min(f.hinten ? b.y0 + 45 : b.y1, d.y)); }
  /* freier Platz, an dem der Gegenstand am wenigsten von anderen verdeckt wird oder sie verdeckt */
  function freierPlatz(d, st) {
    st = st || S; const f = K[d.id], b = BEREICH[f.art], andere = st.dinge.filter(o => o.k !== d.k && o.ort === d.ort);
    const flaeche = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
    let best = null, bw = Infinity;
    for (let y = b.y0; y <= b.y1; y += 20) for (let x = b.x0; x <= b.x1; x += 20) {
      d.x = x; d.y = y; klemme(d); if (!frei(d, st)) continue;
      const bx = box(d), wert = andere.reduce((m, o) => m + flaeche(bx, box(o)), 0) + y * 2 + x * 0.5 + (f.art === 'boden' && !f.hinten && !f.flach && y < b.y0 + 70 ? 6000 : 0);
      if (wert < bw) { bw = wert; best = [d.x, d.y]; }
    }
    if (best) { [d.x, d.y] = best; return true; }
    d.x = 800; d.y = (b.y0 + b.y1) / 2; klemme(d); return false;
  }
  /* Alles Gekaufte, das noch nicht im Raum steht, auf freie Plätze stellen (Übernahme alter Spielstände). Gibt die Zahl der aufgestellten Stücke zurück. */
  function aufstellen(st, offenFn) {
    let n = 0;
    KATALOG.forEach(f => {
      let fehlt = (st.besitz[f.id] || 0) - st.dinge.filter(d => d.id === f.id).length;
      const orte = f.art === 'draussen' ? ['garten', 'terrasse'].filter(o => offenFn(o)) : ['gastraum'];
      while (fehlt > 0 && orte.length) {
        let ok = false;
        for (const o of orte) { const d = { k: st.nr++, id: f.id, ort: o, x: 800, y: 700 }; st.dinge.push(d); if (freierPlatz(d, st)) { ok = true; n++; break; } st.dinge.pop(); }
        if (!ok) break; fehlt--;
      }
    });
    return n;
  }

  /* ---------- Zeichnen ---------- */
  const RAND_OBEN = Object.assign({ gastraum: '#fda66a', garten: '#2c91fb', terrasse: '#50b5fa' }, Object.fromEntries(WAENDE.map(([i, c]) => [i, c])));
  const RAND_UNTEN = Object.assign({ gastraum: '#e3753f', garten: '#8ea42b', terrasse: '#e7733b' }, Object.fromEntries(BOEDEN.map(([i, c]) => [i, c])));
  const RAND_HAUS = '#faa670';
  function szeneHTML(st, o, opt) {
    opt = opt || {};
    const g = o === 'gastraum', name = esc((H && H.name && H.name()) || 'Deine Pizzeria');
    let h = `<img class="pv-bg" src="${B}${o}.webp" alt="">`;
    if (g && st.wand !== 'pfirsich') h += `<img class="pv-bg" src="${B}wand-${st.wand}.webp" alt="">`;
    if (g && st.boden !== 'terrakotta') h += `<img class="pv-bg" src="${B}boden-${st.boden}.webp" alt="">`;
    if (g) h += `<div class="pv-monster" style="left:${MON.x}px;top:${MON.y}px;z-index:790">${(H && H.monster && H.monster()) || ''}</div>`;
    Object.entries(FEST).forEach(([id, f]) => { if (f.ort === o) h += festHTML(st, id, opt.still); });
    if (!opt.still) Object.entries(BEREICH).forEach(([a, b]) => { if ((a === 'draussen') === !g) h += `<div class="pv-zone" data-zone="${a}" style="left:${b.x0}px;top:${a === 'wand' ? b.y0 - 150 : b.y0 - 40}px;width:${b.x1 - b.x0}px;height:${b.y1 - b.y0 + (a === 'wand' ? 150 : 40)}px"></div>`; });
    st.dinge.filter(d => d.ort === o).forEach(d => {
      const f = K[d.id], [w, hh] = gr(d), z = f.art === 'wand' ? 50 : f.flach ? 60 : Math.round(d.y) - 200 + (d.y > 745 && g && d.x > 1250 ? 300 : 0);
      const istAkt = !opt.still && akt && akt.k === d.k;
      h += `<div class="pv-ding${d.flip ? ' flip' : ''}${istAkt ? ' aktiv' + (frei(d) ? '' : ' rot') : ''}" data-k="${d.k}" style="left:${d.x}px;top:${d.y}px;width:${Math.round(w)}px;height:${Math.round(hh)}px;z-index:${z}"><img src="${B}${f.b}.webp" alt="" draggable="false"></div>`;
    });
    if (opt.gaeste) h += gaesteHTML(st, o);
    if (opt.alien) { const t = st.dinge.find(d => d.ort === o && K[d.id].tisch), [w, hh] = t ? gr(t) : [0, 0];
      h += `<div class="pv-alien" style="left:${t ? t.x : 1000}px;top:${t ? t.y - hh * 0.2 : 760}px;z-index:${t ? Math.round(t.y) - 198 : 800}">${opt.alien}</div>`; }
    void name;
    return h;
  }
  const GAESTE = ['😋', '🙂', '😄', '🤩', '😊', '🥰'];
  function gaesteHTML(st, o) {
    let h = '', n = 0;
    st.dinge.filter(d => d.ort === o && K[d.id].tisch).forEach(d => {
      const [w, hh] = gr(d), plaetze = K[d.id].tisch === 4 ? [-0.42, -0.25, 0.25, 0.42] : [-0.36, 0.36];
      plaetze.forEach(f => { if (Math.random() < 0.35) return; h += `<div class="pv-gast" style="left:${d.x + f * w}px;top:${d.y - hh * 0.32}px;z-index:${Math.round(d.y) - 199};font-size:${Math.round(80 * tiefe(d))}px">${GAESTE[n++ % GAESTE.length]}</div>`; });
    });
    return h;
  }
  function festHTML(st, id, still) {
    const f = FEST[id], probe = !still && akt && akt.fest === id ? akt.zeige : st.stufe[id], s = stufeBild(st, id, probe);
    const [w, h] = festMasz(st, id, probe);
    const z = id === 'theke' ? 820 : id === 'schild' ? 40 : id === 'fahrzeug' ? 700 : 30;
    let t = `<div class="pv-fest${!still && akt && akt.fest === id ? ' aktiv' : ''}" data-fest="${id}" style="left:${f.x}px;top:${f.y}px;width:${w}px;height:${h}px;z-index:${z}"><img src="${B}${s.b}.webp" alt="" draggable="false"></div>`;
    if (id === 'schild') {
      const name = (H && H.name && H.name()) || 'Deine Pizzeria';
      const fs = Math.round(Math.min(h * 0.36, w * 0.085 * 13 / Math.max(8, name.length)));
      const stil = [`font-size:${fs}px;color:#5a3a1e`, `font-size:${fs}px;color:#c8102e`, `font-size:${fs}px;color:#fff3b0;text-shadow:0 0 12px #ffcc33,0 0 24px #ff7a00`][probe - 1];
      t += `<div class="pv-schildname" style="left:${f.x + (probe === 3 ? w * 0.09 : 0)}px;top:${f.y - h * 0.5}px;z-index:41;${stil}">${esc(name)}</div>`;
    }
    const naechste = f.stufen[st.stufe[id]];
    if (!still && naechste && coins() >= naechste.p && offen(f.ort) && !(akt && akt.fest === id)) t += `<button class="pv-pfeil" data-pfeil="${id}" style="left:${Math.min(1740, f.x + w / 2 - 30)}px;top:${Math.max(60, f.y - h + 40)}px" aria-label="${f.n} verbessern">⬆</button>`;
    return t;
  }
  function zeichne() {
    if (!W) return;
    const g = ort === 'gastraum';
    let h = szeneHTML(S, ort);
    const o = ORTE.find(x => x.id === ort);
    if (!offen(ort)) h += `<div class="pv-zu"><b>${o.n}</b><span>${ausbauFrage ? 'Für ' + fmt(o.preis) + ' Pizza-Coins ausbauen?' : 'Ausbau: ' + fmt(o.preis) + ' Pizza-Coins'}</span>`
      + (ausbauFrage ? '<div><button data-pv="ausbauJa">✓ Ja</button><button class="nein" data-pv="ausbauNein">✕</button></div>' : '<button data-pv="ausbau">Ausbauen</button>') + '</div>';
    h += '<div class="pv-blase" id="pvBlase" hidden></div>';
    $('pvSzene').innerHTML = h;
    $('pvBuehne').classList.toggle('draussen', !g);
    $('pvOrte').innerHTML = ORTE.map(x => `<button data-pv="ort" data-v="${x.id}" class="${x.id === ort ? 'an' : ''}">${offen(x.id) ? '' : '🔒 '}${x.n}</button>`).join('');
    knoepfe(); randFarben(); werkzeug();
    if (ladenOffen) laden();
  }
  function knoepfe() {
    const sch = (H && H.schicht) ? H.schicht() : { kann: false };
    $('pvLaden').hidden = $('pvFarben').hidden = $('pvFertig').hidden = !edit;
    $('pvSchicht').hidden = $('pvEinrichten').hidden = edit;
    $('pvSchicht').classList.toggle('aus', !sch.kann);
    $('pvSchicht').querySelector('small').textContent = sch.unter || '';
  }
  function randFarben(bu, st, o, kk, x0, y0) {
    bu = bu || $('pvBuehne'); st = st || S; o = o || ort; if (kk == null) { kk = k; x0 = ox; y0 = oy; }
    const g = o === 'gastraum', Hh = bu.clientHeight, unten = y0 + 1000 * kk, y = y0 + 538 * kk;
    const ob = g && st.wand !== 'pfirsich' ? RAND_OBEN[st.wand] : RAND_OBEN[o], un = g && st.boden !== 'terrakotta' ? RAND_UNTEN[st.boden] : RAND_UNTEN[o];
    const lagen = [], groessen = [], pos = [];
    if (y0 > 1) {
      if (g) { lagen.push('linear-gradient(#8a5a33,#8a5a33)', 'linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,0))', 'repeating-linear-gradient(90deg,#7a4a28 0 46px,#5e391f 46px 50px)'); groessen.push(`100% ${Math.min(y0, 30)}px`, '100% 14px', `100% ${y0}px`); pos.push(`0 ${y0 - Math.min(y0, 30)}px`, `0 ${y0}px`, '0 0'); }
      else { lagen.push(`linear-gradient(${ob},${ob})`); groessen.push(`100% ${y0 + 2}px`); pos.push('0 0'); }
    }
    if (Hh - unten > 1) { const ka = g ? ['#b47c41', '#7a5232'] : o === 'terrasse' ? ['#a8774a', '#6e4a2c'] : ['#7a9a2a', '#6b4b2e']; lagen.push(`linear-gradient(${ka[0]} 0 18px, ${ka[1]} 18px)`); groessen.push(`100% ${Hh - unten + 1}px`); pos.push(`0 ${unten - 1}px`); }
    const hw = { garten: 'rechts', terrasse: 'links' }[o];
    if (hw && x0 > 1) { lagen.push(`linear-gradient(${RAND_HAUS} 0 ${y}px, transparent ${y}px)`); groessen.push(`${x0 + 2}px 100%`); pos.push(hw === 'links' ? '0 0' : '100% 0'); }
    lagen.push(`linear-gradient(${ob} 0 ${y}px, ${un} ${y}px)`); groessen.push('100% 100%'); pos.push('0 0');
    bu.style.backgroundImage = lagen.join(','); bu.style.backgroundSize = groessen.join(','); bu.style.backgroundPosition = pos.join(','); bu.style.backgroundRepeat = 'no-repeat';
  }
  function masse(bu, sz) {
    const w = bu.clientWidth, h = bu.clientHeight, kk = Math.min(w / 1800, h / 1000) || 0.1, x0 = (w - 1800 * kk) / 2, y0 = (h - 1000 * kk) / 2;
    sz.style.transform = `translate(${x0}px,${y0}px) scale(${kk})`; return [kk, x0, y0];
  }
  function groesse() { if (!W) return; [k, ox, oy] = masse($('pvBuehne'), $('pvSzene')); randFarben(); werkzeug(); }

  /* ---------- Leiste am Gegenstand ---------- */
  function setzeLeiste(w, el) {
    const r = el.getBoundingClientRect(), bu = $('pvBuehne').getBoundingClientRect();
    w.style.left = Math.min(Math.max(r.left + r.width / 2, bu.left + 160), bu.right - 160) + 'px';
    let top = r.bottom + 14; if (top > bu.bottom - 70) top = r.top - 80;
    w.style.top = Math.max(bu.top + 60, Math.min(top, bu.bottom - 70)) + 'px';
    document.body.append(w);
  }
  const werkWeg = () => document.querySelectorAll('.pv-werk').forEach(x => x.remove());
  function werkzeug() {
    werkWeg(); if (!W) return;
    if (farbProbe) {
      const bu = $('pvBuehne').getBoundingClientRect(), w = document.createElement('div'); w.className = 'pv-werk farbe';
      w.innerHTML = `<span class="pv-werk-t">${farbProbe.art === 'wand' ? 'Neue Wand' : 'Neuer Boden'}</span><button class="ja" data-pv="farbeJa">✓ ${farbProbe.preis ? fmt(farbProbe.preis) + ' 🍕' : ''}</button><button data-pv="farbeZurueck" aria-label="Andere Farbe">🎨</button><button data-pv="farbeNein" aria-label="Abbrechen">✕</button>`;
      w.style.left = (bu.left + bu.width / 2) + 'px'; w.style.top = (bu.top + 64) + 'px';
      document.body.append(w); return;
    }
    if (!akt || zug) return;
    if (akt.fest) {
      const f = FEST[akt.fest], el = W.querySelector(`.pv-fest[data-fest="${akt.fest}"]`); if (!el) return;
      const st = S.stufe[akt.fest], max = st >= f.stufen.length, w = document.createElement('div'); w.className = 'pv-werk';
      const gold = akt.fest === 'ofen' && H.gold && H.gold() ? `<button data-pv="gold">${S.goldAn ? 'Normal' : '✨ Gold'}</button>` : '';
      if (!max) { const n = f.stufen[st], genug = coins() >= n.p; w.innerHTML = `<button class="ja${genug ? '' : ' aus'}" data-pv="verbessern">⬆ Stufe ${st + 1} · ${fmt(n.p)} 🍕</button>${f.extra ? `<span class="klein">${f.extra}</span>` : ''}${gold}<button data-pv="festAb" aria-label="Abbrechen">✕</button>`; }
      else w.innerHTML = `<span class="pv-werk-t">Höchste Stufe</span>${gold}<button data-pv="festAb" aria-label="Schließen">✕</button>`;
      return setzeLeiste(w, el);
    }
    const d = S.dinge.find(x => x.k === akt.k), el = W.querySelector(`.pv-ding[data-k="${akt.k}"]`); if (!d || !el) return;
    const f = K[d.id], ok = frei(d), kauf = akt.neu && hat(d.id) <= imRaum(d.id);
    const w = document.createElement('div'); w.className = 'pv-werk';
    w.innerHTML = `<button class="ja${ok ? '' : ' aus'}" data-pv="ok">✓ ${kauf ? fmt(f.p) + ' 🍕' : ''}</button><button data-pv="flip" aria-label="Spiegeln">↔</button>`
      + (akt.neu ? '' : '<button data-pv="weg" aria-label="Wegräumen">📦</button>') + '<button data-pv="ab" aria-label="Abbrechen">✕</button>';
    setzeLeiste(w, el);
  }
  function waehleDing(kk) { if (akt && akt.k !== kk) abbrechen(); const d = S.dinge.find(x => x.k === kk); akt = { k: kk, neu: false, alt: { x: d.x, y: d.y, flip: d.flip } }; zeichne(); }
  function waehleFest(id) { abbrechen(); akt = { fest: id, zeige: Math.min(S.stufe[id] + 1, FEST[id].stufen.length) }; zeichne(); }
  function abbrechen() {
    if (!akt) return; if (akt.fest) { akt = null; return; }
    const i = S.dinge.findIndex(x => x.k === akt.k);
    if (akt.neu) { if (i >= 0) S.dinge.splice(i, 1); } else if (i >= 0) Object.assign(S.dinge[i], akt.alt);
    akt = null;
  }
  const speichern = () => { if (H && H.speichern) H.speichern(); };
  function bestaetigen() {
    const d = S.dinge.find(x => x.k === akt.k), f = K[d.id];
    if (!frei(d)) { toast('Hier ist kein Platz. Schieb es dahin, wo es grün wird.'); return; }
    if (akt.neu && hat(d.id) <= imRaum(d.id)) {
      if (!H.zahle(f.p, 'Pizzeria: ' + f.n)) { wackel(); toast('Dafür fehlen dir noch Pizza-Coins.'); return; }
      S.besitz[d.id] = hat(d.id) + 1;
    }
    akt = null; speichern(); zeichne(); neu(d.k); freu();
  }
  function verbessern() {
    const id = akt.fest, f = FEST[id], n = f.stufen[S.stufe[id]];
    if (!H.zahle(n.p, 'Pizzeria: ' + f.n + ' Stufe ' + (S.stufe[id] + 1))) { wackel(); toast('Dafür fehlen dir noch ' + fmt(n.p - coins()) + ' Pizza-Coins.'); return; }
    S.stufe[id]++; akt = null; speichern(); zeichne();
    const el = W.querySelector(`.pv-fest[data-fest="${id}"]`); if (el) el.classList.add('neu');
    if (id === 'ofen') toast('Neuer Ofen! Jetzt kannst du jeden Tag eine Schicht mehr machen.');
    else toast('Toll! Ab jetzt gibt es mehr Pizza-Coins.');
    freu();
  }
  function neu(kk) { const el = W.querySelector(`.pv-ding[data-k="${kk}"]`); if (el) el.classList.add('neu'); }

  /* ---------- Laden ---------- */
  function status(id) { const f = K[id]; if (hat(id) > imRaum(id)) return 'frei'; if (hat(id) >= (f.max || 1)) return 'voll'; if (f.pass) return 'pass'; return coins() >= f.p ? 'kaufen' : 'teuer'; }
  function farbeZurueck() { if (farbProbe) { S[farbProbe.art] = farbProbe.alt; farbProbe = null; } }
  function oeffneLaden(art) {
    abbrechen(); farbeZurueck(); ladenOffen = art;
    if (art === 'laden') tab = ort === 'gastraum' ? (tab === 'draussen' ? 'boden' : tab) : 'draussen';
    zeichne(); $('pvLadenBox').hidden = false;
  }
  function schliesseLaden() { farbeZurueck(); ladenOffen = false; $('pvLadenBox').hidden = true; zeichne(); }
  function laden() {
    if (ladenOffen === 'farben') {
      $('pvLadenT').textContent = 'Farben'; $('pvTabs').innerHTML = '';
      const kl2 = (liste, aktiv, art) => liste.map(([id, c, preis]) => `<button class="pv-klecks" data-pv="farbe" data-v="${art}:${id}" aria-pressed="${aktiv === id}" aria-label="${id}" style="background:${c}"><small>${S.farben[id] ? '✓' : preis + ' 🍕'}</small></button>`).join('');
      const kl = (liste, aktiv, art) => ['h', 'k'].map(g => `<div class="pv-reihe"><span class="art">${g === 'h' ? 'hell' : 'kräftig'}</span>${kl2(liste.filter(x => x[3] === g), aktiv, art)}</div>`).join('');
      $('pvRaster').innerHTML = `<div class="pv-farben"><h3>Wand</h3>${kl(WAENDE, S.wand, 'wand')}<h3>Boden</h3>${kl(BOEDEN, S.boden, 'boden')}<p class="pv-leer">Tippe auf eine Farbe. Du siehst sie dann im Raum.</p></div>`;
      return;
    }
    $('pvLadenT').textContent = 'Laden';
    $('pvTabs').innerHTML = TABS.map(([id, em, n]) => `<button data-pv="tab" data-v="${id}" aria-selected="${tab === id}"><span>${em}</span>${n}</button>`).join('');
    const liste = tab === 'lager' ? KATALOG.filter(f => hat(f.id) > imRaum(f.id)) : KATALOG.filter(f => f.art === tab);
    $('pvRaster').innerHTML = liste.map(f => {
      const st = status(f.id), max = f.max || 1;
      const preis = st === 'frei' ? '✓ ' + (hat(f.id) - imRaum(f.id)) + ' frei' : st === 'voll' ? '✓ steht' : st === 'pass' ? '⭐ Pass' : st === 'teuer' ? 'noch ' + fmt(f.p - coins()) + ' 🍕' : fmt(f.p) + ' 🍕';
      return `<button class="pv-karte${hat(f.id) ? ' hat' : ''}${st === 'teuer' || st === 'voll' || st === 'pass' ? ' teuer' : ''}" data-pv="karte" data-v="${f.id}">${max > 1 ? `<span class="zahl">${hat(f.id)}/${max}</span>` : ''}<span class="em"><img src="${B}${f.b}.webp" alt=""></span><b>${f.n}</b><span class="preis">${preis}</span></button>`;
    }).join('') || '<p class="pv-leer">Hier ist noch nichts. Alles, was du hast, steht schon im Raum.</p>';
  }
  function nimm(id) {
    const f = K[id], st = status(id);
    if (st === 'pass') return toast('Das gibt es im Pizzeria-Pass.');
    if (st === 'teuer') { wackel(); return toast('Dafür fehlen dir noch ' + fmt(f.p - coins()) + ' Pizza-Coins.'); }
    if (st === 'voll') return toast(f.max > 1 ? 'Du hast schon ' + f.max + ' davon.' : 'Das steht schon im Raum.');
    let o = ort;
    if (f.art === 'draussen' && o === 'gastraum') o = offen('garten') ? 'garten' : offen('terrasse') ? 'terrasse' : null;
    if (f.art !== 'draussen' && o !== 'gastraum') o = 'gastraum';
    if (!o) return toast('Bau zuerst den Garten oder die Terrasse aus.');
    ort = o;
    const b = BEREICH[f.art], d = { k: S.nr++, id, ort: o, x: 800, y: f.art === 'wand' ? 400 : (b.y0 + b.y1) / 2 + 60 };
    S.dinge.push(d);
    if (!freierPlatz(d)) { S.dinge.pop(); return toast('Hier ist kein Platz mehr. Räum zuerst etwas weg.'); }
    akt = { k: d.k, neu: true };
    ladenOffen = false; $('pvLadenBox').hidden = true; zeichne(); neu(d.k);
    toast('Schieb es an die richtige Stelle. Dann tippe auf ✓.');
  }
  function farbe(art, id) {
    const liste = art === 'wand' ? WAENDE : BOEDEN, x = liste.find(y => y[0] === id); if (!x) return;
    farbeZurueck();
    const alt = S[art]; S[art] = id; farbProbe = { art, id, preis: S.farben[id] ? 0 : x[2], alt };
    ort = 'gastraum'; ladenOffen = false; $('pvLadenBox').hidden = true; $('pvToast').hidden = true; zeichne();
  }

  /* ---------- Ziehen im Raum ---------- */
  function szenePunkt(e) { const r = $('pvBuehne').getBoundingClientRect(); return [(e.clientX - r.left - ox) / k, (e.clientY - r.top - oy) / k]; }
  function runter(e) {
    const pf = e.target.closest('[data-pfeil]');
    if (pf) { e.preventDefault(); if (!edit) setzeEdit(true, true); farbeZurueck(); return waehleFest(pf.dataset.pfeil); }
    if (!edit) return;
    const fe = e.target.closest('.pv-fest'); if (fe) { e.preventDefault(); farbeZurueck(); return waehleFest(fe.dataset.fest); }
    const el = e.target.closest('.pv-ding'); if (!el) { if (akt) { abbrechen(); zeichne(); } return; }
    e.preventDefault();
    const kk = +el.dataset.k; if (!akt || akt.k !== kk) waehleDing(kk);
    const d = S.dinge.find(x => x.k === kk), [sx, sy] = szenePunkt(e);
    zug = { pid: e.pointerId, dx: d.x - sx, dy: d.y - sy, x0: e.clientX, y0: e.clientY, los: false };
    try { $('pvSzene').setPointerCapture(e.pointerId); } catch (x) { /* ohne */ }
  }
  function bewegen(e) {
    if (!zug || e.pointerId !== zug.pid) return;
    if (!zug.los && Math.hypot(e.clientX - zug.x0, e.clientY - zug.y0) < 5) return;
    const d = S.dinge.find(x => x.k === akt.k); if (!d) return;
    if (!zug.los) { zug.los = true; W.classList.add('zieht'); werkWeg(); W.querySelectorAll('.pv-zone').forEach(z => z.classList.toggle('an', z.dataset.zone === K[d.id].art)); }
    const [sx, sy] = szenePunkt(e);
    d.x = sx + zug.dx; d.y = sy + zug.dy; klemme(d);
    const el = W.querySelector(`.pv-ding[data-k="${d.k}"]`), [w, h] = gr(d);
    el.style.left = d.x + 'px'; el.style.top = d.y + 'px'; el.style.width = Math.round(w) + 'px'; el.style.height = Math.round(h) + 'px';
    if (K[d.id].art !== 'wand' && !K[d.id].flach) el.style.zIndex = Math.round(d.y) - 200 + (d.y > 745 && ort === 'gastraum' && d.x > 1250 ? 300 : 0);
    el.classList.toggle('rot', !frei(d));
    const bx = box(d); /* was davor steht, wird halb durchsichtig */
    W.querySelectorAll('.pv-ding').forEach(x => { const o = S.dinge.find(q => q.k === +x.dataset.k); if (!o || o.k === d.k) return;
      const ob = box(o), vorn = K[o.id].art !== 'wand' && !K[o.id].flach && o.y > d.y;
      x.classList.toggle('durch', vorn && Math.min(bx[2], ob[2]) - Math.max(bx[0], ob[0]) > 0 && Math.min(bx[3], ob[3]) - Math.max(bx[1], ob[1]) > 0); });
  }
  function hoch(e) { if (!zug || e.pointerId !== zug.pid) return; zug = null; if (W) W.classList.remove('zieht'); zeichne(); }

  /* ---------- Kleinigkeiten ---------- */
  let toastT, sagT;
  function toast(t) { const x = $('pvToast'); if (!x) return; x.textContent = t; x.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { x.hidden = true; }, 2600); }
  function wackel() { if (H && H.wackel) H.wackel(); }
  const LOB = ['Schön!', 'Das gefällt mir!', 'Super gemütlich!', 'Toll!'];
  function sag(t, x, y, ms) { const b = $('pvBlase'); if (!b) return; b.textContent = t; b.style.left = x + 'px'; b.style.top = y + 'px'; b.hidden = false; clearTimeout(sagT); sagT = setTimeout(() => { b.hidden = true; }, ms || 1800); }
  function freu() { const m = W && W.querySelector('.pv-monster'); if (m) { m.classList.remove('hops'); void m.offsetWidth; m.classList.add('hops'); sag(LOB[Math.floor(Math.random() * LOB.length)], 1400, 540); } else sag(LOB[0], 900, 400); }
  function setzeEdit(an, still) {
    edit = an; if (!an) { abbrechen(); farbeZurueck(); if (ladenOffen) { ladenOffen = false; $('pvLadenBox').hidden = true; } }
    W.classList.toggle('edit', an);
    zeichne();
    if (an && !still) toast('Tippe auf etwas, um es zu verschieben oder zu verbessern. Neues gibt es im Laden.');
    if (!an && H.fertig) H.fertig();
  }
  const AKT = {
    einrichten: () => setzeEdit(true), fertig: () => setzeEdit(false),
    laden: () => oeffneLaden('laden'), farben: () => oeffneLaden('farben'), ladenZu: schliesseLaden,
    schicht: () => { const s = H.schicht ? H.schicht() : { kann: false }; if (s.kann) H.schichtStart(); else toast(s.text || 'Gerade ist keine Schicht möglich.'); },
    verbessern, gold: () => { S.goldAn = !S.goldAn; akt = null; speichern(); zeichne(); freu(); }, festAb: () => { abbrechen(); zeichne(); },
    ok: bestaetigen,
    flip: () => { const d = S.dinge.find(x => akt && x.k === akt.k); if (d) d.flip = !d.flip; zeichne(); },
    weg: () => { const d = S.dinge.find(x => akt && x.k === akt.k); if (!d) return; S.dinge = S.dinge.filter(x => x.k !== d.k); akt = null; speichern(); zeichne(); toast('Liegt jetzt bei „Meine Sachen“ im Laden.'); },
    ab: () => { abbrechen(); zeichne(); },
    karte: nimm, tab: v => { tab = v; laden(); },
    farbe: v => { const [art, id] = v.split(':'); farbe(art, id); },
    farbeJa: () => {
      const p = farbProbe; if (!p) return;
      if (p.preis && !H.zahle(p.preis, 'Pizzeria: ' + (p.art === 'wand' ? 'Wandfarbe' : 'Bodenfarbe'))) { wackel(); toast('Dafür fehlen dir noch Pizza-Coins.'); S[p.art] = p.alt; farbProbe = null; return zeichne(); }
      S.farben[p.id] = 1; farbProbe = null; speichern(); zeichne(); freu();
    },
    farbeNein: () => { farbeZurueck(); zeichne(); }, farbeZurueck: () => { farbeZurueck(); oeffneLaden('farben'); },
    ort: v => { abbrechen(); farbeZurueck(); ausbauFrage = false; ort = v; zeichne(); },
    ausbau: () => { ausbauFrage = true; zeichne(); }, ausbauNein: () => { ausbauFrage = false; zeichne(); },
    ausbauJa: () => {
      const x = ORTE.find(y => y.id === ort); ausbauFrage = false;
      if (!H.ausbauen(x.id, x.preis, x.n)) { wackel(); toast('Dir fehlen noch ' + fmt(x.preis - coins()) + ' Pizza-Coins.'); return zeichne(); }
      if (aufstellen(S, offen)) speichern();
      zeichne(); sag('Juhu, mehr Platz!', 900, 450);
    }
  };
  function klick(e) {
    const b = e.target.closest && e.target.closest('[data-pv]'); if (!b || !W) return;
    if (!W.contains(b) && !b.closest('.pv-werk')) return;
    const f = AKT[b.dataset.pv]; if (f) { e.preventDefault(); f(b.dataset.v); }
  }

  /* ---------- Aufbau ---------- */
  const GERUEST = `<div class="pv-buehne" id="pvBuehne"><div class="pv-szene" id="pvSzene"></div>
    <div class="pv-ecke l"><button class="pv-bl" data-pv="laden" id="pvLaden" hidden><span>🛒</span><b>Laden</b></button><button class="pv-bl" data-pv="farben" id="pvFarben" hidden><span>🎨</span><b>Farben</b></button></div>
    <div class="pv-ecke r"><button class="pv-bl haupt" data-pv="schicht" id="pvSchicht"><span>▶</span><b>Schicht</b><small></small></button><button class="pv-bl" data-pv="einrichten" id="pvEinrichten"><span>🪑</span><b>Einrichten</b></button><button class="pv-bl gruen" data-pv="fertig" id="pvFertig" hidden><span>✓</span><b>Fertig</b></button></div>
    <div class="pv-orte" id="pvOrte"></div><div class="pv-toast" id="pvToast" role="status" hidden></div></div>
    <div class="pv-laden" id="pvLadenBox" hidden><div class="pv-laden-kopf"><h2 id="pvLadenT">Laden</h2><button class="pv-zuk" data-pv="ladenZu" aria-label="Schließen">✕</button></div><div class="pv-tabs" id="pvTabs"></div><div class="pv-raster" id="pvRaster"></div></div>`;
  function zeige(el, host, opt) {
    zu();
    H = host; S = host.stand(); W = el; opt = opt || {};
    edit = !!opt.edit; akt = null; farbProbe = null; ausbauFrage = false; ladenOffen = false; zug = null;
    if (opt.ort) ort = opt.ort; if (!offen(ort) && opt.ort !== ort) ort = 'gastraum';
    el.classList.add('pv-wurzel'); el.classList.toggle('edit', edit); el.innerHTML = GERUEST;
    el.addEventListener('click', klick); document.addEventListener('click', klickDraussen);
    const sz = $('pvSzene'); sz.addEventListener('pointerdown', runter); sz.addEventListener('pointermove', bewegen); sz.addEventListener('pointerup', hoch); sz.addEventListener('pointercancel', hoch);
    if (window.ResizeObserver) { ro = new ResizeObserver(groesse); ro.observe($('pvBuehne')); } else addEventListener('resize', groesse);
    zeichne(); groesse();
    if (opt.sag && !edit) setTimeout(() => sag(opt.sag, 1380, 520, 3800), 300);
    if (edit) toast('Tippe auf etwas, um es zu verschieben oder zu verbessern. Neues gibt es im Laden.');
  }
  /* Leiste am Gegenstand hängt am body: Klicks dort hierher leiten */
  function klickDraussen(e) { const b = e.target.closest && e.target.closest('.pv-werk [data-pv]'); if (!b || !W) return; const f = AKT[b.dataset.pv]; if (f) { e.preventDefault(); f(b.dataset.v); } }
  function zu() {
    werkWeg();
    if (W) { W.removeEventListener('click', klick); W.classList.remove('pv-wurzel', 'edit', 'zieht'); W.innerHTML = ''; }
    document.removeEventListener('click', klickDraussen);
    if (ro) { ro.disconnect(); ro = null; } else removeEventListener('resize', groesse);
    if (akt) abbrechen(); if (farbProbe) farbeZurueck();
    W = null; edit = false;
  }
  /* Nur ansehen (Schicht: Gast bezahlt). o: {ort, gaeste, plus} */
  function bild(el, host, o) {
    o = o || {}; const alt = H; H = host; const st = host.stand(), wo = o.ort && (o.ort === 'gastraum' || (host.offen && host.offen(o.ort))) ? o.ort : 'gastraum';
    el.innerHTML = `<div class="pv-buehne still"><div class="pv-szene">${szeneHTML(st, wo, { still: true, gaeste: o.gaeste, alien: o.alien })}${o.plus ? `<div class="pv-plus" style="left:${wo === 'gastraum' ? 1180 : 1300}px;top:${wo === 'gastraum' ? 520 : 760}px">+${esc(o.plus)} 🍕</div>` : ''}</div></div>`;
    const bu = el.querySelector('.pv-buehne'), sz = el.querySelector('.pv-szene');
    const neuMass = () => { const [kk, x0, y0] = masse(bu, sz); randFarben(bu, st, wo, kk, x0, y0); };
    requestAnimationFrame(neuMass); setTimeout(neuMass, 60);
    const m = el.querySelector('.pv-monster'); if (m) m.classList.add('hops');
    H = alt || host;
  }
  /* Bonus der Verbesserungen: +5 % je Stufe über 1 bei Theke, Schild und Lieferfahrzeug */
  const faktor = st => 1 + 0.05 * ['theke', 'schild', 'fahrzeug'].reduce((s, id) => s + Math.max(0, (st.stufe[id] || 1) - 1), 0);

  window.PZVorn = { zeige, zu, bild, leer, ausfuellen, aufstellen, faktor, KATALOG, K, FEST, WAENDE, BOEDEN, ORTE, B, offenIst: () => !!W };
})();
