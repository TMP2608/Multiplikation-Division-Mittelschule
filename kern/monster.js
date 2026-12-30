// Monster-Baustein: zeichnet das Monster eines Kindes
// Gemeinsame Datei für alle Monster-Spiele der Lernplattform. Braucht vorher kern/monster-teile.js.
//
// Benutzung:  monsterSVG({look, level, form, expr, blink, cls})  →  SVG-Text des Monsters
//   look  = ausgerüstete Gegenstände je Platz, z. B. {color: 0, eyes: 40, head: 55} (Nummern aus COS)
//   level = Level des Kindes (bestimmt die Stufe, siehe STAGE_LEVELS)   stage = Stufe direkt (überschreibt level, z. B. gesicherte Stufe)
//   form  = Grundform: rund (Standard), flausch, birne, stachel, glibber, stern (Pass-Finale) – siehe FORM_BODY
//   expr  = Gesichtsausdruck: freude, strahlen, nachdenken, anstrengen, jubel, aufmuntern, staunen, blinzeln – siehe EXPR
//   blink = true: Augen blinzeln ab und zu (CSS-Animation, aus im ruhigen Modus)
//   cls   = zusätzliche CSS-Klasse
//   Ohne form und expr sieht das Monster genau so aus wie bisher.
// monsterStage({...wie oben, size, deko, stageCls})  →  Monster vor seiner Kulisse (HTML)
// Weitere: petArtSVG(art), swatchBg(farbe), lookItem(look, platz), kulisseCSS(gegenstand), stageFor(level), STAGE_NAMES, STAGE_TEXT

// Stufen des Monsters je nach Level
// Stufen (ab 1.32): Baby 1 · Hörnchen 8 · Flügel 16 · Glanz 25 · Legende 35 · Mythos 50
const STAGE_LEVELS = [1, 8, 16, 25, 35, 50];
const STAGE_NAMES = ['Baby-Monster', 'Hörnchen-Monster', 'Flügel-Monster', 'Glanz-Monster', 'Legenden-Monster', 'Mythos-Monster'];
const STAGE_TEXT = ['', 'Es hat jetzt Hörner!', 'Es hat jetzt Flügel!', 'Es schimmert jetzt!', 'Es ist jetzt ein leuchtendes Legenden-Monster!', 'Es ist jetzt ein Mythos-Monster!'];
const stageFor = L => STAGE_LEVELS.reduce((s, v, i) => (L || 1) >= v ? i : s, 0);
// Lieblingsanimation (ab 1.34): wird mit dem Level freigeschaltet und läuft, wenn das Monster in Ruhe gezeigt wird (Klasse manim-<k>)
const ANIMS = [{k:'', n:'Keine', lv:1}, {k:'huepfer', n:'Hüpfer', lv:20}, {k:'tanz', n:'Freudentanz', lv:30}, {k:'schweben', n:'Schweben', lv:50}];

