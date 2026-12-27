// Zahlorama – Kulissen-Szenen mit Tiefe (aus dem MuDiverse übernommen, Entscheidung 19.12.2026).
// Die 12 Szenen sind die einzigen Kulissen. Hochformat (400 × 760) für Startseite und Levelaufstieg,
// breite Fassung (1800 × 760) für das Umkleidezimmer. Braucht vorher kern/monster-teile.js.
(function () {
'use strict';
const prng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const starsSvg = (n, seed, h, col) => { const r = prng(seed); let o = ''; for (let k = 0; k < n; k++) o += '<circle cx="' + (r() * 400 | 0) + '" cy="' + (r() * h | 0) + '" r="' + (.6 + r() * 1.5).toFixed(1) + '" fill="' + (col || '#fff') + '" opacity="' + (.35 + r() * .65).toFixed(2) + '"/>'; return o; };
const grad = (id, stops, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops.map(([o, c]) => '<stop offset="' + o + '" stop-color="' + c + '"/>').join('') + '</linearGradient>';
const rgrad = (id, stops, cx, cy, r) => '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + stops.map(([o, c, a]) => '<stop offset="' + o + '" stop-color="' + c + '" stop-opacity="' + (a == null ? 1 : a) + '"/>').join('') + '</radialGradient>';
const palmSvg = (x, y, sc, lean, col) => '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><path d="M0 0 C' + lean * .2 + ' -40 ' + lean * .7 + ' -85 ' + lean + ' -120" stroke="' + (col || '#6b4a2b') + '" stroke-width="8" fill="none" stroke-linecap="round"/><g transform="translate(' + lean + ' -120)">'
  + [-85, -55, -25, 5, 35, 65, 95].map(a => '<ellipse cx="0" cy="-26" rx="8" ry="30" fill="' + (col ? col : '#2f9e44') + '" transform="rotate(' + a + ')"/>').join('') + '<circle cx="-4" cy="4" r="5" fill="#8a5a2b"/><circle cx="6" cy="6" r="5" fill="#8a5a2b"/></g></g>';
const pyrSvg = (x, base, w, h, c1, c2) => '<polygon points="' + x + ',' + (base - h) + ' ' + (x - w / 2) + ',' + base + ' ' + x + ',' + base + '" fill="' + c1 + '"/><polygon points="' + x + ',' + (base - h) + ' ' + x + ',' + base + ' ' + (x + w / 2) + ',' + base + '" fill="' + c2 + '"/>'
  + [.25, .5, .75].map(t => '<line x1="' + (x - w / 2 * (1 - t)) + '" y1="' + (base - h * t) + '" x2="' + (x + w / 2 * (1 - t)) + '" y2="' + (base - h * t) + '" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>').join('');
const stepSvg = (cx, base, w, tiers, th, c1, c2, temple) => { let o = ''; for (let k = 0; k < tiers; k++){ const ww = w * (1 - k / (tiers + .6)), y = base - (k + 1) * th; o += '<rect x="' + (cx - ww / 2) + '" y="' + y + '" width="' + ww + '" height="' + th + '" fill="' + (k % 2 ? c2 : c1) + '"/><rect x="' + (cx - ww / 2) + '" y="' + y + '" width="' + ww + '" height="4" fill="rgba(255,255,255,.18)"/>'; }
  const topW = w * (1 - (tiers - 1) / (tiers + .6)), topY = base - tiers * th;
  o += '<polygon points="' + (cx - 20) + ',' + base + ' ' + (cx + 20) + ',' + base + ' ' + (cx + 8) + ',' + topY + ' ' + (cx - 8) + ',' + topY + '" fill="rgba(255,235,190,.55)"/>';
  for (let k = 1; k < tiers * 3; k++){ const yy = base - k * th / 3, hw = 20 - 12 * (k / (tiers * 3)); o += '<line x1="' + (cx - hw) + '" y1="' + yy + '" x2="' + (cx + hw) + '" y2="' + yy + '" stroke="rgba(120,80,30,.35)" stroke-width="1"/>'; }
  if (temple) o += '<rect x="' + (cx - topW / 2 + 4) + '" y="' + (topY - 30) + '" width="' + (topW - 8) + '" height="30" fill="' + c1 + '"/><rect x="' + (cx - 7) + '" y="' + (topY - 22) + '" width="14" height="22" fill="#2a1a0c"/><rect x="' + (cx - topW / 2) + '" y="' + (topY - 38) + '" width="' + topW + '" height="9" fill="' + c2 + '"/><rect x="' + (cx - 4) + '" y="' + (topY - 52) + '" width="8" height="14" fill="' + c1 + '"/>';
  return o; };
const torchSvg = (x, y) => '<rect x="' + (x - 3) + '" y="' + y + '" width="6" height="40" fill="#5a3a1a"/><ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="9" ry="14" fill="#ff7a1a"/><ellipse cx="' + x + '" cy="' + (y - 2) + '" rx="5" ry="9" fill="#ffd23f"/>';
const fishSvg = (x, y, sc, c, flip) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -sc : sc) + ' ' + sc + ')"><ellipse cx="0" cy="0" rx="16" ry="9" fill="' + c + '"/><polygon points="-14,0 -26,-9 -26,9" fill="' + c + '"/><circle cx="8" cy="-2" r="2.4" fill="#fff"/><circle cx="8.6" cy="-2" r="1.2" fill="#222"/></g>';
const SCENES = {
  weltall:() => '<defs>' + rgrad('na', [[0, '#7b3fe4', .55], [1, '#7b3fe4', 0]], .5, .5, .5) + rgrad('nb', [[0, '#16a3d9', .45], [1, '#16a3d9', 0]], .5, .5, .5) + rgrad('pl', [[0, '#ffd08a'], [.6, '#e0743a'], [1, '#8a2f1a']], .35, .3, .8) + rgrad('p2', [[0, '#9fe8ff'], [1, '#1f6fd0']], .35, .3, .8) + '</defs><rect width="400" height="760" fill="#05031a"/>'
    + '<ellipse cx="90" cy="180" rx="190" ry="130" fill="url(#na)"/><ellipse cx="330" cy="520" rx="200" ry="150" fill="url(#nb)"/>' + starsSvg(150, 7, 760)
    + '<g transform="rotate(-18 290 190)"><ellipse cx="290" cy="190" rx="112" ry="22" fill="none" stroke="#f4cf8a" stroke-width="9" opacity=".8"/></g><circle cx="290" cy="190" r="62" fill="url(#pl)"/><g transform="rotate(-18 290 190)"><path d="M178 190 A112 22 0 0 0 402 190" fill="none" stroke="#f4cf8a" stroke-width="9"/></g>'
    + '<circle cx="70" cy="470" r="30" fill="url(#p2)"/><circle cx="330" cy="600" r="22" fill="#cfd3e0"/><circle cx="322" cy="594" r="5" fill="#a9aec0"/><circle cx="338" cy="607" r="3.5" fill="#a9aec0"/>'
    + '<g transform="translate(130 640) rotate(35)"><ellipse cx="0" cy="0" rx="12" ry="32" fill="#e9eef7"/><polygon points="-12,14 -24,34 -8,26" fill="#ff5d73"/><polygon points="12,14 24,34 8,26" fill="#ff5d73"/><circle cx="0" cy="-8" r="6" fill="#5be7ff"/><polygon points="-7,32 0,62 7,32" fill="#ffb02e"/></g>'
    + '<line x1="40" y1="60" x2="130" y2="100" stroke="#fff" stroke-width="2" opacity=".7"/>',
  eisplanet:() => '<defs>' + grad('is', [[0, '#071a47'], [.6, '#2a76c8'], [1, '#bfe6ff']]) + rgrad('ip', [[0, '#e6f6ff'], [1, '#6fb2ee']], .35, .3, .8) + '</defs><rect width="400" height="760" fill="url(#is)"/>' + starsSvg(80, 11, 420)
    + '<g transform="rotate(-14 280 170)"><ellipse cx="280" cy="170" rx="118" ry="20" fill="none" stroke="#dff2ff" stroke-width="7" opacity=".7"/></g><circle cx="280" cy="170" r="58" fill="url(#ip)"/>'
    + '<polygon points="-20,560 70,360 140,480 210,330 300,500 360,420 430,560" fill="#8fc4ee"/><polygon points="70,360 100,410 60,400" fill="#fff"/><polygon points="210,330 240,390 190,385" fill="#fff"/><polygon points="360,420 380,455 345,450" fill="#fff"/>'
    + '<polygon points="-20,640 90,520 190,610 290,500 420,640 420,760 -20,760" fill="#dff2ff"/><rect y="640" width="400" height="120" fill="#f5fbff"/>'
    + '<polygon points="60,700 80,630 100,700" fill="#9fdcff"/><polygon points="90,710 112,650 130,710" fill="#b7e8ff"/><polygon points="300,710 322,640 345,710" fill="#9fdcff"/>',
  schwarzesloch:() => '<defs>' + rgrad('bh', [[0, '#fff3c4'], [.35, '#ff9a3a', .9], [.7, '#8a2fd0', .5], [1, '#05031a', 0]], .5, .5, .5) + '</defs><rect width="400" height="760" fill="#04020f"/>' + starsSvg(200, 21, 760)
    + '<ellipse cx="200" cy="330" rx="230" ry="95" fill="url(#bh)" transform="rotate(-18 200 330)"/><ellipse cx="200" cy="330" rx="150" ry="55" fill="none" stroke="#ffd08a" stroke-width="4" opacity=".8" transform="rotate(-18 200 330)"/><circle cx="200" cy="330" r="46" fill="#000"/><circle cx="200" cy="330" r="48" fill="none" stroke="#ffe9b0" stroke-width="2.5" opacity=".9"/>'
    + '<ellipse cx="200" cy="600" rx="190" ry="60" fill="#5b2a9e" opacity=".25" transform="rotate(10 200 600)"/>',
  azteken:() => '<defs>' + grad('as', [[0, '#3a1d5c'], [.35, '#ff7a59'], [.7, '#ffd08a'], [1, '#ffe9b0']]) + '</defs><rect width="400" height="760" fill="url(#as)"/><circle cx="200" cy="380" r="96" fill="#ffe9a8" opacity=".35"/><circle cx="200" cy="380" r="62" fill="#fff3c4"/>' + starsSvg(30, 5, 200)
    + '<polygon points="-20,560 90,430 170,520 250,420 340,520 420,440 420,640 -20,640" fill="#7a4a63"/><path d="M-20 600 C60 540 120 560 200 580 C280 560 340 540 420 600 V680 H-20Z" fill="#1f5a2f"/>'
    + stepSvg(70, 630, 130, 4, 20, '#c9a46a', '#a98250', true) + stepSvg(335, 630, 120, 4, 18, '#c9a46a', '#a98250', true) + stepSvg(200, 660, 270, 6, 30, '#d4b078', '#b08850', true)
    + '<rect y="660" width="400" height="100" fill="#8f7448"/>' + Array.from({length:10}, (v, k) => '<rect x="' + (k * 44) + '" y="672" width="22" height="14" fill="#6f5a38"/>').join('') + '<rect y="700" width="400" height="60" fill="#76603c"/>'
    + torchSvg(40, 640) + torchSvg(360, 640) + '<ellipse cx="10" cy="740" rx="70" ry="50" fill="#14421f"/><ellipse cx="390" cy="740" rx="70" ry="50" fill="#14421f"/>',
  tempel:() => '<defs>' + grad('ts', [[0, '#0d3b24'], [.6, '#2c8a4a'], [1, '#0a2a17']]) + '</defs><rect width="400" height="760" fill="url(#ts)"/><polygon points="120,0 180,0 80,520 -20,520" fill="#fff6a8" opacity=".14"/><polygon points="260,0 310,0 270,520 200,520" fill="#fff6a8" opacity=".1"/>'
    + stepSvg(200, 640, 280, 6, 32, '#7f9a72', '#667f5c', true) + '<path d="M80 450 C100 500 90 560 100 640 M140 430 C160 500 150 560 160 640 M300 450 C280 520 290 580 280 640" stroke="#2f9e44" stroke-width="5" fill="none" opacity=".8"/>'
    + '<rect y="640" width="400" height="120" fill="#16401f"/><ellipse cx="40" cy="700" rx="90" ry="60" fill="#0c3015"/><ellipse cx="370" cy="700" rx="90" ry="60" fill="#0c3015"/>' + palmSvg(60, 640, 1, -20) + palmSvg(350, 640, 1.1, 24),
  dschungel:() => '<defs>' + grad('ds', [[0, '#0b3a22'], [.6, '#1f8a3a'], [1, '#0a2a17']]) + '</defs><rect width="400" height="760" fill="url(#ds)"/><polygon points="90,0 150,0 40,560 -40,560" fill="#fff6a8" opacity=".15"/><polygon points="250,0 300,0 330,560 250,560" fill="#fff6a8" opacity=".12"/>'
    + Array.from({length:7}, (v, k) => '<path d="M' + (k * 60 + 10) + ' 0 C' + (k * 60 - 20) + ' 120 ' + (k * 60 + 40) + ' 200 ' + (k * 60 + 10) + ' ' + (260 + k * 20) + '" stroke="#1a6b2c" stroke-width="5" fill="none"/>').join('')
    + palmSvg(50, 700, 1.3, -30, '#0f5a22') + palmSvg(350, 700, 1.4, 34, '#0f5a22') + '<ellipse cx="200" cy="760" rx="260" ry="90" fill="#0b2f16"/><ellipse cx="70" cy="560" rx="60" ry="26" fill="#2fb552" opacity=".9"/><ellipse cx="330" cy="520" rx="70" ry="28" fill="#2fb552" opacity=".9"/><circle cx="130" cy="590" r="6" fill="#ff5d73"/><circle cx="280" cy="610" r="6" fill="#ffd23f"/>',
  aegypten:() => '<defs>' + grad('es', [[0, '#69c4f0'], [.55, '#ffe0a0'], [1, '#ffb25a']]) + '</defs><rect width="400" height="760" fill="url(#es)"/><circle cx="310" cy="190" r="48" fill="#fff3b8"/><circle cx="310" cy="190" r="70" fill="#fff3b8" opacity=".3"/>'
    + '<path d="M0 500 C100 470 200 520 400 480 V760 H0Z" fill="#e8c27a"/>' + pyrSvg(210, 560, 250, 210, '#d8a94e', '#b8863a') + pyrSvg(90, 560, 150, 125, '#d8a94e', '#b8863a') + pyrSvg(340, 560, 110, 90, '#d8a94e', '#b8863a')
    + '<path d="M0 560 C90 530 180 590 300 560 S400 560 400 580 V760 H0Z" fill="#f0cc82"/><path d="M0 640 C120 600 240 670 400 620 V760 H0Z" fill="#e3b866"/>'
    + '<g fill="#b8863a"><rect x="40" y="610" width="90" height="26" rx="6"/><polygon points="120,610 150,622 150,636 120,636"/><ellipse cx="136" cy="598" rx="18" ry="20"/><rect x="124" y="580" width="24" height="10" fill="#2f6fe8"/><rect x="30" y="632" width="14" height="14"/><rect x="120" y="636" width="14" height="10"/></g>'
    + palmSvg(340, 650, .9, -16) + '<path d="M90 120 q10 -10 20 0 q10 -10 20 0" stroke="#3a2a14" stroke-width="2.5" fill="none"/><path d="M150 160 q8 -8 16 0 q8 -8 16 0" stroke="#3a2a14" stroke-width="2.2" fill="none"/>',
  pyramidennacht:() => '<defs>' + grad('ns', [[0, '#04061f'], [.6, '#1b2a6b'], [1, '#3a3a6b']]) + '</defs><rect width="400" height="760" fill="url(#ns)"/>' + starsSvg(110, 31, 480) + '<circle cx="300" cy="160" r="40" fill="#fff6d0"/><circle cx="288" cy="150" r="40" fill="#1b2a6b" opacity=".0"/><circle cx="300" cy="160" r="62" fill="#fff6d0" opacity=".18"/>'
    + '<path d="M0 520 C100 500 200 540 400 510 V760 H0Z" fill="#1d2150"/>' + pyrSvg(210, 570, 250, 210, '#3a4686', '#232c63') + pyrSvg(90, 570, 150, 125, '#3a4686', '#232c63') + pyrSvg(340, 570, 110, 90, '#3a4686', '#232c63')
    + '<path d="M0 580 C120 560 240 600 400 570 V760 H0Z" fill="#2a2d62"/><path d="M0 660 C120 630 260 690 400 650 V760 H0Z" fill="#1c1f4a"/><ellipse cx="150" cy="650" rx="60" ry="26" fill="#ff9a3a" opacity=".35"/><ellipse cx="150" cy="640" rx="9" ry="14" fill="#ff7a1a"/><ellipse cx="150" cy="643" rx="5" ry="8" fill="#ffd23f"/>',
  oase:() => '<defs>' + grad('os', [[0, '#7fd0ff'], [.5, '#ffe9b0'], [1, '#ffd08a']]) + '</defs><rect width="400" height="760" fill="url(#os)"/><circle cx="90" cy="150" r="42" fill="#fff3b8"/><path d="M0 470 C100 430 200 480 400 440 V760 H0Z" fill="#e8c27a"/><path d="M0 520 C120 490 240 540 400 500 V760 H0Z" fill="#f0cc82"/>'
    + '<ellipse cx="200" cy="610" rx="170" ry="52" fill="#2fb8d8"/><ellipse cx="200" cy="604" rx="150" ry="40" fill="#5fd6ee"/><ellipse cx="170" cy="600" rx="50" ry="8" fill="#b9f0fb" opacity=".6"/><path d="M0 660 C120 640 260 690 400 650 V760 H0Z" fill="#e3b866"/>'
    + palmSvg(60, 600, 1.1, -26) + palmSvg(330, 590, 1.2, 28) + palmSvg(210, 560, .8, 8) + '<polygon points="300,650 340,650 320,610" fill="#c24a3a"/>',
  malediven:() => '<defs>' + grad('ms', [[0, '#5fd0ff'], [1, '#d6f6ff']]) + grad('ml', [[0, '#14b8d4'], [.5, '#3fe0e0'], [1, '#c8fbf0']]) + '</defs><rect width="400" height="760" fill="url(#ms)"/><circle cx="310" cy="140" r="44" fill="#fff6c8"/><ellipse cx="90" cy="130" rx="60" ry="16" fill="#fff"/><ellipse cx="120" cy="118" rx="40" ry="14" fill="#fff"/><ellipse cx="230" cy="250" rx="50" ry="12" fill="#fff" opacity=".9"/>'
    + '<rect y="330" width="400" height="430" fill="url(#ml)"/><path d="M0 420 C100 400 200 440 400 410 V470 H0Z" fill="#0fb2cc" opacity=".35"/>'
    + '<g><rect x="30" y="500" width="150" height="6" fill="#8a5a2b"/>' + [40, 80, 120, 160].map(x => '<rect x="' + x + '" y="504" width="5" height="30" fill="#6b4a2b"/>').join('') + '<rect x="50" y="460" width="90" height="42" fill="#f5e6c8"/><polygon points="40,462 95,420 150,462" fill="#b5651d"/><rect x="85" y="474" width="20" height="28" fill="#6b4a2b"/></g>'
    + '<g><rect x="230" y="560" width="150" height="6" fill="#8a5a2b"/>' + [240, 280, 320, 360].map(x => '<rect x="' + x + '" y="564" width="5" height="30" fill="#6b4a2b"/>').join('') + '<rect x="250" y="520" width="90" height="42" fill="#f5e6c8"/><polygon points="240,522 295,480 350,522" fill="#b5651d"/><rect x="285" y="534" width="20" height="28" fill="#6b4a2b"/></g>'
    + '<ellipse cx="190" cy="720" rx="260" ry="80" fill="#f6e6b4"/><ellipse cx="190" cy="708" rx="240" ry="60" fill="#fbf0cc"/>' + palmSvg(70, 700, 1.1, -30) + palmSvg(330, 700, 1.25, 34) + '<ellipse cx="200" cy="740" rx="30" ry="9" fill="#e8d296"/>',
  strandabend:() => '<defs>' + grad('ss', [[0, '#3a1d6e'], [.3, '#ff6b6b'], [.6, '#ffb36b'], [1, '#ffe0a0']]) + grad('sw', [[0, '#ff9a5a'], [1, '#0b3a6b']]) + '</defs><rect width="400" height="760" fill="url(#ss)"/><circle cx="200" cy="420" r="80" fill="#fff0b0"/><circle cx="200" cy="420" r="120" fill="#fff0b0" opacity=".3"/>'
    + '<rect y="430" width="400" height="330" fill="url(#sw)"/>' + [440, 460, 485, 515, 550].map((y, k) => '<rect x="' + (170 - k * 14) + '" y="' + y + '" width="' + (60 + k * 28) + '" height="5" rx="2.5" fill="#ffe9b0" opacity="' + (.9 - k * .14) + '"/>').join('')
    + '<g transform="translate(300 400)"><polygon points="0,0 0,-60 34,-10" fill="#fff"/><polygon points="-4,0 -4,-48 -30,-8" fill="#ffd2a0"/><polygon points="-36,2 36,2 28,14 -28,14" fill="#5a3a1a"/></g>'
    + '<ellipse cx="200" cy="770" rx="320" ry="110" fill="#1b2a3a"/>' + palmSvg(60, 740, 1.4, -34, '#0a1a24') + palmSvg(350, 750, 1.5, 38, '#0a1a24'),
  unterwasser:() => '<defs>' + grad('us', [[0, '#8be4ff'], [.4, '#1f8ad0'], [1, '#06214d']]) + '</defs><rect width="400" height="760" fill="url(#us)"/>' + [60, 150, 250, 330].map((x, k) => '<polygon points="' + x + ',0 ' + (x + 40) + ',0 ' + (x + 120 - k * 20) + ',560 ' + (x - 40) + ',560" fill="#fff" opacity=".07"/>').join('')
    + '<path d="M0 650 C100 620 220 680 400 640 V760 H0Z" fill="#e6cf8e"/><path d="M0 700 C120 680 260 730 400 700 V760 H0Z" fill="#cdb374"/>'
    + [30, 120, 300, 370].map((x, k) => '<g transform="translate(' + x + ' 660)"><path d="M0 0 C-14 -30 -10 -60 -22 -78 M0 0 C4 -34 14 -50 10 -80 M0 0 C14 -20 28 -34 34 -56" stroke="' + ['#ff5d73', '#ff9a3a', '#b86bff', '#ff6fb5'][k] + '" stroke-width="9" fill="none" stroke-linecap="round"/></g>').join('')
    + '<path d="M70 700 C60 650 90 640 78 590 M240 700 C250 660 220 640 236 600" stroke="#1f9a4a" stroke-width="7" fill="none" stroke-linecap="round"/>'
    + fishSvg(120, 300, 1.2, '#ffb02e') + fishSvg(290, 220, 1, '#ff6b6b', true) + fishSvg(220, 430, 1.4, '#5be7ff') + fishSvg(60, 520, .9, '#ffe45c', true) + fishSvg(330, 500, 1.1, '#b86bff')
    + [[100, 380, 6], [112, 350, 4], [330, 340, 5], [300, 600, 6], [60, 200, 4]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>').join('')
};
// Breite Fassungen für das Umkleidezimmer: 1800 × 760, die alte Szene liegt unverändert in der Mitte (x 700–1100).
// boden = Höhe (in diesen Maßen), auf der Möbel stehen.
const MITTE = s => '<g transform="translate(700 0)">' + s + '</g>';
const ohneHintergrund = s => s.replace(/<rect width="400" height="760" fill="[^"]+"\/>/, '');
const blatt = (x, y, a, sc, c) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + sc + ')"><path d="M0 0 Q34 -44 0 -120 Q-34 -44 0 0Z" fill="' + c + '"/><path d="M0 -6 V-108" stroke="rgba(0,0,0,.22)" stroke-width="3"/></g>';
const baum = (x, w, neig, c, krone) => '<path d="M' + (x - w / 2) + ' 760 C' + (x - w / 2 + neig * .3) + ' 500 ' + (x - w / 3 + neig) + ' 220 ' + (x - w / 4 + neig) + ' -20 L' + (x + w / 4 + neig) + ' -20 C' + (x + w / 3 + neig) + ' 220 ' + (x + w / 2 + neig * .3) + ' 500 ' + (x + w / 2) + ' 760Z" fill="' + c + '"/>'
  + '<path d="M' + (x - w / 6) + ' 740 C' + (x - w / 8 + neig * .4) + ' 480 ' + (x + neig * .8) + ' 240 ' + (x + neig) + ' 0" stroke="rgba(255,255,255,.07)" stroke-width="' + Math.max(4, w / 8) + '" fill="none"/>'
  + krone.map(([dx, dy, rx, ry, f]) => '<ellipse cx="' + (x + neig + dx) + '" cy="' + dy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"/>').join('');
const BREIT = {
  dschungel: { boden: 640, svg: () => '<defs>' + grad('dsb', [[0, '#0b3a22'], [.6, '#1f8a3a'], [1, '#0a2a17']]) + '</defs><rect width="1800" height="760" fill="url(#dsb)"/>'
    + [[60, 120], [380, 440], [1240, 1300], [1560, 1610]].map(([a, b], k) => '<polygon points="' + a + ',0 ' + b + ',0 ' + (b + 60 - k * 30) + ',560 ' + (a - 40 + k * 20) + ',560" fill="#fff6a8" opacity="' + (k % 2 ? .1 : .14) + '"/>').join('')
    + Array.from({length:30}, (v, k) => k >= 11 && k <= 18 ? '' : '<path d="M' + (k * 60 + 10) + ' 0 C' + (k * 60 - 20) + ' 120 ' + (k * 60 + 40) + ' 200 ' + (k * 60 + 10) + ' ' + (240 + (k * 37) % 120) + '" stroke="#1a6b2c" stroke-width="5" fill="none"/>').join('')
    + baum(60, 70, 20, '#2b2214', [[0, 20, 150, 70, '#0e4a23'], [70, 70, 110, 50, '#145c2b']]) + baum(330, 54, -24, '#33281a', [[-20, 40, 130, 60, '#10522a'], [40, 0, 120, 50, '#0c3f1f']])
    + baum(560, 44, 14, '#2b2214', [[0, 10, 110, 50, '#145c2b']]) + baum(1250, 50, -12, '#2b2214', [[0, 20, 120, 55, '#10522a']])
    + baum(1480, 66, 22, '#33281a', [[0, 30, 150, 65, '#0e4a23'], [-60, 0, 100, 45, '#145c2b']]) + baum(1750, 74, -18, '#2b2214', [[0, 10, 160, 70, '#0c3f1f']])
    + [[110, 260, 150], [150, 300, 200], [350, 200, -160], [600, 330, 140], [1230, 280, -150], [1470, 240, 160], [1520, 300, 210], [1730, 330, -140]].map(([x, y, a2], k) => blatt(x, y, a2, .9 + (k % 3) * .15, k % 2 ? '#1f8a3a' : '#176e2f')).join('')
    + '<defs><linearGradient id="wfl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfeaff"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#9fd8f5"/></linearGradient></defs>'
    + '<path d="M470 640 L480 260 C500 190 560 150 640 160 L700 180 L700 640Z" fill="#33463a"/><path d="M500 300 L560 290 L540 420 Z M600 470 L680 450 L660 600Z" fill="#2a3a30"/>'
    + '<path d="M560 170 C590 160 620 160 650 172 L660 640 L548 640Z" fill="url(#wfl)" opacity=".95"/>' + [575, 600, 625].map(x => '<line x1="' + x + '" y1="190" x2="' + (x + 3) + '" y2="630" stroke="#d8f2ff" stroke-width="3" opacity=".8"/>').join('')
    + '<ellipse cx="605" cy="650" rx="110" ry="26" fill="#5fd0e0"/><ellipse cx="605" cy="642" rx="80" ry="16" fill="#fff" opacity=".7"/>'
    + '<ellipse cx="900" cy="770" rx="1150" ry="150" fill="#0b2f16"/>'
    + palmSvg(120, 700, 1.5, -26, '#0f5a22') + palmSvg(420, 690, 1.2, 30, '#0f5a22') + palmSvg(1420, 690, 1.25, -30, '#0f5a22') + palmSvg(1700, 700, 1.5, 28, '#0f5a22')
    + '<ellipse cx="270" cy="560" rx="80" ry="30" fill="#2fb552" opacity=".9"/><ellipse cx="560" cy="600" rx="60" ry="24" fill="#2fb552" opacity=".8"/><ellipse cx="1260" cy="590" rx="70" ry="26" fill="#2fb552" opacity=".85"/><ellipse cx="1580" cy="550" rx="80" ry="30" fill="#2fb552" opacity=".9"/>'
    + '<circle cx="330" cy="620" r="6" fill="#ff5d73"/><circle cx="1320" cy="630" r="6" fill="#ffd23f"/><circle cx="1500" cy="600" r="5" fill="#ff5d73"/>'
    + MITTE(ohneHintergrund(SCENES.dschungel()))
    + [[20, 760, -30, 1.6, '#1a7a34'], [90, 760, 10, 1.3, '#22943f'], [190, 770, 40, 1.4, '#176e2f'], [470, 770, -20, 1.1, '#22943f'], [1340, 770, 20, 1.1, '#22943f'], [1600, 770, -40, 1.4, '#176e2f'], [1700, 760, -10, 1.3, '#1a7a34'], [1790, 760, 30, 1.6, '#22943f']].map(([x, y, a2, sc, c]) => blatt(x, y, a2, sc, c)).join('') },
  unterwasser: { boden: 680, svg: () => '<defs>' + grad('usb', [[0, '#8be4ff'], [.4, '#1f8ad0'], [1, '#06214d']]) + '</defs><rect width="1800" height="760" fill="url(#usb)"/>'
    + [60, 230, 430, 1180, 1380, 1560, 1720].map((x, k) => '<polygon points="' + x + ',0 ' + (x + 40) + ',0 ' + (x + 120 - k * 25) + ',560 ' + (x - 40) + ',560" fill="#fff" opacity=".07"/>').join('')
    + '<path d="M0 650 C300 610 520 690 760 640 S1300 690 1800 640 V760 H0Z" fill="#e6cf8e"/><path d="M0 700 C320 680 600 730 900 700 S1400 680 1800 710 V760 H0Z" fill="#cdb374"/>'
    + MITTE(ohneHintergrund(SCENES.unterwasser()))
    + [80, 200, 330, 520, 1230, 1400, 1530, 1700].map((x, k) => '<g transform="translate(' + x + ' ' + (660 + (k % 3) * 10) + ')"><path d="M0 0 C-14 -30 -10 -60 -22 -78 M0 0 C4 -34 14 -50 10 -80 M0 0 C14 -20 28 -34 34 -56" stroke="' + ['#ff5d73', '#ff9a3a', '#b86bff', '#ff6fb5'][k % 4] + '" stroke-width="9" fill="none" stroke-linecap="round"/></g>').join('')
    + '<path d="M160 710 C150 650 180 640 168 580 M450 712 C460 660 430 640 446 590" stroke="#1f9a4a" stroke-width="7" fill="none" stroke-linecap="round"/>'
    + '<path d="M1320 712 C1330 660 1300 640 1316 590 M1630 712 C1620 650 1650 640 1638 585" stroke="#1f9a4a" stroke-width="7" fill="none" stroke-linecap="round"/>'
    + fishSvg(250, 260, 1.2, '#5be7ff') + fishSvg(480, 420, 1, '#ffb02e', true) + fishSvg(120, 470, .9, '#ff6b6b') + fishSvg(1300, 300, 1.3, '#ffe45c', true) + fishSvg(1500, 450, 1, '#5be7ff') + fishSvg(1650, 220, .9, '#ff6fb5', true)
    + [[300, 360, 6], [312, 330, 4], [1450, 380, 5], [1460, 350, 3], [1640, 520, 6]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>').join('') }
};
const sterne = (n, seed, h) => [0, 400, 1100, 1400].map((x, k) => '<g transform="translate(' + x + ' 0)">' + starsSvg(n, seed + k * 13, h) + '</g>').join('');
const vogel = (x, y, s) => '<path d="M' + x + ' ' + y + ' q' + 10 * s + ' -' + 10 * s + ' ' + 20 * s + ' 0 q' + 10 * s + ' -' + 10 * s + ' ' + 20 * s + ' 0" stroke="#3a2a14" stroke-width="2.4" fill="none"/>';
const huette = (x, y) => '<g transform="translate(' + x + ' ' + y + ')"><rect x="-20" y="40" width="150" height="6" fill="#8a5a2b"/>' + [-10, 30, 70, 110].map(a => '<rect x="' + a + '" y="44" width="5" height="30" fill="#6b4a2b"/>').join('') + '<rect x="0" y="0" width="90" height="42" fill="#f5e6c8"/><polygon points="-10,2 45,-40 100,2" fill="#b5651d"/><rect x="35" y="14" width="20" height="28" fill="#6b4a2b"/></g>';
Object.assign(BREIT, {
  weltall: { boden: 690, svg: () => '<defs>' + rgrad('wna', [[0, '#7b3fe4', .5], [1, '#7b3fe4', 0]], .5, .5, .5) + rgrad('wnb', [[0, '#16a3d9', .4], [1, '#16a3d9', 0]], .5, .5, .5) + rgrad('wp3', [[0, '#b8ffd9'], [1, '#1f9a7a']], .35, .3, .8) + '</defs>'
    + '<defs>' + grad('wbl', [[0, '#123a8a'], [.6, '#0a1d52'], [1, '#050b24']]) + rgrad('werd', [[0, '#7fe3ff'], [.55, '#2f7de0'], [1, '#14408a']], .35, .3, .8) + '</defs><rect width="1800" height="760" fill="url(#wbl)"/><ellipse cx="300" cy="380" rx="300" ry="170" fill="url(#wnb)"/><ellipse cx="1500" cy="200" rx="320" ry="180" fill="url(#wna)"/>' + sterne(150, 41, 760)
    + '<circle cx="260" cy="190" r="60" fill="url(#werd)"/><path d="M222 170 q20 -14 40 0 q-6 18 -28 16z M262 214 q18 -8 30 6 q-14 10 -30 -6z" fill="#58c26a"/>'
    + '<g transform="translate(1480 330) rotate(-12)"><rect x="-90" y="-10" width="60" height="20" fill="#3a6fd8" stroke="#c9d6f0" stroke-width="2"/><rect x="30" y="-10" width="60" height="20" fill="#3a6fd8" stroke="#c9d6f0" stroke-width="2"/><rect x="-30" y="-4" width="60" height="8" fill="#c9d6f0"/><circle cx="0" cy="0" r="18" fill="#e9eef7"/><circle cx="0" cy="0" r="7" fill="#5be7ff"/></g>' + '<circle cx="1560" cy="150" r="26" fill="#cfd3e0"/><circle cx="1552" cy="144" r="6" fill="#a9aec0"/><circle cx="1570" cy="160" r="4" fill="#a9aec0"/>'
    + '<line x1="1250" y1="70" x2="1380" y2="120" stroke="#fff" stroke-width="2.5" opacity=".7"/><circle cx="1384" cy="122" r="4" fill="#fff"/>'
    + MITTE(ohneHintergrund(SCENES.weltall()))
    + '<path d="M0 680 C300 650 600 700 900 670 S1500 650 1800 685 V760 H0Z" fill="#8f93a8"/><path d="M0 720 C400 700 900 740 1800 715 V760 H0Z" fill="#767a91"/>'
    + [[150, 700, 40], [520, 690, 26], [1250, 700, 34], [1640, 705, 44], [900, 712, 20]].map(([x, y, r]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * .28) + '" fill="#6c7087"/>').join('') },
  eisplanet: { boden: 690, svg: () => '<defs>' + grad('isb', [[0, '#071a47'], [.6, '#2a76c8'], [1, '#bfe6ff']]) + '</defs><rect width="1800" height="760" fill="url(#isb)"/>' + sterne(60, 51, 420)
    + '<polygon points="0,560 60,400 150,500 260,350 380,480 470,380 560,470 640,400 720,560" fill="#8fc4ee"/><polygon points="1080,560 1160,420 1250,500 1360,340 1460,470 1560,380 1660,480 1740,410 1820,560" fill="#8fc4ee"/>'
    + [[60, 400], [260, 350], [470, 380], [640, 400], [1160, 420], [1360, 340], [1560, 380], [1740, 410]].map(([x, y]) => '<polygon points="' + x + ',' + y + ' ' + (x + 26) + ',' + (y + 46) + ' ' + (x - 22) + ',' + (y + 40) + '" fill="#fff"/>').join('')
    + '<polygon points="0,640 100,540 220,610 330,520 450,600 560,530 700,640 700,760 0,760" fill="#dff2ff"/><polygon points="1100,640 1220,540 1330,610 1460,520 1580,610 1700,540 1800,600 1800,760 1100,760" fill="#dff2ff"/><rect y="640" width="1800" height="120" fill="#f5fbff"/>'
    + MITTE(ohneHintergrund(SCENES.eisplanet()))
    + [[180, 700], [460, 690], [1240, 700], [1560, 690], [1720, 705]].map(([x, y], k) => '<polygon points="' + (x - 20) + ',' + y + ' ' + x + ',' + (y - 70 - k * 6) + ' ' + (x + 20) + ',' + y + '" fill="' + (k % 2 ? '#b7e8ff' : '#9fdcff') + '"/>').join('') },
  schwarzesloch: { boden: 690, svg: () => '<defs>' + rgrad('gx', [[0, '#ffe9b0', .9], [.4, '#b86bff', .5], [1, '#05031a', 0]], .5, .5, .5) + rgrad('nbl', [[0, '#5b2a9e', .45], [1, '#5b2a9e', 0]], .5, .5, .5) + 
    + rgrad('gpk', [[0, '#ff4fd8', .5], [1, '#ff4fd8', 0]], .5, .5, .5) + rgrad('gwb', [[0, '#ffd6a0', .9], [.3, '#ff6fb5', .6], [.7, '#7b2fd0', .25], [1, '#1a0630', 0]], .5, .5, .5) + '</defs><rect width="1800" height="760" fill="#12031f"/>' + sterne(200, 61, 760)
    + '<ellipse cx="200" cy="250" rx="330" ry="200" fill="url(#gpk)"/><ellipse cx="1620" cy="420" rx="330" ry="200" fill="url(#gpk)"/><ellipse cx="900" cy="320" rx="620" ry="200" fill="url(#gwb)" transform="rotate(-14 900 320)"/>' + '<ellipse cx="320" cy="420" rx="320" ry="160" fill="url(#nbl)"/><ellipse cx="1500" cy="300" rx="300" ry="150" fill="url(#nbl)"/>'
    + '<ellipse cx="260" cy="180" rx="70" ry="24" fill="url(#gx)" transform="rotate(-24 260 180)"/><ellipse cx="1540" cy="160" rx="90" ry="28" fill="url(#gx)" transform="rotate(16 1540 160)"/>'
    + MITTE(ohneHintergrund(SCENES.schwarzesloch()))
    + '<path d="M0 690 C300 660 600 700 900 680 S1500 660 1800 690 V760 H0Z" fill="#1d1238"/><path d="M0 730 C400 715 900 745 1800 725 V760 H0Z" fill="#140c2a"/>'
    + [[120, 690, 1], [420, 682, .8], [1300, 680, .9], [1600, 688, 1.1]].map(([x, y, s]) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><polygon points="-14,0 -6,-56 4,0" fill="#8a5cf0"/><polygon points="0,0 12,-38 22,0" fill="#b18cff"/><polygon points="-26,0 -20,-26 -10,0" fill="#6a3fd0"/></g>').join('') },
  azteken: { boden: 680, svg: () => '<defs>' + grad('asb', [[0, '#3a1d5c'], [.35, '#ff7a59'], [.7, '#ffd08a'], [1, '#ffe9b0']]) + '</defs><rect width="1800" height="760" fill="url(#asb)"/>' + sterne(25, 71, 200)
    + '<circle cx="900" cy="230" r="110" fill="#ffe9a8" opacity=".35"/><circle cx="900" cy="230" r="70" fill="#fff3c4"/>'
    + '<polygon points="0,560 100,440 200,520 300,430 420,520 520,450 620,520 720,440 820,500 900,430 1000,500 1080,440 1180,520 1280,430 1400,520 1500,440 1620,520 1720,450 1800,520 1800,640 0,640" fill="#7a4a63"/>'
    + '<path d="M0 600 C300 550 600 570 900 580 S1500 550 1800 600 V680 H0Z" fill="#1f5a2f"/>'
    + stepSvg(300, 640, 150, 4, 20, '#c9a46a', '#a98250', true) + stepSvg(1450, 640, 170, 5, 20, '#c9a46a', '#a98250', true)
    + stepSvg(900, 670, 600, 7, 54, '#d4b078', '#b08850', true)
    + '<rect y="660" width="1800" height="100" fill="#8f7448"/>' + Array.from({ length: 41 }, (v, k) => '<rect x="' + (k * 44) + '" y="672" width="22" height="14" fill="#6f5a38"/>').join('') + '<rect y="700" width="1800" height="60" fill="#76603c"/>'
    + torchSvg(560, 640) + torchSvg(1240, 640) + torchSvg(760, 620) + torchSvg(1040, 620) + '<ellipse cx="40" cy="740" rx="110" ry="60" fill="#14421f"/><ellipse cx="1760" cy="740" rx="110" ry="60" fill="#14421f"/>' },
  tempel: { boden: 640, svg: () => '<defs>' + grad('tsb', [[0, '#a9d6c0'], [.45, '#4f9a78'], [1, '#1f4a34']]) + grad('tsc', [[0, '#c9c3a2'], [1, '#9a9474']], 1, 0) + '</defs><rect width="1800" height="760" fill="url(#tsb)"/>'
    + [[300, 360], [620, 680], [1120, 1180], [1450, 1510]].map(([a, b], k) => '<polygon points="' + a + ',0 ' + b + ',0 ' + (b + 70 - k * 40) + ',640 ' + (a - 30 + k * 10) + ',640" fill="#fffbe0" opacity=".16"/>').join('')
    + '<path d="M0 520 C300 470 600 520 900 490 S1500 470 1800 510 V640 H0Z" fill="#2f6a4a" opacity=".8"/>'
    + baum(70, 64, 18, '#2b2214', [[0, 20, 150, 70, '#1d5a34'], [60, 60, 110, 50, '#236a3c']]) + baum(330, 50, -14, '#33281a', [[0, 20, 120, 55, '#1d5a34']]) + baum(1480, 54, 16, '#2b2214', [[0, 20, 130, 55, '#1d5a34']]) + baum(1740, 70, -20, '#33281a', [[0, 10, 160, 70, '#236a3c']])
    // Tempel mit Säulen und Giebeldach, von Ranken überwachsen
    + '<rect x="600" y="300" width="600" height="270" fill="#2a3a30"/>'
    + [630, 715, 800, 885, 970, 1055, 1140].map(x => '<rect x="' + (x - 22) + '" y="300" width="44" height="270" fill="url(#tsc)"/><rect x="' + (x - 30) + '" y="292" width="60" height="14" fill="#8a8466"/><rect x="' + (x - 30) + '" y="562" width="60" height="12" fill="#8a8466"/>').join('')
    + '<rect x="580" y="250" width="640" height="50" fill="#b3ad8c"/><rect x="580" y="292" width="640" height="10" fill="#8a8466"/><polygon points="570,252 900,120 1230,252" fill="#c9c3a2"/><polygon points="620,244 900,140 1180,244" fill="#b3ad8c"/><circle cx="900" cy="205" r="22" fill="#e8c24a"/><circle cx="900" cy="205" r="12" fill="#b88a2a"/>'
    + '<rect x="560" y="574" width="680" height="22" fill="#a39d7e"/><rect x="530" y="596" width="740" height="22" fill="#8f8a6c"/><rect x="500" y="618" width="800" height="22" fill="#7d785e"/>'
    + '<path d="M600 250 C620 300 600 340 615 400 M700 250 C690 290 712 330 700 380 M1110 250 C1125 300 1100 350 1118 420 M1190 250 C1180 300 1196 330 1186 370 M860 140 C840 170 860 190 845 230" stroke="#3f9a4a" stroke-width="7" fill="none" stroke-linecap="round"/>'
    + [[612, 330], [702, 300], [1116, 350], [1188, 320], [850, 200]].map(([x, y], k) => blatt(x, y, k % 2 ? 160 : 200, .45, '#3faa52')).join('')
    + '<rect y="640" width="1800" height="120" fill="#28502f"/><ellipse cx="120" cy="720" rx="200" ry="60" fill="#163a20"/><ellipse cx="1690" cy="720" rx="200" ry="60" fill="#163a20"/>'
    + palmSvg(520, 650, 1, 20, '#1f4a2a') + palmSvg(1290, 650, 1, -22, '#1f4a2a') },
  aegypten: { boden: 650, svg: () => '<defs>' + grad('esb', [[0, '#69c4f0'], [.55, '#ffe0a0'], [1, '#ffb25a']]) + '</defs><rect width="1800" height="760" fill="url(#esb)"/>' + vogel(300, 150, 1) + vogel(360, 190, .8) + vogel(1400, 130, 1) + vogel(1470, 170, .7)
    + '<path d="M0 490 C200 460 450 520 700 500 V760 H0Z" fill="#e8c27a"/><path d="M1100 480 C1300 450 1550 500 1800 470 V760 H1100Z" fill="#e8c27a"/>'
    + pyrSvg(380, 560, 220, 170, '#d8a94e', '#b8863a') + pyrSvg(1320, 560, 190, 150, '#d8a94e', '#b8863a') + pyrSvg(1600, 560, 120, 90, '#d8a94e', '#b8863a')
    + '<path d="M0 570 C200 545 450 590 700 560 V760 H0Z" fill="#f0cc82"/><path d="M1100 580 C1300 560 1550 590 1800 565 V760 H1100Z" fill="#f0cc82"/>'
    + '<path d="M0 630 C250 610 480 660 700 640 V760 H0Z" fill="#e3b866"/><path d="M1100 620 C1350 600 1550 650 1800 625 V760 H1100Z" fill="#e3b866"/>'
    + MITTE(ohneHintergrund(SCENES.aegypten())) + '<rect x="560" y="470" width="26" height="170" fill="#c99a4a"/><polygon points="560,470 573,440 586,470" fill="#e3b866"/>' + palmSvg(120, 660, 1.2, 20) + palmSvg(1700, 660, 1.2, -22) + palmSvg(1500, 650, .9, 14) },
  pyramidennacht: { boden: 660, svg: () => '<defs>' + grad('nsb', [[0, '#04061f'], [.6, '#1b2a6b'], [1, '#3a3a6b']]) + '</defs><rect width="1800" height="760" fill="url(#nsb)"/>' + sterne(100, 81, 480)
    + '<path d="M0 515 C250 495 450 535 700 520 V760 H0Z" fill="#1d2150"/><path d="M1100 510 C1300 490 1550 530 1800 505 V760 H1100Z" fill="#1d2150"/>'
    + pyrSvg(380, 570, 220, 170, '#3a4686', '#232c63') + pyrSvg(1320, 570, 190, 150, '#3a4686', '#232c63') + pyrSvg(1600, 570, 120, 90, '#3a4686', '#232c63')
    + '<path d="M0 585 C250 565 450 600 700 580 V760 H0Z" fill="#2a2d62"/><path d="M1100 570 C1350 555 1550 595 1800 575 V760 H1100Z" fill="#2a2d62"/>'
    + '<path d="M0 650 C250 630 480 680 700 660 V760 H0Z" fill="#1c1f4a"/><path d="M1100 650 C1350 630 1550 670 1800 645 V760 H1100Z" fill="#1c1f4a"/>'
    + MITTE(ohneHintergrund(SCENES.pyramidennacht())) + pyrSvg(800, 600, 760, 430, '#3a4686', '#232c63') + '<path d="M0 610 C300 590 600 620 900 600 S1500 590 1800 610 V760 H0Z" fill="#1c1f4a"/>' + '<ellipse cx="1480" cy="670" rx="60" ry="24" fill="#ff9a3a" opacity=".3"/><ellipse cx="1480" cy="660" rx="9" ry="14" fill="#ff7a1a"/><ellipse cx="1480" cy="663" rx="5" ry="8" fill="#ffd23f"/>'
    + (k => k(150, 1) + k(240, .8))((x, s2) => '<g transform="translate(' + x + ' 650) scale(' + s2 + ')" fill="#0d1238"><ellipse cx="0" cy="-40" rx="38" ry="20"/><ellipse cx="-8" cy="-60" rx="14" ry="12"/><rect x="-30" y="-30" width="7" height="32"/><rect x="-14" y="-30" width="7" height="32"/><rect x="10" y="-30" width="7" height="32"/><rect x="24" y="-30" width="7" height="32"/><path d="M30 -46 L52 -78 L64 -74 L60 -66 L48 -62 L38 -40Z"/></g>')
    + '<g transform="translate(1110 660)"><polygon points="-80,0 0,-90 80,0" fill="#5a3a6a"/><polygon points="-20,0 0,-90 20,0" fill="#ffb84a" opacity=".85"/><line x1="0" y1="-90" x2="0" y2="-110" stroke="#2a1a3a" stroke-width="4"/></g>'
    + [1010, 1060, 1170, 1220].map((x, k) => '<line x1="' + x + '" y1="560" x2="' + x + '" y2="660" stroke="#2a1a3a" stroke-width="3"/><circle cx="' + x + '" cy="556" r="12" fill="#ffcf6b" opacity=".35"/><circle cx="' + x + '" cy="556" r="6" fill="#ffd97a"/>').join('')
    + palmSvg(140, 680, 1.2, 20, '#0d1238') + palmSvg(1700, 680, 1.2, -22, '#0d1238') },
  oase: { boden: 650, svg: () => '<defs>' + grad('osb', [[0, '#7fd0ff'], [.5, '#ffe9b0'], [1, '#ffd08a']]) + '</defs><rect width="1800" height="760" fill="url(#osb)"/>' + vogel(1300, 160, 1) + vogel(1360, 200, .8)
    + '<path d="M0 460 C250 420 450 490 700 470 V760 H0Z" fill="#e8c27a"/><path d="M1100 440 C1300 410 1550 470 1800 440 V760 H1100Z" fill="#e8c27a"/>'
    + '<path d="M0 515 C250 480 450 540 700 520 V760 H0Z" fill="#f0cc82"/><path d="M1100 500 C1350 470 1550 530 1800 505 V760 H1100Z" fill="#f0cc82"/>'
    + '<path d="M0 650 C250 630 480 680 700 660 V760 H0Z" fill="#e3b866"/><path d="M1100 650 C1350 630 1550 670 1800 645 V760 H1100Z" fill="#e3b866"/>'
    + MITTE(ohneHintergrund(SCENES.oase())) + palmSvg(160, 650, 1.3, 22) + palmSvg(520, 640, 1, -18) + palmSvg(1320, 640, 1.05, 20) + palmSvg(1680, 650, 1.3, -24)
    + '<ellipse cx="380" cy="660" rx="40" ry="14" fill="#c79a52"/><ellipse cx="1500" cy="664" rx="50" ry="16" fill="#c79a52"/><polygon points="1560,650 1610,650 1585,600" fill="#c24a3a"/>' },
  malediven: { boden: 680, svg: () => '<defs>' + grad('msb', [[0, '#5fd0ff'], [1, '#d6f6ff']]) + grad('mlb', [[0, '#14b8d4'], [.5, '#3fe0e0'], [1, '#c8fbf0']]) + '</defs><rect width="1800" height="760" fill="url(#msb)"/>'
    + [[260, 140, 70], [520, 230, 50], [1300, 120, 64], [1600, 210, 54]].map(([x, y, r]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * .25) + '" fill="#fff"/><ellipse cx="' + (x + r * .4) + '" cy="' + (y - 10) + '" rx="' + (r * .6) + '" ry="' + (r * .22) + '" fill="#fff"/>').join('')
    + '<rect y="330" width="1800" height="430" fill="url(#mlb)"/><path d="M0 415 C300 395 600 440 900 410 S1500 395 1800 420 V470 H0Z" fill="#0fb2cc" opacity=".35"/>'
    + huette(260, 470) + huette(1350, 520) + '<path d="M560 560 l60 0 l-10 14 l-40 0z" fill="#8a5a2b"/><polygon points="590,560 590,520 612,556" fill="#fff"/>'
    + MITTE(ohneHintergrund(SCENES.malediven()))
    + '<path d="M0 700 C200 670 450 690 720 700 V760 H0Z" fill="#f6e6b4"/><path d="M1080 700 C1350 690 1600 670 1800 700 V760 H1080Z" fill="#f6e6b4"/>'
    + palmSvg(140, 710, 1.3, 26) + palmSvg(1680, 710, 1.35, -28) },
  strandabend: { boden: 690, svg: () => '<defs>' + grad('ssb', [[0, '#3a1d6e'], [.3, '#ff6b6b'], [.6, '#ffb36b'], [1, '#ffe0a0']]) + grad('swb', [[0, '#ff9a5a'], [1, '#0b3a6b']]) + '</defs><rect width="1800" height="760" fill="url(#ssb)"/>'
    + '<rect y="430" width="1800" height="330" fill="url(#swb)"/>' + vogel(300, 200, 1.1) + vogel(380, 240, .8) + vogel(1450, 180, 1)
    + '<g transform="translate(1450 470) scale(.7)"><polygon points="0,0 0,-60 34,-10" fill="#fff"/><polygon points="-4,0 -4,-48 -30,-8" fill="#ffd2a0"/><polygon points="-36,2 36,2 28,14 -28,14" fill="#5a3a1a"/></g>'
    + MITTE(ohneHintergrund(SCENES.strandabend()))
    + '<path d="M0 700 C250 660 500 690 760 700 V760 H0Z" fill="#1b2a3a"/><path d="M1040 700 C1300 690 1550 660 1800 700 V760 H1040Z" fill="#1b2a3a"/>'
    + palmSvg(160, 740, 1.5, 30, '#0a1a24') + palmSvg(420, 740, 1.1, -20, '#0a1a24') + palmSvg(1380, 740, 1.1, 22, '#0a1a24') + palmSvg(1660, 740, 1.5, -32, '#0a1a24') }
});
const sceneSvg = body => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 760" preserveAspectRatio="xMidYMax slice">' + body + '</svg>';
const svgBg = body => "url('data:image/svg+xml," + encodeURIComponent(sceneSvg(body)).replace(/'/g, '%27') + "')";
// Nur noch diese 12 Szenen und „Standard“ sind Kulissen (Entscheidung 19.12.2026). Alle anderen Kulissen werden
// ausgeblendet (off), aber nicht aus COS gelöscht: Die Reihenfolge ist Teil der Spielstand-Codes.
const PREIS = 500;   // Monster-Coins je Szene im Monster-Laden
if (typeof COS !== 'undefined') COS.forEach(c => { if (c.s === 'bg' && c.k !== 'welt' && !SCENES[c.k]) c.off = true; });
// Hochformat als Kulisse eintragen (wie im MuDiverse)
// Ab 26.12.2026: gemalte Bilder statt der gezeichneten Szenen (ChatGPT, Thema unverändert, Prompts: claude/Kulissen_Prompts.md).
// kern/kulissen/<name>-breit.webp (1800 × 760, Umkleidezimmer) und <name>-hoch.webp (Mitte, 400 × 760 in doppelter Auflösung).
// Boden (Füße des Monsters) bei 680 von 760. Die gezeichneten Szenen oben bleiben als Ersatz, falls kein Bildpfad ermittelt werden kann.
const BILD_BODEN = 680;
// Farben am oberen und unteren Bildrand (aus den Bildern gemessen, 27.12.2026): Damit wird in Kästchen, die höher sind als
// die breite Szene, oben der Himmel und unten der Boden weitergeführt („ganze Kulisse in Miniatur“, monsterStage).
const RAND = { aegypten: ['#90d6f3', '#f7b65a'], azteken: ['#c3545d', '#eeab75'], dschungel: ['#3a6332', '#496418'], eisplanet: ['#012c6d', '#d7ecfd'],
  malediven: ['#79d0f9', '#feefd6'], oase: ['#9dd8f7', '#fbb860'], pyramidennacht: ['#0a0f3e', '#313177'], schwarzesloch: ['#110120', '#3c1459'],
  strandabend: ['#732d6d', '#5f3149'], tempel: ['#83a88c', '#7b9438'], unterwasser: ['#49cff3', '#fcdb9b'], weltall: ['#1a256f', '#a29aa9'] };
const BILD_ORDNER = (() => { try { const s = document.currentScript && document.currentScript.src; return s ? new URL('kulissen/', s).href : ''; } catch (e) { return ''; } })();
const bild = (k, art) => BILD_ORDNER + k + '-' + art + '.webp';
if (typeof COS !== 'undefined') Object.keys(SCENES).forEach(k => { const c = COS.find(x => x.s === 'bg' && x.k === k); if (!c) return;
  if (BILD_ORDNER) { c.g = "url('" + bild(k, 'hoch') + "')"; c.bd = BILD_BODEN; c.gb = "url('" + bild(k, 'breit') + "')"; if (RAND[k]) { c.fo = RAND[k][0]; c.fu = RAND[k][1]; } }
  else { c.g = svgBg(BREIT[k] ? '<g transform="translate(-700 0)">' + BREIT[k].svg() + '</g>' : SCENES[k]()); if (BREIT[k]) c.bd = BREIT[k].boden; }
  c.sz = 'cover'; c.ps = 'center bottom'; delete c.d; c.szene = true; });   // bd: Boden der Szene (für monsterStage)
window.MonsterSzenen = { PREIS, NAMEN: Object.keys(SCENES), hoch: k => SCENES[k] ? SCENES[k]() : '',
  breit: k => BILD_ORDNER && SCENES[k] ? '<image href="' + bild(k, 'breit') + '" x="0" y="0" width="1800" height="760" preserveAspectRatio="none"/>' : BREIT[k] ? BREIT[k].svg() : '',
  boden: k => BILD_ORDNER && SCENES[k] ? BILD_BODEN : (BREIT[k] || {}).boden || 640, hatBreit: k => !!BREIT[k],
  bild: (k, art) => BILD_ORDNER && SCENES[k] ? bild(k, art || 'breit') : '' };
})();
