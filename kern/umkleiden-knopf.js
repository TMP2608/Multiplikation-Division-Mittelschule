// Zahlorama – Knopf „Umkleiden“ für die obere Leiste der Spiele (Bauplan Monster-Profil, Schritt 2)
// Benutzung im Spiel (Ordner neben plattform.html, z. B. mudi-monster/):
//   ZUmkleiden.einsetzen(leiste)        → setzt den Knopf ans Ende der Leiste (Element) und gibt ihn zurück
//   ZUmkleiden.sichtbar(false)          → während einer Runde ausblenden, danach wieder true
//   ZUmkleiden.url()                    → Adresse des Umkleidezimmers mit Rückweg in dieses Spiel
// Nach der Rückkehr lädt das Spiel ohnehin neu und liest das Aussehen aus MonsterProfil.
(function () {
  'use strict';
  const PFAD = '../umkleide/index.html';
  function rueckweg() {   // Ordner und Seite des Spiels, z. B. „../mudi-monster/index.html“
    const teile = location.pathname.split('/').filter(Boolean), datei = teile.pop() || 'index.html', ordner = teile.pop() || '';
    return '../' + (ordner ? ordner + '/' : '') + datei;
  }
  const url = () => PFAD + '?zurueck=' + encodeURIComponent(rueckweg());
  let knopf = null, an = true;
  function stil() {
    if (document.getElementById('zr-umkleiden-css')) return;
    const st = document.createElement('style'); st.id = 'zr-umkleiden-css';
    st.textContent = '.zr-umkleiden{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:14px;border:2px solid rgba(0,0,0,.12);background:#fff;color:#2c2c2a;font:inherit;font-weight:800;font-size:15px;text-decoration:none;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.08)}'
      + '.zr-umkleiden:active{transform:translateY(1px)}.zr-umkleiden[hidden]{display:none}@media (max-width:560px){.zr-umkleiden .zr-wort{display:none}}';
    (document.head || document.documentElement).appendChild(st);
  }
  function einsetzen(leiste) {
    if (!leiste) return null; stil();
    if (!knopf) { knopf = document.createElement('a'); knopf.className = 'zr-umkleiden'; knopf.innerHTML = '<span aria-hidden="true">👕</span><span class="zr-wort">Umkleiden</span>'; knopf.setAttribute('aria-label', 'Umkleidezimmer'); }
    knopf.href = url(); knopf.hidden = !an; leiste.appendChild(knopf); return knopf;
  }
  function sichtbar(ja) { an = !!ja; if (knopf) knopf.hidden = !an; }
  window.ZUmkleiden = { einsetzen, sichtbar, url };
})();