const {monsterSVG, petArtSVG, handArtSVG, swatchBg, lookItem, colorFill, monsterStage, kulisseCSS, FORM_BODY, FORM_ORDER, EXPR} = (() => {
let svgUid = 0;   // eigener Zähler für eindeutige SVG-Kennungen (m1, m2, …)
function shade(hex, f){ const n = parseInt(hex.slice(1), 16); return '#' + [(n>>16)&255, (n>>8)&255, n&255].map(v => Math.round(v * f).toString(16).padStart(2,'0')).join(''); }
// ---------- Zeichnen ----------
const BODY_D = 'M100 46 C152 46 174 88 172 130 C170 170 142 194 100 194 C58 194 30 170 28 130 C26 88 48 46 100 46 Z';
const W = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/>';
const Pp = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (c || '#1b1340') + '"/>';
const SH = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3.2) + '" fill="#fff"/>';
function starPath(cx, cy, R, r){ let d = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return d + 'Z'; }
function heartPath(cx, cy, s){ return 'M' + cx + ' ' + (cy + s * .9) + ' C' + (cx - s * 1.6) + ' ' + (cy - s * .2) + ' ' + (cx - s * .7) + ' ' + (cy - s * 1.3) + ' ' + cx + ' ' + (cy - s * .45) + ' C' + (cx + s * .7) + ' ' + (cy - s * 1.3) + ' ' + (cx + s * 1.6) + ' ' + (cy - s * .2) + ' ' + cx + ' ' + (cy + s * .9) + 'Z'; }
const DARK = '#1b1340', MOUTH = '#3b1030';
const EYES = {
  normal: () => W(76,106,19) + W(124,106,19) + Pp(79,110,9) + Pp(127,110,9) + SH(82,106) + SH(130,106),
  froh: () => '<path d="M60 112 Q76 92 92 112 M108 112 Q124 92 140 112" fill="none" stroke="' + DARK + '" stroke-width="6" stroke-linecap="round"/>',
  boese: c => EYES.normal() + '<path d="M56 84 L94 96 M144 84 L106 96" stroke="' + c.dk + '" stroke-width="7" stroke-linecap="round"/>',
  muede: c => EYES.normal() + '<path d="M57 106 A19 19 0 0 1 95 106 Z M105 106 A19 19 0 0 1 143 106 Z" fill="' + c.dk + '"/>',
  schielen: () => W(76,106,19) + W(124,106,19) + Pp(87,109,9) + Pp(113,109,9) + SH(90,105) + SH(116,105),
  wimpern: () => EYES.normal() + '<path d="M62 92 L56 82 M76 87 L76 76 M90 92 L96 82 M110 92 L104 82 M124 87 L124 76 M138 92 L144 82" stroke="' + DARK + '" stroke-width="4" stroke-linecap="round"/>',
  stern: () => W(76,106,19) + W(124,106,19) + '<path d="' + starPath(78,107,12,5) + starPath(126,107,12,5) + '" fill="#ffc400" stroke="#c48a00" stroke-width="1.5"/>',
  herz: () => W(76,106,19) + W(124,106,19) + '<path d="' + heartPath(78,108,8) + heartPath(126,108,8) + '" fill="#ff3d7f"/>',
  zyklop: () => W(100,100,28) + Pp(103,104,13) + SH(108,98,4.5),
  spirale: () => W(76,106,19) + W(124,106,19) + [76, 124].map(x => '<path d="M' + x + ' 106 m-1 0 a1.5 1.5 0 1 1 3 0 a4 4 0 1 1 -8 0 a7 7 0 1 1 14 0 a10 10 0 1 1 -20 0" fill="none" stroke="' + DARK + '" stroke-width="3"/>').join(''),
  drei: () => W(66,110,14) + W(100,92,14) + W(134,110,14) + Pp(68,113,7) + Pp(102,95,7) + Pp(136,113,7) + SH(70,110,2.5) + SH(104,92,2.5) + SH(138,110,2.5),
  laser: () => '<circle cx="76" cy="106" r="25" fill="#ff3b3b" opacity=".35"/><circle cx="124" cy="106" r="25" fill="#ff3b3b" opacity=".35"/><circle cx="76" cy="106" r="18" fill="#ff3b3b"/><circle cx="124" cy="106" r="18" fill="#ff3b3b"/><circle cx="76" cy="106" r="7" fill="#ffe0e0"/><circle cx="124" cy="106" r="7" fill="#ffe0e0"/>',
  glitzer: () => W(76,106,19) + W(124,106,19) + Pp(78,109,10,'#e0218a') + Pp(126,109,10,'#e0218a') + SH(82,104,3.5) + SH(130,104,3.5) + SH(74,113,2) + SH(122,113,2) + '<path d="' + starPath(52,86,6,2) + starPath(148,86,6,2) + '" fill="#ffe066"/>'
};
const MOUTHS = {
  zaehne: () => '<path d="M80 138 Q100 164 120 138 Z" fill="' + MOUTH + '" stroke="' + MOUTH + '" stroke-width="4" stroke-linejoin="round"/><rect x="89" y="138" width="9" height="8" rx="1.5" fill="#fff"/><rect x="102" y="138" width="9" height="8" rx="1.5" fill="#fff"/>',
  laecheln: () => '<path d="M78 140 Q100 162 122 140" fill="none" stroke="' + MOUTH + '" stroke-width="6" stroke-linecap="round"/>',
  breit: () => '<path d="M68 134 Q100 182 132 134 Z" fill="' + MOUTH + '" stroke="' + MOUTH + '" stroke-width="4" stroke-linejoin="round"/><path d="M73 135 L127 135 L125 142 L75 142 Z" fill="#fff"/>',
  zunge: () => '<path d="M80 138 Q100 164 120 138 Z" fill="' + MOUTH + '" stroke="' + MOUTH + '" stroke-width="4" stroke-linejoin="round"/><ellipse cx="104" cy="158" rx="10" ry="10" fill="#ff6b8b" stroke="#d94a6a" stroke-width="2"/>',
  o: () => '<ellipse cx="100" cy="148" rx="11" ry="14" fill="' + MOUTH + '"/>',
  katze: () => '<path d="M80 140 Q90 153 100 142 Q110 153 120 140" fill="none" stroke="' + MOUTH + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  vampir: () => MOUTHS.laecheln() + '<path d="M85 147 L89 160 L94 150 Z M106 150 L111 160 L115 147 Z" fill="#fff" stroke="' + MOUTH + '" stroke-width="1.5" stroke-linejoin="round"/>',
  bart: () => '<path d="M84 148 Q100 160 116 148" fill="none" stroke="' + MOUTH + '" stroke-width="5" stroke-linecap="round"/><path d="M100 136 C90 126 70 130 64 142 C76 136 88 140 100 142 C112 140 124 136 136 142 C130 130 110 126 100 136 Z" fill="#5a3418"/>',
  kaugummi: () => '<ellipse cx="96" cy="146" rx="6" ry="7" fill="' + MOUTH + '"/><circle cx="114" cy="150" r="17" fill="#ff9ad5" stroke="#ff4fa3" stroke-width="2.5"/><circle cx="108" cy="144" r="4" fill="#fff" opacity=".8"/>',
  monster: () => '<path d="M68 134 Q100 178 132 134 Z" fill="' + MOUTH + '"/><path d="M70 135 L78 146 L86 136 L94 148 L102 136 L110 148 L118 136 L126 146 L130 135 Z" fill="#fff"/>',
  troete: () => MOUTHS.laecheln() + '<path d="M114 149 L156 145" stroke="#ff4fa3" stroke-width="9" stroke-linecap="round"/><path d="M114 149 L156 145" stroke="#ffd23f" stroke-width="9" stroke-dasharray="6 7"/><path d="M156 145 q15 -2 13 10 q-2 9 -11 4" fill="none" stroke="#3ee6ff" stroke-width="5" stroke-linecap="round"/>'
};
const PATTERNS = {
  none: () => '',
  punkte: () => [[60,72,9],[140,80,11],[50,132,9],[152,140,8],[82,182,10],[130,180,8],[102,58,6],[162,110,6],[40,100,6],[112,170,6]].map(([x,y,r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" opacity=".3"/>').join(''),
  streifen: c => [60,88,116,144,172].map(y => '<rect x="0" y="' + y + '" width="200" height="12" fill="' + c.dk + '" opacity=".25"/>').join(''),
  flecken: c => [[58,80,17,12],[144,96,19,13],[60,162,14,18],[150,166,16,12],[110,66,11,8],[100,186,14,8]].map(([x,y,rx,ry]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c.dk + '" opacity=".38"/>').join(''),
  sterne: () => '<path d="' + [[58,74],[146,70],[44,140],[156,150],[100,184],[124,60],[70,176]].map(([x,y]) => starPath(x,y,8,3.5)).join('') + '" fill="#fff" opacity=".5"/>',
  herzen: () => '<path d="' + [[58,76],[146,74],[44,142],[156,152],[100,184],[70,176],[130,178]].map(([x,y]) => heartPath(x,y,7)).join('') + '" fill="#ff4fa3" opacity=".5"/>',
  schuppen: c => { let s = ''; for (let y = 56, r = 0; y < 200; y += 15, r++) for (let x = (r % 2) * 9; x < 200; x += 18) s += 'M' + x + ' ' + y + ' a9 9 0 0 0 18 0 '; return '<path d="' + s + '" fill="none" stroke="' + c.dk + '" stroke-width="2.5" opacity=".35"/>'; },
  blitze: () => [[46,70],[134,62],[52,150],[140,148]].map(([x,y]) => '<path d="M' + x + ' ' + y + ' l14 0 l-8 14 l12 0 l-22 28 l6 -19 l-10 0 Z" fill="#ffd23f" opacity=".8"/>').join(''),
  karo: () => { let s = ''; for (let v = 4; v < 200; v += 12) s += 'M' + v + ' 0 V210 M0 ' + v + ' H200 '; return '<path d="' + s + '" stroke="#fff" stroke-width="1.3" opacity=".28"/>'; },
  zahlen: () => [['7',46,80],['×',140,76],['3',150,150],['=',52,150],['9',100,186],['2',122,58],['5',72,178]].map(([t,x,y]) => '<text x="' + x + '" y="' + y + '" font-size="24" font-weight="900" fill="#fff" opacity=".35">' + t + '</text>').join(''),
  tiger: c => '<path d="M28 74 Q48 80 58 72 M24 100 Q46 104 60 96 M26 128 Q46 130 56 122 M30 156 Q48 156 58 150 M172 74 Q152 80 142 72 M176 100 Q154 104 140 96 M174 128 Q154 130 144 122 M170 156 Q152 156 142 150 M92 46 Q100 60 108 46" fill="none" stroke="' + c.dk + '" stroke-width="7" stroke-linecap="round" opacity=".6"/>',
  sternbild: () => '<path d="M50 80 L76 66 L96 84 L132 70 L150 94 M58 150 L84 170 L120 162 L146 176" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>' + [[50,80],[76,66],[96,84],[132,70],[150,94],[58,150],[84,170],[120,162],[146,176]].map(([x,y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="#fff"/>').join(''),
  glitzer: () => { let s = ''; for (let k = 0; k < 26; k++){ const x = (k * 53) % 150 + 25, y = (k * 37) % 150 + 50; s += '<circle cx="' + x + '" cy="' + y + '" r="' + (k % 3 + 1.5) + '" fill="' + (k % 2 ? '#fff' : '#ffe066') + '" opacity=".85"/>'; } return s; }
};
const FACES = {
  sommersprossen: c => [[52,128],[59,134],[48,137],[148,128],[141,134],[152,137]].map(([x,y]) => '<circle cx="' + x + '" cy="' + y + '" r="2.3" fill="' + c.dk + '" opacity=".55"/>').join(''),
  sternwangen: () => '<path d="' + starPath(56,134,8,3.5) + starPath(144,134,8,3.5) + '" fill="#ffd23f"/>',
  maske: () => '<path d="M48 98 Q60 82 100 92 Q140 82 152 98 Q154 120 132 124 Q112 126 100 112 Q88 126 68 124 Q46 120 48 98 Z" fill="#1b1340"/><path d="M50 100 L30 92 M150 100 L170 92" stroke="#1b1340" stroke-width="5" stroke-linecap="round"/>',
  tarnfarbe: () => '<path d="M44 124 L66 118 M46 136 L66 130 M134 118 L156 124 M134 130 L154 136" stroke="#2f5d2a" stroke-width="5" stroke-linecap="round"/>',
  nerd: () => '<circle cx="76" cy="106" r="22" fill="rgba(255,255,255,.18)" stroke="#2b2b2b" stroke-width="5"/><circle cx="124" cy="106" r="22" fill="rgba(255,255,255,.18)" stroke="#2b2b2b" stroke-width="5"/><path d="M98 104 Q100 99 102 104" fill="none" stroke="#2b2b2b" stroke-width="5"/>',
  sonnenbrille: () => '<rect x="50" y="92" width="48" height="28" rx="11" fill="#111"/><rect x="102" y="92" width="48" height="28" rx="11" fill="#111"/><rect x="94" y="100" width="12" height="5" fill="#111"/><path d="M58 99 L72 99 M110 99 L124 99" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>',
  herzbrille: () => '<path d="' + heartPath(76,108,16) + heartPath(124,108,16) + '" fill="#ff4fa3" stroke="#c2185b" stroke-width="3" opacity=".95"/><path d="M96 102 L104 102" stroke="#c2185b" stroke-width="4"/>',
  monokel: () => '<circle cx="124" cy="106" r="23" fill="rgba(255,255,255,.18)" stroke="#e0a400" stroke-width="4"/><path d="M146 114 Q160 140 150 172" fill="none" stroke="#e0a400" stroke-width="2"/>',
  augenklappe: () => '<path d="M36 84 L164 118" stroke="#1b1340" stroke-width="4"/><circle cx="76" cy="106" r="21" fill="#1b1340"/>',
  visier: () => '<rect x="42" y="88" width="116" height="34" rx="17" fill="rgba(62,230,255,.55)" stroke="#e8f0ff" stroke-width="4"/><path d="M54 96 L84 96" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>',
  pflaster: () => '<text x="150" y="92" font-size="26" text-anchor="middle">🩹</text>'
};
const HEADS = {
  katzenohren: c => '<path d="M58 72 L64 22 L96 52 Z M142 72 L136 22 L104 52 Z" fill="' + c.fill + '" stroke="' + c.dk + '" stroke-width="3" stroke-linejoin="round"/><path d="M67 60 L69 36 L86 52 Z M133 60 L131 36 L114 52 Z" fill="#ff9ac0"/>',
  hasenohren: c => '<ellipse cx="78" cy="20" rx="13" ry="36" transform="rotate(-10 78 20)" fill="' + c.fill + '" stroke="' + c.dk + '" stroke-width="3"/><ellipse cx="122" cy="20" rx="13" ry="36" transform="rotate(10 122 20)" fill="' + c.fill + '" stroke="' + c.dk + '" stroke-width="3"/><ellipse cx="78" cy="22" rx="6" ry="26" transform="rotate(-10 78 22)" fill="#ff9ac0"/><ellipse cx="122" cy="22" rx="6" ry="26" transform="rotate(10 122 22)" fill="#ff9ac0"/>',
  antennen: () => '<path d="M82 54 L66 14 M118 54 L134 14" stroke="#1b1340" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="12" r="8" fill="#ff4fa3"/><circle cx="134" cy="12" r="8" fill="#3ee6ff"/>',
  kochmuetze: () => '<circle cx="78" cy="30" r="15" fill="#fff"/><circle cx="100" cy="20" r="18" fill="#fff"/><circle cx="122" cy="30" r="15" fill="#fff"/><rect x="70" y="34" width="60" height="22" rx="5" fill="#fff" stroke="#d6dbe6" stroke-width="2"/>',
  propeller: () => '<path d="M62 62 Q100 18 138 62 Z" fill="#ff5d73"/><path d="M100 22 Q86 40 82 62 L100 62 Z" fill="#ffd23f"/><path d="M100 22 Q114 40 118 62 L100 62 Z" fill="#3ee6ff"/><rect x="98" y="8" width="4" height="16" fill="#555"/><ellipse cx="85" cy="8" rx="16" ry="5" fill="#3d8bff"/><ellipse cx="115" cy="8" rx="16" ry="5" fill="#ff4fa3"/>',
  heiligenschein: () => '<ellipse cx="100" cy="22" rx="36" ry="9" fill="none" stroke="#ffe066" stroke-width="8" opacity=".9"/><ellipse cx="100" cy="22" rx="36" ry="9" fill="none" stroke="#fffbe0" stroke-width="2"/>',
  zauberhut: () => '<ellipse cx="100" cy="56" rx="50" ry="10" fill="#4b2aa8"/><path d="M68 56 Q86 30 98 -8 Q112 26 132 56 Z" fill="#6b3fe0"/><path d="' + starPath(88,40,7,3) + starPath(108,22,5,2) + '" fill="#ffd23f"/>',
  wikinger: () => '<path d="M62 52 Q36 46 38 14 Q48 38 66 42 Z M138 52 Q164 46 162 14 Q152 38 134 42 Z" fill="#fff6dc" stroke="#a89060" stroke-width="2.5"/><path d="M60 64 Q100 8 140 64 Z" fill="#b8c2d1" stroke="#6c7a8c" stroke-width="3"/><rect x="58" y="56" width="84" height="10" rx="4" fill="#8a96a8"/><circle cx="100" cy="36" r="4" fill="#6c7a8c"/>',
  safari: () => '<ellipse cx="100" cy="58" rx="62" ry="11" fill="#c9a260"/><path d="M66 58 Q68 24 100 22 Q132 24 134 58 Z" fill="#e3c27e"/><rect x="66" y="47" width="68" height="9" fill="#6b4a1f"/>',
  astronaut: () => '<circle cx="100" cy="104" r="84" fill="rgba(190,225,255,.16)" stroke="#e8f0ff" stroke-width="6"/><path d="M44 78 Q58 40 98 28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>',
  partyhut: c => '<defs><clipPath id="' + c.id + 'ph"><path d="M100 -6 L74 58 L126 58 Z"/></clipPath></defs><g clip-path="url(#' + c.id + 'ph)"><rect x="60" y="-10" width="80" height="70" fill="#ff4fa3"/><rect x="60" y="12" width="80" height="9" fill="#ffd23f"/><rect x="60" y="32" width="80" height="9" fill="#3ee6ff"/><rect x="60" y="50" width="80" height="9" fill="#ffd23f"/></g><circle cx="100" cy="-6" r="8" fill="#ffd23f"/>'
};
const BODIES = {
  schal: () => '<path d="M34 160 Q100 188 166 160 L166 175 Q100 203 34 175 Z" fill="#ff5d73"/><path d="M48 166 L48 180 M64 171 L64 186 M136 171 L136 186 M152 166 L152 180" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M124 178 L140 176 L146 206 L128 206 Z" fill="#e8394f"/>',
  fliege: () => '<path d="M100 172 L78 160 L78 184 Z M100 172 L122 160 L122 184 Z" fill="#ff4fa3" stroke="#c2185b" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="172" r="6.5" fill="#c2185b"/>',
  krawatte: () => '<path d="M93 164 L107 164 L105 172 L113 196 L100 206 L87 196 L95 172 Z" fill="#3d8bff" stroke="#1d5fc0" stroke-width="2" stroke-linejoin="round"/>',
  halstuch: () => '<path d="M58 160 Q100 176 142 160 L100 198 Z" fill="#ff5d73" stroke="#c9304a" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="176" r="3" fill="#fff"/><circle cx="88" cy="170" r="2.5" fill="#fff"/><circle cx="112" cy="170" r="2.5" fill="#fff"/>',
  kette: () => '<path d="M56 158 Q100 192 144 158" fill="none" stroke="#ffd23f" stroke-width="5" stroke-dasharray="2 6" stroke-linecap="round"/><circle cx="100" cy="182" r="9" fill="#ffd23f" stroke="#a66d00" stroke-width="2"/><text x="100" y="186" font-size="10" font-weight="900" text-anchor="middle" fill="#a66d00">×</text>',
  umhangB: () => '<path d="M50 88 Q26 150 12 206 L188 206 Q174 150 150 88 Z" fill="#d93a3a" stroke="#8f1d1d" stroke-width="3"/>',
  heldenumhangB: () => '<path d="M50 88 Q26 150 12 206 L188 206 Q174 150 150 88 Z" fill="#3d6bff" stroke="#1d3fa8" stroke-width="3"/>',
  heldenumhang: () => '<circle cx="100" cy="176" r="15" fill="#ffd23f" stroke="#c48a00" stroke-width="3"/><text x="100" y="184" font-size="22" font-weight="900" text-anchor="middle" fill="#c2185b">×</text>',
  rettungsring: () => '<text x="100" y="204" font-size="54" text-anchor="middle">🛟</text>',
  medaille: () => '<text x="100" y="196" font-size="34" text-anchor="middle">🏅</text>',
  shirt: c => '<g clip-path="url(#' + c.id + 'c)"><rect x="0" y="160" width="200" height="60" fill="#fff"/><rect x="0" y="160" width="200" height="5" fill="#5b3df5"/><text x="100" y="188" font-size="20" font-weight="900" text-anchor="middle" fill="#5b3df5">1×1</text></g>',
  lianen: () => '<path d="M34 162 Q100 192 166 162" fill="none" stroke="#2f7d32" stroke-width="7" stroke-linecap="round"/>' + [[52,172],[76,181],[100,184],[124,181],[148,172]].map(([x,y], i) => '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="6" ry="10" transform="rotate(' + (i * 20 - 40) + ' ' + x + ' ' + (y + 6) + ')" fill="#5ec95a"/>').join(''),
  raumanzug: c => '<g clip-path="url(#' + c.id + 'c)"><rect x="0" y="158" width="200" height="60" fill="#dfe6f0"/><rect x="0" y="158" width="200" height="6" fill="#9aa8bc"/><rect x="80" y="170" width="40" height="20" rx="4" fill="#9aa8bc"/><circle cx="90" cy="180" r="4" fill="#ff5d73"/><circle cx="102" cy="180" r="4" fill="#3ddc84"/><circle cx="113" cy="180" r="4" fill="#ffd23f"/></g>',
  glitzerfliege: () => '<path d="M100 172 L76 158 L76 186 Z M100 172 L124 158 L124 186 Z" fill="#ffd23f" stroke="#c48a00" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="172" r="7" fill="#ff4fa3"/><path d="' + starPath(70,152,5,2) + starPath(132,190,5,2) + starPath(130,154,4,1.6) + '" fill="#fff"/>'
};
const TSHIRT = (bg, ac, txt, fs) => c => '<g clip-path="url(#' + c.id + 'c)"><rect x="0" y="152" width="200" height="70" fill="' + bg + '"/><rect x="0" y="152" width="200" height="5" fill="' + ac + '"/><text x="100" y="188" font-size="' + (fs || 24) + '" font-weight="900" text-anchor="middle" fill="' + ac + '">' + txt + '</text></g>';
Object.assign(BODIES, {
  tshirt_stern:TSHIRT('#2f6fe8', '#ffe45c', '⭐'), tshirt_ball:TSHIRT('#1fae4b', '#ffffff', '⚽'), tshirt_sonne:TSHIRT('#ffd23f', '#d9480f', '☀️'),
  jaguarshirt:TSHIRT('#e9a23b', '#3b2a12', '🐆'), astroshirt:TSHIRT('#1b1456', '#9fe8ff', '🚀'), herzshirt:TSHIRT('#ff5fa2', '#ffffff', '💖'), blitzshirt:TSHIRT('#7a2bd1', '#ffe45c', '⚡'),
  maisshirt:TSHIRT('#d4a017', '#3b2a12', '🌽'), mumienshirt:TSHIRT('#d9d2b6', '#6b5a3a', '🧻'), schatzshirt:TSHIRT('#1b1b24', '#ffd23f', '💎'),
  hawaiishirt:TSHIRT('#17b8a6', '#fff7d6', '🌺'), surfshirt:TSHIRT('#2f8fe8', '#ffffff', '🏄'), palmenshirt:TSHIRT('#ffd23f', '#0f7a43', '🌴'),
  pharaoshirt:TSHIRT('#e0a400', '#3a2a00', '🏺'), piratenshirt:TSHIRT('#1b1b24', '#ffffff', '☠️'), aztekenshirt:TSHIRT('#b5651d', '#ffe9b0', '🗿')
});
const HAND_ART = {};   // gezeichnete Gegenstände in der Hand (statt Emoji)
const BODY_BEHIND = {umhang:'umhangB', heldenumhang:'heldenumhangB'};
// ---------- Neu ab 1.30: Zeichnungen für die Pass-Kapitel Dschungel, Eis, Vulkan ----------
{
  const flower = (x, y, col) => [0, 72, 144, 216, 288].map(a => '<circle cx="' + (x + 6 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (y + 6 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="5" fill="' + col + '"/>').join('') + '<circle cx="' + x + '" cy="' + y + '" r="3.6" fill="#ffd23f"/>';
  const flake = (x, y, r) => '<path d="M' + x + ' ' + (y - r) + ' V' + (y + r) + ' M' + (x - r * .87) + ' ' + (y - r / 2) + ' L' + (x + r * .87) + ' ' + (y + r / 2) + ' M' + (x - r * .87) + ' ' + (y + r / 2) + ' L' + (x + r * .87) + ' ' + (y - r / 2) + '"/>';
  Object.assign(HEADS, {
    bluetenkranz:() => '<path d="M50 70 Q100 36 150 70" fill="none" stroke="#2f8a3a" stroke-width="5" stroke-linecap="round"/>'
      + [[66,58,-20],[134,58,20],[84,48,-10],[116,48,10]].map(([x, y, r]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="4.5" fill="#5fcf5a" transform="rotate(' + r + ' ' + x + ' ' + y + ')"/>').join('')
      + flower(56, 66, '#ff7ab6') + flower(76, 52, '#ffffff') + flower(100, 46, '#ff5d73') + flower(124, 52, '#b48cff') + flower(144, 66, '#ff9f43'),
    pudelmuetze:() => '<path d="M56 66 Q58 18 100 16 Q142 18 144 66 Z" fill="#e5484d"/><path d="M62 44 H138 M58 56 H142" stroke="#fff" stroke-width="4" opacity=".55"/><rect x="50" y="58" width="100" height="16" rx="8" fill="#f4f4f8" stroke="#c9ccd6" stroke-width="2"/><circle cx="100" cy="12" r="12" fill="#fff"/><circle cx="96" cy="8" r="4" fill="#e9edf5"/>',
    ohrenschuetzer:() => '<path d="M42 104 Q38 34 100 30 Q162 34 158 104" fill="none" stroke="#7a5cff" stroke-width="8" stroke-linecap="round"/><circle cx="38" cy="108" r="17" fill="#ff9ad5" stroke="#d9529a" stroke-width="3"/><circle cx="162" cy="108" r="17" fill="#ff9ad5" stroke="#d9529a" stroke-width="3"/><circle cx="33" cy="103" r="5" fill="#fff" opacity=".6"/><circle cx="157" cy="103" r="5" fill="#fff" opacity=".6"/>',
    vulkanhelm:() => '<path d="M58 64 Q60 22 100 20 Q140 22 142 64 Z" fill="#ff8a00" stroke="#b35a00" stroke-width="3"/><path d="M100 20 V62" stroke="#ffb347" stroke-width="6"/><ellipse cx="100" cy="64" rx="54" ry="9" fill="#e67600" stroke="#b35a00" stroke-width="3"/><circle cx="100" cy="42" r="9" fill="#fff6a8" stroke="#b35a00" stroke-width="2.5"/><circle cx="97" cy="39" r="3" fill="#fff"/>',
    drachenhoerner:c => '<path d="M72 62 C60 44 52 28 40 10 C62 18 80 34 88 54 Z" fill="#f2e6c9" stroke="' + c.dk + '" stroke-width="3" stroke-linejoin="round"/><path d="M128 62 C140 44 148 28 160 10 C138 18 120 34 112 54 Z" fill="#f2e6c9" stroke="' + c.dk + '" stroke-width="3" stroke-linejoin="round"/><path d="M58 40 L70 36 M52 28 L62 24 M142 40 L130 36 M148 28 L138 24" stroke="#c9b48a" stroke-width="3" stroke-linecap="round"/>'
  });
  Object.assign(EYES, {
    frost:() => W(76,106,19) + W(124,106,19) + '<circle cx="78" cy="109" r="11" fill="#6fd3ff"/><circle cx="126" cy="109" r="11" fill="#6fd3ff"/>' + Pp(78,109,5.5) + Pp(126,109,5.5) + SH(82,104) + SH(130,104)
      + '<g stroke="#bfefff" stroke-width="2" stroke-linecap="round">' + flake(52, 86, 6) + flake(148, 86, 6) + '</g>',
    glut:() => W(76,106,19) + W(124,106,19) + '<circle cx="78" cy="109" r="11" fill="#ff7a00"/><circle cx="126" cy="109" r="11" fill="#ff7a00"/><circle cx="78" cy="109" r="7" fill="#ffd23f" opacity=".7"/><circle cx="126" cy="109" r="7" fill="#ffd23f" opacity=".7"/><ellipse cx="78" cy="109" rx="2.6" ry="8" fill="#1b1340"/><ellipse cx="126" cy="109" rx="2.6" ry="8" fill="#1b1340"/>' + SH(82,103) + SH(130,103)
  });
  Object.assign(MOUTHS, {
    feuerspucker:() => '<ellipse cx="98" cy="148" rx="10" ry="12" fill="' + MOUTH + '"/><path d="M106 146 C126 132 150 140 176 128 C166 142 178 150 186 156 C164 156 150 166 126 160 C118 158 110 154 106 150 Z" fill="#ff7a00"/><path d="M108 148 C124 140 142 146 160 140 C154 148 160 152 166 156 C150 156 138 160 122 156 Z" fill="#ffd23f"/>'
  });
  Object.assign(FACES, {
    schneebrille:() => '<path d="M30 106 H170" stroke="#2b2b3a" stroke-width="7"/><rect x="48" y="88" width="104" height="36" rx="18" fill="#2b2b3a"/><rect x="53" y="92" width="94" height="28" rx="14" fill="#ffb347"/><rect x="53" y="92" width="94" height="14" rx="7" fill="#ff7ab6" opacity=".55"/><path d="M62 98 L74 98" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
  });
  Object.assign(PATTERNS, {
    schneeflocken:() => '<g stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55">' + [[58,76,8],[144,72,9],[44,140,7],[156,148,8],[100,184,8],[122,58,6],[72,176,6]].map(([x, y, r]) => flake(x, y, r)).join('') + '</g>',
    magma:() => [[56,80,16,10],[146,96,18,11],[54,160,14,16],[150,164,16,10],[106,66,10,7],[100,186,14,7]].map(([x, y, rx, ry]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#ff7a00" opacity=".55"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + (rx * .5) + '" ry="' + (ry * .5) + '" fill="#ffd23f" opacity=".6"/>').join('')
      + '<path d="M40 112 L58 120 L52 134 M160 116 L144 126 L150 140 M90 172 L100 180 L112 174" fill="none" stroke="#2a0a0a" stroke-width="3" stroke-linecap="round" opacity=".45"/>'
  });
  const CL = (inner) => c => '<g clip-path="url(#' + c.id + 'c)">' + inner + '</g>';
  Object.assign(BODIES, {
    forscherweste:CL('<path d="M0 152 H84 L90 222 H0 Z M200 152 H116 L110 222 H200 Z" fill="#c9a86a"/><path d="M84 152 L90 222 M116 152 L110 222" stroke="#8a6a35" stroke-width="3"/><rect x="40" y="170" width="26" height="20" rx="3" fill="#b8955a" stroke="#8a6a35" stroke-width="2"/><rect x="134" y="170" width="26" height="20" rx="3" fill="#b8955a" stroke="#8a6a35" stroke-width="2"/><path d="M40 176 H66 M134 176 H160" stroke="#8a6a35" stroke-width="2"/><circle cx="53" cy="181" r="2" fill="#5a4320"/><circle cx="147" cy="181" r="2" fill="#5a4320"/>'),
    winterjacke:c => CL('<rect x="0" y="150" width="200" height="72" fill="#2f6fe8"/><path d="M100 152 V222" stroke="#c9d6ee" stroke-width="3"/><path d="M96 160 H104 M96 172 H104 M96 184 H104 M96 196 H104" stroke="#c9d6ee" stroke-width="2"/><rect x="36" y="178" width="30" height="12" rx="4" fill="#2456b8"/><rect x="134" y="178" width="30" height="12" rx="4" fill="#2456b8"/>')(c)
      + '<path d="M46 156 Q100 176 154 156 Q156 146 146 146 Q100 162 54 146 Q44 146 46 156 Z" fill="#f4f4f8" stroke="#d6dbe6" stroke-width="2"/>',
    hitzeanzug:CL('<rect x="0" y="150" width="200" height="72" fill="#c9ccd6"/><path d="M0 166 H200 M0 200 H200" stroke="#ffd23f" stroke-width="7"/><path d="M0 166 H200 M0 200 H200" stroke="#a8acb8" stroke-width="1.5" stroke-dasharray="6 6"/><rect x="84" y="176" width="32" height="16" rx="4" fill="#8a8f9c"/><circle cx="100" cy="184" r="4" fill="#ff7a00"/><path d="M24 154 L40 222 M176 154 L160 222" stroke="#fff" stroke-width="3" opacity=".5"/>')
  });
}

function colorFill(c, id){
  if (c.galaxy) return '<radialGradient id="' + id + '" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#7a6bff"/><stop offset=".6" stop-color="#2f1d7a"/><stop offset="1" stop-color="#140a38"/></radialGradient>';
  if (c.stops) return '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' + c.stops.map((s, i) => '<stop offset="' + (i / (c.stops.length - 1)).toFixed(2) + '" stop-color="' + s + '"/>').join('') + '</linearGradient>';
  return '<radialGradient id="' + id + '" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="' + c.a + '"/><stop offset="1" stop-color="' + c.b + '"/></radialGradient>';
}
function lookItem(look, slot){ const i = look ? look[slot] : undefined; return (i != null && COS[i] && COS[i].s === slot) ? COS[i] : COS[DEFAULT_EQ[slot]]; }
function swatchBg(c){ return c.galaxy ? 'radial-gradient(circle at 40% 35%,#8a7bff,#140a38)' : c.stops ? 'linear-gradient(135deg,' + c.stops.join(',') + ')' : 'linear-gradient(135deg,' + c.a + ',' + c.b + ')'; }

// ---------- Grundformen ----------
// Alle Formen haben Kopf oben bei y≈46, Augen bei (76|106) und (124|106), Mund um y 140–160 und Füße bei y 192–203.
// Dadurch passt jeder Ausrüstungsgegenstand auf jede Form. Kleidung und Muster werden auf den Umriss (d) zugeschnitten.
//   d      = Körperumriss          behind = hinter dem Körper    inner = im Körper (zugeschnitten)
//   front  = vor dem Körper        horns  = eigene Hörnchen ab Level 5 (statt der Standard-Hörnchen)
const FORM_BODY = (() => {
  const cx = 100, cy = 124, rx = 72;
  const pt = t => [cx + rx * Math.cos(t), cy + (Math.sin(t) < 0 ? 78 : 70) * Math.sin(t)];
  const N = 16; let fluff = '';
  for (let k = 0; k < N; k++){
    const a = -Math.PI / 2 + k * 2 * Math.PI / N, b = a + 2 * Math.PI / N, m = (a + b) / 2;
    const p = pt(a), q = pt(b), c = pt(m), ox = c[0] + 11 * Math.cos(m), oy = c[1] + 11 * Math.sin(m);
    fluff += (k ? '' : 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)) + ' Q' + ox.toFixed(1) + ' ' + oy.toFixed(1) + ' ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  }
  const EAR_ITEMS = {katzenohren:1, hasenohren:1};
  const horn = (dk, d1, d2) => '<path d="' + d1 + '" fill="#fff3c4" stroke="' + dk + '" stroke-width="3" stroke-linejoin="round"/><path d="' + d2 + '" fill="#fff3c4" stroke="' + dk + '" stroke-width="3" stroke-linejoin="round"/>';
  return {
    rund:{n:'Kugeli', d:BODY_D},
    flausch:{n:'Flauschi', d:fluff + ' Z'},
    birne:{n:'Öhrchen', d:'M100 50 C134 50 148 78 152 104 C158 134 178 150 176 172 C174 192 140 198 100 198 C60 198 26 192 24 172 C22 150 42 134 48 104 C52 78 66 50 100 50 Z',
      behind:c => EAR_ITEMS[c.hd.k] ? '' : '<circle cx="58" cy="68" r="17" fill="' + c.fill + '" stroke="' + c.dk + '" stroke-width="3"/><circle cx="58" cy="68" r="8" fill="#ff9ac0" opacity=".8"/><circle cx="142" cy="68" r="17" fill="' + c.fill + '" stroke="' + c.dk + '" stroke-width="3"/><circle cx="142" cy="68" r="8" fill="#ff9ac0" opacity=".8"/>',
      horns:c => horn(c.dk, 'M82 56 L76 20 L98 50 Z', 'M118 56 L124 20 L102 50 Z')},
    stachel:{n:'Stachli', d:BODY_D,
      behind:c => '<path d="M36 86 L12 92 L32 106 L8 118 L30 128 L8 144 L32 150 L16 168 L40 166 M164 86 L188 92 L168 106 L192 118 L170 128 L192 144 L168 150 L184 168 L160 166" fill="#fff3c4" stroke="' + c.dk + '" stroke-width="3" stroke-linejoin="round"/>'},
    glibber:{n:'Glibbi', d:'M100 46 C152 46 174 88 172 130 C172 160 174 180 168 190 Q160 204 150 194 Q143 186 136 196 Q128 206 120 196 Q112 188 100 193 Q88 198 80 194 Q72 188 64 196 Q54 206 46 194 Q26 184 28 130 C26 88 48 46 100 46 Z',
      front:() => '<ellipse cx="66" cy="76" rx="13" ry="8" fill="#fff" opacity=".45" transform="rotate(-30 66 76)"/><circle cx="84" cy="64" r="4" fill="#fff" opacity=".45"/><path d="M176 172 q5 9 0 12 q-5 -3 0 -12 Z" fill="#fff" opacity=".5"/>'},
    // Besondere Form: nur im Finale des MuDiverse-Passes
    stern:{n:'Sternli', d:BODY_D, special:true,
      behind:() => '<path d="M6 150 A94 26 -12 0 1 194 110" fill="none" stroke="#ffd98a" stroke-width="9" stroke-linecap="round" opacity=".9"/><path d="M6 150 A94 26 -12 0 1 194 110" fill="none" stroke="#fff6d0" stroke-width="3" stroke-linecap="round"/>',
      inner:() => { let s = ''; for (let k = 0; k < 18; k++){ const x = (k * 47) % 140 + 30, y = (k * 61) % 140 + 52; s += '<circle cx="' + x + '" cy="' + y + '" r="' + (k % 3 ? 1.4 : 2.4) + '" fill="#fff" opacity=".8"/>'; } return s; },
      front:() => '<path d="M194 110 A94 26 -12 0 1 6 150" fill="none" stroke="#ffd98a" stroke-width="9" stroke-linecap="round" opacity=".95"/><path d="M194 110 A94 26 -12 0 1 6 150" fill="none" stroke="#fff6d0" stroke-width="3" stroke-linecap="round"/>'
        + '<path d="' + starPath(24, 70, 9, 3.5) + starPath(178, 62, 7, 3) + starPath(186, 176, 6, 2.5) + '" fill="#ffe066"/>'}
  };
})();
const FORM_ORDER = ['rund', 'flausch', 'birne', 'stachel', 'glibber', 'stern'];

// ---------- Gesichtsausdrücke ----------
// Ein Ausdruck ersetzt kurz die ausgerüsteten Augen und den Mund. Ohne Ausdruck gilt die Ausrüstung.
const EXPR = {
  freude:{eyes:() => EYES.froh(), mouth:() => '<path d="M76 136 Q100 170 124 136 Z" fill="' + MOUTH + '" stroke="' + MOUTH + '" stroke-width="4" stroke-linejoin="round"/><rect x="89" y="136" width="9" height="8" rx="1.5" fill="#fff"/><rect x="102" y="136" width="9" height="8" rx="1.5" fill="#fff"/>'},
  strahlen:{eyes:() => EYES.stern(), mouth:() => MOUTHS.breit(),
    extra:() => '<path d="' + starPath(30, 74, 8, 3) + starPath(172, 66, 7, 3) + '" fill="#ffe066"/>'},
  nachdenken:{eyes:c => W(76,106,19) + W(124,106,19) + Pp(71,99,9) + Pp(119,99,9) + SH(74,96) + SH(122,96) + '<path d="M60 80 Q76 70 92 78" fill="none" stroke="' + c.dk + '" stroke-width="5" stroke-linecap="round"/>',
    mouth:() => '<path d="M84 150 Q92 144 100 150 T116 148" fill="none" stroke="' + MOUTH + '" stroke-width="5" stroke-linecap="round"/>',
    extra:() => '<circle cx="152" cy="64" r="5" fill="#fff" opacity=".85"/><circle cx="164" cy="48" r="7" fill="#fff" opacity=".85"/><circle cx="178" cy="30" r="9" fill="#fff" opacity=".85"/>'},
  anstrengen:{eyes:c => EYES.normal() + '<path d="M58 84 L92 94 M142 84 L108 94" stroke="' + c.dk + '" stroke-width="6" stroke-linecap="round"/>',
    mouth:() => '<rect x="80" y="140" width="40" height="15" rx="5" fill="#fff" stroke="' + MOUTH + '" stroke-width="3"/><path d="M80 147.5 H120 M90 140 V155 M100 140 V155 M110 140 V155" stroke="' + MOUTH + '" stroke-width="1.6"/>',
    extra:() => '<path d="M156 66 Q149 80 156 84 Q163 80 156 66 Z" fill="#8fdcff" stroke="#3a9fd6" stroke-width="1.5"/>'},
  jubel:{eyes:() => EYES.froh(), mouth:() => '<path d="M70 134 Q100 184 130 134 Z" fill="' + MOUTH + '" stroke="' + MOUTH + '" stroke-width="4" stroke-linejoin="round"/><ellipse cx="100" cy="162" rx="13" ry="8" fill="#ff6b8b"/><rect x="88" y="134" width="10" height="8" rx="1.5" fill="#fff"/><rect x="102" y="134" width="10" height="8" rx="1.5" fill="#fff"/>',
    extra:() => '<path d="' + starPath(26, 64, 10, 4) + starPath(176, 56, 9, 3.5) + starPath(16, 118, 6, 2.5) + starPath(186, 112, 6, 2.5) + '" fill="#ffe066"/>'},
  aufmuntern:{eyes:c => EYES.normal() + '<path d="M60 84 Q76 76 92 84 M108 84 Q124 76 140 84" fill="none" stroke="' + c.dk + '" stroke-width="5" stroke-linecap="round"/>', mouth:() => MOUTHS.laecheln(),
    extra:() => '<path d="' + heartPath(166, 70, 8) + '" fill="#ff7aa8"/>'},
  staunen:{eyes:() => W(76,104,22) + W(124,104,22) + Pp(76,106,9) + Pp(124,106,9) + SH(80,101) + SH(128,101), mouth:() => MOUTHS.o()},
  blinzeln:{eyes:() => '<path d="M58 108 Q76 116 94 108 M106 108 Q124 116 142 108" fill="none" stroke="' + DARK + '" stroke-width="5" stroke-linecap="round"/>'}
};

// ---------- Entwicklungsstufen und Weltmerkmale (ab 1.33) ----------
// Glanz (Stufe 3): sanfter Schimmer, Glitzer in den Augen · Legende (4): Leuchten · Mythos (5): schwebende Lichtteilchen
// Weltmerkmale (o.merk): Flügelart fl ('blatt' Dschungel, 'stern' Weltraum), Hörnchenart ho ('kristall' Eis), Leuchten au ('glut' Vulkan)
const WINGS = {
  std:(c) => '<path d="M52 110 C14 66 0 112 12 146 C22 132 34 134 44 142 C40 128 44 120 56 124 Z" fill="' + c.dk + '"/><path d="M148 110 C186 66 200 112 188 146 C178 132 166 134 156 142 C160 128 156 120 144 124 Z" fill="' + c.dk + '"/>',
  blatt:() => [-1, 1].map(m => { const T = x => 100 + m * (x - 100);
      return [[54, 112, 14, 70, -40], [50, 120, 6, 108, -70], [52, 128, 14, 146, -100]].map(([x1, y1, x2, y2]) => '<path d="M' + T(x1) + ' ' + y1 + ' Q' + T((x1 + x2) / 2 - 14) + ' ' + ((y1 + y2) / 2 - 12) + ' ' + T(x2) + ' ' + y2 + ' Q' + T((x1 + x2) / 2 + 6) + ' ' + ((y1 + y2) / 2 + 12) + ' ' + T(x1) + ' ' + y1 + ' Z" fill="#4fbf4a" stroke="#1f6b25" stroke-width="2.5"/><path d="M' + T(x1) + ' ' + y1 + ' L' + T(x2) + ' ' + y2 + '" stroke="#1f6b25" stroke-width="1.5" opacity=".7"/>').join(''); }).join(''),
  stern:() => '<path d="M52 110 C14 66 0 112 12 146 C22 132 34 134 44 142 C40 128 44 120 56 124 Z" fill="#26206b" stroke="#8fa8ff" stroke-width="2"/><path d="M148 110 C186 66 200 112 188 146 C178 132 166 134 156 142 C160 128 156 120 144 124 Z" fill="#26206b" stroke="#8fa8ff" stroke-width="2"/>'
    + [[26,104],[18,126],[36,120],[174,104],[182,126],[164,120]].map(([x, y], k) => '<path d="' + starPath(x, y, k % 3 ? 3.2 : 4.6, 1.5) + '" fill="#fff6a8"/>').join('')
};
const HORNS = {
  std:c => '<path d="M66 64 L54 22 L88 54 Z" fill="#fff3c4" stroke="' + c.dk + '" stroke-width="3" stroke-linejoin="round"/><path d="M134 64 L146 22 L112 54 Z" fill="#fff3c4" stroke="' + c.dk + '" stroke-width="3" stroke-linejoin="round"/>',
  kristall:() => '<path d="M68 62 L58 30 L64 34 L60 14 L76 36 L72 32 L88 54 Z" fill="#cdefff" stroke="#3a9fd6" stroke-width="2.5" stroke-linejoin="round"/><path d="M132 62 L142 30 L136 34 L140 14 L124 36 L128 32 L112 54 Z" fill="#cdefff" stroke="#3a9fd6" stroke-width="2.5" stroke-linejoin="round"/><path d="M64 40 L72 52 M136 40 L128 52" stroke="#fff" stroke-width="2" opacity=".8"/>'
};
const AURA = {std:['#fff6a8', '#fff6a8'], glut:['#ffb347', '#ff5a1a']};
// Seitenansicht (o.seite = -1 schaut nach links, 1 nach rechts; Vorzeichen-Labor, 25.12.2026):
// Körper bleibt, Gesicht (Augen, Mund, Bäckchen, Gesichts-Gegenstände) rückt schmaler zur Blickseite,
// Kopf-Gegenstände und Hörner rücken ein Stück mit. Ohne o.seite bleibt die Zeichnung genau wie vorher.
function seiteAuf(o, teil){
  const d = o.seite; if (d !== -1 && d !== 1) return '';
  if (teil === 'gesicht') return '<g transform="' + (d < 0 ? 'translate(72 0) scale(-.76 1)' : 'translate(128 0) scale(.76 1)') + ' translate(-100 0)">';
  return '<g transform="translate(' + (d * 12) + ' 0)">';
}
const seiteZu = o => (o.seite === -1 || o.seite === 1) ? '</g>' : '';
function monsterSVG(o){
  o = o || {}; const look = o.look || {}; const id = 'm' + (++svgUid); const st = o.stage != null ? o.stage : stageFor(o.level || 1);
  const F = FORM_BODY[o.form] || FORM_BODY.rund, BD = F.d, X = (o.expr && EXPR[o.expr]) || null, MK = o.merk || {}, AU = AURA[MK.au] || AURA.std;
  const c = lookItem(look, 'color'), pat = lookItem(look, 'pattern'), ey = lookItem(look, 'eyes'), mo = lookItem(look, 'mouth'), hd = lookItem(look, 'head'),
    fc = lookItem(look, 'face'), bd = lookItem(look, 'body'), hn = lookItem(look, 'hand'), pt = lookItem(look, 'pet');
  const dk = c.galaxy ? '#0b0626' : shade(c.b, .62), fill = 'url(#' + id + ')', ctx = {id, fill, dk, c, hd};
  let s = '<svg class="monster ' + (o.cls || '') + '" viewBox="' + (pt.e || pt.art ? '-60 -14 260 224' : '0 -14 200 224') + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' + colorFill(c, id)
    + '<radialGradient id="' + id + 'a"><stop offset="0" stop-color="' + AU[0] + '" stop-opacity=".85"/><stop offset="1" stop-color="' + AU[1] + '" stop-opacity="0"/></radialGradient><clipPath id="' + id + 'c"><path d="' + BD + '"/></clipPath></defs>';
  if (st >= 4) s += '<circle cx="100" cy="120" r="98" fill="url(#' + id + 'a)"/>';   // Legenden-Leuchten
  else if (st === 3) s += '<circle cx="100" cy="122" r="86" fill="url(#' + id + 'a)" opacity=".45"/>';   // Glanz: sanfter Schimmer
  else if (MK.au === 'glut') s += '<circle cx="100" cy="124" r="84" fill="url(#' + id + 'a)" opacity=".35"/>';   // Glut-Leuchten schon vor der Legenden-Stufe
  if (F.behind) s += F.behind(ctx);
  if (BODY_BEHIND[bd.k]) s += BODIES[BODY_BEHIND[bd.k]](ctx);
  if (hd.behind && HEADS[hd.k]) s += HEADS[hd.k](ctx);
  if (st >= 2) s += (WINGS[MK.fl] || WINGS.std)(ctx);
  s += '<ellipse cx="72" cy="192" rx="21" ry="11" fill="' + dk + '"/><ellipse cx="128" cy="192" rx="21" ry="11" fill="' + dk + '"/>';
  s += '<ellipse cx="34" cy="140" rx="12" ry="18" fill="' + fill + '" stroke="' + dk + '" stroke-width="3" transform="rotate(25 34 140)"/><ellipse cx="166" cy="140" rx="12" ry="18" fill="' + fill + '" stroke="' + dk + '" stroke-width="3" transform="rotate(-25 166 140)"/>';
  if (st >= 1 && !hd.behind) s += seiteAuf(o, 'kopf') + (MK.ho && HORNS[MK.ho] ? HORNS[MK.ho](ctx) : F.horns ? F.horns(ctx) : HORNS.std(ctx)) + seiteZu(o);
  s += '<path d="' + BD + '" fill="' + fill + '" stroke="' + dk + '" stroke-width="3"/>';
  [72, 128].forEach(fx => { s += '<ellipse cx="' + fx + '" cy="197" rx="15" ry="8.5" fill="' + fill + '" stroke="' + dk + '" stroke-width="3"/>' + [-8, 0, 8].map(t => '<circle cx="' + (fx + t) + '" cy="' + (203 + (t ? 0 : 1.5)) + '" r="3.6" fill="' + fill + '" stroke="' + dk + '" stroke-width="2"/>').join(''); });
  s += '<g clip-path="url(#' + id + 'c)">' + (PATTERNS[pat.k] || PATTERNS.none)(ctx) + (F.inner ? F.inner(ctx) : '');
  if (c.galaxy || c.sparkle) s += '<circle cx="62" cy="80" r="2" fill="#fff"/><circle cx="140" cy="76" r="1.6" fill="#fff"/><circle cx="150" cy="150" r="2" fill="#fff"/><circle cx="52" cy="160" r="1.5" fill="#fff"/><circle cx="104" cy="176" r="1.8" fill="#fff"/><circle cx="120" cy="60" r="1.4" fill="#fff"/>';
  s += '</g>' + (F.front ? F.front(ctx) : '') + '<ellipse cx="100" cy="152" rx="42" ry="30" fill="#fff" opacity=".2"/>';
  s += seiteAuf(o, 'gesicht') + '<ellipse cx="57" cy="134" rx="9" ry="6" fill="#ff7aa8" opacity=".5"/><ellipse cx="143" cy="134" rx="9" ry="6" fill="#ff7aa8" opacity=".5"/>';
  if (fc.under && FACES[fc.k]) s += FACES[fc.k](ctx);
  const eyes = X && X.eyes ? X.eyes(ctx) : (EYES[ey.k] || EYES.normal)(ctx);
  s += o.blink ? '<g class="meyes">' + eyes + '</g>' : eyes;
  if (st >= 3 && !X) s += '<path d="' + starPath(70, 100, 4.2, 1.4) + starPath(118, 100, 4.2, 1.4) + '" fill="#fff"/>';   // Glitzer in den Augen ab Glanz
  s += X && X.mouth ? X.mouth(ctx) : (MOUTHS[mo.k] || MOUTHS.zaehne)(ctx);
  if (!fc.under && FACES[fc.k]) s += FACES[fc.k](ctx);
  s += seiteZu(o);
  if (BODIES[bd.k]) s += BODIES[bd.k](ctx);
  if (st === 3) s += '<path d="' + starPath(30, 70, 5, 1.8) + starPath(172, 64, 4, 1.5) + starPath(178, 150, 3.5, 1.3) + '" fill="' + AU[0] + '" opacity=".9"/>';
  if (st >= 5) s += '<circle cx="100" cy="118" r="94" fill="none" stroke="' + AU[0] + '" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round" opacity=".8"/><circle cx="100" cy="118" r="84" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="1 13" stroke-linecap="round" opacity=".6"/>';   // Mythos: Sternenkranz
  if (st >= 5) s += '<g class="mpart">' + [[16,90,4],[30,40,3.2],[60,14,2.6],[140,12,3.4],[172,36,3],[188,84,4],[192,140,2.8],[10,150,3.2],[100,4,2.6],[48,190,2.4],[156,192,2.6]].map(([x, y, r], k) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (k % 2 ? AU[0] : '#fff') + '" opacity=".9" style="animation-delay:-' + (k * .7).toFixed(1) + 's"/>').join('') + '</g>';   // Mythos: schwebende Lichtteilchen
  if (st >= 4) s += '<text x="22" y="54" font-size="22" fill="#fff6a8">✦</text><text x="160" y="42" font-size="17" fill="#fff6a8">✦</text><text x="172" y="98" font-size="13" fill="#fff6a8">✦</text>';
  s += seiteAuf(o, 'kopf');
  if (hd.e) s += '<text x="100" y="' + (st >= 1 ? 56 : 60) + '" font-size="52" text-anchor="middle">' + hd.e + '</text>';
  else if (!hd.behind && HEADS[hd.k]) s += HEADS[hd.k](ctx);
  s += seiteZu(o);
  if (hn.art && HAND_ART[hn.art]) s += HAND_ART[hn.art](ctx);
  else if (hn.e) s += '<text x="172" y="162" font-size="40" text-anchor="middle">' + hn.e + '</text>';
  if (pt.art) s += '<g class="petx" transform="translate(-56 132) scale(.94)">' + PET_ART[pt.art]() + '</g>';
  else if (pt.e) s += '<text class="petx" x="-14" y="204" font-size="88" text-anchor="middle">' + pt.e + '</text>';
  if (X && X.extra) s += X.extra(ctx);
  return s + '</svg>';
}

// ---------- Kulisse ----------
// Die Kulisse (früher „Hintergrund“) erscheint nur hinter dem Monster, nicht hinter der Spielwelt.
// monsterStage(o) nimmt dieselben Angaben wie monsterSVG und zusätzlich:
//   size = Anteil des Monsters an der Kulisse in Prozent (Standard 78)   deko = Anzahl Deko-Zeichen (Standard 7)
//   cls  = CSS-Klasse der Kulisse (die Größe legt das Spiel fest)
const KULISSE_STANDARD = 'linear-gradient(135deg,#1f7a62,#b4471f 55%,#4231b0)';
const KULISSE_DEKO = [[8,12],[78,8],[40,26],[88,34],[15,48],[62,52],[30,70],[85,66],[50,86],[10,90],[70,92],[22,30],[55,10],[92,82]];
function kulisseCSS(it){ return 'background:' + ((it && it.g) || KULISSE_STANDARD) + (it && it.sz ? ';background-size:' + it.sz + ';background-position:' + it.ps + ';background-repeat:no-repeat' : ''); }
function monsterStage(o){
  o = o || {}; const it = lookItem(o.look || {}, 'bg'), n = o.deko == null ? 7 : o.deko, sz = o.size || 78;
  const deko = it && it.d ? KULISSE_DEKO.slice(0, n).map(([x, y], k) => '<i style="position:absolute;left:' + x + '%;top:' + y + '%;font-size:' + (0.9 + (k * 7 % 22) / 22).toFixed(2) + 'em;opacity:.45;font-style:normal;pointer-events:none">' + String(it.d[k % it.d.length]).replace(/[<&]/g, '') + '</i>').join('') : '';
  // Szene mit Boden (kern/monster-szenen.js, Kulisse aus dem Umkleidezimmer): Die Szene ist 400 × 760 groß und unten
  // bündig („cover“). Bei einem quadratischen oder breiten Kästchen liegt ihr Boden (760 − bd) / 400 der Breite über der Unterkante.
  // Das Monster steht darauf und wird so weit verkleinert, dass es ganz zu sehen ist (Stand 22.12.2026).
  // Miniatur (kleiner runder Rahmen, z. B. Kopfleiste): Ausschnitt der Szene mit Himmel und Boden, Monster groß davor (26.12.2026)
  // Ganze Kulisse in Miniatur (27.12.2026, Wunsch Tobias: „überall B, und wenn B nicht funktioniert, dann A“):
  // Die breite Szene (1800 × 760) wird auf die Breite des Kästchens gelegt. Ist das Kästchen so breit wie die Szene (B),
  // füllt sie es ganz; ist es höher (A, z. B. rund oder quadratisch), geht oben der Himmel und unten der Boden in den Farben
  // der Szene weiter. Ist es noch breiter, sitzt sie unten. Das Monster steht auf dem Boden der Szene.
  // Rechnung mit Container-Einheiten (cqw/cqh) des Kästchens, deshalb passt es in jede Größe.
  if (it && it.bd && it.gb) {
    const f = o.mini ? 1 : 0.72, mh = o.mini ? 'min(78cqw, 80cqh)' : 'min(' + (42.22 * f).toFixed(2) + 'cqw, 86cqh)', boden = 'min(50cqh + ' + (42.22 * (it.bd / 760 - 0.5)).toFixed(2) + 'cqw, 100cqh - ' + (42.22 * (1 - it.bd / 760)).toFixed(2) + 'cqw)';
    return '<div class="mstage mstage-szene mstage-ganz ' + (o.mini ? 'mstage-mini ' : '') + (o.stageCls || '') + '" style="position:relative;overflow:hidden;container-type:size;background:linear-gradient(' + (it.fo || '#9fd3f7') + ' 0 50%,' + (it.fu || '#e8dcc8') + ' 50% 100%)">'
      + '<div class="mstage-bild" style="position:absolute;left:0;width:100%;aspect-ratio:1800/760;top:min(50cqh - 21.11cqw, 100cqh - 42.22cqw);background:' + it.gb + ' center/100% 100% no-repeat"></div>'
      + '<div class="mstage-m" style="position:absolute;z-index:1;left:50%;transform:translateX(-50%);height:' + mh + ';width:' + mh + ';top:' + (o.mini ? 'calc(97cqh - ' + mh + ')' : 'calc(' + boden + ' - 0.96 * ' + mh + ')') + '">' + monsterSVG(o) + '</div></div>';
  }
  if (it && it.bd && o.mini) {
    return '<div class="mstage mstage-szene mstage-mini ' + (o.stageCls || '') + '" style="position:relative;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;' + kulisseCSS(it) + ';background-size:118% auto;background-position:center 84%">'
      + '<div class="mstage-m" style="position:relative;z-index:1;width:' + sz + '%;height:' + sz + '%;margin-bottom:4%">' + monsterSVG(o) + '</div></div>';
  }
  if (it && it.bd) {
    const unten = (760 - it.bd) / 4, gr = Math.min(sz, Math.round(100 - unten - 6));
    return '<div class="mstage mstage-szene ' + (o.stageCls || '') + '" style="position:relative;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;' + kulisseCSS(it) + '">'
      + '<div class="mstage-m" style="position:relative;z-index:1;width:' + gr + '%;height:' + gr + '%;margin-bottom:' + (unten - 3).toFixed(1) + '%">' + monsterSVG(o) + '</div></div>';
  }
  return '<div class="mstage ' + (o.stageCls || '') + '" style="position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;' + kulisseCSS(it) + '">' + deko
    + '<div class="mstage-m" style="position:relative;z-index:1;width:' + sz + '%;height:' + sz + '%">' + monsterSVG(o) + '</div></div>';
}
if (typeof document !== 'undefined' && !document.getElementById('mstage-css')){
  const st = document.createElement('style'); st.id = 'mstage-css';
  st.textContent = '.mstage-m>svg{width:100%;height:100%;display:block}.mstage-ganz{width:100%;height:100%;box-sizing:border-box}'
    + '.meyes{transform-box:view-box;transform-origin:100px 106px;animation:mblink 5.5s infinite}'
    + '@keyframes mblink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}'
    + 'body.quiet .meyes{animation:none}@media (prefers-reduced-motion:reduce){.meyes{animation:none}}'
    + '.mpart circle{animation:mpart 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes mpart{0%,100%{transform:translateY(0);opacity:.9}50%{transform:translateY(-6px);opacity:.4}}'
    + 'body.quiet .mpart circle{animation:none}@media (prefers-reduced-motion:reduce){.mpart circle{animation:none}}'
    + 'svg.manim-huepfer{animation:mhuepf 2.6s ease-in-out infinite;transform-origin:50% 100%}@keyframes mhuepf{0%,60%,100%{transform:translateY(0) scale(1,1)}70%{transform:translateY(0) scale(1.06,.92)}80%{transform:translateY(-10%) scale(.96,1.05)}90%{transform:translateY(0) scale(1.04,.95)}}'
    + 'svg.manim-tanz{animation:mtanz 3s ease-in-out infinite;transform-origin:50% 90%}@keyframes mtanz{0%,50%,100%{transform:rotate(0)}60%{transform:rotate(-8deg)}70%{transform:rotate(8deg)}80%{transform:rotate(-6deg)}90%{transform:rotate(5deg)}}'
    + 'svg.manim-schweben{animation:mschweb 3.4s ease-in-out infinite}@keyframes mschweb{0%,100%{transform:translateY(0)}50%{transform:translateY(-7%)}}'
    + 'body.quiet svg[class*=manim-]{animation:none}@media (prefers-reduced-motion:reduce){svg[class*=manim-]{animation:none}}';
  (document.head || document.documentElement).appendChild(st);
}
const PET_ART = (() => {
  const E = (x, y, rx, ry, f, ex) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (ex || '') + '/>';
  const C = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>';
  const shadow = E(50, 77, 34, 3.5, 'rgba(0,0,0,.22)');
  const quad = o => {
    const c = o.c, d = o.d || shade(c, .72), b = o.b || shade(c, 1.25); let s = shadow;
    s += o.tail === 'curl' ? '<path d="M22 46 C8 44 6 28 16 24" stroke="' + c + '" stroke-width="7" fill="none" stroke-linecap="round"/>' : o.tail === 'short' ? C(21, 44, 5, c) : '<path d="M22 48 C6 50 4 34 12 26" stroke="' + c + '" stroke-width="6" fill="none" stroke-linecap="round"/>' + (o.tip ? C(12, 26, 4, o.tip) : '');
    s += '<rect x="26" y="52" width="10" height="22" rx="5" fill="' + d + '"/><rect x="60" y="52" width="10" height="22" rx="5" fill="' + d + '"/>' + E(46, 48, 30, 17, c) + E(48, 56, 20, 8, b, ' opacity=".8"');
    if (o.st) for (let k = 0; k < 4; k++) s += '<path d="M' + (32 + k * 9) + ' 33 q3 10 -1 18" stroke="' + d + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    if (o.sp) [[34,42],[44,38],[54,44],[40,52],[58,36],[30,50],[50,54]].forEach(([x, y]) => s += C(x, y, 2.6, d));
    s += '<rect x="34" y="52" width="10" height="22" rx="5" fill="' + c + '"/><rect x="66" y="52" width="10" height="22" rx="5" fill="' + c + '"/>' + E(39, 75, 7, 3.4, b) + E(71, 75, 7, 3.4, b) + E(31, 75, 7, 3.4, b) + E(65, 75, 7, 3.4, b);
    s += '<path d="M62 44 C66 30 70 26 76 24 L84 40 Z" fill="' + c + '"/>' + (o.mane ? '<path d="M62 24 C68 12 80 12 82 22 L70 46 Z" fill="' + o.mane + '"/>' : '') + C(80, 32, 14, c);
    if (o.ear === 'fl') s += E(70, 34, 6, 12, d, ' transform="rotate(18 70 34)"');
    else if (o.ear === 'rd') s += C(72, 21, 6, c) + C(72, 21, 3.2, '#ffb3c0') + C(88, 21, 6, c) + C(88, 21, 3.2, '#ffb3c0');
    else s += '<polygon points="70,24 70,7 81,19" fill="' + c + '"/><polygon points="80,19 90,6 92,24" fill="' + c + '"/><polygon points="72,21 72,12 78,19" fill="#ffb3c0"/><polygon points="84,19 89,11 90,21" fill="#ffb3c0"/>';
    if (o.horn) s += '<polygon points="82,19 86,-3 90,20" fill="#ffe27a" stroke="#e0a400" stroke-width="1"/>';
    return s + E(90, 37, 8.5, 6.5, o.sn || b) + C(96.5, 35, 2.6, o.nose || '#2b1b1b') + C(85, 29, 2.8, '#fff') + C(85.6, 29.2, 1.7, '#222') + '<path d="M89 41 q4 3 7 0" stroke="#2b1b1b" stroke-width="1.2" fill="none"/>' + (o.tongue ? '<path d="M90 42 q2 8 5 0z" fill="#ff6f91"/>' : '');
  };
  return {
    dog:() => quad({c:'#c98b4a', d:'#8a5a2b', b:'#f3dcb7', ear:'fl', tail:'curl', tongue:true}),
    cat:() => quad({c:'#f0a35e', d:'#b86b2a', b:'#ffe3c2', ear:'pt', tail:'long', st:true, nose:'#ff7a9a'}),
    seal:() => shadow + '<path d="M16 60 L2 50 L5 63 L1 74 Z" fill="#76849a"/>' + E(46, 60, 34, 15, '#8d9bb0') + E(50, 66, 24, 8, '#c9d3e0', ' opacity=".85"')
      + E(66, 72, 10, 4, '#76849a', ' transform="rotate(-20 66 72)"') + E(30, 73, 8, 3.5, '#76849a') + C(78, 42, 16, '#8d9bb0') + E(87, 48, 9, 6.5, '#d4dce7')
      + C(93, 45, 2.6, '#2b1b1b') + C(73, 37, 3.6, '#1b1b24') + C(74.2, 35.8, 1.2, '#fff') + C(84, 36, 3.2, '#1b1b24') + C(85, 35, 1.1, '#fff')
      + '<path d="M90 50 L102 48 M90 52 L102 54 M84 50 L74 50" stroke="#3a3a48" stroke-width="1" stroke-linecap="round" opacity=".6"/>' + E(70, 46, 3, 2, '#ff8fb0', ' opacity=".5"'),
    salamander:() => shadow + '<path d="M24 62 C8 62 2 50 10 42 C12 40 16 42 14 46 C10 52 16 56 26 56" fill="#262626"/>'
      + ['M32 64 L24 74','M40 64 L44 74','M60 64 L54 74','M68 63 L74 73'].map(d => '<path d="' + d + '" stroke="#262626" stroke-width="5" stroke-linecap="round"/>').join('')
      + E(48, 60, 26, 8.5, '#262626') + E(78, 56, 13, 10, '#262626')
      + [[30,58,3],[42,55,3.4],[54,61,3],[62,55,2.8],[74,51,2.6],[16,46,2.2]].map(([x, y, r]) => C(x, y, r, '#ffc61a')).join('')
      + C(82, 50, 3.6, '#ffc61a') + C(83, 50, 1.8, '#1b1b1b') + C(83.6, 49.2, .7, '#fff') + '<path d="M84 60 q5 2 8 -1" stroke="#ffc61a" stroke-width="1.2" fill="none"/>',
    polarbear:() => quad({c:'#f3f6fb', d:'#c9d3e3', b:'#ffffff', ear:'rd', tail:'short', nose:'#1f1f2a', sn:'#e9eef6'}),
    tiger:() => quad({c:'#ff9a2e', d:'#3b2410', b:'#fff1d6', ear:'rd', tail:'long', st:true}),
    jaguar:() => quad({c:'#e9b44c', d:'#4a3010', b:'#fff0c8', ear:'rd', tail:'long', sp:true}),
    sphinx:() => quad({c:'#e6c079', d:'#9b7a35', b:'#fff0c8', ear:'pt', tail:'long', mane:'#2f6fe8'}),
    unicorn:() => quad({c:'#ffffff', d:'#cfc3ee', b:'#f4eeff', ear:'pt', tail:'long', tip:'#ff7be5', horn:true, mane:'#ff7be5', sn:'#f4eeff'}),
    frog:() => shadow + '<path d="M16 72 C8 56 22 44 36 52 L44 70Z" fill="#3fae4b"/><path d="M84 72 C92 56 78 44 64 52 L56 70Z" fill="#3fae4b"/>' + E(50, 58, 28, 19, '#52c85c') + E(50, 64, 17, 11, '#d8f5a8') + E(24, 74, 10, 3.6, '#3fae4b') + E(76, 74, 10, 3.6, '#3fae4b')
      + E(50, 38, 24, 16, '#52c85c') + C(37, 24, 9, '#52c85c') + C(63, 24, 9, '#52c85c') + C(37, 24, 6, '#fff') + C(63, 24, 6, '#fff') + C(38, 25, 3.4, '#222') + C(62, 25, 3.4, '#222') + '<path d="M36 44 q14 10 28 0" stroke="#1d6b25" stroke-width="2.2" fill="none" stroke-linecap="round"/>' + E(30, 40, 4, 2.6, '#ff8fb0', ' opacity=".6"') + E(70, 40, 4, 2.6, '#ff8fb0', ' opacity=".6"'),
    robot:() => shadow + '<rect x="35" y="62" width="11" height="14" rx="3" fill="#8fa1b5"/><rect x="54" y="62" width="11" height="14" rx="3" fill="#8fa1b5"/><rect x="30" y="34" width="40" height="32" rx="8" fill="#c5d3e3" stroke="#6b7d92" stroke-width="2"/>'
      + '<rect x="40" y="44" width="20" height="14" rx="3" fill="#3a4a5c"/>' + C(46, 51, 2.4, '#5be7ff') + C(54, 51, 2.4, '#ffd23f') + '<rect x="20" y="38" width="9" height="22" rx="4" fill="#9fb1c6"/><rect x="71" y="38" width="9" height="22" rx="4" fill="#9fb1c6"/>'
      + '<rect x="34" y="8" width="32" height="26" rx="8" fill="#d9e4f2" stroke="#6b7d92" stroke-width="2"/>' + C(43, 20, 4.4, '#5be7ff') + C(57, 20, 4.4, '#5be7ff') + '<rect x="42" y="27" width="16" height="3" rx="1.5" fill="#6b7d92"/><path d="M50 8 V1" stroke="#6b7d92" stroke-width="2"/>' + C(50, 2, 3, '#ff5d73'),
    alien:() => shadow + '<rect x="40" y="62" width="6" height="14" rx="3" fill="#59cf75"/><rect x="54" y="62" width="6" height="14" rx="3" fill="#59cf75"/>' + E(50, 56, 14, 15, '#6fe08a') + '<path d="M38 52 L28 62" stroke="#59cf75" stroke-width="5" stroke-linecap="round"/><path d="M62 52 L72 62" stroke="#59cf75" stroke-width="5" stroke-linecap="round"/>'
      + E(50, 28, 25, 22, '#6fe08a') + '<ellipse cx="39" cy="29" rx="7" ry="11" fill="#1b2b1f" transform="rotate(20 39 29)"/><ellipse cx="61" cy="29" rx="7" ry="11" fill="#1b2b1f" transform="rotate(-20 61 29)"/>' + C(37, 25, 2, '#fff') + C(59, 25, 2, '#fff')
      + '<path d="M44 44 q6 4 12 0" stroke="#1b2b1f" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M38 9 L33 0" stroke="#59cf75" stroke-width="2.5"/><path d="M62 9 L67 0" stroke="#59cf75" stroke-width="2.5"/>' + C(33, 0, 3, '#ffe45c') + C(67, 0, 3, '#ffe45c')
  };
})();
const petArtSVG = k => '<svg class="petart" viewBox="-4 -6 108 90" aria-hidden="true">' + PET_ART[k]() + '</svg>';
const handArtSVG = k => '<svg class="petart" viewBox="146 108 56 72" aria-hidden="true">' + HAND_ART[k]() + '</svg>';
if (typeof window !== 'undefined' && window.PLUMI_MONSTER) window.PLUMI_MONSTER.art({HEADS, EYES, FACES, BODIES, BODY_BEHIND, PATTERNS, PET_ART, HAND_ART})
if (typeof window !== 'undefined' && window.PIZZA_MONSTER) window.PIZZA_MONSTER.art({HEADS, EYES, FACES, BODIES, BODY_BEHIND, PATTERNS, PET_ART, HAND_ART});
if (typeof window !== 'undefined' && window.WUERFEL_MONSTER) window.WUERFEL_MONSTER.art({HEADS, EYES, FACES, BODIES, BODY_BEHIND, PATTERNS, PET_ART, HAND_ART});
return {monsterSVG, petArtSVG, handArtSVG, swatchBg, lookItem, colorFill, monsterStage, kulisseCSS, FORM_BODY, FORM_ORDER, EXPR};
})();
