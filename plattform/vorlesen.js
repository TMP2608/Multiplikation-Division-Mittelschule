/* =========================================================================
   Zahlorama – Vorlesen (gemeinsamer Baustein, ZVorlesen)
   Datei: plattform/vorlesen.js · Version 1.0.0 (23.12.2026)

   Entscheidung 23.12.2026 (Variante A): ein Vorlese-Knopf für alle Spiele.
   - gleiches Symbol (Lautsprecher), 44 px, rund
   - während des Vorlesens blau mit Stopp-Zeichen; ein zweiter Tipp stoppt
   - dieselbe Stimme überall (die beste deutsche Stimme des Geräts), etwas langsamer als normal
   - Rechenzeichen werden einheitlich gesprochen (plus, minus, mal, geteilt durch, gleich, Prozent)
   - nur auf Knopfdruck, kein automatisches Vorlesen
   Was ein Spiel vorliest (Satz, eigene Aussprache wie „drei Viertel“), bestimmt weiter das Spiel:
     ZVorlesen.sprechen(text)  // text = schon spieleigen aufbereitet (sprechText des Spiels)
     ZVorlesen.icon()          // Inhalt des Knopfs (Lautsprecher + Stopp)
     ZVorlesen.stopp(), ZVorlesen.kann(), ZVorlesen.text(t) (nur die gemeinsamen Ersetzungen)
   Welcher Knopf gedrückt wurde, merkt sich der Baustein selbst (Knöpfe mit .laut, .pw-laut, #sp,
   [data-laut] oder .zv-knopf, auch in einer Endseite im Shadow DOM).
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZVorlesen) return;
  const KANN = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const WAHL = '.laut,.pw-laut,#sp,[data-laut],.zv-knopf';

  /* ---------- Stimme: die beste deutsche Stimme des Geräts ---------- */
  let stimme = null;
  function stimmeWaehlen() {
    if (!KANN) return null;
    let alle = []; try { alle = speechSynthesis.getVoices() || []; } catch (e) { alle = []; }
    const de = alle.filter(v => /^de([-_]|$)/i.test(v.lang || ''));
    if (!de.length) return null;
    const punkte = v => (/^de[-_]DE$/i.test(v.lang) ? 4 : 0) + (/natural|neural|premium|enhanced|verbessert|online/i.test(v.name) ? 6 : 0)
      + (/google/i.test(v.name) ? 3 : 0) + (/anna|petra|helena|katja|hedda|marlene|vicki|seraphina|amala/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
    stimme = de.slice().sort((a, b) => punkte(b) - punkte(a))[0];
    return stimme;
  }
  if (KANN) { stimmeWaehlen(); try { speechSynthesis.addEventListener('voiceschanged', stimmeWaehlen); } catch (e) { /* */ } }

  /* ---------- gemeinsame Aussprache von Zeichen ---------- */
  function text(t) {
    return String(t == null ? '' : t)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')                 // Emojis nicht vorlesen
      .replace(/[„“”"«»]/g, '')
      .replace(/(\d)\s*[·×⋅∙]\s*(?=[(\d−-])/g, '$1 mal ').replace(/\)\s*[·×⋅∙]\s*/g, ') mal ').replace(/\s[·×⋅∙]\s/g, ' mal ')
      .replace(/(\d)\s*÷\s*/g, '$1 geteilt durch ').replace(/\s÷\s/g, ' geteilt durch ')
      .replace(/(\d)\s?:\s?(?=\d)/g, '$1 geteilt durch ')
      .replace(/\s[−–]\s/g, ' minus ').replace(/(^|[\s(])[−–]\s?(?=\d)/g, '$1minus ').replace(/(\d)[−–](?=\d)/g, '$1 minus ')
      .replace(/(^|[\s(])-(?=\d)/g, '$1minus ')
      .replace(/\s\+\s/g, ' plus ').replace(/(^|[\s(])\+(?=\d)/g, '$1plus ')
      .replace(/\s=\s|(\d)=(?=\d)/g, (m, d) => (d || '') + ' gleich ')
      .replace(/(\d)\s?%/g, '$1 Prozent')
      .replace(/\s+/g, ' ').trim();
  }

  /* ---------- welcher Knopf, Zustand ---------- */
  let gedrueckt = null, gedruecktT = 0, aktiv = null, uhr = null;
  function knopfAus(e) {
    const pfad = e.composedPath ? e.composedPath() : [e.target];
    for (const el of pfad) { if (el && el.nodeType === 1 && el.matches && el.matches(WAHL)) return el; }
    return null;
  }
  if (typeof document !== 'undefined') {
    const merk = e => { const k = knopfAus(e); if (k) { gedrueckt = k; gedruecktT = Date.now(); } };
    document.addEventListener('pointerdown', merk, true);
    document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') merk(e); }, true);
  }
  function markieren(k, an) {
    if (!k) return;
    try { k.classList.toggle('zv-an', an); k.setAttribute('aria-pressed', an ? 'true' : 'false'); k.setAttribute('aria-label', an ? 'Vorlesen stoppen' : 'Vorlesen'); } catch (e) { /* */ }
  }
  function fertig() { markieren(aktiv, false); aktiv = null; if (uhr) { clearInterval(uhr); uhr = null; } }
  function stopp() { if (KANN) try { speechSynthesis.cancel(); } catch (e) { /* */ } fertig(); }

  /* Liest den Text vor. Tippt das Kind während des Vorlesens noch einmal auf denselben Knopf, endet es. */
  function sprechen(t) {
    if (!KANN) return false;
    const knopf = gedrueckt && Date.now() - gedruecktT < 1500 ? gedrueckt : null; gedrueckt = null;
    let laeuft = false; try { laeuft = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { /* */ }
    if (laeuft && knopf && knopf === aktiv) { stopp(); return false; }
    const s = text(t); if (!s) return false;
    try {
      speechSynthesis.cancel(); fertig();
      const u = new SpeechSynthesisUtterance(s); u.lang = 'de-DE'; u.rate = 0.9;
      const v = stimme || stimmeWaehlen(); if (v) u.voice = v;
      u.onend = u.onerror = () => { if (aktiv === knopf) fertig(); };
      aktiv = knopf; markieren(knopf, true);
      speechSynthesis.speak(u);
      // Sicherheitsnetz: manche Tablets melden das Ende nicht
      uhr = setInterval(() => { let l = false; try { l = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { /* */ } if (!l) fertig(); }, 400);
      return true;
    } catch (e) { fertig(); return false; }
  }

  /* ---------- Knopf: Aussehen (gilt für .laut, .pw-laut, #sp in allen Spielen) ---------- */
  const ICON = '<svg class="zv-ic zv-ic-laut" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    + '<svg class="zv-ic zv-ic-stopp" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor"/></svg>';
  const CSS = '.zv-ic{width:22px;height:22px;display:block;flex:none;pointer-events:none}.zv-ic-stopp{display:none}'
    + '.zv-an .zv-ic-laut{display:none}.zv-an .zv-ic-stopp{display:block}'
    + '.laut.zv-an,.pw-laut.zv-an,#sp.zv-an,.zv-knopf.zv-an{background:#e6f1fb!important;border-color:#2563eb!important;color:#1e40af!important}'
    + '.zv-knopf{width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;display:inline-grid;place-items:center;flex:none;cursor:pointer;background:#fff;border:2px solid #cbd5e1;color:#1f2937}'
    + '@media (prefers-reduced-motion:no-preference){.zv-an .zv-ic-stopp{animation:zv-puls 1.2s ease-in-out infinite}}@keyframes zv-puls{50%{transform:scale(.82)}}';
  function stil(ziel) {
    const wo = ziel || document.head || document.documentElement; if (!wo || (wo.querySelector && wo.querySelector('style[data-zv]'))) return;
    const st = document.createElement('style'); st.setAttribute('data-zv', ''); st.textContent = CSS; wo.appendChild(st);
  }
  if (typeof document !== 'undefined') stil();

  window.ZVorlesen = { version: '1.0.0', kann: () => KANN, sprechen, stopp, text, icon: () => ICON, css: CSS, stil, stimme: () => stimme || stimmeWaehlen() };
})();
