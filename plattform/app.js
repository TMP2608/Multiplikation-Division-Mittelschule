/* =========================================================================
   Lernplattform – Oberfläche
   #/            Kinder: Anmeldung mit dem 8-stelligen Code
   #/kind        Kinder: Startseite (Heute, meine Spiele)
   #/lehrkraft   Zentraler Lehrkraftbereich im Designsystem des Mathemonsters:
                 Übersicht · Kinder · Spiele · Klasse
   Auswertungen und Einstellungen der einzelnen Spiele öffnen sich in den Spielen
   (Mathemonster: <Monster-Datei>#lehrer). Das Mathemonster wird nicht verändert.
   ========================================================================= */
(function () {
  'use strict';
  const C = window.Kern, esc = C.esc, app = document.getElementById('app');
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const KIND_KEY = 'pf_kind', DAY = 86400000;

  /* ---------- Designsystem (wie im Mathemonster) ---------- */
  const ic = (n, cls) => { const p = (window.DS_ICONS || {})[n]; return p ? '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p.map(d => '<path d="' + d + '"/>').join('') + '</svg>' : ''; };
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="pflg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a63f0"/><stop offset="1" stop-color="#4a36c9"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#pflg)"/><path d="M10.5 9.5h11l-6 6.5 6 6.5h-11" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
  const sideBtn = (act, icon, label) => '<button class="ds-ni" data-p="' + act + '" title="' + esc(label) + '">' + ic(icon) + '<span class="ds-nl">' + esc(label) + '</span></button>';
  function dsShell(o) {
    const nav = o.nav.filter(g => g.items.length).map(g => '<div class="ds-ng">' + (g.group ? '<div class="ds-ngt">' + esc(g.group) + '</div>' : '') + g.items.map(([k, l, i, ext]) =>
      '<button class="ttab ds-ni' + (k === o.active ? ' on' : '') + '" ' + (ext ? 'data-oeffnen="' + ext + '"' : 'data-go="#/lehrkraft/' + k + '"') + (k === o.active ? ' aria-current="page"' : '') + ' title="' + esc(l) + '">' + ic(i) + '<span class="ds-nl">' + esc(l) + '</span></button>').join('') + '</div>').join('');
    return '<div class="ds-app' + (dsRail ? ' rail' : '') + '">'
      + '<aside class="ds-side" aria-label="Navigation"><div class="ds-brand"><span class="ds-logo">' + LOGO + '</span><span class="ds-bt"><b>Lernplattform</b><small>Lehrkraft-Bereich</small></span><button class="ds-ibtn ds-close" data-ds="close" aria-label="Menü schließen">' + ic('x') + '</button></div>'
      + '<div class="ds-unis" aria-hidden="true"><i style="background:#0e9384"></i><i style="background:#6a4ce2"></i><i style="background:#2f7fd6"></i></div>'
      + '<nav class="ttabs ds-nav">' + nav + '</nav>'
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
  function kpi(o) {
    const tag = o.go ? 'button' : 'div';
    return '<' + tag + ' class="dbk' + (o.tone ? ' ' + o.tone : '') + (o.go ? ' click' : '') + '"' + (o.go ? ' data-go="' + o.go + '"' : '') + '><span class="dbk-l"><i aria-hidden="true">' + ic(o.icon) + '</i>' + esc(o.label) + '</span><b class="dbk-v">' + o.value + '</b>'
      + (o.meter != null ? '<span class="dbmeter' + (o.mtone ? ' ' + o.mtone : '') + '"><i style="width:' + Math.max(0, Math.min(100, Math.round(o.meter * 100))) + '%"></i></span>' : '')
      + (o.sub ? '<span class="dbk-s">' + o.sub + '</span>' : '') + (o.go ? '<span class="dbk-go" aria-hidden="true">›</span>' : '') + '</' + tag + '>';
  }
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
  window.addEventListener('hashchange', zeichne);
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-go]'); if (g) { e.preventDefault(); location.hash = g.dataset.go; return; }
    const o = e.target.closest && e.target.closest('[data-oeffnen]');
    if (o) { const s = spiel(o.dataset.oeffnen); if (s && s.auswertung) location.href = s.auswertung; }   // selber Tab: das Monster übernimmt die Anmeldung
  });
  async function zeichne() {
    const [bereich, a] = location.hash.replace(/^#\/?/, '').split('/');
    window.scrollTo(0, 0);
    if (bereich === 'lehrkraft') return lehrkraft(a);
    dsOn(false);
    if (bereich === 'kind') return kindStart();
    return kindLogin();
  }

  /* =======================================================================
     KINDER
     ======================================================================= */
  const kindSitzung = () => { try { return JSON.parse(sessionStorage.getItem(KIND_KEY) || 'null'); } catch (e) { return null; } };
  const kindSetzen = v => { try { if (v) sessionStorage.setItem(KIND_KEY, JSON.stringify(v)); else sessionStorage.removeItem(KIND_KEY); } catch (e) { /* */ } };

  function kindLogin() {
    if (kindSitzung()) { location.hash = '#/kind'; return; }
    app.innerHTML = `
      <div class="start">
        <div class="karte">
          <div class="logo" aria-hidden="true">∑</div>
          <h1>Lernplattform</h1>
          <p class="leise">Gib deinen Code ein.</p>
          <form id="kl" novalidate>
            <input id="code" class="code-eingabe" maxlength="9" placeholder="K7M2-QX4P" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Dein Code">
            <div class="fehler" id="fehler" role="alert"></div>
            <button class="primaer" style="width:100%;min-height:56px;font-size:1.15rem">Los geht's</button>
          </form>
        </div>
        <div class="unten"><button class="leise" data-go="#/lehrkraft">Für Lehrkräfte</button></div>
      </div>`;
    const f = $('#code'); f.focus();
    f.addEventListener('input', () => { $('#fehler').textContent = ''; });
    $('#kl').addEventListener('submit', async e => {
      e.preventDefault();
      const code = C.normCode(f.value), btn = e.target.querySelector('button');
      if (!code) { $('#fehler').textContent = 'Bitte gib zuerst deinen Code ein.'; return; }
      if (!C.validCode(code)) { $('#fehler').textContent = 'Der Code hat 8 Zeichen aus Buchstaben und Ziffern.'; return; }
      btn.disabled = true;
      try {
        if (await C.readMoved(code)) { $('#fehler').textContent = 'Dieser Code wurde geändert. Frag deine Lehrkraft nach dem neuen Code.'; return; }
        const [cmd, name] = await Promise.all([C.readCmd(code), C.readSaveName(code)]);
        if (!cmd && !name) { $('#fehler').textContent = 'Diesen Code kenne ich nicht. Prüfe ihn noch einmal.'; return; }
        kindSetzen({ code }); location.hash = '#/kind';
      } catch (err) { $('#fehler').textContent = 'Keine Verbindung. Bitte Internet prüfen.'; }
      finally { btn.disabled = false; }
    });
  }

  async function kindStart() {
    const s = kindSitzung(); if (!s) { location.hash = '#/'; return; }
    app.innerHTML = '<main><p class="leer">⏳ Lade …</p></main>';
    let cmd = null, name = '';
    try { await loadPlat(); [cmd, name] = await Promise.all([C.readCmd(s.code), C.readSaveName(s.code)]); } catch (e) { /* offline */ }
    name = (cmd && cmd.name) || name || '';
    const pf = (cmd && cmd.pf) || null;
    const freigegeben = pf && Array.isArray(pf.spiele) ? pf.spiele : spiele().filter(x => x.aktiv).map(x => x.id);
    const meine = freigegeben.map(spiel).filter(x => x && x.aktiv && x.start);
    const auftrag = pf && pf.auftrag && meine.find(x => x.id === pf.auftrag.spiel) ? pf.auftrag : null;
    const notiz = PLAT && PLAT.config && PLAT.config.system && PLAT.config.system.notice;
    app.innerHTML = `
      <header class="kopf"><span class="titel">Lernplattform</span>
        <div class="rechts"><span class="info"><span class="breit">Dein Code: </span><span class="code">${esc(C.fmtCode(s.code))}</span></span><button class="klein" id="weg">Abmelden</button></div></header>
      <main>
        <h1>${name ? 'Hallo ' + esc(name) + '!' : 'Hallo!'}</h1>
        ${notiz ? '<div class="hinweis">' + esc(notiz) + '</div>' : ''}
        ${auftrag ? `<div class="heute-karte"><div class="text"><div style="color:#185fa5;font-size:.95rem;font-weight:600">Heute</div>
            <div class="gross">${esc(auftrag.text || spiel(auftrag.spiel).titel)}</div></div>
            <a class="knopf primaer" style="min-height:56px;padding:0 28px;font-size:1.1rem" href="${esc(spiel(auftrag.spiel).start)}">Starten</a></div>` : ''}
        <div class="abschnitt">Meine Spiele</div>
        ${meine.length ? '<div class="raster kind-spiele">' + meine.map(x => `
          <a class="kachel" href="${esc(x.start)}" style="text-decoration:none">
            <span class="symbol">${x.symbol}</span><span class="gross">${esc(x.kurz)}</span><span class="leise">${esc(x.zweck)}</span></a>`).join('') + '</div>'
          : '<p class="leer">Deine Lehrkraft hat noch keine Spiele freigeschaltet.</p>'}
        <p class="leise klein" style="margin-top:24px">Deine Spiele öffnen sich automatisch mit deinem Spielstand.</p>
      </main>`;
    $('#weg').addEventListener('click', () => { kindSetzen(null); location.hash = '#/'; });
  }

  /* =======================================================================
     ZENTRALER LEHRKRAFTBEREICH
     ======================================================================= */
  const L = { tab: 'uebersicht', daten: null, laden: false, kontoForm: false };
  const TABS = { uebersicht: 'Übersicht', kinder: 'Kinder', spiele: 'Spiele', klasse: 'Klasse und Sicherung' };

  async function lehrkraft(tab) {
    dsOn(true);
    if (!C.K) {
      app.innerHTML = '<div class="tgate"><div class="tcard narrow"><h2>' + ic('hourglass') + ' Anmelden …</h2><p>Die Klassendaten werden geladen und entschlüsselt.</p></div></div>';
      await C.restore().catch(() => false);
      if (!(await C.tryAutoLogin())) return lkLogin();
    }
    await loadPlat().catch(() => null);
    L.tab = TABS[tab] ? tab : 'uebersicht';
    lkZeigen();
  }

  function kontoBoxHTML() {
    if (!C.accountsOn()) return '';
    if (C.ADM) return `<div class="acctbox"><p class="small">${ic('key')} Angemeldet als <b>${esc(C.ADM.email)}</b></p><div class="tbtnrow"><button class="tbtn ghost" id="kontoAb">${ic('sign-out')}<span>Konto abmelden</span></button></div></div>`;
    if (!L.kontoForm) return `<div class="acctbox"><p class="small">Mit einem Lehrkraft-Konto kannst du abgesicherte Klassen ändern und Klassen absichern.</p><button class="tbtn" id="kontoAn">${ic('key')}<span>Mit Lehrkraft-Konto anmelden</span></button></div>`;
    return `<div class="acctbox pf-form"><h3>Mit Lehrkraft-Konto anmelden</h3>
        <form id="kf" novalidate>
          <label for="ke">E-Mail-Adresse</label><input id="ke" class="tinput" type="email" autocomplete="username">
          <label for="kp">Passwort</label><input id="kp" class="tinput" type="password" autocomplete="current-password">
          <div id="mfaFeld" hidden><label for="km">Code aus der Authenticator-App</label><input id="km" class="tinput" inputmode="numeric" autocomplete="one-time-code" maxlength="8"></div>
          <div class="pf-err" id="kfehler" role="alert"></div>
          <div class="tbtnrow"><button class="tbtn primary">${ic('key')}<span>Anmelden</span></button></div>
        </form></div>`;
  }
  function kontoBinden(nachher) {
    const an = $('#kontoAn'); if (an) an.addEventListener('click', () => { L.kontoForm = true; nachher(); });
    const ab = $('#kontoAb'); if (ab) ab.addEventListener('click', async () => { C.logout(); if (C.K) await C.loadAcl(); nachher(); toast('Konto abgemeldet.'); });
    const f = $('#kf'); if (!f) return;
    let mfa = false;
    f.addEventListener('submit', async e => {
      e.preventDefault(); const btn = f.querySelector('button'), fe = $('#kfehler'); fe.textContent = '';
      busy(btn, true);
      try {
        if (mfa) await C.loginMfa($('#km').value.trim());
        else {
          const em = $('#ke').value.trim(), pw = $('#kp').value;
          if (!em || !pw) { fe.textContent = 'Bitte E-Mail-Adresse und Passwort eingeben.'; return; }
          const r = await C.login(em, pw);
          if (r.mfa) { mfa = true; $('#mfaFeld').hidden = false; $('#km').focus(); return; }
        }
        L.kontoForm = false; if (C.K) await C.loadAcl(); nachher(); toast('✔ Mit Konto angemeldet');
      } catch (err) { fe.textContent = err.message; }
      finally { busy(btn, false); }
    });
  }

  function lkLogin(neu) {
    dsOn(true);
    const klassen = C.ADM && C.ADM.me && C.ADM.me.classes ? Object.values(C.ADM.me.classes) : [];
    app.innerHTML = `
      <div class="tgate"><div class="tcard narrow pf-form">
        <div class="tlogo big">${LOGO}Lernplattform <span>Lehrkraft-Bereich</span></div>
        <h2>${neu ? 'Neue Klasse anlegen' : 'Lehrkraft anmelden'}</h2>
        <p class="small">${neu ? 'Das Passwort kann nicht zurückgesetzt werden. Ohne Passwort sind die Klassendaten nicht lesbar.' : 'Mit Klassenname und Klassenpasswort – dieselben Klassen wie im Mathemonster.'}</p>
        ${klassen.length && !neu ? '<div class="tbtnrow">' + klassen.map(n => '<button type="button" class="tbtn" data-kl="' + esc(n) + '">' + ic('people') + '<span>' + esc(n) + '</span></button>').join('') + '</div>' : ''}
        <form id="lf" novalidate>
          <label for="kn">Klassenname</label><input id="kn" class="tinput" placeholder="z. B. 7b" autocomplete="off">
          <label for="kpw">Passwort${neu ? ' (mindestens 8 Zeichen)' : ''}</label><input id="kpw" class="tinput" type="password" autocomplete="${neu ? 'new-password' : 'current-password'}">
          ${neu ? '<label for="kpw2">Passwort wiederholen</label><input id="kpw2" class="tinput" type="password" autocomplete="new-password">' : ''}
          <div class="pf-err" id="lfehler" role="alert"></div>
          <div class="tbtnrow"><button class="tbtn primary big" style="width:100%">${neu ? ic('plus') + '<span>Klasse anlegen</span>' : ic('sign-out') + '<span>Anmelden</span>'}</button></div>
        </form>
        <div class="tbtnrow"><button class="tbtn ghost" id="wechsel">${neu ? 'Ich habe schon eine Klasse' : ic('plus') + '<span>Neue Klasse anlegen</span>'}</button></div>
        ${kontoBoxHTML()}
        <div class="tbtnrow"><button class="tbtn ghost" data-go="#/">${ic('play')}<span>Zur Kinder-Startseite</span></button><a class="tbtn ghost" href="${window.MONSTER_DATEI}#admin">${ic('shield-lock')}<span>Plattform-Verwaltung</span></a></div>
      </div></div>`;
    $('#kn').focus();
    $$('[data-kl]').forEach(b => b.addEventListener('click', () => { $('#kn').value = b.dataset.kl; $('#kpw').focus(); }));
    $('#wechsel').addEventListener('click', () => lkLogin(!neu));
    kontoBinden(() => lkLogin(neu));
    $('#lf').addEventListener('submit', async e => {
      e.preventDefault(); const fe = $('#lfehler'), btn = e.target.querySelector('button');
      const n = $('#kn').value.trim(), p = $('#kpw').value;
      if (!n || !p) { fe.textContent = 'Bitte Klassenname und Passwort eingeben.'; return; }
      if (neu && p.length < 8) { fe.textContent = 'Das Passwort braucht mindestens 8 Zeichen.'; return; }
      if (neu && p !== $('#kpw2').value) { fe.textContent = 'Die Passwörter stimmen nicht überein.'; return; }
      busy(btn, true); fe.textContent = '';
      try { if (neu) { await C.classCreate(n, p); toast('✔ Klasse angelegt – merk dir das Passwort gut!'); } else await C.classLogin(n, p); L.daten = null; location.hash = '#/lehrkraft/uebersicht'; lehrkraft('uebersicht'); }
      catch (err) { fe.textContent = err.message; busy(btn, false); }
    });
  }

  /* ---------- Kinder der Klasse: bestehende (Monster) + neu angelegte (Plattform) ---------- */
  function kinder() {
    const T = C.K.T, P = C.plat(T), list = [], codes = new Set();
    Object.values(T.students || {}).forEach(st => { if (st.code) codes.add(st.code); list.push({ key: 'm:' + st.id, id: st.id, name: st.name || '–', code: st.code || '', quelle: 'monster', gespielt: !!st.latest }); });
    Object.values(P.kinder).forEach(k => { if (!codes.has(k.code)) list.push({ key: 'p:' + k.code, name: k.name, code: k.code, quelle: 'plattform', angelegt: k.created }); });
    return list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
  }
  const freigeschaltet = T => { const P = C.plat(T); return spiele().filter(s => s.bereit && (P.spiele[s.id] === undefined ? true : P.spiele[s.id] === true)).map(s => s.id); };

  // Runden der letzten 7 Tage je Kind und Spiel (aus act/<Code>, wie der Wochen-Boss)
  async function datenLaden() {
    if (L.laden) return; L.laden = true; lkZeigen();
    const seit = Date.now() - 7 * DAY, res = {}, ks = kinder().filter(k => k.code);
    let i = 0;
    async function arbeiter() {
      while (i < ks.length) {
        const k = ks[i++];
        try {
          const acts = await C.readActs(k.code, seit), je = {}; let letzte = 0;
          Object.values(acts).forEach(r => { if (!r || typeof r !== 'object') return; const g = r.g || 'mudi-arena', x = je[g] = je[g] || { runden: 0, richtig: 0, falsch: 0 };
            x.runden++; x.richtig += +r.c || 0; x.falsch += +r.f || 0; if (r.t > letzte) letzte = r.t; });
          const sy = await C.readSync(k.code);
          const zuletzt = Math.max(letzte, ...Object.values((sy && sy.games) || {}).map(x => (x && (x.lastRound || 0)) || 0));
          res[k.code] = { je, zuletzt: zuletzt || 0 };
        } catch (e) { res[k.code] = { fehler: true }; }
      }
    }
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    L.daten = { at: Date.now(), kinder: res }; L.laden = false;
    if (location.hash.indexOf('#/lehrkraft') === 0 && C.K) lkZeigen();
  }
  const rundenVon = (code, gid) => { const d = L.daten && L.daten.kinder[code]; if (!d || !d.je) return null; return gid ? ((d.je[gid] && d.je[gid].runden) || 0) : Object.values(d.je).reduce((a, x) => a + x.runden, 0); };

  function lkZeigen() {
    const K = C.K, T = K.T;
    const live = spiele().filter(s => s.bereit && s.auswertung);
    const nav = [
      { items: [['uebersicht', 'Übersicht', 'home']] },
      { group: 'Klasse', items: [['kinder', 'Kinder', 'people'], ['klasse', 'Klasse und Sicherung', 'gear']] },
      { group: 'Spiele', items: [['spiele', 'Freischalten und Auftrag', 'unlock']] },
      { group: 'Auswertungen der Spiele', items: live.map(s => ['spiel-' + s.id, s.kurz, 'link-external', s.id]) }
    ];
    const ctx = '<span class="ds-chip strong">' + ic('people') + esc(T.className) + '</span><span class="ds-chip">' + ic('cloud') + 'verbunden</span>'
      + (K.acl ? '<span class="pill ok" title="Nur berechtigte Lehrkräfte können diese Klasse ändern">' + ic('lock') + ' abgesichert' + (K.schoolName ? ' · ' + esc(K.schoolName) : '') + '</span>' : '');
    const body = { uebersicht: tabUebersicht, kinder: tabKinder, spiele: tabSpiele, klasse: tabKlasse }[L.tab]();
    app.innerHTML = dsShell({ nav, active: L.tab, title: esc(TABS[L.tab]), ctx,
      actions: '<button class="tbtn icon" id="neuLaden" title="Spieldaten neu laden" aria-label="Spieldaten neu laden"' + (L.laden ? ' disabled' : '') + '>' + ic('sync') + '</button>',
      foot: sideBtn('kinderseite', 'play', 'Zur Kinder-Startseite') + sideBtn('abmelden', 'sign-out', 'Abmelden'), body });
    dsApplyTheme();
    $('#neuLaden').addEventListener('click', () => { L.daten = null; datenLaden(); });
    $$('[data-p]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.p === 'abmelden') { C.classLogout(); L.daten = null; lkLogin(); }
      else location.hash = '#/';
    }));
    ({ uebersicht: bindUebersicht, kinder: bindKinder, spiele: bindSpiele, klasse: bindKlasse })[L.tab]();
    if (!L.daten && !L.laden && (L.tab === 'uebersicht' || L.tab === 'kinder')) datenLaden();
  }

  /* ----- Übersicht ----- */
  function tabUebersicht() {
    const ks = kinder(), T = C.K.T, frei = freigeschaltet(T), P = C.plat(T), D = L.daten, mitCode = ks.filter(k => k.code);
    const W = v => D ? v : '<span class="dbna">…</span>';
    const aktiv = D ? mitCode.filter(k => rundenVon(k.code) > 0).length : 0;
    const runden = D ? mitCode.reduce((a, k) => a + (rundenVon(k.code) || 0), 0) : 0;
    const kpis = '<div class="dbgrid k4">'
      + kpi({ icon: 'people', label: 'Kinder', value: String(ks.length), sub: mitCode.length + ' mit Anmelde-Code', go: '#/lehrkraft/kinder' })
      + kpi({ icon: 'pulse', label: 'Aktive Kinder', value: W(aktiv + '<small> / ' + mitCode.length + '</small>'), meter: D && mitCode.length ? aktiv / mitCode.length : null, mtone: 'good', sub: 'mit mindestens einer Runde in 7 Tagen', go: '#/lehrkraft/kinder' })
      + kpi({ icon: 'graph', label: 'Lernrunden', value: W(String(runden)), sub: D && aktiv ? 'Ø ' + (Math.round(runden / aktiv * 10) / 10).toLocaleString('de-DE') + ' je aktivem Kind' : 'in den letzten 7 Tagen' })
      + kpi({ icon: 'apps', label: 'Spiele freigeschaltet', value: String(frei.length), sub: 'von ' + spiele().filter(s => s.bereit).length + ' verfügbaren', go: '#/lehrkraft/spiele' })
      + '</div>';
    const auftrag = P.auftrag ? `<div class="pf-task"><div class="pf-mid"><span>Auftrag für die Kinder</span><b>${esc(P.auftrag.text)}</b></div><button class="tbtn" data-go="#/lehrkraft/spiele">${ic('pencil')}<span>Ändern</span></button></div>` : '';
    const zeilen = spiele().filter(s => s.bereit).map(s => {
      const an = frei.includes(s.id), n = D ? mitCode.filter(k => rundenVon(k.code, s.id) > 0).length : null, r = D ? mitCode.reduce((a, k) => a + (rundenVon(k.code, s.id) || 0), 0) : null;
      return `<tr><td><b>${s.symbol} ${esc(s.titel)}</b></td><td>${an ? tag('ok', 'freigeschaltet') : tag('off', 'aus')}${s.aktiv ? '' : ' ' + tag('warn', 'pausiert')}</td>
        <td>${n == null ? '…' : n + ' von ' + mitCode.length}</td><td>${r == null ? '…' : r}</td>
        <td style="text-align:right;white-space:nowrap">${s.auswertung ? `<button class="tbtn" data-oeffnen="${s.id}" title="Auswertung öffnen">${ic('link-external')}<span>Öffnen</span></button>` : ''}</td></tr>`;
    }).join('');
    const ohne = D ? mitCode.filter(k => D.kinder[k.code] && !D.kinder[k.code].fehler && !rundenVon(k.code)) : [];
    return '<div class="dash">'
      + '<div class="dbhead"><div><h2>' + esc(T.className) + '</h2><p class="dbsub">Letzte 7 Tage · ' + (L.laden ? 'Spieldaten werden geladen …' : D ? 'Stand ' + new Date(D.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' : '') + '</p></div></div>'
      + kpis + auftrag
      + panel('Spiele der Klasse', 'Auswertungen und Spiel-Einstellungen öffnen sich im jeweiligen Spiel.', '<div class="tablewrap"><table class="ttable"><thead><tr><th>Spiel</th><th>Status</th><th>Kinder aktiv</th><th>Runden</th><th></th></tr></thead><tbody>' + zeilen + '</tbody></table></div>')
      + (ohne.length ? panel('In den letzten 7 Tagen nicht gespielt', ohne.length + (ohne.length === 1 ? ' Kind' : ' Kinder'), '<p>' + ohne.map(k => esc(k.name)).join(', ') + '</p>') : '')
      + '</div>';
  }
  function bindUebersicht() { /* Klicks laufen über data-go und data-oeffnen */ }

  /* ----- Kinder ----- */
  function tabKinder() {
    const ks = kinder(), D = L.daten, mitCode = ks.filter(k => k.code);
    const mgmt = '<div class="cl-mgmt"><button class="tbtn primary" id="neuKinder">' + ic('person-add') + '<span>Kinder hinzufügen</span></button>' + (mitCode.length ? '<button class="tbtn" id="drucken">' + ic('file') + '<span>Anmelde-Codes drucken</span></button>' : '') + '</div>';
    if (!ks.length) return '<div class="dash"><div class="dbhead"><div><h2>' + esc(C.K.T.className) + '</h2><p class="dbsub">Kinder</p></div></div>'
      + panel('Noch keine Kinder', 'Lege Kinder an – jedes bekommt einen 8-stelligen Code für die Anmeldung.', mgmt) + '</div>';
    const rows = ks.map(k => {
      const d = D && k.code ? D.kinder[k.code] : null, r = k.code ? rundenVon(k.code) : null;
      const spielt = k.gespielt || (d && (d.zuletzt || r)), status = spielt ? tag('ok', 'spielt') : k.quelle === 'plattform' ? tag(D ? 'warn' : 'off', D ? 'noch nicht gespielt' : 'neu angelegt') : tag('off', 'noch nicht gespielt');
      return `<div class="pf-row">
        <div class="cl-kid"><span class="cl-av" aria-hidden="true">${initials(k.name)}</span><span class="cl-nm"><b>${esc(k.name)}</b><em>${k.code ? esc(C.fmtCode(k.code)) : 'ohne Code'}</em></span></div>
        <div>${status}</div>
        <div>${d && d.zuletzt ? fmtDT(d.zuletzt) : d ? '<span class="dbna">–</span>' : k.code ? '…' : '<span class="dbna">–</span>'}</div>
        <div class="pf-r"><b>${r == null ? (k.code && !D ? '…' : '–') : r}</b></div>
        <div class="pf-acts"><button class="tbtn icon" data-umben="${esc(k.key)}" title="Namen ändern" aria-label="Namen von ${esc(k.name)} ändern">${ic('pencil')}</button><button class="tbtn icon ghost" data-weg="${esc(k.key)}" title="Aus der Klasse entfernen" aria-label="${esc(k.name)} entfernen">${ic('trash')}</button></div>
      </div>`;
    }).join('');
    return '<div class="dash">'
      + '<div class="dbhead"><div><h2>' + esc(C.K.T.className) + '</h2><p class="dbsub">' + ks.length + (ks.length === 1 ? ' Kind' : ' Kinder') + ' · Runden der letzten 7 Tage über alle Spiele</p></div></div>'
      + '<section class="dbp cl-tools"><div class="cl-bar">' + mgmt + '</div></section>'
      + '<section class="dbp cl-list"><div class="pf-row pf-head" aria-hidden="true"><span>Kind</span><span>Status</span><span>Zuletzt gespielt</span><span class="pf-r">Runden</span><span></span></div>' + rows + '</section>'
      + (ks.some(k => k.quelle === 'plattform' && !(D && D.kinder[k.code] && D.kinder[k.code].zuletzt)) ? '<p class="pf-note">' + ic('info') + ' <b>Neu angelegt:</b> Diese Kinder haben das Mathemonster noch nicht gespielt. Ihr Spielstand wird beim ersten Öffnen über die Lernplattform angelegt.</p>' : '')
      + '<div class="nur-druck"><div class="codekarten">' + mitCode.map(k => `<div class="codekarte"><div class="klasse">Klasse ${esc(C.K.T.className)}</div><b>${esc(k.name)}</b><span class="code">${esc(C.fmtCode(k.code))}</span>Mit diesem Code meldest du dich an.</div>`).join('') + '</div></div>'
      + '</div>';
  }
  function kindNach(key) { return kinder().find(k => k.key === key); }
  function bindKinder() {
    $('#neuKinder').addEventListener('click', kinderNeuModal);
    const dr = $('#drucken'); if (dr) dr.addEventListener('click', () => window.print());
    $$('[data-umben]').forEach(b => b.addEventListener('click', () => umbenennen(kindNach(b.dataset.umben))));
    $$('[data-weg]').forEach(b => b.addEventListener('click', () => entfernen(kindNach(b.dataset.weg))));
  }
  function kinderNeuModal() {
    modal('<h2>Kinder hinzufügen</h2><p>Ein Name pro Zeile (Vorname oder Spitzname, höchstens 16 Zeichen). Jedes Kind bekommt einen 8-stelligen Code.</p><textarea id="namen" class="tinput" rows="6" placeholder="Mia&#10;Ben&#10;Lena"></textarea><h3 style="margin:14px 0 4px;font-size:1rem">Kinder, die schon einen Code haben</h3><p>Hat ein Kind schon einen 8-stelligen Code (z. B. weil es das Mathemonster schon spielt), trage hier den Code ein – einen pro Zeile. Der Spielstand bleibt erhalten.</p><textarea id="codes" class="tinput" rows="3" placeholder="K7M2-QX4P" autocapitalize="characters" spellcheck="false"></textarea><div class="pf-err" id="nfehler"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Anlegen</button></div>',
      { ok: async m => {
        const namen = m.el.querySelector('#namen').value.split(/\n+/).map(C.trimName).filter(Boolean);
        const roh = m.el.querySelector('#codes').value.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean), codes = roh.map(C.normCode);
        const falsch = roh.filter((x, i) => !C.validCode(codes[i]));
        if (falsch.length) { m.el.querySelector('#nfehler').textContent = 'Kein gültiger Code: ' + falsch.join(', ') + ' – ein Code hat 8 Zeichen aus Buchstaben und Ziffern.'; return; }
        if (!namen.length && !codes.length) { m.el.querySelector('#nfehler').textContent = 'Bitte mindestens einen Namen oder Code eingeben.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true; btn.textContent = 'Bitte warten …';
        try { const neu = await kinderAnlegen(namen, codes); m.close(); L.daten = null; lkZeigen(); if (neu.length) codesZeigen(neu); else toast('✔ Keine neuen Kinder – alle sind schon in der Klasse.'); if (L.tab === 'kinder' || L.tab === 'uebersicht') datenLaden(); }
        catch (e) { m.el.querySelector('#nfehler').textContent = e.message; btn.disabled = false; btn.textContent = 'Anlegen'; }
      } });
  }
  async function kinderAnlegen(namen, codes) {
    const vergeben = new Set(kinder().map(k => k.code).filter(Boolean)), neu = [], alt = [], fremd = [];
    // vorhandene Codes: nur übernehmen, wenn es den Code wirklich gibt (Spielstand oder Nachricht)
    for (const c of Array.from(new Set(codes || []))) {
      if (vergeben.has(c)) continue;
      if (await C.readMoved(c)) { fremd.push(C.fmtCode(c) + ' (wurde geändert)'); continue; }
      const [cmd, nm] = await Promise.all([C.readCmd(c), C.readSaveName(c)]);
      if (!cmd && !nm) { fremd.push(C.fmtCode(c)); continue; }
      vergeben.add(c); alt.push({ name: C.trimName(nm || (cmd && cmd.name) || '') || 'Kind ' + c.slice(0, 4), code: c, created: Date.now(), vorhanden: true });
    }
    if (fremd.length) throw new Error('Diese Codes kenne ich nicht: ' + fremd.join(', ') + '. Bitte prüfen – es wurde noch nichts gespeichert.');
    for (const n of namen) { const c = await C.freeCode(vergeben); vergeben.add(c); neu.push({ name: n, code: c, created: Date.now() }); }
    if (!neu.length && !alt.length) return [];
    await C.updateClass(T => { const P = C.plat(T); neu.concat(alt).forEach(k => { P.kinder[k.code] = k; }); });
    if (C.K.acl) { const r = await C.linkKids(neu.concat(alt).map(k => k.code)); if (r.foreign.length) toast('⚠️ Nicht alle Kinder konnten der Schule zugeordnet werden.'); }
    const pf0 = pfFuer(C.K.T); for (const k of alt) { try { await C.sendPlatform(k.code, pf0); } catch (e) { /* Freigaben folgen beim nächsten Senden */ } }
    await C.updateClass(T => { const P = C.plat(T); neu.forEach(k => { P.kinder[k.code] = k; }); });
    if (C.K.acl) { const r = await C.linkKids(neu.map(k => k.code)); if (r.foreign.length) toast('⚠️ Nicht alle Kinder konnten der Schule zugeordnet werden.'); }
    const pf = pfFuer(C.K.T); let fehler = 0;
    for (const k of neu) { try { await C.sendCmd(k.code, { name: k.name, pf }); } catch (e) { fehler++; } }
    if (fehler) toast('⚠️ ' + fehler + ' Namen konnten nicht übertragen werden. Bitte Internet prüfen.');
    return neu.concat(alt);
  }
  function codesZeigen(list) {
    modal('<h2>Neue Kinder</h2><p>Gib jedem Kind seinen Code. Unter „Anmelde-Codes drucken“ bekommst du Kärtchen mit den Codes.</p><div class="tablewrap"><table class="ttable"><tbody>' + list.map(k => '<tr><td>' + esc(k.name) + '</td><td><b style="font-family:ui-monospace,Menlo,monospace;letter-spacing:.06em">' + esc(C.fmtCode(k.code)) + '</b></td></tr>').join('') + '</tbody></table></div><div class="mbtns"><button class="btn" data-m="close">Fertig</button></div>');
  }
  function umbenennen(k) {
    if (!k) return;
    modal('<h2>Namen ändern</h2><p>Der neue Name gilt, sobald das Kind das Spiel öffnet.</p><input id="nn" class="tinput" maxlength="16" value="' + esc(k.name) + '"><div class="pf-err" id="nfehler"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Speichern und senden</button></div>',
      { ok: async m => {
        const n = C.trimName(m.el.querySelector('#nn').value); if (!n) { m.el.querySelector('#nfehler').textContent = 'Bitte einen Namen eingeben.'; return; }
        const btn = m.el.querySelector('[data-m="ok"]'); btn.disabled = true;
        try {
          await C.updateClass(T => {
            if (k.quelle === 'monster') { const st = T.students[k.id]; if (st) { st.name = n; if (st.code) st.pendingName = n; } }   // wie im Monster
            else { const P = C.plat(T); if (P.kinder[k.code]) P.kinder[k.code].name = n; }
          });
          if (k.code) await C.sendCmd(k.code, { name: n });
          m.close(); lkZeigen(); toast('✔ Neuer Name für ' + n + ' gesendet');
        } catch (e) { m.el.querySelector('#nfehler').textContent = e.message; btn.disabled = false; }
      } });
  }
  function entfernen(k) {
    if (!k) return;
    confirmBox(esc(k.name) + ' entfernen?', 'Das Kind verschwindet aus der Klassenliste' + (C.K.acl ? ' und wird von dieser Klasse getrennt.' : '.') + ' Sein Spielstand bleibt erhalten.', 'Entfernen', async () => {
      try {
        if (k.code) await C.unlinkKid(k.code);
        await C.updateClass(T => {
          if (k.quelle === 'monster') { delete T.students[k.id]; if (T.open && T.open.scans) delete T.open.scans[k.id]; }   // wie im Monster
          if (k.code) { delete C.plat(T).kinder[k.code]; Object.keys(T.students || {}).forEach(id => { if (T.students[id].code === k.code) { delete T.students[id]; if (T.open && T.open.scans) delete T.open.scans[id]; } }); }
        });
        lkZeigen(); toast('✔ ' + k.name + ' entfernt');
      } catch (e) { toast('⚠️ ' + e.message); }
    }, true);
  }

  /* ----- Spiele: freischalten, Auftrag ----- */
  function pfFuer(T) { const P = C.plat(T); return { spiele: freigeschaltet(T), auftrag: P.auftrag || null, pt: Date.now() }; }
  async function anKinderSenden() {
    const pf = pfFuer(C.K.T), ks = kinder().filter(k => k.code); let fehler = 0;
    for (const k of ks) { try { await C.sendPlatform(k.code, pf); } catch (e) { fehler++; } }
    return { n: ks.length, fehler };
  }
  function tabSpiele() {
    const T = C.K.T, P = C.plat(T), frei = freigeschaltet(T), alle = spiele(), a = P.auftrag;
    const karten = alle.map(s => panel('', '', `
      <div class="pf-game${s.bereit ? '' : ' aus'}">
        <div class="pf-sym" aria-hidden="true">${s.symbol}</div>
        <div class="pf-mid"><h3 style="margin:0">${esc(s.titel)} ${tag('off', esc(s.zweck))}</h3>
          <p>${esc(s.bereich)} · ${esc(s.beschreibung)}</p>
          ${!s.bereit ? '<p>' + tag('off', 'noch nicht angeschlossen') + '</p>' : !s.aktiv ? '<p>' + tag('warn', 'in der Plattform-Verwaltung pausiert') + '</p>' : ''}</div>
        <div class="pf-end">
          ${s.bereit ? `<label class="pf-switch"><input type="checkbox" data-frei="${s.id}" ${frei.includes(s.id) ? 'checked' : ''}> freigeschaltet</label>` : ''}
          ${s.auswertung ? `<button class="tbtn" data-oeffnen="${s.id}">${ic('link-external')}<span>Auswertung und Einstellungen</span></button>` : ''}
        </div>
      </div>`).replace('<div class="dbp-h"><div><h3></h3></div></div>', '')).join('');
    const wahl = alle.filter(s => frei.includes(s.id) && s.start);
    const form = wahl.length ? `
      <form id="af" class="pf-form" novalidate>
        <label for="as">Spiel</label><select id="as" class="tinput">${wahl.map(s => `<option value="${s.id}" ${a && a.spiel === s.id ? 'selected' : ''}>${esc(s.titel)}</option>`).join('')}</select>
        <label for="at">Text für die Kinder</label><input id="at" class="tinput" maxlength="120" value="${a ? esc(a.text) : ''}" placeholder="Spiele heute zwei Runden in der Dschungelwelt.">
        <div class="pf-err" id="afehler"></div>
        <div class="tbtnrow"><button class="tbtn primary">${ic('megaphone')}<span>Auftrag speichern und senden</span></button>${a ? '<button type="button" class="tbtn ghost" id="aweg">' + ic('trash') + '<span>Auftrag entfernen</span></button>' : ''}</div>
      </form>` : '<p class="dbmuted">Schalte zuerst ein Spiel frei.</p>';
    return '<div class="dash">'
      + '<div class="dbhead"><div><h2>Spiele und Auftrag</h2><p class="dbsub">Kinder sehen auf ihrer Startseite nur freigeschaltete Spiele. Einstellungen eines Spiels (z. B. Welten, Rundenzeit, Wochen-Boss) findest du in seiner Auswertung.</p></div></div>'
      + '<div class="dbgrid g2"><div style="display:flex;flex-direction:column;gap:12px">' + karten + '</div>'
      + panel(ic('megaphone') + ' Auftrag für heute', a ? 'Aktuell: ' + esc(a.text) : 'Erscheint groß auf der Startseite der Kinder.', form) + '</div></div>';
  }
  function bindSpiele() {
    $$('[data-frei]').forEach(c => c.addEventListener('change', async () => {
      c.disabled = true;
      try {
        await C.updateClass(T => { const P = C.plat(T); P.spiele[c.dataset.frei] = c.checked; if (P.auftrag && !freigeschaltet(T).includes(P.auftrag.spiel)) P.auftrag = null; });
        const r = await anKinderSenden(); lkZeigen();
        toast(r.fehler ? '⚠️ Gespeichert, aber ' + r.fehler + ' Kinder nicht erreicht.' : '✔ Gespeichert und an ' + r.n + ' Kinder gesendet');
      } catch (e) { toast('⚠️ ' + e.message); lkZeigen(); }
    }));
    const f = $('#af');
    if (f) f.addEventListener('submit', async e => {
      e.preventDefault(); const btn = f.querySelector('.tbtn.primary'), sid = $('#as').value, s = spiel(sid);
      const text = $('#at').value.trim() || ('Spiele heute ' + s.kurz + '.');
      busy(btn, true);
      try { await C.updateClass(T => { C.plat(T).auftrag = { spiel: sid, text, at: Date.now() }; }); const r = await anKinderSenden(); lkZeigen(); toast(r.fehler ? '⚠️ Auftrag gespeichert, ' + r.fehler + ' Kinder nicht erreicht.' : '✔ Auftrag an ' + r.n + ' Kinder gesendet'); }
      catch (err) { $('#afehler').textContent = err.message; busy(btn, false); }
    });
    const w = $('#aweg');
    if (w) w.addEventListener('click', async () => { try { await C.updateClass(T => { C.plat(T).auftrag = null; }); await anKinderSenden(); lkZeigen(); toast('✔ Auftrag entfernt'); } catch (e) { toast('⚠️ ' + e.message); } });
  }

  /* ----- Klasse und Sicherung ----- */
  function tabKlasse() {
    const K = C.K, T = K.T, ADM = C.ADM, own = ADM && ADM.me ? Object.keys(ADM.me.schools || {}) : [];
    let sicher;
    if (K.acl) sicher = `<p>${ic('lock')} Diese Klasse ist abgesichert${K.schoolName ? ' und gehört zur Schule <b>' + esc(K.schoolName) + '</b>' : ''}. Nur berechtigte Lehrkräfte können sie ändern.</p>` + kontoBoxHTML();
    else if (!C.accountsOn()) sicher = '<p>Lehrkraft-Konten sind auf dieser Plattform nicht eingerichtet.</p>';
    else if (!ADM) sicher = '<p>Mit einem Lehrkraft-Konto kannst du die Klasse absichern: Dann dürfen nur berechtigte Lehrkräfte deiner Schule sie ändern.</p>' + kontoBoxHTML();
    else if (!C.can('classes_own')) sicher = '<p>Deinem Konto fehlt das Recht, Klassen abzusichern.</p>' + kontoBoxHTML();
    else if (!own.length) sicher = '<p>Du bist noch keiner Schule zugeordnet. Bitte die Plattform-Verwaltung fragen.</p>' + kontoBoxHTML();
    else sicher = `<div class="pf-form">${own.length > 1 ? '<label for="ss">Schule</label><select id="ss" class="tinput">' + own.map(s => '<option value="' + esc(s) + '">' + esc(s) + '</option>').join('') + '</select>' : ''}<div class="tbtnrow"><button class="tbtn primary" id="sichern">${ic('lock')}<span>Klasse absichern</span></button></div></div>` + kontoBoxHTML();
    return '<div class="dash"><div class="dbhead"><div><h2>' + esc(T.className) + '</h2><p class="dbsub">' + kinder().length + ' Kinder · Anmeldung mit Klassenname und Klassenpasswort</p></div></div><div class="dbgrid g2">'
      + panel(ic('shield-lock') + ' Absicherung', '', sicher)
      + panel(ic('database') + ' Datensicherung', 'Lädt alle Klassendaten (auch die der Spiele) als Datei herunter.', '<div class="tbtnrow"><button class="tbtn" id="export">' + ic('download') + '<span>Sicherung herunterladen</span></button></div>')
      + panel(ic('info') + ' Klassenname', '', '<p class="dbmuted">Der Klassenname ist mit dem Passwort verknüpft und kann nicht geändert werden – wie im Mathemonster.</p>')
      + panel(ic('trash') + ' Klasse löschen', 'Löscht die Klassendaten in der Cloud für alle Spiele. Spielstände der Kinder bleiben erhalten.', '<div class="tbtnrow"><button class="tbtn danger" id="loeschen">' + ic('trash') + '<span>Klasse löschen</span></button></div>')
      + '</div></div>';
  }
  function bindKlasse() {
    kontoBinden(() => lkZeigen());
    $('#export').addEventListener('click', () => {
      const T = C.K.T, blob = new Blob([JSON.stringify(T, null, 1)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'Lernplattform_' + String(T.className || 'Klasse').replace(/[^\wäöüÄÖÜß-]+/g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
    const s = $('#sichern');
    if (s) s.addEventListener('click', async () => {
      const sid = $('#ss') ? $('#ss').value : Object.keys(C.ADM.me.schools)[0]; busy(s, true);
      try { await C.secureClass(sid); const r = await C.linkKids(kinder().filter(k => k.code).map(k => k.code)); lkZeigen(); toast('✔ Klasse abgesichert · ' + r.ok + ' Kinder zugeordnet'); }
      catch (e) { toast(e.denied ? '⚠️ Diese Klasse ist bereits einer Lehrkraft zugeordnet oder dir fehlt das Recht dazu.' : '⚠️ Absichern hat nicht geklappt.'); busy(s, false); }
    });
    $('#loeschen').addEventListener('click', () => {
      const name = C.K.T.className;
      modal('<h2>Klasse wirklich löschen?</h2><p>Das kann nicht rückgängig gemacht werden. Lade vorher eine Sicherung herunter. Gib zur Bestätigung den Klassennamen <b>' + esc(name) + '</b> ein.</p><input id="bn" class="tinput" autocomplete="off"><div class="pf-err" id="bf"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn red" data-m="ok">Endgültig löschen</button></div>',
        { ok: async m => {
          if (m.el.querySelector('#bn').value.trim().toLowerCase() !== String(name).trim().toLowerCase()) { m.el.querySelector('#bf').textContent = 'Der Name stimmt nicht.'; return; }
          try { await C.classDelete(); m.close(); L.daten = null; lkLogin(); toast('✔ Klasse gelöscht'); } catch (e) { m.el.querySelector('#bf').textContent = e.denied ? 'Dir fehlt das Recht, diese Klasse zu löschen.' : 'Löschen hat nicht geklappt.'; }
        } });
    });
  }

  zeichne();
})();
