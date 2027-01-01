/* =========================================================================
   Lernplattform – Oberfläche
   #/            Kinder: Anmeldung mit dem 8-stelligen Code
   #/kind        Kinder: Startseite (Heute, meine Spiele)
   #/lehrkraft   Zentraler Lehrkraftbereich im Designsystem des MuDiverse:
                 Übersicht · Kinder · Spiele · Klasse
   Auswertungen und Einstellungen der einzelnen Spiele öffnen sich in den Spielen
   (MuDiverse: <Monster-Datei>#lehrer). Das MuDiverse wird nicht verändert.
   ========================================================================= */
(function () {
  'use strict';
  const C = window.Kern, esc = C.esc, app = document.getElementById('app');
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const KIND_KEY = 'pf_kind', DAY = 86400000;

  /* ---------- Designsystem (wie im MuDiverse) ---------- */
  const ic = (n, cls) => { const p = (window.DS_ICONS || {})[n]; return p ? '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p.map(d => '<path d="' + d + '"/>').join('') + '</svg>' : ''; };
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#1d2b5c"/><path d="M4.6 17.4A11.6 3.6 0 0 1 27.4 14.6" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 16V7.4A8.6 8.6 0 0 1 24.6 16Z" fill="#3d8bff"/><path d="M16 16H24.6A8.6 8.6 0 0 1 16 24.6Z" fill="#ff9f1c"/><path d="M16 16V24.6A8.6 8.6 0 0 1 7.4 16Z" fill="#8b6cff"/><path d="M16 16H7.4A8.6 8.6 0 0 1 16 7.4Z" fill="#22c3a6"/><path d="M4.6 17.4A11.6 3.6 0 0 0 27.4 14.6" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="16" cy="16" r="3.9" fill="#fff"/><path d="M14.32 14.05 L17.68 14.05 L17.68 15.06 L15.69 16.94 L17.68 16.94 L17.68 17.95 L14.32 17.95 L14.32 16.94 L16.31 15.06 L14.32 15.06Z" fill="#1d2b5c"/><circle cx="26.5" cy="6.2" r="1.7" fill="#ff5c8a"/><circle cx="5.6" cy="26" r="1.2" fill="#fff"/></svg>';
  // dieselben Einstellungen wie im Monster (Farbschema und eingeklappte Seitenleiste gelten für beide)
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };
  let dsTheme = lsGet('mm_ds_theme', 'auto'), dsRail = !!lsGet('mm_ds_rail', false);
  const dsMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function dsApplyTheme() {
    const t = dsTheme === 'auto' ? (dsMQ && dsMQ.matches ? 'dark' : 'light') : dsTheme;
    document.documentElement.setAttribute('data-ds-theme', t);
    $$('[data-ds="theme"]').forEach(b => { const on = b.dataset.v === dsTheme; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  if (dsMQ && dsMQ.addEventListener) dsMQ.addEventListener('change', () => { if (dsTheme === 'auto') dsApplyTheme(); });
  function dsOn(on) { document.body.classList.toggle('ds', !!on); document.body.classList.toggle('teacher', !!on); if (on) dsApplyTheme(); else { document.body.classList.remove('ds-nav-open'); document.documentElement.removeAttribute('data-ds-theme'); } }
  const dsThemeSwitch = () => '<div class="ds-theme" role="group" aria-label="Farbschema">' + [['light', 'sun', 'Hell'], ['dark', 'moon', 'Dunkel'], ['auto', 'device-desktop', 'Auto']].map(([v, i, t]) => '<button class="' + (dsTheme === v ? 'on' : '') + '" data-ds="theme" data-v="' + v + '" title="' + t + '" aria-pressed="' + (dsTheme === v) + '">' + ic(i) + '<span>' + t + '</span></button>').join('') + '</div>';
  const sideBtn = (act, icon, label, id) => '<button class="ds-ni" data-p="' + act + '"' + (id ? ' id="' + id + '"' : '') + ' title="' + esc(label) + '">' + ic(icon) + '<span class="ds-nl">' + esc(label) + '</span></button>';
  // Fuß der Seitenleiste in allen Lehrkraft-Seiten der Plattform (24.12.2026): Lernplattform mit dem Lehrer-Spielkonto, Verwaltung (nur Admin), Abmelden
  const fussKnoepfe = () => sideBtn('kinderseite', 'play', 'Zur Lernplattform')
    + (C.istAdmin() ? '<a class="ds-ni" href="verwaltung/" title="Plattform-Verwaltung">' + ic('shield-lock') + '<span class="ds-nl">Plattform-Verwaltung</span></a>' : '')
    + sideBtn('kontoab', 'sign-out', 'Abmelden', 'kontoAbm');
  function dsShell(o) {
    const nav = o.nav.filter(g => g.items.length).map(g => '<div class="ds-ng">' + (g.group ? '<div class="ds-ngt">' + esc(g.group) + '</div>' : '') + g.items.map(([k, l, i, ext]) =>
      '<button class="ttab ds-ni' + (k === o.active ? ' on' : '') + '" ' + (ext ? 'data-oeffnen="' + ext + '"' : 'data-go="' + (k[0] === '#' ? k : '#/lehrkraft/' + k) + '"') + (k === o.active ? ' aria-current="page"' : '') + ' title="' + esc(l) + '">' + ic(i) + '<span class="ds-nl">' + esc(l) + '</span></button>').join('') + '</div>').join('');
    return '<div class="ds-app' + (dsRail ? ' rail' : '') + '">'
      + '<aside class="ds-side" aria-label="Navigation"><div class="ds-brand"><span class="ds-logo">' + LOGO + '</span><span class="ds-bt"><b>Zahlorama</b><small>Lehrkraft-Bereich</small></span><button class="ds-ibtn ds-close" data-ds="close" aria-label="Menü schließen">' + ic('x') + '</button></div>'
      + '<div class="ds-unis" aria-hidden="true"><i style="background:#0e9384"></i><i style="background:#6a4ce2"></i><i style="background:#2f7fd6"></i></div>'
      + (o.navHTML || (o.vorNav || '') + '<nav class="ttabs ds-nav">' + nav + '</nav>')
      + '<div class="ds-sfoot">' + (o.foot || '') + dsThemeSwitch() + '<button class="ds-ni ds-railbtn" data-ds="rail" title="Seitenleiste ein- oder ausklappen">' + ic(dsRail ? 'sidebar-expand' : 'sidebar-collapse') + '<span class="ds-nl">Einklappen</span></button></div></aside>'
      + '<div class="ds-scrim" data-ds="close"></div>'
      + '<div class="ds-main"><header class="ds-top thead"><button class="ds-ibtn ds-menu" data-ds="menu" aria-label="Menü öffnen">' + ic('three-bars') + '</button><div class="ds-title"><h1>' + o.title + '</h1>' + (o.ctx ? '<div class="ds-ctx">' + o.ctx + '</div>' : '') + '</div><div class="ds-actions">' + (o.actions || '') + '</div></header>'
      + '<main class="tbody ds-body">' + o.body + '</main></div></div>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ds]');
    if (!b) { if (e.target.closest && e.target.closest('.ds-nav [data-go]')) document.body.classList.remove('ds-nav-open'); return; }
    const a = b.dataset.ds;
    if (a === 'menu') document.body.classList.add('ds-nav-open');
    else if (a === 'close') document.body.classList.remove('ds-nav-open');
    else if (a === 'theme') { dsTheme = b.dataset.v; lsSet('mm_ds_theme', dsTheme); dsApplyTheme(); }
    else if (a === 'rail') { dsRail = !dsRail; lsSet('mm_ds_rail', dsRail); const el = $('.ds-app'); if (el) el.classList.toggle('rail', dsRail); b.innerHTML = ic(dsRail ? 'sidebar-expand' : 'sidebar-collapse') + '<span class="ds-nl">Einklappen</span>'; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('ds-nav-open'); });

  // Bausteine der Dashboards (wie im Monster)
    const panel = (title, sub, inner, cls) => '<section class="dbp' + (cls ? ' ' + cls : '') + '"><div class="dbp-h"><div><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>' + inner + '</section>';
  const tag = (cls, t) => '<span class="dbtag ' + cls + '">' + t + '</span>';
  const initials = n => esc(String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());

  /* ---------- Hinweise und Fenster ---------- */
  let toastT = null;
  function toast(t, kind) {
    if (document.body.classList.contains('ds')) {
      $$('.toast').forEach(x => x.remove());
      const e = document.createElement('div'); e.className = 'toast ds-toast ' + (kind || (/^✔/.test(t) ? 'ok' : /^⚠/.test(t) ? 'warn' : '')); e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e);
      setTimeout(() => e.classList.add('out'), 3600); setTimeout(() => e.remove(), 4000); return;
    }
    const el = document.getElementById('toast'); el.textContent = t; el.classList.add('an'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('an'), 3800);
  }
  function modal(html, on) {
    const bg = document.createElement('div'); bg.className = 'modal-back';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener('click', e => {
      if (e.target === bg) return close();
      const b = e.target.closest('[data-m]'); if (!b) return;
      if (b.dataset.m === 'close') return close();
      if (on && on[b.dataset.m]) on[b.dataset.m]({ el: bg, close });
    });
    const f = bg.querySelector('input,textarea'); if (f) setTimeout(() => f.focus(), 30);
    return { el: bg, close };
  }
  function confirmBox(titel, text, knopf, fn, gefahr) {
    modal('<h2>' + titel + '</h2><p>' + text + '</p><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn' + (gefahr ? ' red' : '') + '" data-m="ok">' + knopf + '</button></div>',
      { ok: m => { m.close(); fn(); } });
  }
  const fmtDT = ms => ms ? new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–';
  // Verständliche Fehlermeldungen (plattform/fehler.js): drei Sätze, technische Details aufklappbar
  const fehlerMeldung = e => window.ZFehler ? ZFehler.text(e) : String((e && e.message) || e);
  const fehlerToast = e => window.ZFehler ? ZFehler.toast(e) : toast('⚠️ ' + fehlerMeldung(e));
  const busy = (btn, on) => { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.innerHTML = ic('hourglass') + '<span>Bitte warten …</span>'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; };

  // Spielekatalog: lokale Beschreibung + Status aus der Cloud (platform/games)
  let PLAT = null;
  async function loadPlat() { if (!PLAT) PLAT = (await C.readPlatform()) || {}; return PLAT; }
  function spiele() {
    const G = (PLAT && PLAT.games) || {}, U = (PLAT && PLAT.universes) || {}, paused = !!(PLAT && PLAT.config && PLAT.config.system && PLAT.config.system.paused);
    return KATALOG.map(k => {
      const g = G[k.id] || {}, uni = g.universe && U[g.universe];
      const aktiv = k.bereit && !paused && g.active !== false && !(uni && uni.active === false);
      return Object.assign({}, k, { titel: g.title && k.id !== 'mudi-arena' ? g.title : k.titel, aktiv });
    });
  }
  const spiel = id => spiele().find(s => s.id === id);

  /* ---------- Navigation ---------- */
  // Vor dem Zeichnen merken, von wo aus Mein Konto bzw. Hilfe geöffnet wurde (für den Zurück-Knopf dort)
  const istKontoSeite = h => /^#\/lehrkraft\/(konto|hilfe)/.test(h);
  window.addEventListener('hashchange', e => { const alt = new URL(e.oldURL).hash; if (istKontoSeite(location.hash) && !istKontoSeite(alt)) L.woher = alt; });
  window.addEventListener('hashchange', zeichne);
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-go]'); if (g) { e.preventDefault(); location.hash = g.dataset.go; return; }
    const o = e.target.closest && e.target.closest('[data-oeffnen]');
    if (o) { const s = spiel(o.dataset.oeffnen); if (s && s.auswertung) location.href = s.auswertung; }   // selber Tab: das Monster übernimmt die Anmeldung
  });
  // Knöpfe im Fuß der Seitenleiste (einmal für alle Seiten)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-p]'); if (!b || !document.body.classList.contains('ds')) return;
    if (b.dataset.p === 'kinderseite') selbstSpielen('');
    else if (b.dataset.p === 'kontoab') confirmBox('Abmelden?', 'Du wirst im Lehrkräftebereich und in der Lernplattform abgemeldet.', 'Abmelden', () => {
      C.classLogout(); C.logout(); lkKindWeg(); L.daten = null; L.schulAbgl = null; SV.daten = null; KW.liste = null; KW.schulen = null; try { sessionStorage.removeItem('zr_sv'); } catch (x) { /* */ }
      if (location.hash !== '#/lehrkraft') location.hash = '#/lehrkraft'; else kontoLogin(); toast('Abgemeldet.'); });
  });
  async function zeichne() {
    const [bereich, a, b] = location.hash.replace(/^#\/?/, '').split('/');
    window.scrollTo(0, 0);
    if (bereich === 'lehrkraft' || bereich === 'schule') { const z = document.getElementById('zr-lk-zurueck'); if (z) z.remove(); }
    if (bereich === 'lehrkraft') return lehrkraft(a, b ? decodeURIComponent(b) : '');
    if (bereich === 'registrieren') return registrieren(a ? decodeURIComponent(a) : '');
    if (bereich === 'schule') return schulVerwaltung(a, b ? decodeURIComponent(b) : '');
    dsOn(false);
    if (bereich === 'kind') return kindStart();
    if (bereich === 'code') {   // vom QR-Code der Anmeldekarte: Code übernehmen und gleich anmelden
      const c = C.normCode(decodeURIComponent(a || ''));
      try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { /* */ }
      kindSetzen(null);   // Karte eines anderen Kindes gescannt → dieses Kind anmelden
      return kindLogin(C.validCode(c) ? c : '');
    }
    return kindLogin();
  }

  /* =======================================================================
     KINDER
     ======================================================================= */
  const kindSitzung = () => { try { return JSON.parse(sessionStorage.getItem(KIND_KEY) || 'null'); } catch (e) { return null; } };
  const kindSetzen = v => { try { if (v) sessionStorage.setItem(KIND_KEY, JSON.stringify(v)); else sessionStorage.removeItem(KIND_KEY); } catch (e) { /* */ } };

  /* Code-Eingabe: Großbuchstaben, Bindestrich nach dem 4. Zeichen automatisch (K7M2-QX4P).
     Nur die Anzeige wird formatiert – geprüft und angemeldet wird wie bisher mit Kern.normCode (8 Zeichen ohne Bindestrich).
     Beim Löschen wird kein Bindestrich erzwungen, damit Rücktaste und Einfügen normal funktionieren. */
  function codeFormat(roh, loeschen) {
    const c = C.normCode(roh).slice(0, 8);
    return c.length > 4 ? c.slice(0, 4) + '-' + c.slice(4) : c.length === 4 && !loeschen ? c + '-' : c;
  }
  function codeFeld(el) {
    el.addEventListener('input', e => {
      const v = el.value, pos = el.selectionStart == null ? v.length : el.selectionStart;
      const loeschen = /^delete/.test((e && e.inputType) || '');
      const vor = C.normCode(v.slice(0, pos)).length, neu = codeFormat(v, loeschen);
      if (neu === v) return;
      el.value = neu;
      let c = vor > 4 || (vor === 4 && neu.length > 4) || (vor === 4 && !loeschen && neu.endsWith('-')) ? vor + 1 : vor;
      if (pos >= v.length) c = neu.length;   // am Ende getippt: Cursor ans Ende
      try { el.setSelectionRange(c, c); } catch (err) { /* */ }
    });
  }
  function codeFehlerText(code) {
    if (/[IO01]/.test(code)) return 'In den Codes gibt es kein I, O, 0 und 1. Schau noch einmal genau hin.';
    return 'Der Code hat 8 Zeichen aus Buchstaben und Ziffern.';
  }

  function kindLogin(vorgabe) {
    if (kindSitzung() && !vorgabe) { location.hash = '#/kind'; return; }
    app.innerHTML = `
      <div class="start">
        <div class="karte">
          <img class="logo-bild" src="plattform/icons/icon.svg" alt="" width="104" height="104">
          <h1>Zahlorama</h1>
          <p class="leise">Gib deinen Code ein.</p>
          <form id="kl" novalidate>
            <input id="code" class="code-eingabe" maxlength="24" placeholder="K7M2-QX4P" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" inputmode="text" enterkeyhint="go" aria-label="Dein Code" aria-describedby="fehler">
            <div class="fehler" id="fehler" role="alert"></div>
            <button class="primaer" style="width:100%;min-height:56px;font-size:1.15rem">Los geht's</button>
          </form>
        </div>
        <div class="unten"><button class="leise" data-go="#/lehrkraft">Für Lehrkräfte: Anmelden</button><span class="leise" aria-hidden="true"> · </span><button class="leise" data-go="#/registrieren">Neues Konto erstellen</button></div>
      </div>`;
    const f = $('#code'); f.focus(); codeFeld(f);
    f.addEventListener('input', () => { $('#fehler').textContent = ''; });
    $('#kl').addEventListener('submit', async e => {
      e.preventDefault();
      const code = C.normCode(f.value), btn = e.target.querySelector('button');
      if (!code) { $('#fehler').textContent = 'Bitte gib zuerst deinen Code ein.'; return; }
      if (!C.validCode(code)) { $('#fehler').textContent = codeFehlerText(code); return; }
      btn.disabled = true;
      try {
        if (await C.readMoved(code)) { $('#fehler').textContent = 'Dieser Code wurde geändert. Frag deine Lehrkraft nach dem neuen Code.'; return; }
        const [cmd, name] = await Promise.all([C.readCmd(code), C.readSaveName(code)]);
        if (!cmd && !name) { $('#fehler').textContent = 'Diesen Code kenne ich nicht. Prüfe ihn noch einmal.'; return; }
        kindSetzen({ code }); location.hash = '#/kind';
      } catch (err) { $('#fehler').textContent = 'Keine Verbindung. Bitte Internet prüfen.'; }
      finally { btn.disabled = false; }
    });
    if (vorgabe) { f.value = codeFormat(vorgabe, true); $('#kl').requestSubmit ? $('#kl').requestSubmit() : $('#kl button').click(); }
  }

  /* Das Monster des Kindes begrüßt es auf der Startseite (Zeichnung aus kern/monster.js, mit Kulisse).
     Quelle: zuerst der Spielstand auf diesem Gerät (aktueller), sonst das Kurzprofil aus der Cloud (sync/<Code>/it).
     Hat das Kind das MuDiverse noch nie gespielt, erscheint nichts. */
  function kindMonsterDaten(code, sync) {
    // Ab Schritt 2 (Monster-Profil): das gemeinsame Monster aus monster/<Code>, sobald es benutzt wurde
    const MP = window.MonsterProfil, ps = MP ? MP.stand() : null;
    if (ps && ps.code === code && ps.benutzt) return { look: ps.look, level: ps.level, stage: ps.stufe, form: ps.form, merk: ps.merk, anim: ps.anim, rang: (sync && sync.it && sync.it.rk) || 0 };
    const alt = kindMonsterAlt(code, sync); if (alt) return alt;
    return ps && ps.code === code ? { look: ps.look, level: ps.level, stage: ps.stufe, form: ps.form, merk: ps.merk, anim: ps.anim, rang: 0 } : null;
  }
  function kindMonsterAlt(code, sync) {
    const xpLevel = xp => { let L = 1, r = +xp || 0; while (L < 50 && r >= 100 + 25 * (L - 1)) { r -= 100 + 25 * (L - 1); L++; } return L; };   // wie im MuDiverse (ab 1.32: Level 1–50)
    try {
      const lese = k => { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; };
      const p = lese('mm_player_v1'), alle = lese('mm_profiles_v1') || {};
      const lokal = [p].concat(Object.values(alle)).find(x => x && x.code === code && x.eq);
      if (lokal && lokal.lvV === 2) { const lv = xpLevel(lokal.xp); return { look: lokal.eq, level: lv, stage: Math.max(stageFor(lv), lokal.stF || 0), form: lokal.form || 'rund', merk: lokal.merk || {}, anim: lokal.anim || '', rang: (sync && sync.it && sync.it.rk) || 0 }; }
    } catch (e) { /* kein Gerätespeicher */ }
    const it = sync && sync.it;
    if (it && Array.isArray(it.eq) && typeof COS !== 'undefined') {
      const look = {}; it.eq.forEach(i => { if (COS[i]) look[COS[i].s] = i; });
      return { look, level: +it.lv || 1, stage: it.st != null ? +it.st : undefined, form: it.f || 'rund', merk: it.m || {}, anim: it.an || '', rang: +it.rk || 0 };
    }
    return null;
  }
  /* Kinder-Startseite als Bühne (27.12.2026, Wunsch Tobias „breites Kopfbild“): oben über die ganze Breite die Kulisse
     mit dem Monster groß darauf, Begrüßung und „Monster-Heim“ daneben. Ohne Monster-Daten nur die Begrüßung. */
  function kindMonsterHTML(code, sync, name) {
    const hallo = '<h1>' + (name ? 'Hallo ' + esc(name) + '!' : 'Hallo!') + '</h1>';
    // Monster-Heim immer erreichbar (auch ohne Monster-Daten oder ohne Monster-Baustein), 01.01.2027
    const heimKnopf = '<div class="km-knoepfe" style="margin:6px 0 20px"><a class="knopf primaer" href="umkleide/index.html">🏠 Monster-Heim</a></div>';
    if (typeof monsterStage !== 'function') return hallo + heimKnopf;
    const m = kindMonsterDaten(code, sync); if (!m) return hallo + heimKnopf;
    return '<section class="kind-buehne"><div class="kb-bild" aria-hidden="true">' + monsterStage({ look: m.look, level: m.level, stage: m.stage, form: m.form, merk: m.merk, blink: true, cls: m.anim ? 'manim-' + m.anim : '', size: 84, deko: 6 }) + '</div>'
      + '<div class="kb-text">' + hallo + '<div class="kb-sub">Dein Monster wartet auf dich!</div><div class="leise">Level ' + m.level + ' · ' + esc(STAGE_NAMES[m.stage != null ? m.stage : stageFor(m.level)]) + '</div>'
      + (m.rang ? '<div class="km-rang">' + ['🥉 Bronze', '🥈 Silber', '🥇 Gold', '💎 Diamant', '👑 Meister'][m.rang - 1] + ' im MuDiverse</div>' : '')
      + '<div class="km-knoepfe"><a class="knopf primaer" href="umkleide/index.html">🏠 Monster-Heim</a></div></div></section>';
  }
  /* Oben rechts in der Kinderansicht: Kinder melden sich ab (mit Rückfrage), die Lehrkraft geht zurück in ihren Bereich */
  const rausText = () => (kindSitzung() || {}).lehrkraft ? 'Zum Lehrkräftebereich' : 'Abmelden';
  function kindRaus() {
    if ((kindSitzung() || {}).lehrkraft) { const z = $('#zr-lk-zurueck'); if (z) z.remove(); location.hash = '#/lehrkraft/start'; return; }
    confirmBox('Abmelden?', 'Möchtest du dich wirklich abmelden? Zum Weiterspielen brauchst du wieder deinen Code.', 'Abmelden', () => { kindSetzen(null); location.hash = '#/'; });
  }

  async function kindStart() {
    const s = kindSitzung(); if (!s) { location.hash = '#/'; return; }
    app.innerHTML = '<main><p class="leer">⏳ Lade …</p></main>';
    if (window.ZTest) ZTest.zurueckKnopf();
    let cmd = null, name = '', sync = null;
    if (window.ZTest) { try { await ZTest.pruefen(s.code); } catch (e) { /* offline */ } }   // Testkind? (vorher, damit „Zurücksetzen“ das Gerät leert)
    try { await loadPlat(); [cmd, name, sync] = await Promise.all([C.readCmd(s.code), C.readSaveName(s.code), C.readSync(s.code).catch(() => null), window.MonsterProfil ? MonsterProfil.start(s.code, 'plattform').catch(() => null) : null]); } catch (e) { /* offline */ }
    name = (cmd && cmd.name) || name || '';
    if (name && s.name !== name) kindSetzen(Object.assign({}, s, { name }));   // Name für die Spiele (z. B. Zehnerübergang)
    const pf = (cmd && cmd.pf) || null;
    const testKind = !!(window.ZTest && (ZTest.an(s.code) || ZTest.lehrkraft()));   // Testkind oder Lehrer-Spielkonto: alles offen
    if (!testKind && await C.kindGesperrt(cmd)) {   // Lizenz der Schule abgelaufen und gesperrt (Paket 5)
      app.innerHTML = '<header class="kopf"><span class="titel">Lernplattform</span><div class="rechts"><button class="klein" id="weg">' + rausText() + '</button></div></header>'
        + '<main><div class="karte zr-gesperrt"><div style="font-size:3rem" aria-hidden="true">🔒</div><h1>' + (name ? 'Hallo ' + esc(name) + '!' : 'Hallo!') + '</h1><p>Die Spiele sind für deine Schule gerade nicht freigeschaltet.</p><p>Frag deine Lehrerin oder deinen Lehrer. Dein Spielstand bleibt gespeichert.</p></div></main>';
      $('#weg').addEventListener('click', kindRaus); return;
    }
    const freigegeben = testKind ? spiele().filter(x => x.aktiv).map(x => x.id) : pf && Array.isArray(pf.spiele) ? pf.spiele : spiele().filter(x => x.aktiv).map(x => x.id);
    const meine = freigegeben.map(spiel).filter(x => x && x.aktiv && x.start);
    const auftrag = pf && pf.auftrag && meine.find(x => x.id === pf.auftrag.spiel) ? pf.auftrag : null;
    // Pflicht-Aufträge (plattform/auftrag.js): Fortschritt aus act und den Runden auf dem Gerät
    const ZA = window.ZAuftrag, afRoh = pf ? (Array.isArray(pf.auftraege) ? pf.auftraege : []) : ZA ? ZA.pfLesen(s.code) || [] : [];
    if (ZA && pf) ZA.pfMerken(s.code, afRoh);
    const afl = afRoh.filter(a => meine.find(x => x.id === a.spiel));
    let afS = [];
    if (ZA && afl.length) { const act = await Promise.race([ZA.actLesen(s.code, afl), new Promise(r => setTimeout(() => r(null), 5000))]); afS = ZA.staende(afl, ZA.zusammen(s.code, act)); }
    const pflicht = afS.filter(x => !x.hinweis && !x.abgelaufen), afHinweise = afS.filter(x => x.hinweis), afGeschafft = pflicht.filter(x => x.fertig).length;
    const afSperrt = !testKind && pflicht.some(x => x.offen && x.a.sperre), afOffen = new Set(pflicht.filter(x => x.offen).map(x => x.a.spiel));
    const afKarte = x => { const sp = spiel(x.a.spiel), t = ZA.teilText(x.a.teil, sp), was = [x.hinweis ? '' : ZA.menge(x.soll, x.a.einheit), t].filter(Boolean).join(' · ');
      return '<div class="af-k' + (x.fertig ? ' ok' : '') + '"><span class="symbol" aria-hidden="true">' + (x.fertig ? '✓' : sp.symbol) + '</span><div class="af-m"><span class="gross">' + esc(sp.kurz) + '</span>'
        + (x.a.text ? '<span class="af-text">' + esc(x.a.text) + '</span>' : '') + (was ? '<span class="leise">' + esc(was) + '</span>' : '')
        + (x.hinweis || x.fertig ? '' : '<span class="af-bar" role="img" aria-label="' + Math.min(x.n, x.soll) + ' von ' + x.soll + '"><i style="width:' + Math.round(x.anteil * 100) + '%"></i></span>')
        + (x.hinweis ? '' : '<span class="af-rest">' + esc(ZA.restText(x)) + '</span>') + '</div>'
        + (x.fertig ? '' : '<a class="knopf primaer af-los" href="' + esc(sp.start) + '">Los</a>') + '</div>'; };
    const afHTML = !pflicht.length && !afHinweise.length ? '' : '<section class="af-box" aria-label="Deine Aufgaben">'
      + (pflicht.length ? '<div class="af-kopf"><span class="abschnitt" style="margin:0">Deine Aufgaben</span><b>' + afGeschafft + ' von ' + pflicht.length + ' geschafft</b></div>'
        + '<span class="af-bar gross" role="img" aria-label="' + afGeschafft + ' von ' + pflicht.length + ' geschafft"><i style="width:' + Math.round(afGeschafft / pflicht.length * 100) + '%"></i></span>' : '')
      + '<div class="af-liste">' + pflicht.slice().sort((x, y) => x.fertig - y.fertig).concat(afHinweise).map(afKarte).join('') + '</div>'
      + (pflicht.length && afGeschafft === pflicht.length ? '<p class="af-frei">Alles geschafft! Jetzt darfst du frei spielen.</p>' : '') + '</section>';
    const notiz = PLAT && PLAT.config && PLAT.config.system && PLAT.config.system.notice;
    app.innerHTML = `
      <header class="kopf"><span class="titel">Lernplattform</span>
        <div class="rechts"><span class="info"><span class="breit">Dein Code: </span><span class="code">${esc(C.fmtCode(s.code))}</span></span><button class="klein" id="weg">${rausText()}</button></div></header>
      <main>
        ${kindMonsterHTML(s.code, sync, name)}
        ${notiz ? '<div class="hinweis">' + esc(notiz) + '</div>' : ''}
        ${auftrag ? `<div class="heute-karte"><div class="text"><div style="color:#185fa5;font-size:.95rem;font-weight:600">Heute</div>
            <div class="gross">${esc(auftrag.text || spiel(auftrag.spiel).titel)}</div></div>
            <a class="knopf primaer" style="min-height:56px;padding:0 28px;font-size:1.1rem" href="${esc(spiel(auftrag.spiel).start)}">Starten</a></div>` : ''}
        ${afHTML}
        <div class="abschnitt">${afSperrt ? 'Danach darfst du frei spielen' : 'Meine Spiele'}</div>
        ${meine.length ? '<div class="raster kind-spiele">' + meine.map(x => afSperrt && !afOffen.has(x.id) ? `
          <div class="kachel zu" aria-disabled="true" title="Erst deine Aufgaben">
            <span class="symbol">${x.symbol}</span><span class="gross">🔒 ${esc(x.kurz)}</span><span class="leise">Erst deine Aufgaben</span></div>` : `
          <a class="kachel" href="${esc(x.start)}" style="text-decoration:none">
            <span class="symbol">${x.symbol}</span><span class="gross">${esc(x.kurz)}</span><span class="leise">${esc(x.zweck)}</span></a>`).join('') + '</div>'
          : '<p class="leer">Deine Lehrkraft hat noch keine Spiele freigeschaltet.</p>'}
        <p class="leise klein" style="margin-top:24px">Deine Spiele öffnen sich automatisch mit deinem Spielstand.</p>
      </main>`;
    $('#weg').addEventListener('click', kindRaus);
  }

  /* =======================================================================
     ZENTRALER LEHRKRAFTBEREICH
     ======================================================================= */
  const L = { tab: 'uebersicht', daten: null, laden: false, kontoForm: false, sync: null, syncLaeuft: false, kind: { code: '', reiter: '', d: null } };
  const TABS = { uebersicht: 'Übersicht', kinder: 'Kinder', spiele: 'Spiele', auftraege: 'Aufträge', klasse: 'Klasse', hilfe: 'Hilfe', konto: 'Mein Konto' };

  async function lehrkraft(tab, kindCode) {
    dsOn(true);
    if ((await kontoSicher()) !== 'ok') return;   // Konto ist Pflicht: Anmeldung, E-Mail-Bestätigung, Freischaltung durch die Schule
    if (tab === 'start') return lkLogin();
    if (tab === 'oeffnen' && kindCode) return klasseOeffnenUI(kindCode);
    if (!C.K) {
      app.innerHTML = '<div class="tgate"><div class="tcard narrow"><h2>' + ic('hourglass') + ' Klasse wird geöffnet …</h2><p>Die Klassendaten werden geladen.</p></div></div>';
      if (!(await C.tryAutoLogin())) return (tab === 'hilfe' || tab === 'konto') ? ohneKlasse(tab, kindCode) : lkLogin();
    }
    // Klassenwechsel aus dem Schulverzeichnis übernehmen – einmal je Öffnen; ein zweiter Aufruf (z. B. durch hashchange) wartet darauf
    if (L.schulAbgl !== C.K.id) {
      L.schulAbgl = C.K.id;
      L.schulAbglP = C.schulAbgleich().then(w => {
        if (w.weg.length) toast('ℹ️ ' + w.weg.map(k => k.name + ' ist jetzt in ' + k.klasse).join(', '));
        if (w.neu.length) setTimeout(() => toast('✔ Neu in der Klasse: ' + w.neu.map(k => k.name).join(', ')), w.weg.length ? 4200 : 0);
      }).catch(() => { /* nächstes Öffnen */ });
    }
    if (L.schulAbglP) await L.schulAbglP;
    if (!C.K) return lkLogin();
    await loadPlat().catch(() => null);
    L.tab = TABS[tab] ? tab : tab === 'kind' && kindCode ? 'kind' : 'uebersicht';
    if (L.tab === 'kind' && L.kind.code !== kindCode) L.kind = { code: kindCode, reiter: '', d: null };
    if (L.tab === 'hilfe') L.hilfeZiel = kindCode || '';
    lkZeigen();
    if (!L.sync || L.sync.klasse !== C.K.id || Date.now() - L.sync.at > 5 * 60000) abgleichen(true);
  }
  /* Abgleich mit der Cloud und den Spielen (Kern.abgleich). still = ohne Meldung, nur Anzeige. */
  /* MuDiverse im Hintergrund abgleichen: Das Monster wird unsichtbar in einem Rahmen geöffnet (#abgleich),
     übernimmt die neuen Plattform-Kinder in seine Klassenliste (mit Startspielstand) und meldet das Ergebnis.
     So sind neu angelegte Kinder sofort auch in der MuDiverse-Auswertung, ohne dass die Lehrkraft etwas tun muss. */
  let brueckeLetzte = 0;
  function monsterBruecke() {
    const m = spiele().find(x => x.id === 'mudi-arena');
    if (!m || !m.bereit || !window.MONSTER_DATEI) return Promise.resolve({ ok: false, msg: 'MuDiverse nicht eingebunden' });
    brueckeLetzte = Date.now();
    return new Promise(resolve => {
      const f = document.createElement('iframe'); let fertig = false;
      f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = 'Abgleich MuDiverse';
      f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0;pointer-events:none';
      const ende = r => { if (fertig) return; fertig = true; window.removeEventListener('message', an); clearTimeout(zeit); setTimeout(() => f.remove(), 50); resolve(r); };
      const an = e => { if (e.source === f.contentWindow && e.data && e.data.type === 'mm-abgleich') ende(e.data); };
      const zeit = setTimeout(() => ende({ ok: false, msg: 'MuDiverse hat nicht geantwortet (Zeitüberschreitung)' }), 30000);
      window.addEventListener('message', an);
      f.src = window.MONSTER_DATEI + '#abgleich/' + C.K.id;   // genau diese Klasse, auch wenn inzwischen eine andere geöffnet wird
      document.body.appendChild(f);
    });
  }
  let syncLauf = null, syncNochmal = null;
  async function abgleichen(still, opt) {
    if (!C.K) return L.sync;
    if (syncLauf) { syncNochmal = Object.assign({}, syncNochmal, opt); await syncLauf; if (syncNochmal) { const o = syncNochmal; syncNochmal = null; return abgleichen(still, o); } return L.sync; }
    syncLauf = abgleichLauf(still, opt || {}); try { return await syncLauf; } finally { syncLauf = null; }
  }
  async function abgleichLauf(still, opt) {
    L.syncLaeuft = true; if (L.tab === 'kinder') lkZeigen();
    try {
      let r = await C.abgleich({ pf: code => pfFuer(C.K.T, code), pfGewollt: !!opt.pfGewollt });
      // Kinder, die im MuDiverse noch fehlen: Monster im Hintergrund abgleichen, danach Klasse neu laden und nochmals prüfen
      if (r.wartet && (opt.bruecke || Date.now() - brueckeLetzte > 60000)) {
        const b = await monsterBruecke();
        if (b.ok) { await C.reloadClass(); r = await C.abgleich({ pf: code => pfFuer(C.K.T, code), pfGewollt: true }); }
        else { try { await C.updateClass(T => { C.protokollRein(T, [{ art: 'fehler', text: 'MuDiverse-Abgleich: ' + (b.msg || 'unbekannter Fehler') }]); }); } catch (e) { /* Anzeige reicht */ } r.bruecke = b.msg || 'fehlgeschlagen'; }
      }
      r.klasse = C.K.id; L.sync = r;
      if (!still || r.fehler) toast(r.fehler ? '⚠️ Abgleich: ' + r.fehler + (r.fehler === 1 ? ' Kind' : ' Kinder') + ' mit Fehler – Details unter „Kinder“' : '✔ Abgleich fertig' + (r.repariert ? ' · ' + r.repariert + ' repariert' : ''));
    } catch (e) { L.sync = { at: Date.now(), klasse: C.K && C.K.id, kinder: {}, fehler: -1, text: fehlerMeldung(e) }; if (!still) fehlerToast(e); }
    L.syncLaeuft = false;
    if (location.hash.indexOf('#/lehrkraft') === 0 && C.K) lkZeigen();
    return L.sync;
  }

  /* =======================================================================
     KONTO: Anmeldung, Registrierung (Assistent wie bei ANTON), Status
     ======================================================================= */
  const gate = inner => '<div class="tgate"><div class="tcard narrow pf-form">' + inner + '</div></div>';
  const gateKopf = sub => '<div class="tlogo big">' + LOGO + 'Lernplattform <span>' + esc(sub || 'Für Lehrkräfte') + '</span></div>';
  // stellt sicher, dass ein aktives Konto angemeldet ist; zeigt sonst Anmeldung bzw. Status. Ergebnis: Zustand.
  async function kontoSicher() {
    if (!C.accountsOn()) { app.innerHTML = gate(gateKopf() + '<h2>Noch nicht eingerichtet</h2><p>In <code>config.js</code> fehlt der Firebase-Web-API-Schlüssel.</p>'); return 'off'; }
    if (!C.ADM || !C.ADM.state) { app.innerHTML = gate('<h2>' + ic('hourglass') + ' Anmelden …</h2>'); await C.restore().catch(() => false); }
    if (!C.ADM) { lkKindWeg(); kontoLogin(); return 'login'; }
    if (C.ADM.state !== 'ok') { kontoStatus(); return C.ADM.state; }
    lkAnmelden().catch(() => { /* offline: beim nächsten Seitenwechsel erneut */ });
    return 'ok';
  }
  function kontoLogin() {
    dsOn(true);
    app.innerHTML = gate(gateKopf() + `<h2>Anmelden</h2>
      <form id="af" novalidate>
        <label for="ke">E-Mail-Adresse</label><input id="ke" class="tinput" type="email" autocomplete="username">
        <label for="kp">Passwort</label><input id="kp" class="tinput" type="password" autocomplete="current-password">
        <div id="mfaFeld" hidden><label for="km">Code aus der Authenticator-App</label><input id="km" class="tinput" inputmode="numeric" autocomplete="one-time-code" maxlength="8"></div>
        <div class="pf-err" id="kfehler" role="alert"></div>
        <div class="tbtnrow"><button class="tbtn primary big" style="width:100%">${ic('key')}<span>Anmelden</span></button></div>
      </form>
      <div class="pf-links"><button type="button" class="tbtn ghost" id="pwv">Passwort vergessen?</button><button type="button" class="tbtn ghost" data-go="#/registrieren">${ic('person-add')}<span>Neues Konto erstellen</span></button></div>
      <div class="tbtnrow pf-unten"><button class="tbtn ghost" data-go="#/">${ic('play')}<span>Zur Kinder-Startseite</span></button></div>
      <div class="pf-theme">${dsThemeSwitch()}</div>`);
    $('#ke').focus();
    let mfa = false;
    $('#pwv').addEventListener('click', async () => {
      const em = $('#ke').value.trim(), fe = $('#kfehler');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { fe.textContent = 'Gib oben deine E-Mail-Adresse ein, dann schicken wir dir einen Link.'; $('#ke').focus(); return; }
      try { await C.passwortLink(em); } catch (e) { if (/fetch|network/i.test(e.message)) { fe.textContent = 'Keine Verbindung. Bitte Internet prüfen.'; return; } }
      fe.textContent = ''; toast('✔ Falls es zu ' + em + ' ein Konto gibt, ist jetzt ein Link zum Zurücksetzen unterwegs.');
    });
    $('#af').addEventListener('submit', async e => {
      e.preventDefault(); const btn = e.target.querySelector('button'), fe = $('#kfehler'); fe.textContent = '';
      busy(btn, true);
      try {
        let r;
        if (mfa) r = await C.loginMfa($('#km').value.trim());
        else {
          const em = $('#ke').value.trim(), pw = $('#kp').value;
          if (!em || !pw) { fe.textContent = 'Bitte E-Mail-Adresse und Passwort eingeben.'; busy(btn, false); return; }
          r = await C.login(em, pw);
          if (r.mfa) { mfa = true; $('#mfaFeld').hidden = false; $('#km').focus(); busy(btn, false); return; }
        }
        zeichne();
      } catch (err) { fe.textContent = fehlerMeldung(err); busy(btn, false); }
    });
  }
  async function kontoStatus() {
    dsOn(true);
    const A = C.ADM, st = A.state, me = A.me || {};
    let schule = '';
    if (me.regSchool) { try { const ix = await C.schulVerzeichnis(); schule = (ix[me.regSchool] || {}).name || ''; } catch (e) { /* */ } }
    const raus = `<button class="tbtn ghost" data-k="ab">${ic('sign-out')}<span>Abmelden</span></button>`;
    const T = {
      unverified: [ic('mail') + ' Bitte bestätige zuerst deine E-Mail-Adresse', `<p>Wir haben dir an <b>${esc(A.email)}</b> einen Link geschickt. Öffne ihn und komm dann hierher zurück.</p><p class="small">Nichts angekommen? Schau auch im Spam-Ordner nach.</p>`,
        `<button class="tbtn primary" data-k="neu">${ic('check')}<span>Ich habe bestätigt</span></button><button class="tbtn" data-k="senden">${ic('mail')}<span>E-Mail erneut senden</span></button>` + raus],
      pending: [ic('hourglass') + ' Melde dich über deine Schul-Verwaltung an', `<p>Deine Anfrage liegt bei der Schul-Verwaltung${schule ? ' der <b>' + esc(schule) + '</b>' : ''}. Sobald sie bestätigt, dass du an der Schule unterrichtest, kannst du loslegen.</p><p class="small">Bis dahin siehst du noch keine Klassen und keine Kinder.</p>`,
        `<button class="tbtn primary" data-k="neu">${ic('sync')}<span>Neu prüfen</span></button>` + raus],
      rejected: [ic('x-circle') + ' Anfrage abgelehnt', `<p>Die Schul-Verwaltung${schule ? ' der <b>' + esc(schule) + '</b>' : ''} hat deine Anfrage abgelehnt. War das ein Versehen? Dann sprich sie bitte direkt an.</p>`, raus],
      disabled: [ic('lock') + ' Zugang beendet', '<p>Dein Zugang zur Lernplattform ist nicht mehr aktiv. Wende dich bei Fragen an die Schul-Verwaltung deiner Schule.</p>', raus],
      noprofile: [ic('person') + ' Profil fehlt noch', '<p>Zu diesem Konto gibt es noch kein Profil. Schließe die Registrierung ab und wähle deine Schule.</p>',
        `<button class="tbtn primary" data-go="#/registrieren">${ic('person-add')}<span>Registrierung abschließen</span></button>` + raus]
    }[st] || ['Anmeldung nicht möglich', '', raus];
    app.innerHTML = gate(gateKopf() + '<h2>' + T[0] + '</h2>' + T[1] + '<div class="tbtnrow">' + T[2] + '</div>');
    $$('[data-k]').forEach(b => b.addEventListener('click', async () => {
      const k = b.dataset.k;
      if (k === 'ab') { confirmBox('Abmelden?', 'Möchtest du dich wirklich abmelden?', 'Abmelden', () => { C.classLogout(); C.logout(); lkKindWeg(); location.hash = '#/lehrkraft'; zeichne(); }); return; }
      busy(b, true);
      try {
        if (k === 'senden') { await C.bestaetigungSenden(); toast('✔ E-Mail ist unterwegs.'); busy(b, false); return; }
        const neu = await C.neuPruefen();
        if (neu === st) { toast(st === 'unverified' ? 'Noch nicht bestätigt – öffne den Link in der E-Mail.' : 'Noch keine Bestätigung durch die Schule.'); busy(b, false); return; }
        zeichne();
      } catch (e) { fehlerToast(e); busy(b, false); }
    }));
  }

  /* ----- Registrierung: eine Frage pro Bildschirm ----- */
  const RW_KEY = 'pf_regw';
  const rwGet = () => { try { return JSON.parse(sessionStorage.getItem(RW_KEY) || 'null') || {}; } catch (e) { return {}; } };
  const rwSet = v => { try { if (v) sessionStorage.setItem(RW_KEY, JSON.stringify(v)); else sessionStorage.removeItem(RW_KEY); } catch (e) { /* */ } };
  const LAENDER = ['Deutschland', 'Österreich', 'Schweiz', 'anderes Land'];
  const ANREDEN = [['Frau', 'Frau'], ['Herr', 'Herr'], ['Dr.', 'Dr.'], ['Vorname', 'nur Vorname']];
  const grussBeispiel = (an, vor, nach) => an === 'Vorname' ? (vor || 'Maria') : an + ' ' + (nach || 'Muster');
  async function registrieren(vorgabe) {
    dsOn(true);
    let R = rwGet();
    if (vorgabe && R.sid !== vorgabe) { R = { schritt: 'rolle', sid: vorgabe, fix: true }; rwSet(R); }
    if (!C.ADM && C.accountsOn()) await C.restore().catch(() => false);   // nach Neuladen: angemeldetes Konto ohne Profil erkennen
    if (C.ADM && C.ADM.state && C.ADM.state !== 'noprofile') { rwSet(null); location.hash = '#/lehrkraft'; return; }
    const nurP = !!(C.ADM && C.ADM.state === 'noprofile');   // Konto gibt es schon – nur noch Name und Schule
    if (nurP && (!R.schritt || R.schritt === 'rolle')) R.schritt = 'vorname';
    let ix = {}; try { ix = await C.schulVerzeichnis(); } catch (e) { /* offline: Hinweis bei der Schulwahl */ }
    if (R.fix && !ix[R.sid]) { R.fix = false; R.sid = ''; }
    const SCHRITTE = (nurP ? [] : ['rolle']).concat(['vorname', 'nachname', 'anrede']).concat(R.fix ? [] : ['land', 'ort', 'schule']).concat(['konto']);
    if (!SCHRITTE.includes(R.schritt)) R.schritt = SCHRITTE[0];
    const i = SCHRITTE.indexOf(R.schritt), weiter = () => { R.schritt = SCHRITTE[i + 1]; rwSet(R); registrieren(); }, zurueck = () => { R.schritt = SCHRITTE[i - 1]; rwSet(R); registrieren(); };
    const landVon = s => s.land || 'Deutschland', schulZeile = s => [s.plz, s.ort].filter(Boolean).join(' ');
    let frage = '', inhalt = '', knopf = true;
    switch (R.schritt) {
      case 'rolle': frage = 'Neues Nutzerkonto erstellen'; knopf = false;
        inhalt = `<p class="small">Ich bin …</p><div class="rw-wahl"><button class="rw-opt" data-rw="kind">${ic('play')}<b>Schüler/in</b><span>Ich habe einen Code von meiner Lehrkraft</span></button><button class="rw-opt" data-rw="lk">${ic('mortar-board')}<b>Lehrkraft</b><span>Ich möchte Klassen anlegen</span></button></div>`; break;
      case 'vorname': frage = 'Wie ist dein Vorname?'; if (nurP) inhalt = '<p class="small">Dein Konto <b>' + esc(C.ADM.email) + '</b> gibt es schon. Es fehlen nur noch dein Name und deine Schule.</p>'; inhalt += `<input id="rwIn" class="tinput rw-gross" maxlength="40" autocomplete="given-name" value="${esc(R.vorname || '')}">`; break;
      case 'nachname': frage = 'Wie ist dein Nachname?'; inhalt = `<input id="rwIn" class="tinput rw-gross" maxlength="40" autocomplete="family-name" value="${esc(R.nachname || '')}">`; break;
      case 'anrede': frage = 'Wie möchtest du angesprochen werden?'; knopf = false;
        inhalt = '<div class="rw-wahl rw-klein">' + ANREDEN.map(([v, t]) => `<button class="rw-opt${R.anrede === v ? ' on' : ''}" data-rw="an" data-v="${esc(v)}"><b>${esc(t)}</b><span>z. B. „Hallo ${esc(grussBeispiel(v, R.vorname, R.nachname))}“</span></button>`).join('') + '</div>'; break;
      case 'land': frage = 'In welchem Land liegt deine Schule?'; knopf = false;
        inhalt = '<div class="rw-wahl rw-klein">' + LAENDER.map(l => `<button class="rw-opt${R.land === l ? ' on' : ''}" data-rw="land" data-v="${esc(l)}"><b>${esc(l)}</b></button>`).join('') + '</div>'; break;
      case 'ort': {
        frage = 'In welchem Ort liegt deine Schule?';
        inhalt = `<input id="rwIn" class="tinput rw-gross" maxlength="60" autocomplete="off" value="${esc(R.ort || '')}" placeholder="z. B. Musterstadt"><div class="rw-vorschlag" id="rwVor"></div>`; break; }
      case 'schule': {
        frage = 'Wie heißt deine Schule?';
        inhalt = `<input id="rwIn" class="tinput rw-gross" maxlength="80" autocomplete="off" placeholder="Name der Schule (ab 3 Buchstaben)"><div class="rw-liste" id="rwListe"></div>`; knopf = false; break; }
      case 'konto': {
        const s = ix[R.sid] || {}, nurProfil = !!(C.ADM && C.ADM.state === 'noprofile');
        frage = nurProfil ? 'Fast geschafft' : 'Dein Zugang';
        inhalt = `<div class="rw-sum">${ic('person')}<span><b>${esc(R.vorname + ' ' + R.nachname)}</b> · ${esc(grussBeispiel(R.anrede, R.vorname, R.nachname))}</span></div><div class="rw-sum">${ic('organization')}<span><b>${esc(s.name || '–')}</b>${schulZeile(s) ? ' · ' + esc(schulZeile(s)) : ''}</span></div>`
          + (nurProfil ? '<p class="small">Angemeldet als <b>' + esc(C.ADM.email) + '</b>.</p>' :
            `<label for="rwMail">E-Mail-Adresse</label><input id="rwMail" class="tinput" type="email" autocomplete="username" value="${esc(R.email || '')}"><p class="small rw-tipp">${ic('light-bulb')} Am besten deine dienstliche Schul-Adresse.</p>
             <label for="rwPw">Passwort (mindestens 12 Zeichen)</label><div class="rw-pw"><input id="rwPw" class="tinput" type="password" autocomplete="new-password"><button type="button" class="tbtn ghost" id="rwZeig" aria-label="Passwort anzeigen">${ic('eye')}</button></div>`)
          + `<label class="rw-ok"><input type="checkbox" id="rwOk"> Ich bin einverstanden, dass mein Name und meine E-Mail-Adresse an die Schul-Verwaltung meiner Schule gehen, damit sie meinen Zugang bestätigt.</label>`;
        break; }
    }
    const fort = Math.round(i / (SCHRITTE.length - 1) * 100);
    app.innerHTML = gate(gateKopf(nurP ? 'Profil vervollständigen' : 'Registrierung') + `<div class="rw-prog" role="progressbar" aria-valuenow="${fort}" aria-valuemin="0" aria-valuemax="100"><i style="width:${fort}%"></i></div>`
      + (i > 0 ? `<button class="tbtn ghost rw-zur" id="rwZur">${ic('chevron-right', 'flip')}<span>Zurück</span></button>` : '')
      + `<h2 class="rw-frage">${esc(frage)}</h2><div id="rwInhalt">${inhalt}</div><div class="pf-err" id="rwFehler" role="alert"></div>`
      + (knopf ? `<div class="tbtnrow"><button class="tbtn primary big" id="rwWeiter" style="width:100%">${R.schritt === 'konto' ? ic('check') + '<span>' + (C.ADM && C.ADM.state === 'noprofile' ? 'Profil anlegen' : 'Konto erstellen') + '</span>' : '<span>Weiter</span>' + ic('chevron-right')}</button></div>` : '')
      + `<div class="pf-links"><button class="tbtn ghost" data-go="#/lehrkraft">Ich habe schon ein Konto</button><button class="tbtn ghost" data-go="#/">${ic('play')}<span>Zur Kinder-Startseite</span></button></div>`);
    const fehler = t => { $('#rwFehler').textContent = t; }, inp = $('#rwIn');
    if (inp) { inp.focus(); inp.addEventListener('keydown', e => { if (e.key === 'Enter' && $('#rwWeiter')) { e.preventDefault(); $('#rwWeiter').click(); } }); }
    if ($('#rwZur')) $('#rwZur').addEventListener('click', zurueck);
    $$('[data-rw]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.rw;
      if (a === 'kind') { rwSet(null); location.hash = '#/'; return; }
      if (a === 'lk') { R.rolle = 'lk'; return weiter(); }
      if (a === 'an') { R.anrede = b.dataset.v; return weiter(); }
      if (a === 'land') { if (R.land !== b.dataset.v) { R.ort = ''; R.sid = ''; } R.land = b.dataset.v; return weiter(); }
      if (a === 'ort') { R.ort = b.dataset.v; R.sid = ''; return weiter(); }
      if (a === 'schule') { R.sid = b.dataset.v; return weiter(); }
    }));
    // Ort: Vorschläge aus den Orten der Schulen mit Lizenz
    if (R.schritt === 'ort') {
      const orte = Array.from(new Set(Object.values(ix).filter(s => landVon(s) === (R.land || 'Deutschland')).map(s => s.ort).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'de'));
      const zeig = () => { const q = inp.value.trim().toLowerCase(), h = q ? orte.filter(o => o.toLowerCase().startsWith(q)).slice(0, 6) : [];
        $('#rwVor').innerHTML = h.map(o => `<button class="rw-chip" data-rwo="${esc(o)}">${ic('location')}${esc(o)}</button>`).join(''); };
      inp.addEventListener('input', zeig); zeig();
      $('#rwVor').addEventListener('click', e => { const b = e.target.closest('[data-rwo]'); if (b) { R.ort = b.dataset.rwo; R.sid = ''; weiter(); } });
    }
    // Schule: Schulen im gewählten Ort sofort zeigen, sonst Suche ab 3 Buchstaben (im ganzen Land)
    if (R.schritt === 'schule') {
      const imLand = Object.entries(ix).filter(([sid, s]) => landVon(s) === (R.land || 'Deutschland'));
      const imOrt = imLand.filter(([sid, s]) => String(s.ort || '').trim().toLowerCase() === String(R.ort || '').trim().toLowerCase());
      const zeile = ([sid, s]) => `<button class="rw-opt rw-schule${R.sid === sid ? ' on' : ''}" data-rws="${esc(sid)}">${ic('organization')}<b>${esc(s.name)}</b><span>${esc(schulZeile(s))}</span></button>`;
      const keine = '<div class="rw-hinweis">' + ic('info') + '<div><b>Keine Schule mit Schullizenz gefunden.</b><br>Deine Schule nutzt die Lernplattform noch nicht? Sprich deine Schulleitung an – sie kann eine Schullizenz anfragen.</div></div>';
      const zeig = () => {
        const q = inp.value.trim().toLowerCase();
        let h;
        if (q.length >= 3) h = (imOrt.length ? imOrt : imLand).concat(imOrt.length ? imLand.filter(x => !imOrt.includes(x)) : []).filter(([sid, s]) => String(s.name).toLowerCase().includes(q)).slice(0, 8);
        else h = imOrt.slice(0, 12);
        $('#rwListe').innerHTML = (q.length < 3 && imOrt.length ? '<p class="small">Schulen in ' + esc(R.ort) + ':</p>' : '') + (h.length ? '<div class="rw-wahl">' + h.map(zeile).join('') + '</div>' : (q.length >= 3 || !imOrt.length ? keine : ''));
      };
      inp.addEventListener('input', zeig); zeig();
      $('#rwListe').addEventListener('click', e => { const b = e.target.closest('[data-rws]'); if (b) { R.sid = b.dataset.rws; weiter(); } });
    }
    if ($('#rwZeig')) $('#rwZeig').addEventListener('click', () => { const p = $('#rwPw'); p.type = p.type === 'password' ? 'text' : 'password'; });
    const w = $('#rwWeiter');
    if (w) w.addEventListener('click', async () => {
      fehler('');
      if (R.schritt === 'vorname' || R.schritt === 'nachname') { const v = inp.value.replace(/\s+/g, ' ').trim(); if (v.length < 2) { fehler('Bitte gib deinen ' + (R.schritt === 'vorname' ? 'Vornamen' : 'Nachnamen') + ' ein.'); return; } R[R.schritt] = v; return weiter(); }
      if (R.schritt === 'ort') { const v = inp.value.trim(); if (v.length < 2) { fehler('Bitte gib den Ort deiner Schule ein.'); return; } if (v !== R.ort) R.sid = ''; R.ort = v; return weiter(); }
      if (R.schritt === 'konto') {
        if (!R.sid || !ix[R.sid]) { fehler('Bitte wähle zuerst deine Schule.'); return; }
        if (!$('#rwOk').checked) { fehler('Bitte bestätige, dass deine Angaben an deine Schule gehen dürfen.'); return; }
        const nurProfil = !!(C.ADM && C.ADM.state === 'noprofile');
        const d = { vorname: R.vorname, nachname: R.nachname, anrede: R.anrede || '', sid: R.sid };
        if (!nurProfil) {
          d.email = $('#rwMail').value.trim().toLowerCase(); d.passwort = $('#rwPw').value; R.email = d.email; rwSet(R);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { fehler('Bitte gib eine gültige E-Mail-Adresse ein.'); return; }
          if (d.passwort.length < 12) { fehler('Das Passwort braucht mindestens 12 Zeichen.'); return; }
        }
        busy(w, true);
        try { await (nurProfil ? C.profilAbschliessen(d) : C.registrieren(d)); rwSet(null); location.hash = '#/lehrkraft'; zeichne(); }
        catch (e) { fehler(fehlerMeldung(e)); busy(w, false); }
      }
    });
  }

  /* =======================================================================
     SCHUL-VERWALTUNG: Anfragen bestätigen, Lehrkräfte, Kolleginnen und Kollegen einladen
     ======================================================================= */
  const SV = { sid: '', daten: null, ix: {} };
  const SV_TABS = { uebersicht: 'Übersicht', lehrkraefte: 'Lehrkräfte', schuljahr: 'Klassen', einladen: 'Einladen' };
  async function svLaden() {
    SV.ix = await C.schulVerzeichnis().catch(() => ({}));
    if (!SV.ix[SV.sid]) { const x = await C.cTry('schools/' + SV.sid).catch(() => null); if (x) SV.ix = Object.assign({}, SV.ix, { [SV.sid]: x }); }   // Testschulen stehen nicht im öffentlichen Verzeichnis
    const alle = await C.kollegium(SV.sid);
    // Anfragen, die 30 Tage niemand bestätigt hat, gelten als abgelehnt (Datenschutz)
    for (const [uid, x] of Object.entries(alle)) {
      if (x && x.status === 'pending' && x.at && Date.now() - x.at > 30 * DAY) { try { await C.lkSetzen(uid, SV.sid, 'ablehnen'); x.status = 'rejected'; } catch (e) { /* */ } }
    }
    SV.daten = alle; SV.at = Date.now();
    try { SV.sj = await C.svSchuljahr(SV.sid); if (SV.sj.geloescht.length) setTimeout(() => toast('Nach einem Jahr ohne Klasse gelöscht: ' + SV.sj.geloescht.map(k => k.name).join(', ')), 600); } catch (e) { SV.sj = null; }
    return alle;
  }
  const svOffen = () => Object.values(SV.daten || {}).filter(x => x && x.status === 'pending').length;
  // Keine Schule mit Schul-Verwaltung: erklären statt still umleiten
  function svKeine() {
    flachSeite({ zurueck: ['#/lehrkraft/start', 'Startseite'], body: '<div class="dash">' + panel(ic('organization') + ' Du bist an keiner Schule Schul-Verwaltung', '', '<p>Die Schul-Verwaltung bestätigt neue Lehrkräfte und lädt das Kollegium ein.</p>') + '</div>' });
  }
  async function schulVerwaltung(tab, sidWahl) {
    dsOn(true);
    if ((await kontoSicher()) !== 'ok') return;
    const schulen = C.svSchulen();
    if (!schulen.length) return svKeine();
    if (sidWahl && schulen.includes(sidWahl) && sidWahl !== SV.sid) { SV.sid = sidWahl; SV.daten = null; }
    if (!schulen.includes(SV.sid)) SV.sid = (C.ADM.me.regSchool && schulen.includes(C.ADM.me.regSchool)) ? C.ADM.me.regSchool : schulen[0];
    if (tab === 'anfragen') tab = 'uebersicht';
    tab = SV_TABS[tab] ? tab : 'uebersicht';
    if (!SV.daten || SV.datenSid !== SV.sid || Date.now() - SV.at > 60000) {
      app.innerHTML = gate('<h2>' + ic('hourglass') + ' Lade …</h2>');
      try { await svLaden(); SV.datenSid = SV.sid; } catch (e) { app.innerHTML = gate(gateKopf() + '<h2>Laden nicht möglich</h2><p>' + esc(e.denied ? 'Keine Berechtigung – sind die neuen Datenbankregeln veröffentlicht?' : 'Keine Verbindung.') + '</p><div class="tbtnrow"><button class="tbtn" data-go="#/lehrkraft/start">Zurück</button></div>'); return; }
    }
    const schule = SV.ix[SV.sid] || {}, alle = Object.entries(SV.daten || {}).map(([uid, x]) => Object.assign({ uid }, x));
    const offen = alle.filter(x => x.status === 'pending').sort((a, b) => (a.at || 0) - (b.at || 0));
    const J0 = SV.sj || { klassen: {}, kinder: [], bald: [] };
    const zeit = ms => ms ? new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–';
    const anfragenT = offen.length ? '<div class="tablewrap"><table class="ttable"><thead><tr><th>Person</th><th>E-Mail</th><th>angefragt</th><th></th></tr></thead><tbody>' + offen.map(x => `<tr><td><b>${esc(x.name)}</b>${x.anrede && x.anrede !== 'Vorname' ? '<br><span class="small">' + esc(x.anrede) + '</span>' : ''}</td><td>${esc(x.email)}</td><td>${zeit(x.at)}</td>
          <td style="text-align:right;white-space:nowrap"><button class="tbtn primary" data-sv="freischalten" data-uid="${esc(x.uid)}">${ic('check')}<span>Bestätigen</span></button> <button class="tbtn" data-sv="ablehnen" data-uid="${esc(x.uid)}">${ic('x')}<span>Ablehnen</span></button></td></tr>`).join('') + '</tbody></table></div>'
      : '<p class="dbmuted">' + ic('check') + ' Keine offenen Anfragen.</p>';
    let body = '';
    const sidU = encodeURIComponent(SV.sid);
    const Lz = C.lizenzStand(schule), lizT = !Lz || Lz.art === 'ok' ? (schule.lizBis ? 'Lizenz gültig bis ' + zeit(schule.lizBis) : 'Lizenz gültig') : Lz.art === 'bald' ? 'Lizenz läuft am ' + zeit(Lz.bis) + ' ab' : Lz.art === 'kulanz' ? 'Lizenz abgelaufen, läuft noch bis ' + zeit(Lz.ab) : 'Lizenz abgelaufen';
    const kopfSv = titel => '<div class="lk-kopf"><div><h2>' + titel + ' ' + hilfeLink('schule', 'Schule verwalten') + '</h2><p class="dbsub">' + esc(schule.name || SV.sid) + ' · ' + esc(lizT) + '</p></div>'
      + (schulen.length > 1 ? '<label class="lk-zeit">Schule <select class="tinput" id="svSchule">' + schulen.map(x => '<option value="' + esc(x) + '"' + (x === SV.sid ? ' selected' : '') + '>' + esc((SV.ix[x] || {}).name || x) + '</option>').join('') + '</select></label>' : '') + '</div>';
    if (tab === 'uebersicht') {
      const kl = Object.values(J0.klassen || {}).filter(k => !k.aufgeloest), ohne = kl.filter(k => !k.leitung).length, aktiv = alle.filter(x => x.status === 'active').length;
      const kinderZ = J0.zahl != null ? J0.zahl : null;
      const karte = (href, icon, titel, gross, klein, hinweis) => '<button type="button" class="lk-kachel" data-go="' + href + '">' + ic(icon) + '<b>' + titel + '</b><span class="lk-gross">' + gross + '</span><span>' + klein + '</span>' + (hinweis ? '<em>' + hinweis + '</em>' : '') + '</button>';
      body = '<div class="lk-kacheln">'
        + karte('#/schule/lehrkraefte/' + sidU, 'people', 'Lehrkräfte', aktiv, 'aktiv an der Schule', offen.length ? mz(offen.length, 'Anfrage wartet', 'Anfragen warten') : '')
        + karte('#/schule/schuljahr/' + sidU, 'mortar-board', 'Klassen', kl.length, kinderZ != null ? mz(kinderZ, 'Kind', 'Kinder') : '', ohne ? ohne + ' ohne Klassenleitung' : '')
        + karte('#/schule/einladen/' + sidU, 'person-add', 'Einladen', '', 'Kolleginnen und Kollegen einladen', '')
        + '</div>';
    } else if (tab === 'lehrkraefte') {
      const rang = x => x.status === 'active' ? 0 : x.status === 'disabled' ? 1 : 2;
      const liste = alle.filter(x => x.status !== 'pending').sort((a, b) => rang(a) - rang(b) || String(a.name).localeCompare(String(b.name), 'de'));
      const stTag = x => x.status === 'active' ? tag('ok', 'aktiv') : x.status === 'rejected' ? tag('off', 'abgelehnt') : tag('off', 'Zugang beendet');
      body = (offen.length ? panel('Anfragen', 'Bestätige nur Personen, die wirklich an eurer Schule unterrichten. Unbestätigte Anfragen verfallen nach 30 Tagen.', anfragenT) : '') + panel('Lehrkräfte der Schule', liste.filter(x => x.status === 'active').length + ' aktiv · Die Rolle gilt nur für ' + esc(schule.name || 'diese Schule') + '. An anderen Schulen ändert sich nichts.',
        liste.length ? '<div class="tablewrap"><table class="ttable sv-lk"><thead><tr><th>Person</th><th>Rolle an dieser Schule</th><th>Status</th><th></th></tr></thead><tbody>' + liste.map(x => {
          const ich = x.uid === C.ADM.uid, sa = x.role === 'schoolAdmin', aktivX = x.status === 'active';
          if (x.betrieb && !ich) return `<tr><td><b>${esc(x.name)}</b><br><span class="small">${esc(x.email)}</span></td><td>${sa ? tag('', 'Schul-Verwaltung') + ' ' : ''}<span class="small">Betreiber von Zahlorama</span></td><td>${stTag(x)}</td><td style="text-align:right"><span class="small">Ändert nur der Betreiber selbst.</span></td></tr>`;
          const rolle = ich || !aktivX ? (sa ? tag('', 'Schul-Verwaltung') : 'Lehrkraft') + (ich ? ' <span class="small">(du)</span>' : '')
            : '<select class="tinput sv-rolle" data-uid="' + esc(x.uid) + '" aria-label="Rolle von ' + esc(x.name) + '"><option value="teacher"' + (sa ? '' : ' selected') + '>Lehrkraft</option><option value="schoolAdmin"' + (sa ? ' selected' : '') + '>Schul-Verwaltung</option></select>';
          const akt = ich ? '' : aktivX ? (sa ? '<span class="small">Erst Rolle auf „Lehrkraft“ stellen, dann kannst du den Zugang beenden.</span>' : `<button class="tbtn danger" data-sv="sperren" data-uid="${esc(x.uid)}">${ic('lock')}<span>Zugang an dieser Schule beenden</span></button>`) : x.status === 'disabled' ? `<button class="tbtn" data-sv="entsperren" data-uid="${esc(x.uid)}">${ic('unlock')}<span>Wieder freischalten</span></button>` : '';
          return `<tr><td><b>${esc(x.name)}</b><br><span class="small">${esc(x.email)}</span></td><td>${rolle}</td><td>${stTag(x)}</td><td style="text-align:right">${akt}</td></tr>`;
        }).join('') + '</tbody></table></div>' : '<p class="dbmuted">Noch keine Lehrkräfte.</p>');
    } else if (tab === 'schuljahr') {
      const J = SV.sj || { klassen: {}, kinder: [], bald: [] }, jetztSj = C.schuljahrJetzt(), nachAug = C.heute().getMonth() >= 7;
      const kl = Object.keys(J.klassen).map(cid => Object.assign({ cid }, J.klassen[cid])).sort((a, b) => (!!a.aufgeloest - !!b.aufgeloest) || String(a.schuljahr || '').localeCompare(String(b.schuljahr || '')) || String(a.name).localeCompare(String(b.name), 'de', { numeric: true }));
      const stand = k => k.aufgeloest ? tag('off', 'aufgelöst') : !k.schuljahr || k.schuljahr < jetztSj ? tag('warn', 'noch im alten Schuljahr') : k.schuljahr > jetztSj ? tag('ok', 'schon versetzt') : tag('ok', 'im laufenden Schuljahr');
      const klassenT = kl.length ? '<div class="tablewrap"><table class="ttable"><thead><tr><th>Klasse</th><th>Schuljahr</th><th>Klassenleitung</th><th>Stand</th><th></th></tr></thead><tbody>' + kl.map(k => '<tr><td><b>' + esc(k.name) + '</b></td><td>' + esc(k.schuljahr || '–') + '</td><td>' + esc(k.leitung || '–') + '</td><td>' + stand(k) + '</td><td style="text-align:right">'
        + (!k.aufgeloest && nachAug && (!k.schuljahr || k.schuljahr < jetztSj) ? '<button class="tbtn ghost" data-svf="' + esc(k.cid) + '" data-n="' + esc(k.name) + '">' + ic('people') + '<span>Kinder freigeben</span></button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="dbmuted">Noch keine Klassen auf der Lernplattform.</p>';
      const bald = new Set(J.bald.map(k => k.code));
      const kinderT = J.kinder.length ? '<div class="tablewrap"><table class="ttable"><thead><tr><th></th><th>Kind</th><th>Code</th><th>Spielstand</th><th>ohne Klasse seit</th><th>wird gelöscht am</th></tr></thead><tbody>' + J.kinder.sort((a, b) => a.seit - b.seit).map(k => '<tr' + (bald.has(k.code) ? ' class="pf-bald"' : '') + '><td><label class="lk-hk"><input type="checkbox" data-svk="' + esc(k.code) + '" aria-label="' + esc(k.name) + ' auswählen"></label></td><td><b>' + esc(k.name) + '</b>' + (k.abschluss ? ' ' + tag('off', 'Abschluss') : '') + '</td><td>' + esc(C.fmtCode(k.code)) + '</td><td data-spur="' + esc(k.code) + '">…</td><td>' + zeit(k.ohne) + '</td><td>' + (bald.has(k.code) ? tag('warn', zeit(k.loeschAm)) : zeit(k.loeschAm)) + '</td></tr>').join('') + '</tbody></table></div><div class="tbtnrow" style="margin-top:12px"><button type="button" class="tbtn danger" id="svWeg" disabled>' + ic('trash') + '<span>Kinder löschen</span></button></div>'
        : '<p class="dbmuted">' + ic('check') + ' Alle Kinder sind einer Klasse zugeordnet.</p>';
      body = (J.bald.length ? '<div class="pf-sjwarn">' + ic('alert') + '<div><b>' + J.bald.length + (J.bald.length === 1 ? ' Kind wird' : ' Kinder werden') + ' bald gelöscht.</b><span>Sie sind seit fast einem Jahr ohne Klasse. Soll ein Kind bleiben, holt es eine Lehrkraft in ihre Klasse: Klasse öffnen → Kinder → „Aus der Schule holen“.</span></div></div>' : '')
        + panel('Klassen der Schule', 'Den Wechsel ins neue Schuljahr erledigen die Klassenleitungen selbst. Das neue Schuljahr beginnt am 1. August. Ist eine Klassenleitung nicht mehr da, kannst du ab dem 1. August die Kinder ihrer Klasse freigeben – andere Lehrkräfte holen sie dann in ihre Klasse.', klassenT)
        + (J.kinder.length ? panel('Kinder ohne Klasse', 'Spielstand und Code bleiben erhalten, bis eine Lehrkraft das Kind in eine Klasse holt. Nach einem Jahr ohne Klasse werden alle Daten des Kindes gelöscht; zwei Monate vorher erscheint hier ein Hinweis.', kinderT) : '');
    } else {
      const link = plattformAdresse() + '#/registrieren/' + encodeURIComponent(SV.sid);
      const schule = (SV.ix[SV.sid] || {}).name || 'unsere Schule', abs = String((C.ADM.me && C.ADM.me.name) || '').trim();
      const betreff = 'Einladung zur Lernplattform Zahlorama';
      const text = 'Hallo,\n\ndie ' + schule + ' nutzt die Lernplattform Zahlorama. Unsere Schülerinnen und Schüler üben dort Mathematik mit Lernspielen, und du siehst ihre Lernstände übersichtlich an einem Ort.\n\n'
        + 'So richtest du deinen Zugang ein (etwa 2 Minuten):\n1. Öffne diesen Link: ' + link + '\n2. Wähle „Lehrkraft“ und gib deinen Namen ein. Unsere Schule ist bereits ausgewählt.\n3. Erstelle dein Konto – am besten mit deiner dienstlichen E-Mail-Adresse.\n4. Bestätige den Link in der E-Mail, die du danach erhältst.\n\n'
        + 'Ich schalte deinen Zugang dann frei, und du kannst deine Klassen anlegen.\n\nViele Grüße\n' + (abs ? abs + '\n' : '') + 'Schul-Verwaltung ' + schule;
      const mail = 'mailto:?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
      body = panel('Kolleginnen und Kollegen einladen', 'Mit diesem Link ist eure Schule bei der Registrierung schon ausgewählt.',
        `<div class="pf-form"><label for="svBetreff">Betreff</label><input id="svBetreff" class="tinput" readonly value="${esc(betreff)}"><label for="svText">Text</label><textarea id="svText" class="tinput" rows="14" style="width:100%">${esc(text)}</textarea><div class="tbtnrow"><a class="tbtn primary" href="${esc(mail)}">${ic('mail')}<span>Im E-Mail-Programm öffnen</span></a><button class="tbtn" id="svKopie">${ic('copy')}<span>Text kopieren</span></button></div><p class="small">Tipp: Trag mehrere Kolleginnen und Kollegen ins Bcc ein, dann bekommen alle dieselbe E-Mail.</p></div>`);
    }
    flachSeite({ zurueck: tab === 'uebersicht' ? ['#/lehrkraft/start', 'Startseite'] : ['#/schule/uebersicht/' + sidU, 'Schule verwalten'],
      body: '<div class="dash">' + lizenzBanner(Lz, true) + kopfSv(tab === 'uebersicht' ? 'Schule verwalten' : esc(SV_TABS[tab])) + body + '</div>' });
    dsApplyTheme();
    if ($('#svSchule')) $('#svSchule').addEventListener('change', e => { location.hash = '#/schule/' + tab + '/' + encodeURIComponent(e.target.value); });
    if ($('#svKopie')) $('#svKopie').addEventListener('click', () => { const t = $('#svText'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('✔ Kopiert')); } catch (e) { document.execCommand('copy'); toast('✔ Kopiert'); } });
    if (tab === 'schuljahr' && $('#svWeg')) {
      const J = SV.sj, sid = SV.sid, knopf = $('#svWeg'), gewaehlt = () => { const c = new Set($$('[data-svk]').filter(x => x.checked).map(x => x.dataset.svk)); return J.kinder.filter(k => c.has(k.code)); };
      spurenLaden(J.kinder.map(k => k.code), {});
      $$('[data-svk]').forEach(x => x.addEventListener('change', () => { const n = gewaehlt().length; knopf.disabled = !n; knopf.querySelector('span:last-child').textContent = n ? mz(n, 'Kind', 'Kinder') + ' löschen' : 'Kinder löschen'; }));
      knopf.addEventListener('click', () => { const liste = gewaehlt(); if (liste.length) loeschFrage(liste, async () => {
        let n = 0, fehler = null;
        for (const k of liste) { try { await C.svKindLoeschen(sid, k.code); n++; } catch (e) { fehler = e; } }
        SV.daten = null; schulVerwaltung('schuljahr');
        if (fehler) modal('<h2>Nicht alles gelöscht</h2><p>' + n + ' von ' + liste.length + ' gelöscht. ' + esc(fehler.denied ? WEG_FEHLT : fehlerMeldung(fehler)) + '</p><div class="mbtns"><button class="btn" data-m="close">Schließen</button></div>');
        else toast('✔ ' + mz(n, 'Kind', 'Kinder') + ' gelöscht');
      }); });
    }
    $$('[data-svf]').forEach(b => b.addEventListener('click', () => confirmBox('Kinder der Klasse ' + esc(b.dataset.n) + ' freigeben?',
      'Die Kinder kommen in den Topf „ohne Klasse“. Spielstände und Codes bleiben. Andere Lehrkräfte holen sie dann in ihre Klasse. Nimm das nur, wenn die Klassenleitung nicht mehr da ist.', 'Freigeben', async () => {
        try { const n = await C.svFreigeben(SV.sid, b.dataset.svf); toast('✔ ' + n + (n === 1 ? ' Kind' : ' Kinder') + ' freigegeben'); SV.daten = null; schulVerwaltung('schuljahr'); } catch (e) { toast('⚠️ ' + (e.denied ? 'Keine Berechtigung – sind die neuen Datenbankregeln veröffentlicht?' : 'Das hat nicht geklappt.')); } }, true)));
    $$('.sv-rolle').forEach(sel => sel.addEventListener('change', () => {
      const uid = sel.dataset.uid, x = SV.daten[uid] || {}, neu = sel.value, alt = x.role === 'schoolAdmin' ? 'schoolAdmin' : 'teacher', sn = esc(schule.name || 'dieser Schule');
      const los = async () => { sel.disabled = true; try { await C.svRolle(uid, SV.sid, neu); x.role = neu; toast(neu === 'schoolAdmin' ? '✔ ' + x.name + ' ist jetzt Schul-Verwaltung' : '✔ ' + x.name + ' ist jetzt Lehrkraft'); schulVerwaltung(tab); }
        catch (e) { sel.value = alt; sel.disabled = false; toast('⚠️ ' + (e.denied ? 'Keine Berechtigung. Diese Rolle kann nur der Betreiber ändern.' : 'Das hat nicht geklappt.')); } };
      const zurueck = () => { sel.value = alt; };
      modal('<h2>' + (neu === 'schoolAdmin' ? esc(x.name) + ' zur Schul-Verwaltung machen?' : esc(x.name) + ' wieder zur Lehrkraft machen?') + '</h2><p>' + (neu === 'schoolAdmin' ? esc(x.name) + ' kann dann an der ' + sn + ' Anfragen bestätigen, das Kollegium einladen und Zugänge beenden. Lernstände fremder Klassen sieht auch die Schul-Verwaltung nicht.' : esc(x.name) + ' ist an der ' + sn + ' danach wieder Lehrkraft.') + ' An anderen Schulen ändert sich nichts.</p><div class="mbtns"><button class="btn ghost" data-m="nein">Abbrechen</button><button class="btn" data-m="ok">' + (neu === 'schoolAdmin' ? 'Zur Schul-Verwaltung machen' : 'Zur Lehrkraft machen') + '</button></div>',
        { ok: m => { m.close(); los(); }, nein: m => { m.close(); zurueck(); } });
      const bg = document.querySelector('.modal-back:last-of-type'); if (bg) bg.addEventListener('click', e => { if (e.target === bg) zurueck(); });
    }));
    $$('[data-sv]').forEach(b => b.addEventListener('click', () => {
      const art = b.dataset.sv, uid = b.dataset.uid, x = SV.daten[uid] || {}, sn = esc(schule.name || 'dieser Schule');
      const los = async () => { busy(b, true); try { await C.lkSetzen(uid, SV.sid, art); x.status = { freischalten: 'active', ablehnen: 'rejected', sperren: 'disabled', entsperren: 'active' }[art];
          toast({ freischalten: '✔ ' + x.name + ' ist freigeschaltet', ablehnen: 'Anfrage abgelehnt', sperren: 'Zugang an der Schule beendet', entsperren: '✔ Wieder freigeschaltet' }[art]); schulVerwaltung(tab); }
        catch (e) { toast('⚠️ ' + (e.denied ? 'Keine Berechtigung.' : 'Das hat nicht geklappt.')); busy(b, false); } };
      if (art === 'freischalten' || art === 'entsperren') return los();
      confirmBox(art === 'ablehnen' ? 'Anfrage ablehnen?' : 'Zugang an dieser Schule beenden?', art === 'ablehnen' ? esc(x.name) + ' bekommt keinen Zugang zu euren Klassen.'
        : esc(x.name) + ' kann danach die Klassen der ' + sn + ' nicht mehr öffnen. Das Konto bleibt bestehen, zum Beispiel für andere Schulen. Klassen, Kinder und Lernstände bleiben erhalten. Leitet ' + esc(x.name) + ' eine Klasse, gib sie vorher an eine Kollegin oder einen Kollegen weiter.',
        art === 'ablehnen' ? 'Ablehnen' : 'Zugang beenden', los, true);
    }));
  }

  // Konto ist jetzt Pflicht: in den Reitern nur noch eine kurze Anzeige
  function kontoBoxHTML() { return C.ADM ? '<div class="acctbox"><p class="small">' + ic('person') + ' Angemeldet als <b>' + esc(C.anzeigeName(C.ADM.me)) + '</b> · ' + esc(C.ADM.email) + '</p></div>' : ''; }
  function kontoBinden() { /* nichts mehr zu binden */ }

  /* ----- Klassenwahl: Kacheln der eigenen Klassen (Etappe 2: ohne Klassenpasswort) ----- */
  const KW = { liste: null, schulen: null };
  const schulNamen = async () => {
    if (KW.schulen) return KW.schulen; const out = {};
    await Promise.all(C.meineSchulen().map(async sid => { const e = (await C.cTry('schoolIndex/' + sid)) || (await C.cTry('schools/' + sid)) || {}; out[sid] = e.name || sid; }));
    return (KW.schulen = out);
  };
  // Auswahl der Jahrgangsstufe: eine Stufe (1–13) oder zwei Stufen zusammen (1/2 … 12/13), z. B. im SFZ
  const stufenOptionen = sel => '<optgroup label="Eine Jahrgangsstufe">' + Array.from({ length: 13 }, (_, i) => String(i + 1)).map(v => '<option value="' + v + '"' + (v === sel ? ' selected' : '') + '>' + v + '</option>').join('') + '</optgroup>'
    + '<optgroup label="Zwei Jahrgangsstufen (z. B. SFZ)">' + Array.from({ length: 12 }, (_, i) => (i + 1) + '/' + (i + 2)).map(v => '<option value="' + v + '"' + (v === sel ? ' selected' : '') + '>' + v + '</option>').join('') + '</optgroup>';
  const klInfo = k => [k.meta.schuljahr, k.leitung ? 'Klassenleitung' : 'Mitlehrkraft'].filter(Boolean).join(' · ');
  // Reihenfolge der Schulen: Stammschule zuerst, dann nach Namen
  const schulOrdnung = schulen => { const reg = C.ADM && C.ADM.me && C.ADM.me.regSchool; return Object.keys(schulen).sort((a, b) => ((b === reg) - (a === reg)) || String(schulen[a]).localeCompare(String(schulen[b]), 'de')); };
  // Seitenleiste ohne geöffnete Klasse: Start, Klassen je Schule, Schul-Verwaltung, Hilfe, Mein Konto
  // Hilfe und Mein Konto ohne geöffnete Klasse
  // Erste Schritte für neue Lehrkräfte (ausblendbar; Stand aus den Daten der gerade geöffneten Klasse)
  /* Feld „Klasse · Schule“ oben in der Seitenleiste: Liste aller Klassen nach Schulen, Neue Klasse, Schul-Verwaltung */
  async function wechselMenue(btn) {
    const da = document.querySelector('.zr-wmenu'); if (da) { da.remove(); return; }
    const m = document.createElement('div'); m.className = 'zr-wmenu'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Klasse oder Schule wechseln');
    const r = btn.getBoundingClientRect(); m.style.top = Math.round(r.bottom + 6) + 'px'; m.style.left = Math.round(Math.max(8, Math.min(r.left, window.innerWidth - 328))) + 'px';
    m.innerHTML = '<p class="dbmuted">' + ic('hourglass') + ' Klassen werden geladen …</p>'; document.body.appendChild(m);
    let liste; try { liste = KW.liste || (KW.liste = await C.meineKlassen()); } catch (e) { liste = KW.liste || []; }
    const schulen = await schulNamen().catch(() => ({})), svs = C.svSchulen(), imSV = location.hash.indexOf('#/schule') === 0, aktiv = !imSV && C.K ? C.K.id : '';
    if (!m.isConnected) return;
    m.innerHTML = schulOrdnung(schulen).map(sid => '<div class="zr-wm-g">' + esc(schulen[sid]) + '</div>'
      + (liste.some(k => k.meta && k.meta.school === sid && !k.umzug) ? '' : '<p class="zr-wm-leer">Noch keine Klasse an dieser Schule</p>')
      + liste.filter(k => k.meta && k.meta.school === sid && !k.umzug).map(k => '<button type="button" role="menuitem" class="zr-wm-i' + (k.id === aktiv ? ' on' : '') + '" data-wm-kl="' + esc(k.id) + '">' + ic('people') + '<span>' + esc(k.name) + '</span><em>' + (k.leitung ? 'Klassenleitung' : 'Mitlehrkraft') + '</em></button>').join('')
      + (svs.includes(sid) ? '<button type="button" role="menuitem" class="zr-wm-i' + (imSV && SV.sid === sid ? ' on' : '') + '" data-wm-sv="' + esc(sid) + '">' + ic('organization') + '<span>Schul-Verwaltung</span></button>' : '')).join('')
      + '<div class="zr-wm-t"></div><button type="button" role="menuitem" class="zr-wm-i acc" data-wm="neu">' + ic('plus') + '<span>Neue Klasse</span></button><button type="button" role="menuitem" class="zr-wm-i" data-wm="start">' + ic('home') + '<span>Startseite</span></button>';
    const zu = () => { m.remove(); document.removeEventListener('click', aussen, true); document.removeEventListener('keydown', taste, true); };
    const aussen = e => { if (!m.contains(e.target) && !btn.contains(e.target)) zu(); };
    const taste = e => { if (e.key === 'Escape') { zu(); btn.focus(); } };
    setTimeout(() => { document.addEventListener('click', aussen, true); document.addEventListener('keydown', taste, true); }, 0);
    m.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zu(); document.body.classList.remove('ds-nav-open');
      if (b.dataset.wmKl) klasseOeffnenUI(b.dataset.wmKl); else if (b.dataset.wmSv) location.hash = '#/schule/uebersicht/' + encodeURIComponent(b.dataset.wmSv);
      else if (b.dataset.wm === 'neu') klasseNeuModal(schulen, imSV ? SV.sid : (C.K && C.K.sid) || ''); else location.hash = '#/lehrkraft/start'; });
    const f = m.querySelector('button'); if (f) f.focus();
  }
  if (window.ZRahmen) window.ZRahmen.onWechsel = wechselMenue;
  // August bis Oktober: Kinder der eigenen Schulen ohne Klasse (ohne Abschlussklassen)
  /* Assistent für den Schuljahreswechsel der geöffneten Klasse (nur Klassenleitung) */
  async function wechselModal(zurKlassenwahl) {
    const K = C.K, M = K.meta || {}, ziel = C.zielSchuljahr(), n0 = C.naechsteStufe(M), st0 = C.stufeText(n0.stufe, n0.bis);
    const kol = K.sid ? await C.kollegium(K.sid).catch(() => ({})) : {};
    const lk = Object.keys(kol).filter(uid => uid !== C.ADM.uid && kol[uid].status === 'active').map(uid => Object.assign({ uid }, kol[uid])).sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
    const opt = (v, t, d, on) => '<label class="pf-sjopt"><input type="radio" name="sjArt" value="' + v + '"' + (on ? ' checked' : '') + '><span><b>' + t + '</b><em>' + d + '</em></span></label>';
    modal('<h2>Schuljahreswechsel: ' + esc(K.name) + '</h2><p class="small">Kinder, Codes und Spielstände bleiben in jedem Fall erhalten.</p>'
      + '<div class="pf-sjopts">' + opt('versetzen', 'Versetzen', 'Die Klasse geht ins Schuljahr ' + ziel + '. Du bleibst Klassenleitung.', true)
      + opt('uebergeben', 'Versetzen und übergeben', 'Die Klasse geht ins Schuljahr ' + ziel + ', eine Kollegin oder ein Kollege übernimmt sie.')
      + opt('aufloesen', 'Auflösen', 'Die Klasse endet. Die Kinder kommen in den Topf „ohne Klasse“, die neuen Klassenleitungen holen sie sich.')
      + opt('abschluss', 'Abschließen', 'Abschlussklasse: Die Kinder verlassen die Schule. Ihre Daten werden nach einem Jahr gelöscht.') + '</div>'
      + '<div id="sjV"><div class="pf-sjrow"><label>Jahrgangsstufe<select id="sjSt" class="tinput">' + stufenOptionen(st0) + '</select></label><label>Buchstabe oder Name<input id="sjZ" class="tinput" maxlength="12" value="' + esc(M.zusatz || '') + '"></label></div><p class="small" id="sjN"></p></div>'
      + '<div id="sjU" hidden><label>Wer übernimmt die Klasse?<select id="sjL" class="tinput"><option value="">bitte wählen</option>' + lk.map(x => '<option value="' + esc(x.uid) + '">' + esc(x.name) + '</option>').join('') + '</select></label><label class="pf-sjchk"><input type="checkbox" id="sjB"> Ich bleibe als Mitlehrkraft in der Klasse</label></div>'
      + '<div id="sjX" hidden><label class="pf-sjchk"><input type="checkbox" id="sjOk"> <span id="sjOkT"></span></label></div>'
      + '<div class="pf-err" id="sjF" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Ausführen</button></div>',
      { ok: async m => {
        const art = m.el.querySelector('[name=sjArt]:checked').value, f = m.el.querySelector('#sjF'), btn = m.el.querySelector('[data-m="ok"]');
        if (art === 'uebergeben' && !m.el.querySelector('#sjL').value) { f.textContent = 'Bitte wähle, wer die Klasse übernimmt.'; return; }
        if ((art === 'aufloesen' || art === 'abschluss') && !m.el.querySelector('#sjOk').checked) { f.textContent = 'Bitte bestätige zuerst.'; return; }
        btn.disabled = true; btn.textContent = 'Bitte warten …';
        try {
          let msg;
          if (art === 'versetzen' || art === 'uebergeben') {
            const r = await C.versetzen({ stufe: m.el.querySelector('#sjSt').value, zusatz: m.el.querySelector('#sjZ').value });
            msg = 'Versetzt: ' + r.name + ' · ' + r.schuljahr;
            if (art === 'uebergeben') { const uid = m.el.querySelector('#sjL').value, team = await C.team();
              if (!team.some(x => x.uid === uid)) await C.teamHinzu(uid);
              await C.leitungUebergeben(uid); msg += ' · übergeben an ' + (kol[uid].name || 'Lehrkraft');
              if (!m.el.querySelector('#sjB').checked) await C.klasseVerlassen(); }
          } else { await C.classDelete(art === 'abschluss'); msg = art === 'abschluss' ? 'Klasse abgeschlossen' : 'Klasse aufgelöst – die Kinder sind im Topf „ohne Klasse“'; }
          m.close(); toast('✔ ' + msg); KW.liste = null; L.daten = null; L.schulAbgl = null;
          if (zurKlassenwahl || !C.K) { C.classLogout(); if (location.hash !== '#/lehrkraft/start') location.hash = '#/lehrkraft/start'; else lkLogin(); } else lkZeigen();
        } catch (e) { f.textContent = fehlerMeldung(e); btn.disabled = false; btn.textContent = 'Ausführen'; }
      } });
    const upd = () => { const art = $('[name=sjArt]:checked').value, v = art === 'versetzen' || art === 'uebergeben';
      $('#sjV').hidden = !v; $('#sjU').hidden = art !== 'uebergeben'; $('#sjX').hidden = v;
      $('#sjOkT').textContent = art === 'abschluss' ? 'Die Kinder verlassen die Schule. Ihre Daten werden nach einem Jahr ohne Klasse gelöscht.' : 'Die Klasseneinstellungen (Freischaltungen, Auftrag, Protokoll) werden gelöscht.';
      $('#sjN').innerHTML = 'Neuer Name: <b>' + esc(C.klassenName($('#sjSt').value, $('#sjZ').value)) + '</b> · Schuljahr ' + esc(ziel); };
    $$('[name=sjArt]').forEach(r => r.addEventListener('change', upd)); $('#sjSt').addEventListener('change', upd); $('#sjZ').addEventListener('input', upd); upd();
  }
  async function klasseOeffnenUI(cid, btn) {
    if (btn) btn.classList.add('laedt');
    try { await C.klasseOeffnen(cid); L.daten = null; L.sync = null; location.hash = '#/lehrkraft/uebersicht'; lehrkraft('uebersicht'); }
    catch (e) { if (btn) btn.classList.remove('laedt'); fehlerToast(e); }
  }
  function klasseNeuModal(schulen, vorwahl) {
    const sids = Object.keys(schulen), sj = C.schuljahrJetzt(), sjNeu = (() => { const y = +sj.slice(0, 4) + 1; return y + '/' + String((y + 1) % 100).padStart(2, '0'); })();
    if (!sids.length) { toast('⚠️ Du bist keiner Schule zugeordnet. Bitte die Schul-Verwaltung fragen.'); return; }
    modal('<h2>Neue Klasse</h2>'
      + (sids.length > 1 ? '<label for="nkS">Schule</label><select id="nkS" class="tinput">' + sids.map(s => '<option value="' + esc(s) + '"' + (s === vorwahl ? ' selected' : '') + '>' + esc(schulen[s]) + '</option>').join('') + '</select>' : '<p class="small">' + ic('organization') + ' ' + esc(schulen[sids[0]]) + '</p>')
      + '<label for="nkSt">Jahrgangsstufe</label><select id="nkSt" class="tinput"><option value="">bitte wählen</option>' + stufenOptionen('') + '</select><p class="small">Für Klassen mit zwei Jahrgangsstufen wähle unten in der Liste z. B. 5/6.</p>'
      + '<label for="nkZ">Buchstabe oder Name (freiwillig)</label><input id="nkZ" class="tinput" maxlength="12" placeholder="z. B. a, b oder Bären" autocomplete="off">'
      + '<label for="nkJ">Schuljahr</label><select id="nkJ" class="tinput"><option>' + sj + '</option><option>' + sjNeu + '</option></select>'
      + '<p class="small" id="nkV"></p><div class="pf-err" id="nkF" role="alert"></div>'
      + '<div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Klasse anlegen</button></div>',
      { ok: async m => {
        const st = m.el.querySelector('#nkSt').value, z = m.el.querySelector('#nkZ').value.trim(), f = m.el.querySelector('#nkF');
        if (!st) { f.textContent = 'Bitte die Jahrgangsstufe wählen.'; return; }
        const name = C.klassenName(st, z), sj2 = m.el.querySelector('#nkJ').value;
        if ((KW.liste || []).some(k => k.name.toLowerCase() === name.toLowerCase() && k.meta.schuljahr === sj2)) { f.textContent = 'Du hast schon eine Klasse ' + name + ' im Schuljahr ' + sj2 + '.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        try { await C.klasseAnlegen({ sid: m.el.querySelector('#nkS') ? m.el.querySelector('#nkS').value : sids[0], stufe: st, zusatz: z, schuljahr: sj2 }); m.close(); KW.liste = null; L.daten = null; L.sync = null; toast('✔ Klasse ' + name + ' angelegt'); location.hash = '#/lehrkraft/kinder'; lehrkraft('kinder'); }
        catch (e) { f.textContent = fehlerMeldung(e); btn.disabled = false; btn.textContent = 'Klasse anlegen'; }
      } });
    const vor = () => { const st = $('#nkSt').value; $('#nkV').innerHTML = st ? 'Die Klasse heißt <b>' + esc(C.klassenName(st, $('#nkZ').value)) + '</b>.' : ''; };
    $('#nkSt').addEventListener('change', () => { $('#nkF').textContent = ''; vor(); }); $('#nkZ').addEventListener('input', vor);
  }
  // alte Klasse (Klassenname + Klassenpasswort) einmalig umziehen
  async function altModal(name, sid) {
    const schulen = await schulNamen().catch(() => ({})), sids = Object.keys(schulen);
    modal('<h2>Alte Klasse übernehmen</h2><p>Einmalig: Gib den Klassennamen und das alte Klassenpasswort ein. Danach öffnest du die Klasse nur noch mit deinem Konto – das Klassenpasswort brauchst du nicht mehr.</p>'
      + '<label for="akN">Klassenname</label><input id="akN" class="tinput" autocomplete="off" value="' + esc(name) + '"' + (name ? ' readonly' : '') + '>'
      + '<label for="akP">Altes Klassenpasswort</label><input id="akP" class="tinput" type="password" autocomplete="current-password">'
      + (!sid && sids.length > 1 ? '<label for="akS">Schule</label><select id="akS" class="tinput">' + sids.map(s => '<option value="' + esc(s) + '">' + esc(schulen[s]) + '</option>').join('') + '</select>' : '')
      + '<div class="pf-err" id="akF" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Übernehmen</button></div>',
      { ok: async m => {
        const n = m.el.querySelector('#akN').value.trim(), pw = m.el.querySelector('#akP').value, f = m.el.querySelector('#akF');
        if (!n || !pw) { f.textContent = 'Bitte Klassenname und Passwort eingeben.'; return; }
        if (!sid && !sids.length) { f.textContent = 'Du bist keiner Schule zugeordnet. Bitte die Schul-Verwaltung fragen.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        try { await C.altUebernehmen(n, pw, sid || (m.el.querySelector('#akS') ? m.el.querySelector('#akS').value : sids[0])); m.close(); KW.liste = null; L.daten = null; L.sync = null; toast('✔ Klasse ' + C.K.name + ' übernommen'); location.hash = '#/lehrkraft/uebersicht'; lehrkraft('uebersicht'); }
        catch (e) { f.textContent = fehlerMeldung(e); btn.disabled = false; btn.textContent = 'Übernehmen'; }
      } });
    if (name) setTimeout(() => { const pw = $('#akP'); if (pw) pw.focus(); }, 40);
  }

  /* ---------- Kinder der Klasse: bestehende (Monster) + neu angelegte (Plattform) ---------- */
  // eine gemeinsame Liste für Plattform, MuDiverse, Kontospiel und Zehnerübergang (Kern.kinderListe)
  const kinder = () => C.kinderListe(C.K.T);
  const freigeschaltet = T => { const P = C.plat(T); return spiele().filter(s => s.bereit && (P.spiele[s.id] === undefined ? true : P.spiele[s.id] === true)).map(s => s.id); };
  // Freigabe für ein einzelnes Kind: T.plattform.kindSpiele[<Code>][<Spiel>] = true/false weicht von der Klasse ab
  const kindAbw = (T, code) => { const P = C.plat(T); return (code && P.kindSpiele && P.kindSpiele[code]) || {}; };
  const freigeschaltetFuer = (T, code) => { const klasse = freigeschaltet(T), a = kindAbw(T, code);
    return spiele().filter(s => s.bereit && (a[s.id] === undefined ? klasse.includes(s.id) : a[s.id] === true)).map(s => s.id); };

  /* Zeitraum der Übersicht: Diese Woche (ab Montag) / 7 / 30 / 90 Tage – gemerkt je Gerät */
  const ZEITEN = [['7', 'letzte 7 Tage'], ['14', 'letzte 14 Tage'], ['30', 'letzte 30 Tage'], ['90', 'letzte 90 Tage']];
  const ovZeit = () => { const z = String(lsGet('pf_lk_zeit', '14')); return ZEITEN.some(x => x[0] === z) ? z : '14'; };
  function zeitraum(z) {
    const jetzt = Date.now();
    if (z === 'woche') { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return { von: d.getTime(), bis: jetzt }; }
    return { von: jetzt - (+z) * DAY, bis: jetzt };
  }
  const zeitText = D => { const z = D ? D.zeit : ovZeit(); return z === 'woche' ? 'Diese Woche' : 'Letzte ' + z + ' Tage'; };
  // Spieldaten je Kind: Runden aus act/<Code> im Zeitraum und im gleich langen Zeitraum davor (für den Trend), dazu der Spielstand aus sync/<Code>
  async function datenLaden() {
    if (L.laden) return; L.laden = true; lkZeigen();
    const zeit = ovZeit(), Z = zeitraum(zeit), vorVon = Z.von - (Z.bis - Z.von), P = C.plat(C.K.T);
    const seit = Math.min(vorVon, ...auftraege(P).map(a => a.at || vorVon)), res = {}, ks = kinder().filter(k => k.code);
    let i = 0;
    async function arbeiter() {
      while (i < ks.length) {
        const k = ks[i++];
        try {
          const [acts, sy] = await Promise.all([C.readActs(k.code, seit), C.readSync(k.code)]);
          const liste = Object.values(acts || {}).filter(r => r && typeof r === 'object' && r.t), je = {}; let letzte = 0;
          liste.forEach(r => { if (r.t > letzte) letzte = r.t; if (r.t < Z.von) return; const g = r.g || 'mudi-arena', x = je[g] = je[g] || { runden: 0, richtig: 0, falsch: 0 };
            x.runden++; x.richtig += +r.c || 0; x.falsch += +r.f || 0; });
          const games = (sy && sy.games) || {};
          const zuletzt = Math.max(letzte, ...Object.values(games).map(x => (x && (x.lastRound || 0)) || 0));
          res[k.code] = { je, zuletzt: zuletzt || 0, acts: liste, sync: games };
        } catch (e) { res[k.code] = { fehler: true }; }
      }
    }
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    L.daten = { at: Date.now(), kinder: res, zeit, von: Z.von, bis: Z.bis, vorVon }; L.laden = false;
    if (location.hash.indexOf('#/lehrkraft') === 0 && C.K) lkZeigen();
  }
  const rundenVon = (code, gid) => { const d = L.daten && L.daten.kinder[code]; if (!d || !d.je) return null; return gid ? ((d.je[gid] && d.je[gid].runden) || 0) : Object.values(d.je).reduce((a, x) => a + x.runden, 0); };

  function lkZeigen() {
    // Mein Konto und Hilfe sehen immer gleich aus – egal ob von der Startseite oder aus einer Klasse (30.12.2026)
    if (L.tab === 'konto' || L.tab === 'hilfe') { ohneKlasse(L.tab, L.hilfeZiel); return; }
    const K = C.K, T = K.T;
    // Gemeinsame Seitenleiste (plattform/rahmen.js): Klasse, Spiele mit Unterseiten, Schule
    const navHTML = window.ZRahmen.seitenleiste({ ic, wo: 'plattform', seite: L.tab === 'kind' ? 'kinder' : L.tab === 'auftraege' ? 'uebersicht' : L.tab, klasse: T.className, schule: K.schoolName || '', sid: K.sid, T, sv: C.istSchulVerwaltung(K.sid), svOffen: SV.datenSid === K.sid ? svOffen() : 0,
      eigen: (wo, k) => 'data-go="#/lehrkraft/' + k + '"' });
    const ctx = '<span class="ds-chip strong">' + ic('people') + 'Klasse ' + esc(T.className) + '</span>' + (K.schoolName ? '<span class="ds-chip">' + ic('organization') + esc(K.schoolName) + '</span>' : '')
      + (K.acl ? '<span class="ds-chip">' + ic(K.acl.owner ? 'person' : 'people') + (K.acl.owner ? 'Klassenleitung' : 'Mitlehrkraft') + '</span>' : '');
    const body = lizenzBanner(K.lizenz, C.istSchulVerwaltung()) + { uebersicht: tabUebersicht, kinder: tabKinder, spiele: tabSpiele, auftraege: tabAuftraege, klasse: tabKlasse, kind: tabKind, hilfe: tabHilfe, konto: tabKonto }[L.tab]();
    app.innerHTML = dsShell({ nav: [], navHTML, active: L.tab === 'kind' ? 'kinder' : L.tab === 'auftraege' ? 'uebersicht' : L.tab, title: L.tab === 'kind' ? esc((kinder().find(x => x.code === L.kind.code) || { name: 'Kind' }).name) : esc(TABS[L.tab]), ctx,
      actions: '<button class="tbtn icon" id="neuLaden" title="Aktualisieren" aria-label="Aktualisieren"' + (L.laden ? ' disabled' : '') + '>' + ic('sync') + '</button>',
      foot: fussKnoepfe(), body });
    dsApplyTheme();
    $('#neuLaden').addEventListener('click', () => { L.daten = null; if (L.tab === 'kind') { L.kind.d = null; lkZeigen(); } else datenLaden(); });
    ({ uebersicht: bindUebersicht, kinder: bindKinder, spiele: bindSpiele, auftraege: bindAuftraegeTab, klasse: bindKlasse, kind: bindKind, hilfe: bindHilfe, konto: bindKonto })[L.tab]();
    if (!L.daten && !L.laden && (L.tab === 'uebersicht' || L.tab === 'kinder')) datenLaden();
    if (K.sid && C.istSchulVerwaltung(K.sid) && SV.datenSid !== K.sid && !SV.laedt) { SV.laedt = true; const alt = SV.sid; SV.sid = K.sid;
      svLaden().then(() => { SV.datenSid = K.sid; SV.laedt = false; if (svOffen() && C.K === K && location.hash.indexOf('#/lehrkraft') === 0) lkZeigen(); }).catch(() => { SV.laedt = false; SV.sid = alt; }); }
  }

  /* Hinweis zur Lizenz der Schule (Paket 5): 30 Tage vorher, in der Kulanzzeit und bei Sperre */
  function lizenzBanner(Lz, sv) {
    if (!Lz || Lz.art === 'ok') return '';
    const d = ms => new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const wer = sv ? ' Bitte kümmere dich um die Verlängerung bei Zahlorama.' : ' Die Schul-Verwaltung deiner Schule kümmert sich um die Verlängerung.';
    const [cls, icon, titel, text] = Lz.art === 'bald' ? ['info', 'calendar', 'Die Lizenz eurer Schule läuft am ' + d(Lz.bis) + ' ab.', (Lz.ab <= Lz.bis ? 'Danach können die Kinder nicht mehr spielen.' : '') + wer]
      : Lz.art === 'kulanz' ? ['warn', 'alert', 'Die Lizenz eurer Schule ist am ' + d(Lz.bis) + ' abgelaufen.', 'Alles läuft noch bis ' + d(Lz.ab) + '. Danach können die Kinder nicht mehr spielen, und du kannst nur noch ansehen.' + wer]
      : ['bad', 'lock', 'Die Lizenz eurer Schule ist abgelaufen.', 'Die Kinder können nicht mehr spielen. Du kannst Auswertungen ansehen, drucken und Kinder entfernen, aber nichts mehr ändern. Sobald die Schule verlängert, ist alles wieder offen – Spielstände bleiben erhalten.' + wer];
    return '<div class="zr-liz ' + cls + '" role="' + (cls === 'info' ? 'status' : 'alert') + '">' + ic(icon) + '<div><b>' + titel + '</b><span>' + text + '</span></div></div>';
  }
  /* ----- Übersicht ----- */
  /* ---------- Übersicht über alle Spiele (V5) ----------
     Eine Zeile je Kind, ein Feld je Spiel mit Stand und Punkt (grün läuft, gelb Hinweis, leerer Kreis nicht gespielt),
     dazu genau ein „wichtigster Hinweis“. Die Hinweise folgen den Regeln der Spiel-Übersichten (Lernstand.kurz). */
  const AB_ICONS = 5;   // ab so vielen Spielen: eine Spalte „Spiele“ mit App-Icons statt einer Spalte je Spiel
  function ovSpiele(T, D) {
    const klasse = ZRahmen.spieleDerKlasse(T), gespielt = new Set();
    if (D) Object.values(D.kinder).forEach(d => Object.keys((d && d.je) || {}).forEach(g => gespielt.add(g)));
    return spiele().filter(s => s.bereit && (klasse.includes(s.id) || gespielt.has(s.id)));
  }
  function ovKind(k, liste, T, D) {
    const d = D && D.kinder[k.code];
    if (!d || d.fehler) return { k, fehler: !!(d && d.fehler), felder: [], hinweis: null, gruppe: 'nicht', richtig: 0, aufgaben: 0, vorR: 0, vorA: 0 };
    const frei = freigeschaltetFuer(T, k.code), st = Object.values(T.students || {}).find(x => x.code === k.code) || null;
    const dd = { sync: d.sync || {}, acts: d.acts || [], monster: st };
    const vor = { sync: {}, acts: dd.acts, monster: null };
    let richtig = 0, aufgaben = 0, vorR = 0, vorA = 0, warn = null, ok = null, imZ = false;
    const felder = liste.map(s => {
      const u = Lernstand.kurz(s.id, dd, D.von, D.bis);
      if (u && u.imZeitraum) {
        imZ = true; richtig += u.richtig; aufgaben += u.aufgaben;
        if (u.hinweis.k === 'warn' && !warn) warn = { s, t: u.hinweis.t };
        if (u.hinweis.k === 'ok' && !ok) ok = { s, t: u.hinweis.t };
        const v = Lernstand.kurz(s.id, vor, D.vorVon, D.von - 1); if (v && v.imZeitraum) { vorR += v.richtig; vorA += v.aufgaben; }
        return { s, art: u.hinweis.k === 'warn' ? 'warn' : 'ok', t: u.pos, sub: u.sub, hinweis: u.hinweis };
      }
      const v = Lernstand.kurz(s.id, vor, D.vorVon, D.von - 1); if (v && v.imZeitraum) { vorR += v.richtig; vorA += v.aufgaben; }
      if (!frei.includes(s.id)) return { s, art: 'off', t: 'nicht freigeschaltet', sub: '' };
      if (!u) return { s, art: 'off', t: 'noch nicht gespielt', sub: '' };
      const zl = (dd.acts.filter(r => (r.g || 'mudi-arena') === s.id).sort((a, b) => b.t - a.t)[0] || {}).t || (s.id === 'mudi-arena' && dd.sync['mudi-arena'] ? dd.sync['mudi-arena'].lastRound : 0);
      return { s, art: 'off', t: u.pos, sub: zl ? 'zuletzt ' + vorTagen(zl) : 'im Zeitraum nicht gespielt' };
    });
    let hinweis;
    if (warn) hinweis = { k: 'warn', t: (liste.length > 1 ? warn.s.kurz + ': ' : '') + warn.t };
    else if (!imZ) hinweis = { k: 'off', t: d.zuletzt ? 'Seit ' + tageSeit(d.zuletzt) + ' nicht gespielt' : 'Noch nicht gespielt' };
    else if (ok) hinweis = { k: 'ok', t: (liste.length > 1 ? ok.s.kurz + ': ' : '') + ok.t };
    else hinweis = { k: 'none', t: '–' };
    return { k, felder, hinweis, gruppe: warn ? 'hilfe' : imZ ? 'gut' : 'nicht', richtig, aufgaben, vorR, vorA };
  }
  const tageSeit = t => { const n = Math.max(1, Math.floor((Date.now() - t) / DAY)); return n === 1 ? '1 Tag' : n + ' Tagen'; };
  const vorTagen = t => { const n = Math.floor((Date.now() - t) / DAY); return n < 1 ? 'heute' : n === 1 ? 'gestern' : 'vor ' + n + ' Tagen'; };
  const punkt = a => '<span class="ov-dot ' + a + '" aria-hidden="true"></span>';
  const PUNKT_TXT = { ok: 'läuft', warn: 'Hinweis', off: 'nicht gespielt' };

  /* ----- Kinder ----- */
  /* ----- Spielübersicht eines Kindes (Pop-up) -----
     Eine Kachel je verfügbarem Spiel: Freigabe (mit Schloss) und – wenn frei – der Stand in der Sprache des Spiels.
     Quellen (nur echte Daten): sync/<Code>/games/<Spiel> (vom Spiel gemeldet), act/<Code> (Runden der Spiele),
     beim MuDiverse ersatzweise der Spielstand aus der Klassenliste (T.students[…].pos, vom Monster berechnet). */
  const DAYMS = 86400000;
  const fmtWann = ms => { if (!ms) return ''; const d = Math.floor((Date.now() - ms) / DAYMS); return d <= 0 ? 'heute' : d === 1 ? 'gestern' : d < 7 ? 'vor ' + d + ' Tagen' : 'am ' + fmtDT(ms); };
  const balken = (wert, max) => '<span class="ku-bar" aria-hidden="true"><i style="width:' + (max ? Math.max(3, Math.min(100, Math.round(wert / max * 100))) : 0) + '%"></i></span>';
  const zeile = (l, v) => '<div class="ku-z"><span>' + l + '</span><b>' + v + '</b></div>';
  const KS_STUFEN = ['', 'Mit Sicherheitsnetz', 'Karten allein legen', 'Rechnen und prüfen', 'Kopfrechnen'];
  const KS_ZIEL = 7;   // wie im Kontospiel: ab 7 Punkten und höchstens 3 Runden mit Hilfe ist eine Stufe geschafft
  const UZ_ART = { plus: 'Plus', minus: 'Minus', gemischt: 'Plus und Minus' };
  const RL_STUFEN = ['', 'Mit Sicherheitsnetz', 'Selbst einstellen', 'Rechnen und prüfen', 'Ohne Monster', 'Drei Zahlen'];   // Vorzeichen-Labor: geschafft ab 7 Punkten und höchstens 3 Aufgaben mit Hilfe
  // Monster-Spiele (MuDi und PluMi): Insel, Welt und Sterne aus dem Kurzprofil (sync/<Code>/games/<id>)
  function monsterStand(d, id, st) {
      const g = d.sync[id] || null, pos = (g && g.pos) || (st && st.pos) || null, ausListe = !(g && g.pos) && !!(st && st.pos);
      const gespielt = (g && (+g.rounds || 0) > 0) || (st && st.latest && (+st.latest.rounds || 0) > 0);
      if (!gespielt) return null;   // nur Startspielstand: noch keine Runde
      if (!pos) return { zuletzt: g.lastRound, html: zeile('Runden', g.rounds || 0) + '<p class="ku-hint">Die Insel erscheint, sobald das Kind mit der aktuellen Version spielt.</p>' };
      const kopf = '<div class="ku-ort"><span>' + esc(pos.u) + ' · Welt ' + pos.w + ' von ' + pos.wn + '</span><b>' + esc(pos.wt) + '</b><em>' + esc(pos.lt) + '</em></div>';
      const insel = pos.all ? zeile('Inseln', 'alle geschafft') : zeile('Insel ' + pos.i + ' von ' + pos.n, esc(pos.il)) + balken(pos.ok, pos.n);
      const mehr = zeile('Sterne in der Welt', pos.ws + ' von ' + pos.wm);
      return { zuletzt: g ? g.lastRound : 0, html: kopf + insel + mehr + (ausListe ? '<p class="ku-hint">Stand aus der Klassenliste – wird genauer, sobald das Kind wieder spielt.</p>' : '') };
  }
  // je Spiel: (Daten) → {zuletzt, html} oder null = noch nicht gespielt
  const STAND = {
    'mudi-arena': d => monsterStand(d, 'mudi-arena', d.monster),
    'plumi-arena': d => monsterStand(d, 'plumi-arena', null),
    kontospiel: d => {
      const ps = d.acts.filter(r => r.g === 'kontospiel').sort((a, b) => b.t - a.t);
      if (!ps.length) return null;
      const z0 = ps[0].z || {}, stufe = +z0.stufe || 0, inStufe = ps.filter(r => +(r.z || {}).stufe === stufe && !(r.z || {}).abgebrochen);
      const pkt = z => +(z.punkte != null ? z.punkte : z.sterne) || 0, bereitZ = z => z.bereit != null ? !!z.bereit : z.punkte != null ? z.punkte >= KS_ZIEL && (+z.hilfe || 0) <= 3 : (+z.sterne || 0) >= KS_ZIEL;
      const best = inStufe.reduce((a, r) => Math.max(a, pkt(r.z || {})), 0), geschafft = inStufe.some(r => bereitZ(r.z || {})), von = (inStufe[0] && (inStufe[0].z || {}).anzahl) || z0.anzahl || 0;
      const punkte = '<span class="ku-dots" aria-label="Stufe ' + stufe + ' von 4">' + [1, 2, 3, 4].map(n => '<i class="' + (n < stufe ? 'ok' : n === stufe ? 'on' : '') + '"></i>').join('') + '</span>';
      return { zuletzt: ps[0].t, html: '<div class="ku-ort"><span>Stufe ' + stufe + ' von 4 ' + punkte + '</span><b>' + esc(KS_STUFEN[stufe] || '–') + '</b></div>'
        + (inStufe.length ? zeile('Bestwert', best + (von ? ' von ' + von : '') + ' Punkte') + balken(best, von || 10) : zeile('Bestwert', 'noch keine fertige Partie'))
        + (geschafft && stufe < 4 ? '<p class="ku-hint ok">' + ic('check') + ' Stufe geschafft – bereit für Stufe ' + (stufe + 1) + '</p>' : '')
        + zeile('Partien', ps.length) };
    },
    'vorzeichen-labor': d => {
      const ps = d.acts.filter(r => r.g === 'vorzeichen-labor').sort((a, b) => b.t - a.t);
      if (!ps.length) return null;
      const z0 = ps[0].z || {}, stufe = +z0.stufe || 0, inStufe = ps.filter(r => +(r.z || {}).stufe === stufe && !(r.z || {}).abgebrochen);
      const bereitZ = z => z.bereit != null ? !!z.bereit : (+z.punkte || 0) >= 7 && (+z.hilfe || 0) <= 3;
      const best = inStufe.reduce((a, r) => Math.max(a, +(r.z || {}).punkte || 0), 0), geschafft = inStufe.some(r => bereitZ(r.z || {})), von = (inStufe[0] && (inStufe[0].z || {}).anzahl) || z0.anzahl || 0;
      const punkte = '<span class="ku-dots" aria-label="Stufe ' + stufe + ' von 4">' + [1, 2, 3, 4, 5].map(n => '<i class="' + (n < stufe ? 'ok' : n === stufe ? 'on' : '') + '"></i>').join('') + '</span>';
      return { zuletzt: ps[0].t, html: '<div class="ku-ort"><span>Stufe ' + stufe + ' von 5 ' + punkte + '</span><b>' + esc(RL_STUFEN[stufe] || '–') + '</b></div>'
        + (inStufe.length ? zeile('Bestwert', best + (von ? ' von ' + von : '') + ' Punkte') + balken(best, von || 10) : zeile('Bestwert', 'noch keine fertige Runde'))
        + (geschafft && stufe < 5 ? '<p class="ku-hint ok">' + ic('check') + ' Stufe geschafft – bereit für Stufe ' + (stufe + 1) + '</p>' : '')
        + zeile('Runden', ps.length) };
    },
    'prozent-laden': d => {
      const alle = d.acts.filter(r => r.g === 'prozent-laden').sort((a, b) => b.t - a.t), BA = window.PLAuswertung, vg = d.vorgabePL;
      const vgZeile = vg ? '<p class="ku-hint">' + ic('gear') + ' Vorgabe der Lehrkraft: ' + esc(BA ? (BA.vgText ? BA.vgText(vg) : BA.zahlenText(vg.zahlen)) : '') + '</p>' : '';
      const ps = alle.filter(r => !['laden', 'werkstatt'].includes((r.z || {}).ort));   // Stufen nur aus Abteilungen (und alten Runden)
      const ort0 = alle[0] && (alle[0].z || {}), ortZeile = ort0 && ort0.ort ? zeile('Zuletzt', ort0.ort === 'laden' ? 'Schicht im Laden' : ort0.ort === 'werkstatt' ? 'Werkstatt, Station ' + (ort0.station || '') : 'Abteilung ' + (ort0.bereich || '') + ', Stufe ' + (ort0.stufe || '')) : '';
      if (!ps.length && alle.length) return { zuletzt: alle[0].t, html: ortZeile + zeile('Runden', alle.filter(r => (r.z || {}).ort !== 'werkstatt').length) + vgZeile };
      if (!ps.length) return null;
      const z0 = ps[0].z || {}, stufe = +z0.stufe || 0, inStufe = ps.filter(r => +(r.z || {}).stufe === stufe && (r.z || {}).bereich === z0.bereich && !(r.z || {}).abgebrochen);
      const bereitZ = z => z.bereit != null ? !!z.bereit : (+z.punkte || 0) >= 7 && (+z.hilfe || 0) <= 3;
      const best = inStufe.reduce((a, r) => Math.max(a, +(r.z || {}).punkte || 0), 0), geschafft = inStufe.some(r => bereitZ(r.z || {})), von = (inStufe[0] && (inStufe[0].z || {}).anzahl) || z0.anzahl || 0;
      const punkte = '<span class="ku-dots" aria-label="Stufe ' + stufe + ' von 4">' + [1, 2, 3, 4].map(n => '<i class="' + (n < stufe ? 'ok' : n === stufe ? 'on' : '') + '"></i>').join('') + '</span>';
      const BN = BA && (BA.BEREICHE_ALLE || BA.BEREICHE);
      return { zuletzt: ps[0].t, html: '<div class="ku-ort"><span>Stufe ' + stufe + ' von 4 ' + punkte + '</span><b>' + esc((BA && BA.STUFEN[stufe]) || '–') + (z0.bereich && BN && BN[z0.bereich] ? ' · gesucht: ' + esc(BN[z0.bereich]) : '') + '</b></div>'
        + (inStufe.length ? zeile('Bestwert', best + (von ? ' von ' + von : '') + ' Punkte') + balken(best, von || 10) : zeile('Bestwert', 'noch keine fertige Runde'))
        + (geschafft && stufe < 4 ? '<p class="ku-hint ok">' + ic('check') + ' Stufe geschafft – bereit für Stufe ' + (stufe + 1) + '</p>' : '')
        + ortZeile + zeile('Runden', alle.filter(r => (r.z || {}).ort !== 'werkstatt').length) + vgZeile };
    },
    'bruch-pizzeria': d => {
      const ps = d.acts.filter(r => r.g === 'bruch-pizzeria').sort((a, b) => b.t - a.t), BA = window.BPAuswertung, vg = d.vorgabeBP;
      if (!ps.length || !BA) return ps.length ? standAllgemein(d, 'bruch-pizzeria') : null;
      const a = BA.auswerten(ps), l = a.letzte || { b: 0, s: 0 }, key = l.b + '-' + l.s, n = BA.anzahl(l.b), g = BA.geschafft(a);
      const punkte = l.b >= 1 && l.b <= 6 ? '<span class="ku-dots" aria-label="Stufe ' + l.s + ' von ' + n + '">' + Array.from({ length: n }, (_, i) => '<i class="' + (a.bereit[l.b + '-' + (i + 1)] ? 'ok' : i + 1 === l.s ? 'on' : '') + '"></i>').join('') + '</span>' : '';
      return { zuletzt: ps[0].t, html: '<div class="ku-ort"><span>' + (l.b === 0 ? 'Pizzeria-Dienst (alt)' : 'Bereich ' + l.b + ' · Stufe ' + l.s + ' von ' + n + ' ' + punkte) + '</span><b>' + esc(BA.stufeName(l.b, l.s)) + '</b></div>'
        + (l.b !== 0 ? (a.best[key] != null ? zeile('Bestwert', a.best[key] + ' von 10 Punkten') + balken(a.best[key], 10) : zeile('Bestwert', 'noch keine fertige Runde')) : '')
        + (l.b !== 0 && a.bereit[key] && l.s < n ? '<p class="ku-hint ok">' + ic('check') + ' Stufe geschafft – bereit für Stufe ' + (l.s + 1) + '</p>' : '')
        + zeile('Geschaffte Stufen', g + ' von ' + BA.STUFEN_GESAMT) + zeile('Runden', ps.length)
        + (vg ? '<p class="ku-hint">' + ic('gear') + ' Vorgabe der Lehrkraft: ' + esc(BA.vgText(vg)) + '</p>' : '') };
    },
    rechentrainer: d => {
      const rs = d.acts.filter(r => r.g === 'rechentrainer').sort((a, b) => b.t - a.t);
      if (!rs.length) return null;
      const z0 = rs[0].z || {}, letzte = rs.slice(0, 5);
      let auf = 0, ohne = 0; letzte.forEach(r => ((r.z || {}).liste || []).forEach(t => { auf++; if (!t.fehler) ohne++; }));
      const vg = d.vorgabe;
      return { zuletzt: rs[0].t, html: '<div class="ku-ort"><span>' + (z0.version === 'frei' ? 'Frei rechnen' : 'Geführt mit Strategie') + '</span><b>' + esc(UZ_ART[z0.rechenart] || '–') + ' bis ' + esc(z0.zahlenraum || '–') + '</b>' + (z0.aufgaben === 'gemischt' ? '<em>auch Aufgaben ohne Übergang</em>' : '') + '</div>'
        + (auf ? zeile('Ohne Fehler', ohne + ' von ' + auf) + balken(ohne, auf) + '<p class="ku-hint">Aufgaben der letzten ' + (letzte.length === 1 ? 'Runde' : letzte.length + ' Runden') + '</p>' : '')
        + zeile('Runden', d.sync.rechentrainer && d.sync.rechentrainer.runden || rs.length)
        + (vg ? '<p class="ku-hint">' + ic('gear') + ' Vorgabe der Lehrkraft aktiv' + (vg.frei ? ' (mit freier Auswahl)' : '') + '</p>' : '') };
    }
  };
  // für Spiele ohne eigene Darstellung: nur, was das Spiel selbst gemeldet hat
  function standAllgemein(d, id) {
    const g = d.sync[id]; if (!g || !g.runden) { const n = d.acts.filter(r => r.g === id).length; return n ? { zuletzt: Math.max(...d.acts.filter(r => r.g === id).map(r => r.t || 0)), html: zeile('Runden', n) } : null; }
    const a = (+g.richtig || 0) + (+g.falsch || 0);
    return { zuletzt: g.lastRound, html: zeile('Runden', g.runden) + (a ? zeile('Richtig', Math.round(g.richtig / a * 100) + ' %') + balken(+g.richtig || 0, a) : '') };
  }
  async function kindDaten(k) {
    const T = C.K.T, st = Object.values(T.students || {}).find(x => x.code === k.code) || null;
    const [sy, acts] = await Promise.all([C.readSync(k.code), C.readActs(k.code, Date.now() - 365 * DAYMS).catch(() => ({}))]);
    const V = C.plat(T).vorgaben || {}, rt = V.rechentrainer || {}, pl = V['prozent-laden'] || {}, bp = V['bruch-pizzeria'] || {};
    return { sync: (sy && sy.games) || {}, acts: Object.values(acts || {}).filter(r => r && typeof r === 'object'), monster: st, vorgabe: (rt.kinder && rt.kinder[k.code]) || rt.klasse || null, vorgabePL: (pl.kinder && pl.kinder[k.code]) || pl.klasse || null, vorgabeBP: (bp.kinder && bp.kinder[k.code]) || bp.klasse || null };
  }
  /* Schwierigkeit im MuDiverse – je Kind, nur hier einstellbar (Vorgabe 'mudi-arena': {stufe, t}); das Kind sieht sie nicht */
  const MM_DIFF = [
    ['leicht', 'Leicht', 'Bosse mit weniger Leben, mehr reine Malaufgaben, Blitz-Stern leichter. Karten-Boosts wirken etwas stärker.'],
    ['mittel', 'Mittel', 'Standard. Karten-Boosts helfen, ersetzen aber nicht das Rechnen.'],
    ['schwer', 'Schwer', 'Bosse mit mehr Leben, öfter Teilen und Lückenaufgaben, Sterne nur durch eigene Leistung – Karten wirken kaum.']];
  const mmStufe = (T, code) => { const V = (C.plat(T).vorgaben || {})['mudi-arena'] || {}, v = (V.kinder && V.kinder[code]) || V.klasse || null; return v && MM_DIFF.some(x => x[0] === v.stufe) ? v.stufe : 'mittel'; };
  function mmDiffHTML(k) {
    const cur = mmStufe(C.K.T, k.code), info = MM_DIFF.find(x => x[0] === cur);
    return '<div class="ku-diff"><span class="ku-diff-l">' + ic('gear') + ' Schwierigkeit</span><div class="ku-seg" role="group" aria-label="Schwierigkeit für ' + esc(k.name) + '">'
      + MM_DIFF.map(([id, n]) => '<button type="button" data-ku-diff="' + id + '" aria-pressed="' + (id === cur) + '"' + (id === cur ? ' class="on"' : '') + '>' + n + '</button>').join('') + '</div>'
      + '<p class="ku-hint">' + esc(info[2]) + ' Nur für ' + esc(k.name) + ', für das Kind nicht sichtbar.</p></div>';
  }
  function kachel(s, k, frei, d) {
    const T = C.K.T, abw = kindAbw(T, k.code)[s.id] !== undefined, pausiert = !s.aktiv;
    const kopf = '<div class="ku-k"><span class="ku-sym" aria-hidden="true">' + s.symbol + '</span><div class="ku-t"><b>' + esc(s.kurz) + '</b><span>' + esc(s.zweck) + '</span></div>'
      + (frei ? '<span class="dbtag ok">' + ic('unlock') + ' frei</span>' : '<span class="ku-lock" title="gesperrt">' + ic('lock') + '</span>') + '</div>';
    let body;
    if (!frei) body = '<div class="ku-zu">' + ic('lock') + '<b>Gesperrt</b><span>' + esc(k.name) + ' sieht dieses Spiel nicht.</span></div>';
    else if (!d) body = '<div class="ku-leer">' + ic('hourglass') + ' Lade Spielstand …</div>';
    else if (d.fehler) body = '<div class="ku-leer">⚠️ Spielstand nicht erreichbar.</div>';
    else { let r = null; try { r = (STAND[s.id] || (x => standAllgemein(x, s.id)))(d); } catch (e) { r = null; }
      let lz = ''; try { const A = window.Lernstand && r ? window.Lernstand.analyse(s.id, d) : null; if (A && A.lernerfolg) lz = '<div class="ku-lern"><span>' + ic('light-bulb') + ' Lernerfolg</span><b>' + esc(A.lernerfolg.wert) + '</b>' + (A.ueben && A.ueben.length ? '<em>' + A.ueben.length + '× üben</em>' : '') + '</div>'; } catch (e) { lz = ''; }
      body = r ? r.html + lz + '<div class="ku-f">' + ic('calendar') + (r.zuletzt ? ' zuletzt gespielt ' + fmtWann(r.zuletzt) : ' noch keine Runde gemeldet') + '</div>'
        : '<div class="ku-leer">' + ic('play') + ' Noch nicht gespielt</div>'; }
    const aktion = '<div class="ku-a">' + (pausiert ? '<span class="dbtag warn">in der Verwaltung pausiert</span>' : '')
      + (abw ? '<span class="ku-abw" title="Weicht von der Freigabe der Klasse ab">nur für ' + esc(k.name) + '</span>' : '')
      + '<button class="tbtn' + (frei ? ' danger' : '') + '" data-ku-frei="' + esc(s.id) + '">' + ic(frei ? 'lock' : 'unlock') + '<span>' + (frei ? 'Sperren' : 'Freischalten') + '</span></button>'
      + (frei && d && !d.fehler && window.Lernstand ? '<button class="tbtn ku-ls" data-ku-ls="' + esc(s.id) + '">' + ic('graph') + '<span>Lernstand ansehen</span></button>' : '') + '</div>';
    return '<section class="ku-card' + (frei ? '' : ' zu') + '">' + kopf + '<div class="ku-b">' + body + '</div>' + (frei && s.id === 'mudi-arena' ? mmDiffHTML(k) : '') + aktion + '</section>';
  }
  /* Lernstand eines Kindes in einem Spiel (Detail im Pop-up) – Spielfortschritt und Lernerfolg getrennt */
  function lernstandHTML(k, s, d) {
    const kopf = '<div class="ku-head"><button class="ku-x" data-ku-zurueck aria-label="Zurück zur Übersicht">' + ic('chevron-right', 'flip') + '</button><span class="ku-sym" aria-hidden="true">' + s.symbol + '</span><div><h2>' + esc(s.kurz) + ' · Lernstand</h2><p>' + esc(k.name) + ' · ' + esc(C.fmtCode(k.code)) + '</p></div><button class="ku-x" data-m="close" aria-label="Schließen">' + ic('x') + '</button></div>';
    if (!d) return kopf + '<div class="ku-leer">' + ic('hourglass') + ' Lade …</div>';
    let A = null; try { A = window.Lernstand.analyse(s.id, d); } catch (e) { A = { fehler: true }; }
    if (!A) return kopf + '<div class="ls-leer">' + ic('play') + '<b>Noch nicht gespielt</b><span>Sobald ' + esc(k.name) + ' Runden spielt, erscheint hier der Lernstand.</span></div>' + (s.auswertung ? '<div class="ls-fuss"><button class="tbtn" data-ku-aus="' + esc(s.id) + '">' + ic('link-external') + '<span>Seite des Kindes im Spiel</span></button></div>' : '');
    if (A.fehler) return kopf + '<div class="ls-leer">⚠️ Die Daten konnten nicht ausgewertet werden.</div>';
    const box = (cls, icon, titel, o, unten) => !o ? '' : '<section class="ls-box ' + cls + '"><h3>' + ic(icon) + ' ' + titel + '</h3><b class="ls-wert">' + esc(o.wert) + '</b>'
      + (o.anteil != null ? balken(o.anteil, 1) : '') + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + (unten || '') + '</section>';
    const liste = (titel, xs, leer) => xs && xs.length ? '<div class="ls-abs"><span>' + titel + '</span><ul>' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : (leer ? '<div class="ls-abs"><span>' + titel + '</span><p>' + leer + '</p></div>' : '');
    const f = A.fortschritt;
    const fUnten = f ? (f.aktuell ? '<p class="ls-akt">' + ic('location') + ' Gerade: ' + esc(f.aktuell) + '</p>' : '') + liste('Abgeschlossen', f.abgeschlossen, 'noch nichts') + liste('Noch offen', f.offen) : '';
    const spalte = (cls, titel, xs, leer) => '<div class="ls-sp ' + cls + '"><h4>' + titel + ' <small>' + (xs.length || '') + '</small></h4>' + (xs.length ? '<ul>' + xs.map(x => '<li' + (x.typ ? ' class="typ"' : x.aufg ? ' class="aufg"' : '') + '><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></li>').join('') + '</ul>' : '<p>' + leer + '</p>') + '</div>';
    const V = A.verlauf, maxR = V ? Math.max(1, ...V.wochen.map(w => w.runden)) : 1;
    const verlaufHTML = V && !V.leer ? '<section class="ls-verlauf"><h3>' + ic('graph') + ' Verlauf der letzten 8 Wochen</h3><div class="ls-bars" role="img" aria-label="Trefferquote je Woche">'
      + V.wochen.map((w, i) => '<div class="ls-bw" title="' + (i === V.wochen.length - 1 ? 'Diese Woche' : 'Vor ' + (V.wochen.length - 1 - i) + (V.wochen.length - 1 - i === 1 ? ' Woche' : ' Wochen')) + ': ' + w.runden + ' Runden' + (w.quote != null ? ', ' + Math.round(w.quote * 100) + ' % richtig' : w.runden ? ', zu wenige Antworten für eine Quote' : '') + '">'
        + '<div class="ls-bq">' + (w.quote != null ? '<i style="height:' + Math.max(4, Math.round(w.quote * 100)) + '%"></i><em>' + Math.round(w.quote * 100) + '</em>' : w.runden ? '<i class="wenig" style="height:4%"></i>' : '') + '</div>'
        + '<span class="ls-br" style="opacity:' + (w.runden ? .45 + .55 * w.runden / maxR : .25) + '">' + (w.runden || '·') + '</span></div>').join('')
      + '</div><p class="ls-vlegende">Balken: Trefferquote in % (ab ' + window.Lernstand.MIN_WOCHE + ' Antworten pro Woche) · Zahl darunter: Runden</p>' + (V.satz ? '<p class="ls-satz">' + esc(V.satz) + '</p>' : '') + '</section>' : '';
    if (A.ohne) return kopf + '<div class="ls-leer">' + ic('info') + '<span>' + esc(A.ohne) + '</span></div>' + verlaufHTML;
    const inArbeit = A.inArbeit && A.inArbeit.length ? '<p class="ls-arbeit"><b>In Arbeit:</b> ' + A.inArbeit.map(x => '<span title="' + esc(x.s) + '">' + esc(x.t) + '</span>').join(', ') + ' <small>(teilweise sicher – Details beim Antippen)</small></p>' : '';
    return kopf
      + '<div class="ls-zwei">' + box('spiel', 'rocket', 'Spielfortschritt', f, fUnten) + box('lern', 'light-bulb', 'Lernerfolg', A.lernerfolg, '') + '</div>'
      + (A.hinweis ? '<p class="ls-hinweis">' + ic('alert') + ' ' + esc(A.hinweis) + '</p>' : '')
      + '<div class="ls-drei">' + spalte('gut', 'Stärken', A.staerken, 'Noch keine – dafür braucht es mehr sicher gelöste Aufgaben.') + spalte('ueben', 'Weiter üben', A.ueben, 'Nichts Auffälliges.') + spalte('offen', 'Noch offen', A.offen, 'Alles schon bearbeitet.') + '</div>'
      + inArbeit + verlaufHTML
      + '<p class="ls-grund">' + ic('info') + ' ' + esc([A.grundlage ? 'Grundlage: ' + A.grundlage : '', A.legende, A.quelle].filter(Boolean).join(' · ')) + '</p>'
      + (s.auswertung ? '<div class="ls-fuss"><button class="tbtn" data-ku-aus="' + esc(s.id) + '">' + ic('link-external') + '<span>Ausführliche Auswertung im Spiel</span></button></div>' : '');
  }
  /* ---------- Seite eines Kindes (V6): #/lehrkraft/kind/<Code> ----------
     Überblick aller Spiele (Stand, Freigabe, MuDiverse-Schwierigkeit) und ein Reiter je Spiel mit dem Lernstand.
     Die Kind-Seiten in den Spielen bleiben als „Ausführliche Auswertung“. Druck für das Elterngespräch. */
  // Gemeinsame Aktionen: Schwierigkeit, Freigabe, Ausführliche Auswertung. true = erledigt.
  async function kuAktion(e, k, wurzel, neu) {
      const df = e.target.closest('[data-ku-diff]');
      if (df) {
        const stufe = df.dataset.kuDiff; if (stufe === mmStufe(C.K.T, k.code)) return true;
        wurzel.querySelectorAll('[data-ku-diff]').forEach(b => { b.disabled = true; });
        let soll = null;
        try {
          await C.updateClass(T => {
            const P = C.plat(T); P.vorgaben = P.vorgaben && typeof P.vorgaben === 'object' ? P.vorgaben : {};
            const V = P.vorgaben['mudi-arena'] = P.vorgaben['mudi-arena'] || {}; V.kinder = V.kinder && typeof V.kinder === 'object' ? V.kinder : {};
            if (stufe === 'mittel' && !V.klasse) delete V.kinder[k.code]; else V.kinder[k.code] = { stufe, t: Date.now() };   // Mittel = Standard → kein Eintrag nötig
            soll = V.kinder[k.code] || V.klasse || null;
            C.protokollRein(T, [{ art: 'info', code: k.code, text: 'MuDiverse-Schwierigkeit für ' + k.name + ': ' + MM_DIFF.find(x => x[0] === stufe)[1] }]);
          });
          let ok = true; try { await C.sendVorgabe(k.code, 'mudi-arena', soll); } catch (err) { ok = false; }
          neu(); toast(ok ? '✔ Schwierigkeit für ' + k.name + ': ' + MM_DIFF.find(x => x[0] === stufe)[1] : '⚠️ Gespeichert – wird übertragen, sobald die Verbindung klappt.');
        } catch (err) { fehlerToast(err); neu(); }
        return true;
      }
      const f = e.target.closest('[data-ku-frei]'), a = e.target.closest('[data-ku-aus]');
      if (a) { const s = spiel(a.dataset.kuAus); if (!s) return true; location.href = s.auswertungKind ? s.auswertungKind + encodeURIComponent(k.code) : s.auswertung; return; }
      if (!f) return false;
      const id = f.dataset.kuFrei, jetzt = freigeschaltetFuer(C.K.T, k.code).includes(id); f.disabled = true;
      try {
        await C.updateClass(T => {
          const P = C.plat(T); P.kindSpiele = P.kindSpiele && typeof P.kindSpiele === 'object' ? P.kindSpiele : {};
          const a2 = P.kindSpiele[k.code] = P.kindSpiele[k.code] || {};
          if (freigeschaltet(T).includes(id) === !jetzt) delete a2[id]; else a2[id] = !jetzt;   // gleich wie Klasse → keine Abweichung
          if (!Object.keys(a2).length) delete P.kindSpiele[k.code];
          C.protokollRein(T, [{ art: 'info', code: k.code, text: (spiel(id) || {}).kurz + ' für ' + k.name + (jetzt ? ' gesperrt' : ' freigeschaltet') }]);
        });
        let ok = true; try { await C.sendPlatform(k.code, pfFuer(C.K.T, k.code)); } catch (err) { ok = false; }
        neu(); toast(ok ? '✔ ' + (spiel(id) || {}).kurz + (jetzt ? ' gesperrt' : ' freigeschaltet') + ' für ' + k.name : '⚠️ Gespeichert – wird übertragen, sobald die Verbindung klappt.');
      } catch (err) { fehlerToast(err); neu(); }
      return true;
  }
  const kindSpieleListe = (k, d) => { const frei = freigeschaltetFuer(C.K.T, k.code);
    return spiele().filter(s => s.bereit && (frei.includes(s.id) || (d && !d.fehler && (() => { try { return !!(STAND[s.id] || (x => standAllgemein(x, s.id)))(d); } catch (e) { return false; } })()))); };
  // Druck für das Elterngespräch: Kopf mit Datum, Stand aller Spiele und der Lernstand je gespieltem Spiel – ohne Knöpfe

  /* ----- Anmelde-Codes drucken -----
     Eigene Druckansicht (A4 hoch): 10 Karten je Seite (2 × 5, je 95 × 55 mm) mit gestrichelten Schnittlinien.
     Jede Karte: Klasse, Name, Code groß, zwei kurze Schritte, QR-Code (öffnet die Plattform und meldet direkt an).
     Es werden nur vorhandene Codes gezeigt – nichts wird neu erzeugt oder gespeichert. */
  const PRO_SEITE = 10;
  const plattformAdresse = () => location.origin + location.pathname.replace(/[^/]*$/, '');
  const adresseKurz = () => plattformAdresse().replace(/^https?:\/\//, '').replace(/\/$/, '');
  function qrSvg(text) {
    if (typeof window.qrcode !== 'function') return '';
    try {
      const q = window.qrcode(0, 'M'); q.addData(text); q.make();
      const n = q.getModuleCount(); let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
      return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#151927"/></svg>';
    } catch (e) { return ''; }
  }
  function codeKarte(k, mitQr) {
    const T = C.K.T, code = k.code, adr = adresseKurz();
    const logo = LOGO.replace(/<defs>.*?<\/defs>/, '').replace('url(#pflg)', '#5a48d6');   // einfarbig: Verlauf wäre im Druck unsichtbar
    const lang = String(k.name).length > 16 ? ' lang' : String(k.name).length > 11 ? ' mittel' : '';
    return '<div class="pd-karte"><div class="pd-k-kopf"><span class="pd-logo">' + logo + '</span><span>Lernplattform</span><em>Klasse ' + esc(T.className) + '</em></div>'
      + '<div class="pd-k-mitte"><div class="pd-k-links"><b class="pd-name' + lang + '">' + esc(k.name) + '</b>'
      + '<div class="pd-code" aria-label="Code ' + esc(C.fmtCode(code)) + '"><span>' + esc(code.slice(0, 4)) + '</span><i>–</i><span>' + esc(code.slice(4)) + '</span></div>'
      + '<ol class="pd-schritte"><li>Öffne <b>' + esc(adr) + '</b></li><li>Tippe deinen Code ein' + (mitQr ? ' – oder scanne den QR-Code' : '') + '.</li></ol></div>'
      + (mitQr ? '<div class="pd-qr">' + qrSvg(plattformAdresse() + '#/code/' + code) + '<span>Scannen und loslegen</span></div>' : '') + '</div>'
      + '<div class="pd-k-fuss">Bewahre deinen Code gut auf. Er gehört nur dir.</div></div>';
  }
  function codesDrucken(nurCode) {
    if (C.K && !nurCode) lsSet('zr_druck:' + C.K.id, true);   // für „Erste Schritte“
    const alle = kinder().filter(k => k.code);
    if (!alle.length) { toast('Noch kein Kind mit Code.'); return; }
    const alt = document.getElementById('druckansicht'); if (alt) alt.remove();
    const box = document.createElement('div'); box.id = 'druckansicht'; box.className = 'pd';
    let wer = nurCode && alle.some(k => k.code === nurCode) ? nurCode : 'alle', mitQr = lsGet('pf_druck_qr', true) !== false;
    const seiten = () => {
      const liste = wer === 'alle' ? alle : alle.filter(k => k.code === wer), blaetter = [];
      for (let i = 0; i < liste.length; i += PRO_SEITE) blaetter.push(liste.slice(i, i + PRO_SEITE));
      return blaetter.map((b, i) => '<section class="pd-blatt" aria-label="Seite ' + (i + 1) + '"><div class="pd-raster">' + b.map(k => codeKarte(k, mitQr)).join('') + '</div><div class="pd-seitenfuss">✂ Entlang der gestrichelten Linien ausschneiden · Seite ' + (i + 1) + ' von ' + blaetter.length + '</div></section>').join('');
    };
    const anzahl = () => wer === 'alle' ? alle.length : 1;
    box.innerHTML = '<div class="pd-leiste" role="toolbar" aria-label="Druckansicht"><div class="pd-titel"><b>Anmelde-Codes drucken</b><span id="pdInfo"></span></div>'
      + '<label class="pd-feld">Kinder <select id="pdWer" class="tinput"><option value="alle">Alle Kinder (' + alle.length + ')</option>' + alle.map(k => '<option value="' + esc(k.code) + '"' + (k.code === wer ? ' selected' : '') + '>' + esc(k.name) + '</option>').join('') + '</select></label>'
      + '<label class="pd-feld pd-check"><input type="checkbox" id="pdQr"' + (mitQr ? ' checked' : '') + '> QR-Code</label>'
      + '<button class="tbtn primary" id="pdDruck">' + ic('file') + '<span>Drucken</span></button><button class="tbtn" id="pdZu">' + ic('x') + '<span>Schließen</span></button></div>'
      + '<div class="pd-vorschau"><div class="pd-seiten" id="pdSeiten"></div></div>';
    document.body.appendChild(box); document.body.classList.add('pd-an');
    const passen = () => { const v = box.querySelector('.pd-vorschau'), sp = box.querySelector('#pdSeiten'); if (!v || !sp) return; const w = 210 * 96 / 25.4 + 32; sp.style.zoom = String(Math.min(1, (v.clientWidth - 8) / w)); };
    const zeigen = () => { box.querySelector('#pdSeiten').innerHTML = seiten(); const n = anzahl(), s2 = Math.ceil(n / PRO_SEITE); box.querySelector('#pdInfo').textContent = n + (n === 1 ? ' Karte' : ' Karten') + ' · ' + s2 + (s2 === 1 ? ' Seite' : ' Seiten') + ' A4'; passen(); };
    const zu = () => { box.remove(); document.body.classList.remove('pd-an'); window.removeEventListener('resize', passen); document.removeEventListener('keydown', esc2); };
    const esc2 = e => { if (e.key === 'Escape') zu(); };
    box.querySelector('#pdWer').addEventListener('change', e => { wer = e.target.value; zeigen(); });
    box.querySelector('#pdQr').addEventListener('change', e => { mitQr = e.target.checked; lsSet('pf_druck_qr', mitQr); zeigen(); });
    box.querySelector('#pdDruck').addEventListener('click', () => { const z = box.querySelector('#pdSeiten'); const alt2 = z.style.zoom; z.style.zoom = ''; setTimeout(() => { window.print(); z.style.zoom = alt2; }, 30); });
    box.querySelector('#pdZu').addEventListener('click', zu);
    window.addEventListener('resize', passen); document.addEventListener('keydown', esc2);
    zeigen();
  }

  /* Abgleich mit den Spielen: Stand, Fehler je Kind, Protokoll */
  // Abgleich mit den Spielen: im Alltag nur ein Etikett; Erklärung, Fehler, Knopf und Protokoll aufklappbar.
  // Bei Problemen ist der Bereich von selbst aufgeklappt.
  function syncPanel(ks, S) {
    const P = C.plat(C.K.T), prot = Array.isArray(P.protokoll) ? P.protokoll.slice(0, 15) : [];
    const fehlerKinder = S && S.kinder ? ks.filter(k => k.code && S.kinder[k.code] && S.kinder[k.code].probleme.length) : [];
    const ohne = ks.filter(k => !k.code);
    const warten = S && S.kinder ? ks.filter(k => k.code && S.kinder[k.code] && S.kinder[k.code].status === 'wartet') : [];
    const nichtMoeglich = S && S.fehler < 0, probleme = fehlerKinder.length + ohne.length + (nichtMoeglich ? 1 : 0);
    const zeit = S && S.at ? ' · Stand ' + new Date(S.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' : '';
    const etikett = L.syncLaeuft ? tag('off', 'Abgleich läuft …')
      : !S ? tag('off', 'noch nicht abgeglichen')
      : nichtMoeglich ? tag('bad', 'Abgleich nicht möglich')
      : probleme ? tag('warn', probleme + (probleme === 1 ? ' Problem' : ' Probleme'))
      : warten.length ? tag('warn', warten.length + (warten.length === 1 ? ' Kind wartet' : ' Kinder warten') + ' auf das MuDiverse')
      : tag('ok', 'alles abgeglichen');
    const inhalt = (nichtMoeglich ? '<p>' + ic('alert') + ' <b>Abgleich nicht möglich:</b> ' + esc(S.text || '') + '</p>' : '')
      + (S && !nichtMoeglich ? '<p class="dbmuted">' + (S.anzahl - S.fehler) + ' von ' + S.anzahl + ' Kindern ohne Fehler' + (S.bruecke ? ' · MuDiverse: ' + esc(S.bruecke) : '') + '</p>' : '')
      + (fehlerKinder.length ? '<h3 class="pf-h3">' + ic('alert') + ' Fehler</h3><ul class="pf-list">' + fehlerKinder.map(k => '<li><b>' + esc(k.name) + '</b> (' + esc(C.fmtCode(k.code)) + '): ' + S.kinder[k.code].probleme.map(esc).join(' · ') + '</li>').join('') + '</ul>' : '')
      + (warten.length ? '<p>' + ic('hourglass') + ' <b>MuDiverse folgt:</b> ' + warten.map(k => esc(k.name)).join(', ') + ' – noch nicht in der Klassenliste des MuDiverse. „Jetzt abgleichen“ versucht es erneut; sonst einmal die <button class="dblink" data-oeffnen="mudi-arena">MuDiverse-Auswertung öffnen</button>.</p>' : '')
      + (ohne.length ? '<p>' + ic('alert') + ' <b>Ohne Anmelde-Code:</b> ' + ohne.map(k => esc(k.name)).join(', ') + ' – diese Kinder stammen aus einer alten Monster-Klassenliste und können sich nicht anmelden.</p>' : '')
      + '<p class="dbmuted">Die Plattform ist die zentrale Stelle für die Kinder. Neue Kinder können sich sofort mit ihrem Code anmelden und stehen gleich auch in der Klassenliste des MuDiverse. Namen, Freigaben, Auftrag und Vorgaben gleicht die Plattform bei jeder Anmeldung ab und repariert, was fehlt.</p>'
      + '<div class="tbtnrow"><button class="tbtn" id="abgleich"' + (L.syncLaeuft ? ' disabled' : '') + '>' + ic('sync') + '<span>Jetzt abgleichen</span></button></div>'
      + (prot.length ? '<details class="pf-prot"><summary>Protokoll (' + prot.length + ' neueste Einträge)</summary><ul class="pf-list">' + prot.map(e => '<li class="' + esc(e.art) + '"><span class="dbmuted">' + new Date(e.t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</span> ' + (e.art === 'fehler' ? ic('alert') + ' ' : e.art === 'ok' ? ic('check') + ' ' : '') + esc(e.text) + '</li>').join('') + '</ul></details>' : '');
    return '<details class="pf-sync"' + (probleme ? ' open' : '') + '><summary>' + ic('sync') + '<b>Abgleich mit den Spielen</b>' + etikett + '<span class="dbmuted">' + zeit + '</span></summary><div class="pf-sync-in">' + inhalt + '</div></details>';
  }
  // (ohne Knopf seit 30.12.2026, Ansicht bleibt erhalten)
  async function schaufenster() {
    const ks = kinder().filter(k => k.code);
    const ov = document.createElement('div'); ov.className = 'sf'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Monster-Schaufenster');
    ov.innerHTML = '<div class="sf-kopf"><h2>Unsere Monster</h2><span class="sf-klasse">Klasse ' + esc(C.K.T.className) + '</span>'
      + '<button class="sf-k" data-sf="voll" type="button">' + ic('device-desktop') + '<span>Vollbild</span></button><button class="sf-k" data-sf="zu" type="button" aria-label="Schließen">' + ic('x') + '</button></div>'
      + '<div class="sf-raster"><p class="sf-leer">⏳ Die Monster werden geholt …</p></div>';
    document.body.appendChild(ov);
    const zu = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); ov.remove(); document.removeEventListener('keydown', taste); };
    const taste = e => { if (e.key === 'Escape' && !document.fullscreenElement) zu(); };
    document.addEventListener('keydown', taste);
    ov.addEventListener('click', e => { const b = e.target.closest('[data-sf]'); if (!b) return;
      if (b.dataset.sf === 'zu') zu(); else if (ov.requestFullscreen) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else ov.requestFullscreen().catch(() => {}); } });
    const its = {}; let i = 0;
    const arbeiter = async () => { while (i < ks.length) { const k = ks[i++]; try { its[k.code] = await C.cTry('sync/' + k.code + '/it'); } catch (e) { its[k.code] = null; } } };
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    if (!ov.isConnected) return;
    const vorname = n => String(n || '').trim().split(/\s+/)[0] || 'Kind';
    const karten = ks.map(k => { const m = kindMonsterAlt('', { it: its[k.code] }); if (!m) return null; return { k, m }; }).filter(Boolean)
      .sort((a, b) => vorname(a.k.name).localeCompare(vorname(b.k.name), 'de'));
    const r = ov.querySelector('.sf-raster');
    if (!karten.length) { r.innerHTML = '<p class="sf-leer">Noch hat kein Kind ein Monster. Sobald die Kinder spielen, erscheinen ihre Monster hier.</p>'; return; }
    r.innerHTML = karten.map(({ k, m }) => '<figure class="sf-karte"><div class="sf-bild">' + monsterStage({ look: m.look, level: m.level, stage: m.stage, form: m.form, merk: m.merk, blink: true, cls: m.anim ? 'manim-' + m.anim : '', deko: 0 }) + '</div>'
      + '<figcaption><b>' + esc(vorname(k.name)) + '</b><span>Level ' + m.level + '</span></figcaption></figure>').join('');
    const ohne = ks.length - karten.length;
    if (ohne) r.insertAdjacentHTML('beforeend', '<p class="sf-fuss">' + (ohne === 1 ? '1 Kind hat' : ohne + ' Kinder haben') + ' noch kein Monster.</p>');
  }
  function kindNach(key) { return kinder().find(k => k.key === key); }
  /* Monster-Schaufenster (27.12.2026, Wunsch Tobias): Die Lehrkraft zeigt am Beamer die Monster der Klasse, jedes vor
     seiner Kulisse, darunter Vorname und Level. Daten: Kurzprofil sync/<Code>/it (schreibt kern/monster-profil.js),
     liest die Lehrkraft ohnehin. Keine neuen Datenrechte. Kinder ohne Monster-Daten erscheinen nicht. */
  /* ----- Klassenwechsel innerhalb der Schule ----- */
  async function abgebenModal(k) {
    if (!k || !k.code) return;
    let kl; try { kl = await C.schulKlassen(); } catch (e) { toast('⚠️ Die Klassen der Schule konnten nicht geladen werden.'); return; }
    const ziele = Object.keys(kl).filter(id => id !== C.K.id && !kl[id].aufgeloest).map(id => Object.assign({ id }, kl[id]))
      .sort((x, y) => String(y.schuljahr || '').localeCompare(String(x.schuljahr || '')) || String(x.name).localeCompare(String(y.name), 'de', { numeric: true }));
    if (!ziele.length) { toast('An deiner Schule gibt es noch keine andere Klasse auf der Lernplattform.'); return; }
    modal('<h2>' + esc(k.name) + ' in eine andere Klasse</h2><p>' + esc(k.name) + ' (' + esc(C.fmtCode(k.code)) + ') verlässt deine Klasse und erscheint in der neuen Klasse, sobald sie dort geöffnet wird. Der Code und alle Spielstände bleiben.</p>'
      + '<label for="zk">Neue Klasse</label><select id="zk" class="tinput"><option value="">bitte wählen</option>' + ziele.map(z => '<option value="' + esc(z.id) + '">' + esc(z.name) + (z.schuljahr ? ' · ' + esc(z.schuljahr) : '') + (z.leitung ? ' · ' + esc(z.leitung) : '') + '</option>').join('') + '</select>'
      + '<div class="pf-err" id="zf" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Abgeben</button></div>',
      { ok: async m => {
        const id = m.el.querySelector('#zk').value; if (!id) { m.el.querySelector('#zf').textContent = 'Bitte die neue Klasse wählen.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        try { const z = ziele.find(x => x.id === id), r = await C.abgeben([k], z); if (!r.ok) throw new Error('Abgeben hat nicht geklappt. Bitte Internet prüfen.');
          m.close(); if (L.sync) delete L.sync.kinder[k.code]; lkZeigen(); toast('✔ ' + k.name + ' ist jetzt in ' + z.name); }
        catch (e) { m.el.querySelector('#zf').textContent = fehlerMeldung(e); btn.disabled = false; btn.textContent = 'Abgeben'; }
      } });
  }
  async function holenModal() {
    let sk; try { sk = await C.schulKinder(); } catch (e) { toast('⚠️ Das Schulverzeichnis konnte nicht geladen werden.'); return; }
    const hier = new Set(kinder().map(k => k.code).filter(Boolean));
    const liste = Object.keys(sk).filter(c => !hier.has(c) && sk[c].cid !== C.K.id).map(c => Object.assign({ code: c }, sk[c]))
      .sort((x, y) => (!!x.klasse - !!y.klasse) || String(x.klasse || '').localeCompare(String(y.klasse || ''), 'de', { numeric: true }) || String(x.name).localeCompare(String(y.name), 'de'));
    if (!liste.length) { toast('Im Schulverzeichnis gibt es keine Kinder aus anderen Klassen.'); return; }
    const zeile = e => '<label class="pf-sk" data-such="' + esc((e.name + ' ' + e.code + ' ' + C.fmtCode(e.code) + ' ' + (e.klasse || 'ohne Klasse')).toLowerCase()) + '"><input type="checkbox" value="' + esc(e.code) + '"><span class="cl-av" aria-hidden="true">' + initials(e.name) + '</span><span class="cl-nm"><b>' + esc(e.name) + '</b><em>' + esc(C.fmtCode(e.code)) + '</em></span><span class="dbtag ' + (e.klasse ? '' : 'warn') + '">' + esc(e.klasse || (e.abschluss ? 'Abschluss' : 'ohne Klasse')) + '</span></label>';
    modal('<h2>Aus der Schule holen</h2><p>Das Schulverzeichnis zeigt alle Kinder deiner Schule mit Code und Klasse – ohne Lernstände. Gleiche Namen unterscheidest du am Code. Die bisherige Klasse bekommt beim nächsten Öffnen einen Hinweis.</p>'
      + '<input id="skS" class="tinput" placeholder="Name, Code oder Klasse suchen" autocomplete="off"><div class="pf-skl">' + liste.map(zeile).join('') + '</div>'
      + '<div class="pf-err" id="skF" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">In diese Klasse holen</button></div>',
      { ok: async m => {
        const codes = Array.from(m.el.querySelectorAll('.pf-sk input:checked')).map(x => x.value); if (!codes.length) { m.el.querySelector('#skF').textContent = 'Bitte mindestens ein Kind auswählen.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        try { const r = await C.holen(liste.filter(e => codes.includes(e.code))); if (!r.ok) throw new Error('Holen hat nicht geklappt. Bitte Internet prüfen.');
          m.close(); L.daten = null; lkZeigen(); toast('✔ ' + r.liste.map(e => e.name).join(', ') + (r.ok === 1 ? ' ist' : ' sind') + ' jetzt in ' + C.K.name + (r.fehler ? ' · ' + r.fehler + ' nicht geklappt' : '')); abgleichen(true, { pfGewollt: true, bruecke: true }); }
        catch (e) { m.el.querySelector('#skF').textContent = fehlerMeldung(e); btn.disabled = false; btn.textContent = 'In diese Klasse holen'; }
      } });
    $('#skS').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); $$('.pf-sk').forEach(l => { l.style.display = !q || l.dataset.such.includes(q) ? '' : 'none'; }); });
  }
  function kinderNeuModal() {
    modal('<h2>Kinder hinzufügen</h2><p>Ein Name pro Zeile (Vorname oder Spitzname, höchstens 16 Zeichen). Jedes Kind bekommt einen 8-stelligen Code.</p><textarea id="namen" class="tinput" rows="6" placeholder="Mia&#10;Ben&#10;Lena"></textarea><h3 style="margin:14px 0 4px;font-size:1rem">Kinder, die schon einen Code haben</h3><p>Hat ein Kind schon einen 8-stelligen Code (z. B. weil es das MuDiverse schon spielt), trage hier den Code ein – einen pro Zeile. Der Spielstand bleibt erhalten.</p><textarea id="codes" class="tinput" rows="3" placeholder="K7M2-QX4P" autocapitalize="characters" spellcheck="false"></textarea><label class="pf-switch" style="margin-top:10px"><input type="checkbox" id="gleich"> Auch anlegen, wenn es ein Kind mit diesem Namen schon gibt</label><div class="pf-err" id="nfehler"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Anlegen</button></div>',
      { ok: async m => {
        const namen = m.el.querySelector('#namen').value.split(/\n+/).map(C.trimName).filter(Boolean);
        const roh = m.el.querySelector('#codes').value.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean), codes = roh.map(C.normCode);
        const falsch = roh.filter((x, i) => !C.validCode(codes[i]));
        if (falsch.length) { m.el.querySelector('#nfehler').textContent = 'Kein gültiger Code: ' + falsch.join(', ') + ' – ein Code hat 8 Zeichen aus Buchstaben und Ziffern.'; return; }
        if (!namen.length && !codes.length) { m.el.querySelector('#nfehler').textContent = 'Bitte mindestens einen Namen oder Code eingeben.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        try {
          const r = await kinderAnlegen(namen, codes, m.el.querySelector('#gleich').checked); m.close(); L.daten = null; lkZeigen();
          if (r.liste.length) codesZeigen(r.liste, r.doppelt); else toast('✔ Keine neuen Kinder – ' + (r.doppelt.length ? 'schon in der Klasse: ' + r.doppelt.join(', ') : 'alle sind schon in der Klasse.'));
          if (L.tab === 'kinder' || L.tab === 'uebersicht') datenLaden();
          abgleichen(true, { bruecke: true });
        }
        catch (e) { m.el.querySelector('#nfehler').textContent = fehlerMeldung(e); btn.disabled = false; btn.textContent = 'Anlegen'; }
      } });
  }
  /* Kinder anlegen – die Plattform ist die maßgebliche Stelle.
     Ablauf je neuem Kind: freien Code suchen → cmds/<Code> mit Namen schreiben (damit ist der Code in der Cloud
     belegt und das Kind kann sich sofort anmelden) → erst dann in die Klassendaten. So gibt es kein Kind in der
     Klasse, dessen Code in der Cloud fehlt. Doppelte Namen und Codes werden nicht angelegt. */
  async function kinderAnlegen(namen, codes, gleichnamigOk) {
    const vorher = kinder(), vergeben = new Set(vorher.map(k => k.code).filter(Boolean)), namenDa = new Set(vorher.map(k => C.nameKey(k.name)));
    const neu = [], alt = [], fremd = [], doppelt = [], log = [];
    for (const c of Array.from(new Set(codes || []))) {
      if (vergeben.has(c)) { doppelt.push(C.fmtCode(c) + ' (Code schon in der Klasse)'); continue; }
      if (await C.readMoved(c)) { fremd.push(C.fmtCode(c) + ' (wurde geändert)'); continue; }
      const [cmd, nm] = await Promise.all([C.readCmd(c), C.readSaveName(c)]);
      if (!cmd && !nm) { fremd.push(C.fmtCode(c)); continue; }
      vergeben.add(c); alt.push({ name: C.trimName(nm || (cmd && cmd.name) || '') || 'Kind ' + c.slice(0, 4), code: c, created: Date.now(), vorhanden: true });
    }
    if (fremd.length) throw new Error('Diese Codes kenne ich nicht: ' + fremd.join(', ') + '. Bitte prüfen – es wurde noch nichts gespeichert.');
    const gesehen = new Set(), anlegen = [];
    for (const n of namen) {
      const key = C.nameKey(n);
      if (gesehen.has(key) || (!gleichnamigOk && namenDa.has(key))) { doppelt.push(n); continue; }
      gesehen.add(key); anlegen.push(n);
    }
    const pf = pfFuer(C.K.T); let fehler = 0;
    for (const n of anlegen) {
      try {
        const c = await C.freeCode(vergeben); vergeben.add(c);
        await C.sendCmd(c, { name: n, pf });
        neu.push({ name: n, code: c, created: Date.now() });
      } catch (e) { fehler++; log.push({ art: 'fehler', text: 'Kind „' + n + '“ konnte nicht angelegt werden: ' + C.fehlerText(e) }); }
    }
    if (neu.length) log.push({ art: 'ok', text: neu.length + (neu.length === 1 ? ' Kind' : ' Kinder') + ' angelegt: ' + neu.map(k => k.name + ' (' + C.fmtCode(k.code) + ')').join(', ') });
    if (alt.length) log.push({ art: 'ok', text: 'Vorhandene Codes übernommen: ' + alt.map(k => k.name + ' (' + C.fmtCode(k.code) + ')').join(', ') });
    if (doppelt.length) log.push({ art: 'info', text: 'Nicht doppelt angelegt: ' + doppelt.join(', ') });
    if (neu.length || alt.length || log.length) {
      await C.updateClass(T => { const P = C.plat(T); neu.concat(alt).forEach(k => { if (!P.kinder[k.code]) P.kinder[k.code] = k; }); C.protokollRein(T, log); });
    }
    if (C.K.acl && (neu.length || alt.length)) { const r = await C.linkKids(neu.concat(alt).map(k => k.code)); if (r.foreign.length) toast('⚠️ Nicht alle Kinder konnten der Schule zugeordnet werden.'); }
    if (C.K.sid && (neu.length || alt.length)) {   // Schulverzeichnis: Name, Code, Klasse
      const sk = alt.length ? await C.schulKinder().catch(() => ({})) : {};
      for (const k of neu.concat(alt)) { const e = sk[k.code]; try { await C.schulEintrag(k.code, k.name, e && e.cid !== C.K.id ? e.cid : ''); } catch (err) { /* holt der Abgleich nach */ } }
    }
    for (const k of alt) { try { await C.sendPlatform(k.code, pfFuer(C.K.T, k.code)); } catch (e) { /* holt der Abgleich nach */ } }
    if (fehler) toast('⚠️ ' + fehler + (fehler === 1 ? ' Kind konnte' : ' Kinder konnten') + ' nicht angelegt werden. Bitte Internet prüfen – Details im Protokoll.');
    return { liste: neu.concat(alt), doppelt };
  }
  function codesZeigen(list, doppelt) {
    const m0 = modal('<h2>Neue Kinder</h2><p>Gib jedem Kind seinen Code. Die Kinder sind sofort in allen Spielen angemeldet.</p>' + (doppelt && doppelt.length ? '<p class="pf-err">Nicht doppelt angelegt: ' + doppelt.map(esc).join(', ') + '</p>' : '') + '<div class="tablewrap"><table class="ttable"><tbody>' + list.map(k => '<tr><td>' + esc(k.name) + '</td><td><b style="font-family:ui-monospace,Menlo,monospace;letter-spacing:.06em">' + esc(C.fmtCode(k.code)) + '</b></td></tr>').join('') + '</tbody></table></div><div class="mbtns"><button class="btn ghost" data-m="close">Fertig</button><button class="btn" data-m="druck">Anmelde-Codes drucken</button></div>', { druck: m => { m.close(); codesDrucken(); } });
    return m0;
  }
  function umbenennen(k) {
    if (!k) return;
    modal('<h2>Namen ändern</h2><p>Der neue Name gilt, sobald das Kind das Spiel öffnet.</p><input id="nn" class="tinput" maxlength="16" value="' + esc(k.name) + '"><div class="pf-err" id="nfehler"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Speichern und senden</button></div>',
      { ok: async m => {
        const n = C.trimName(m.el.querySelector('#nn').value); if (!n) { m.el.querySelector('#nfehler').textContent = 'Bitte einen Namen eingeben.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true;
        try {
          await C.updateClass(T => {
            (k.ids || [k.id]).forEach(id => { const st = id && T.students[id]; if (st) { st.name = n; if (st.code) st.pendingName = n; } });   // wie im Monster
            const P = C.plat(T); if (k.code && P.kinder[k.code]) P.kinder[k.code].name = n;
            C.protokollRein(T, [{ art: 'info', code: k.code, text: 'Name geändert: ' + k.name + ' → ' + n }]);
          });
          let gesendet = true; if (k.code) { try { await C.sendCmd(k.code, { name: n }); } catch (e) { gesendet = false; } C.schulEintragName(k.code, n); }
          m.close(); lkZeigen(); toast(gesendet ? '✔ Neuer Name für ' + n + ' gesendet' : '⚠️ Name gespeichert – er wird an das Kind übertragen, sobald die Verbindung klappt (Abgleich).');
        } catch (e) { m.el.querySelector('#nfehler').textContent = fehlerMeldung(e); btn.disabled = false; }
      } });
  }
  function entfernen(k) {
    if (!k) return;
    confirmBox(esc(k.name) + ' entfernen?', 'Das Kind verschwindet aus der Klassenliste und aus dem Schulverzeichnis. Sein Spielstand bleibt erhalten. Für einen Klassenwechsel nimm stattdessen „In eine andere Klasse“.', 'Entfernen', async () => {
      try {
        await C.trotzSperre(async () => {   // Kinder entfernen geht auch bei abgelaufener Lizenz
        if (k.code) { await C.unlinkKid(k.code); await C.schulEintragWeg(k.code); }
        await C.updateClass(T => {
          if (k.quelle === 'monster') { delete T.students[k.id]; if (T.open && T.open.scans) delete T.open.scans[k.id]; }   // wie im Monster
          if (k.code) { delete C.plat(T).kinder[k.code]; Object.keys(T.students || {}).forEach(id => { if (T.students[id].code === k.code) { delete T.students[id]; if (T.open && T.open.scans) delete T.open.scans[id]; } }); }
          C.protokollRein(T, [{ art: 'info', code: k.code || undefined, text: k.name + (k.code ? ' (' + C.fmtCode(k.code) + ')' : '') + ' aus der Klasse entfernt' }]);
        });
        });
        if (L.sync && k.code) delete L.sync.kinder[k.code];
        lkZeigen(); toast('✔ ' + k.name + ' entfernt');
      } catch (e) { fehlerToast(e); }
    }, true);
  }

  /* ----- Spiele: freischalten, Auftrag ----- */
  /* Aufträge: T.plattform.auftraege = [{id, spiel, text, at, kinder}] – kinder: null = ganze Klasse (alle ohne Gruppen-Auftrag),
     sonst Liste der Codes einer Gruppe. Jedes Kind sieht genau einen Auftrag: zuerst den seiner Gruppe, sonst den der Klasse.
     Ein Kind steht höchstens in einer Gruppe. T.plattform.auftrag hält den Klassen-Auftrag weiter (ältere Geräte lesen ihn). */
  const auftraege = P => Array.isArray(P.auftraege) ? P.auftraege.filter(a => a && a.spiel)
    : P.auftrag && P.auftrag.spiel ? [Object.assign({}, P.auftrag, { id: 'klasse', kinder: null })] : [];
  function auftragFuer(T, code) {
    const P = C.plat(T), L = auftraege(P).filter(a => a.v !== 2), sp = freigeschaltetFuer(T, code), g = code ? L.find(a => Array.isArray(a.kinder) && a.kinder.includes(code)) : null;
    const a = g || L.find(x => !Array.isArray(x.kinder)) || null;
    return a && sp.includes(a.spiel) ? a : null;
  }
  const auftragKinder = (T, a) => kinder().filter(k => k.code && (auftragFuer(T, k.code) || {}).id === a.id);
  function auftraegeSchreiben(P, L) {
    P.auftraege = L; const k = L.find(a => a.v !== 2 && !Array.isArray(a.kinder));
    P.auftrag = k ? Object.assign({ spiel: k.spiel, text: k.text, at: k.at }, k.teil ? { teil: k.teil, anzahl: k.anzahl } : {}) : null;
  }
  function pfFuer(T, code) { const sp = freigeschaltetFuer(T, code), a = auftragFuer(T, code), afNeu = window.ZAuftrag && code ? ZAuftrag.fuerKind(C.plat(T).auftraege, code, sp).map(x => ZAuftrag.fuerPf(x, code)) : [];
    return Object.assign({ spiele: sp, auftraege: afNeu, auftrag: a ? Object.assign({ spiel: a.spiel, text: a.text, at: a.at }, a.teil ? { teil: a.teil, anzahl: a.anzahl } : {}) : null, pt: Date.now() }, C.K && C.K.sid ? { sid: C.K.sid } : {}); }   // sid: Schule, damit Kinder-Geräte eine Lizenzsperre erkennen
  async function anKinderSenden() {
    const r = await abgleichen(true, { pfGewollt: true });
    return { n: (r && r.anzahl) || 0, fehler: r && r.fehler > 0 ? r.fehler : 0 };
  }
  /* Teil eines Auftrags (nur Spiele mit katalog auftragTeile, z. B. Prozent-Laden): Was genau und wie oft.
     Das Spiel zählt selbst mit und zeigt dem Kind, was noch fehlt. Ohne Teil gilt nur der Text. */
  const teilText = a => { const sp = spiel(a.spiel), x = a.teil && sp && sp.auftragTeile && sp.auftragTeile.find(y => y.k === a.teil); return x ? x.t + ' · ' + (a.anzahl || 1) + ' ' + (x.einheit || 'Runden') : ''; };
  /* Aufträge für die ganze Klasse und für Gruppen (V11) */
  /* ---------- Aufträge (Pflicht-Aufträge, plattform/auftrag.js) ----------
     Gleiche Liste T.plattform.auftraege wie bisher; neue Aufträge haben v: 2 (Ziel, Zählen, Sperre).
     Ältere Aufträge (nur Text) bleiben gültig und können entfernt werden. */
  const AF = { daten: null, laeuft: false, offen: '' };
  const neueAuftraege = P => auftraege(P).filter(a => a.v === 2);
  const afFuerWen = (T, a) => kinder().filter(k => k.code && (!Array.isArray(a.kinder) || a.kinder.includes(k.code)) && freigeschaltetFuer(T, k.code).includes(a.spiel));
  const datumKurz = ms => new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  async function afLaden() {
    const T = C.K.T, L2 = neueAuftraege(C.plat(T)); if (AF.laeuft) return;
    if (!L2.length) { AF.daten = { at: Date.now(), klasse: C.K.id, je: {} }; return; }
    AF.laeuft = true;
    const codes = Array.from(new Set(L2.flatMap(a => afFuerWen(T, a).map(k => k.code)))), seit = Math.min.apply(null, L2.map(a => a.at || 0)), je = {}; let i = 0;
    async function arbeiter() { while (i < codes.length) { const c = codes[i++]; try { je[c] = Object.values((await C.readActs(c, seit)) || {}).map(ZAuftrag.normal); } catch (e) { je[c] = null; } } }
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    AF.daten = { at: Date.now(), klasse: C.K.id, je }; AF.laeuft = false;
    if (L.tab === 'auftraege' && location.hash.indexOf('#/lehrkraft/auftraege') === 0) lkZeigen();
  }
  function afBeschreibung(a) {
    const sa = spiel(a.spiel), t = ZAuftrag.teilText(a.teil, sa);
    return (a.einheit === 'hinweis' ? 'Nur Hinweis' : ZAuftrag.menge(+a.anzahl || 1, a.einheit)) + (t ? ' · ' + t : '');
  }
  function tabAuftraege() {
    const T = C.K.T, P = C.plat(T), AL = neueAuftraege(P), alt = auftraege(P).filter(a => a.v !== 2), ks = kinder().filter(k => k.code), E = L.afEdit;
    if (!AF.daten || AF.daten.klasse !== C.K.id || Date.now() - AF.daten.at > 3 * 60000) setTimeout(afLaden, 0);
    const derKlasse = window.ZRahmen.spieleDerKlasse(T), wahl = spiele().filter(s => derKlasse.includes(s.id) && s.start);
    const name = c => { const k = ks.find(x => x.code === c); return k ? k.name : C.fmtCode(c); };
    const D = AF.daten && AF.daten.klasse === C.K.id ? AF.daten : null;
    const karte = a => {
      const sa = spiel(a.spiel), wer = afFuerWen(T, a), hinweis = a.einheit === 'hinweis';
      const st = wer.map(k => ({ k, s: D && D.je[k.code] !== undefined ? (D.je[k.code] ? ZAuftrag.stand(a, D.je[k.code], !!(a.erledigt && a.erledigt[k.code])) : null) : undefined }));
      const fertig = st.filter(x => x.s && x.s.fertig).length;
      const zeile = x => {
        const s = x.s, z = s === undefined ? '<span class="dbna">…</span>' : s === null ? tag('warn', 'nicht geladen')
          : s.grund === 'hand' ? tag('ok', 'von Hand erledigt') : s.grund === 'grenze' ? tag('warn', 'erledigt an der Grenze') + (s.q != null ? ' <small>' + s.q + ' % richtig</small>' : '')
          : s.fertig ? tag('ok', 'erledigt') + (s.q != null && a.quote ? ' <small>' + s.q + ' % richtig</small>' : '')
          : s.abgelaufen ? tag('bad', 'nicht erledigt') + ' <small>' + ZAuftrag.menge(s.n, a.einheit) + '</small>'
          : !s.runden ? tag('off', 'noch nicht angefangen')
          : s.n >= s.soll && !s.quoteOk ? tag('warn', 'zu viele Fehler') + ' <small>' + s.q + ' % richtig · ' + ZAuftrag.menge(s.n, a.einheit) + '</small>'
          : '<span class="dbmeter" style="width:90px;display:inline-block;vertical-align:middle"><i style="width:' + Math.round(s.anteil * 100) + '%"></i></span> <small>' + Math.min(s.n, s.soll) + ' von ' + s.soll + '</small>';
        const hand = s && s.offen ? '<button type="button" class="dblink" data-af-hand="' + esc(a.id) + '" data-code="' + esc(x.k.code) + '">Als erledigt markieren</button>' : '';
        return '<div class="pf-afk-z"><b>' + esc(x.k.name) + '</b><span>' + z + '</span>' + hand + '</div>';
      };
      const sub = [afFuerWenText(a, name), a.quote ? 'mindestens ' + a.quote + ' % richtig' : '', a.bis ? 'bis ' + datumKurz(a.bis) : '', !hinweis && a.sperre !== false ? 'andere Spiele erst danach' : ''].filter(Boolean).join(' · ');
      return '<div class="pf-afk"><div class="pf-af-k">' + (sa && sa.icon ? '<img src="' + esc(sa.icon) + '" alt="">' : '') + '<div><b>' + esc(sa ? sa.kurz : a.spiel) + ' · ' + esc(afBeschreibung(a)) + '</b>'
        + (a.text ? '<span>„' + esc(a.text) + '“</span>' : '') + '<span>' + sub + '</span>'
        + (hinweis ? '' : '<em>' + (D ? fertig + ' von ' + wer.length + (wer.length === 1 ? ' Kind' : ' Kindern') + ' fertig' : 'Stand wird geladen …') + '</em>') + '</div></div>'
        + (hinweis ? '' : '<span class="dbmeter"><i style="width:' + (wer.length && D ? Math.round(fertig / wer.length * 100) : 0) + '%"></i></span>'
          + '<details class="pf-afk-d"' + (AF.offen === a.id ? ' open' : '') + ' data-af-d="' + esc(a.id) + '"><summary>Stand je Kind</summary>' + (wer.length ? st.map(zeile).join('') : '<p class="dbmuted">Kein Kind sieht diesen Auftrag (Spiel nicht freigeschaltet?).</p>') + '</details>')
        + '<div class="pf-af-a"><button type="button" class="dblink" data-af2-edit="' + esc(a.id) + '">Bearbeiten</button><button type="button" class="dblink" data-af2-weg="' + esc(a.id) + '">Entfernen</button></div></div>';
    };
    let form = '';
    if (E) {
      const a = AL.find(x => x.id === E.id) || {}, g = E.spiel || a.spiel || (wahl[0] || {}).id, sa = spiel(g);
      const ein = E.einheit || a.einheit || 'runden', minutenGeht = !!(sa && sa.auftragBereiche), teile = ZAuftrag.teile(sa), teil = E.teil != null ? E.teil : a.teil || (teile[1] ? teile[1].k : '');
      const gruppe = E.gruppe != null ? E.gruppe : Array.isArray(a.kinder), sel = E.codes || (Array.isArray(a.kinder) ? a.kinder.slice() : []);
      const seg = (attr, wert, liste) => '<div class="pf-frei-seg" role="radiogroup">' + liste.map(([v, t, i]) => '<button type="button" role="radio" ' + attr + '="' + v + '" aria-checked="' + (wert === v) + '" class="' + (wert === v ? 'on' : '') + '">' + (i ? ic(i) : '') + '<span>' + t + '</span></button>').join('') + '</div>';
      const anzahl = E.anzahl != null ? E.anzahl : a.anzahl || (ein === 'minuten' ? 10 : 5);
      const bis = E.bis != null ? E.bis : a.bis ? new Date(a.bis - new Date(a.bis).getTimezoneOffset() * 60000).toISOString().slice(0, 10) : '';
      form = '<form id="af2" class="pf-form pf-af-form" novalidate><h4>' + (AL.some(x => x.id === E.id) ? 'Auftrag bearbeiten' : 'Neuer Auftrag') + '</h4>'
        + '<label>Für wen?</label>' + seg('data-af2-wer', gruppe ? 'gruppe' : 'klasse', [['klasse', 'Ganze Klasse', 'people'], ['gruppe', 'Einzelne Kinder', 'person']])
        + (gruppe ? '<div class="pf-frei-kids pf-af-kids">' + ks.map(k => '<label><input type="checkbox" data-af2-kind="' + esc(k.code) + '"' + (sel.includes(k.code) ? ' checked' : '') + '> ' + esc(k.name) + '</label>').join('') + '</div>' : '')
        + '<label for="af2s">Spiel</label><select id="af2s" class="tinput">' + wahl.map(s => '<option value="' + s.id + '"' + (g === s.id ? ' selected' : '') + '>' + esc(s.kurz) + '</option>').join('') + '</select>'
        + '<label for="af2t">Was genau?</label><select id="af2t" class="tinput">' + teile.map(x => '<option value="' + esc(x.k) + '"' + (teil === x.k ? ' selected' : '') + '>' + esc(x.t) + '</option>').join('') + '</select>'
        + '<label>Wie viel?</label>' + seg('data-af2-ein', ein, [['runden', 'Runden'], ...(minutenGeht ? [['minuten', 'Minuten']] : []), ['hinweis', 'Nur Hinweis']])
        + (ein === 'hinweis' ? '<p class="pf-frei-info">Ohne Ziel: Das Kind sieht den Auftrag mit einem Start-Knopf. Nichts wird gesperrt oder gezählt.</p>'
          : '<div class="pf-af-reihe"><label>Anzahl <input id="af2n" class="tinput" type="number" min="1" max="60" value="' + esc(anzahl) + '"> ' + (ein === 'minuten' ? 'Minuten' : 'Runden') + '</label>'
          + '<label>Mindestens richtig <select id="af2q" class="tinput">' + [[0, 'egal'], [50, '50 %'], [60, '60 %'], [70, '70 %'], [80, '80 %']].map(([v, t]) => '<option value="' + v + '"' + (+(E.quote != null ? E.quote : a.quote || 0) === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>'
          + '<label>Erledigt spätestens nach <select id="af2g" class="tinput">' + [[2, 'doppelt so viel'], [3, 'dreimal so viel']].map(([v, t]) => '<option value="' + v + '"' + (+(E.grenze || a.grenze || 2) === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label></div>'
          + '<p class="pf-frei-info">Mit „Mindestens richtig“ zählt der Anteil über alle Runden des Auftrags. Damit niemand festhängt, ist der Auftrag spätestens nach ' + (+(E.grenze || a.grenze || 2) === 3 ? 'dreimal' : 'doppelt') + ' so viel erledigt.</p>')
        + '<div class="pf-af-reihe"><label>Bis wann? <input id="af2b" class="tinput" type="date" value="' + esc(bis) + '"></label>'
        + (ein === 'hinweis' ? '' : '<label class="pf-af-chk"><input type="checkbox" id="af2sp"' + ((E.sperre != null ? E.sperre : a.sperre !== false) ? ' checked' : '') + '> Andere Spiele erst danach</label>') + '</div>'
        + '<label for="af2x">Text für die Kinder (freiwillig)</label><input id="af2x" class="tinput" maxlength="120" value="' + esc(E.text != null ? E.text : a.text || '') + '" placeholder="Übe die Stufe, an der du gerade bist.">'
        + '<div class="pf-err" id="af2fehler" aria-live="polite"></div><div class="tbtnrow"><button class="tbtn primary">' + ic('megaphone') + '<span>Speichern und senden</span></button><button type="button" class="tbtn ghost" data-af2-abbrechen>Abbrechen</button></div></form>';
    }
    const liste = AL.length ? '<div class="pf-af-liste">' + AL.map(karte).join('') + '</div>' : (E ? '' : '<p class="dbmuted">Noch kein Auftrag. Aufträge erscheinen auf der Startseite der Kinder, mit Balken. Erledigte Aufträge werden grün.</p>');
    const neu = !E && wahl.length ? '<div class="tbtnrow"><button type="button" class="tbtn primary" data-af2-neu>' + ic('plus') + '<span>Neuer Auftrag</span></button></div>' : !wahl.length ? '<p class="dbmuted">Schalte zuerst unter „Spiele“ ein Spiel frei.</p>' : '';
    const altP = alt.length ? panel(ic('megaphone') + ' Ältere Aufträge', 'Nur Text, ohne Ziel. Sie erscheinen weiter als „Heute“-Karte.', '<div class="pf-af-liste">' + alt.map(a => { const sa = spiel(a.spiel);
      return '<div class="pf-afk"><div class="pf-af-k">' + (sa && sa.icon ? '<img src="' + esc(sa.icon) + '" alt="">' : '') + '<div><b>' + esc(a.text) + '</b><span>' + (sa ? esc(sa.kurz) + ' · ' : '') + afFuerWenText(a, name) + '</span></div></div><div class="pf-af-a"><button type="button" class="dblink" data-af2-weg="' + esc(a.id) + '">Entfernen</button></div></div>'; }).join('') + '</div>') : '';
    return '<div class="dash"><a class="lk-zurueck" href="#/lehrkraft/uebersicht">' + ic('chevron-right', 'flip') + ' Übersicht</a><div class="dbhead"><div><h2>Alle Aufträge ' + hilfeLink('auftrag', 'Aufträge') + '</h2><p class="dbsub">Die Kinder erledigen ihre Aufträge in beliebiger Reihenfolge. Ist „Andere Spiele erst danach“ an, sehen sie die übrigen Spiele erst, wenn alles geschafft ist.</p></div>'
      + '<div class="tbtnrow noprint" style="margin:0"><button type="button" class="tbtn ghost" data-af2-laden>' + ic('sync') + '<span>Stand aktualisieren</span></button></div></div>'
      + panel(ic('megaphone') + ' Aktuelle Aufträge', D ? 'Stand ' + new Date(D.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' : '', liste + form + neu, 'pf-af-panel') + altP + '</div>';
  }
  const afFuerWenText = (a, name) => Array.isArray(a.kinder) ? (a.kinder.length > 4 ? a.kinder.length + ' Kinder' : a.kinder.map(name).map(esc).join(', ')) : 'Ganze Klasse';
  function bindAuftraegeTab() {
    const T = C.K.T, f = $('#af2');
    const neuLaden = () => { AF.daten = null; afLaden(); lkZeigen(); };
    $$('[data-af2-laden]').forEach(b => b.addEventListener('click', neuLaden));
    $$('[data-af-d]').forEach(d => d.addEventListener('toggle', () => { if (d.open) AF.offen = d.dataset.afD; else if (AF.offen === d.dataset.afD) AF.offen = ''; }));
    $$('[data-af2-neu]').forEach(b => b.addEventListener('click', () => { L.afEdit = { id: 'a' + Date.now().toString(36) }; lkZeigen(); }));
    $$('[data-af2-edit]').forEach(b => b.addEventListener('click', () => { L.afEdit = { id: b.dataset.af2Edit }; lkZeigen(); }));
    $$('[data-af2-weg]').forEach(b => b.addEventListener('click', () => confirmBox('Auftrag entfernen?', 'Die Kinder sehen diesen Auftrag dann nicht mehr. Schon gespielte Runden bleiben gespeichert.', 'Entfernen', async () => {
      busy(b, true);
      try { await C.updateClass(T2 => { const P = C.plat(T2); auftraegeSchreiben(P, auftraege(P).filter(a => a.id !== b.dataset.af2Weg)); }); L.afEdit = null; await anKinderSenden(); lkZeigen(); toast('✔ Auftrag entfernt'); }
      catch (e) { toast(fehlerMeldung(e)); busy(b, false); }
    }, true)));
    $$('[data-af-hand]').forEach(b => b.addEventListener('click', async () => {
      busy(b, true);
      try {
        await C.updateClass(T2 => { const P = C.plat(T2), a = auftraege(P).find(x => x.id === b.dataset.afHand); if (a) { a.erledigt = Object.assign({}, a.erledigt || {}, { [b.dataset.code]: Date.now() }); } auftraegeSchreiben(P, auftraege(P)); });
        AF.offen = b.dataset.afHand; await anKinderSenden(); lkZeigen(); toast('✔ Als erledigt markiert');
      } catch (e) { toast(fehlerMeldung(e)); busy(b, false); }
    }));
    if (!f) return;
    const merk = () => { const E = L.afEdit; E.spiel = $('#af2s').value; E.teil = $('#af2t').value; E.text = $('#af2x').value; E.bis = $('#af2b').value;
      if ($('#af2n')) { E.anzahl = $('#af2n').value; E.quote = +$('#af2q').value; E.grenze = +$('#af2g').value; }
      if ($('#af2sp')) E.sperre = $('#af2sp').checked;
      const kb = $$('[data-af2-kind]'); if (kb.length) E.codes = kb.filter(x => x.checked).map(x => x.dataset.af2Kind); };
    $$('[data-af2-wer]').forEach(b => b.addEventListener('click', () => { merk(); L.afEdit.gruppe = b.dataset.af2Wer === 'gruppe'; lkZeigen(); }));
    $$('[data-af2-ein]').forEach(b => b.addEventListener('click', () => { merk(); const alt = L.afEdit.einheit; L.afEdit.einheit = b.dataset.af2Ein; if (alt !== L.afEdit.einheit && L.afEdit.einheit !== 'hinweis') L.afEdit.anzahl = L.afEdit.einheit === 'minuten' ? 10 : 5; lkZeigen(); }));
    $('#af2s').addEventListener('change', () => { merk(); L.afEdit.teil = null; const s = spiel(L.afEdit.spiel); if (L.afEdit.einheit === 'minuten' && !(s && s.auftragBereiche)) L.afEdit.einheit = 'runden'; lkZeigen(); });
    $$('#af2g').forEach(x => x.addEventListener('change', () => { merk(); lkZeigen(); }));
    f.querySelector('[data-af2-abbrechen]').addEventListener('click', () => { L.afEdit = null; lkZeigen(); });
    f.addEventListener('submit', async e => {
      e.preventDefault(); merk();
      const E = L.afEdit, btn = f.querySelector('.tbtn.primary'), alt = neueAuftraege(C.plat(T)).find(x => x.id === E.id) || {}, s = spiel(E.spiel);
      const gruppe = E.gruppe != null ? E.gruppe : Array.isArray(alt.kinder), codes = gruppe ? (E.codes || alt.kinder || []) : null;
      const einheit = E.einheit || alt.einheit || 'runden', anzahl = einheit === 'hinweis' ? 0 : Math.round(+E.anzahl);
      const fehler = !s ? 'Bitte wähle ein Spiel.' : gruppe && !codes.length ? 'Wähle mindestens ein Kind aus.' : einheit !== 'hinweis' && !(anzahl >= 1 && anzahl <= 60) ? 'Bitte gib eine Anzahl von 1 bis 60 ein.' : '';
      if (fehler) { $('#af2fehler').textContent = fehler; return; }
      const bis = E.bis ? new Date(E.bis + 'T23:59:59').getTime() : 0;
      if (bis && bis < Date.now()) { $('#af2fehler').textContent = 'Das Datum liegt in der Vergangenheit.'; return; }
      const teil = E.teil != null ? E.teil : alt.teil || '';
      const a = { v: 2, id: E.id, spiel: s.id, text: (E.text || '').trim(), kinder: codes, teil, einheit, anzahl, quote: einheit === 'hinweis' ? 0 : +E.quote || 0, grenze: +E.grenze || 2, bis, sperre: einheit !== 'hinweis' && E.sperre !== false };
      const gleich = alt.at && alt.spiel === a.spiel && (alt.teil || '') === a.teil && (alt.einheit || 'runden') === a.einheit;
      a.at = gleich ? alt.at : Date.now(); if (gleich && alt.erledigt) a.erledigt = alt.erledigt;
      busy(btn, true);
      try {
        await C.updateClass(T2 => { const P = C.plat(T2), Lx = auftraege(P).filter(x => x.id !== a.id); Lx.push(a); auftraegeSchreiben(P, Lx); });
        L.afEdit = null; AF.daten = null; const r = await anKinderSenden(); lkZeigen();
        toast(r.fehler ? '⚠️ Auftrag gespeichert. ' + r.fehler + (r.fehler === 1 ? ' Kind hat' : ' Kinder haben') + ' ihn noch nicht erhalten – das wird beim nächsten Abgleich nachgeholt.' : '✔ Auftrag gespeichert und gesendet');
      } catch (err) { $('#af2fehler').textContent = fehlerMeldung(err); busy(btn, false); }
    });
  }
  /* Freischaltung je Spiel: Gesperrt · Ganze Klasse · Einzelne Kinder.
     Gleiche Daten wie im Kind-Fenster: T.plattform.spiele[<Spiel>] (Klasse) und T.plattform.kindSpiele[<Code>][<Spiel>] (Abweichung je Kind). */
  function freiModus(T, id) {
    const P = C.plat(T), ab = P.kindSpiele || {}, klasse = P.spiele[id] === undefined ? true : P.spiele[id] === true;
    const ja = Object.keys(ab).filter(c => ab[c] && ab[c][id] === true), nein = Object.keys(ab).filter(c => ab[c] && ab[c][id] === false);
    return { modus: klasse ? 'klasse' : ja.length ? 'einzeln' : 'aus', ja, nein };
  }
  // Freigabe speichern: modus 'aus' | 'klasse' | 'einzeln' (codes = ausgewählte Kinder)
  async function freiSpeichern(id, modus, codes) {
    await C.updateClass(T => {
      const P = C.plat(T); P.kindSpiele = P.kindSpiele && typeof P.kindSpiele === 'object' ? P.kindSpiele : {};
      const ab = P.kindSpiele;
      if (modus === 'klasse') { P.spiele[id] = true; Object.keys(ab).forEach(c => { if (ab[c] && ab[c][id] === true) delete ab[c][id]; }); }
      else {
        P.spiele[id] = false; Object.keys(ab).forEach(c => { if (ab[c]) delete ab[c][id]; });
        if (modus === 'einzeln') (codes || []).forEach(c => { ab[c] = ab[c] || {}; ab[c][id] = true; });
      }
      Object.keys(ab).forEach(c => { if (!ab[c] || !Object.keys(ab[c]).length) delete ab[c]; });
      { const dk = window.ZRahmen.spieleDerKlasse(T), L = auftraege(P); if (L.some(a => !dk.includes(a.spiel))) auftraegeSchreiben(P, L.filter(a => dk.includes(a.spiel))); }
    });
    const r = await anKinderSenden(); L.freiWahl = null; lkZeigen();
    toast(r.fehler ? '⚠️ Gespeichert, aber ' + r.fehler + ' Kinder nicht erreicht.' : '✔ Gespeichert und an ' + r.n + ' Kinder gesendet');
  }

  /* ---------- Hilfe (V10): eine Seite mit kurzen Abschnitten; „?“ an den Überschriften springt hierher ---------- */
  const hilfeLink = (ziel, titel) => '<a class="zr-q" href="#/lehrkraft/hilfe/' + ziel + '" title="Hilfe: ' + esc(titel || 'So geht es') + '" aria-label="Hilfe: ' + esc(titel || 'So geht es') + '">?</a>';
  /* Beschreibungen der Spiele (Texte in katalog.js: window.ZAHLORAMA_INFO, KATALOG[].info) */
  function spielInfoHTML(s) {
    const I = s.info; if (!I) return '';
    return '<div class="zr-sinfo">' + (I.kurz ? '<p class="zr-sinfo-kurz">' + esc(I.kurz) + '</p>' : '')
      + I.teile.map(t => '<div class="zr-steil"><h4>' + esc(t.titel) + ' <span class="zr-ab">im Lehrplan ab Jgst. ' + esc(t.ab) + '</span></h4>'
        + (t.welt ? '<p class="zr-welt">' + esc(t.welt) + '</p>' : '')
        + '<ul><li><b>Zweck:</b> ' + esc(t.zweck) + '</li>' + (t.punkte || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '</div>';
  }
  function ueberHTML() {
    const Z = window.ZAHLORAMA_INFO; if (!Z) return '';
    return '<div class="zr-ueber">' + Z.absaetze.map(a => '<p>' + esc(a) + '</p>').join('')
      + '<p class="zr-zwecke"><b>Zweck der Spiele:</b> ' + Z.zwecke.map(([w, d]) => '<span><b>' + esc(w) + '</b> – ' + esc(d) + '</span>').join('') + '</p></div>';
  }
  function ueberblickHTML() {
    return '<div class="zr-ueberblick">' + spiele().filter(s => s.bereit && s.info).map(s => '<article class="zr-sp"><h4 class="zr-sp-t">'
      + (s.icon ? '<img src="' + esc(s.icon) + '" alt="">' : '') + '<span>' + esc(s.titel) + '</span></h4>' + spielInfoHTML(s) + '</article>').join('') + '</div>';
  }
  const HILFE = [
    ['start', 'Erste Schritte', [
      ['Startseite', 'Nach der Anmeldung siehst du deine Klassen, nach Schulen sortiert. Ein Tipp öffnet die Klasse. Rechts steht unter „Zu erledigen“, was gerade ansteht.'],
      ['Neue Klasse', 'Auf der Startseite bei deiner Schule auf „Neue Klasse“ tippen.'],
      ['Kinder hinzufügen', 'In der Klasse unter „Kinder“. Jedes Kind bekommt einen 8-stelligen Code.'],
      ['Codes drucken', 'Unter „Klasse“ → „Anmelde-Codes“ → „Alle drucken“. Die Karten haben einen QR-Code.'],
      ['Spiele freischalten', 'Unter „Spiele“ den Schalter auf „an“ stellen.'],
      ['Selbst spielen', 'Du bist in der Lernplattform automatisch mit deinem Lehrer-Spielkonto angemeldet. „Zur Lernplattform“ oder „Spielen“ (bei jedem Spiel) öffnet es, zum Beispiel am Beamer. Alle Stufen sind offen, Coins verdienst du wie die Kinder. Der Knopf „Zum Lehrkräftebereich“ führt zurück.']]],
    ['uebersicht', 'In der Klasse: Übersicht', [
      ['Heute geübt', 'Ein Tipp auf die Zeile zeigt, wer heute noch nicht geübt hat.'],
      ['Aufträge heute', 'Je Auftrag ein Balken. Ein Tipp zeigt die Namen: fertig, dabei, nicht begonnen.'],
      ['Brauchen Hilfe', 'Kinder, bei denen ein Spiel einen Förderhinweis meldet, im gewählten Zeitraum.']]],
    ['auftrag', 'In der Klasse: Aufträge', [
      ['Auftrag geben', 'Auf der Übersicht „Auftrag geben“ tippen: Spiel, Aufgaben und Menge wählen. Mit „Noch ein Spiel“ sammelst du mehrere; die Kinder wählen die Reihenfolge selbst. Unter „Weitere Einstellungen“ stehen: für wen, bis wann (Vorschlag: heute) und „Andere Spiele erst danach“.'],
      ['Was ist ein Auftrag?', 'Mit einem Auftrag legst du fest, was die Kinder spielen sollen, z. B. „5 Runden Kontospiel auf der eigenen Stufe“ oder „10 Minuten Zehnerübergang“. Die Kinder sehen ihn auf ihrer Startseite mit einem Balken. Erledigte Aufträge werden grün.'],
      ['Mehrere Aufträge', 'Du kannst mehrere Aufträge geben, für die ganze Klasse oder für einzelne Kinder. Die Kinder erledigen sie in beliebiger Reihenfolge.'],
      ['Andere Spiele erst danach', 'Ist der Schalter an, sehen die Kinder die übrigen Spiele erst, wenn alle Aufträge mit diesem Schalter geschafft sind. Danach spielen sie frei, bis du neue Aufträge gibst.'],
      ['Deine Stufe', 'Die Stufe, an der das Kind gerade arbeitet. Wird sie während des Auftrags sicher, zählen die Runden auf der nächsten Stufe weiter.'],
      ['Mindestens richtig', 'Wählst du z. B. 70 %, zählt der Anteil über alle Runden des Auftrags. Damit niemand festhängt, ist der Auftrag spätestens nach doppelt (oder dreimal) so vielen Runden erledigt. Du siehst dann „erledigt an der Grenze“.'],
      ['Bis wann?', 'Mit einem Datum endet der Auftrag an diesem Tag. Ist er nicht geschafft, spielt das Kind danach frei, und du siehst „nicht erledigt“.'],
      ['Stand und von Hand erledigen', 'Unter „Stand je Kind“ siehst du, wer fertig ist, wer noch spielt und wer zu viele Fehler hat. Mit „Als erledigt markieren“ hakst du einen Auftrag für ein Kind selbst ab.'],
      ['Was zählt?', 'Es zählen Runden im gewählten Spiel und Teil, gespielt nach dem Start des Auftrags. Minuten = echte Spielzeit der Runden. Abgebrochene Runden zählen nicht. Offline gespielte Runden zählen auf dem Gerät sofort mit.']]],
    ['kinder', 'In der Klasse: Kinder', [
      ['Einschätzung', '„braucht Hilfe“: ein Spiel meldet einen Förderhinweis. „klappt gut“: mindestens 85 % richtig bei mindestens 10 Aufgaben. „übt noch“: alles dazwischen. „nicht geübt“: keine Runde im Zeitraum.'],
      ['Kind hinzufügen', 'Neu anlegen oder aus der Schule holen.'],
      ['Abgleich', 'Gibt es beim Übertragen ein Problem, erscheint unter der Liste die Zeile „Abgleich mit den Spielen“.']]],
    ['kind', 'In der Klasse: Seite eines Kindes', [
      ['Öffnen', 'In der Übersicht oder unter „Kinder“ auf ein Kind tippen.'],
      ['Alle Spiele', 'Stand, Freigabe nur für dieses Kind und je Spiel der Lernstand.'],
      ['Verwalten', 'Name ändern, Code drucken, andere Klasse, aus der Klasse entfernen (Spielstand bleibt) oder komplett löschen (alles weg, nicht rückgängig zu machen).'], ['Mehrere löschen', '„Kinder“ → „Kinder löschen“, anhaken, einmal bestätigen. Kinder ohne Klasse löscht die Schul-Verwaltung unter „Schule verwalten“ → „Klassen“.'],
      ['Elterngespräch', '„Ausdruck Elterngespräch“ öffnet eine Vorschau auf einer Seite. Zeitraum und Abschnitte wählst du selbst und kannst eigene Sätze ergänzen.']]],
    ['klasse', 'In der Klasse: Klasse', [
      ['Team', 'Die Klassenleitung fügt Mitlehrkräfte hinzu und kann die Leitung übergeben.'],
      ['Name und Jahrgangsstufe', 'Ändert die Klassenleitung unter „Angaben“.'],
      ['Klasse auflösen', 'Ganz unten. Dort kannst du vorher eine Sicherung herunterladen.']]],
    ['schuljahr', 'Schuljahreswechsel', [
      ['Wann?', 'Das neue Schuljahr beginnt am 1. August. Schon im Juni und Juli siehst du bei deiner Klasse den Hinweis, dass das Schuljahr bald endet.'],
      ['Wo?', '„Klasse“ → „Schuljahreswechsel“ (nur für die Klassenleitung). Kinder, Codes und Spielstände bleiben in jedem Fall erhalten.'],
      ['Versetzen', 'Die Klasse geht ins neue Schuljahr und bekommt die nächste Stufe (z. B. 5a → 6a, 5/6a → 6/7a). Du kannst sie dabei auch an eine Kollegin oder einen Kollegen übergeben.'],
      ['Auflösen oder abschließen', 'Beim Auflösen kommen die Kinder in den Topf „ohne Klasse“; die neuen Klassenleitungen holen sie sich unter „Kinder“ → „Aus der Schule holen“. Abschlussklassen verlassen die Schule; ihre Daten werden nach einem Jahr gelöscht.']]],
    ['ueberblick', 'Die Spiele im Überblick', null],
    ['spiele', 'Die Spiele: an und einstellen', [
      ['An oder aus', 'Der Schalter gilt für die ganze Klasse.'],
      ['Ein Kind ausnehmen', 'Auf der Seite des Kindes unter „Alle Spiele“ sperren oder freischalten.'],
      ['Einstellen', 'Vorgaben für die ganze Klasse, je nach Spiel zum Beispiel Stufen, Welten oder Rundenzeit.']]],
    ['mathemonster', 'MuDiverse', [
      ['Rundenzeit und Wochen-Boss', 'MuDiverse → „Einstellungen“. Die Kinder bekommen Änderungen über die Cloud, sobald sie das Spiel öffnen.'],
      ['Welten freischalten', 'Eine neue Welt öffnet sich von selbst, sobald das Kind den Endboss der Welt davor besiegt und mindestens 38 von 42 Sternen hat. Früher freigeben: „Einstellungen“ (ganze Klasse) oder „Kinder“ → Kind antippen → „MuDiverse“ → „Ausführliche Auswertung im Spiel“.'],
      ['Wochen-Boss', 'Einmal pro Woche: „Wochen-Boss“ → „Wochendaten abrufen“, danach „Woche abschließen“. Auch offline gespielte Runden zählen, sobald das Gerät wieder online war.'],
      ['Einzelne Kinder unterstützen', '„Kinder“ → Kind antippen → „MuDiverse“ → „Ausführliche Auswertung im Spiel“ → „Anpassungen“: Zusatzzeit, ruhiger Übungsmodus ohne Zeitdruck oder weniger Effekte und Musik.'],
      ['Auf dem iPad installieren', 'Seite in Safari öffnen → Teilen-Symbol → „Zum Home-Bildschirm“. Danach startet das Spiel wie eine App und läuft auch ohne WLAN.']]],
    ['konto', 'Mein Konto', [
      ['Name oder Anrede ändern', '„Mein Konto“ → „Angaben ändern“. Die E-Mail-Adresse bleibt, die Schule ändert die Schul-Verwaltung.'],
      ['Passwort ändern', '„Mein Konto“ → „Link zum Passwort-Ändern senden“. Du bekommst eine E-Mail mit einem Link.'],
      ['Zwei-Faktor-Anmeldung', '„Mein Konto“ → „Zwei-Faktor-Anmeldung“ → „Einrichten“.'],
      ['Überall abmelden', 'Hast du dich auf einem fremden Gerät angemeldet, wähle „Überall abmelden“. Alle Anmeldungen enden sofort, auch auf diesem Gerät.'],
      ['Name oder Schule ändern', 'Das erledigt die Schul-Verwaltung deiner Schule.']]],
    ['schule', 'Verwaltung: Schule verwalten', [
      ['Öffnen', 'Auf der Startseite bei deiner Schule auf „Schule verwalten“ tippen.'],
      ['Einladen', 'Den fertigen Text per E-Mail an das Kollegium schicken.'],
      ['Anfragen bestätigen', 'Unter „Lehrkräfte“ stehen Anfragen oben. Bestätige nur Personen, die wirklich an eurer Schule unterrichten.'],
      ['Rollen und Zugang', 'Unter „Lehrkräfte“ kannst du je Person die Rolle ändern oder den Zugang beenden.'],
      ['Klassen', 'Zeigt alle Klassen mit Leitung und Schuljahr. Lernstände fremder Klassen siehst du nicht.']]]
  ];
  function tabHilfe() {
    const sv = C.istSchulVerwaltung(), H = HILFE.filter(x => x[0] !== 'schule' || sv);
    const inhalt = '<nav class="zr-h-nav" aria-label="Abschnitte">' + H.map(x => '<a href="#/lehrkraft/hilfe/' + x[0] + '" data-hilfe="' + x[0] + '"' + (L.hilfeZiel === x[0] ? ' class="on"' : '') + '>' + esc(x[1]) + '</a>').join('') + '</nav>';
    const teile = H.map(([id, titel, punkte]) => '<section class="dbp zr-h' + (L.hilfeZiel === id ? ' ziel' : '') + '" id="hilfe-' + id + '"><div class="dbp-h"><div><h3>' + esc(titel) + '</h3></div></div>'
      + (id === 'start' ? ueberHTML() : '') + (id === 'ueberblick' ? ueberblickHTML()
      : '<dl>' + punkte.map(([t, d]) => '<dt>' + esc(t) + '</dt><dd>' + esc(d) + '</dd>').join('') + '</dl>') + '</section>').join('');
    return '<div class="dash zr-hilfe"><div class="dbhead"><div><h2>Hilfe</h2><p class="dbsub">Kurz erklärt. Das „?“ neben einer Überschrift führt direkt zum passenden Abschnitt.</p></div></div>' + inhalt + teile + '</div>';
  }
  function bindHilfe() {
    const z = L.hilfeZiel && document.getElementById('hilfe-' + L.hilfeZiel);
    if (z) setTimeout(() => z.scrollIntoView({ block: 'start' }), 30);
  }

  /* ---------- Mein Konto (V12): Name, Schulen, Passwort, überall abmelden ---------- */
  function tabKonto() {
    const A = C.ADM, me = (A && A.me) || {}, sv = C.istSchulVerwaltung(), S = KW.schulen;
    if (!S) schulNamen().then(() => { if (L.tab === 'konto') { if (C.K) lkZeigen(); else ohneKlasse('konto'); } }).catch(() => { /* Namen bleiben aus */ });
    const svs = C.svSchulen(), schulen = C.meineSchulen().map(sid => '<li>' + ic('organization') + '<span>' + esc((S && S[sid] && (S[sid].name || S[sid])) || (S ? sid : '…')) + '</span>' + (svs.includes(sid) ? '<em>Schul-Verwaltung</em>' : '') + '</li>').join('');
    const feld = (t, v) => '<div class="lk-feldw"><span>' + t + '</span><b>' + v + '</b></div>', voll = [me.vorname, me.nachname].filter(Boolean).join(' ') || C.anzeigeName(me) || '–';
    return '<div class="dash"><div class="dbhead"><div><h2>Mein Konto ' + hilfeLink('konto', 'Mein Konto') + '</h2><p class="dbsub">Deine Anmeldung bei Zahlorama.</p></div></div><div class="dbgrid g2">'
      + '<section class="dbp lk-steck"><div class="lk-steck-k"><span class="lk-steck-av" aria-hidden="true">' + initials(voll) + '</span><div><h3>' + esc(voll) + '</h3><p>' + (sv ? 'Lehrkraft und Schul-Verwaltung' : 'Lehrkraft') + '</p></div></div>'
      + '<div class="lk-felder">' + feld('Anrede im Spiel', esc(C.anzeigeName(me) || '–')) + feld('E-Mail', esc((A && A.email) || '–')) + '</div>'
      + '<h4>Deine Schule' + (C.meineSchulen().length === 1 ? '' : 'n') + '</h4><ul class="lk-schulen">' + (schulen || '<li>–</li>') + '</ul>'
      + '<div class="tbtnrow"><button class="tbtn primary" id="kAendern">' + ic('pencil') + '<span>Angaben ändern</span></button></div>'
      + '<p class="lk-hinweis">Deine E-Mail-Adresse ist deine Anmeldung und bleibt. Die Schule ändert die Schul-Verwaltung.</p></section>'
      + '<div style="display:flex;flex-direction:column;gap:12px">'
      + panel(ic('key') + ' Passwort ändern', 'Du bekommst eine E-Mail mit einem Link zum Ändern.', '<div class="tbtnrow"><button class="tbtn primary" id="kPw">' + ic('mail') + '<span>Link zum Passwort-Ändern senden</span></button></div><p class="pf-err" id="kPwF"></p>')
      + panel(ic('shield-lock') + ' Zwei-Faktor-Anmeldung', 'Freiwillig, aber empfohlen.', '<p>' + (me.mfa ? 'Ist eingerichtet.' : 'Zusätzlich zum Passwort brauchst du dann einen Code aus einer App auf deinem Handy.') + '</p><div class="tbtnrow"><a class="tbtn" href="verwaltung/#/konto">' + ic('shield-lock') + '<span>' + (me.mfa ? 'Ansehen' : 'Einrichten') + '</span></a></div>')
      + panel(ic('sign-out') + ' Überall abmelden', 'Für den Fall, dass du dich auf einem fremden Gerät angemeldet hast.', '<p>Alle Anmeldungen mit deinem Konto enden sofort – auf allen Geräten, auch auf diesem. Danach meldest du dich neu an.</p><div class="tbtnrow"><button class="tbtn" id="kUeberall">' + ic('sign-out') + '<span>Überall abmelden</span></button></div>')
      + '</div></div></div>';
  }
  function angabenDlg() {
    const me = (C.ADM && C.ADM.me) || {}, teile = String(me.name || '').trim().split(/\s+/);
    const vor = me.vorname || (teile.length > 1 ? teile.slice(0, -1).join(' ') : ''), nach = me.nachname || (teile.length ? teile[teile.length - 1] : '');
    const an = me.anrede || 'Vorname';
    modal('<h2>Angaben ändern</h2><label>Anrede<select id="aaAnrede" class="tinput">' + ANREDEN.map(([v, t]) => '<option value="' + esc(v) + '"' + (v === an ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>'
      + '<label>Vorname<input id="aaVor" class="tinput" maxlength="40" autocomplete="given-name" value="' + esc(vor) + '"></label>'
      + '<label>Nachname<input id="aaNach" class="tinput" maxlength="40" autocomplete="family-name" value="' + esc(nach) + '"></label>'
      + '<p class="pf-err" id="aaF" role="alert"></p><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Speichern</button></div>',
      { ok: async m => {
        const d = { anrede: $('#aaAnrede', m.el).value, vorname: $('#aaVor', m.el).value.trim(), nachname: $('#aaNach', m.el).value.trim() }, f = $('#aaF', m.el), b = $('[data-m="ok"]', m.el);
        if (d.vorname.length < 2 || d.nachname.length < 2) { f.textContent = 'Bitte gib Vorname und Nachname ein.'; return; }
        busy(b, true); f.textContent = '';
        try { await C.meineAngaben(d); }
        catch (e) { busy(b, false); f.textContent = e.denied ? (C.istAdmin() ? 'Nicht gespeichert: Bitte zuerst die neuen Datenbank-Regeln in Firebase veröffentlichen.' : 'Nicht gespeichert: Das Ändern ist noch nicht freigeschaltet. Bitte melde dich bei der Plattform-Verwaltung.') : fehlerMeldung(e); return; }
        m.close(); KW.liste = null;
        try { await lkAnmelden(); } catch (e) { /* Name im Spiel folgt beim nächsten Öffnen */ }
        toast('✔ Deine Angaben sind gespeichert.');
        if (C.K) lkZeigen(); else ohneKlasse('konto');
      } });
  }
  function bindKonto() {
    const ae = $('#kAendern'); if (ae) ae.addEventListener('click', angabenDlg);
    const pw = $('#kPw'), ab = $('#kUeberall'), em = C.ADM && C.ADM.email;
    if (pw) pw.addEventListener('click', async () => {
      busy(pw, true);
      try { await C.passwortLink(em); busy(pw, false); toast('✔ Link an ' + em + ' gesendet. Schau auch im Spam-Ordner nach.'); }
      catch (e) { busy(pw, false); $('#kPwF').textContent = fehlerMeldung(e); }
    });
    if (ab) ab.addEventListener('click', () => confirmBox('Überall abmelden?', 'Alle Anmeldungen mit deinem Konto enden sofort, auch auf diesem Gerät.', 'Überall abmelden', async () => {
      try { await C.ueberallAbmelden(); C.classLogout(); lkKindWeg(); L.daten = null; L.schulAbgl = null; SV.daten = null; KW.liste = null; KW.schulen = null; kontoLogin(); toast('✔ Du bist überall abgemeldet.'); }
      catch (e) { fehlerToast(e); }
    }));
  }

  /* ----- Klasse und Team ----- */
  async function teamZeigen() {
    const box = $('#teamBox'); if (!box) return;
    let team, kol = {};
    try { [team, kol] = await Promise.all([C.team(), C.K.sid ? C.kollegium(C.K.sid).catch(() => ({})) : {}]); }
    catch (e) { box.innerHTML = '<p class="dbmuted">Das Team konnte nicht geladen werden.</p>'; return; }
    if (!$('#teamBox')) return;
    const leitung = !!(C.K.acl && C.K.acl.owner), drin = new Set(team.map(x => x.uid));
    const frei = Object.keys(kol).filter(uid => kol[uid].status === 'active' && !drin.has(uid)).map(uid => Object.assign({ uid }, kol[uid])).sort((x, y) => String(x.name).localeCompare(String(y.name), 'de'));
    box.innerHTML = team.map(x => '<div class="pf-team"><span class="cl-av" aria-hidden="true">' + initials(x.name) + '</span><span class="cl-nm"><b>' + esc(x.name) + (x.ich ? ' <span class="dbmuted">(du)</span>' : '') + '</b><em>' + (x.leitung ? 'Klassenleitung' : 'Mitlehrkraft') + (x.email ? ' · ' + esc(x.email) : '') + '</em></span>'
        + (leitung && !x.leitung ? '<button class="tbtn icon ghost" data-tleit="' + esc(x.uid) + '" title="Klassenleitung übergeben" aria-label="Klassenleitung an ' + esc(x.name) + ' übergeben">' + ic('arrow-switch') + '</button><button class="tbtn icon ghost" data-tweg="' + esc(x.uid) + '" title="Aus dem Team entfernen" aria-label="' + esc(x.name) + ' aus dem Team entfernen">' + ic('trash') + '</button>' : '') + '</div>').join('')
      + (leitung ? (frei.length ? '<div class="pf-teamneu"><label for="tNeu">Lehrkraft hinzufügen</label><div class="rw-pw"><select id="tNeu" class="tinput"><option value="">aus dem Kollegium wählen</option>' + frei.map(x => '<option value="' + esc(x.uid) + '">' + esc(x.name) + (x.email ? ' (' + esc(x.email) + ')' : '') + '</option>').join('') + '</select><button class="tbtn" id="tAdd">' + ic('person-add') + '<span>Hinzufügen</span></button></div></div>'
        : '<p class="dbmuted">Im Kollegium deiner Schule gibt es keine weitere freigeschaltete Lehrkraft.</p>') : '');
    const add = $('#tAdd');
    if (add) add.addEventListener('click', async () => { const uid = $('#tNeu').value; if (!uid) { toast('Bitte eine Lehrkraft wählen.'); return; } busy(add, true);
      try { await C.teamHinzu(uid); toast('✔ ' + (kol[uid].name || 'Lehrkraft') + ' ist jetzt im Team'); teamZeigen(); } catch (e) { fehlerToast(e); busy(add, false); } });
    $$('[data-tleit]').forEach(b => b.addEventListener('click', () => { const x = team.find(t => t.uid === b.dataset.tleit);
      confirmBox('Klassenleitung an ' + esc(x.name) + ' übergeben?', esc(x.name) + ' wird Klassenleitung und kann das Team ändern und die Klasse auflösen. Du bleibst als Mitlehrkraft in der Klasse.', 'Übergeben', async () => {
        try { await C.leitungUebergeben(x.uid); KW.liste = null; toast('✔ ' + x.name + ' ist jetzt Klassenleitung'); lkZeigen(); } catch (e) { fehlerToast(e); } }); }));
    $$('[data-tweg]').forEach(b => b.addEventListener('click', () => { const x = team.find(t => t.uid === b.dataset.tweg);
      confirmBox(esc(x.name) + ' aus dem Team entfernen?', 'Die Lehrkraft verliert den Zugang zu dieser Klasse.', 'Entfernen', async () => { try { await C.teamEntfernen(x.uid); toast('✔ ' + x.name + ' entfernt'); teamZeigen(); } catch (e) { fehlerToast(e); } }, true); }));
  }

  /* =======================================================================
     Lehrkräftebereich, Neuaufbau 30.12.2026
     ======================================================================= */
  const datumDe = ms => new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const heuteAb = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const mz = (n, eins, viele) => n + ' ' + (n === 1 ? eins : viele);

  /* Seiten ohne Klasse (Startseite, Schule verwalten, Hilfe, Mein Konto): keine Seitenleiste */
  function flachSeite(o) {
    const knopf = (href, icon, t, an) => '<button type="button" class="tbtn ghost' + (an ? ' on' : '') + '" data-go="' + href + '">' + ic(icon) + '<span>' + t + '</span></button>';
    app.innerHTML = '<div class="lk-flach"><header class="lk-top"><a class="lk-marke" href="#/lehrkraft/start"><span class="ds-logo">' + LOGO + '</span><span class="ds-bt"><b>Zahlorama</b><small>Lehrkraft-Bereich</small></span></a>'
      + '<nav class="lk-topnav" aria-label="Konto">' + knopf('#/lehrkraft/hilfe', 'question', 'Hilfe', o.aktiv === 'hilfe') + knopf('#/lehrkraft/konto', 'person', 'Mein Konto', o.aktiv === 'konto')
      + (C.istAdmin() ? '<a class="tbtn ghost" href="verwaltung/">' + ic('shield-lock') + '<span>Plattform-Verwaltung</span></a>' : '')
      + '<button type="button" class="tbtn ghost" data-p="kontoab" id="kontoAbm">' + ic('sign-out') + '<span>Abmelden</span></button></nav></header>'
      + '<main class="tbody lk-haupt">' + (o.zurueck ? '<a class="lk-zurueck" href="' + o.zurueck[0] + '">' + ic('chevron-right', 'flip') + ' ' + o.zurueck[1] + '</a>' : '') + o.body + '</main></div>';
    dsApplyTheme();
  }

  /* Lehrer-Spielkonto: Wer im Lehrkräftebereich angemeldet ist, ist es auch in der Lernplattform (30.12.2026).
     Abmelden im Lehrkräftebereich meldet auch dort ab. */
  const lkKindWeg = () => { lkGesendet = ''; if ((kindSitzung() || {}).lehrkraft) kindSetzen(null); };
  let lkGesendet = '';
  async function lkAnmelden() {
    const code = await C.lehrerCode(), me = C.ADM.me || {};
    let name = C.anzeigeName(me) || 'Lehrkraft'; if (name.length > 16) name = String(me.nachname || name).slice(0, 16);
    kindSetzen({ code, name, lehrkraft: true });
    await loadPlat().catch(() => null);
    const alle = spiele().filter(s => s.aktiv && s.start).map(s => s.id), marke = code + '|' + name + '|' + alle.join(',');
    if (lkGesendet === marke) return;
    lkGesendet = marke;
    try { await C.sendCmd(code, { name, pf: { spiele: alle, auftraege: [], auftrag: null, pt: Date.now() } }); }
    catch (e) { lkGesendet = ''; throw e; }
  }
  async function selbstSpielen(spielId) {
    try {
      await lkAnmelden();
      const s = spielId ? spiel(spielId) : null;
      if (s && s.start) { location.href = s.start; return; }
      location.hash = '#/kind';
    } catch (e) { fehlerToast(e); }
  }

  /* ----- Startseite ----- */
  async function lkLogin() {
    dsOn(true);
    const A = C.ADM;
    if (C.K) { C.classLogout(); L.daten = null; L.schulAbgl = null; }
    if (!KW.liste) flachSeite({ body: '<div class="dash"><p class="dbmuted">' + ic('hourglass') + ' Deine Klassen werden geladen …</p></div>' });
    let liste; try { liste = KW.liste = await C.meineKlassen(); } catch (e) { liste = KW.liste || []; }
    await loadPlat().catch(() => null);
    const schulen = await schulNamen().catch(() => ({})), ord = schulOrdnung(schulen), svs = C.svSchulen();
    liste.forEach(k => { k.wechsel = k.umzug ? '' : C.wechselStand(k.meta); });
    const kachel = k => '<button type="button" class="pf-kl' + (k.umzug ? ' umzug' : '') + '" data-kl="' + esc(k.id) + '"><span class="pf-kl-n">' + esc(k.name) + '</span><span class="pf-kl-i">'
      + (k.leitung ? 'Klassenleitung' : 'Mitlehrkraft') + (k.wechsel === 'alt' && k.meta.schuljahr ? ' · noch ' + esc(k.meta.schuljahr) : '') + '</span>' + (k.umzug ? '<span class="pf-kl-u">' + ic('lock') + ' noch umziehen</span>' : '') + '</button>';
    const neuKnopf = (sid, erst) => '<button type="button" class="pf-kl neu"' + (erst ? ' id="klNeu"' : '') + (sid ? ' data-neu-sid="' + esc(sid) + '"' : '') + '>' + ic('plus') + '<span class="pf-kl-n">Neue Klasse</span></button>';
    const ohneSchule = liste.filter(k => !k.meta || !k.meta.school || !schulen[k.meta.school]);
    let gruppen = ord.map((sid, i) => '<section class="lk-schule"><div class="lk-schule-h"><h3>' + esc(schulen[sid]) + '</h3>'
      + (svs.includes(sid) ? '<button type="button" class="tbtn" data-go="#/schule/uebersicht/' + encodeURIComponent(sid) + '" data-svbtn="' + esc(sid) + '">' + ic('organization') + '<span>Schule verwalten</span></button>' : '') + '</div><div class="pf-klgrid">'
      + liste.filter(k => k.meta && k.meta.school === sid).map(kachel).join('') + neuKnopf(sid, i === 0) + '</div></section>').join('')
      + (ohneSchule.length ? '<section class="lk-schule"><div class="lk-schule-h"><h3>Weitere Klassen</h3></div><div class="pf-klgrid">' + ohneSchule.map(kachel).join('') + '</div></section>' : '');
    if (!ord.length && !ohneSchule.length) gruppen = panel('Noch keine Schule', 'Du bist noch keiner Schule zugeordnet.', '<p>Bitte wende dich an die Schul-Verwaltung deiner Schule.</p>');
    const erste = liste.length ? '' : '<p class="lk-erste">Du hast noch keine Klasse. Lege deine erste Klasse an oder bitte die Klassenleitung, dich als Mitlehrkraft hinzuzufügen.</p>';
    flachSeite({ body: '<div class="dash lk-start"><div class="lk-hallo"><div class="lk-gruss"><img src="plattform/icons/icon.svg" alt="" width="96" height="96"><div><h2>Hallo ' + esc(C.anzeigeName(A.me)) + '!</h2><p>Willkommen bei Zahlorama</p></div></div><button type="button" class="tbtn" id="selbst">' + ic('play') + '<span>Zur Lernplattform</span></button></div>'
      + '<div class="lk-spalten"><div class="lk-klassen">' + erste + gruppen
      + (C.istAdmin() ? '<div class="pf-links"><button class="tbtn ghost" id="klAlt">' + ic('key') + '<span>Alte Klasse mit Klassenpasswort übernehmen</span></button></div>' : '') + '</div>'
      + '<aside class="lk-todo" aria-label="Zu erledigen"><section class="dbp"><div class="dbp-h"><div><h3>Zu erledigen</h3></div></div><div id="lkTodo"><p class="lk-leer">' + ic('hourglass') + ' Wird geprüft …</p></div></section><div id="lkNeu"></div></aside></div></div>' });
    $$('[data-kl]').forEach(b => b.addEventListener('click', () => { const k = liste.find(x => x.id === b.dataset.kl); if (k.umzug) altModal(k.name, k.meta.school); else klasseOeffnenUI(k.id, b); }));
    $$('.pf-kl.neu').forEach(b => b.addEventListener('click', () => klasseNeuModal(schulen, b.dataset.neuSid || '')));
    $('#selbst').addEventListener('click', () => selbstSpielen(''));
    if ($('#klAlt')) $('#klAlt').addEventListener('click', () => altModal('', ''));
    neuFuerDich(liste);
    zuErledigen(liste, schulen, svs);
  }
  // Nur, was jetzt zu tun ist
  async function zuErledigen(liste, schulen, svs) {
    const punkte = [];
    liste.filter(k => k.wechsel && k.leitung).forEach(k => punkte.push({ icon: 'arrow-switch', t: k.name + ': Schuljahreswechsel', d: k.wechsel === 'alt' ? 'Die Klasse steht noch im alten Schuljahr.' : 'Das Schuljahr endet bald.', sjw: k.id }));
    for (const sid of svs) {
      const s = encodeURIComponent(sid), zusatz = svs.length > 1 ? schulen[sid] + ': ' : '';
      const [kol, kl, ix] = await Promise.all([C.kollegium(sid).catch(() => ({})), C.cTry('schoolClasses/' + sid), C.cTry('schoolIndex/' + sid)]);
      const n = Object.values(kol || {}).filter(x => x && x.status === 'pending').length;
      if (n) { punkte.push({ icon: 'person-add', t: zusatz + (n === 1 ? '1 Lehrkraft wartet auf Bestätigung' : n + ' Lehrkräfte warten auf Bestätigung'), go: '#/schule/lehrkraefte/' + s });
        const b = document.querySelector('[data-svbtn="' + sid + '"]'); if (b) b.insertAdjacentHTML('beforeend', '<em class="lk-zahl" aria-label="' + n + ' offen">' + n + '</em>'); }
      const Lz = C.lizenzStand(ix);
      if (Lz && Lz.art !== 'ok') punkte.push({ icon: 'calendar', t: zusatz + (Lz.art === 'bald' ? 'Lizenz läuft am ' + datumDe(Lz.bis) + ' ab' : 'Lizenz ist abgelaufen'), go: '#/schule/uebersicht/' + s });
      const aktiv = Object.values(kl || {}).filter(k => k && !k.aufgeloest), sj = C.schuljahrJetzt();
      const alt = C.heute().getMonth() >= 7 ? aktiv.filter(k => !k.schuljahr || k.schuljahr < sj).length : 0, ohne = aktiv.filter(k => !k.leitung).length;
      if (alt) punkte.push({ icon: 'history', t: zusatz + mz(alt, 'Klasse', 'Klassen') + ' im alten Schuljahr', go: '#/schule/schuljahr/' + s });
      if (ohne) punkte.push({ icon: 'alert', t: zusatz + mz(ohne, 'Klasse', 'Klassen') + ' ohne Klassenleitung', go: '#/schule/schuljahr/' + s });
    }
    const el = $('#lkTodo'); if (!el) return;
    el.innerHTML = punkte.length ? '<ul class="lk-liste">' + punkte.map(p => '<li><button type="button" ' + (p.go ? 'data-go="' + p.go + '"' : 'data-sjw="' + esc(p.sjw) + '"') + '>' + ic(p.icon) + '<span><b>' + esc(p.t) + '</b>' + (p.d ? '<em>' + esc(p.d) + '</em>' : '') + '</span>' + ic('chevron-right') + '</button></li>').join('') + '</ul>'
      : '<p class="lk-leer">' + ic('check') + ' Nichts zu erledigen</p>';
    $$('[data-sjw]').forEach(b => b.addEventListener('click', async () => { busy(b, true); try { await C.klasseOeffnen(b.dataset.sjw); wechselModal(true); } catch (e) { fehlerToast(e); } busy(b, false); }));
  }
  // „Neu für dich“: in den letzten 14 Tagen von jemand anderem in eine Klasse aufgenommen oder Leitung übergeben
  function neuFuerDich(liste) {
    const el = $('#lkNeu'); if (!el || !C.ADM) return;
    const key = 'zr_neu_weg:' + C.ADM.uid, weg = lsGet(key, []);
    const neu = liste.filter(k => k.von && k.von !== C.ADM.uid && Date.now() - k.seit < 14 * DAY && !weg.includes(k.id + ':' + k.seit));
    el.innerHTML = !neu.length ? '' : '<section class="dbp"><div class="dbp-h"><div><h3>Neu für dich</h3></div></div><ul class="lk-liste">' + neu.map(k => '<li class="lk-neu"><span><b>' + (k.leitung ? 'Du bist jetzt Klassenleitung der ' : 'Du wurdest aufgenommen in die ') + esc(k.name) + '</b></span><button type="button" class="tbtn icon ghost" data-neuweg="' + esc(k.id + ':' + k.seit) + '" aria-label="Hinweis ausblenden">' + ic('x') + '</button></li>').join('') + '</ul></section>';
    $$('[data-neuweg]').forEach(b => b.addEventListener('click', () => { lsSet(key, weg.concat(b.dataset.neuweg).slice(-50)); neuFuerDich(liste); }));
  }

  // Hilfe und Mein Konto ohne geöffnete Klasse
  // Zurück dorthin, von wo aus Mein Konto bzw. Hilfe geöffnet wurde
  function zurueckVonKonto() {
    const h = L.woher || '';
    if (h.indexOf('#/schule') === 0) return [h, 'Schule verwalten'];
    if (C.K && h.indexOf('#/lehrkraft/') === 0 && h !== '#/lehrkraft/start') return [h, 'Klasse ' + esc(C.K.T.className)];
    return ['#/lehrkraft/start', 'Startseite'];
  }
  async function ohneKlasse(tab, ziel) {
    L.tab = tab; if (tab === 'hilfe') L.hilfeZiel = ziel || '';
    await schulNamen().catch(() => ({}));
    flachSeite({ aktiv: tab, zurueck: zurueckVonKonto(), body: tab === 'hilfe' ? tabHilfe() : tabKonto() });
    (tab === 'hilfe' ? bindHilfe : bindKonto)();
  }

  /* ----- Gemeinsames für Übersicht und Kinder ----- */
  const zeitWahl = () => '<label class="lk-zeit">Zeitraum <select class="tinput" data-lk-zeit>' + ZEITEN.map(z => '<option value="' + z[0] + '"' + (z[0] === ovZeit() ? ' selected' : '') + '>' + z[1] + '</option>').join('') + '</select></label>';
  const zeitBinden = () => $$('[data-lk-zeit]').forEach(s => s.addEventListener('change', () => { lsSet('pf_lk_zeit', s.value); L.daten = null; datenLaden(); }));
  // In welchem Bereich das Kind gerade ist – nur, was das Spiel wirklich meldet
  function bereichText(s, d) {
    try {
      if (s.id === 'mudi-arena' || s.id === 'plumi-arena') { const p = d.sync[s.id] && d.sync[s.id].pos; return p && !p.all ? 'Welt ' + p.w + ' · Insel ' + p.i : ''; }
      const r = d.acts.filter(x => x.g === s.id && x.z).sort((a, b) => b.t - a.t)[0]; if (!r) return '';
      if (s.id === 'bruch-pizzeria') { const B = window.BPAuswertung; return B && B.BEREICHE[r.z.b] ? (B.stufeName(r.z.b, r.z.stufe || r.z.s) || B.BEREICHE[r.z.b]) : ''; }
      if (s.id === 'rechentrainer') return window.ZehnerAuswertung ? ZehnerAuswertung.art(r.z) + ' bis ' + r.z.zahlenraum : '';
      if (s.id === 'wuerfelnetz') return window.WNAuswertung ? WNAuswertung.ort(r) : '';
    } catch (e) { /* ohne Bereich */ }
    return '';
  }
  // Einschätzung je Kind: braucht Hilfe (Förderhinweis eines Spiels) · übt noch · klappt gut (ab 85 % richtig bei 10+ Aufgaben) · nicht geübt
  const EINSCH = { hilfe: ['warn', 'braucht Hilfe'], uebt: ['', 'übt noch'], gut: ['ok', 'klappt gut'], nicht: ['off', 'nicht geübt'] };
  function einschaetzung(k, liste, T, D) {
    const z = ovKind(k, liste, T, D), d = D.kinder[k.code];
    let art = z.gruppe === 'hilfe' ? 'hilfe' : z.gruppe === 'nicht' ? 'nicht' : z.aufgaben >= 10 && z.richtig / z.aufgaben >= 0.85 ? 'gut' : 'uebt';
    let s = null;
    if (art === 'hilfe') s = (z.felder.find(f => f.art === 'warn') || {}).s;
    else if (art !== 'nicht' && d) { const r = d.acts.slice().sort((a, b) => b.t - a.t)[0]; s = r ? spiel(r.g || 'mudi-arena') : null; }
    const b = s && d ? bereichText(s, { sync: d.sync || {}, acts: d.acts || [] }) : '';
    const wo = art === 'nicht' ? (d && d.zuletzt ? 'zuletzt ' + vorTagen(d.zuletzt) : 'noch nie gespielt') : s ? s.kurz + (b ? ' · ' + b : '') : '';
    return { k, z, art, s, wo };
  }
  const heuteGeuebt = d => !!(d && !d.fehler && ((d.acts || []).some(r => r.t >= heuteAb()) || d.zuletzt >= heuteAb()));
  function namenFenster(titel, gruppen) {
    modal('<h2>' + titel + '</h2>' + gruppen.map(([t, l]) => '<h3 class="lk-gh">' + t + ' <small>' + l.length + '</small></h3>' + (l.length ? '<p class="lk-namen">' + l.map(k => '<span>' + esc(k.name) + '</span>').join('') + '</p>' : '<p class="dbmuted">niemand</p>')).join('')
      + '<div class="mbtns"><button class="btn" data-m="close">Schließen</button></div>');
  }

  /* ----- Übersicht: Stand der Stunde ----- */
  const aktiveAuftraege = P => neueAuftraege(P).filter(a => a.einheit !== 'hinweis' && (!a.bis || a.bis >= heuteAb()));
  function auftragStand(T, a, D) {
    return afFuerWen(T, a).map(k => { const d = D.kinder[k.code]; return { k, s: ZAuftrag.stand(a, ((d && d.acts) || []).map(ZAuftrag.normal), !!(a.erledigt && a.erledigt[k.code])) }; });
  }
  function tabUebersicht() {
    const ks = kinder(), mitCode = ks.filter(k => k.code), T = C.K.T, P = C.plat(T), D = L.daten;
    const kopf = sub => '<div class="lk-kopf"><div><h2>' + esc(C.K.name) + ' ' + hilfeLink('uebersicht', 'Übersicht') + '</h2>' + sub + '</div></div>';
    if (!mitCode.length) {
      const schritt = (n, t, d, knopf) => '<li><span class="pf-schr-n">' + n + '</span><div><b>' + t + '</b><span>' + d + '</span></div>' + knopf + '</li>';
      return '<div class="dash lk-ue">' + kopf('<p class="dbsub">Noch keine Kinder in der Klasse.</p>') + '<section class="dbp pf-schritte"><div class="dbp-h"><div><h3>So geht es los</h3></div></div><ol class="pf-schr">'
        + schritt(1, 'Kinder hinzufügen', 'Jedes Kind bekommt einen Code.', '<button class="tbtn primary" data-go="#/lehrkraft/kinder">Zu den Kindern</button>')
        + schritt(2, 'Anmelde-Codes drucken', 'Kärtchen mit Code und QR-Code.', '<button class="tbtn" data-go="#/lehrkraft/klasse">Zur Klasse</button>')
        + schritt(3, 'Spiele freischalten', 'Lege fest, welche Spiele die Kinder sehen.', '<button class="tbtn" data-go="#/lehrkraft/spiele">Zu den Spielen</button>') + '</ol></section></div>';
    }
    if (!D) return '<div class="dash lk-ue">' + kopf('<p class="dbsub">' + ic('hourglass') + ' Spieldaten werden geladen …</p>') + '</div>';
    const da = mitCode.filter(k => heuteGeuebt(D.kinder[k.code]));
    const sub = '<button type="button" class="lk-heute" id="lkHeute">Heute haben <b>' + da.length + ' von ' + mitCode.length + '</b> Kindern geübt ' + ic('chevron-right') + '</button>';
    const AL = aktiveAuftraege(P), jeKind = {};
    const balkenZ = AL.map(a => { const sa = spiel(a.spiel), st = auftragStand(T, a, D), f = st.filter(x => x.s.fertig).length;
      st.forEach(x => (jeKind[x.k.code] = jeKind[x.k.code] || { k: x.k, s: [] }).s.push(x.s));
      const titel = (sa ? sa.kurz : a.spiel) + ' · ' + ZAuftrag.menge(+a.anzahl || 1, a.einheit) + (a.teil ? ' · ' + ZAuftrag.teilText(a.teil, sa).replace('deine Stufe', 'eigene Stufe') : '');
      return '<button type="button" class="lk-af" data-af-namen="' + esc(a.id) + '"><span class="lk-af-t">' + (sa && sa.icon ? '<img src="' + esc(sa.icon) + '" alt="">' : '') + '<b>' + esc(titel) + '</b>' + (Array.isArray(a.kinder) ? '<em>' + mz(a.kinder.length, 'Kind', 'Kinder') + '</em>' : '') + '<span class="lk-af-n">' + f + ' von ' + st.length + '</span></span>'
        + '<span class="lk-balken' + (f && f === st.length ? ' voll' : '') + '" role="img" aria-label="' + f + ' von ' + st.length + ' fertig"><i style="width:' + (st.length ? Math.round(f / st.length * 100) : 0) + '%"></i></span></button>'; }).join('');
    const alleFertig = Object.values(jeKind).filter(x => x.s.every(s => s.fertig));
    const auftragP = '<section class="dbp lk-feld"><div class="lk-feld-h"><h3>Aufträge heute</h3><button type="button" class="tbtn primary" id="lkAuftrag">' + ic('plus') + '<span>Auftrag geben</span></button></div>'
      + (AL.length ? balkenZ + '<button type="button" class="lk-fertig" id="lkFertig">Alles fertig: <b>' + mz(alleFertig.length, 'Kind', 'Kinder') + '</b> ' + ic('chevron-right') + '</button>' : '')
      + '<a class="lk-link" href="#/lehrkraft/auftraege">Alle Aufträge</a></section>';
    const liste = ovSpiele(T, D), hilfe = mitCode.map(k => einschaetzung(k, liste, T, D)).filter(x => x.art === 'hilfe');
    const hilfeP = '<section class="dbp lk-feld ' + (hilfe.length ? 'lk-rot' : 'lk-gruen') + '"><div class="lk-feld-h"><h3>Brauchen Hilfe</h3>' + zeitWahl() + '</div>'
      + (hilfe.length ? '<ul class="lk-liste">' + hilfe.map(x => '<li class="st-hilfe"><button type="button" data-go="#/lehrkraft/kind/' + encodeURIComponent(x.k.code) + '"><span class="cl-av" aria-hidden="true">' + initials(x.k.name) + '</span><span><b>' + esc(x.k.name) + '</b><em>' + esc(x.wo) + '</em></span><span class="lk-ansehen">Ansehen ' + ic('chevron-right') + '</span></button></li>').join('') + '</ul>'
        : '<p class="lk-leer">' + ic('check') + ' Gerade braucht niemand besondere Hilfe.</p>') + '</section>';
    return '<div class="dash lk-ue">' + kopf(sub) + auftragP + hilfeP + '</div>';
  }
  function bindUebersicht() {
    zeitBinden();
    const T = C.K.T, D = L.daten, mitCode = kinder().filter(k => k.code);
    const h = $('#lkHeute'); if (h) h.addEventListener('click', () => namenFenster('Heute geübt', [['Noch nicht geübt', mitCode.filter(k => !heuteGeuebt(D.kinder[k.code]))], ['Schon geübt', mitCode.filter(k => heuteGeuebt(D.kinder[k.code]))]]));
    const a = $('#lkAuftrag'); if (a) a.addEventListener('click', auftragFenster);
    $$('[data-af-namen]').forEach(b => b.addEventListener('click', () => {
      const x = aktiveAuftraege(C.plat(T)).find(y => y.id === b.dataset.afNamen), st = auftragStand(T, x, D);
      namenFenster(esc((spiel(x.spiel) || {}).kurz || x.spiel), [['Fertig', st.filter(y => y.s.fertig).map(y => y.k)], ['Dabei', st.filter(y => !y.s.fertig && y.s.runden).map(y => y.k)], ['Nicht begonnen', st.filter(y => !y.s.fertig && !y.s.runden).map(y => y.k)]]);
    }));
    const f = $('#lkFertig'); if (f) f.addEventListener('click', () => {
      const je = {}; aktiveAuftraege(C.plat(T)).forEach(x => auftragStand(T, x, D).forEach(y => (je[y.k.code] = je[y.k.code] || { k: y.k, s: [] }).s.push(y.s)));
      const all = Object.values(je), fertig = all.filter(x => x.s.every(s => s.fertig)), nix = all.filter(x => x.s.every(s => !s.fertig && !s.runden));
      namenFenster('Alle Aufträge von heute', [['Alles fertig', fertig.map(x => x.k)], ['Dabei', all.filter(x => !fertig.includes(x) && !nix.includes(x)).map(x => x.k)], ['Nicht begonnen', nix.map(x => x.k)]]);
    });
  }
  // Während der Stunde: einmal je Minute nur die heutigen Runden nachladen
  setInterval(async () => {
    if (document.hidden || !C.K || !L.daten || L.laden || L.tab !== 'uebersicht' || location.hash.indexOf('#/lehrkraft/uebersicht') !== 0 || document.querySelector('.modal-back')) return;
    const D = L.daten; let neu = false;
    for (const k of kinder().filter(x => x.code)) {
      const d = D.kinder[k.code]; if (!d || d.fehler) continue;
      try { const acts = Object.values(await C.readActs(k.code, heuteAb()) || {});
        const da = new Set(d.acts.map(r => r.g + '|' + r.t));
        acts.forEach(r => { if (r && r.t && !da.has(r.g + '|' + r.t)) { d.acts.push(r); if (r.t > (d.zuletzt || 0)) d.zuletzt = r.t; neu = true; } });
      } catch (e) { /* nächste Minute */ }
    }
    if (neu && L.daten === D && L.tab === 'uebersicht' && location.hash.indexOf('#/lehrkraft/uebersicht') === 0 && !document.querySelector('.modal-back')) lkZeigen();
  }, 60000);

  /* ----- Auftrag geben (Fenster) ----- */
  const MENGEN = [['r1', 1, 'runden'], ['r3', 3, 'runden'], ['r5', 5, 'runden'], ['m5', 5, 'minuten'], ['m10', 10, 'minuten']];
  function auftragFenster() {
    const T = C.K.T, klasse = window.ZRahmen.spieleDerKlasse(T), wahl = spiele().filter(s => klasse.includes(s.id) && s.start && s.aktiv), ks = kinder().filter(k => k.code);
    if (!wahl.length) { toast('Schalte zuerst unter „Spiele“ ein Spiel frei.'); return; }
    const neu = () => ({ spiel: (wahl.find(w => !E.some(e => e.spiel === w.id)) || wahl[0]).id, teil: '', menge: 'r3' });
    const E = []; E.push(neu());
    const heute = new Date(); const iso = new Date(heute.getTime() - heute.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const m = modal('<h2>Auftrag geben</h2><div id="lkAfZ"></div><button type="button" class="tbtn" id="lkAfPlus">' + ic('plus') + '<span>Noch ein Spiel</span></button>'
      + '<details class="lk-mehr"><summary>Weitere Einstellungen</summary><label class="pf-sjchk"><input type="radio" name="lkWer" value="alle" checked> Ganze Klasse</label><label class="pf-sjchk"><input type="radio" name="lkWer" value="einzeln"> Einzelne Kinder</label>'
      + '<div class="pf-frei-kids" id="lkKids" hidden>' + ks.map(k => '<label><input type="checkbox" value="' + esc(k.code) + '"> ' + esc(k.name) + '</label>').join('') + '</div>'
      + '<label>Bis wann? <input type="date" class="tinput" id="lkBis" value="' + iso + '" min="' + iso + '"></label>'
      + '<label class="pf-sjchk"><input type="checkbox" id="lkSperre" checked> Andere Spiele erst danach</label></details>'
      + '<div class="pf-err" id="lkAfF" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok" id="lkAfOk">Auftrag starten</button></div>',
      { ok: async m => {
        const f = m.el.querySelector('#lkAfF'), einzeln = m.el.querySelector('[name=lkWer]:checked').value === 'einzeln';
        const codes = einzeln ? Array.from(m.el.querySelectorAll('#lkKids input:checked')).map(x => x.value) : null;
        if (codes && !codes.length) { f.textContent = 'Wähle mindestens ein Kind aus.'; return; }
        const tag = m.el.querySelector('#lkBis').value || iso, bis = new Date(tag + 'T23:59:59').getTime(), sperre = m.el.querySelector('#lkSperre').checked;
        const btn = m.el.querySelector('#lkAfOk'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        const jetzt = Date.now(), neue = E.map((e, i) => { const me = MENGEN.find(x => x[0] === e.menge);
          return { v: 2, id: 'a' + jetzt.toString(36) + i, spiel: e.spiel, text: '', kinder: codes, teil: e.teil, einheit: me[2], anzahl: me[1], quote: 0, grenze: 2, bis, sperre, at: jetzt }; });
        try {
          await C.updateClass(T2 => { const P = C.plat(T2); auftraegeSchreiben(P, auftraege(P).concat(neue)); });
          const r = await anKinderSenden(); m.close(); AF.daten = null; lkZeigen();
          toast(r.fehler ? '⚠️ Gespeichert. ' + mz(r.fehler, 'Kind hat', 'Kinder haben') + ' den Auftrag noch nicht erhalten – das wird nachgeholt.' : '✔ ' + (neue.length === 1 ? 'Auftrag gestartet' : neue.length + ' Aufträge gestartet'));
        } catch (err) { f.textContent = fehlerMeldung(err); btn.disabled = false; btn.textContent = 'Auftrag starten'; }
      } });
    const zeichnen = () => {
      m.el.querySelector('#lkAfZ').innerHTML = E.map((e, i) => {
        const sp = spiel(e.spiel), teile = ZAuftrag.teile(sp).map(x => [x.k, x.k === '' ? 'Da, wo das Kind steht' : x.t.replace('deine Stufe', 'eigene Stufe')]).filter(x => !(x[1] === 'eigene Stufe'));
        return '<div class="lk-afz"><label>Spiel<select class="tinput" data-f="spiel" data-i="' + i + '">' + wahl.map(s => '<option value="' + s.id + '"' + (s.id === e.spiel ? ' selected' : '') + '>' + esc(s.kurz) + '</option>').join('') + '</select></label>'
          + '<label>Aufgaben<select class="tinput" data-f="teil" data-i="' + i + '">' + teile.map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === e.teil ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select></label>'
          + '<label>Menge<select class="tinput" data-f="menge" data-i="' + i + '">' + MENGEN.filter(x => x[2] === 'runden' || (sp && sp.auftragBereiche)).map(x => '<option value="' + x[0] + '"' + (x[0] === e.menge ? ' selected' : '') + '>' + ZAuftrag.menge(x[1], x[2]) + '</option>').join('') + '</select></label>'
          + (E.length > 1 ? '<button type="button" class="tbtn icon ghost" data-weg="' + i + '" aria-label="Spiel entfernen">' + ic('x') + '</button>' : '') + '</div>';
      }).join('');
      m.el.querySelector('#lkAfOk').textContent = E.length === 1 ? 'Auftrag starten' : E.length + ' Aufträge starten';
      m.el.querySelector('#lkAfPlus').hidden = E.length >= wahl.length;
    };
    m.el.addEventListener('change', ev => {
      const x = ev.target; if (x.dataset.f) { const e = E[+x.dataset.i]; e[x.dataset.f] = x.value; if (x.dataset.f === 'spiel') { e.teil = ''; if (!(spiel(e.spiel) || {}).auftragBereiche && e.menge[0] === 'm') e.menge = 'r3'; zeichnen(); } }
      if (x.name === 'lkWer') m.el.querySelector('#lkKids').hidden = x.value !== 'einzeln';
    });
    m.el.addEventListener('click', ev => { const w = ev.target.closest('[data-weg]'); if (w) { E.splice(+w.dataset.weg, 1); zeichnen(); } });
    m.el.querySelector('#lkAfPlus').addEventListener('click', () => { E.push(neu()); zeichnen(); });
    zeichnen();
  }

  /* ----- Kinder ----- */
  function tabKinder() {
    const ks = kinder(), D = L.daten, T = C.K.T, mitCode = ks.filter(k => k.code), ohne = ks.filter(k => !k.code);
    const kopf = '<div class="lk-kopf"><div><h2>Kinder ' + hilfeLink('kinder', 'Kinder') + '</h2><p class="dbsub">' + esc(C.K.name) + ' · ' + mz(ks.length, 'Kind', 'Kinder') + '</p></div><div class="lk-kopf-r">' + (ks.length ? zeitWahl() : '')
      + (mitCode.length && C.K.sid && C.tPerm('kids_manage') ? '<button type="button" class="tbtn" id="wahlAn">' + ic('trash') + '<span>Kinder löschen</span></button>' : '')
      + '<button type="button" class="tbtn primary" id="neuKinder">' + ic('person-add') + '<span>Kind hinzufügen</span></button></div></div>';
    if (L.wahl && L.wahl.klasse === C.K.id && mitCode.length) return '<div class="dash lk-kinderseite"><div class="lk-kopf"><div><h2>Kinder löschen</h2><p class="dbsub">' + esc(C.K.name) + '</p></div></div>' + wahlAnsicht(mitCode) + '</div>';
    if (!ks.length) return '<div class="dash">' + kopf + panel('Noch keine Kinder', '', '<p style="padding:0 18px 18px">Mit „Kind hinzufügen“ legst du Kinder an oder holst sie aus der Schule. Jedes Kind bekommt einen Code für die Anmeldung.</p>') + '</div>';
    let zeilen = '', summe = '';
    if (!D) zeilen = '<p class="lk-leer">' + ic('hourglass') + ' Spieldaten werden geladen …</p>';
    else {
      const liste = ovSpiele(T, D), reihe = { hilfe: 0, uebt: 1, gut: 2, nicht: 3 };
      const E = mitCode.map(k => einschaetzung(k, liste, T, D));
      summe = '<div class="lk-summe">' + ['hilfe', 'uebt', 'gut', 'nicht'].map(a => '<span class="st-' + a + '"><b>' + E.filter(x => x.art === a).length + '</b>' + EINSCH[a][1] + '</span>').join('') + '</div>';
      zeilen = '<ul class="lk-liste lk-kinder">' + E.sort((a, b) => reihe[a.art] - reihe[b.art] || String(a.k.name).localeCompare(String(b.k.name), 'de')).map(x =>
        '<li class="st-' + x.art + '"><button type="button" data-go="#/lehrkraft/kind/' + encodeURIComponent(x.k.code) + '"><span class="cl-av" aria-hidden="true">' + initials(x.k.name) + '</span><span class="lk-kn"><b>' + esc(x.k.name) + '</b></span>'
        + '<span class="lk-tag">' + tag(EINSCH[x.art][0], EINSCH[x.art][1]) + '</span><span class="lk-wo">' + esc(x.wo) + '</span>' + ic('chevron-right') + '</button></li>').join('') + '</ul>';
    }
    const alt = ohne.length ? '<section class="dbp lk-feld"><div class="lk-feld-h"><h3>Ohne Anmelde-Code</h3></div><p class="dbmuted">Diese Kinder stammen aus einer alten Klassenliste des MuDiverse.</p><ul class="lk-liste">' + ohne.map(k => '<li class="lk-neu"><span><b>' + esc(k.name) + '</b></span><button type="button" class="tbtn danger" data-weg="' + esc(k.key) + '">Entfernen</button></li>').join('') + '</ul></section>' : '';
    const S = L.sync && L.sync.klasse === C.K.id ? L.sync : null;
    const probleme = S && (S.fehler < 0 || mitCode.some(k => S.kinder[k.code] && S.kinder[k.code].probleme.length));
    return '<div class="dash lk-kinderseite">' + kopf + summe + '<section class="lk-blank">' + zeilen + '</section>' + alt + (probleme ? syncPanel(ks, S) : '') + '</div>';
  }
  function bindKinder() {
    if (L.wahl && $('#wahlWeg')) {
      const W = L.wahl; wahlKnopf(); spurenLaden(kinder().filter(k => k.code).map(k => k.code), W.info);
      $$('[data-wahl]').forEach(c => c.addEventListener('change', () => { if (c.checked) W.sel.add(c.dataset.wahl); else W.sel.delete(c.dataset.wahl); wahlKnopf(); }));
      $('#wahlAb').addEventListener('click', () => { L.wahl = null; lkZeigen(); });
      $('#wahlWeg').addEventListener('click', () => { const liste = kinder().filter(k => W.sel.has(k.code)); if (liste.length) loeschFrage(liste, () => klasseLoeschen(liste)); });
      return;
    }
    const an = $('#wahlAn'); if (an) an.addEventListener('click', () => { L.wahl = { klasse: C.K.id, sel: new Set(), info: {} }; lkZeigen(); });
    zeitBinden();
    $('#neuKinder').addEventListener('click', () => {
      if (!(C.K.sid && C.tPerm('kids_manage'))) return kinderNeuModal();
      const wahl = modal('<h2>Kind hinzufügen</h2><div class="lk-wahl"><button type="button" class="tbtn" data-m="neu">' + ic('person-add') + '<span><b>Neues Kind anlegen</b><em>Name eingeben, das Kind bekommt einen neuen Code.</em></span></button>'
        + '<button type="button" class="tbtn" data-m="holen">' + ic('arrow-switch') + '<span><b>Aus der Schule holen</b><em>Das Kind hat schon einen Code. Spielstand bleibt.</em></span></button></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button></div>',
        { neu: m => { m.close(); kinderNeuModal(); }, holen: m => { m.close(); holenModal(); } });
      return wahl;
    });
    const ab = $('#abgleich'); if (ab) ab.addEventListener('click', () => abgleichen(false, { bruecke: true }));
    $$('[data-weg]').forEach(b => b.addEventListener('click', () => entfernen(kindNach(b.dataset.weg))));
  }

  /* ----- Seite eines Kindes ----- */
  // Übungstage seit Montag aus den Runden
  function uebungsText(d) {
    const mo = new Date(); mo.setHours(0, 0, 0, 0); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
    const tage = new Set(d.acts.filter(r => r.t >= mo.getTime()).map(r => new Date(r.t).toDateString())).size;
    const letzte = d.acts.reduce((m, r) => Math.max(m, r.t || 0), 0);
    return 'Diese Woche an ' + mz(tage, 'Tag', 'Tagen') + ' geübt' + (letzte ? ', zuletzt ' + vorTagen(letzte) : ', noch nie gespielt');
  }
  function sammle(k, d, sp) {
    const hakt = [], sicher = [];
    sp.forEach(s => { let A = null; try { A = window.Lernstand.analyse(s.id, d); } catch (e) { A = null; } if (!A || A.fehler) return;
      (A.ueben || []).forEach(x => hakt.push(Object.assign({ spiel: s }, x))); (A.staerken || []).forEach(x => sicher.push(Object.assign({ spiel: s }, x))); });
    return { hakt, sicher };
  }
  function tabKind() {
    const T = C.K.T, k = kinder().find(x => x.code === L.kind.code);
    if (!k) return '<div class="dash"><section class="dbp"><div style="padding:18px"><h3>Kind nicht gefunden</h3><p>Dieses Kind ist nicht (mehr) in ' + esc(T.className) + '.</p><p><a href="#/lehrkraft/kinder">Zur Kinderliste</a></p></div></section></div>';
    const d = L.kind.d, frei = freigeschaltetFuer(T, k.code), alle = spiele().filter(s => s.bereit), reiterSp = kindSpieleListe(k, d);
    const r = alle.some(s => s.id === L.kind.reiter) ? L.kind.reiter : '';
    const ok = d && !d.fehler;
    const kopf = '<a class="lk-zurueck" href="#/lehrkraft/kinder">' + ic('chevron-right', 'flip') + ' Kinder</a><div class="kp-head"><div class="kp-who"><span class="cl-av" aria-hidden="true">' + initials(k.name) + '</span><div><h2>' + esc(k.name) + ' ' + hilfeLink('kind', 'Seite eines Kindes') + '</h2><p>'
      + (ok ? uebungsText(d) : d ? 'Spieldaten nicht erreichbar.' : 'Lade …') + ' · Code ' + esc(C.fmtCode(k.code)) + '</p></div></div>'
      + '<div class="kp-act"><button class="tbtn primary" data-kp-eltern' + (ok ? '' : ' disabled') + '>' + ic('file') + '<span>Ausdruck Elterngespräch</span></button><button class="tbtn" data-kp-verwalten>' + ic('gear') + '<span>Verwalten</span></button></div></div>';
    if (r) return '<div class="dash kp">' + kopf + '<button type="button" class="lk-link" data-ku-zurueck>' + ic('chevron-right', 'flip') + ' Alle Spiele von ' + esc(k.name) + '</button>'
      + '<div class="ku lk-einzel">' + kachel(spiel(r), k, frei.includes(r), d) + '<section class="dbp kp-ls">' + lernstandHTML(k, spiel(r), d) + '</section></div></div>';
    return '<div class="dash kp">' + kopf + kindAmpel(k, d, alle, reiterSp, frei) + '</div>';
  }
  /* Seite eines Kindes (30.12.2026, Entwurf A): je Spiel eine Zeile in Ampelfarbe, ungespielte Spiele zugeklappt */
  function kindAmpel(k, d, alle, reiterSp, frei) {
    if (!d) return '<p class="lk-leer">' + ic('hourglass') + ' Spieldaten werden geladen …</p>';
    if (d.fehler) return '<p class="lk-leer">⚠️ Spieldaten nicht erreichbar.</p>';
    const Z = zeitraum(ovZeit()), reihe = { hilfe: 0, uebt: 1, gut: 2, nicht: 3 };
    const icon = s => s.icon ? '<img src="' + esc(s.icon) + '" alt="">' : '<span class="lk-sym" aria-hidden="true">' + s.symbol + '</span>';
    const da = [], ohne = [];
    alle.forEach(s => {
      let u = null; try { u = window.Lernstand.kurz(s.id, d, Z.von, Z.bis); } catch (e) { u = null; }
      if (!u) return ohne.push(s);
      const art = !u.imZeitraum ? 'nicht' : u.hinweis.k === 'warn' ? 'hilfe' : u.aufgaben >= 10 && u.richtig / u.aufgaben >= 0.85 ? 'gut' : 'uebt';
      let text = u.imZeitraum ? [u.pos, u.sub].filter(Boolean).join(' · ') : 'in diesem Zeitraum nicht gespielt';
      if (art === 'hilfe') { const H = sammle(k, d, [s]).hakt[0]; text = 'Hakt bei: ' + (H ? H.t : u.hinweis.t); }
      da.push({ s, art, text });
    });
    da.sort((a, b) => reihe[a.art] - reihe[b.art]);
    const zeile = (s, art, text, marke) => '<li class="st-' + art + '"><button type="button" data-kp-reiter="' + esc(s.id) + '">' + icon(s) + '<span class="lk-spn"><b>' + esc(s.kurz) + '</b><em>' + esc(text) + '</em></span>' + (marke ? '<span class="lk-tag">' + marke + '</span>' : '') + ic('chevron-right') + '</button></li>';
    return '<div class="lk-kopf"><h3 class="lk-h3">Spiele</h3>' + zeitWahl() + '</div>'
      + (da.length ? '<ul class="lk-liste lk-spl">' + da.map(x => zeile(x.s, x.art, x.text + (frei.includes(x.s.id) ? '' : ' · gesperrt'), tag(EINSCH[x.art][0], EINSCH[x.art][1]))).join('') + '</ul>' : '<p class="lk-leer">' + esc(k.name) + ' hat noch nichts gespielt.</p>')
      + (ohne.length ? '<details class="lk-ohne"><summary>' + mz(ohne.length, 'weiteres Spiel', 'weitere Spiele') + ', noch nicht gespielt</summary><ul class="lk-liste lk-spl">' + ohne.map(s => zeile(s, 'nicht', frei.includes(s.id) ? 'freigeschaltet' : 'gesperrt', '')).join('') + '</ul></details>' : '');
  }
  /* ----- Kinder vollständig löschen (30.12.2026): einzeln oder mehrere, immer eine Rückfrage mit Namen ----- */
  // Wann zuletzt gespielt und wie viele Runden – damit bei doppelten Kindern nicht das falsche gelöscht wird
  async function spielSpur(code) {
    const [sy, acts] = await Promise.all([C.readSync(code), C.readActs(code, Date.now() - 365 * DAYMS).catch(() => ({}))]);
    const g = Object.values((sy && sy.games) || {}).filter(x => x && typeof x === 'object'), a = Object.values(acts || {}).filter(x => x && x.t);
    return { t: Math.max(0, ...g.map(x => Math.max(+x.lastRound || 0, +x.lastPlay || 0)), ...a.map(x => +x.t)), n: Math.max(a.length, g.reduce((s, x) => s + (+x.runden || +x.rounds || 0), 0)) };
  }
  const spurText = i => i === undefined ? '…' : i === null ? 'nicht geladen' : i.t ? 'zuletzt gespielt ' + fmtWann(i.t) + (i.n ? ' · ' + mz(i.n, 'Runde', 'Runden') : '') : i.n ? mz(i.n, 'Runde', 'Runden') : 'noch nie gespielt';
  function loeschFrage(liste, fn) {
    confirmBox(liste.length === 1 ? esc(liste[0].name) + ' komplett löschen?' : liste.length + ' Kinder komplett löschen?',
      '<ul class="lk-wegliste">' + liste.map(k => '<li><b>' + esc(k.name) + '</b> <span>Code ' + esc(C.fmtCode(k.code)) + '</span></li>').join('') + '</ul><b>Das lässt sich nicht rückgängig machen.</b> Spielstände, Runden, Monster, Coins und Anmelde-Code werden sofort gelöscht.',
      liste.length === 1 ? 'Endgültig löschen' : liste.length + ' Kinder löschen', fn, true);
  }
  const WEG_FEHLT = 'Entweder sind die neuen Datenbank-Regeln noch nicht veröffentlicht, oder dir fehlt das Recht dazu.';
  async function klasseLoeschen(liste) {
    const weg = []; let fehler = null;
    try {
      await C.trotzSperre(async () => {
        for (const k of liste) { try { await C.kindKomplettLoeschen(k.code, k.name); weg.push(k); } catch (e) { fehler = e; } }
        if (!weg.length) return;
        const codes = new Set(weg.map(k => k.code));
        await C.updateClass(T => {
          weg.forEach(k => { delete C.plat(T).kinder[k.code]; });
          Object.keys(T.students || {}).forEach(id => { if (codes.has(T.students[id].code)) { delete T.students[id]; if (T.open && T.open.scans) delete T.open.scans[id]; } });
          C.protokollRein(T, weg.map(k => ({ art: 'info', text: k.name + ' (' + C.fmtCode(k.code) + ') vollständig gelöscht' })));
        });
      });
    } catch (e) { fehler = e; }
    if (L.sync) weg.forEach(k => { delete L.sync.kinder[k.code]; });
    L.wahl = null; L.daten = null;
    if (location.hash === '#/lehrkraft/kinder') lkZeigen(); else location.hash = '#/lehrkraft/kinder';
    if (fehler) modal('<h2>Nicht alles gelöscht</h2><p>' + weg.length + ' von ' + liste.length + ' gelöscht. ' + esc(fehler.denied ? WEG_FEHLT : fehlerMeldung(fehler)) + '</p><div class="mbtns"><button class="btn" data-m="close">Schließen</button></div>');
    else toast('✔ ' + (weg.length === 1 ? weg[0].name + ' ist gelöscht' : weg.length + ' Kinder gelöscht'));
  }
  // Auswahlliste auf der Seite „Kinder“
  function wahlAnsicht(mitCode) {
    const W = L.wahl;
    return '<p class="dbsub">Hake die Kinder an, die gelöscht werden sollen. Nach Namen sortiert, damit doppelte untereinander stehen.</p><ul class="lk-wahlliste">'
      + mitCode.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'de')).map(k => '<li><label><input type="checkbox" data-wahl="' + esc(k.code) + '"' + (W.sel.has(k.code) ? ' checked' : '') + '><b>' + esc(k.name) + '</b><span data-spur="' + esc(k.code) + '">' + esc(spurText(W.info[k.code])) + '</span><em>Code ' + esc(C.fmtCode(k.code)) + '</em></label></li>').join('')
      + '</ul><div class="lk-wegleiste"><button type="button" class="tbtn" id="wahlAb">Abbrechen</button><button type="button" class="tbtn danger" id="wahlWeg"></button></div>';
  }
  function wahlKnopf() {
    const b = $('#wahlWeg'); if (!b) return; const n = L.wahl.sel.size;
    b.disabled = !n; b.innerHTML = ic('trash') + '<span>' + (n ? mz(n, 'Kind', 'Kinder') + ' löschen' : 'Kinder löschen') + '</span>';
  }
  function spurenLaden(codes, info) {
    codes.filter(c => info[c] === undefined).forEach(async c => {
      try { info[c] = await spielSpur(c); } catch (e) { info[c] = null; }
      $$('[data-spur="' + c + '"]').forEach(x => { x.textContent = spurText(info[c]); });
    });
  }
  function verwaltenFenster(k) {
    const z = (m, icon, t, d, cls) => '<button type="button" class="tbtn' + (cls || '') + '" data-m="' + m + '">' + ic(icon) + '<span><b>' + t + '</b><em>' + d + '</em></span></button>';
    modal('<h2>' + esc(k.name) + ' verwalten</h2><div class="lk-wahl">' + z('name', 'pencil', 'Namen ändern', 'Gilt, sobald das Kind ein Spiel öffnet.') + z('karte', 'key', 'Anmelde-Code drucken', 'Code ' + esc(C.fmtCode(k.code)) + ' mit QR-Code.')
      + (C.K.sid ? z('wechsel', 'arrow-switch', 'In eine andere Klasse', 'Spielstand und Code bleiben.') : '') + z('weg', 'sign-out', 'Aus der Klasse entfernen', 'Der Spielstand bleibt erhalten.') + z('loeschen', 'trash', 'Komplett löschen', 'Spielstand und Code sind danach weg.', ' danger') + '</div><div class="mbtns"><button class="btn ghost" data-m="close">Schließen</button></div>',
      { name: m => { m.close(); umbenennen(k); }, karte: m => { m.close(); codesDrucken(k.code); }, wechsel: m => { m.close(); abgebenModal(k); }, weg: m => { m.close(); entfernen(k); }, loeschen: m => { m.close(); loeschFrage([k], () => klasseLoeschen([k])); } });
  }
  function bindKind() {
    const k = kinder().find(x => x.code === L.kind.code); if (!k) return;
    const wurzel = $('.kp'); if (!wurzel) return;
    const neu = () => lkZeigen();
    zeitBinden();
    if (!L.kind.d && !L.kind.laedt) { L.kind.laedt = true; const code = k.code;
      kindDaten(k).then(x => x, () => ({ fehler: true })).then(x => { L.kind.laedt = false; if (L.kind.code !== code) return; L.kind.d = x; if (L.tab === 'kind') lkZeigen(); }); }
    wurzel.addEventListener('click', async e => {
      const rb = e.target.closest('[data-kp-reiter]'); if (rb) { L.kind.reiter = rb.dataset.kpReiter; neu(); return; }
      const lsb = e.target.closest('[data-ku-ls]'); if (lsb) { L.kind.reiter = lsb.dataset.kuLs; neu(); return; }
      if (e.target.closest('[data-ku-zurueck]')) { L.kind.reiter = ''; neu(); return; }
      if (e.target.closest('[data-kp-verwalten]')) { verwaltenFenster(k); return; }
      if (e.target.closest('[data-kp-eltern]')) { elternFenster(k); return; }
      await kuAktion(e, k, wurzel, neu);
    });
  }

  /* ----- Ausdruck für das Elterngespräch (eine Seite A4) ----- */
  const ELTERN_THEMA = { 'mudi-arena': 'Einmaleins', 'plumi-arena': 'Plus und Minus', kontospiel: 'Plus und Minus mit Minuszahlen', rechentrainer: 'Plus und Minus über den Zehner', 'vorzeichen-labor': 'Malnehmen mit Minuszahlen',
    'prozent-laden': 'Prozentrechnen', 'bruch-pizzeria': 'Bruchrechnen', 'gleichungs-waage': 'Gleichungen lösen', wuerfelnetz: 'Würfel- und Quadernetze' };
  const ELTERN_TIPP = { 'mudi-arena': 'Zwischendurch ein paar Malaufgaben mündlich abfragen, zum Beispiel beim Kochen oder unterwegs.', 'plumi-arena': 'Beim Einkaufen Preise zusammenrechnen und das Rückgeld schätzen lassen.',
    kontospiel: 'Über Guthaben und Schulden sprechen oder Temperaturen über und unter null vergleichen.', rechentrainer: 'Kleine Rechenaufgaben aus dem Alltag stellen und den Rechenweg erzählen lassen.',
    'vorzeichen-labor': 'Sich vom Kind die Vorzeichenregeln an einem Beispiel erklären lassen.', 'prozent-laden': 'Rabatte beim Einkaufen gemeinsam ausrechnen.',
    'bruch-pizzeria': 'Pizza, Kuchen oder Obst gemeinsam teilen und die Teile benennen.', 'gleichungs-waage': 'Zahlenrätsel stellen, zum Beispiel: „Ich denke mir eine Zahl …“', wuerfelnetz: 'Leere Schachteln gemeinsam aufschneiden und wieder zusammenfalten.' };
  const FALL_ELTERN = { 'Guthaben dazunehmen + (+)': 'Zusammenzählen von Plus-Zahlen', 'Schulden dazunehmen + (−)': 'Minuszahlen dazurechnen', 'Guthaben abgeben − (+)': 'Abziehen, auch unter null', 'Schulden abgeben − (−)': 'Minuszahlen abziehen' };
  const elternName = x => FALL_ELTERN[x.t] || String(x.t).replace(/\s*\([^)]*\)/g, '').trim();
  const quoteWort = q => q < 0.7 ? 'oft Fehler' : q < 0.85 ? 'manchmal Fehler' : 'meist richtig';
  // Entwicklung je Spiel: erste gegen zweite Hälfte der Runden im Zeitraum (je mindestens 20 Antworten), sonst nichts
  function entwicklung(acts, g) {
    const rs = acts.filter(r => (r.g || 'mudi-arena') === g).sort((a, b) => a.t - b.t), tot = rs.reduce((s, r) => s + (+r.c || 0) + (+r.f || 0), 0);
    let n = 0, c1 = 0, n1 = 0, c2 = 0, n2 = 0;
    rs.forEach(r => { const a = (+r.c || 0) + (+r.f || 0); if (n + a / 2 <= tot / 2) { n1 += a; c1 += +r.c || 0; } else { n2 += a; c2 += +r.c || 0; } n += a; });
    if (n1 < 20 || n2 < 20) return null;
    const q1 = c1 / n1, q2 = c2 / n2, w1 = quoteWort(q1), w2 = quoteWort(q2);
    return ELTERN_THEMA[g] + ': ' + (w1 === w2 ? 'gleich geblieben, ' + w2 : 'früher ' + w1 + ' → jetzt ' + w2);
  }
  function elternFenster(k) {
    const T = C.K.T, d = L.kind.d; if (!d || d.fehler) return;
    const sjStart = () => { const h = C.heute(), y = h.getMonth() >= 7 ? h.getFullYear() : h.getFullYear() - 1; return new Date(y, 7, 1).getTime(); };
    const O = { zeit: 'sj', text: '', an: { oft: true, gut: true, dran: true, entw: true, tipp: true, frei: true } };
    const ABS = [['oft', 'So oft wurde geübt'], ['gut', 'Das klappt gut'], ['dran', 'Daran wird gearbeitet'], ['entw', 'Entwicklung'], ['tipp', 'So können Sie zu Hause helfen'], ['frei', 'Anmerkungen']];
    const box = document.createElement('div'); box.id = 'druckansicht'; box.className = 'pd eg';
    const alt = document.getElementById('druckansicht'); if (alt) alt.remove();
    const blatt = () => {
      const von = O.zeit === 'sj' ? sjStart() : Date.now() - (+O.zeit) * DAY, acts = d.acts.filter(r => r.t >= von);
      const dz = { sync: {}, acts, monster: null, vorgabe: d.vorgabe };
      const sp = spiele().filter(s => s.bereit && acts.some(r => (r.g || 'mudi-arena') === s.id));
      const S = sammle(k, dz, sp);
      // Monster-Spiele melden ihren Lernstand nicht je Zeitraum, sondern als Gesamtstand
      spiele().filter(s => (s.id === 'mudi-arena' || s.id === 'plumi-arena') && sp.includes(s)).forEach(s => { const M = sammle(k, Object.assign({}, d, { acts }), [s]); S.hakt = S.hakt.filter(x => x.spiel.id !== s.id).concat(M.hakt); S.sicher = S.sicher.filter(x => x.spiel.id !== s.id).concat(M.sicher); });
      const namen = l => Array.from(new Set(l.filter(x => !x.typ && !x.aufg).map(elternName))).slice(0, 6);
      const liste = (l, leer) => l.length ? '<ul>' + l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="eg-leer">' + leer + '</p>';
      const tage = new Set(acts.map(r => new Date(r.t).toDateString())).size;
      const inhalt = {
        oft: '<p>An <b>' + mz(tage, 'Tag', 'Tagen') + '</b>, insgesamt <b>' + mz(acts.length, 'Runde', 'Runden') + '</b>.</p>',
        gut: liste(namen(S.sicher), 'Dazu gibt es noch nicht genug Aufgaben.'),
        dran: liste(namen(S.hakt).length ? namen(S.hakt) : sp.map(s => ELTERN_THEMA[s.id]).filter(Boolean), 'Noch nicht geübt.'),
        entw: liste(sp.map(s => entwicklung(acts, s.id)).filter(Boolean), 'Für eine Aussage zur Entwicklung wurde noch zu wenig geübt.'),
        tipp: liste(['Kurz und regelmäßig üben: lieber öfter 10 Minuten als selten lang.'].concat(sp.map(s => ELTERN_TIPP[s.id]).filter(Boolean).slice(0, 2)), ''),
        frei: O.text.trim() ? '<p class="eg-text">' + esc(O.text.trim()) + '</p>' : '<div class="eg-linien"><i></i><i></i><i></i><i></i></div>'
      };
      return '<section class="pd-blatt eg-blatt"><header class="eg-kopf"><h1>Mathe üben mit Zahlorama</h1><p><b>' + esc(k.name) + '</b> · Klasse ' + esc(T.className) + ' · ' + datumDe(von) + ' bis ' + datumDe(Date.now()) + '</p></header>'
        + ABS.filter(a => O.an[a[0]]).map(a => '<div class="eg-abs eg-' + a[0] + '"><h2>' + a[1] + '</h2>' + inhalt[a[0]] + '</div>').join('') + '</section>';
    };
    box.innerHTML = '<div class="pd-leiste" role="toolbar" aria-label="Druckansicht"><div class="pd-titel"><b>Ausdruck fürs Elterngespräch</b></div>'
      + '<label class="pd-feld">Zeitraum <select id="egZeit" class="tinput"><option value="sj">seit Schuljahresbeginn</option><option value="30">letzte 30 Tage</option><option value="90">letzte 90 Tage</option></select></label>'
      + '<button class="tbtn primary" id="pdDruck">' + ic('file') + '<span>Drucken</span></button><button class="tbtn" id="pdZu">' + ic('x') + '<span>Schließen</span></button></div>'
      + '<div class="eg-wahl">' + ABS.map(a => '<label><input type="checkbox" data-eg="' + a[0] + '" checked> ' + a[1] + '</label>').join('') + '<label class="eg-ta">Eigene Sätze (erscheinen unter „Anmerkungen“)<textarea id="egText" class="tinput" rows="3" maxlength="600"></textarea></label></div>'
      + '<div class="pd-vorschau"><div class="pd-seiten" id="pdSeiten"></div></div>';
    document.body.appendChild(box); document.body.classList.add('pd-an');
    const passen = () => { const v = box.querySelector('.pd-vorschau'), s = box.querySelector('#pdSeiten'); if (v && s) s.style.zoom = String(Math.min(1, (v.clientWidth - 8) / (210 * 96 / 25.4 + 32))); };
    const zeigen = () => { box.querySelector('#pdSeiten').innerHTML = blatt(); passen(); };
    const zu = () => { box.remove(); document.body.classList.remove('pd-an'); window.removeEventListener('resize', passen); window.removeEventListener('hashchange', zu); };
    box.addEventListener('change', e => { if (e.target.id === 'egZeit') O.zeit = e.target.value; if (e.target.dataset.eg) O.an[e.target.dataset.eg] = e.target.checked; zeigen(); });
    box.querySelector('#egText').addEventListener('input', e => { O.text = e.target.value; zeigen(); });
    box.querySelector('#pdDruck').addEventListener('click', () => { const z = box.querySelector('#pdSeiten'), a = z.style.zoom; z.style.zoom = ''; setTimeout(() => { window.print(); z.style.zoom = a; }, 50); });
    box.querySelector('#pdZu').addEventListener('click', zu);
    window.addEventListener('resize', passen); window.addEventListener('hashchange', zu);
    zeigen();
  }

  /* ----- Spiele: nur einstellen ----- */
  function tabSpiele() {
    const T = C.K.T, alle = spiele().filter(s => s.bereit);
    lsSet('zr_spiele:' + C.K.id, true);
    const karten = alle.map(s => {
      const F = freiModus(T, s.id), an = F.modus === 'klasse', seite = (s.seiten || []).find(x => x[0] === 'vorgaben' || x[0] === 'einstellungen');
      const abw = an ? (F.nein.length ? 'gesperrt für ' + mz(F.nein.length, 'Kind', 'Kinder') : '') : (F.ja.length ? 'frei nur für ' + mz(F.ja.length, 'Kind', 'Kinder') : '');
      return '<section class="dbp lk-spiel' + (an || F.ja.length ? '' : ' aus') + '"><div class="lk-spiel-z"><span class="pf-sym" aria-hidden="true">' + (s.icon ? '<img src="' + esc(s.icon) + '" alt="">' : s.symbol) + '</span><div class="lk-spiel-t"><h3>' + esc(s.titel) + '</h3><p>' + esc(s.bereich) + (abw ? ' · <b>' + abw + '</b>' : '') + (!s.aktiv ? ' · ' + tag('warn', 'pausiert') : '') + '</p></div>'
        + '<button type="button" class="lk-schalter' + (an ? ' an' : '') + '" role="switch" aria-checked="' + an + '" data-frei="' + esc(s.id) + '" aria-label="' + esc(s.kurz) + ' für die Klasse"><i></i><span>' + (an ? 'an' : 'aus') + '</span></button></div>'
        + '<div class="lk-spiel-k">' + (seite ? '<a class="tbtn" href="' + esc(seite[3]) + '">' + ic('gear') + '<span>Einstellen</span></a>' : '') + (s.start && s.aktiv ? '<button type="button" class="tbtn" data-spielen="' + esc(s.id) + '">' + ic('play') + '<span>Spielen</span></button>' : '')
        + '<details class="zr-info"><summary>' + ic('book') + '<span>Über das Spiel</span></summary><p class="zr-info-b">' + esc(s.beschreibung) + '</p>' + (s.info ? spielInfoHTML(s) : '') + '</details></div></section>';
    }).join('');
    return '<div class="dash"><div class="lk-kopf"><div><h2>Spiele ' + hilfeLink('spiele', 'Spiele') + '</h2><p class="dbsub">Die Kinder sehen nur Spiele, die an sind.</p></div></div><div class="lk-spiele">' + karten + '</div></div>';
  }
  function bindSpiele() {
    $$('[data-spielen]').forEach(b => b.addEventListener('click', () => selbstSpielen(b.dataset.spielen)));
    $$('[data-frei]').forEach(b => b.addEventListener('click', async () => {
      const id = b.dataset.frei, an = b.getAttribute('aria-checked') !== 'true'; b.disabled = true;
      try {
        await C.updateClass(T => { const P = C.plat(T); P.spiele[id] = an;
          Object.keys(P.kindSpiele || {}).forEach(c => { delete P.kindSpiele[c][id]; if (!Object.keys(P.kindSpiele[c]).length) delete P.kindSpiele[c]; });
          C.protokollRein(T, [{ art: 'info', text: (spiel(id) || {}).kurz + (an ? ' für die Klasse freigeschaltet' : ' für die Klasse gesperrt') }]); });
        const r = await anKinderSenden(); lkZeigen();
        toast(r.fehler ? '⚠️ Gespeichert – wird übertragen, sobald die Verbindung klappt.' : '✔ ' + (spiel(id) || {}).kurz + (an ? ' ist an' : ' ist aus'));
      } catch (e) { fehlerToast(e); lkZeigen(); }
    }));
  }

  /* ----- Klasse ----- */
  function tabKlasse() {
    const K = C.K, M = K.meta || {}, leitung = !!(K.acl && K.acl.owner), n = kinder().filter(k => k.code).length, faellig = !!C.wechselStand(M);
    const zeile = (t, v) => '<div class="lk-feldw"><span>' + t + '</span><b>' + v + '</b></div>';
    const info = '<div class="lk-felder zwei">' + zeile('Name', esc(K.name)) + (M.stufe ? zeile('Jahrgangsstufe', esc(C.stufeText(M.stufe, M.stufeBis))) : '') + (M.schuljahr ? zeile('Schuljahr', esc(M.schuljahr)) : '') + (K.schoolName ? zeile('Schule', esc(K.schoolName)) : '') + zeile('Deine Rolle', leitung ? 'Klassenleitung' : 'Mitlehrkraft') + '</div>'
      + (leitung && M.stufe ? '<div class="tbtnrow"><button class="tbtn" id="klAendern">' + ic('pencil') + '<span>Name und Jahrgangsstufe ändern</span></button></div>' : '');
    const sj = leitung ? panel('Schuljahreswechsel ' + hilfeLink('schuljahr', 'Schuljahreswechsel'), 'Versetzen, übergeben, auflösen oder abschließen. Kinder, Codes und Spielstände bleiben erhalten.', '<div class="tbtnrow"><button class="tbtn' + (faellig ? ' primary' : '') + '" id="sjOeffnen">' + ic('arrow-switch') + '<span>Schuljahreswechsel' + (faellig ? ' – jetzt fällig' : '') + '</span></button></div>', faellig ? 'lk-faellig' : '') : '';
    return '<div class="dash"><div class="lk-kopf"><div><h2>Klasse ' + hilfeLink('klasse', 'Klasse') + '</h2><p class="dbsub">' + esc(K.name) + '</p></div></div><div class="dbgrid g2">'
      + panel(ic('key') + ' Anmelde-Codes', 'Ein Kärtchen je Kind mit Code und QR-Code.', '<div class="tbtnrow"><button class="tbtn primary" id="drucken"' + (n ? '' : ' disabled') + '>' + ic('file') + '<span>Alle drucken</span></button></div>')
      + panel(ic('people') + ' Team', leitung ? 'Mitlehrkräfte sehen und bearbeiten die Klasse wie du.' : 'Die Klassenleitung verwaltet das Team.', '<div id="teamBox"><p class="dbmuted">' + ic('hourglass') + ' Lade Team …</p></div>')
      + panel(ic('info') + ' Angaben', '', info) + sj + '</div>'
      + '<div class="lk-unten">' + (leitung ? '<button class="tbtn danger" id="loeschen">' + ic('trash') + '<span>Klasse auflösen</span></button>' : '<button class="tbtn danger" id="verlassen">' + ic('sign-out') + '<span>Klasse verlassen</span></button>') + '</div></div>';
  }
  function sicherungLaden() {
    const blob = new Blob([JSON.stringify(C.K.T, null, 1)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'Lernplattform_' + String(C.K.name || 'Klasse').replace(/[^\wäöüÄÖÜß-]+/g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function klasseAendern() {
    const M = C.K.meta || {};
    modal('<h2>Name und Jahrgangsstufe</h2><p class="small">Der Klassenname besteht aus Jahrgangsstufe und Buchstabe oder Zusatz.</p><div class="pf-sjrow"><label>Jahrgangsstufe<select id="kaSt" class="tinput">' + stufenOptionen(C.stufeText(M.stufe, M.stufeBis)) + '</select></label><label>Buchstabe oder Name<input id="kaZ" class="tinput" maxlength="12" value="' + esc(M.zusatz || '') + '"></label></div>'
      + '<div class="pf-err" id="kaF" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Speichern</button></div>',
      { ok: async m => {
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true;
        try { const r = await C.versetzen({ stufe: m.el.querySelector('#kaSt').value, zusatz: m.el.querySelector('#kaZ').value, schuljahr: M.schuljahr || C.schuljahrJetzt(), umbenennen: true }); m.close(); KW.liste = null; lkZeigen(); toast('✔ Die Klasse heißt jetzt ' + r.name); }
        catch (e) { m.el.querySelector('#kaF').textContent = fehlerMeldung(e); btn.disabled = false; }
      } });
  }
  function bindKlasse() {
    teamZeigen();
    const sjb = $('#sjOeffnen'); if (sjb) sjb.addEventListener('click', () => wechselModal(false));
    const dr = $('#drucken'); if (dr) dr.addEventListener('click', () => codesDrucken());
    const ae = $('#klAendern'); if (ae) ae.addEventListener('click', klasseAendern);
    const v = $('#verlassen');
    if (v) v.addEventListener('click', () => confirmBox('Klasse ' + esc(C.K.name) + ' verlassen?', 'Du verlierst den Zugang. Die Klassenleitung kann dich wieder hinzufügen.', 'Verlassen', async () => {
      try { await C.klasseVerlassen(); L.daten = null; L.schulAbgl = null; KW.liste = null; location.hash = '#/lehrkraft/start'; toast('✔ Klasse verlassen'); } catch (e) { fehlerToast(e); } }, true));
    const d = $('#loeschen');
    if (d) d.addEventListener('click', () => {
      const name = C.K.name;
      const m = modal('<h2>Klasse wirklich auflösen?</h2><p>Die Klassendaten werden gelöscht – das kann nicht rückgängig gemacht werden. Die Kinder bleiben im Schulverzeichnis.</p><p><button type="button" class="tbtn" data-m="sich">' + ic('download') + '<span>Vorher Sicherung herunterladen</span></button></p>'
        + '<p>Gib zur Bestätigung den Klassennamen <b>' + esc(name) + '</b> ein.</p><input id="bn" class="tinput" autocomplete="off"><div class="pf-err" id="bf" role="alert"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn red" data-m="ok">Auflösen</button></div>',
        { sich: () => sicherungLaden(), ok: async m => {
          if (m.el.querySelector('#bn').value.trim().toLowerCase() !== String(name).trim().toLowerCase()) { m.el.querySelector('#bf').textContent = 'Der Name stimmt nicht.'; return; }
          try { await C.classDelete(); m.close(); L.daten = null; L.schulAbgl = null; KW.liste = null; location.hash = '#/lehrkraft/start'; toast('✔ Klasse aufgelöst'); } catch (e) { m.el.querySelector('#bf').textContent = fehlerMeldung(e); }
        } });
      return m;
    });
  }

  zeichne();
})();
