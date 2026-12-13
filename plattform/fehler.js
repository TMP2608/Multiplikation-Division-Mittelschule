/* =========================================================================
   Zahlorama – verständliche Fehlermeldungen (gemeinsam für Plattform, Verwaltung
   und die Lehrkraft-Seiten der Spiele).
   Jeder Fehler wird in höchstens drei kurze Sätze übersetzt:
     1. was passiert ist   2. ob etwas gespeichert wurde   3. was zu tun ist.
   Die technische Meldung bleibt für den Support aufklappbar (ZFehler.toast).
   Eigene, schon verständliche Meldungen (z. B. „Bitte einen Namen eingeben.“)
   werden unverändert durchgereicht.
   ========================================================================= */
(function () {
  'use strict';
  const NICHTS = 'Nichts wurde geändert.';
  const ARTEN = {
    netz: ['Keine Verbindung zum Internet.', NICHTS, 'Prüfe das WLAN und versuche es noch einmal.'],
    rechte: ['Das ist mit deinem Konto hier nicht erlaubt – oder deine Anmeldung ist abgelaufen.', NICHTS, 'Melde dich ab und wieder an. Hilft das nicht, frag die Schul-Verwaltung.'],
    sitzung: ['Deine Anmeldung ist abgelaufen.', NICHTS, 'Melde dich bitte neu an.'],
    zuviel: ['Zu viele Versuche in kurzer Zeit.', NICHTS, 'Warte ein paar Minuten und versuche es dann noch einmal.'],
    server: ['Der Server antwortet gerade nicht.', NICHTS, 'Versuche es in ein paar Minuten noch einmal.'],
    abgelehnt: ['Der Server hat die Änderung nicht angenommen.', NICHTS, 'Lade die Seite neu und versuche es noch einmal. Hilft das nicht, melde dich beim Support.'],
    programm: ['Hier ist ein Fehler im Programm aufgetreten.', 'Vermutlich wurde nichts geändert.', 'Lade die Seite neu. Tritt der Fehler wieder auf, melde dich beim Support.']
  };
  // Kennungen der Anmeldung (Firebase) und der Verwaltung, die nicht verständlich sind
  const KENNUNG = {
    NO_SESSION: 'sitzung', SESSION_MAX: 'sitzung', TOKEN_EXPIRED: 'sitzung', INVALID_ID_TOKEN: 'sitzung', USER_NOT_FOUND: 'sitzung',
    CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'sitzung', INVALID_REFRESH_TOKEN: 'sitzung', PERMISSION_DENIED: 'rechte', TOO_MANY_ATTEMPTS_TRY_LATER: 'zuviel'
  };
  const technisch = e => !e ? '' : [e.name && e.name !== 'Error' ? e.name : '', e.status ? 'HTTP ' + e.status : '', String(e.message || e)].filter(Boolean).join(' · ').slice(0, 300);
  function art(e) {
    if (!e) return 'programm';
    const m = String(e.message || e), st = +e.status || (/^(?:http|HTTP_)\s?(\d{3})$/.exec(m) || [])[1] | 0;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'netz';
    if (e.name === 'TypeError' && /fetch|network|load failed|internet/i.test(m)) return 'netz';
    if (/^(?:Failed to fetch|NetworkError|Load failed)/i.test(m)) return 'netz';
    if (e.denied || st === 401 || st === 403) return 'rechte';
    const k = (/^[A-Z_]{6,}/.exec(m) || [])[0]; if (k && KENNUNG[k]) return KENNUNG[k];
    if (st === 429) return 'zuviel';
    if (st >= 500) return 'server';
    if (st >= 400) return 'abgelehnt';
    if (/^(TypeError|ReferenceError|SyntaxError|RangeError)$/.test(e.name || '')) return 'programm';
    if (/^[A-Z][A-Z_]{5,}$/.test(m) || /undefined|null|is not a function|Unexpected token/.test(m)) return 'programm';
    return '';   // eigene, verständliche Meldung
  }
  function teile(e) {
    const a = art(e);
    if (!a) return { saetze: [String((e && e.message) || e || 'Das hat nicht geklappt.')], technisch: '' };
    return { art: a, saetze: ARTEN[a].slice(), technisch: technisch(e) };
  }
  const text = e => teile(e).saetze.join(' ');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // Meldung als Toast: bleibt länger stehen, Details für den Support aufklappbar, mit Schließen-Knopf
  function toast(e) {
    const t = teile(e);
    try { console.warn('[Zahlorama] Fehler:', e); window.__zrLetzterFehler = { at: new Date().toISOString(), art: t.art || 'meldung', technisch: t.technisch }; } catch (x) { /* */ }
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const el = document.createElement('div'); el.className = 'toast ds-toast warn zr-fehler'; el.setAttribute('role', 'alert');
    el.innerHTML = '<div class="zr-f-t">⚠️ ' + t.saetze.map(esc).join(' ') + '</div>'
      + (t.technisch ? '<details class="zr-f-d"><summary>Technische Details</summary><code>' + esc(t.technisch) + '</code></details>' : '')
      + '<button type="button" class="zr-f-x" aria-label="Meldung schließen">×</button>';
    document.body.appendChild(el);
    let zu = null; const weg = () => { el.classList.add('out'); setTimeout(() => el.remove(), 400); };
    const starten = () => { clearTimeout(zu); zu = setTimeout(weg, t.saetze.length > 1 ? 9000 : 5000); };
    el.querySelector('.zr-f-x').addEventListener('click', weg);
    el.addEventListener('mouseenter', () => clearTimeout(zu)); el.addEventListener('mouseleave', starten);
    const d = el.querySelector('details'); if (d) d.addEventListener('toggle', () => { if (d.open) clearTimeout(zu); else starten(); });
    starten();
    if (!document.getElementById('zr-fehler-css')) {
      const s = document.createElement('style'); s.id = 'zr-fehler-css';
      s.textContent = '.zr-fehler{display:flex;flex-direction:column;gap:6px;max-width:min(520px,92vw);padding-right:34px!important;pointer-events:auto!important;text-align:left}'
        + '.zr-f-t{line-height:1.4}.zr-f-d summary{cursor:pointer;font-size:12px;opacity:.8}.zr-f-d code{display:block;margin-top:4px;font-size:11.5px;opacity:.85;word-break:break-all;white-space:pre-wrap}'
        + '.zr-f-x{position:absolute;top:6px;right:8px;border:0;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;opacity:.75}.zr-f-x:hover{opacity:1}';
      document.head.appendChild(s);
    }
  }
  window.ZFehler = { art, teile, text, toast };
})();
