// Prozent-Laden – „Mein Laden“ in der Ansicht von vorn (28.12.2026), gebaut nach dem Vorbild der eigenen Pizzeria (bruch-pizzeria/pizzeria-vorn.js).
// Gemalte Räume (Lager, Verkaufsraum, zweiter Verkaufsraum) in bilder/vorn/, Gegenstände als Bilder, frei verschiebbar.
// Szene 1800 × 1000, Wand bis y 416, Boden darunter. Maßstab 1,5 Pixel je cm an der Rückwand, nach vorn bis 1,35-mal größer.
// Einrichten wie in Aufbauspielen: Laden → Gegenstand erscheint im Raum → verschieben (grün = passt) → ✓ kaufen.
// Verbesserungen (Kasse, Tür, Schild, Lieferwagen) haben je 3 Stufen und einen festen Platz.
// welt.js gibt den Stand (PR.vorn) und die Kasse über ein Host-Objekt herein: window.PLVorn.zeige(el, host).
(function () {
  'use strict';
  const B = 'bilder/vorn/';
  const MASSE = {"pflanze":[244,305],"kartons":[151,200],"eimer":[100,155],"teppich":[364,147],"tuer-1":[282,393],"tuer-2":[414,414],"tuer-3":[520,419],"baum":[279,416],"koerbe":[132,136],"kinderauto":[235,244],"saeule":[249,396],"kasse-1":[491,303],"kasse-2":[495,306],"kasse-3":[520,252],"palette":[294,264],"lagerregal":[362,434],"hubwagen":[369,262],"leiter":[250,260],"wagen-1":[401,223],"wagen-2":[330,263],"wagen-3":[520,338],"schild-1":[449,188],"schild-2":[516,188],"schild-3":[520,187],"bank":[332,188],"sofa":[316,190],"hocker":[125,164],"lampe":[133,349],"getraenke":[221,410],"angebot":[260,225],"korb":[249,179],"aufsteller":[221,223],"kleider":[500,351],"obst":[398,243],"standspiegel":[225,369],"wagen":[264,221],"regal":[280,392],"tech":[282,392],"vitrine":[333,237],"truhe":[318,186],"licht":[362,153],"spiegel":[139,141],"bildschirm":[204,123],"ampel":[137,195],"uhr":[97,101],"plakat":[161,127],"wandregal":[250,98],"techwand":[254,103]};
  const asp = b => MASSE[b][0] / MASSE[b][1];
  const KATALOG = [
    { id: 'uhr', n: 'Wanduhr', p: 60, art: 'wand', w: 40 },
    { id: 'plakat', n: 'Prozent-Plakat', p: 80, art: 'wand', w: 75, max: 3 },
    { id: 'ampel', n: 'Blumenampel', p: 70, art: 'wand', w: 60, max: 3 },
    { id: 'spiegel', n: 'Spiegel', p: 90, art: 'wand', w: 60 },
    { id: 'wandregal', n: 'Wandregal Kleidung', p: 120, art: 'wand', w: 110, max: 3 },
    { id: 'licht', n: 'Lichterkette', p: 120, art: 'wand', w: 160, max: 2 },
    { id: 'techwand', n: 'Wandregal Technik', p: 200, art: 'wand', w: 110, max: 3 },
    { id: 'bildschirm', n: 'Info-Bildschirm', p: 400, art: 'wand', w: 90 },
    { id: 'kartons', n: 'Kartonstapel', p: 50, art: 'boden', h: 90, max: 4 },
    { id: 'eimer', n: 'Mülleimer', p: 50, art: 'boden', h: 70, max: 2 },
    { id: 'pflanze', n: 'Pflanze', p: 60, art: 'boden', h: 140, max: 4 },
    { id: 'koerbe', n: 'Einkaufskörbe', p: 60, art: 'boden', h: 60, max: 3 },
    { id: 'hocker', n: 'Hocker', p: 70, art: 'boden', h: 75, max: 4 },
    { id: 'lampe', n: 'Stehlampe', p: 90, art: 'boden', h: 160, max: 3 },
    { id: 'wagen', n: 'Einkaufswagen', p: 110, art: 'boden', h: 100, max: 3 },
    { id: 'aufsteller', n: 'Aufsteller', p: 140, art: 'boden', h: 100, max: 2 },
    { id: 'angebot', n: 'Angebotstisch', p: 150, art: 'boden', h: 80, max: 4 },
    { id: 'standspiegel', n: 'Standspiegel', p: 160, art: 'boden', h: 170, max: 2 },
    { id: 'korb', n: 'Wühlkorb', p: 180, art: 'boden', h: 80, max: 3 },
    { id: 'bank', n: 'Bank', p: 180, art: 'boden', h: 85, max: 2 },
    { id: 'teppich', n: 'Teppich', p: 220, art: 'boden', w: 170, flach: true, max: 2 },
    { id: 'regal', n: 'Regal', p: 280, art: 'boden', h: 180, max: 4, hinten: true },
    { id: 'baum', n: 'Weihnachtsbaum', p: 300, art: 'boden', h: 190 },
    { id: 'sofa', n: 'Sofa', p: 320, art: 'boden', h: 85 },
    { id: 'vitrine', n: 'Vitrine', p: 380, art: 'boden', h: 110, max: 2 },
    { id: 'saeule', n: 'Infosäule', p: 400, art: 'boden', h: 180 },
    { id: 'obst', n: 'Obst und Gemüse', p: 600, art: 'boden', h: 110, max: 2 },
    { id: 'kinderauto', n: 'Kinder-Auto', p: 700, art: 'boden', h: 110 },
    { id: 'truhe', n: 'Tiefkühltruhe', p: 800, art: 'boden', h: 85, max: 2 },
    { id: 'kleider', n: 'Kleiderständer', p: 950, art: 'boden', h: 160, max: 3 },
    { id: 'getraenke', n: 'Getränke-Kühlschrank', p: 1200, art: 'boden', h: 190, max: 2, hinten: true },
    { id: 'tech', n: 'Technik-Regal', p: 1500, art: 'boden', h: 180, max: 2, hinten: true },
    { id: 'leiter', n: 'Trittleiter', p: 80, art: 'lager', h: 120 },
    { id: 'palette', n: 'Palette mit Kartons', p: 150, art: 'lager', h: 120, max: 4 },
    { id: 'hubwagen', n: 'Hubwagen', p: 250, art: 'lager', h: 120 },
    { id: 'lagerregal', n: 'Lagerregal', p: 300, art: 'lager', h: 200, max: 3, hinten: true }
  ];
  const K = Object.fromEntries(KATALOG.map(d => [d.id, Object.assign(d, { b: d.id })]));
  const TABS = [['wand', '🖼️', 'Wand'], ['boden', '🛒', 'Boden'], ['lager', '📦', 'Lager'], ['meine', '🧺', 'Meine Sachen']];
  const WAENDE = [["creme", "#fde3bb", 0, "h"], ["weiss", "#f4f1ea", 60, "h"], ["hellgrau", "#dcdddb", 60, "h"], ["mint", "#cfe8dc", 60, "h"], ["hellblau", "#d2e2f2", 60, "h"], ["sand", "#e8d6b4", 60, "h"], ["rosa", "#f1d2d2", 60, "h"], ["salbei", "#c3cfb0", 60, "h"], ["petrol", "#3f7a80", 120, "k"], ["senf", "#d9a63c", 120, "k"], ["koralle", "#e27a62", 120, "k"], ["blau", "#4f6fa8", 120, "k"], ["anthrazit", "#5a5f66", 120, "k"], ["gruen", "#5f9364", 120, "k"]];
  const BOEDEN = [["grau", "#c5b3a9", 0, "h"], ["hell", "#e6e1da", 80, "h"], ["beton", "#b9bbb8", 80, "h"], ["sand", "#d8c39a", 80, "h"], ["holz", "#c99766", 80, "h"], ["schiefer", "#6e7278", 150, "k"], ["anthrazit", "#4a4d52", 150, "k"], ["terrakotta", "#b9653f", 150, "k"], ["nuss", "#8a5a3b", 150, "k"], ["petrol", "#4b7d80", 150, "k"]];
  const ORTE = [{ id: 'lager', n: 'Lager', preis: 2000 }, { id: 'raum1', n: 'Verkaufsraum', preis: 0 }, { id: 'raum2', n: 'Zweiter Raum', preis: 5000 }];
  /* Stücke mit Verbesserungen: fester Platz, Stufen mit Bild, Größe (h = Höhe oder w = Breite in cm) und Preis */
  const BONUS = '+5 % Prozent-Coins';
  const FEST = {
    tuer: { n: 'Eingangstür', ort: 'raum1', x: 527, y: 418, wand: true, stufen: [{ b: 'tuer-1', h: 210, p: 0 }, { b: 'tuer-2', h: 215, p: 2000 }, { b: 'tuer-3', h: 225, p: 5000 }], extra: '+1 voller Bonus pro Tag' },
    kasse: { n: 'Kasse', ort: 'raum1', x: 1440, y: 930, stufen: [{ b: 'kasse-1', w: 230, p: 0 }, { b: 'kasse-2', w: 230, p: 800 }, { b: 'kasse-3', w: 250, p: 2000 }], extra: BONUS },
    schild: { n: 'Schild', ort: 'raum1', x: 1167, y: 95, wand: true, stufen: [{ b: 'schild-1', h: 58, p: 0 }, { b: 'schild-2', h: 58, p: 500 }, { b: 'schild-3', h: 58, p: 1500 }], extra: BONUS },
    wagen: { n: 'Lieferwagen', ort: 'lager', x: 748, y: 452, stufen: [{ b: 'wagen-1', h: 110, p: 0 }, { b: 'wagen-2', h: 130, p: 600 }, { b: 'wagen-3', h: 165, p: 1800 }], extra: BONUS }
  };
  const BEREICH = { wand: { x0: 40, x1: 1760, y0: 130, y1: 395 }, boden: { x0: 40, x1: 1760, y0: 440, y1: 990 }, lager: { x0: 40, x1: 1760, y0: 440, y1: 990 } };
  /* Fenster, Durchgänge und Rolltor: dort hängt nichts an der Wand */
  const HINDERNIS = { raum1: { wand: [[765, 85, 1570, 395]] }, raum2: { wand: [[765, 100, 1248, 365], [0, 60, 305, 420]], boden: [[0, 400, 330, 480]] }, lager: { lager: [[1560, 400, 1800, 480]] } };   /* Durchgänge bleiben frei */
  const MON = { x: 1470, y: 800 };
  const FUSS = {"pflanze":[0.32,0.69],"kartons":[0.01,0.99],"eimer":[0.01,0.99],"teppich":[0.19,0.8],"tuer-1":[0.01,0.98],"tuer-2":[0.02,0.97],"tuer-3":[0.01,0.99],"baum":[0.2,0.8],"koerbe":[0.05,0.96],"kinderauto":[0.05,0.95],"saeule":[0.01,0.98],"kasse-1":[0.01,0.99],"kasse-2":[0.01,0.99],"kasse-3":[0.01,0.99],"palette":[0.01,0.99],"lagerregal":[0.01,0.99],"hubwagen":[0.0,0.95],"leiter":[0.0,1.0],"wagen-1":[0.02,0.96],"wagen-2":[0.02,0.92],"wagen-3":[0.04,0.97],"schild-1":[0.0,1.0],"schild-2":[0.0,1.0],"schild-3":[0.01,0.99],"bank":[0.01,1.0],"sofa":[0.06,0.94],"hocker":[0.01,0.99],"lampe":[0.11,0.89],"getraenke":[0.01,0.99],"angebot":[0.03,0.97],"korb":[0.04,0.96],"aufsteller":[0.01,0.98],"kleider":[0.0,1.0],"obst":[0.0,1.0],"standspiegel":[0.01,1.0],"wagen":[0.05,0.86],"regal":[0.01,1.0],"tech":[0.01,0.99],"vitrine":[0.0,1.0],"truhe":[0.0,1.0],"licht":[0.35,0.68],"spiegel":[0.2,0.81],"bildschirm":[0.0,1.0],"ampel":[0.1,0.88],"uhr":[0.2,0.8],"plakat":[0.0,1.0],"wandregal":[0.1,0.91],"techwand":[0.09,0.91]};

  /* ---------- Stand ---------- */
  function leer() {
    return { dinge: [], nr: 10, besitz: {}, stufe: { kasse: 1, tuer: 1, schild: 1, wagen: 1 }, wand: 'creme', boden: 'grau', farben: { creme: 1, grau: 1 } };
  }
  function ausfuellen(v) {
    const n = Object.assign(leer(), v || {});
    n.dinge = Array.isArray(n.dinge) ? n.dinge.filter(d => d && K[d.id] && ORTE.some(o => o.id === d.ort)) : [];
    ['besitz', 'stufe', 'farben'].forEach(k => { n[k] = n[k] && typeof n[k] === 'object' ? n[k] : {}; });
    Object.keys(FEST).forEach(id => { n.stufe[id] = Math.max(1, Math.min(FEST[id].stufen.length, +n.stufe[id] || 1)); });
    if (!WAENDE.some(x => x[0] === n.wand)) n.wand = 'creme';
    if (!BOEDEN.some(x => x[0] === n.boden)) n.boden = 'grau';
    n.farben.creme = n.farben.grau = 1;
    n.nr = Math.max(+n.nr || 10, ...n.dinge.map(d => (+d.k || 0) + 1));
    return n;
  }

  /* ---------- Zustand der Ansicht ---------- */
  let H = null, S = null, W = null, edit = false, akt = null, tab = 'boden', ladenOffen = false, farbProbe = null, ausbauFrage = false, ort = 'raum1', k = 1, ox = 0, oy = 0, zug = null, ro = null;
  const $ = id => W ? W.querySelector('#' + id) : null;
  const fmt = n => (H && H.fmt) ? H.fmt(n) : Number(n).toLocaleString('de-DE');
  const coins = () => (H && H.coins) ? H.coins() : 0;
  const hat = id => S.besitz[id] || 0;
  const offen = o => o === 'raum1' || !!(H && H.offen && H.offen(o));
  const fmtC = n => fmt(n) + ' ' + ((H && H.coinIcon) ? H.coinIcon() : '🪙');
  const imRaum = id => S.dinge.filter(d => d.id === id && !(akt && akt.neu && d.k === akt.k)).length;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ---------- Maße ---------- */
  const PX = 1.5;
  const tiefeY = y => 1 + 0.35 * Math.max(0, Math.min(1, (y - 416) / 584));
  const tiefe = d => K[d.id].art === 'wand' ? 1 : tiefeY(d.y);
  function masz(b, h, w, t) { const s = PX * t; return w ? [w * s, w * s / asp(b)] : [h * s * asp(b), h * s]; }
  function gr(d) { const f = K[d.id]; return masz(f.b, f.h, f.w, tiefe(d)); }
  function fussVon(d) { const [w] = gr(d), f = FUSS[K[d.id].b] || [0, 1]; const l = d.flip ? 1 - f[1] : f[0], r = d.flip ? 1 - f[0] : f[1]; return [d.x - w / 2 + l * w, d.x - w / 2 + r * w]; }
  const eng = (b, p) => { const dx = (b[2] - b[0]) * p; return [b[0] + dx, b[1], b[2] - dx, b[3]]; };
  function box(d) { const [w, h] = gr(d); return [d.x - w / 2, d.y - h, d.x + w / 2, d.y]; }
  function stufeBild(st, id, s) { return FEST[id].stufen[s - 1]; }
  function festMasz(st, id, s) { const f = FEST[id], x = stufeBild(st, id, s || st.stufe[id]); return masz(x.b, x.h, x.w, f.wand ? 1 : tiefeY(f.y)); }
  function festBox(st, id) { const f = FEST[id], [w, h] = festMasz(st, id); return [f.x - w / 2, f.y - h, f.x + w / 2, f.y]; }
  function hindernisse(st, o, art) {
    const l = ((HINDERNIS[o] || {})[art] || []).slice();
    Object.entries(FEST).forEach(([id, f]) => {
      if (f.ort !== o || (o === 'lager' && !(H && H.offen && H.offen('lager')))) return; const b = festBox(st, id);
      if (f.wand) { if (art === 'wand') l.push(b); else if (id === 'tuer') l.push([b[0], 400, b[2], 560]); return; }   /* vor der Tür bleibt der Weg frei */
      if (art !== 'wand') l.push(id === 'kasse' ? [b[0], b[1], 1800, 1000] : b);
    });
    if (o === 'raum1' && art !== 'wand') l.push([1180, 640, 1800, 1000]); /* Platz für das Monster hinter der Kasse */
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
      const orte = f.art === 'lager' ? ['lager'].filter(o => offenFn(o)) : ['raum1'].concat(offenFn('raum2') ? ['raum2'] : []);
      while (fehlt > 0 && orte.length) {
        let ok = false;
        for (const o of orte) { const d = { k: st.nr++, id: f.id, ort: o, x: 800, y: 700 }; st.dinge.push(d); if (freierPlatz(d, st)) { ok = true; n++; break; } st.dinge.pop(); }
        if (!ok) break; fehlt--;
      }
    });
    return n;
  }

  /* ---------- Zeichnen ---------- */
  const farbeVon = (liste, id) => (liste.find(x => x[0] === id) || liste[0])[1];
  function szeneHTML(st, o, opt) {
    opt = opt || {};
    const v = o !== 'lager';
    let h = `<img class="pv-bg" src="${B}${o}.webp" alt="">`;
    if (v && st.wand !== 'creme') h += `<img class="pv-bg" src="${B}${o}-wand-${st.wand}.webp" alt="">`;
    if (v && st.boden !== 'grau') h += `<img class="pv-bg" src="${B}${o}-boden-${st.boden}.webp" alt="">`;
    if (o === 'raum1') h += `<div class="pv-monster" style="left:${MON.x}px;top:${MON.y}px;z-index:790">${(H && H.monster && H.monster()) || ''}</div>`;
    Object.entries(FEST).forEach(([id, f]) => { if (f.ort === o) h += festHTML(st, id, opt.still); });
    if (!opt.still) Object.entries(BEREICH).forEach(([a, b]) => { if ((a === 'lager') === !v) h += `<div class="pv-zone" data-zone="${a}" style="left:${b.x0}px;top:${a === 'wand' ? b.y0 - 110 : b.y0 - 40}px;width:${b.x1 - b.x0}px;height:${b.y1 - b.y0 + (a === 'wand' ? 110 : 40)}px"></div>`; });
    st.dinge.filter(d => d.ort === o).forEach(d => {
      const f = K[d.id], [w, hh] = gr(d), z = zVon(d, o);
      const istAkt = !opt.still && akt && akt.k === d.k;
      h += `<div class="pv-ding${d.flip ? ' flip' : ''}${istAkt ? ' aktiv' + (frei(d) ? '' : ' rot') : ''}" data-k="${d.k}" style="left:${d.x}px;top:${d.y}px;width:${Math.round(w)}px;height:${Math.round(hh)}px;z-index:${z}"><img src="${B}${f.b}.webp" alt="" draggable="false"></div>`;
    });
    if (opt.kunde) h += `<div class="pv-kunde" style="left:1150px;top:985px;z-index:880">${opt.kunde}</div>`;
    return h;
  }
  function zVon(d, o) { const f = K[d.id]; return f.art === 'wand' ? 50 : f.flach ? 60 : Math.round(d.y) - 200 + (o === 'raum1' && d.y > 930 && d.x > 1150 ? 300 : 0); }
  function festHTML(st, id, still) {
    const f = FEST[id], probe = !still && akt && akt.fest === id ? akt.zeige : st.stufe[id], s = stufeBild(st, id, probe);
    const [w, h] = festMasz(st, id, probe);
    const z = id === 'kasse' ? 820 : id === 'schild' ? 40 : id === 'wagen' ? 35 : 30;
    let t = `<div class="pv-fest${!still && akt && akt.fest === id ? ' aktiv' : ''}" data-fest="${id}" style="left:${f.x}px;top:${f.y}px;width:${w}px;height:${h}px;z-index:${z}"><img src="${B}${s.b}.webp" alt="" draggable="false"></div>`;
    if (id === 'schild') {
      const name = (H && H.name && H.name()) || 'Mein Laden';
      const fs = Math.round(Math.min(h * 0.42, w * (probe === 1 ? 0.075 : 0.065) * 13 / Math.max(8, name.length)));
      const stil = [`font-size:${fs}px;color:#5a3a1e`, `font-size:${fs}px;color:#0f766e`, `font-size:${fs}px;color:#fff8c4;text-shadow:0 0 10px #5eead4,0 0 22px #14b8a6`][probe - 1];
      t += `<div class="pv-schildname" style="left:${f.x + (probe > 1 ? w * 0.08 : 0)}px;top:${f.y - h * 0.5}px;z-index:41;${stil}">${esc(name)}</div>`;
    }
    const naechste = f.stufen[st.stufe[id]];
    if (!still && naechste && coins() >= naechste.p && offen(f.ort) && !(akt && akt.fest === id)) t += `<button class="pv-pfeil" data-pfeil="${id}" style="left:${Math.min(1740, f.x + w / 2 - 30)}px;top:${Math.max(60, Math.min(900, f.y - h + 40))}px" aria-label="${f.n} verbessern">⬆</button>`;
    return t;
  }
  function zeichne() {
    if (!W) return;
    const g = ort !== 'lager';
    let h = szeneHTML(S, ort);
    const o = ORTE.find(x => x.id === ort);
    if (!offen(ort)) h += `<div class="pv-zu"><b>${o.n}</b><span>${ausbauFrage ? 'Für ' + fmt(o.preis) + ' Prozent-Coins ausbauen?' : 'Ausbau: ' + fmt(o.preis) + ' Prozent-Coins'}</span>`
      + (ausbauFrage ? '<div><button data-pv="ausbauJa">✓ Ja</button><button class="nein" data-pv="ausbauNein">✕</button></div>' : '<button data-pv="ausbau">Ausbauen</button>') + '</div>';
    h += '<div class="pv-blase" id="pvBlase" hidden></div>';
    $('pvSzene').innerHTML = h;
    $('pvBuehne').classList.toggle('lager', !g);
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
    const v = o !== 'lager', y = y0 + 416 * kk;
    const ob = v ? farbeVon(WAENDE, st.wand) : '#d6d1d3', un = v ? farbeVon(BOEDEN, st.boden) : '#bdb5b3';
    bu.style.background = `linear-gradient(${ob} 0 ${y}px, ${un} ${y}px)`;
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
      w.innerHTML = `<span class="pv-werk-t">${farbProbe.art === 'wand' ? 'Neue Wand' : 'Neuer Boden'}</span><button class="ja" data-pv="farbeJa">✓ ${farbProbe.preis ? fmtC(farbProbe.preis) : ''}</button><button data-pv="farbeZurueck" aria-label="Andere Farbe">🎨</button><button data-pv="farbeNein" aria-label="Abbrechen">✕</button>`;
      w.style.left = (bu.left + bu.width / 2) + 'px'; w.style.top = (bu.top + 64) + 'px';
      document.body.append(w); return;
    }
    if (!akt || zug) return;
    if (akt.fest) {
      const f = FEST[akt.fest], el = W.querySelector(`.pv-fest[data-fest="${akt.fest}"]`); if (!el) return;
      const st = S.stufe[akt.fest], max = st >= f.stufen.length, w = document.createElement('div'); w.className = 'pv-werk';
      const gold = '';
      if (!max) { const n = f.stufen[st], genug = coins() >= n.p; w.innerHTML = `<button class="ja${genug ? '' : ' aus'}" data-pv="verbessern">⬆ Stufe ${st + 1} · ${fmtC(n.p)}</button>${f.extra ? `<span class="klein">${f.extra}</span>` : ''}${gold}<button data-pv="festAb" aria-label="Abbrechen">✕</button>`; }
      else w.innerHTML = `<span class="pv-werk-t">Höchste Stufe</span>${gold}<button data-pv="festAb" aria-label="Schließen">✕</button>`;
      return setzeLeiste(w, el);
    }
    const d = S.dinge.find(x => x.k === akt.k), el = W.querySelector(`.pv-ding[data-k="${akt.k}"]`); if (!d || !el) return;
    const f = K[d.id], ok = frei(d), kauf = akt.neu && hat(d.id) <= imRaum(d.id);
    const w = document.createElement('div'); w.className = 'pv-werk';
    w.innerHTML = `<button class="ja${ok ? '' : ' aus'}" data-pv="ok">✓ ${kauf ? fmtC(f.p) : ''}</button><button data-pv="flip" aria-label="Spiegeln">↔</button>`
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
      if (!H.zahle(f.p, 'Laden: ' + f.n)) { wackel(); toast('Dafür fehlen dir noch Prozent-Coins.'); return; }
      S.besitz[d.id] = hat(d.id) + 1;
    }
    akt = null; speichern(); zeichne(); neu(d.k); freu();
  }
  function verbessern() {
    const id = akt.fest, f = FEST[id], n = f.stufen[S.stufe[id]];
    if (!H.zahle(n.p, 'Laden: ' + f.n + ' Stufe ' + (S.stufe[id] + 1))) { wackel(); toast('Dafür fehlen dir noch ' + fmt(n.p - coins()) + ' Prozent-Coins.'); return; }
    S.stufe[id]++; akt = null; speichern(); zeichne();
    const el = W.querySelector(`.pv-fest[data-fest="${id}"]`); if (el) el.classList.add('neu');
    if (id === 'tuer') toast('Neue Tür! Jetzt bekommst du jeden Tag einen vollen Schicht-Bonus mehr.');
    else toast('Toll! Ab jetzt zahlen deine Kunden mehr Prozent-Coins.');
    freu();
  }
  function neu(kk) { const el = W.querySelector(`.pv-ding[data-k="${kk}"]`); if (el) el.classList.add('neu'); }

  /* ---------- Laden ---------- */
  function status(id) { const f = K[id]; if (hat(id) > imRaum(id)) return 'frei'; if (hat(id) >= (f.max || 1)) return 'voll'; if (f.pass) return 'pass'; return coins() >= f.p ? 'kaufen' : 'teuer'; }
  function farbeZurueck() { if (farbProbe) { S[farbProbe.art] = farbProbe.alt; farbProbe = null; } }
  function oeffneLaden(art) {
    abbrechen(); farbeZurueck(); ladenOffen = art;
    if (art === 'laden') tab = ort !== 'lager' ? (tab === 'lager' ? 'boden' : tab) : 'lager';
    zeichne(); $('pvLadenBox').hidden = false;
  }
  function schliesseLaden() { farbeZurueck(); ladenOffen = false; $('pvLadenBox').hidden = true; zeichne(); }
  function laden() {
    if (ladenOffen === 'farben') {
      $('pvLadenT').textContent = 'Farben'; $('pvTabs').innerHTML = '';
      const kl2 = (liste, aktiv, art) => liste.map(([id, c, preis]) => `<button class="pv-klecks" data-pv="farbe" data-v="${art}:${id}" aria-pressed="${aktiv === id}" aria-label="${id}" style="background:${c}"><small>${S.farben[id] ? '✓' : fmtC(preis)}</small></button>`).join('');
      const kl = (liste, aktiv, art) => ['h', 'k'].map(g => `<div class="pv-reihe"><span class="art">${g === 'h' ? 'hell' : 'kräftig'}</span>${kl2(liste.filter(x => x[3] === g), aktiv, art)}</div>`).join('');
      $('pvRaster').innerHTML = `<div class="pv-farben"><h3>Wand</h3>${kl(WAENDE, S.wand, 'wand')}<h3>Boden</h3>${kl(BOEDEN, S.boden, 'boden')}<p class="pv-leer">Tippe auf eine Farbe. Du siehst sie dann im Raum.</p></div>`;
      return;
    }
    $('pvLadenT').textContent = 'Laden';
    $('pvTabs').innerHTML = TABS.map(([id, em, n]) => `<button data-pv="tab" data-v="${id}" aria-selected="${tab === id}"><span>${em}</span>${n}</button>`).join('');
    const liste = tab === 'meine' ? KATALOG.filter(f => hat(f.id) > imRaum(f.id)) : KATALOG.filter(f => f.art === tab);
    $('pvRaster').innerHTML = liste.map(f => {
      const st = status(f.id), max = f.max || 1;
      const preis = st === 'frei' ? '✓ ' + (hat(f.id) - imRaum(f.id)) + ' frei' : st === 'voll' ? '✓ steht' : st === 'pass' ? '⭐ Pass' : st === 'teuer' ? 'noch ' + fmtC(f.p - coins()) : fmtC(f.p);
      return `<button class="pv-karte${hat(f.id) ? ' hat' : ''}${st === 'teuer' || st === 'voll' || st === 'pass' ? ' teuer' : ''}" data-pv="karte" data-v="${f.id}">${max > 1 ? `<span class="zahl">${hat(f.id)}/${max}</span>` : ''}<span class="em"><img src="${B}${f.b}.webp" alt=""></span><b>${f.n}</b><span class="preis">${preis}</span></button>`;
    }).join('') || '<p class="pv-leer">Hier ist noch nichts. Alles, was du hast, steht schon im Raum.</p>';
  }
  function nimm(id) {
    const f = K[id], st = status(id);
    if (st === 'teuer') { wackel(); return toast('Dafür fehlen dir noch ' + fmt(f.p - coins()) + ' Prozent-Coins. Verdiene sie mit einer Schicht.'); }
    if (st === 'voll') return toast(f.max > 1 ? 'Du hast schon ' + f.max + ' davon.' : 'Das steht schon im Raum.');
    let o = ort;
    if (f.art === 'lager') o = offen('lager') ? 'lager' : null;
    else if (o === 'lager') o = 'raum1';
    if (!o) return toast('Das gehört ins Lager. Bau zuerst das Lager aus.');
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
    if (ort === 'lager') ort = 'raum1'; ladenOffen = false; $('pvLadenBox').hidden = true; $('pvToast').hidden = true; zeichne();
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
    el.style.zIndex = zVon(d, ort);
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
  const LOB = ['Schön!', 'Das gefällt mir!', 'Super!', 'Toll!'];
  function sag(t, x, y, ms) { const b = $('pvBlase'); if (!b) return; b.textContent = t; b.style.left = x + 'px'; b.style.top = y + 'px'; b.hidden = false; clearTimeout(sagT); sagT = setTimeout(() => { b.hidden = true; }, ms || 1800); }
  function freu() { const m = W && W.querySelector('.pv-monster'); if (m) { m.classList.remove('hops'); void m.offsetWidth; m.classList.add('hops'); sag(LOB[Math.floor(Math.random() * LOB.length)], MON.x, MON.y - 230); } else sag(LOB[0], 900, 400); }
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
    verbessern, festAb: () => { abbrechen(); zeichne(); },
    ok: bestaetigen,
    flip: () => { const d = S.dinge.find(x => akt && x.k === akt.k); if (d) d.flip = !d.flip; zeichne(); },
    weg: () => { const d = S.dinge.find(x => akt && x.k === akt.k); if (!d) return; S.dinge = S.dinge.filter(x => x.k !== d.k); akt = null; speichern(); zeichne(); toast('Liegt jetzt bei „Meine Sachen“ im Laden.'); },
    ab: () => { abbrechen(); zeichne(); },
    karte: nimm, tab: v => { tab = v; laden(); },
    farbe: v => { const [art, id] = v.split(':'); farbe(art, id); },
    farbeJa: () => {
      const p = farbProbe; if (!p) return;
      if (p.preis && !H.zahle(p.preis, 'Laden: ' + (p.art === 'wand' ? 'Wandfarbe' : 'Bodenfarbe'))) { wackel(); toast('Dafür fehlen dir noch Prozent-Coins.'); S[p.art] = p.alt; farbProbe = null; return zeichne(); }
      S.farben[p.id] = 1; farbProbe = null; speichern(); zeichne(); freu();
    },
    farbeNein: () => { farbeZurueck(); zeichne(); }, farbeZurueck: () => { farbeZurueck(); oeffneLaden('farben'); },
    ort: v => { abbrechen(); farbeZurueck(); ausbauFrage = false; ort = v; zeichne(); },
    ausbau: () => { ausbauFrage = true; zeichne(); }, ausbauNein: () => { ausbauFrage = false; zeichne(); },
    ausbauJa: () => {
      const x = ORTE.find(y => y.id === ort); ausbauFrage = false;
      if (!H.ausbauen(x.id, x.preis, x.n)) { wackel(); toast('Dir fehlen noch ' + fmt(x.preis - coins()) + ' Prozent-Coins.'); return zeichne(); }
      zeichne(); sag(x.id === 'lager' ? 'Juhu, ein Lager! Hier parkt dein Lieferwagen.' : 'Juhu, mehr Platz!', 900, 450);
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
    if (opt.ort) ort = opt.ort; if (!ORTE.some(x => x.id === ort)) ort = 'raum1';
    el.classList.add('pv-wurzel'); el.classList.toggle('edit', edit); el.innerHTML = GERUEST;
    el.addEventListener('click', klick); document.addEventListener('click', klickDraussen);
    const sz = $('pvSzene'); sz.addEventListener('pointerdown', runter); sz.addEventListener('pointermove', bewegen); sz.addEventListener('pointerup', hoch); sz.addEventListener('pointercancel', hoch);
    if (window.ResizeObserver) { ro = new ResizeObserver(groesse); ro.observe($('pvBuehne')); } else addEventListener('resize', groesse);
    zeichne(); groesse();
    if (opt.sag && !edit && ort === 'raum1') setTimeout(() => sag(opt.sag, MON.x, MON.y - 230, 3800), 300);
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
  /* Nur ansehen (z. B. am Ende einer Schicht). o: {plus, kunde} */
  function bild(el, host, o) {
    o = o || {}; const alt = H; H = host; const st = host.stand(), wo = 'raum1';
    el.innerHTML = `<div class="pv-buehne still"><div class="pv-szene">${szeneHTML(st, wo, { still: true, kunde: o.kunde })}${o.plus ? `<div class="pv-plus" style="left:1180px;top:560px">+${esc(o.plus)}</div>` : ''}</div></div>`;
    const bu = el.querySelector('.pv-buehne'), sz = el.querySelector('.pv-szene');
    const neuMass = () => { const [kk, x0, y0] = masse(bu, sz); randFarben(bu, st, wo, kk, x0, y0); };
    requestAnimationFrame(neuMass); setTimeout(neuMass, 60);
    const m = el.querySelector('.pv-monster'); if (m) m.classList.add('hops');
    H = alt || host;
  }
  /* Bonus der Verbesserungen: +5 % je Stufe über 1 bei Kasse, Schild und Lieferwagen; die Tür gibt je Stufe einen vollen Schicht-Bonus pro Tag */
  const faktor = st => 1 + 0.05 * ['kasse', 'schild', 'wagen'].reduce((s, id) => s + Math.max(0, (st.stufe[id] || 1) - 1), 0);
  const volleBoni = st => (st && st.stufe && st.stufe.tuer) || 1;

  window.PLVorn = { zeige, zu, bild, leer, ausfuellen, aufstellen, faktor, volleBoni, KATALOG, K, FEST, WAENDE, BOEDEN, ORTE, B, offenIst: () => !!W };
})();
