/* =========================================================================
   Zahlorama – Rückfragen und Einführung (gemeinsamer Baustein, ZMeldung)
   Datei: plattform/meldung.js · Version 1.1.0 (27.12.2026: Monster in der Startfrage im Breitformat der Kulisse, ganze Kulisse sichtbar · 1.0.1 26.12.2026: Farben der Sprechblase und des Knopfs „Kann ich schon“ fest, damit sie in jedem Spiel lesbar sind)

   Entscheidungen 24.12.2026:
   - Rückfragen = Variante A „Fenster in der Mitte“: Titel, ein Satz, großer Knopf „Weiterspielen“,
     darunter der rote Knopf („Ja, beenden“). Esc und Tippen neben das Fenster = Weiterspielen.
   - Einführung = Variante B „Das Monster erklärt“: das eigene Monster sagt einen Satz (mit Vorlesen),
     Knöpfe „Los geht's“ und „Kann ich schon“. Was die Einführung zeigt, bleibt im Spiel.

     ZMeldung.frage({ titel, text, ja: 'Ja, beenden', nein: 'Weiterspielen' }) → Promise<true|false>
     ZMeldung.einfuehrung({ titel, satz, los: "Los geht's", schon: 'Kann ich schon' }) → Promise<'los'|'schon'>
     ZMeldung.offen()  → true, solange ein Fenster offen ist

   Bestehende Rückfragen der Spiele (#abortOv mit #abortTitle, #abortText, #abortNo, #abortYes)
   bekommen automatisch dasselbe Aussehen; ihre Abläufe bleiben unverändert.
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZMeldung) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- Aussehen (auch für die vorhandenen #abortOv der Spiele) ---------- */
  const CSS = ''
    + '.zm-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.55);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
    + '.zm-box,#abortOv>[role=alertdialog]{width:100%;max-width:420px!important;background:#fff!important;color:#1f2937!important;border-radius:24px!important;padding:24px 22px 20px!important;text-align:center;box-shadow:0 18px 50px rgba(30,40,80,.25)!important;border:0!important}'
    + '.zm-box h2,#abortOv h2{margin:0 0 8px!important;font-size:calc(23px*var(--pe-schrift-faktor,1))!important;line-height:1.2;font-weight:800;color:#1f2937!important}'
    + '.zm-box p,#abortOv p{margin:0 0 18px!important;font-size:calc(17px*var(--pe-schrift-faktor,1))!important;line-height:1.4;color:#334155!important}'
    + '.zm-knoepfe,#abortOv .row{display:flex!important;flex-direction:column!important;gap:10px!important;margin:0!important}'
    + '.zm-k,#abortOv .row button{width:100%!important;min-height:56px!important;border-radius:16px!important;font-size:calc(18px*var(--pe-schrift-faktor,1))!important;font-weight:750!important;cursor:pointer;padding:0 16px!important;margin:0!important}'
    + '.zm-k.haupt,#abortNo{order:1;border:0!important;color:#fff!important;background:linear-gradient(90deg,#2563eb,#7c3aed)!important;box-shadow:0 4px 0 rgba(37,50,140,.35)!important}'
    + '.zm-k.rot,#abortYes{order:2;background:#fff!important;color:#b91c1c!important;border:2px solid #f87171!important;box-shadow:none!important}'
    + '.zm-k.leise{order:2;background:#fff!important;color:#1f2937!important;border:2px solid #cbd5e1!important;box-shadow:none!important}'
    + '.zm-k:focus-visible,#abortOv .row button:focus-visible{outline:3px solid #1f63c9;outline-offset:2px}'
    + '.zm-mon{display:flex;flex-direction:column;gap:14px;align-items:stretch;text-align:left;margin:0 0 18px}'
    + '.zm-bild{width:min(100%,360px);aspect-ratio:1800/760;margin:0 auto;flex:none;border-radius:18px;overflow:hidden;background:#eef2ff;display:flex;align-items:center;justify-content:center}'
    + '.zm-bild svg,.zm-bild .mstage{width:100%;height:100%}'
    + '.zm-blase{position:relative;flex:1;background:#f1f5f9;border-radius:18px;padding:12px 52px 12px 14px;font-size:calc(18px*var(--pe-schrift-faktor,1));font-weight:650;line-height:1.35;color:#1f2937!important;background:#f1f5f9!important}'
    + '.zm-blase::before{content:"";position:absolute;left:50%;top:-9px;margin-left:-9px;border:9px solid transparent;border-bottom-color:#f1f5f9;border-top:0}'
    + '.zm-blase>.zv-knopf{position:absolute;right:6px;top:50%;margin-top:-22px}'
    + '[data-pe-kontrast="hoch"] .zm-box,[data-pe-kontrast="hoch"] #abortOv>[role=alertdialog]{border:3px solid #000!important}'
    + '@media (max-width:420px){.zm-mon{flex-direction:column;text-align:center}.zm-blase::before{display:none}}'
    + '@media (prefers-reduced-motion:no-preference){.zm-box{animation:zm-rein .18s ease-out}}@keyframes zm-rein{from{transform:scale(.96);opacity:0}}';
  function stil() {
    if (document.getElementById('zm-css')) return;
    const st = document.createElement('style'); st.id = 'zm-css'; st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  }
  if (document.head) stil(); else document.addEventListener('DOMContentLoaded', stil);

  /* ---------- Fenster öffnen ---------- */
  let offenEl = null;
  function oeffnen(inhalt, beiEnde, fokus) {
    stil(); schliessen();
    const vorher = document.activeElement;
    const ov = document.createElement('div'); ov.className = 'zm-ov'; ov.innerHTML = inhalt;
    document.body.appendChild(ov); offenEl = ov;
    const ende = wert => {
      if (offenEl !== ov) return; offenEl = null; ov.remove(); document.removeEventListener('keydown', taste, true);
      try { if (window.ZVorlesen) ZVorlesen.stopp(); } catch (e) { /* */ }
      try { if (vorher && vorher.focus) vorher.focus(); } catch (e) { /* */ }
      beiEnde(wert);
    };
    const taste = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ende(null); return; }
      if (e.key === 'Tab') {   // Fokus bleibt im Fenster
        const f = Array.from(ov.querySelectorAll('button')); if (!f.length) return;
        const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
        e.preventDefault(); f[n].focus();
      }
    };
    document.addEventListener('keydown', taste, true);
    ov.addEventListener('click', e => { const b = e.target.closest('[data-zm]'); if (b) ende(b.getAttribute('data-zm')); else if (e.target === ov) ende(null); });
    const f = ov.querySelector(fokus || '.zm-k.haupt'); if (f) setTimeout(() => f.focus(), 30);
    return ov;
  }
  function schliessen() { if (offenEl) { const o = offenEl; offenEl = null; o.remove(); } }

  /* Rückfrage (Variante A). Antwort true = ja (z. B. beenden), false = weiterspielen. */
  function frage(o) {
    o = o || {};
    return new Promise(res => {
      oeffnen('<div class="zm-box" role="alertdialog" aria-modal="true" aria-labelledby="zm-t" aria-describedby="zm-x">'
        + '<h2 id="zm-t">' + esc(o.titel || 'Wirklich beenden?') + '</h2>' + (o.text ? '<p id="zm-x">' + esc(o.text) + '</p>' : '')
        + '<div class="zm-knoepfe"><button type="button" class="zm-k haupt" data-zm="nein">' + esc(o.nein || 'Weiterspielen') + '</button>'
        + '<button type="button" class="zm-k rot" data-zm="ja">' + esc(o.ja || 'Ja, beenden') + '</button></div></div>', w => res(w === 'ja'));
    });
  }

  /* Bild des eigenen Monsters (wie in der Kopfleiste); ohne Monster-Bausteine kein Bild */
  let monsterHorcht = false;
  function monsterBild() {
    try {
      if (typeof monsterStage !== 'function') return '';
      const M = window.MonsterProfil;
      // Lädt das Profil erst, während die Meldung offen ist, wird das Monster darin ausgetauscht (26.12.2026)
      if (!monsterHorcht && M && M.beiAenderung) { monsterHorcht = true; M.beiAenderung(() => document.querySelectorAll('.zm-bild').forEach(b => { const h = monsterBild(); if (h) b.innerHTML = h; })); }
      const d = M && M.zeichenDaten ? M.zeichenDaten({}) : {};
      return monsterStage(Object.assign({}, d, { blink: true, size: 96, deko: 0, expr: 'freude' }));
    } catch (e) { return ''; }
  }
  /* Einführung beim ersten Start (Variante B). Antwort 'los' oder 'schon' (Esc / daneben = 'schon'). */
  function einfuehrung(o) {
    o = o || {};
    const bild = monsterBild(), satz = o.satz || "Ich zeig dir kurz, wie es geht.";
    const laut = window.ZVorlesen && ZVorlesen.kann() ? '<button type="button" class="zv-knopf" aria-label="Vorlesen" data-zv-satz>' + ZVorlesen.icon() + '</button>' : '';
    return new Promise(res => {
      const ov = oeffnen('<div class="zm-box" role="dialog" aria-modal="true" aria-labelledby="zm-t">'
        + (o.titel ? '<h2 id="zm-t">' + esc(o.titel) + '</h2>' : '')
        + '<div class="zm-mon">' + (bild ? '<div class="zm-bild" aria-hidden="true">' + bild + '</div>' : '')
        + '<div class="zm-blase"' + (o.titel ? '' : ' id="zm-t"') + '>' + esc(satz) + laut + '</div></div>'
        + '<div class="zm-knoepfe"><button type="button" class="zm-k haupt" data-zm="los">' + esc(o.los || "Los geht's") + '</button>'
        + '<button type="button" class="zm-k leise" data-zm="schon">' + esc(o.schon || 'Kann ich schon') + '</button></div></div>', w => res(w === 'los' ? 'los' : 'schon'));
      const lb = ov.querySelector('[data-zv-satz]'); if (lb) lb.addEventListener('click', e => { e.stopPropagation(); ZVorlesen.sprechen(satz); });
    });
  }

  window.ZMeldung = { version: '1.1.0', frage, einfuehrung, schliessen, offen: () => !!offenEl, css: CSS };
})();
