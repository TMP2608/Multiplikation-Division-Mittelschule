// Pizzeria-Pass (Bruch-Pizzeria): eigene Gegenstände und Zeichnungen für das gemeinsame Monster.
// Wird von allen Seiten geladen, die das Monster zeichnen, und zwar VOR monster-teile.js (wie monster-plumi.js).
// Die Gegenstände werden hinten an COS angehängt. Reihenfolge nicht ändern: sie ist Teil der Spielstand-Codes.
// Herkunft im Album: „Pizzeria-Pass“ (pass = Kennungen der Monster-Gegenstände im Pass, Reihenfolge wie im Spiel).
(() => {
const p = (d, f, s, w, x) => '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (x || '') + '/>';
const c = (x, y, r, f, s, w) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '"' : '') + '/>';
const e = (x, y, rx, ry, f, ex) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (ex || '') + '/>';
const rc = (x, y, w, h, f, r, ex) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '"' + (ex || '') + '/>';
const rot = (a, x, y, s) => '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + s + '</g>';
/* Kleine Pizza von oben (für Schieber, Schürze, Effekt) */
const pizza = (x, y, r) => c(x, y, r, '#d99a4e', '#a0632a', 1.4) + c(x, y, r * .8, '#e8553f') + c(x, y, r * .68, '#ffd77a') + c(x - r * .3, y - r * .22, r * .16, '#a8262f') + c(x + r * .28, y + r * .2, r * .16, '#a8262f') + c(x - r * .05, y + r * .38, r * .13, '#a8262f');
const FX = s => '<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">' + s + '</svg>';
const mehl = FX('<g fill="#fff" stroke="#d8d2c4" stroke-width="1.2">' + c(10, 18, 7) + c(17, 12, 8) + c(22, 19, 6) + rc(7, 17, 18, 8, '#fff', 4) + '</g>' + c(6, 7, 1.4, '#fff') + c(25, 6, 1.2, '#fff') + c(27, 26, 1.1, '#fff'));
const mehl2 = FX('<g fill="#fffaf0" stroke="#e0d6c2" stroke-width="1.2">' + c(12, 16, 9) + c(20, 17, 7) + '</g>' + c(8, 26, 1.3, '#fff') + c(24, 5, 1.5, '#fff'));

const ITEMS = [];   // [Platz, Kennung, Name, Seltenheit, Herkunft, Zusatz]
const add = (s, k, n, r, src, x) => ITEMS.push([s, k, n, r, src, x]);
const art = (s, k, n, r, src, x) => add(s, k, n, r, src, Object.assign(s === 'pet' || s === 'hand' ? {art:k} : {}, x || {}));
art('body', 'pz_schuerze', 'Pizzaschürze', 1, 'PZ');
art('hand', 'pz_schieber', 'Pizzaschieber', 1, 'PZ', {e:'🍕'});
add('title', 'pz_pizzaiolo', 'Pizzaiolo', 1, 'PZ');
add('pattern', 'pz_peperoni', 'Peperoni', 1, 'PZ');
art('head', 'pz_baeckermuetze', 'Bäckermütze', 1, 'PZ');
art('hand', 'pz_schneider', 'Pizzaschneider', 1, 'PZ', {e:'🍕'});
add('color', 'pz_tomate', 'Tomatenrot', 1, 'PZ', {stops:['#ffab8f', '#f0452c', '#a8170f'], b:'#8a1a10'});
art('pet', 'pz_tomatenkaefer', 'Tomatenkäfer', 2, 'PZ');
art('hand', 'pz_handschuh', 'Ofenhandschuh', 1, 'PZ', {e:'🧤'});
add('fx', 'pz_mehl', 'Mehlwolke', 1, 'PZ', {e:['☁️'], svg:[mehl, mehl2]});
art('body', 'pz_kochjacke', 'Kochjacke', 2, 'PZ');
add('title', 'pz_meister', 'Meister-Pizzaiolo', 2, 'PZ');
art('head', 'pz_goldmuetze', 'Goldene Kochmütze', 2, 'PZ');

function drawings(A){
  const W = (x, y, r) => c(x, y, r, '#fff'), D = (x, y, r) => c(x, y, r, '#1b1340');
  const clip = inner => x => '<g clip-path="url(#' + x.id + 'c)">' + inner + '</g>';
  Object.assign(A.HEADS, {
    pz_baeckermuetze:() => p('M52 56 Q44 20 100 16 Q156 20 148 56 Z', '#fffdf8', '#d6cfc0', 2.5) + p('M66 30 Q80 22 92 30 M106 26 Q120 20 132 30', null, '#e8e0d0', 2.5)
      + rc(58, 46, 84, 15, '#c0392b', 5) + rc(58, 52, 84, 3, '#fff', 0, ' opacity=".55"') + pizza(100, 53, 9),
    pz_goldmuetze:() => '<defs><linearGradient id="pzgm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffcf3a"/><stop offset="1" stop-color="#d49a00"/></linearGradient></defs>'
      + c(78, 30, 15, 'url(#pzgm)', '#a87400', 2) + c(122, 30, 15, 'url(#pzgm)', '#a87400', 2) + c(100, 20, 18, 'url(#pzgm)', '#a87400', 2) + rc(70, 34, 60, 22, 'url(#pzgm)', 5, ' stroke="#a87400" stroke-width="2"')
      + p('M84 41 h32', null, '#fff6c8', 3) + p('M100 -6 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z', '#fff', null) + p('M140 10 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z', '#fff8d0', null)
  });
  Object.assign(A.BODIES, {
    pz_schuerze:x => '<g clip-path="url(#' + x.id + 'c)">' + p('M30 172 Q100 160 170 172', null, '#c0392b', 5) + p('M66 166 H134 L140 226 H60 Z', '#e8433a', '#9a1f17', 2.5)
      + [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3].map(j => (i + j) % 2 ? rc(64 + j * 18, 168 + i * 12, 18, 12, '#fff', 0, ' opacity=".75"') : '').join('')).join('')
      + rc(84, 182, 32, 22, '#fff', 4, ' stroke="#9a1f17" stroke-width="2"') + pizza(100, 193, 8) + '</g>',
    pz_kochjacke:x => clip(rc(0, 164, 200, 62, '#fbfbf8') + rc(0, 164, 200, 4, '#d6dbe6') + p('M100 168 V226', null, '#d6dbe6', 2) + p('M108 170 Q122 200 108 226', null, '#e4e8ef', 2)
      + [180, 196, 212].map(y => c(88, y, 4, '#2b2f3a') + c(118, y, 4, '#2b2f3a')).join(''))(x)
      + p('M70 166 Q100 178 130 166 L122 161 Q100 171 78 161 Z', '#e9ecf2', '#c3c9d4', 2) + p('M86 168 L100 188 L114 168 Z', '#e8433a', '#9a1f17', 2) + c(100, 171, 4.5, '#c0392b')
  });
  Object.assign(A.PATTERNS, {
    pz_peperoni:() => '<g opacity=".85">' + [[58, 76, 12], [142, 82, 13], [48, 134, 11], [154, 142, 10], [84, 184, 12], [130, 182, 10], [102, 60, 8], [164, 110, 8], [38, 100, 8], [112, 128, 7]].map(([x, y, r]) =>
      c(x, y, r, '#c8322a', '#8a1a14', 1.5) + c(x - r * .35, y - r * .25, r * .18, '#ffd7a8') + c(x + r * .3, y + r * .1, r * .15, '#ffd7a8') + c(x - r * .05, y + r * .45, r * .13, '#ffd7a8')).join('') + '</g>'
  });
  Object.assign(A.HAND_ART, {
    pz_schieber:() => rot(-12, 172, 150, rc(168, 132, 8, 52, '#b07a42', 3, ' stroke="#6e4520" stroke-width="2"') + p('M152 132 Q150 104 172 102 Q194 104 192 132 Z', '#d9a866', '#8a5a2b', 2.5) + pizza(172, 118, 13)),
    pz_schneider:() => rot(30, 172, 150, rc(166, 140, 12, 36, '#d93a3a', 5, ' stroke="#8f1d1d" stroke-width="2"') + rc(169, 128, 6, 16, '#9aa3b0', 2) + c(172, 120, 13, '#dfe6f0', '#6b7280', 2.5) + c(172, 120, 3.5, '#6b7280') + p('M172 108 V132 M160 120 H184', null, '#b8c2d1', 1.2)),
    pz_handschuh:() => p('M156 176 L154 140 Q154 122 170 120 Q186 120 188 138 L190 150 Q200 146 198 158 L190 166 L188 176 Z', '#e8433a', '#9a1f17', 2.5) + rc(152, 170, 38, 12, '#fff', 5, ' stroke="#c9c2b2" stroke-width="2"')
      + [[164, 134], [176, 130], [170, 146], [182, 144], [164, 158], [178, 160]].map(([x, y]) => c(x, y, 2.4, '#ffd7a8')).join('')
  });
  Object.assign(A.PET_ART, {
    pz_tomatenkaefer:() => e(50, 77, 30, 3.5, 'rgba(0,0,0,.2)') + p('M26 62 L18 74 M36 66 L32 76 M60 66 L64 76 M70 62 L78 74', null, '#2a1a1a', 3.2)
      + e(48, 48, 32, 24, '#e8331f', ' stroke="#8a1a10" stroke-width="2.5"') + e(38, 38, 10, 6, '#fff', ' opacity=".35"') + p('M48 25 Q46 48 48 72', null, '#a3140e', 2)
      + c(30, 50, 3, '#ffd7a8') + c(62, 42, 3, '#ffd7a8') + c(58, 58, 2.6, '#ffd7a8')
      + p('M48 26 L40 16 L48 20 L50 10 L54 20 L62 14 L56 26 Z', '#3fa35a', '#1f6b35', 1.8) + p('M50 12 Q52 4 58 2', null, '#1f6b35', 3)
      + e(82, 50, 13, 12, '#2a1a1a') + W(78, 47, 5) + W(88, 47, 5) + D(79, 48, 2.6) + D(89, 48, 2.6) + p('M80 56 Q84 59 88 56', null, '#ff8a8a', 2)
      + p('M78 40 Q74 28 68 26 M88 40 Q92 28 98 26', null, '#2a1a1a', 2.2) + c(68, 26, 2.6, '#e8331f') + c(98, 26, 2.6, '#e8331f')
  });
}

window.PIZZA_MONSTER = {
  items: I => ITEMS.forEach(a => I.apply(null, a)), art: drawings, keys: () => ITEMS.map(a => a[0] + ':' + a[1]),
  // Monster-Gegenstände im Pizzeria-Pass (für die Herkunft im Album)
  pass: ['head:kochmuetze', 'body:pz_schuerze', 'hand:pz_schieber', 'title:pz_pizzaiolo', 'pattern:pz_peperoni', 'head:pz_baeckermuetze', 'hand:pz_schneider', 'color:pz_tomate', 'pet:pz_tomatenkaefer', 'hand:pz_handschuh', 'fx:pz_mehl', 'body:pz_kochjacke', 'title:pz_meister', 'head:pz_goldmuetze']
};
})();
