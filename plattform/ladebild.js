/* =========================================================================
   Zahlorama – Ladebild: das eigene Monster in seiner Kulisse, solange ein Spiel lädt
   Datei: plattform/ladebild.js · Version 1.0.0 (27.12.2026, Wunsch Tobias: Kulisse öfter zeigen, „nur solange das Spiel lädt“)

   Einbau: direkt nach kern/monster-profil.js (braucht kern/monster.js, kern/monster-szenen.js, kern/monster-profil.js):
     <script src="../plattform/ladebild.js"></script>
   - Nur mit angemeldetem Kind (sessionStorage „pf_kind“); Gäste sehen nichts.
   - Erscheint erst nach 0,25 s: Lädt das Spiel schneller, sieht man nichts (kein Flackern).
   - Verschwindet beim Ereignis „load“ (Seite mit Bildern fertig), spätestens nach 8 s.
   - Breitformat der Kulisse (ganze Kulisse sichtbar), Monster freut sich.
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZLadebild || document.readyState === 'complete') return;
  window.ZLadebild = { version: '1.0.0' };
  let code = '';
  try { const k = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); code = k && String(k.code || ''); } catch (e) { /* kein Speicher */ }
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code) || typeof monsterStage !== 'function' || !window.MonsterProfil) return;
  let bild = '';
  try { bild = monsterStage(window.MonsterProfil.zeichenDaten({ blink: true, deko: 0, expr: 'freude' })); } catch (e) { return; }

  const el = document.createElement('div');
  el.id = 'zr-ladebild'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<style>'
    + '#zr-ladebild{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;padding:20px;background:linear-gradient(155deg,#ffe9d2,#e6f1ff 52%,#efe3ff);opacity:0;animation:zrl-ein .3s ease .25s forwards;transition:opacity .35s ease}'
    + '#zr-ladebild .zrl-b{width:min(600px,88vw);aspect-ratio:1800/760;border-radius:24px;overflow:hidden;box-shadow:0 14px 40px rgba(20,30,70,.25)}'
    + '#zr-ladebild .zrl-b .mstage{width:100%;height:100%}'
    + '#zr-ladebild .zrl-t{display:flex;justify-content:center;align-items:center;gap:10px;margin-top:18px;font:800 19px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#334155}'
    + '#zr-ladebild .zrl-p{display:inline-flex;gap:6px}#zr-ladebild .zrl-p i{width:9px;height:9px;border-radius:50%;background:#7c3aed;animation:zrl-p 1s ease-in-out infinite}'
    + '#zr-ladebild .zrl-p i:nth-child(2){animation-delay:.15s}#zr-ladebild .zrl-p i:nth-child(3){animation-delay:.3s}'
    + '@keyframes zrl-ein{to{opacity:1}}@keyframes zrl-p{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-5px);opacity:1}}'
    + '@media (prefers-reduced-motion:reduce){#zr-ladebild .zrl-p i{animation:none}}'
    + '</style><div><div class="zrl-b">' + bild + '</div><div class="zrl-t">Dein Monster macht sich bereit<span class="zrl-p"><i></i><i></i><i></i></span></div></div>';
  (document.body || document.documentElement).appendChild(el);

  let fertig = false;
  function weg() {
    if (fertig) return; fertig = true;
    const o = getComputedStyle(el).opacity;
    el.style.animation = 'none'; el.style.opacity = o; void el.offsetWidth; el.style.opacity = '0';
    setTimeout(() => el.remove(), 400);
  }
  addEventListener('load', weg, { once: true });
  setTimeout(weg, 8000);   // sicherheitshalber
})();
