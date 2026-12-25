/* =========================================================================
   Zahlorama – Rahmen der Lehrkraft-Auswertungen der Spiele (ZAuswertungLK)
   Gemeinsam für <spiel>/lehrkraft.html: Design (hell/dunkel, Seitenleiste
   einklappen), Seitengerüst mit Seitenleiste (rahmen.js), Anmeldung
   (gleiche Klassen-Sitzung wie die Plattform), Kinderliste, Daten laden
   (act/<Code>, gefiltert nach Spiel), Zeitraum (7 Tage / 30 Tage / Alles),
   Stand, Übersicht „eine Zeile je Kind“, Klassenverlauf über 8 Wochen,
   Drucken und Aktualisieren.
   Der Inhalt jeder Auswertung (Kennzahlen, Fehler, Förderhinweise,
   „So wird gerechnet“) bleibt im Spiel. Schreibt nichts in die Cloud.

   const R = ZAuswertungLK.einrichten({
     C: window.Kern, spiel: 'kontospiel', name: 'Kontospiel',      // name: Anmeldeseite
     chip: '<img src="icons/icon-192.png" …> Kontospiel',          // Kästchen oben rechts im Titel
     tageKey: 'ks_lk_tage',                                         // gemerkter Zeitraum (je Gerät)
     auswerten: rs => …,                                            // Runden eines Kindes → Auswertung
     filter: r => r.g === 'kontospiel',                             // optional, Standard: r.g === spiel
     verlaufFilter: r => …,                                         // optional, Runden für den Verlauf (Standard: r.g === spiel)
     verlaufWert: a => ({ aufgaben: a.aufgaben, gut: a.ohne }),     // optional, Standard wie hier
     verlaufWas: 'ohne Fehler gelöst',                              // optional
     zeichne: () => zeichne()                                       // Seite neu zeichnen
   });
   ========================================================================= */
