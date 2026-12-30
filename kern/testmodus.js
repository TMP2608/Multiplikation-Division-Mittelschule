// Zahlorama – Testmodus für Testkinder (22.12.2026)
// Die Plattform-Administration schaltet in der Verwaltung („Testmodus“) einzelne Kinder-Codes als Testkind ein.
// Gespeichert unter test/<Code> = {an: true, reset: Zeitpunkt, t, by}. Schreiben darf nur die Plattform-Administration (Datenbankregel).
// Im Testmodus: alle Coins unbegrenzt, alle Monster-Gegenstände, alle Stufen/Welten offen, Runden werden nicht gemeldet.
// Benutzung in Spielen und Plattform (nach config.js laden):
//   ZTest.jetzt()            → true, wenn das angemeldete Kind (pf_kind oder ?code=) ein Testkind ist (sofort, aus dem Gerätespeicher)
//   ZTest.an(code)           → dasselbe für einen bestimmten Code
//   await ZTest.pruefen(code)→ fragt die Cloud; {an, geaendert}. Wurde das Testkind in der Verwaltung zurückgesetzt,
//                              löscht es vorher alles zu diesem Code auf dem Gerät (geaendert = true → Seite neu laden).
// Das Schild „Testmodus“ erscheint von selbst, sobald der Testmodus an ist.
(function () {
  'use strict';
  const URL0 = () => ((window.MUDI_CONFIG && window.MUDI_CONFIG.databaseURL) || '').replace(/\/$/, '');
  const KEY = c => 'zr_test:' + c;
  const gueltig = c => /^[A-HJ-NP-Z2-9]{8}$/.test(String(c || ''));
  function kindCode() {
    try { const v = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); if (v && v.code) return String(v.code).toUpperCase(); } catch (e) { /* weiter */ }
    try { const u = new URLSearchParams(location.search).get('code'); if (u) return String(u).toUpperCase().replace(/[^A-Z0-9]/g, ''); } catch (e) { /* weiter */ }
    return '';
  }
  function cache(c) { try { return JSON.parse(localStorage.getItem(KEY(c)) || 'null'); } catch (e) { return null; } }
  function an(c) { c = c || kindCode(); const x = gueltig(c) && cache(c); return !!(x && x.an); }
  const jetzt = () => an();

  /* Alles zu diesem Code auf dem Gerät löschen (nach „Zurücksetzen“ in der Verwaltung) */
  function wischen(c) {
    const weg = [];
    try {
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k !== KEY(c)) weg.push(k); }
      weg.forEach(k => {
        if (k.indexOf(c) >= 0) { localStorage.removeItem(k); return; }
        const roh = localStorage.getItem(k); if (!roh || roh.indexOf(c) < 0) return;
        try {   // gemeinsame Ablagen mehrerer Kinder (z. B. Spielstände nach Kind sortiert): nur den Eintrag dieses Kindes entfernen
          const v = JSON.parse(roh);
          if (v && typeof v === 'object' && !Array.isArray(v)) {
            let geaendert = false;
            Object.keys(v).forEach(x => { const e = v[x]; if (e && typeof e === 'object' && String(e.code || '').toUpperCase() === c) { delete v[x]; geaendert = true; } });
            if (String(v.code || '').toUpperCase() === c) { localStorage.removeItem(k); return; }
            if (geaendert) localStorage.setItem(k, JSON.stringify(v));
          }
        } catch (e) { /* kein JSON: stehen lassen */ }
      });
    } catch (e) { /* Speicher nicht verfügbar */ }
  }

  /* Lehrer-Spielkonto (30.12.2026): Die Lehrkraft spielt mit eigenem Code. Alles ist offen (jetzt() = true),
     Coins, Gegenstände und Runden zählen aber normal (an() bleibt false). Zurück führt ein Knopf oben. */
  function lehrkraft() { try { const v = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); return !!(v && v.lehrkraft); } catch (e) { return false; } }
  function zurueckKnopf() {
    // nur dort, wo gespielt wird – nicht im Lehrkräftebereich selbst, in der Verwaltung oder auf Einstellungsseiten
    const imBereich = /^#\/(lehrkraft|schule|registrieren|kind)(\/|$)/.test(location.hash) || /lehrkraft\.html|\/verwaltung\//.test(location.pathname) || !!(document.body && document.body.classList.contains('teacher'));
    const alt = document.getElementById('zr-lk-zurueck');
    if (imBereich) { if (alt) alt.remove(); return; }
    if (!lehrkraft() || !document.body || document.getElementById('zr-lk-zurueck')) return;
    const src2 = (document.querySelector('script[src*="testmodus.js"]') || {}).getAttribute ? document.querySelector('script[src*="testmodus.js"]').getAttribute('src') : '';
    const basis = /^\.\.\//.test(src2) ? '../' : '';
    const b = document.createElement('button'); b.type = 'button'; b.id = 'zr-lk-zurueck'; b.textContent = '‹ Zum Lehrkräftebereich';
    b.style.cssText = 'position:fixed;left:8px;bottom:max(8px,env(safe-area-inset-bottom));z-index:2147483600;min-height:44px;padding:0 18px;border:2px solid #fff;border-radius:999px;background:#1d2b5c;color:#fff;font:700 15px/1 system-ui,-apple-system,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.3);cursor:pointer;white-space:nowrap';
    b.addEventListener('click', () => {
      try { sessionStorage.removeItem('pf_kind'); } catch (e) { /* */ }
      location.href = basis + 'plattform.html#/lehrkraft/start';
    });
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zurueckKnopf); else setTimeout(zurueckKnopf, 0);
  window.addEventListener('hashchange', () => setTimeout(zurueckKnopf, 0));
  const beobachten = () => { if (lehrkraft() && window.MutationObserver) new MutationObserver(zurueckKnopf).observe(document.body, { attributes: true, attributeFilter: ['class'] }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', beobachten); else beobachten();

  async function pruefen(c) {
    c = c || kindCode();
    if (!gueltig(c) || !URL0()) return { an: an(c), geaendert: false };
    try {
      const r = await fetch(URL0() + '/test/' + c + '.json', { cache: 'no-store' });
      if (!r.ok) return { an: an(c), geaendert: false };
      const v = await r.json(), alt = cache(c) || {};
      const neu = { an: !!(v && v.an), reset: (v && +v.reset) || 0, t: Date.now() };
      let geaendert = !!alt.an !== neu.an;
      if (neu.reset && neu.reset > (+alt.reset || 0)) { wischen(c); geaendert = true; }
      if (neu.an || neu.reset) localStorage.setItem(KEY(c), JSON.stringify(neu)); else localStorage.removeItem(KEY(c));
      schild();
      return { an: neu.an, geaendert };
    } catch (e) { return { an: an(c), geaendert: false }; }
  }

  /* Schild unten links, damit immer klar ist: hier wird getestet */
  function schild() {
    const da = document.getElementById('zr-test-schild');
    if (!an()) { if (da) da.remove(); return; }
    if (da || !document.body) return;
    const s = document.createElement('div'); s.id = 'zr-test-schild'; s.setAttribute('role', 'status');
    s.textContent = '🧪 Testmodus';
    s.title = 'Testkind: alles offen, Coins unbegrenzt, Runden werden nicht gemeldet';
    s.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:2147482000;background:#7a3cf0;color:#fff;font:800 15px/1 system-ui,-apple-system,sans-serif;padding:8px 12px;border-radius:999px;box-shadow:0 3px 10px rgba(0,0,0,.25);pointer-events:none;opacity:.92';
    document.body.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schild); else setTimeout(schild, 0);

  window.ZTest = { an, jetzt: c => lehrkraft() || jetzt(c), pruefen, schild, kindCode, wischen, lehrkraft, zurueckKnopf, GELD: 999999 };

  /* In den Spielen (Seiten in Unterordnern) beim Öffnen einmal nachfragen. Hat sich etwas geändert
     (Testmodus an/aus oder zurückgesetzt), Seite neu laden, damit alles mit dem richtigen Stand startet.
     Die Plattform fragt selbst beim Anmelden (plattform/app.js), dort nicht doppelt. */
  const src = (document.currentScript && document.currentScript.getAttribute('src')) || '';
  if (/^\.\.\//.test(src)) {
    if (gueltig(kindCode())) pruefen().then(r => { if (r && r.geaendert) location.reload(); });
  }
})();
