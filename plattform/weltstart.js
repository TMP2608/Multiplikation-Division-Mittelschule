/* =========================================================================
   Zahlorama – Welt-Startseite der normalen Spiele (Baustein, 25.12.2026)
   Ein Bild über die ganze Breite (z. B. die Gasse der Bruch-Pizzeria). Auf den leeren Feldern
   der Häuser stehen Schilder mit dem Namen des Bereichs und je Stufe einem Kästchen
   (Entwurf C, gewählt am 25.12.2026):  weiß = offen · orange = geschafft · grün = sicher · grau = gesperrt.
   Unten das eigene Monster mit dem nächsten Schritt. Auf allen Bildschirmen gleich aufgebaut wie im Querformat (Wunsch Tobias, 25.12.2026): Bild mit Schildern,
   bei hohen Bildschirmen mittig mit Himmel/Decke und Boden darüber und darunter; am Handy steht der Monster-Kasten unter dem Bild.
   Querformat (26.12.2026, Wunsch Tobias): Alles ohne Scrollen sichtbar. Ist das Bild höher als der Bildschirm,
   wird oben Himmel und bei Bedarf unten Boden abgeschnitten – nie in die Schilder hinein (passen()).
   Aussehen und Verhalten stehen NUR hier.

   ZWelt.html({
     bild: 'bilder/gasse.webp', breite: 1536, hoehe: 1024,      // Bildgröße in Pixeln (für die Lage der Schilder)
     himmel: '#64b7fc', boden: '#d5b5a2',                       // Farben, mit denen der Rand weitergeht
     orte: [{ x, y, w, h,                                        // Feld auf dem Bild in Bild-Pixeln
              titel: 'Brüche verstehen',                         // kurz, steht auf dem Schild
              name: 'Brüche verstehen (Pizza schneiden)',        // lang, für Karte und Vorlesen
              stufen: ['sicher','geschafft','offen','zu'],       // je Stufe ein Kästchen (leer = keine Kästchen)
              unter: 'Text unter dem Titel',                     // optional; mit stufen stehen die Kästchen daneben
              zu: false, zuText: 'Schaffe zuerst Bereich 1.',    // gesperrter Ort (bleibt antippbar, das Spiel sagt warum)
              grau: ['bilder/grau/x.webp', x, y, w, h],          // optional: grauer Ausschnitt nur des Objekts (Haus, Stand …), liegt bei gesperrten Orten über dem Bild
              zeile: false,                                      // true: Name und Kästchen nebeneinander (flache Felder)
              gruppen: [{ zeichen: '+', art: 'plus', name: 'Plus', stufen: ['sicher','offen'] }],   // statt stufen: mehrere Bereiche auf einem Schild,
                                                                 // je Gruppe Rechenzeichen + Kästchen (art: plus = blau, minus = rot, pm = beide)
              farbe: '#b03060',                                  // Farbe des Bereichs (Punkt auf der Karte)
              marke: { titel: 'Spielplatz', unter: 'Plus und Minus bis 20', farbe: '#e5533d' },   // optional (28.12.2026, Variante A): farbiges Namensschild
                                                                 // direkt über dem Schild, sagt, was dort passiert; gesperrt grau
              attrs: 'data-h="ber" data-v="1"' }],               // Attribute für den Knopf (das Spiel reagiert darauf)
     tipp: { monster: '<svg…>', text: 'Weiter geht\'s mit …', knopf: { text: 'Los geht\'s', attrs: '…' } },
     knoepfe: '<button …>Merkheft</button>',                     // oben rechts auf dem Bild (HTML)
     schrift: 1,                                                 // Faktor für die Schrift auf den Schildern (z. B. 0.8 bei kleinen Feldern)
     tippBoden: false                                            // true: Monster-Kasten fest unten auf dem Boden des Bildes statt mitlaufend
                                                                 // (für Bilder, deren Schilder weit unten stehen, z. B. der Zahlenpark)
   })
   Ohne tipp.monster nimmt der Baustein das eigene Monster des Kindes (ZWelt.monster()).
   Ein Knopf mit data-zw-zu="Text" zeigt den Text kurz im Monster-Kasten (z. B. warum ein Ort gesperrt ist).
   ========================================================================= */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const SCHLOSS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const WORT = { sicher: 'sicher', geschafft: 'geschafft', offen: 'offen', zu: 'gesperrt' };

  function stil() {
    if (document.getElementById('zw-css')) return;
    const st = document.createElement('style'); st.id = 'zw-css';
    st.textContent = ''
      + '.zw{position:relative;width:100%;display:flex;flex-direction:column;justify-content:center;background:linear-gradient(var(--zw-himmel,#64b7fc) 0 50%,var(--zw-boden,#d5b5a2) 50% 100%);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'
      + '.zw-buehne{position:relative;flex:none;width:100%;aspect-ratio:var(--zw-ar);margin:0 auto}'
      + '.zw-grauobj{position:absolute;display:block;pointer-events:none;user-select:none;-webkit-user-drag:none}'   // gesperrte Orte: nur das Objekt grau (26.12.2026)
      + '.zw-bild{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none}'
      // Schilder auf den Feldern der Häuser
      + '.zw-ort{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35em;margin:0;padding:.3em .4em;box-sizing:border-box;'
      + 'border:0;border-radius:.6em;background:rgba(255,251,243,.9);color:#3a2a1e;cursor:pointer;font:inherit;font-size:max(7px,calc(clamp(7px,1.12vw,21px) * var(--zw-s,1)));line-height:1.12;text-align:center;box-shadow:0 1px 0 rgba(120,80,40,.15);transition:transform .15s,box-shadow .15s}'
      + '.zw-ort:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(60,30,10,.18)}'
      + '.zw-ort:focus-visible{outline:3px solid #1f63c9;outline-offset:3px}'
      + '.zw-ort.zeile{flex-direction:row;gap:.55em}'
      + '.zw-ort .zw-t{font-weight:900;letter-spacing:.005em;overflow-wrap:anywhere;hyphens:auto}'
      + '.zw-ort .zw-u{font-size:.78em;font-weight:700;color:#6b5646}'
      + '.zw-ort.zu{background:rgba(245,240,232,.78);color:#7d6f64}.zw-ort.zu .zw-t svg{width:.9em;height:.9em;vertical-align:-.08em;margin-right:.2em}'
      // Kästchen je Stufe
      + '.zw-k{display:flex;gap:.28em;justify-content:center;flex-wrap:wrap}'
      + '.zw-k i{display:block;width:.95em;height:.95em;border-radius:.22em;box-sizing:border-box;border:max(1px,.14em) solid #8a7a6a;background:#fff}'
      + '.zw-k i.geschafft{background:#f6c27a;border-color:#d98a1c}.zw-k i.sicher{background:#86cf97;border-color:#2e9d5a}.zw-k i.zu{background:#d6d2cc;border-color:#d6d2cc}'
      // Gruppen: mehrere Bereiche auf einem Schild (Rechenzeichen + Kästchen), Plus blau, Minus rot
      + '.zw-gr{display:flex;gap:.7em;justify-content:center;flex-wrap:wrap;align-items:center}.zw-g{display:inline-flex;align-items:center;gap:.25em}'
      + '.zw-z{font-weight:900;font-size:1.15em;line-height:1;min-width:.7em;text-align:center}.zw-z .zp{color:#1565c0}.zw-z .zm{color:#d32f2f}'
      + '.zw-g .zw-k{flex-wrap:nowrap}'
      + '.zw-u .zw-k{display:inline-flex;margin-left:.4em;vertical-align:-.12em}'
      // Namensschild über dem Schild (marke, 28.12.2026): farbig, weißer Rand, Name groß, darunter was dort passiert
      + '.zw-marke{position:absolute;transform:translate(-50%,-100%);margin:0;padding:.28em .85em .34em;box-sizing:border-box;border:max(2px,.14em) solid #fff;border-radius:.6em .6em .3em .3em;background:var(--zw-mf,#e5533d);color:#fff;cursor:pointer;font:inherit;font-weight:900;font-size:max(9px,min(1.55vw,26px));line-height:1.1;text-align:center;white-space:nowrap;box-shadow:0 .25em .6em rgba(0,0,0,.22);transition:transform .15s}'
      + '.zw-marke small{display:block;font-weight:800;font-size:.68em;margin-top:.08em}'
      + '.zw-marke:hover{transform:translate(-50%,calc(-100% - 2px))}.zw-marke.zu{filter:grayscale(1);opacity:.85}'
      + '[data-pe-bewegung="wenig"] .zw-marke{transition:none}[data-pe-bewegung="wenig"] .zw-marke:hover{transform:translate(-50%,-100%)}'
      + ':root[data-pe-kontrast="hoch"] .zw-marke{background:#000;color:#fff;border-color:#fff}'
      // Knöpfe oben rechts
      + '.zw-knoepfe{position:absolute;top:2.5%;right:1.6%;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}'
      // Monster mit Tipp
      + '.zw-tipp{position:sticky;bottom:10px;z-index:5;display:flex;align-items:center;gap:12px;width:min(760px,calc(100% - 24px));margin:-96px auto 14px;padding:10px 12px 10px 10px;box-sizing:border-box;'
      + 'border-radius:22px;background:#fff;color:#1f2a44;box-shadow:0 8px 24px rgba(31,42,68,.18)}'
      + '.zw-tipp .zw-mon{flex:none;width:138px;height:58px;border-radius:14px;overflow:hidden;background:#eef3ff;display:grid;place-items:center}.zw-tipp .zw-mon svg,.zw-tipp .zw-mon .mstage{width:100%;height:100%}'   // Breitformat der Kulisse (27.12.2026)
      + '@media (max-width:420px){.zw-tipp .zw-mon{width:110px;height:46px}}'
      + '.zw-tipp .zw-text{flex:1;min-width:0;font-size:16px;line-height:1.3}.zw-tipp .zw-text b{font-weight:900}.zw-tipp .zw-text small{display:block;color:#5b6478;font-size:13px;font-weight:700;margin-top:2px}'
      + '.zw-tipp .zw-los{flex:none;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:linear-gradient(90deg,#2563eb,#7c3aed);color:#fff;font:800 16px/1 system-ui,sans-serif;cursor:pointer}'
      + '.zw-tipp .zw-los:focus-visible{outline:3px solid #1f63c9;outline-offset:3px}'
      + '.zw-legende{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;font-weight:700;color:#5b6478;margin-top:4px}.zw-legende span{display:inline-flex;align-items:center;gap:4px}.zw-legende i{width:12px;height:12px;border-radius:3px;border:2px solid #8a7a6a;background:#fff;box-sizing:border-box}.zw-legende i.geschafft{background:#f6c27a;border-color:#d98a1c}.zw-legende i.sicher{background:#86cf97;border-color:#2e9d5a}.zw-legende i.zu{background:#d6d2cc;border-color:#d6d2cc}'
      + '.zw.zw-tipp-boden .zw-tipp{position:absolute;left:0;right:0;bottom:1.2%;margin:0 auto}'
      + '@media (orientation:portrait){.zw-tipp,.zw.zw-tipp-boden .zw-tipp{position:relative;left:auto;right:auto;bottom:auto;margin:16px auto 10px}}'
      + '@media (max-width:700px){.zw.zw-tipp-boden .zw-tipp{position:relative;left:auto;right:auto;bottom:auto;margin:10px}.zw-tipp{position:relative;bottom:auto;margin:10px;width:auto;flex-wrap:wrap}.zw-tipp .zw-los{width:100%}.zw-knoepfe{transform:scale(.75);transform-origin:top right}.zw-ort{border-radius:.4em;padding:.2em .25em}}'
      + ':root[data-pe-kontrast="hoch"] .zw-ort,:root[data-pe-kontrast="hoch"] .zw-tipp{background:#fff;color:#000;border:2px solid #000}'
      + '[data-pe-bewegung="wenig"] .zw-ort{transition:none}[data-pe-bewegung="wenig"] .zw-ort:hover{transform:none}'
      + '@media print{.zw{display:none}}';
    (document.head || document.documentElement).appendChild(st);
  }

  const kaestchen = l => l && l.length ? '<span class="zw-k" aria-hidden="true">' + l.map(z => '<i class="' + esc(z) + '"></i>').join('') + '</span>' : '';
  const ZEICHEN = { plus: '<span class="zp">+</span>', minus: '<span class="zm">−</span>', pm: '<span class="zp">+</span><span class="zm">−</span>' };
  const gruppenHTML = gr => '<span class="zw-gr" aria-hidden="true">' + gr.map(g => '<span class="zw-g"><b class="zw-z">' + (ZEICHEN[g.art] || esc(g.zeichen || '')) + '</b>' + kaestchen(g.stufen) + '</span>').join('') + '</span>';
  const standText = l => { if (!l || !l.length) return ''; const n = s => l.filter(z => z === s).length; return n('sicher') + ' von ' + l.length + ' Stufen sicher' + (n('geschafft') ? ', ' + n('geschafft') + ' geschafft' : ''); };

  // Bilder im Speicher halten (01.01.2027): Kommt man zur Startseite zurück, ist das Bild schon da und erscheint nicht erst später
  const vorrat = {};
  function merken(src) { if (!src || vorrat[src]) return; const i = new Image(); i.decoding = 'async'; i.src = src; if (i.decode) i.decode().catch(() => {}); vorrat[src] = i; }
  function html(o) {
    o = o || {}; stil(); merken(o.bild); (o.orte || []).forEach(x => x && x.grau && merken(x.grau[0]));
    const W = o.breite || 1536, Hh = o.hoehe || 1024, pr = (v, g) => (100 * v / g).toFixed(3) + '%';
    const orte = (o.orte || []).filter(Boolean);
    const aria = x => esc((x.name || x.titel) + '. ' + (x.zu ? (x.zuText || 'Noch gesperrt.') : (x.unter ? x.unter + (x.stufen && x.stufen.length ? '. ' + standText(x.stufen) : '') : (x.gruppen ? x.gruppen.map(g => (g.name || '') + ': ' + standText(g.stufen)).join('. ') : standText(x.stufen)))));
    const schild = x => '<button type="button" class="zw-ort' + (x.zu ? ' zu' : '') + (x.zeile ? ' zeile' : '') + '" ' + (x.attrs || '') + ' style="left:' + pr(x.x, W) + ';top:' + pr(x.y, Hh) + ';width:' + pr(x.w, W) + ';height:' + pr(x.h, Hh) + '" aria-label="' + aria(x) + '">'
      + '<span class="zw-t">' + (x.zu ? SCHLOSS : '') + esc(x.titel) + '</span>' + (x.unter ? '<span class="zw-u">' + esc(x.unter) + kaestchen(x.stufen) + '</span>' : x.gruppen && x.gruppen.length ? gruppenHTML(x.gruppen) : kaestchen(x.stufen)) + '</button>';
    const marke = x => x.marke ? '<button type="button" class="zw-marke' + (x.zu ? ' zu' : '') + '" ' + (x.attrs || '') + ' tabindex="-1" aria-hidden="true" style="left:' + pr(x.x + x.w / 2, W) + ';top:' + pr(x.y - 4, Hh) + (x.marke.farbe ? ';--zw-mf:' + esc(x.marke.farbe) : '') + '">'
      + esc(x.marke.titel || '') + (x.marke.unter ? '<small>' + esc(x.marke.unter) + '</small>' : '') + '</button>' : '';
    const t = o.tipp, eigen = !!(t && t.monster == null); if (eigen) t.monster = monster();
    const legende = orte.some(x => (x.stufen && x.stufen.length) || (x.gruppen && x.gruppen.length)) ? '<span class="zw-legende" aria-hidden="true"><span><i></i>offen</span><span><i class="geschafft"></i>geschafft</span><span><i class="sicher"></i>sicher</span><span><i class="zu"></i>gesperrt</span></span>' : '';
    const tipp = t ? '<div class="zw-tipp">' + (t.monster ? '<span class="zw-mon" aria-hidden="true"' + (eigen ? ' data-zw-eigen' : '') + '>' + t.monster + '</span>' : '')
      + '<span class="zw-text">' + (t.text || '') + legende + '</span>'
      + (t.knopf ? '<button type="button" class="zw-los" ' + (t.knopf.attrs || '') + '>' + esc(t.knopf.text || 'Los geht\'s') + ' ▶</button>' : '') + '</div>' : '';
    return '<section class="zw' + (o.tippBoden ? ' zw-tipp-boden' : '') + '" style="--zw-ar:' + W + '/' + Hh + ';--zw-himmel:' + esc(o.himmel || '#64b7fc') + ';--zw-boden:' + esc(o.boden || '#d5b5a2') + (o.schrift ? ';--zw-s:' + (+o.schrift || 1) : '') + '">'
      + '<div class="zw-buehne"><img class="zw-bild" src="' + esc(o.bild) + '" alt="" draggable="false">'
      + orte.filter(x => x.zu && x.grau).map(x => '<img class="zw-grauobj" src="' + esc(x.grau[0]) + '" alt="" draggable="false" style="left:' + pr(x.grau[1], W) + ';top:' + pr(x.grau[2], Hh) + ';width:' + pr(x.grau[3], W) + ';height:' + pr(x.grau[4], Hh) + '">').join('')
      + orte.map(x => marke(x) + schild(x)).join('') + (o.knoepfe ? '<div class="zw-knoepfe">' + o.knoepfe + '</div>' : '') + '</div>'
      + tipp + '</section>';
  }
  // Das eigene Monster des Kindes (wie im Monster-Knopf der Kopfleiste); leer, wenn keins da ist
  let monsterHorcht = false;
  function monster() {
    try { const M = window.MonsterProfil; if (!M || typeof monsterStage !== 'function') return '';
      // Lädt das Profil erst nach dem Zeichnen, wird das eigene Monster im Monster-Kasten ausgetauscht (26.12.2026)
      if (!monsterHorcht && M.beiAenderung) { monsterHorcht = true; M.beiAenderung(() => document.querySelectorAll('.zw-mon[data-zw-eigen]').forEach(m => { const h = monster(); if (h) m.innerHTML = h; })); }
      return monsterStage(Object.assign({}, M.zeichenDaten({}), { blink: true, size: 58, deko: 0 })); } catch (e) { return ''; }
  }
  // Querformat: Bild so beschneiden, dass der Monster-Kasten mit „Los geht's“ ohne Scrollen sichtbar ist
  function passen() {
    document.querySelectorAll('.zw').forEach(z => {
      const b = z.querySelector('.zw-buehne'), k = z.querySelector('.zw-knoepfe'), t = z.querySelector('.zw-tipp');
      if (!b) return;
      z.style.overflow = ''; b.style.marginTop = b.style.marginBottom = ''; if (k) k.style.top = '';
      const orte = b.querySelectorAll('.zw-ort,.zw-marke'), H = b.offsetHeight, hoch = z.offsetHeight;
      if (!orte.length || !H || innerWidth <= innerHeight || innerWidth <= 700) return;   // Hochformat bleibt wie bisher
      const oben = z.getBoundingClientRect().top + window.scrollY;
      const rest = Math.min(24, Math.max(0, document.documentElement.scrollHeight - (oben + hoch)));   // Abstand unter der Startseite
      const zuViel = Math.ceil(oben + hoch + rest - innerHeight);
      if (zuViel <= 0) return;
      let schildOben = H, schildUnten = 0;
      orte.forEach(o => { schildOben = Math.min(schildOben, o.offsetTop); schildUnten = Math.max(schildUnten, o.offsetTop + o.offsetHeight); });
      const platzKnoepfe = k ? k.offsetHeight + 14 : 8;
      const ab = Math.max(0, Math.min(zuViel, Math.floor(schildOben - platzKnoepfe)));                                    // Himmel
      const unten = Math.max(0, Math.min(zuViel - ab, Math.floor(H - schildUnten - (t ? t.offsetHeight : 0) - 12)));     // Boden
      if (!ab && !unten) return;
      z.style.overflow = 'clip'; b.style.marginTop = -ab + 'px'; b.style.marginBottom = -unten + 'px';
      if (k && ab) k.style.top = (ab + 8) + 'px';
    });
  }
  let geplant = 0;
  const spaeter = () => { if (!geplant) geplant = requestAnimationFrame(() => { geplant = 0; passen(); }); };
  function beobachten() {
    new MutationObserver(spaeter).observe(document.body, { childList: true, subtree: true }); spaeter();
  }
  if (document.body) beobachten(); else document.addEventListener('DOMContentLoaded', beobachten);
  addEventListener('resize', spaeter); addEventListener('load', spaeter);
  // Gesperrter Ort: Text kurz im Monster-Kasten zeigen
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-zw-zu]'); if (!b) return;
    const w = b.closest('.zw'), t = w && w.querySelector('.zw-tipp .zw-text'); if (!t) return;
    if (!t.dataset.zwAlt) t.dataset.zwAlt = t.innerHTML;
    t.innerHTML = '<b>' + esc(b.getAttribute('data-zw-zu')) + '</b>'; t.setAttribute('aria-live', 'polite');
    clearTimeout(t.__zw); t.__zw = setTimeout(() => { t.innerHTML = t.dataset.zwAlt; delete t.dataset.zwAlt; }, 3500);
  });
  stil();
  window.ZWelt = { html, stil, kaestchen, monster, passen };
})();
