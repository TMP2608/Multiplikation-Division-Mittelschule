// Zahlorama – das eigene Monster links oben in jedem Spiel (Stand 22.12.2026)
// Ein Tipp auf das Monster führt ins Umkleidezimmer (Monster-Heim). Der frühere Knopf „👕 Umkleiden“ entfällt.
// Braucht vorher: kern/monster-teile.js, kern/monster.js, kern/monster-szenen.js, kern/monster-profil.js
// (für Gegenstände aus anderen Spielen auch kern/monster-plumi.js und kern/monster-pizza.js).
//
// Von selbst: In jeder Kopfleiste der normalen Spiele (header.zr-kopf, plattform/spiele.css) steht das Monster ganz links,
// sobald ein Kind angemeldet ist (sessionStorage „pf_kind“). Ohne Kind (Gast, Vorschau) erscheint nichts.
// Für eigene Kopfleisten:
//   ZUmkleiden.einsetzen(platz)   → setzt das Monster in das Element „platz“ (z. B. ein leeres <span> links in der Leiste)
//   ZUmkleiden.monsterHTML()      → HTML des Monster-Knopfs ('' ohne Kind)
//   ZUmkleiden.sichtbar(false)    → während einer Runde ausblenden, danach wieder true
//   ZUmkleiden.url()              → Adresse des Umkleidezimmers mit Rückweg in dieses Spiel
//   ZUmkleiden.titel()            → Name des ausgewählten Titels ('' ohne Kind); steht von selbst als Zeile unter dem Spielnamen
// Steht in derselben Kopfleiste ein sichtbarer Beenden-Knopf (laufende Runde), fragt ein Tipp auf das Monster vorher nach.
(function () {
  'use strict';
  const PFAD = '../umkleide/index.html';
  function rueckweg() {   // Ordner und Seite des Spiels, z. B. „../kontospiel/index.html“
    const teile = location.pathname.split('/').filter(Boolean), datei = teile.pop() || 'index.html', ordner = teile.pop() || '';
    return '../' + (ordner ? ordner + '/' : '') + datei;
  }
  const url = () => PFAD + '?zurueck=' + encodeURIComponent(rueckweg());
  const MP = () => window.MonsterProfil;
  function kind() { try { const v = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); return v && /^[A-HJ-NP-Z2-9]{8}$/.test(v.code || '') ? v : null; } catch (e) { return null; } }
  let an = true, gestartet = false;

  function stil() {
    if (document.getElementById('zr-mon-css')) return;
    const st = document.createElement('style'); st.id = 'zr-mon-css';
    st.textContent = '.zr-mon{position:relative;display:inline-flex;flex:none;width:52px;height:52px;border-radius:50%;text-decoration:none;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.85);background:#eee}'
      + '.zr-mon .mstage{width:100%;height:100%;border-radius:50%}.zr-mon:focus-visible{outline:3px solid #1f63c9;outline-offset:2px}.zr-mon:active{transform:translateY(1px)}'
      + '.zr-mon-lv{position:absolute;right:-5px;bottom:-5px;min-width:22px;height:22px;padding:0 4px;border-radius:11px;background:#ffd23f;color:#3a1d00;font:800 12px/18px system-ui,sans-serif;text-align:center;border:2px solid #fff;box-sizing:border-box}'
      + '.zr-mon[hidden],.zr-mon-platz[hidden]{display:none}.zr-kopf>.zr-mon{margin-right:2px}'
      + '.zr-kopf .zk-ehrentitel{display:inline-flex;align-items:center;gap:5px;color:#b8860b;font-weight:800}.zr-kopf.dunkel .zk-ehrentitel{color:#ffd23f}.zr-kopf .zk-ehrentitel::before{content:"";flex:none;width:12px;height:12px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M5 3h14v18l-7-4-7 4z%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M5 3h14v18l-7-4-7 4z%27/%3E%3C/svg%3E") center/contain no-repeat}'
      + '@media (max-width:400px){.zr-mon{width:42px;height:42px}.zr-mon-lv{min-width:19px;height:19px;font-size:11px;line-height:15px}}@media print{.zr-mon{display:none}}';
    (document.head || document.documentElement).appendChild(st);
  }
  function monsterHTML() {
    const M = MP(); if (!M || typeof monsterStage !== 'function' || !kind()) return '';
    let s; try { s = M.stand(); } catch (e) { return ''; }
    let bild = ''; try { bild = monsterStage(Object.assign({}, M.zeichenDaten({}), { blink: true, size: 74, deko: 0, mini: true })); } catch (e) { return ''; }
    return '<a class="zr-mon" href="' + url() + '" aria-label="Mein Monster – ins Umkleidezimmer" title="Mein Monster"' + (an ? '' : ' hidden') + '>' + bild
      + '<span class="zr-mon-lv" aria-hidden="true">' + (s && s.level ? s.level : 1) + '</span></a>';
  }
  // Ausgewählter Titel aus dem Umkleidezimmer (26.12.2026): steht in jeder Kopfleiste als kleine Zeile unter dem Spielnamen
  function titel() {
    const M = MP(); if (!M || !kind() || typeof COS === 'undefined') return '';
    try { const i = M.look().title, c = COS[i]; return c && c.s === 'title' && c.k !== 'none' ? c.n : ''; } catch (e) { return ''; }
  }
  function titelZeile(k) {
    const tb = k && k.querySelector(':scope > .zk-titelblock'); if (!tb) return;
    const t = titel(), alt = tb.querySelector('.zk-ehrentitel');
    if (tb.querySelector('.zk-unter:not(.zk-ehrentitel)')) { if (alt) alt.remove(); return; }   // Spiel zeigt schon eine eigene Zeile (MuDiverse/PluMiverse: dort steht der Titel bereits)
    if (!t) { if (alt) alt.remove(); return; }
    if (alt) { if (alt.textContent !== t) alt.textContent = t; alt.title = 'Dein Titel: ' + t; return; }
    const sp = document.createElement('span'); sp.className = 'zk-unter zk-ehrentitel'; sp.textContent = t; sp.title = 'Dein Titel: ' + t; tb.appendChild(sp);
  }
  // Alle Monster-Knöpfe auf der Seite neu zeichnen (nach dem Laden des Profils oder Umziehen)
  function auffrischen() {
    const h = monsterHTML(); if (!h) return;
    document.querySelectorAll('.zr-mon').forEach(a => { const t = document.createElement('div'); t.innerHTML = h; a.replaceWith(t.firstChild); });
    document.querySelectorAll('header.zr-kopf').forEach(titelZeile);
  }
  function einsetzen(platz) {
    if (!platz) return null; stil();
    const h = monsterHTML(); if (!h) { platz.innerHTML = ''; return null; }
    platz.innerHTML = h; return platz.firstChild;
  }
  function inKopf(k) {
    if (!k || k.querySelector(':scope > .zr-mon')) return;
    const h = monsterHTML(); if (!h) return;
    stil(); k.insertAdjacentHTML('afterbegin', h);
  }
  function alleKoepfe() { document.querySelectorAll('header.zr-kopf').forEach(k => { inKopf(k); titelZeile(k); }); }
  function sichtbar(ja) { an = !!ja; document.querySelectorAll('.zr-mon').forEach(a => { a.hidden = !an; }); }

  // Während einer Runde: vor dem Verlassen nachfragen
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.zr-mon'); if (!a) return;
    const k = a.closest('header'), ende = k && [...k.querySelectorAll('.abort,#abortBtn,#ex,[data-beenden]')].find(b => b.offsetParent !== null && !b.hidden);
    if (ende && !window.confirm('Willst du die Runde verlassen und zu deinem Monster gehen? Die Runde zählt dann nicht.')) e.preventDefault();
  }, true);

  // Profil laden, falls das Spiel es nicht selbst tut (z. B. Kontospiel, Zehnerübergang)
  function profilStarten() {
    const M = MP(), k = kind(); if (!M || !k || gestartet) return;
    gestartet = true;
    let s = null; try { s = M.stand(); } catch (e) { /* */ }
    if (!s || s.code !== k.code) { try { M.start(k.code).then(auffrischen, auffrischen); } catch (e) { /* offline */ } }
    else auffrischen();   // das Spiel hat das Profil schon geladen (26.12.2026)
  }
  function los() {
    if (!kind()) return; stil();
    // Sofort auf Änderungen hören: Lädt das Spiel das Profil selbst (Spielkern, MuDi, PluMi), wird das Monster danach neu gezeichnet (26.12.2026)
    try { const M = MP(); if (M && M.beiAenderung) M.beiAenderung(() => auffrischen()); } catch (e) { /* ältere Fassung */ }
    setTimeout(profilStarten, 1200);   // Spiele, die das Profil selbst laden, sind bis dahin meist schon dabei
    alleKoepfe();
    new MutationObserver(() => alleKoepfe()).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
  window.ZUmkleiden = { einsetzen, sichtbar, url, monsterHTML, auffrischen, titel };
})();
