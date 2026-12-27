// Prozent-Laden – Mein Laden: Raum, Möbel (von Claude gezeichnet), Gegenstände (Bilder von ChatGPT), Kunden.
// Nur Daten und Zeichnungen. Kaufen, Einrichten und die Schicht steuert welt.js mit kern/einrichten.js.
// Raum „Heller Laden mit Holztür“ (1448 × 1086), Boden 8 × 8 Fliesen à 80 cm. Ecken: B hinten, L links vorn, R rechts vorn.
(function () {
  'use strict';
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0')).join(''); };
  const farbe = c => ({ o: c, l: shade(c, 0.78), r: shade(c, 0.9) });
  const NAVY = '#2B3A55', HOLZ = '#D9B98C', WEISS = '#F1F5F9', METALL = '#94A3B8', DUNKEL = '#1F2933', BLAU = '#3D5AFE', TUERKIS = '#14B8A6', ORANGE = '#F59E0B';

  const RAUM = {
    bild: 'bilder/laden-raum.webp', bw: 1448, bh: 1086, B: [716.9, 449.1], L: [35.9, 729.2], R: [1404.4, 728.7], nu: 8, nv: 8, hoehe: 108,
    // Vor der Tür (rechte Wand, hinten rechts) bleibt der Weg frei.
    gesperrt: [[0, 5], [0, 6], [0, 7], [1, 5], [1, 6], [1, 7]],
    titel: 'Dein Laden'
  };

  /* Vergrößerter Laden (5000 Prozent-Coins): der zweite Raum hängt rechts an, ohne Zwischenwand. Ein Bild aus beiden ChatGPT-Räumen
     (zusammengesetzt am 22.12.2026), 8 × 16 Felder, Ecken B und L wie im kleinen Laden. */
  const GROSS = Object.assign({}, RAUM, { bild: 'bilder/laden-gross.webp', bw: 2135, bh: 1366, R: [2091.9, 1008.3], nv: 16, gross: true, titel: 'Dein großer Laden' });

  /* Ausrichtung: s läuft entlang der langen Seite, t in die Tiefe (t = 1 ist die offene Seite zum Raum). */
  function ort(z) {
    const langV = z.dv >= z.du, S = langV ? z.dv : z.du, T = langV ? z.du : z.dv;
    const Q = (s0, s1, t0, t1, z0, z1, f) => langV ? z.quader(z.u0 + t0, z.u0 + t1, z.v0 + s0, z.v0 + s1, z0, z1, f) : z.quader(z.u0 + s0, z.u0 + s1, z.v0 + t0, z.v0 + t1, z0, z1, f);
    const wand = (tt, s0, s1, z0, z1, fill, x) => langV ? z.seiteU(z.u0 + tt, z.v0 + s0, z.v0 + s1, z0, z1, fill, x) : z.seiteV(z.v0 + tt, z.u0 + s0, z.u0 + s1, z0, z1, fill, x);
    const offen = (s0, s1, z0, z1, fill, x) => wand(T, s0, s1, z0, z1, fill, x);
    const pkt = (s, t, h) => langV ? z.P(z.u0 + t, z.v0 + s, h) : z.P(z.u0 + s, z.v0 + t, h);
    return { langV, S, T, Q, offen, wand, pkt };
  }
  const WAREN_F = ['#F59E0B', '#14B8A6', '#3D5AFE', '#EF4444', '#A855F7', '#22C55E', '#F97316', '#0EA5E9'];
  function waren(o, s0, s1, z0, art, nr) {   // kleine Kartons, Dosen oder Geräte auf einem Regalboden
    let s = '', i = 0;
    for (let x = s0 + 0.08; x < s1 - 0.2; x += 0.3) {
      const c = WAREN_F[(nr * 3 + i++) % WAREN_F.length], h = art === 'tech' ? 0.34 : 0.2 + ((i + nr) % 3) * 0.06;
      if (art === 'tech') s += o.Q(x, x + 0.24, 0.35, 0.5, z0, z0 + h, { o: '#334155', l: '#1E293B', r: '#0F172A' }) + o.wand(0.5, x + 0.02, x + 0.22, z0 + 0.04, z0 + h - 0.04, i % 2 ? '#60A5FA' : '#38BDF8');
      else s += o.Q(x, x + 0.22, 0.25, 0.7, z0, z0 + h, farbe(c));
    }
    return s;
  }
  function regal(z, art) {
    const o = ort(z), S = o.S, f = farbe(NAVY), h = farbe(HOLZ);
    let s = o.Q(0, S, 0, 0.08, 0, 2.3, f) + o.Q(0, 0.07, 0, 0.95, 0, 2.3, f);
    [0.12, 0.68, 1.24, 1.8].forEach((zz, i) => { s += o.Q(0.07, S - 0.07, 0.04, 0.95, zz, zz + 0.07, h) + waren(o, 0.07, S - 0.07, zz + 0.07, art, i); });
    s += o.Q(0.07, S - 0.07, 0.04, 0.95, 2.22, 2.3, f) + o.Q(S - 0.07, S, 0, 0.95, 0, 2.3, f);
    return s;
  }
  const KATALOG = {
    kasse: { n: 'Kasse', fp: [2, 1], svg: z => {
      const o = ort(z), S = o.S, f = farbe(NAVY), h = farbe(HOLZ);
      return o.Q(0.04, S - 0.04, 0.06, 0.94, 0, 1.22, f) + o.offen(0.04, S - 0.04, 0.82, 0.9, BLAU)
        + o.Q(0, S, 0, 1, 1.22, 1.3, h)
        + o.Q(S - 0.85, S - 0.2, 0.2, 0.7, 1.3, 1.42, { o: '#475569', l: '#334155', r: '#3F4B5E' })
        + o.Q(S - 0.8, S - 0.25, 0.22, 0.32, 1.42, 1.86, { o: '#334155', l: '#1E293B', r: '#273449' })
        + o.wand(0.32, S - 0.76, S - 0.29, 1.48, 1.8, '#60A5FA')   // Bildschirm zur offenen Seite
        + o.Q(0.25, 0.75, 0.3, 0.7, 1.3, 1.36, { o: '#E2E8F0', l: '#CBD5E1', r: '#D7DEE8' });
    } },
    regal: { n: 'Wandregal', fp: [2, 1], svg: z => regal(z, 'kartons') },
    tech: { n: 'Technik-Regal', fp: [2, 1], svg: z => regal(z, 'tech') },
    theke: { n: 'Vitrine', fp: [2, 1], svg: z => {
      const o = ort(z), S = o.S, h = farbe(HOLZ);
      let s = o.Q(0, S, 0, 1, 0, 0.62, h);
      for (let x = 0.2, i = 0; x < S - 0.3; x += 0.45, i++) s += o.Q(x, x + 0.28, 0.35, 0.65, 0.62, 0.78, farbe(WAREN_F[(i * 2 + 1) % 8]));
      s += o.Q(0, S, 0, 1, 0.62, 1.25, { o: 'rgba(191,219,254,.35)', l: 'rgba(147,197,253,.32)', r: 'rgba(165,205,250,.3)', s: 'rgba(30,58,138,.55)' });
      return s + o.Q(0, S, 0, 1, 1.25, 1.3, farbe(NAVY));
    } },
    kuehl: { n: 'Tiefkühltruhe', fp: [2, 1], svg: z => {
      const o = ort(z), S = o.S;
      let s = o.Q(0, S, 0, 1, 0, 0.95, farbe(WEISS)) + o.offen(0.05, S - 0.05, 0.12, 0.2, TUERKIS);
      for (let x = 0.15, i = 0; x < S - 0.25; x += 0.32, i++) s += o.Q(x, x + 0.22, 0.2, 0.8, 0.95, 1.0, farbe(['#38BDF8', '#F472B6', '#FDE68A', '#A7F3D0'][i % 4]));
      return s + o.Q(0, S, 0, 1, 1.0, 1.06, { o: 'rgba(186,230,253,.55)', l: '#CBD5E1', r: '#DDE3EA' });
    } },
    getraenke: { n: 'Getränke-Kühlschrank', fp: [2, 1], svg: z => {
      const o = ort(z), S = o.S;
      let s = o.Q(0, S, 0, 1, 0, 2.35, farbe(DUNKEL));
      s += o.offen(0.08, S - 0.08, 0.12, 2.22, '#0B1220');
      [0.3, 0.85, 1.4, 1.95].forEach((zz, j) => { for (let x = 0.14, i = 0; x < S - 0.12; x += 0.15, i++) s += o.offen(x, x + 0.09, zz - 0.15, zz + 0.2, ['#22C55E', '#EF4444', '#F59E0B', '#38BDF8'][(i + j) % 4]); s += o.offen(0.08, S - 0.08, zz - 0.17, zz - 0.14, '#64748B'); });
      return s + o.offen(0.08, S - 0.08, 0.12, 2.22, 'rgba(186,230,253,.22)', 'stroke="#94A3B8" stroke-width="3"');
    } },
    tisch: { n: 'Tisch', fp: [1, 1], svg: z => {
      const o = ort(z), m = farbe(DUNKEL);
      let s = o.Q(0.12, 0.2, 0.12, 0.2, 0, 0.86, m) + o.Q(0.8, 0.88, 0.12, 0.2, 0, 0.86, m) + o.Q(0.12, 0.2, 0.8, 0.88, 0, 0.86, m) + o.Q(0.8, 0.88, 0.8, 0.88, 0, 0.86, m);
      s += o.Q(0.06, 0.94, 0.06, 0.94, 0.86, 0.94, farbe(HOLZ));
      return s + o.Q(0.25, 0.6, 0.25, 0.6, 0.94, 1.02, farbe('#60A5FA')) + o.Q(0.27, 0.58, 0.27, 0.58, 1.02, 1.08, farbe('#F8FAFC')) + o.Q(0.55, 0.8, 0.5, 0.78, 0.94, 1.12, farbe(ORANGE));
    } },
    bank: { n: 'Bank', fp: [2, 1], svg: z => {
      const o = ort(z), S = o.S, m = farbe(DUNKEL);
      return o.Q(0.15, 0.25, 0.3, 0.7, 0, 0.5, m) + o.Q(S - 0.25, S - 0.15, 0.3, 0.7, 0, 0.5, m) + o.Q(0.05, S - 0.05, 0.25, 0.75, 0.5, 0.6, farbe(HOLZ));
    } },
    lampe: { n: 'Stehlampe', fp: [1, 1], svg: z => {
      const o = ort(z), c = o.pkt(0.5, 0.5, 2.15);
      return o.Q(0.32, 0.68, 0.32, 0.68, 0, 0.05, farbe(DUNKEL)) + o.Q(0.46, 0.54, 0.46, 0.54, 0.05, 2.0, farbe(DUNKEL))
        + '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + (c[1] + 40).toFixed(1) + '" rx="70" ry="34" fill="#FEF3C7" opacity=".5"/>'
        + o.Q(0.28, 0.72, 0.28, 0.72, 1.95, 2.3, { o: '#FFF7D6', l: '#FDE68A', r: '#FCEFB4' });
    } },
    teppich: { n: 'Teppich', fp: [2, 2], boden: true, svg: z => z.flaeche(z.u0 + 0.05, z.u1 - 0.05, z.v0 + 0.05, z.v1 - 0.05, 0.01, '#1E2A78') + z.flaeche(z.u0 + 0.2, z.u1 - 0.2, z.v0 + 0.2, z.v1 - 0.2, 0.012, '#3D5AFE')
        + z.flaeche(z.u0 + 0.35, z.u1 - 0.35, z.v0 + 0.35, z.v1 - 0.35, 0.014, 'none', 'stroke="#C7D2FE" stroke-width="3"') },
    aufsteller: { n: 'Aufsteller', fp: [1, 1], svg: z => {
      const o = ort(z), A = o.pkt(0.15, 0.62, 0), Bp = o.pkt(0.85, 0.62, 0), C = o.pkt(0.85, 0.48, 1.15), D = o.pkt(0.15, 0.48, 1.15);
      const ux = (Bp[0] - A[0]) / 100, uy = (Bp[1] - A[1]) / 100, vx = (D[0] - A[0]) / 100, vy = (D[1] - A[1]) / 100;
      return o.Q(0.15, 0.85, 0.3, 0.5, 0, 1.15, farbe('#475569'))
        + '<polygon points="' + [A, Bp, C, D].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="' + DUNKEL + '" stroke="' + HOLZ + '" stroke-width="5" stroke-linejoin="round"/>'
        + '<g transform="matrix(' + [ux, uy, vx, vy, A[0], A[1]].map(x => x.toFixed(3)).join(' ') + ')"><g fill="none" stroke="#FDE68A" stroke-width="8" stroke-linecap="round"><path d="M22 22L78 82"/><circle cx="30" cy="70" r="10"/><circle cx="70" cy="34" r="10"/></g></g>';
    } },
    kartons: { n: 'Kartonstapel', fp: [1, 1], svg: z => {
      const o = ort(z), K = farbe('#C8A06A');
      return o.Q(0.1, 0.9, 0.15, 0.85, 0, 0.42, K) + o.Q(0.15, 0.75, 0.2, 0.75, 0.42, 0.8, farbe('#D4AE78')) + o.Q(0.25, 0.65, 0.3, 0.7, 0.8, 1.1, K)
        + o.offen(0.45, 0.52, 0, 0.42, '#A8834F');
    } },
    eimer: { n: 'Mülleimer', fp: [1, 1], svg: z => { const o = ort(z); return o.Q(0.32, 0.68, 0.32, 0.68, 0, 0.72, farbe('#475569')) + o.Q(0.29, 0.71, 0.29, 0.71, 0.72, 0.78, farbe('#334155')); } },
    hocker: { n: 'Hocker', fp: [1, 1], svg: z => {
      const o = ort(z), m = farbe(DUNKEL);
      return o.Q(0.3, 0.36, 0.3, 0.36, 0, 0.6, m) + o.Q(0.64, 0.7, 0.3, 0.36, 0, 0.6, m) + o.Q(0.3, 0.36, 0.64, 0.7, 0, 0.6, m) + o.Q(0.64, 0.7, 0.64, 0.7, 0, 0.6, m) + o.Q(0.25, 0.75, 0.25, 0.75, 0.6, 0.68, farbe(ORANGE));
    } },
    korb: { n: 'Wühlkorb', fp: [1, 1], svg: z => {
      const o = ort(z);
      let s = o.Q(0.1, 0.9, 0.1, 0.9, 0, 0.12, farbe('#64748B'));
      for (let i = 0; i < 6; i++) s += o.Q(0.15 + (i % 3) * 0.24, 0.35 + (i % 3) * 0.24, 0.2 + Math.floor(i / 3) * 0.32, 0.5 + Math.floor(i / 3) * 0.32, 0.4, 0.62 + (i % 2) * 0.06, farbe(WAREN_F[i]));
      s += o.Q(0.1, 0.9, 0.1, 0.9, 0.12, 0.72, { o: 'rgba(148,163,184,.12)', l: 'rgba(100,116,139,.35)', r: 'rgba(120,136,159,.3)', s: '#475569' });
      return s + o.Q(0.46, 0.52, 0.46, 0.52, 0.72, 1.45, farbe(DUNKEL)) + o.Q(0.3, 0.7, 0.47, 0.51, 1.2, 1.55, farbe('#EF4444'));
    } },
    spiegel: { n: 'Standspiegel', fp: [1, 1], svg: z => {
      const o = ort(z);
      return o.Q(0.15, 0.85, 0.35, 0.5, 0, 0.08, farbe(DUNKEL)) + o.Q(0.2, 0.8, 0.4, 0.48, 0.08, 1.95, farbe(HOLZ)) + o.wand(0.48, 0.26, 0.74, 0.16, 1.87, '#DBEAFE') + o.wand(0.481, 0.3, 0.42, 0.9, 1.7, 'rgba(255,255,255,.7)');
    } },
    sofa: { n: 'Sofa', fp: [2, 1], svg: z => {
      const o = ort(z), S = o.S, c = farbe('#3D5AFE'), d = farbe('#2F48D6');
      return o.Q(0, S, 0, 1, 0, 0.42, d) + o.Q(0, S, 0, 0.3, 0.42, 1.0, c) + o.Q(0.12, S / 2, 0.3, 0.95, 0.42, 0.58, c) + o.Q(S / 2, S - 0.12, 0.3, 0.95, 0.42, 0.58, c)
        + o.Q(0, 0.14, 0, 1, 0.42, 0.78, d) + o.Q(S - 0.14, S, 0, 1, 0.42, 0.78, d) + o.Q(0.4, 0.75, 0.3, 0.42, 0.58, 0.88, farbe(ORANGE));
    } },
    info: { n: 'Info-Bildschirm', fp: [1, 1], svg: z => {
      const o = ort(z);
      return o.Q(0.25, 0.75, 0.3, 0.6, 0, 0.06, farbe(DUNKEL)) + o.Q(0.3, 0.7, 0.38, 0.55, 0.06, 1.95, farbe('#334155')) + o.wand(0.55, 0.34, 0.66, 0.35, 1.85, '#1E3A8A')
        + o.wand(0.551, 0.38, 0.62, 1.2, 1.7, '#60A5FA') + o.wand(0.551, 0.38, 0.62, 0.6, 1.0, '#F59E0B');
    } },
    baum: { n: 'Weihnachtsbaum', fp: [1, 1], svg: z => {
      const o = ort(z), f = o.pkt(0.5, 0.5, 0), y = f[1], x = f[0];
      const tri = (b, t, w) => '<polygon points="' + (x - w) + ',' + (y - b) + ' ' + (x + w) + ',' + (y - b) + ' ' + x + ',' + (y - t) + '" fill="#15803D" stroke="#14532D" stroke-width="2" stroke-linejoin="round"/>';
      let s = o.Q(0.35, 0.65, 0.35, 0.65, 0, 0.2, farbe('#B45309')) + o.Q(0.44, 0.56, 0.44, 0.56, 0.2, 0.4, farbe('#78350F')) + tri(40, 130, 62) + tri(95, 180, 50) + tri(145, 225, 36);
      [[-30, 60, '#EF4444'], [25, 75, '#F59E0B'], [-15, 115, '#3D5AFE'], [20, 140, '#EF4444'], [-8, 170, '#F59E0B']].forEach(([dx, dy, c]) => { s += '<circle cx="' + (x + dx) + '" cy="' + (y - dy) + '" r="7" fill="' + c + '"/>'; });
      return s + '<polygon points="' + x + ',' + (y - 244) + ' ' + (x + 7) + ',' + (y - 230) + ' ' + (x - 7) + ',' + (y - 230) + '" fill="#FACC15"/>';
    } },
    pflanze: { n: 'Pflanze', fp: [1, 1], bild: { src: 'bilder/pl-pflanze.webp', x0: 271, x1: 752, yb: 964, breite: 0.62, r0: 0 } },
    wagen: { n: 'Einkaufswagen', fp: [1, 1], bild: { src: 'bilder/pl-einkaufswagen.webp', x0: 215, x1: 810, yb: 964, breite: 1.0, r0: 0 } },
    kleider: { n: 'Kleiderständer', fp: [2, 1], bild: { src: 'bilder/pl-kleiderstaender.webp', x0: 169, x1: 855, yb: 964, breite: 0.96, r0: 0 } },
    obst: { n: 'Obst und Gemüse', fp: [2, 1], bild: { src: 'bilder/pl-obst-gemuese.webp', x0: 122, x1: 902, yb: 964, breite: 0.98, r0: 0 } }
  };
  /* Laden-Ausbau mit Preisen in Prozent-Coins (Gesamtkonzept: Kleinkram 50–150, Möbel 150–400, Produktbereiche 600–1500, Raum 300–800,
     Schaufenster 1000–2000, zweiter Raum 5000) */
  const SHOP = [
    { gruppe: 'Kleinkram', teile: [['kartons', 50], ['eimer', 50], ['pflanze', 60], ['hocker', 70], ['lampe', 90], ['wagen', 110], ['aufsteller', 140], ['spiegel', 160]] },
    { gruppe: 'Möbel', teile: [['tisch', 150], ['korb', 180], ['bank', 180], ['teppich', 220], ['regal', 280], ['sofa', 320], ['theke', 380], ['info', 400]] },
    { gruppe: 'Saison', teile: [['baum', 300]] },
    { gruppe: 'Produktbereiche', teile: [['obst', 600], ['kuehl', 800], ['kleider', 950], ['getraenke', 1200], ['tech', 1500]] },
    { gruppe: 'Raum', teile: [['boden:fliesen', 300], ['wand:mint', 400], ['wand:sand', 400], ['wand:blau', 400], ['boden:holz', 600], ['licht', 800]] },
    { gruppe: 'Schaufenster', teile: [['deko', 1500]] },
    { gruppe: 'Großer Ausbau', teile: [['raum2', 5000]] }
  ];
  const EXTRA = {
    'boden:fliesen': { n: 'Fliesenboden', text: 'Helle Fliesen für den ganzen Boden.' },
    'boden:holz': { n: 'Holzboden', text: 'Warmer Holzboden für den ganzen Laden.' },
    'wand:mint': { n: 'Wandfarbe Mint', text: 'Frische Farbe für beide Wände.' },
    'wand:sand': { n: 'Wandfarbe Sand', text: 'Warme Farbe für beide Wände.' },
    'wand:blau': { n: 'Wandfarbe Hellblau', text: 'Ruhige Farbe für beide Wände.' },
    licht: { n: 'Deckenlicht', text: 'Helles Licht für den ganzen Laden.' },
    deko: { n: 'Schaufenster-Leuchtschild', text: 'Ein leuchtendes Prozent-Zeichen im Schaufenster.' },
    raum2: { n: 'Laden vergrößern', text: 'Der Laden wird doppelt so lang. Alles bleibt stehen.' }
  };
  /* Boden, Licht und Schaufenster liegen unter bzw. über den Möbeln (Raum-Ausbau). */
  function bodenSVG(P, art, nv) {
    if (!art) return '';
    nv = nv || 8;
    const fl = [P(0, 0), P(0, nv), P(8, nv), P(8, 0)].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    let s = '<polygon points="' + fl + '" fill="' + (art === 'holz' ? '#C9A26E' : '#E8EDF3') + '" opacity="' + (art === 'holz' ? '.78' : '.85') + '"/>';
    const lin = (p, q, c, w) => '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '"/>';
    if (art === 'holz') for (let u = 0.5; u < 8; u += 0.5) s += lin(P(u, 0), P(u, nv), '#A97F4C', 2);
    else { for (let i = 1; i < 8; i++) s += lin(P(i, 0), P(i, nv), '#C3CDD9', 2); for (let i = 1; i < nv; i++) s += lin(P(0, i), P(8, i), '#C3CDD9', 2); }
    return s;
  }
  /* Wandfarbe: beide Wände ohne Fenster und Tür (Maße aus dem Raumbild 1448 × 1086), Farbe wird multipliziert */
  const WANDF = { mint: '#CDEFE3', sand: '#F1E2C6', blau: '#D3E3F7' };
  function wandSVG(art, gross) {
    const c = WANDF[art]; if (!c) return '';
    const rechts = gross ? ' M722 449L2085 1005L2085 650L722 97Z M1561 537L1657 576L1657 785L1561 747Z M1772 622L1871 661L1871 874L1772 833Z' : ' M722 449L1398 725L1398 370L722 97Z';
    return '<path fill-rule="evenodd" fill="' + c + '" style="mix-blend-mode:multiply" d="M717 449L40 725L40 368L717 97Z M88 393L686 147L686 428L88 664Z'
      + rechts + ' M1162 306L1387 396L1387 462L1349 452L1349 705L1166 638Z"/>';
  }
  function obenSVG(P, raum) {
    let s = '';
    if (raum && raum.licht) {   // warmes Licht: Lichtkegel auf dem Boden und Leuchten oben an den Wänden
      s += '<defs><radialGradient id="plLicht"><stop offset="0" stop-color="#FFF4C2" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4C2" stop-opacity="0"/></radialGradient></defs>';
      [[2, 2], [2, 6], [6, 2], [6, 6]].concat(raum.gross ? [[2, 10], [6, 10], [2, 14], [6, 14]] : []).forEach(c => { const p = P(c[0], c[1]); s += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="260" ry="110" fill="url(#plLicht)"/>'; });
      [1.5, 4, 6.5].concat(raum.gross ? [9, 11.6, 14.8] : []).forEach(v => { const p = P(0, v, 2.9); s += '<rect x="' + (p[0] - 26).toFixed(1) + '" y="' + (p[1] - 6).toFixed(1) + '" width="52" height="12" rx="6" fill="#FFFBEB" stroke="#CBD5E1" stroke-width="2"/>'; });
    }
    if (raum && raum.deko) {   // Leuchtschild „%“ im Schaufenster der linken Wand
      const A = P(5.2, 0, 2.4), ux = (P(4.2, 0, 2.4)[0] - A[0]) / 100, uy = (P(4.2, 0, 2.4)[1] - A[1]) / 100;
      s += '<g transform="matrix(' + [ux, uy, 0, 1, A[0], A[1]].map(x => x.toFixed(3)).join(' ') + ')"><g fill="none" stroke-linecap="round">'
        + '<g stroke="#FB923C" stroke-width="22" opacity=".35"><path d="M80 -70L20 70"/><circle cx="25" cy="-45" r="20"/><circle cx="75" cy="45" r="20"/></g>'
        + '<g stroke="#F97316" stroke-width="10"><path d="M80 -70L20 70"/><circle cx="25" cy="-45" r="20"/><circle cx="75" cy="45" r="20"/></g></g></g>';
    }
    return s;
  }
  /* Startausstattung: die Kasse steht vorn rechts neben der Tür. */
  const START = [{ k: 'kasse0', id: 'kasse', u: 3, v: 5, r: 0 }];
  const GRUNDPAKET = ['regal', 'tisch', 'pflanze'];

  /* Kunden (nur von Claude gezeichnet, keine Figuren in den Bildern): ruhig, modern, verschiedene Typen */
  const HAUT = ['#F6D3B3', '#E8B48A', '#C68642', '#8D5524', '#F1C27D', '#FFDBAC'], HAAR = ['#2D1B10', '#6B4226', '#1F2933', '#B7791F', '#9CA3AF', '#7C2D12'];
  const KLEID = ['#3D5AFE', '#14B8A6', '#F59E0B', '#A855F7', '#EF4444', '#0EA5E9', '#22C55E', '#64748B'];
  function kopf(n) {
    const h = HAUT[n % 6], hr = HAAR[(n * 5 + 1) % 6], typ = n % 4;
    const haar = typ === 0 ? '<path d="M28 34q0-22 22-22t22 22q-4-10-22-10t-22 10z" fill="' + hr + '"/>'
      : typ === 1 ? '<path d="M26 40q-2-28 24-28t24 28l-6-2q0-14-18-14t-18 14z" fill="' + hr + '"/><path d="M26 40q-2 26 4 34l6-2q-6-14-4-30z" fill="' + hr + '"/><path d="M74 40q2 26-4 34l-6-2q6-14 4-30z" fill="' + hr + '"/>'
        : typ === 2 ? '<circle cx="50" cy="24" r="10" fill="' + hr + '"/><path d="M29 36q0-20 21-20t21 20q-6-8-21-8t-21 8z" fill="' + hr + '"/>'
          : '<path d="M27 36q2-22 23-22t23 22v6q-4-12-23-12t-23 12z" fill="' + hr + '"/>';
    return '<rect x="43" y="66" width="14" height="16" rx="5" fill="' + shade(h, 0.92) + '"/><ellipse cx="50" cy="46" rx="22" ry="25" fill="' + h + '"/>' + haar
      + '<circle cx="42" cy="48" r="2.6" fill="#1F2933"/><circle cx="58" cy="48" r="2.6" fill="#1F2933"/><path d="M43 58q7 5 14 0" stroke="#1F2933" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  }
  /* Kunde als Brustbild (Aufgabe an der Kasse) */
  function kundeSVG(n) {
    const k = KLEID[(n * 3 + 2) % 8];
    return '<svg class="kunde" viewBox="0 0 100 150" aria-hidden="true"><path d="M16 150q0-46 34-46t34 46z" fill="' + k + '"/><path d="M38 104l12 14 12-14" fill="' + shade(k, 0.8) + '"/>' + kopf(n) + '</svg>';
  }
  /* Kunde in ganzer Größe (steht im Laden) */
  const HOSE = ['#1F2933', '#334155', '#1E3A8A', '#57534E', '#0F766E'];
  function kundeGanz(n) {
    const k = KLEID[(n * 3 + 2) % 8], ho = HOSE[(n * 7) % 5], h = HAUT[n % 6];
    return '<svg class="kunde-ganz" viewBox="0 0 100 250" aria-hidden="true">'
      + '<ellipse cx="50" cy="243" rx="30" ry="6" fill="rgba(0,0,0,.18)"/>'
      + '<rect x="30" y="150" width="18" height="86" rx="7" fill="' + ho + '"/><rect x="52" y="150" width="18" height="86" rx="7" fill="' + shade(ho, 0.85) + '"/>'
      + '<ellipse cx="38" cy="238" rx="12" ry="6" fill="#111827"/><ellipse cx="62" cy="238" rx="12" ry="6" fill="#111827"/>'
      + '<rect x="12" y="84" width="16" height="64" rx="8" fill="' + shade(k, 0.85) + '"/><rect x="72" y="84" width="16" height="64" rx="8" fill="' + shade(k, 0.85) + '"/>'
      + '<circle cx="20" cy="150" r="7.5" fill="' + h + '"/><circle cx="80" cy="150" r="7.5" fill="' + h + '"/>'
      + '<path d="M20 98q0-20 30-20t30 20v62H20z" fill="' + k + '"/><path d="M38 78l12 13 12-13" fill="' + shade(k, 0.8) + '"/>'
      + kopf(n) + '</svg>';
  }

  /* Umgebung um den Laden (27.12.2026): Himmel, Stadt, Gehweg mit Bäumen und Laterne. Liegt hinter dem Raumbild (Rand dort durchsichtig). */
  function umgebungSVG(P, C) {
    const W = C.bw, H = C.bh, hy = Math.min(C.L[1], C.R[1]) - 40, nu = C.nu, nv = C.nv;
    const p = (u, v) => P(u, v).map(x => Math.round(x)).join(',');
    let stadt = '', x = -20, i = 0;
    const hoehen = [360, 470, 300, 560, 420, 520, 330, 450, 600, 380, 500, 320, 540, 430];
    while (x < W + 40) { const w = 70 + (i * 37) % 70, h = hoehen[i % hoehen.length] * (W / 1448); stadt += '<rect x="' + x + '" y="' + (hy - h) + '" width="' + w + '" height="' + (h + 4) + '" rx="4" fill="' + (i % 2 ? '#BFD0E4' : '#C9D8EA') + '"/>'; x += w + 8; i++; }
    const baum = (bx, by, s) => '<g transform="translate(' + bx + ' ' + by + ') scale(' + s + ')"><ellipse cx="0" cy="6" rx="46" ry="12" fill="rgba(40,60,30,.18)"/><rect x="-7" y="-90" width="14" height="96" rx="5" fill="#8B5E3C"/>'
      + '<circle cx="0" cy="-120" r="58" fill="#5DAA4F"/><circle cx="-34" cy="-98" r="40" fill="#6BBB5B"/><circle cx="34" cy="-100" r="42" fill="#55A047"/><circle cx="8" cy="-150" r="38" fill="#7CC86A"/></g>';
    const busch = (bx, by, s) => '<g transform="translate(' + bx + ' ' + by + ') scale(' + s + ')"><ellipse cx="0" cy="4" rx="40" ry="10" fill="rgba(40,60,30,.16)"/><circle cx="-18" cy="-14" r="22" fill="#62AE53"/><circle cx="16" cy="-16" r="24" fill="#5AA34C"/><circle cx="0" cy="-28" r="20" fill="#74C063"/>'
      + '<circle cx="-20" cy="-24" r="4" fill="#F472B6"/><circle cx="10" cy="-34" r="4" fill="#FDE047"/><circle cx="22" cy="-12" r="4" fill="#F472B6"/></g>';
    const laterne = (lx, ly, s) => '<g transform="translate(' + lx + ' ' + ly + ') scale(' + s + ')"><rect x="-5" y="-230" width="10" height="230" rx="4" fill="#3B4252"/><rect x="-22" y="-250" width="44" height="26" rx="8" fill="#3B4252"/><rect x="-16" y="-246" width="32" height="16" rx="5" fill="#FDE68A"/></g>';
    const s = W / 1448;
    return '<defs><linearGradient id="plHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFDCF7"/><stop offset="1" stop-color="#E8F2FC"/></linearGradient></defs>'
      + '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#plHimmel)"/>' + stadt
      + '<rect x="0" y="' + hy + '" width="' + W + '" height="' + (H - hy) + '" fill="#BFE2A6"/>'
      + '<polygon points="' + [p(-1.4, -1.4), p(-1.4, nv + 1.4), p(nu + 1.4, nv + 1.4), p(nu + 1.4, -1.4)].join(' ') + '" fill="#D9DEE6" stroke="#B8C0CC" stroke-width="4"/>'
      + '<polygon points="' + [p(-0.5, -0.5), p(-0.5, nv + 0.5), p(nu + 0.5, nv + 0.5), p(nu + 0.5, -0.5)].join(' ') + '" fill="#CDD3DD"/>'
      + busch(W * 0.05, H * 0.86, s * 1.1) + baum(W * 0.07, H * 0.99, s * 1.25) + busch(W * 0.95, H * 0.88, s) + baum(W * 0.94, H * 1.0, s * 1.2) + busch(W * 0.2, H * 1.01, s * 0.9) + busch(W * 0.8, H * 1.01, s * 0.9);
  }
  window.PLLaden = { RAUM, umgebungSVG, GROSS, KATALOG, SHOP, EXTRA, START, GRUNDPAKET, bodenSVG, wandSVG, obenSVG, kundeSVG, kundeGanz,
    name: id => (KATALOG[id] || EXTRA[id] || { n: id }).n };
})();
