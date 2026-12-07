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
          <div class="logo" aria-hidden="true">∑</div>
          <h1>Lernplattform</h1>
          <p class="leise">Gib deinen Code ein.</p>
          <form id="kl" novalidate>
            <input id="code" class="code-eingabe" maxlength="24" placeholder="K7M2-QX4P" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" inputmode="text" enterkeyhint="go" aria-label="Dein Code" aria-describedby="fehler">
            <div class="fehler" id="fehler" role="alert"></div>
            <button class="primaer" style="width:100%;min-height:56px;font-size:1.15rem">Los geht's</button>
          </form>
        </div>
        <div class="unten"><button class="leise" data-go="#/lehrkraft">Für Lehrkräfte</button></div>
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
     Hat das Kind das Mathemonster noch nie gespielt, erscheint nichts. */
  function kindMonsterDaten(code, sync) {
    const xpLevel = xp => { let L = 1, r = +xp || 0; while (L < 50 && r >= 100 + 25 * (L - 1)) { r -= 100 + 25 * (L - 1); L++; } return L; };   // wie im Mathemonster (ab 1.32: Level 1–50)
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
  function kindMonsterHTML(code, sync) {
    if (typeof monsterStage !== 'function') return '';
    const m = kindMonsterDaten(code, sync); if (!m) return '';
    const mm = spiele().find(x => x.id === 'mudi-arena' && x.aktiv && x.start);
    return '<div class="kind-monster"><div class="km-buehne">' + monsterStage({ look: m.look, level: m.level, stage: m.stage, form: m.form, merk: m.merk, blink: true, cls: m.anim ? 'manim-' + m.anim : '', size: 84, deko: 6 }) + '</div>'
      + '<div class="km-text"><div class="gross">Dein Monster wartet auf dich!</div><div class="leise">Level ' + m.level + ' · ' + esc(STAGE_NAMES[m.stage != null ? m.stage : stageFor(m.level)]) + '</div>'
      + (m.rang ? '<div class="km-rang">' + ['🥉 Bronze', '🥈 Silber', '🥇 Gold', '💎 Diamant', '👑 Meister'][m.rang - 1] + ' im Mathemonster</div>' : '')
      + (mm ? '<a class="knopf primaer" href="' + esc(mm.start) + '">Zum Mathemonster</a>' : '') + '</div></div>';
  }
  async function kindStart() {
    const s = kindSitzung(); if (!s) { location.hash = '#/'; return; }
    app.innerHTML = '<main><p class="leer">⏳ Lade …</p></main>';
    let cmd = null, name = '', sync = null;
    try { await loadPlat(); [cmd, name, sync] = await Promise.all([C.readCmd(s.code), C.readSaveName(s.code), C.readSync(s.code).catch(() => null)]); } catch (e) { /* offline */ }
    name = (cmd && cmd.name) || name || '';
    if (name && s.name !== name) kindSetzen({ code: s.code, name });   // Name für die Spiele (z. B. Zehnerübergang)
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
        ${kindMonsterHTML(s.code, sync)}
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
  const L = { tab: 'uebersicht', daten: null, laden: false, kontoForm: false, sync: null, syncLaeuft: false };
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
    if (!L.sync || L.sync.klasse !== C.K.id || Date.now() - L.sync.at > 5 * 60000) abgleichen(true);
  }
  /* Abgleich mit der Cloud und den Spielen (Kern.abgleich). still = ohne Meldung, nur Anzeige. */
  /* Mathemonster im Hintergrund abgleichen: Das Monster wird unsichtbar in einem Rahmen geöffnet (#abgleich),
     übernimmt die neuen Plattform-Kinder in seine Klassenliste (mit Startspielstand) und meldet das Ergebnis.
     So sind neu angelegte Kinder sofort auch in der Mathemonster-Auswertung, ohne dass die Lehrkraft etwas tun muss. */
  let brueckeLetzte = 0;
  function monsterBruecke() {
    const m = spiele().find(x => x.id === 'mudi-arena');
    if (!m || !m.bereit || !window.MONSTER_DATEI) return Promise.resolve({ ok: false, msg: 'Mathemonster nicht eingebunden' });
    brueckeLetzte = Date.now();
    return new Promise(resolve => {
      const f = document.createElement('iframe'); let fertig = false;
      f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = 'Abgleich Mathemonster';
      f.style.cssText = 'position:absolute;width:1px;height:1px;left:-9999px;top:0;border:0;opacity:0;pointer-events:none';
      const ende = r => { if (fertig) return; fertig = true; window.removeEventListener('message', an); clearTimeout(zeit); setTimeout(() => f.remove(), 50); resolve(r); };
      const an = e => { if (e.source === f.contentWindow && e.data && e.data.type === 'mm-abgleich') ende(e.data); };
      const zeit = setTimeout(() => ende({ ok: false, msg: 'Mathemonster hat nicht geantwortet (Zeitüberschreitung)' }), 30000);
      window.addEventListener('message', an);
      f.src = window.MONSTER_DATEI + '#abgleich';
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
      // Kinder, die im Mathemonster noch fehlen: Monster im Hintergrund abgleichen, danach Klasse neu laden und nochmals prüfen
      if (r.wartet && (opt.bruecke || Date.now() - brueckeLetzte > 60000)) {
        const b = await monsterBruecke();
        if (b.ok) { await C.reloadClass(); r = await C.abgleich({ pf: code => pfFuer(C.K.T, code), pfGewollt: true }); }
        else { try { await C.updateClass(T => { C.protokollRein(T, [{ art: 'fehler', text: 'Mathemonster-Abgleich: ' + (b.msg || 'unbekannter Fehler') }]); }); } catch (e) { /* Anzeige reicht */ } r.bruecke = b.msg || 'fehlgeschlagen'; }
      }
      r.klasse = C.K.id; L.sync = r;
      if (!still || r.fehler) toast(r.fehler ? '⚠️ Abgleich: ' + r.fehler + (r.fehler === 1 ? ' Kind' : ' Kinder') + ' mit Fehler – Details unter „Kinder“' : '✔ Abgleich fertig' + (r.repariert ? ' · ' + r.repariert + ' repariert' : ''));
    } catch (e) { L.sync = { at: Date.now(), klasse: C.K && C.K.id, kinder: {}, fehler: -1, text: e.message }; if (!still) toast('⚠️ Abgleich nicht möglich: ' + e.message); }
    L.syncLaeuft = false;
    if (location.hash.indexOf('#/lehrkraft') === 0 && C.K) lkZeigen();
    return L.sync;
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
  // eine gemeinsame Liste für Plattform, Mathemonster, Kontospiel und Zehnerübergang (Kern.kinderListe)
  const kinder = () => C.kinderListe(C.K.T);
  const freigeschaltet = T => { const P = C.plat(T); return spiele().filter(s => s.bereit && (P.spiele[s.id] === undefined ? true : P.spiele[s.id] === true)).map(s => s.id); };
  // Freigabe für ein einzelnes Kind: T.plattform.kindSpiele[<Code>][<Spiel>] = true/false weicht von der Klasse ab
  const kindAbw = (T, code) => { const P = C.plat(T); return (code && P.kindSpiele && P.kindSpiele[code]) || {}; };
  const freigeschaltetFuer = (T, code) => { const klasse = freigeschaltet(T), a = kindAbw(T, code);
    return spiele().filter(s => s.bereit && (a[s.id] === undefined ? klasse.includes(s.id) : a[s.id] === true)).map(s => s.id); };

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
    const S = L.sync && L.sync.klasse === C.K.id ? L.sync : null;
    const rows = ks.map(k => {
      const d = D && k.code ? D.kinder[k.code] : null, r = k.code ? rundenVon(k.code) : null;
      const spielt = k.gespielt || (d && (d.zuletzt || r)), sy = S && k.code ? S.kinder[k.code] : null;
      const status = (spielt ? tag('ok', 'spielt') : k.quelle === 'plattform' ? tag(D ? 'warn' : 'off', D ? 'noch nicht gespielt' : 'neu angelegt') : tag('off', 'noch nicht gespielt'))
        + (!k.code ? ' ' + tag('warn', 'ohne Code') : !sy ? '' : sy.status === 'fehler' ? ' <span class="pill off" title="' + esc(sy.probleme.join(' · ')) + '">' + ic('alert') + ' Fehler</span>' : sy.status === 'wartet' ? ' <span class="pill miss" title="' + esc(sy.hinweis) + '">' + ic('hourglass') + ' Monster folgt</span>' : ' <span class="pill ok" title="In allen Spielen bereit">' + ic('check') + ' synchron</span>');
      return `<div class="pf-row">
        <button class="cl-kid pf-kidbtn" data-kind="${esc(k.key)}" title="Spielübersicht von ${esc(k.name)}"${k.code ? '' : ' disabled'}><span class="cl-av" aria-hidden="true">${initials(k.name)}</span><span class="cl-nm"><b>${esc(k.name)}</b><em>${k.code ? esc(C.fmtCode(k.code)) : 'ohne Code'}</em></span></button>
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
      + syncPanel(ks, S)
      + '</div>';
  }
  /* ----- Spielübersicht eines Kindes (Pop-up) -----
     Eine Kachel je verfügbarem Spiel: Freigabe (mit Schloss) und – wenn frei – der Stand in der Sprache des Spiels.
     Quellen (nur echte Daten): sync/<Code>/games/<Spiel> (vom Spiel gemeldet), act/<Code> (Runden der Spiele),
     beim Mathemonster ersatzweise der Spielstand aus der Klassenliste (T.students[…].pos, vom Monster berechnet). */
  const DAYMS = 86400000;
  const fmtWann = ms => { if (!ms) return ''; const d = Math.floor((Date.now() - ms) / DAYMS); return d <= 0 ? 'heute' : d === 1 ? 'gestern' : d < 7 ? 'vor ' + d + ' Tagen' : 'am ' + fmtDT(ms); };
  const balken = (wert, max) => '<span class="ku-bar" aria-hidden="true"><i style="width:' + (max ? Math.max(3, Math.min(100, Math.round(wert / max * 100))) : 0) + '%"></i></span>';
  const zeile = (l, v) => '<div class="ku-z"><span>' + l + '</span><b>' + v + '</b></div>';
  const KS_STUFEN = ['', 'Mit Sicherheitsnetz', 'Karten allein legen', 'Rechnen und prüfen', 'Kopfrechnen'];
  const KS_ZIEL = 7;   // wie im Kontospiel: ab 7 Sternen ist eine Stufe geschafft
  const UZ_ART = { plus: 'Plus', minus: 'Minus', gemischt: 'Plus und Minus' };
  // je Spiel: (Daten) → {zuletzt, html} oder null = noch nicht gespielt
  const STAND = {
    'mudi-arena': d => {
      const g = d.sync['mudi-arena'] || null, st = d.monster, pos = (g && g.pos) || (st && st.pos) || null, ausListe = !(g && g.pos) && !!(st && st.pos);
      const gespielt = (g && (+g.rounds || 0) > 0) || (st && st.latest && (+st.latest.rounds || 0) > 0);
      if (!gespielt) return null;   // nur Startspielstand: noch keine Runde
      if (!pos) return { zuletzt: g.lastRound, html: zeile('Runden', g.rounds || 0) + '<p class="ku-hint">Die Insel erscheint, sobald das Kind mit der aktuellen Version spielt.</p>' };
      const kopf = '<div class="ku-ort"><span>' + esc(pos.u) + ' · Welt ' + pos.w + ' von ' + pos.wn + '</span><b>' + esc(pos.wt) + '</b><em>' + esc(pos.lt) + '</em></div>';
      const insel = pos.all ? zeile('Inseln', 'alle geschafft') : zeile('Insel ' + pos.i + ' von ' + pos.n, esc(pos.il)) + balken(pos.ok, pos.n);
      const mehr = zeile('Sterne in der Welt', pos.ws + ' von ' + pos.wm);
      return { zuletzt: g ? g.lastRound : 0, html: kopf + insel + mehr + (ausListe ? '<p class="ku-hint">Stand aus der Klassenliste – wird genauer, sobald das Kind wieder spielt.</p>' : '') };
    },
    kontospiel: d => {
      const ps = d.acts.filter(r => r.g === 'kontospiel').sort((a, b) => b.t - a.t);
      if (!ps.length) return null;
      const z0 = ps[0].z || {}, stufe = +z0.stufe || 0, inStufe = ps.filter(r => +(r.z || {}).stufe === stufe && !(r.z || {}).abgebrochen);
      const best = inStufe.reduce((a, r) => Math.max(a, +(r.z || {}).sterne || 0), 0), von = (inStufe[0] && (inStufe[0].z || {}).anzahl) || z0.anzahl || 0;
      const punkte = '<span class="ku-dots" aria-label="Stufe ' + stufe + ' von 4">' + [1, 2, 3, 4].map(n => '<i class="' + (n < stufe ? 'ok' : n === stufe ? 'on' : '') + '"></i>').join('') + '</span>';
      return { zuletzt: ps[0].t, html: '<div class="ku-ort"><span>Stufe ' + stufe + ' von 4 ' + punkte + '</span><b>' + esc(KS_STUFEN[stufe] || '–') + '</b></div>'
        + (inStufe.length ? zeile('Bestwert', best + (von ? ' von ' + von : '') + ' Sterne') + balken(best, von || 10) : zeile('Bestwert', 'noch keine fertige Partie'))
        + (best >= KS_ZIEL && stufe < 4 ? '<p class="ku-hint ok">' + ic('check') + ' Stufe geschafft – bereit für Stufe ' + (stufe + 1) + '</p>' : '')
        + zeile('Partien', ps.length) };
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
    const V = C.plat(T).vorgaben || {}, rt = V.rechentrainer || {};
    return { sync: (sy && sy.games) || {}, acts: Object.values(acts || {}).filter(r => r && typeof r === 'object'), monster: st, vorgabe: (rt.kinder && rt.kinder[k.code]) || rt.klasse || null };
  }
  /* Schwierigkeit im Mathemonster – je Kind, nur hier einstellbar (Vorgabe 'mudi-arena': {stufe, t}); das Kind sieht sie nicht */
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
      + '<button class="dblink" data-ku-frei="' + esc(s.id) + '">' + (frei ? 'Sperren' : 'Freischalten') + '</button>'
      + (frei && d && !d.fehler && window.Lernstand ? '<button class="dblink ku-ls" data-ku-ls="' + esc(s.id) + '">Lernstand ›</button>' : '') + '</div>';
    return '<section class="ku-card' + (frei ? '' : ' zu') + '">' + kopf + '<div class="ku-b">' + body + '</div>' + (frei && s.id === 'mudi-arena' ? mmDiffHTML(k) : '') + aktion + '</section>';
  }
  /* Lernstand eines Kindes in einem Spiel (Detail im Pop-up) – Spielfortschritt und Lernerfolg getrennt */
  function lernstandHTML(k, s, d) {
    const kopf = '<div class="ku-head"><button class="ku-x" data-ku-zurueck aria-label="Zurück zur Übersicht">' + ic('chevron-right', 'flip') + '</button><span class="ku-sym" aria-hidden="true">' + s.symbol + '</span><div><h2>' + esc(s.kurz) + ' · Lernstand</h2><p>' + esc(k.name) + ' · ' + esc(C.fmtCode(k.code)) + '</p></div><button class="ku-x" data-m="close" aria-label="Schließen">' + ic('x') + '</button></div>';
    if (!d) return kopf + '<div class="ku-leer">' + ic('hourglass') + ' Lade …</div>';
    let A = null; try { A = window.Lernstand.analyse(s.id, d); } catch (e) { A = { fehler: true }; }
    if (!A) return kopf + '<div class="ls-leer">' + ic('play') + '<b>Noch nicht gespielt</b><span>Sobald ' + esc(k.name) + ' Runden spielt, erscheint hier der Lernstand.</span></div>';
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
  function kindUebersicht(k) {
    if (!k || !k.code) return;
    let d = null;
    const inhalt = () => {
      const T = C.K.T, frei = freigeschaltetFuer(T, k.code), alle = spiele().filter(s => s.bereit), n = alle.filter(s => frei.includes(s.id)).length;
      const zul = d && !d.fehler ? alle.map(s => { try { const r = frei.includes(s.id) && (STAND[s.id] || (x => standAllgemein(x, s.id)))(d); return r ? r.zuletzt || 0 : 0; } catch (e) { return 0; } }).reduce((a, b) => Math.max(a, b), 0) : 0;
      return '<div class="ku-head"><span class="cl-av" aria-hidden="true">' + initials(k.name) + '</span><div><h2>' + esc(k.name) + '</h2><p>' + esc(C.fmtCode(k.code)) + ' · ' + n + ' von ' + alle.length + ' Spielen frei' + (zul ? ' · zuletzt aktiv ' + fmtWann(zul) : '') + '</p></div><button class="tbtn" data-ku-druck title="Anmeldekarte drucken">' + ic('file') + '<span>Code drucken</span></button><button class="ku-x" data-m="close" aria-label="Schließen">' + ic('x') + '</button></div>'
        + '<div class="ku-grid">' + alle.map(s => kachel(s, k, frei.includes(s.id), d)).join('') + '</div>';
    };
    let detail = null;
    const ansicht = () => detail ? lernstandHTML(k, spiel(detail), d) : inhalt();
    const m = modal('<div class="ku" id="ku">' + ansicht() + '</div>');
    m.el.querySelector('.modal').classList.add('ku-modal');
    const neu = () => { const box = m.el.querySelector('#ku'); if (box) { box.innerHTML = ansicht(); const mo = m.el.querySelector('.modal'); if (mo) mo.scrollTop = 0; } };
    m.el.addEventListener('click', async e => {
      if (e.target.closest('[data-ku-druck]')) { m.close(); codesDrucken(k.code); return; }
      const lsb = e.target.closest('[data-ku-ls]'); if (lsb) { detail = lsb.dataset.kuLs; neu(); return; }
      if (e.target.closest('[data-ku-zurueck]')) { detail = null; neu(); return; }
      const df = e.target.closest('[data-ku-diff]');
      if (df) {
        const stufe = df.dataset.kuDiff; if (stufe === mmStufe(C.K.T, k.code)) return;
        m.el.querySelectorAll('[data-ku-diff]').forEach(b => { b.disabled = true; });
        let soll = null;
        try {
          await C.updateClass(T => {
            const P = C.plat(T); P.vorgaben = P.vorgaben && typeof P.vorgaben === 'object' ? P.vorgaben : {};
            const V = P.vorgaben['mudi-arena'] = P.vorgaben['mudi-arena'] || {}; V.kinder = V.kinder && typeof V.kinder === 'object' ? V.kinder : {};
            if (stufe === 'mittel' && !V.klasse) delete V.kinder[k.code]; else V.kinder[k.code] = { stufe, t: Date.now() };   // Mittel = Standard → kein Eintrag nötig
            soll = V.kinder[k.code] || V.klasse || null;
            C.protokollRein(T, [{ art: 'info', code: k.code, text: 'Mathemonster-Schwierigkeit für ' + k.name + ': ' + MM_DIFF.find(x => x[0] === stufe)[1] }]);
          });
          let ok = true; try { await C.sendVorgabe(k.code, 'mudi-arena', soll); } catch (err) { ok = false; }
          neu(); toast(ok ? '✔ Schwierigkeit für ' + k.name + ': ' + MM_DIFF.find(x => x[0] === stufe)[1] : '⚠️ Gespeichert – wird übertragen, sobald die Verbindung klappt.');
        } catch (err) { toast('⚠️ ' + err.message); neu(); }
        return;
      }
      const f = e.target.closest('[data-ku-frei]'), a = e.target.closest('[data-ku-aus]');
      if (a) { const s = spiel(a.dataset.kuAus); if (!s) return; m.close(); location.href = s.auswertungKind ? s.auswertungKind + encodeURIComponent(k.code) : s.auswertung; return; }
      if (!f) return;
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
      } catch (err) { toast('⚠️ ' + err.message); neu(); }
    });
    kindDaten(k).then(x => { d = x; neu(); }, () => { d = { fehler: true }; neu(); });
  }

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
  function syncPanel(ks, S) {
    const P = C.plat(C.K.T), prot = Array.isArray(P.protokoll) ? P.protokoll.slice(0, 15) : [];
    const kopf = L.syncLaeuft ? ic('sync') + ' Abgleich läuft …'
      : !S ? 'Noch nicht abgeglichen.'
      : S.fehler < 0 ? '⚠️ Abgleich nicht möglich: ' + esc(S.text || '')
      : 'Stand ' + new Date(S.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr · ' + (S.anzahl - S.fehler) + ' von ' + S.anzahl + ' Kindern ohne Fehler' + (S.wartet ? ' · ' + S.wartet + ' warten auf das Mathemonster' : '') + (S.bruecke ? ' · Mathemonster: ' + esc(S.bruecke) : '');
    const fehlerListe = S && S.kinder ? ks.filter(k => k.code && S.kinder[k.code] && S.kinder[k.code].probleme.length).map(k => '<li><b>' + esc(k.name) + '</b> (' + esc(C.fmtCode(k.code)) + '): ' + S.kinder[k.code].probleme.map(esc).join(' · ') + '</li>').join('') : '';
    const ohne = ks.filter(k => !k.code);
    const warten = S && S.kinder ? ks.filter(k => k.code && S.kinder[k.code] && S.kinder[k.code].status === 'wartet') : [];
    return panel(ic('sync') + ' Abgleich mit den Spielen', kopf,
      '<p class="dbmuted">Die Plattform ist die zentrale Stelle für die Kinder. Neue Kinder können sich sofort mit ihrem Code anmelden und stehen gleich auch in der Klassenliste des Mathemonsters. Namen, Freigaben, Auftrag und Vorgaben gleicht die Plattform bei jeder Anmeldung ab und repariert, was fehlt.</p>'
      + (fehlerListe ? '<h3 class="pf-h3">' + ic('alert') + ' Fehler</h3><ul class="pf-list">' + fehlerListe + '</ul>' : '')
      + (warten.length ? '<p>' + ic('hourglass') + ' <b>Mathemonster folgt:</b> ' + warten.map(k => esc(k.name)).join(', ') + ' – noch nicht in der Klassenliste des Mathemonsters. „Jetzt abgleichen“ versucht es erneut; sonst einmal die <button class="dblink" data-oeffnen="mudi-arena">Mathemonster-Auswertung öffnen</button>.</p>' : '')
      + (ohne.length ? '<p>' + ic('alert') + ' <b>Ohne Code:</b> ' + ohne.map(k => esc(k.name)).join(', ') + ' – diese Kinder stammen aus einer alten Monster-Klassenliste und können sich nicht anmelden.</p>' : '')
      + '<div class="tbtnrow"><button class="tbtn" id="abgleich"' + (L.syncLaeuft ? ' disabled' : '') + '>' + ic('sync') + '<span>Jetzt abgleichen</span></button></div>'
      + (prot.length ? '<details class="pf-prot"><summary>Protokoll (' + prot.length + ' neueste Einträge)</summary><ul class="pf-list">' + prot.map(e => '<li class="' + esc(e.art) + '"><span class="dbmuted">' + new Date(e.t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</span> ' + (e.art === 'fehler' ? '⚠️ ' : e.art === 'ok' ? '✔ ' : '') + esc(e.text) + '</li>').join('') + '</ul></details>' : ''));
  }
  function kindNach(key) { return kinder().find(k => k.key === key); }
  function bindKinder() {
    $('#neuKinder').addEventListener('click', kinderNeuModal);
    const ab = $('#abgleich'); if (ab) ab.addEventListener('click', () => abgleichen(false, { bruecke: true }));
    const dr = $('#drucken'); if (dr) dr.addEventListener('click', () => codesDrucken());
    $$('[data-kind]').forEach(b => b.addEventListener('click', () => kindUebersicht(kindNach(b.dataset.kind))));
    $$('[data-umben]').forEach(b => b.addEventListener('click', () => umbenennen(kindNach(b.dataset.umben))));
    $$('[data-weg]').forEach(b => b.addEventListener('click', () => entfernen(kindNach(b.dataset.weg))));
  }
  function kinderNeuModal() {
    modal('<h2>Kinder hinzufügen</h2><p>Ein Name pro Zeile (Vorname oder Spitzname, höchstens 16 Zeichen). Jedes Kind bekommt einen 8-stelligen Code.</p><textarea id="namen" class="tinput" rows="6" placeholder="Mia&#10;Ben&#10;Lena"></textarea><h3 style="margin:14px 0 4px;font-size:1rem">Kinder, die schon einen Code haben</h3><p>Hat ein Kind schon einen 8-stelligen Code (z. B. weil es das Mathemonster schon spielt), trage hier den Code ein – einen pro Zeile. Der Spielstand bleibt erhalten.</p><textarea id="codes" class="tinput" rows="3" placeholder="K7M2-QX4P" autocapitalize="characters" spellcheck="false"></textarea><label class="pf-switch" style="margin-top:10px"><input type="checkbox" id="gleich"> Auch anlegen, wenn es ein Kind mit diesem Namen schon gibt</label><div class="pf-err" id="nfehler"></div><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Anlegen</button></div>',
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
        catch (e) { m.el.querySelector('#nfehler').textContent = e.message; btn.disabled = false; btn.textContent = 'Anlegen'; }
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
    for (const k of alt) { try { await C.sendPlatform(k.code, pfFuer(C.K.T, k.code)); } catch (e) { /* holt der Abgleich nach */ } }
    if (fehler) toast('⚠️ ' + fehler + (fehler === 1 ? ' Kind konnte' : ' Kinder konnten') + ' nicht angelegt werden. Bitte Internet prüfen – Details im Protokoll.');
    return { liste: neu.concat(alt), doppelt };
  }
  function codesZeigen(list, doppelt) {
    modal('<h2>Neue Kinder</h2><p>Gib jedem Kind seinen Code. Unter „Anmelde-Codes drucken“ bekommst du Kärtchen mit den Codes. Die Kinder sind sofort im Mathemonster, im Kontospiel und im Zehnerübergang angemeldet.</p>' + (doppelt && doppelt.length ? '<p class="pf-err">Nicht doppelt angelegt: ' + doppelt.map(esc).join(', ') + '</p>' : '') + '<div class="tablewrap"><table class="ttable"><tbody>' + list.map(k => '<tr><td>' + esc(k.name) + '</td><td><b style="font-family:ui-monospace,Menlo,monospace;letter-spacing:.06em">' + esc(C.fmtCode(k.code)) + '</b></td></tr>').join('') + '</tbody></table></div><div class="mbtns"><button class="btn" data-m="close">Fertig</button></div>');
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
          let gesendet = true; if (k.code) { try { await C.sendCmd(k.code, { name: n }); } catch (e) { gesendet = false; } }
          m.close(); lkZeigen(); toast(gesendet ? '✔ Neuer Name für ' + n + ' gesendet' : '⚠️ Name gespeichert – er wird an das Kind übertragen, sobald die Verbindung klappt (Abgleich).');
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
          C.protokollRein(T, [{ art: 'info', code: k.code || undefined, text: k.name + (k.code ? ' (' + C.fmtCode(k.code) + ')' : '') + ' aus der Klasse entfernt' }]);
        });
        if (L.sync && k.code) delete L.sync.kinder[k.code];
        lkZeigen(); toast('✔ ' + k.name + ' entfernt');
      } catch (e) { toast('⚠️ ' + e.message); }
    }, true);
  }

  /* ----- Spiele: freischalten, Auftrag ----- */
  function pfFuer(T, code) { const P = C.plat(T), sp = freigeschaltetFuer(T, code); return { spiele: sp, auftrag: P.auftrag && sp.includes(P.auftrag.spiel) ? P.auftrag : null, pt: Date.now() }; }
  async function anKinderSenden() {
    const r = await abgleichen(true, { pfGewollt: true });
    return { n: (r && r.anzahl) || 0, fehler: r && r.fehler > 0 ? r.fehler : 0 };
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
      + '<div class="dbhead"><div><h2>Spiele und Auftrag</h2><p class="dbsub">Kinder sehen auf ihrer Startseite nur freigeschaltete Spiele. Einstellungen eines Spiels (z. B. Welten, Rundenzeit, Wochen-Boss) findest du in seiner Auswertung.' + (Object.keys(P.kindSpiele || {}).length ? ' ' + Object.keys(P.kindSpiele).length + (Object.keys(P.kindSpiele).length === 1 ? ' Kind hat' : ' Kinder haben') + ' eigene Freigaben (unter „Kinder“ → Name antippen).' : '') + '</p></div></div>'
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
