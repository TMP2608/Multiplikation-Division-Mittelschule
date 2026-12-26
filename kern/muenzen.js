// Zahlorama – Münzen (Währungen) der Plattform: Namen und Zeichnungen.
// Gemeinsam für Plattform, Umkleidezimmer und alle Spiele. Nur Daten und Zeichnen, keine Spiellogik.
// Jede Währung hat eine eigene Farbe und ein großes, klares Zeichen (Vorschau vom 19.12.2026).
// Kennung = Name der Geldbörse im Monster-Profil (monster/<Code>/geld/<Kennung>).
(function () {
  'use strict';
  const WAEHRUNG = {
    monster: { n: 'Monster-Coins', kurz: 'Monster-Coins', spiel: null, text: 'Level und Monster-Laden' },
    mudi: { n: 'MuDi-Coins', kurz: 'MuDi-Coins', spiel: 'mudi-arena', text: 'MuDiverse (mal und geteilt)' },
    plumi: { n: 'PluMi-Coins', kurz: 'PluMi-Coins', spiel: 'plumi-arena', text: 'PluMiverse (plus und minus)' },
    pizza: { n: 'Pizza-Coins', kurz: 'Pizza-Coins', spiel: 'bruch-pizzeria', text: 'Bruch-Pizzeria' },
    prozent: { n: 'Prozent-Coins', kurz: 'Prozent-Coins', spiel: 'prozent-laden', text: 'Prozent-Laden' },
    wuerfel: { n: 'Würfel-Coins', kurz: 'Würfel-Coins', spiel: 'wuerfelnetz', text: 'Würfelnetz-Falter' }
    // „brudi“ bleibt frei für ein mögliches Bruch-Universum.
  };
  const ZEICHEN = {
    monster: { r: '#7e22ce', i: '#c026d3', h: '#f0abfc', d: '#581c87' },
    mudi: { r: '#b45309', i: '#f59e0b', h: '#fde68a', d: '#7c2d12' },
    plumi: { r: '#115e59', i: '#14b8a6', h: '#99f6e4', d: '#134e4a' },
    pizza: { r: '#9a3412', i: '#f97316', h: '#fed7aa', d: '#7c2d12' },
    prozent: { r: '#1e40af', i: '#3b82f6', h: '#bfdbfe', d: '#1e3a8a' },
    wuerfel: { r: '#6b4423', i: '#b9834f', h: '#f3d9b1', d: '#4a2c12' }
  };
  const strich = (p, d) => '<path d="' + p + '" stroke="' + d + '" stroke-width="9" stroke-linecap="round" fill="none"/><path d="' + p + '" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>';
  const MOTIV = {
    monster: d => '<path d="M11 15l-1-8 7 5M37 15l1-8-7 5" fill="#fff" stroke="' + d + '" stroke-width="2" stroke-linejoin="round"/>'
      + '<circle cx="17.5" cy="22" r="6.3" fill="#fff" stroke="' + d + '" stroke-width="2"/><circle cx="30.5" cy="22" r="6.3" fill="#fff" stroke="' + d + '" stroke-width="2"/>'
      + '<circle cx="18.5" cy="23" r="3.2" fill="' + d + '"/><circle cx="31.5" cy="23" r="3.2" fill="' + d + '"/>'
      + '<path d="M15 31q9 8 18 0z" fill="' + d + '"/><rect x="21.4" y="31" width="2.4" height="3" rx=".6" fill="#fff"/><rect x="24.6" y="31" width="2.4" height="3" rx=".6" fill="#fff"/>',
    mudi: d => strich('M10.5 17.5l8 8M18.5 17.5l-8 8', d) + strich('M28.5 21.5h10', d)
      + '<circle cx="33.5" cy="15.5" r="3.4" fill="#fff" stroke="' + d + '" stroke-width="2"/><circle cx="33.5" cy="27.5" r="3.4" fill="#fff" stroke="' + d + '" stroke-width="2"/>',
    plumi: d => strich('M15 15.5v12M9 21.5h12', d) + strich('M28 21.5h11', d),
    pizza: d => '<path d="M24 8.5L38.5 35.5Q24 41.5 9.5 35.5Z" fill="#ffd36b" stroke="' + d + '" stroke-width="2.2" stroke-linejoin="round"/>'
      + '<path d="M9.8 35.4Q24 41.3 38.2 35.4" stroke="#e0a040" stroke-width="4" fill="none" stroke-linecap="round"/>'
      + '<circle cx="24" cy="21" r="3.4" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/><circle cx="29" cy="30" r="3.2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/><circle cx="18.5" cy="30.5" r="3" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>',
    wuerfel: d => '<path d="M24 10L37 17L24 24L11 17Z" fill="#fff" stroke="' + d + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 17L24 24V39L11 32Z" fill="#f6dcb4" stroke="' + d + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M37 17L24 24V39L37 32Z" fill="#e0b380" stroke="' + d + '" stroke-width="2.2" stroke-linejoin="round"/>',
    prozent: d => strich('M33 13L15 35', d) + '<circle cx="15.5" cy="15.5" r="4.6" fill="#fff" stroke="' + d + '" stroke-width="2.4"/><circle cx="32.5" cy="32.5" r="4.6" fill="#fff" stroke="' + d + '" stroke-width="2.4"/>'
  };
  let uid = 0;
  /* Münze als SVG. k = Kennung (monster, mudi, plumi, pizza, prozent, wuerfel), groesse in Pixeln, titel = Text für Bildschirmleser (sonst versteckt) */
  function muenze(k, groesse, titel) {
    const D = ZEICHEN[k] || ZEICHEN.monster, m = MOTIV[k] || MOTIV.monster, id = 'zm' + (++uid), g = groesse || 32;
    return '<svg class="zr-muenze" viewBox="0 0 48 48" width="' + g + '" height="' + g + '"' + (titel ? ' role="img" aria-label="' + String(titel).replace(/"/g, '') + '"' : ' aria-hidden="true"') + ' style="flex:none;display:inline-block;vertical-align:middle">'
      + '<defs><radialGradient id="' + id + '" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="' + D.h + '"/><stop offset="1" stop-color="' + D.i + '"/></radialGradient></defs>'
      + '<circle cx="24" cy="25.6" r="22.4" fill="' + D.d + '"/><circle cx="24" cy="24" r="22.4" fill="' + D.r + '"/><circle cx="24" cy="24" r="18.6" fill="url(#' + id + ')"/>'
      + '<path d="M8.5 16.5a17 17 0 0 1 8-8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55" fill="none"/>' + m(D.d) + '</svg>';
  }
  // Testmodus (kern/testmodus.js): unbegrenzte Coins werden als ∞ angezeigt
  const fmt = n => (window.ZTest && +n >= (window.ZTest.GELD || 999999)) ? '∞' : Math.max(0, Math.floor(+n || 0)).toLocaleString('de-DE');
  window.ZMuenzen = { WAEHRUNG, muenze, fmt, name: k => (WAEHRUNG[k] || {}).n || k };
})();
