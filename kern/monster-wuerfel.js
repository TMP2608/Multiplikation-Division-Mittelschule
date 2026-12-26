// Fabrik-Pass (Würfelnetz-Falter): Gegenstände und Zeichnungen für das gemeinsame Monster.
// Von allen Seiten geladen, die das Monster zeichnen, VOR monster-teile.js (wie monster-pizza.js).
// Die Gegenstände hängen hinten an COS. Reihenfolge nicht ändern: sie ist Teil der Spielstand-Codes und zugleich die Reihenfolge im Pass.
(() => {
const p = (d, f, s, w, x) => '<path d="' + d + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (x || '') + '/>';
const c = (x, y, r, f, s, w) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2.5) + '"' : '') + '/>';
const e = (x, y, rx, ry, f, ex) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (ex || '') + '/>';
const rc = (x, y, w, h, f, r, ex) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '"' + (ex || '') + '/>';
const rot = (a, x, y, s) => '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + s + '</g>';
/* Kleiner Schrägbild-Würfel aus Karton (Mitte x,y, Kante 2r) */
const cube = (x, y, r, t, l, rr, s) => p('M' + x + ' ' + (y - r) + ' l' + r + ' ' + r * .5 + ' l' + -r + ' ' + r * .5 + ' l' + -r + ' ' + -r * .5 + 'z', t || '#f2c98a', s || '#7a4f24', 1.6)
  + p('M' + (x - r) + ' ' + (y - r * .5) + ' l' + r + ' ' + r * .5 + ' v' + r + ' l' + -r + ' ' + -r * .5 + 'z', l || '#d9a25e', s || '#7a4f24', 1.6)
  + p('M' + (x + r) + ' ' + (y - r * .5) + ' l' + -r + ' ' + r * .5 + ' v' + r + ' l' + r + ' ' + -r * .5 + 'z', rr || '#bd8444', s || '#7a4f24', 1.6);
const helm = (a, b, rand) => p('M54 54 Q54 14 100 12 Q146 14 146 54 Z', a, rand, 2.8) + p('M90 13 Q100 8 110 13 L112 52 H88 Z', b, rand, 2.4)
  + p('M70 46 Q72 26 84 20', null, '#fff', 4, ' opacity=".6"') + rc(42, 50, 116, 12, b, 6, ' stroke="' + rand + '" stroke-width="2.6"');
const FX = s => '<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">' + s + '</svg>';
const fx1 = FX(cube(10, 19, 7, '#8fd3ff', '#4aa8e8', '#2a7fc0', '#155a8a') + cube(22, 9, 5, '#ffe27a', '#f5c026', '#d29a00', '#8a6500'));
const fx2 = FX(cube(18, 18, 7, '#ff9fb4', '#f0587c', '#c22f57', '#86173a') + cube(7, 8, 4.5, '#a5eda0', '#55c455', '#2f9a3a', '#1b6a27'));

const ITEMS = [];
const add = (s, k, n, r, x) => ITEMS.push([s, k, n, r, 'WF', x || {}]);
const art = (s, k, n, r, x) => add(s, k, n, r, Object.assign(s === 'pet' || s === 'hand' ? {art:k} : {}, x || {}));
art('head', 'wf_bauhelm', 'Bauhelm', 1);
art('hand', 'wf_zollstock', 'Zollstock', 1, {e:'📏'});
add('color', 'wf_karton', 'Kartonbraun', 1, {stops:['#f7d6a0', '#d29a55', '#9a6429'], b:'#7a4f24'});
art('body', 'wf_weste', 'Warnweste', 1);
add('title', 'wf_packer', 'Kistenpacker', 1);
art('face', 'wf_brille', 'Schutzbrille', 1);
add('pattern', 'wf_wuerfel', 'Würfelmuster', 1);
art('hand', 'wf_schrauber', 'Akkuschrauber', 1, {e:'🛠️'});
add('fx', 'wf_konfetti', 'Würfel-Konfetti', 1, {e:['🎲'], svg:[fx1, fx2]});
art('body', 'wf_latzhose', 'Latzhose', 2);
art('pet', 'wf_roboter', 'Würfel-Roboter', 2);
add('title', 'wf_meister', 'Kistenmeister', 2);
art('head', 'wf_goldhelm', 'Goldener Bauhelm', 2);