(function () {
  'use strict';
  const DAY = 86400000, ZURUECK = '../plattform.html#/lehrkraft';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };
  const ic = (n, cls) => { const p = (window.DS_ICONS || {})[n]; return p ? '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p.map(d => '<path d="' + d + '"/>').join('') + '</svg>' : ''; };
  const LOGO = (window.ZRahmen && ZRahmen.LOGO) || '';

  /* ---------- Design: hell/dunkel/auto und eingeklappte Seitenleiste (wie im Lehrkraftbereich) ---------- */
  let dsTheme = lsGet('mm_ds_theme', 'auto'), dsRail = !!lsGet('mm_ds_rail', false), aktiv = null;
  const dsMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function dsApplyTheme() {
    const t = dsTheme === 'auto' ? (dsMQ && dsMQ.matches ? 'dark' : 'light') : dsTheme;
    document.documentElement.setAttribute('data-ds-theme', t);
    $$('[data-ds="theme"]').forEach(b => { const on = b.dataset.v === dsTheme; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  if (dsMQ && dsMQ.addEventListener) dsMQ.addEventListener('change', () => { if (dsTheme === 'auto') dsApplyTheme(); });
  const themeSwitch = () => '<div class="ds-theme" role="group" aria-label="Farbschema">' + [['light', 'sun', 'Hell'], ['dark', 'moon', 'Dunkel'], ['auto', 'device-desktop', 'Auto']].map(([v, i, t]) => '<button class="' + (dsTheme === v ? 'on' : '') + '" data-ds="theme" data-v="' + v + '" title="' + t + '" aria-pressed="' + (dsTheme === v) + '">' + ic(i) + '<span>' + t + '</span></button>').join('') + '</div>';

  // Klicks und Tasten für alle Auswertungsseiten (einmal angemeldet)
  document.addEventListener('change', e => { if (aktiv && e.target.matches && e.target.matches('[data-ov-nur]')) { lsSet('zr_ov_nur', e.target.checked); aktiv.o.zeichne(); } });
  document.addEventListener('click', e => {
    if (!aktiv) return;
    const g = e.target.closest && e.target.closest('[data-go]'); if (g) { e.preventDefault(); document.body.classList.remove('ds-nav-open'); location.hash = g.dataset.go; return; }
    const b = e.target.closest && e.target.closest('[data-ds]'); if (!b) return;
    const a = b.dataset.ds;
    if (a === 'menu') document.body.classList.add('ds-nav-open');
    else if (a === 'close') document.body.classList.remove('ds-nav-open');
    else if (a === 'theme') { dsTheme = b.dataset.v; lsSet('mm_ds_theme', dsTheme); dsApplyTheme(); }
    else if (a === 'rail') { dsRail = !dsRail; lsSet('mm_ds_rail', dsRail); const el = $('.ds-app'); if (el) el.classList.toggle('rail', dsRail); b.innerHTML = ic(dsRail ? 'sidebar-expand' : 'sidebar-collapse') + '<span class="ds-nl">Einklappen</span>'; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('ds-nav-open'); });
  window.addEventListener('hashchange', () => { if (!aktiv) return; window.scrollTo(0, 0); aktiv.o.zeichne(); });

  /* ---------- Bausteine der Seiten ---------- */
  const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const kpi = o => '<' + (o.go ? 'button' : 'div') + ' class="dbk' + (o.go ? ' click' : '') + '"' + (o.go ? ' data-go="' + o.go + '"' : '') + '><span class="dbk-l"><i aria-hidden="true">' + ic(o.icon) + '</i>' + escH(o.label) + '</span><b class="dbk-v">' + o.value + '</b>'
    + (o.meter != null ? '<span class="dbmeter' + (o.mtone ? ' ' + o.mtone : '') + '"><i style="width:' + Math.max(0, Math.min(100, Math.round(o.meter * 100))) + '%"></i></span>' : '')
    + (o.sub ? '<span class="dbk-s">' + o.sub + '</span>' : '') + (o.go ? '<span class="dbk-go" aria-hidden="true">›</span>' : '') + '</' + (o.go ? 'button' : 'div') + '>';
  const panel = (title, sub, inner, cls) => '<section class="dbp' + (cls ? ' ' + cls : '') + '"><div class="dbp-h"><div><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>' + inner + '</section>';
  const ohneKopf = h => h.replace('<div class="dbp-h"><div><h3></h3></div></div>', '');
  const tag = (cls, t) => '<span class="dbtag ' + cls + '">' + t + '</span>';
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const fmtD = ms => new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  const fmtDT = ms => fmtD(ms) + ' ' + new Date(ms).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const fmtDauer = s => !s ? '–' : s < 60 ? s + ' s' : Math.round(s / 60) + ' min';

  function einrichten(o) {
    const C = o.C, esc = C.esc, SPIEL = o.spiel, app = o.app || document.getElementById('app');
    const filter = o.filter || (r => r && r.g === SPIEL), vFilter = o.verlaufFilter || (r => r && r.g === SPIEL);
    const verlaufWert = o.verlaufWert || (a => ({ aufgaben: a.aufgaben || 0, gut: a.ohne || 0 }));
    const R = { o };
    document.body.classList.add('ds', 'teacher'); dsApplyTheme();

    function shell(s) {
      return '<div class="ds-app' + (dsRail ? ' rail' : '') + '">'
        + '<aside class="ds-side" aria-label="Navigation"><div class="ds-brand"><span class="ds-logo">' + LOGO + '</span>' + ZRahmen.marke() + '<button class="ds-ibtn ds-close" data-ds="close" aria-label="Menü schließen">' + ic('x') + '</button></div>'
        + '<div class="ds-unis" aria-hidden="true"><i style="background:#0e9384"></i><i style="background:#6a4ce2"></i><i style="background:#2f7fd6"></i></div>'
        + ZRahmen.seitenleiste({ ic, basis: '../', wo: SPIEL, seite: s.active, klasse: C.K.T.className, schule: C.K.schoolName || '', sid: C.K.sid, T: C.K.T, sv: C.istSchulVerwaltung(C.K.sid), eigen: (wo, k) => 'data-go="#/' + (k === 'uebersicht' ? '' : k) + '"' })
        + '<div class="ds-sfoot">' + themeSwitch()
        + '<button class="ds-ni ds-railbtn" data-ds="rail" title="Seitenleiste ein- oder ausklappen">' + ic(dsRail ? 'sidebar-expand' : 'sidebar-collapse') + '<span class="ds-nl">Einklappen</span></button></div></aside>'
        + '<div class="ds-scrim" data-ds="close"></div>'
        + '<div class="ds-main"><header class="ds-top thead"><button class="ds-ibtn ds-menu" data-ds="menu" aria-label="Menü öffnen">' + ic('three-bars') + '</button><div class="ds-title"><h1>' + s.title + '</h1><div class="ds-ctx"><span class="ds-chip strong">' + ic('people') + esc(C.K.T.className) + '</span><span class="ds-chip">' + (o.chip || esc(o.name || '')) + '</span></div></div>'
        + '<div class="ds-actions"><button class="tbtn icon" id="neuLaden" title="Aktualisieren" aria-label="Aktualisieren"' + (S.laden ? ' disabled' : '') + '>' + ic('sync') + '</button></div></header>'
        + '<main class="tbody ds-body">' + s.body + '</main></div></div>';
    }

    /* ---------- Daten ---------- */
    const S = { tage: lsGet(o.tageKey, 7), laden: false, daten: null, fehler: 0 };
    // gemeinsame Kinderliste der Lernplattform (Kern.kinderListe): Plattform + MuDiverse, je Code einmal
    function kinder() {
      if (C.kinderListe) return C.kinderListe(C.K.T).filter(k => k.code).map(k => ({ name: k.name || '–', code: k.code }));
      const T = C.K.T, P = C.plat(T), list = [], codes = new Set();
      Object.values(T.students || {}).forEach(st => { if (st.code && !codes.has(st.code)) { codes.add(st.code); list.push({ name: st.name || '–', code: st.code }); } });
      Object.values(P.kinder || {}).forEach(k => { if (k.code && !codes.has(k.code)) { codes.add(k.code); list.push({ name: k.name || '–', code: k.code }); } });
      return list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
    }
    async function laden() {
      if (S.laden) return; S.laden = true; S.fehler = 0; o.zeichne();
      const seit = S.tage ? Date.now() - S.tage * DAY : 0, ks = kinder(), res = {}; let i = 0;
      async function arbeiter() {
        while (i < ks.length) {
          const k = ks[i++];
          try { const acts = await C.readActs(k.code, seit); res[k.code] = o.auswerten(Object.values(acts || {}).filter(filter)); }
          catch (e) { res[k.code] = null; S.fehler++; }
        }
      }
      await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
      S.daten = { at: Date.now(), kinder: res }; S.laden = false; o.zeichne();
    }
    const datenVon = code => S.daten && S.daten.kinder[code];

    /* ---------- Zeitraum und Stand ---------- */
    const zeitraum = () => '<div class="dbrange noprint" role="group" aria-label="Zeitraum">' + [[7, '7 Tage'], [30, '30 Tage'], [0, 'Alles']].map(([v, l]) => '<button class="dbchip' + (S.tage === v ? ' on' : '') + '" data-tage="' + v + '" aria-pressed="' + (S.tage === v) + '">' + l + '</button>').join('') + '</div>';
    const zeitText = () => S.tage ? 'Letzte ' + S.tage + ' Tage' : 'Gesamter Zeitraum';
    const stand = () => S.laden ? 'Daten werden geladen …' : S.daten ? 'Stand ' + new Date(S.daten.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) + ' Uhr' : '';
    const fehlerHinweis = () => S.fehler ? '<p class="dbnote">' + ic('alert') + ' Für ' + S.fehler + ' Kinder konnten keine Daten geladen werden. Bitte Internet prüfen und aktualisieren.</p>' : '';
    const druckKnopf = () => '<button class="tbtn ghost" id="drucken">' + ic('file') + '<span>Drucken</span></button>';

    /* ---------- Übersicht: drei Zahlen + eine Zeile je Kind (wie im MuDiverse) ----------
       u = { posKopf, nKopf, zeile: (kind, auswertung) => { n, pos, h: { t, k: 'warn'|'' } } } */
    function ovSeite(u) {
      const ks = kinder(), D = S.daten, W = v => D ? v : '<span class="dbna">…</span>';
      const L = ks.map(k => { const a = datenVon(k.code); return Object.assign({ k, a }, u.zeile(k, a)); });
      const aktivL = L.filter(x => x.n), hilfe = L.filter(x => x.h.k === 'warn');
      let auf = 0, ohne = 0; L.forEach(x => { if (x.a) { auf += x.a.aufgaben; ohne += x.a.ohne; } });
      L.sort((x, y) => ((y.h.k === 'warn') - (x.h.k === 'warn')) || String(x.k.name).localeCompare(String(y.k.name), 'de'));
      const nur = !!lsGet('zr_ov_nur', false), sicht = nur ? L.filter(x => x.h.k === 'warn') : L;   // Filter „nur Kinder mit Hinweis“ (je Gerät gemerkt)
      const filt = ks.length ? '<label class="ov-nur"><input type="checkbox" data-ov-nur' + (nur ? ' checked' : '') + '> Nur Kinder mit Hinweis <span>(' + hilfe.length + ')</span></label>' : '';
      const kz = (l, v, cls, go, tip) => '<button class="ov-k' + (cls ? ' ' + cls : '') + '" data-go="' + go + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '><span>' + l + '</span><b>' + v + '</b></button>';
      const kpis = '<div class="ov-kpis">'
        + kz('Haben geübt', W(aktivL.length + '<small> von ' + ks.length + '</small>'), '', '#/', zeitText())
        + kz('Ohne Fehler', W(auf ? pct(ohne, auf) + ' %' : '–'), '', '#/fehler', auf ? ohne + ' von ' + auf + ' Aufgaben ohne Fehler und Hilfe' : '')
        + kz('Brauchen Hilfe', W(String(hilfe.length)), hilfe.length ? 'warn' : '', '#/fehler', 'Kinder mit einem gelben Hinweis') + '</div>';
      const dash = '<span class="dbna">–</span>';
      const row = x => '<div class="ov-row' + (x.h.k === 'warn' ? ' warn' : '') + '" role="button" tabindex="0" data-go="#/kind/' + esc(x.k.code) + '" aria-label="Auswertung von ' + esc(x.k.name) + ' öffnen">'
        + '<span class="ov-kid"><b>' + esc(x.k.name) + '</b><em>' + esc(C.fmtCode(x.k.code)) + '</em></span>'
        + '<span class="ov-pos">' + (!D ? '…' : !x.a ? '<span class="dbna">nicht geladen</span>' : (x.pos || '<span class="dbna">keine Runde im Zeitraum</span>')) + '</span>'
        + '<span class="ov-n">' + (D && x.a ? x.n : dash) + '</span>'
        + '<span class="ov-n">' + (D && x.a && x.a.aufgaben ? pct(x.a.ohne, x.a.aufgaben) + ' %' : dash) + '</span>'
        + '<span class="ov-h ' + x.h.k + '">' + (x.h.t ? esc(x.h.t) : dash) + '</span></div>';
      const liste = ks.length ? '<section class="dbp ov-list"><div class="ov-head" aria-hidden="true"><span>Kind</span><span>' + u.posKopf + '</span><span class="ov-n">' + u.nKopf + '</span><span class="ov-n">Ohne Fehler</span><span>Hinweis</span></div>' + (sicht.length ? '' : '<p class="uz-leer">Gerade hat kein Kind einen Hinweis.</p>') + sicht.map(row).join('') + '</section>'
        : '<section class="dbp"><p class="uz-leer">In dieser Klasse sind noch keine Kinder. Kinder legst du im Lehrkraftbereich der Lernplattform an.</p></section>';
      const body = '<div class="dash ov">'
        + '<div class="dbhead uz-top"><div><h2>' + esc(C.K.T.className) + '</h2><p class="dbsub">' + ks.length + ' Kinder · ' + zeitText() + ' · ' + stand() + '</p></div>' + zeitraum() + '</div>'
        + fehlerHinweis() + kpis + filt + liste + '</div>';
      return shell({ active: 'uebersicht', title: 'Übersicht', body });
    }

    /* ---------- Klassenverlauf über Wochen (V18): letzte 8 Wochen, unabhängig vom gewählten Zeitraum ---------- */
    const VL = { at: 0, laeuft: false, wochen: null, klasse: '' };
    async function verlaufLaden() {
      if (VL.laeuft) return; VL.laeuft = true;
      const W = window.ZRahmen.wochen(8), seit = W[0].von, ks = kinder(), je = W.map(w => ({ von: w.von, bis: w.bis, aufgaben: 0, gut: 0, kinder: 0 })); let i = 0;
      async function arbeiter() { while (i < ks.length) { const k = ks[i++];
        try { const rs = Object.values((await C.readActs(k.code, seit)) || {}).filter(r => vFilter(r) && r.t);
          je.forEach(w => { const a = o.auswerten(rs.filter(r => r.t >= w.von && r.t <= w.bis)), v = verlaufWert(a); if (v.aufgaben) { w.aufgaben += v.aufgaben; w.gut += v.gut; w.kinder++; } }); } catch (e) { /* Kind fehlt im Verlauf */ } } }
      await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
      VL.wochen = je; VL.at = Date.now(); VL.klasse = C.K && C.K.id; VL.laeuft = false; o.zeichne();
    }
    function verlaufHTML() {
      const was = o.verlaufWas || 'ohne Fehler gelöst';
      if (!VL.wochen || VL.klasse !== (C.K && C.K.id) || Date.now() - VL.at > 5 * 60000) { if (!VL.laeuft) setTimeout(verlaufLaden, 0); if (!VL.wochen) return panel(ic('graph') + ' Verlauf der Klasse', 'Letzte 8 Wochen', '<p class="dbmuted">' + ic('hourglass') + ' Lade …</p>'); }
      return panel(ic('graph') + ' Verlauf der Klasse', was.charAt(0).toUpperCase() + was.slice(1) + ' je Woche · letzte 8 Wochen', window.ZRahmen.wochenBalken(VL.wochen, { was }));
    }

    /* ---------- Seite anzeigen: Inhalt einsetzen und die gemeinsamen Knöpfe verbinden ---------- */
    function anzeigen(html) {
      if (!html) return;
      const y = window.scrollY; app.innerHTML = html; dsApplyTheme(); window.scrollTo(0, y);
      const nl = $('#neuLaden'); if (nl) nl.addEventListener('click', () => { S.daten = null; laden(); });
      $$('[data-tage]').forEach(b => b.addEventListener('click', () => { S.tage = +b.dataset.tage; lsSet(o.tageKey, S.tage); S.daten = null; laden(); }));
      $$('tr.uz-kid, .ov-row').forEach(tr => tr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = tr.dataset.go; } }));
      const dr = $('#drucken'); if (dr) dr.addEventListener('click', () => window.print());
    }

    /* ---------- Anmeldung: dieselbe Klassen-Sitzung wie die Lernplattform (gleicher Tab) ---------- */
    function sperre() {
      app.innerHTML = '<div class="tgate"><div class="tcard narrow"><div class="tlogo big">' + LOGO + esc(o.name) + ' <span>Auswertung</span></div>'
        + '<h2>Bitte zuerst anmelden</h2><p class="small">Melde dich im Lehrkraftbereich der Lernplattform mit deinem Konto an und öffne deine Klasse. Öffne dann dort unter „Auswertungen der Spiele“ den Eintrag „' + esc(o.eintrag || o.name) + '“.</p>'
        + '<div class="tbtnrow"><a class="tbtn primary big" style="width:100%" href="' + ZURUECK + '">' + ic('sign-out') + '<span>Zum Lehrkraftbereich</span></a></div></div></div>';
    }
    async function start() {
      app.innerHTML = '<div class="tgate"><div class="tcard narrow"><h2>' + ic('hourglass') + ' Anmelden …</h2><p>Die Klassendaten werden geladen.</p></div></div>';
      if (!C.K) { await C.restore().catch(() => false); if (!(await C.tryAutoLogin().catch(() => false))) return sperre(); }
      aktiv = R; o.zeichne(); laden();
    }

    Object.assign(R, { ic, lsGet, lsSet, dsApplyTheme, LOGO, shell, kpi, panel, ohneKopf, tag, pct, fmtD, fmtDT, fmtDauer,
      S, kinder, laden, datenVon, zeitraum, zeitText, stand, fehlerHinweis, druckKnopf, ovSeite, verlaufHTML, anzeigen, sperre, start });
    return R;
  }

  window.ZAuswertungLK = { einrichten, version: '1.1.0' };
})();