function drawings(A){
  const clip = (x, s) => '<g clip-path="url(#' + x.id + 'c)">' + s + '</g>';
  Object.assign(A.HEADS, {
    wf_bauhelm:() => helm('#ffcc1f', '#f2b300', '#8a6200'),
    wf_goldhelm:() => '<defs><linearGradient id="wfgh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset=".55" stop-color="#ffcf3a"/><stop offset="1" stop-color="#c88f00"/></linearGradient></defs>'
      + helm('url(#wfgh)', '#e9b21c', '#8a6200') + cube(100, 34, 10, '#fff', '#ffe9a0', '#ffd34d', '#8a6200')
      + p('M148 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z', '#fff8d0', null) + p('M50 22 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z', '#fff', null)
  });
  Object.assign(A.FACES, {
    wf_brille:() => p('M28 104 H50 M172 104 H150', null, '#2b3340', 6) + rc(48, 90, 104, 34, 'rgba(150,220,255,.34)', 15, ' stroke="#f08a00" stroke-width="5"')
      + p('M62 100 q6 -6 16 -6 M116 100 q6 -6 16 -6', null, '#fff', 3.5) + p('M94 122 Q100 114 106 122', null, '#f08a00', 4)
  });
  Object.assign(A.BODIES, {
    wf_weste:x => clip(x, p('M20 126 L58 136 Q66 162 92 170 L92 230 H20 Z M180 126 L142 136 Q134 162 108 170 L108 230 H180 Z', '#ff8c1a', '#b35400', 2.5)
      + p('M20 172 H92 M108 172 H180', null, '#e6eef2', 9) + p('M46 134 L52 168 M154 134 L148 168', null, '#e6eef2', 8) + p('M20 172 H92 M108 172 H180', null, '#b9c7d0', 2)),
    wf_latzhose:x => clip(x, p('M0 176 Q100 168 200 176 V230 H0 Z', '#3567b7', '#1f4480', 2.5) + p('M64 148 H136 V180 H64 Z', '#3f74c6', '#1f4480', 2.5)
      + p('M67 151 L32 126 M133 151 L168 126', null, '#3567b7', 10) + c(73, 157, 5, '#ffd23f', '#8a6200', 1.5) + c(127, 157, 5, '#ffd23f', '#8a6200', 1.5)
      + rc(83, 158, 34, 23, '#4a80d2', 4, ' stroke="#1f4480" stroke-width="2" stroke-dasharray="3 2"') + cube(100, 169, 8) + p('M100 184 V230', null, '#1f4480', 2))
  });
  Object.assign(A.PATTERNS, {
    wf_wuerfel:() => '<g opacity=".8">' + [[58, 76, 12], [142, 80, 13], [46, 134, 11], [156, 142, 11], [80, 182, 12], [130, 184, 10], [104, 58, 8], [166, 108, 7], [36, 100, 7]].map(([x, y, r]) => cube(x, y, r, '#fff', '#dfe4ee', '#c3cad9', '#6b7388')).join('') + '</g>'
  });
  Object.assign(A.HAND_ART, {
    wf_zollstock:() => { const z = 'M164 178 L190 150 L162 132 L188 104'; return p(z, null, '#8a6200', 13) + p(z, null, '#ffd23f', 9)
      + p('M168 170 l4 4 M174 163 l4 4 M180 157 l4 4 M180 145 l-3 4 M173 141 l-3 4 M168 133 l4 4 M175 126 l4 4 M181 119 l4 4', null, '#3a2a00', 1.5) + c(188, 151, 3, '#8a6200') + c(164, 132, 3, '#8a6200'); },
    wf_schrauber:() => '<g transform="translate(10 4)">' + rot(-14, 172, 150, p('M166 146 L162 176 H182 L180 146 Z', '#2b3340', '#12161d', 2.5) + rc(158, 172, 28, 13, '#1f9d8b', 4, ' stroke="#0d5a50" stroke-width="2"')
      + rc(150, 122, 40, 28, '#22b29d', 9, ' stroke="#0d5a50" stroke-width="2.5"') + rc(138, 128, 14, 16, '#9aa3b0', 3, ' stroke="#565e6b" stroke-width="2"') + p('M138 136 H122', null, '#565e6b', 5)
      + rc(176, 126, 5, 20, '#2b3340', 2) + c(168, 148, 3.5, '#ff5a4d')) + '</g>'
  });
  Object.assign(A.PET_ART, {
    wf_roboter:() => e(50, 78, 28, 3.5, 'rgba(0,0,0,.2)') + p('M36 66 V74 M64 66 V74', null, '#565e6b', 7) + rc(27, 72, 17, 6, '#2b3340', 3) + rc(56, 72, 17, 6, '#2b3340', 3)
      + p('M50 18 V8', null, '#565e6b', 3) + c(50, 7, 4.5, '#ff5a4d', '#9a1f17', 1.5)
      + p('M22 28 L36 18 H86 L76 28 Z', '#f2c98a', '#7a4f24', 2.4) + p('M76 28 L86 18 V56 L76 68 Z', '#bd8444', '#7a4f24', 2.4) + rc(22, 28, 54, 40, '#d9a25e', 3, ' stroke="#7a4f24" stroke-width="2.4"')
      + rc(30, 35, 38, 20, '#1b2233', 6) + c(41, 45, 5, '#6ff0ff') + c(58, 45, 5, '#6ff0ff') + p('M41 61 Q49 66 57 61', null, '#4a2c10', 2.6)
      + p('M22 50 Q10 52 10 62 M86 44 Q96 40 94 30', null, '#565e6b', 4) + c(10, 63, 4, '#9aa3b0', '#565e6b', 1.5) + c(94, 29, 4, '#9aa3b0', '#565e6b', 1.5)
  });
}
window.WUERFEL_MONSTER = { items: I => ITEMS.forEach(a => I.apply(null, a)), art: drawings, list: () => ITEMS,
  pass: ITEMS.map(a => a[0] + ':' + a[1]) };
})();
