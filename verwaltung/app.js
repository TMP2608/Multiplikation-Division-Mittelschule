/* =========================================================================
   Zahlorama – Verwaltung (Plattform-Betrieb)
   Eigene Seite neben Lernplattform und Spielen: verwaltung/index.html
   Hier steht nur, was der Betrieb braucht: Schulen und Lizenzen, Konten,
   Kinder-Codes (Support), Spiele an/aus, Sicherungen, Sicherheit, Protokoll.
   Bewusst NICHT hier: Lernstände, Aktivität, Spielnutzung, Monster-Statistik.
   Spielinhalte des MuDiverse (Welten, Pass, Belohnungen, Missionen,
   Punkte) werden im Spiel bearbeitet: mudi-monster/index.html#inhalte.
   Sicherheit entscheiden die Datenbankregeln – diese Seite blendet nur ein/aus.
   ========================================================================= */
(function () {
  'use strict';
  const VERSION = '1.6.0', APP_TAG = 'VW 1.6.0';
  const CFG = window.MUDI_CONFIG || {};
  const DB_BUILTIN = 'https://mudi-monster-default-rtdb.europe-west1.firebasedatabase.app';
  const DB = (u => /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/.test(u) ? u : DB_BUILTIN)(String(CFG.databaseURL || '').trim().replace(/\/+$/, ''));
  const API_KEY = (k => /^[A-Za-z0-9_-]{8,}$/.test(k) ? k : '')(String(CFG.apiKey || '').trim());
  const AUTH_HOST = 'https://identitytoolkit.googleapis.com', TOKEN_HOST = 'https://securetoken.googleapis.com';
  const cUrl = p => DB + '/' + p + '.json';
  const app = document.getElementById('app');
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, cls) => { const p = (window.DS_ICONS || {})[n]; return p ? '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p.map(d => '<path d="' + d + '"/>').join('') + '</svg>' : ''; };
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };
  const ssGet = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* */ } };
  const DAY = 86400000, TS = { '.sv': 'timestamp' };
  const fmtD = ms => ms ? new Date(ms).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–';
  const fmtDT = ms => ms ? new Date(ms).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–';
  const ago = ms => { if (!ms) return '–'; const d = Date.now() - ms, h = Math.round(d / 3600000); if (d < 90000) return 'gerade eben'; if (h < 1) return 'vor ' + Math.round(d / 60000) + ' Min.'; if (h < 36) return 'vor ' + h + ' Std.'; return 'vor ' + Math.round(d / DAY) + ' Tagen'; };
  const n1 = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const fmtBytes = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n > 1e3 ? Math.round(n / 1e3) + ' kB' : n + ' B';
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#1d2b5c"/><path d="M4.6 17.4A11.6 3.6 0 0 1 27.4 14.6" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 16V7.4A8.6 8.6 0 0 1 24.6 16Z" fill="#3d8bff"/><path d="M16 16H24.6A8.6 8.6 0 0 1 16 24.6Z" fill="#ff9f1c"/><path d="M16 16V24.6A8.6 8.6 0 0 1 7.4 16Z" fill="#8b6cff"/><path d="M16 16H7.4A8.6 8.6 0 0 1 16 7.4Z" fill="#22c3a6"/><path d="M4.6 17.4A11.6 3.6 0 0 0 27.4 14.6" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="16" cy="16" r="3.9" fill="#fff"/><path d="M14.32 14.05 L17.68 14.05 L17.68 15.06 L15.69 16.94 L17.68 16.94 L17.68 17.95 L14.32 17.95 L14.32 16.94 L16.31 15.06 L14.32 15.06Z" fill="#1d2b5c"/><circle cx="26.5" cy="6.2" r="1.7" fill="#ff5c8a"/><circle cx="5.6" cy="26" r="1.2" fill="#fff"/></svg>';

  /* ---------- Kinder-Codes (wie in Plattform und Spielen) ---------- */
  const CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const normCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const validCode = c => /^[A-HJ-NP-Z2-9]{8}$/.test(c);
  const fmtCode = c => c ? c.slice(0, 4) + '-' + c.slice(4) : '';
  function newCode() { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a, b => CODE_ALPHA[b % 32]).join(''); }

  /* ---------- Farbschema (gleiche Einstellung wie Plattform und Monster) ---------- */
  let dsTheme = lsGet('mm_ds_theme', 'auto'), dsRail = !!lsGet('mm_ds_rail', false);
  const dsMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme() {
    const t = dsTheme === 'auto' ? (dsMQ && dsMQ.matches ? 'dark' : 'light') : dsTheme;
    document.documentElement.setAttribute('data-ds-theme', t);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'dark' ? '#0d0f15' : '#f4f5f9');
    $$('[data-ds="theme"]').forEach(b => { const on = b.dataset.v === dsTheme; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  if (dsMQ && dsMQ.addEventListener) dsMQ.addEventListener('change', () => { if (dsTheme === 'auto') applyTheme(); });
  const themeSwitch = () => '<div class="ds-theme" role="group" aria-label="Farbschema">' + [['light', 'sun', 'Hell'], ['dark', 'moon', 'Dunkel'], ['auto', 'device-desktop', 'Auto']].map(([v, i, t]) => '<button class="' + (dsTheme === v ? 'on' : '') + '" data-ds="theme" data-v="' + v + '" title="' + t + '" aria-pressed="' + (dsTheme === v) + '">' + ic(i) + '<span>' + t + '</span></button>').join('') + '</div>';

  /* ---------- Hinweise und Fenster ---------- */
  function toast(t, kind) {
    $$('.toast').forEach(x => x.remove());
    const e = document.createElement('div'); e.className = 'toast ds-toast ' + (kind || ''); e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e);
    setTimeout(() => e.classList.add('out'), 3800); setTimeout(() => e.remove(), 4200);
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
      if (on && on[b.dataset.m]) on[b.dataset.m]({ el: bg, close, btn: b });
    });
    const f = bg.querySelector('input:not([type=checkbox]),select,textarea'); if (f) setTimeout(() => { if (!bg.contains(document.activeElement)) f.focus(); }, 30);
    return { el: bg, close };
  }
  function confirmBox(titel, text, knopf, fn, gefahr) {
    modal('<h2>' + titel + '</h2><p>' + text + '</p><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn' + (gefahr ? ' red' : '') + '" data-m="ok">' + knopf + '</button></div>',
      { ok: m => { m.close(); fn(); } });
  }
  function download(name, obj) { const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); }
  const todayStr = () => new Date().toISOString().slice(0, 10);

  /* ---------- Rechte und Rollen (dieselben Kennungen wie in den Datenbankregeln) ---------- */
  const PERMS = [
    ['users_view', 'Konten ansehen', 'Konten'], ['users_create', 'Konten einladen', 'Konten'], ['users_edit', 'Konten freischalten, deaktivieren, Schulen zuordnen', 'Konten'],
    ['roles_assign', 'Rollen und Einzelrechte zuweisen', 'Konten'], ['roles_manage', 'Rollen festlegen', 'Konten'],
    ['schools_manage', 'Schulen und Lizenzen verwalten', 'Schulen und Klassen'], ['classes_manage', 'Alle Klassen verwalten', 'Schulen und Klassen'], ['classes_own', 'Eigene Klassen anlegen und führen (Lehrkraft)', 'Schulen und Klassen'], ['kids_manage', 'Kinder-Codes zuordnen und umziehen', 'Schulen und Klassen'],
    ['games_manage', 'Spiele ein- und ausschalten', 'Spiele und Inhalte'], ['universes_manage', 'Universen und Welten verwalten', 'Spiele und Inhalte'], ['seasons_edit', 'Saisons erstellen und bearbeiten', 'Spiele und Inhalte'], ['seasons_publish', 'Saisons veröffentlichen und archivieren', 'Spiele und Inhalte'], ['rewards_edit', 'Belohnungen bearbeiten', 'Spiele und Inhalte'], ['missions_edit', 'Missionen bearbeiten', 'Spiele und Inhalte'],
    ['settings_global', 'Betrieb und globale Einstellungen', 'System'], ['stats_view', 'Spielstände lesen (Statistik)', 'System'], ['data_export', 'Daten exportieren', 'System'], ['backups_manage', 'Sicherungen erstellen und einsehen', 'System'], ['backups_restore', 'Sicherungen wiederherstellen', 'System'], ['audit_view', 'Protokoll und Ereignisse einsehen', 'System']
  ];
  const CLASS_PERM_LIST = [['class_view', 'Lernstände einsehen'], ['class_edit', 'Klasse bearbeiten'], ['kids_manage', 'Kinder verwalten'], ['class_share', 'Lehrkräfte hinzufügen']];
  const ADMIN_ROLE = 'platformAdmin', ADMIN_TITLE = 'Plattformadministrator';
  const DEFAULT_ROLES = { teacher: { title: 'Lehrkraft', builtin: true, perms: { classes_own: true } }, schoolAdmin: { title: 'Schul-Verwaltung', builtin: true, perms: { classes_own: true } } };
  const SCHOOL_ADMIN = 'schoolAdmin';
  const ADMIN_PERMS = PERMS.map(p => p[0]).filter(p => p !== 'classes_own');
  const CONTENT_PERMS = ['universes_manage', 'seasons_edit', 'seasons_publish', 'rewards_edit', 'missions_edit', 'points_edit'];
  const ADM_IDLE_MS = 15 * 60000, ADM_MAX_MS = 12 * 3600000, ADM_LOCK_N = 5, ADM_LOCK_MS = 5 * 60000, ADM_INVITE_DAYS = 7;
  const LIC_WARN_DAYS = 60, INACTIVE_DAYS = 365;
  const LAND_LIST = ['Deutschland', 'Österreich', 'Schweiz', 'anderes Land'];
  const REGIONEN = {
    'Deutschland': ['Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen'],
    'Österreich': ['Burgenland', 'Kärnten', 'Niederösterreich', 'Oberösterreich', 'Salzburg', 'Steiermark', 'Tirol', 'Vorarlberg', 'Wien']
  };
  // Datum im deutschen Format TT.MM.JJJJ → Ende dieses Tages (ms)
  const parseDE = t => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(String(t || '').trim()); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1], 23, 59, 59); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 && +m[3] >= 2000 ? d.getTime() : null; };
  // Schuldaten: älteres Feld „land“ konnte ein Bundesland enthalten – beim Lesen umdeuten
  const schoolNorm = s => { s = Object.assign({}, s || {}); if (s.land && REGIONEN['Deutschland'].includes(s.land)) { s.bundesland = s.bundesland || s.land; s.land = 'Deutschland'; } return s; };
  const schoolAddr = s => [s.strasse, [s.plz, s.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const schoolComplete = s0 => { const s = schoolNorm(s0); return !!(s.name && s.strasse && s.plz && s.ort && s.land && (!REGIONEN[s.land] || s.bundesland)); };
  const schoolMatch = (s, q) => { q = q.toLowerCase(); if (/^\d/.test(q)) return String(s.plz || '').startsWith(q); const words = (String(s.name || '') + ' ' + String(s.ort || '')).toLowerCase().split(/[\s\-–,.()/]+/); return words.some(w => w.startsWith(q)) || String(s.name || '').toLowerCase().startsWith(q) || (q.length >= 3 && String(s.name || '').toLowerCase().includes(q)); };
  const A_STATUS = { active: ['aktiv', 'ok'], pending: ['wartet auf Freischaltung', 'warn'], disabled: ['deaktiviert', 'off'] };
  const emailKey = e => String(e || '').trim().toLowerCase().replace(/\./g, ',');
  const validEmail = e => /^[^\s@#$\[\]\/]+@[^\s@#$\[\]\/]+\.[^\s@#$\[\]\/]+$/.test(e);
  const tag = (cls, t) => '<span class="dbtag ' + cls + '">' + t + '</span>';

  /* ---------- Ereignisse, Protokoll, Sicherungen ---------- */
  const EVT_LABEL = { sync_fail: 'Spielstand-Synchronisation fehlgeschlagen', act_fail: 'Lernrunden nicht übertragen', save_fail: 'Speichern auf dem Gerät fehlgeschlagen', denied: 'Zugriff verweigert',
    login_fail: 'Anmeldung fehlgeschlagen', lockout: 'Gerät nach Fehlversuchen gesperrt', mfa_fail: 'Falscher Zwei-Faktor-Code', teacher_login_fail: 'Klassen-Anmeldung fehlgeschlagen',
    teacher_sync_fail: 'Klassendaten nicht gespeichert', restore_fail: 'Wiederherstellung fehlgeschlagen', backup_fail: 'Datensicherung fehlgeschlagen' };
  const EVT_SECURITY = ['denied', 'login_fail', 'lockout', 'mfa_fail', 'teacher_login_fail'];
  const EVT_TECH = ['sync_fail', 'act_fail', 'save_fail', 'teacher_sync_fail', 'backup_fail', 'restore_fail'];
  const LOG_KIND = { session: 'Anmeldung', accounts: 'Konten', roles: 'Rollen und Rechte', schools: 'Schulen, Klassen, Kinder', content: 'Saisons und Belohnungen', settings: 'Betrieb und Einstellungen', games: 'Universen und Spiele', export: 'Export', backup: 'Sicherungen', restore: 'Wiederherstellung', security: 'Sicherheit', other: 'Sonstiges' };
  function logKind(action) {
    const a = String(action);
    for (const [re, k] of [[/Wiederherstell/, 'restore'], [/Sicherung/, 'backup'], [/Export/, 'export'], [/Anmeld|Abmeld|Zwei-Faktor|Passwort|Sitzung|Überall/, 'session'], [/verweigert|Zugriff/, 'security'],
      [/Einstellungen|Punkte|Tagesmission|pausiert|Pause|Hinweis|Limit/, 'settings'], [/Saison|Belohnung|Gegenstand|Mission|Standardinhalte/, 'content'], [/Universum|Welt|Spiel /, 'games'], [/^Spiel/, 'games'],
      [/Rolle|Recht/, 'roles'], [/Konto|Einladung|freigeschaltet|Nutzer/, 'accounts'], [/Schule|Klasse|Kind|Code|Lizenz/, 'schools']]) if (re.test(a)) return k;
    return 'other';
  }
  const scrub = t => String(t == null ? '' : t).replace(/[A-Za-z0-9_\-]{24,}/g, '[…]').replace(/passw\S*\s*[:=]\s*\S+/gi, '[…]');
  const maskEmail = e => { const m = /^([^@]{0,2})[^@]*(@.+)$/.exec(String(e || '').trim().toLowerCase()); return m ? m[1] + '…' + m[2] : ''; };
  function devId() { let d = lsGet('mm_vw_dev', ''); if (!d) { d = 'vw' + Math.random().toString(36).slice(2, 12); lsSet('mm_vw_dev', d); } return d.slice(0, 12); }
  async function reportEvent(type, src, msg, n) {
    try {
      if (!EVT_LABEL[type]) return;
      const gap = EVT_SECURITY.includes(type) ? 60000 : 6 * 3600000, last = lsGet('mm_evt', {}), k = type + '|' + (src || '');
      if (Date.now() - (last[k] || 0) < gap) return; last[k] = Date.now(); lsSet('mm_evt', last);
      const id = Date.now().toString(36).padStart(9, '0') + Math.random().toString(36).slice(2, 8);
      const ev = { type, at: TS, src: scrub(src).slice(0, 40), msg: scrub(msg).slice(0, 160), dev: devId(), app: APP_TAG };
      if (n != null) ev.n = +n || 0;
      await fetch(cUrl('events/' + id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ev) });
    } catch (e) { /* */ }
  }
  const BK_AREAS = [
    { id: 'accounts', title: 'Konten, Rollen und Rechte', paths: ['members', 'access', 'roles', 'invites'] },
    { id: 'schools', title: 'Schulen und Klassenzuordnungen', paths: ['schools', 'classMeta', 'classAcl', 'schoolClasses'] },
    { id: 'classes', title: 'Klassendaten der Lehrkräfte', paths: ['klassen', 'classes'] },
    { id: 'kids', title: 'Kinderprofile und Zuordnungen', paths: ['kidLinks', 'moved', 'cmds', 'schoolKids'] },
    { id: 'saves', title: 'Spielstände', paths: ['saves', 'sync', 'msaves/plumi-arena', 'monster'] },
    { id: 'learn', title: 'Lernrunden', paths: ['act'] },
    { id: 'platform', title: 'Spiele, Saisons und Einstellungen', paths: ['platform', 'settings'] },
    { id: 'audit', title: 'Protokolle (nur Archiv, nicht wiederherstellbar)', paths: ['auditLog', 'events'], noRestore: true }
  ];
  const BK_DEPTH = { platform: 2, settings: 1, act: 2, schoolKids: 2, schoolClasses: 2 };
  // msaves/<Spiel> = eigene Spielstände weiterer Monster-Spiele. In den Zählern darf kein „/“ stehen (Datenbank-Schlüssel).
  const isSave = p => p === 'saves' || p === 'monster' || p.indexOf('msaves/') === 0;   // monster/<Code> = gemeinsames Monster-Profil
  const countKey = p => p.replace('/', '_'), countPath = k => k.replace(/^msaves_/, 'msaves/');
  // Solange die neuen Datenbankregeln nicht veröffentlicht sind, ist msaves gesperrt (dann gibt es dort auch noch nichts).
  const bkGet = async p => { try { return await db('GET', p); } catch (e) { if (e.denied && (p.indexOf('msaves/') === 0 || p === 'monster')) return null; throw e; } };
  const BK_CHUNK = 400000, DEFAULT_BK = { everyHours: 24, keepDays: 30, keepMin: 5, eventDays: 180 };
  const KIND_LABEL = { auto: 'automatisch', manual: 'von Hand', pre: 'vor einer Änderung', prerestore: 'vor einer Wiederherstellung' };

  /* ---------- Rückkehr in ein Spiel nach der Anmeldung (z. B. Lehrkraft-Ansicht des Monsters) ---------- */
  const RET = { lehrer: '../mudi-monster/index.html#lehrer', inhalte: '../mudi-monster/index.html#inhalte', plattform: '../plattform.html#/lehrkraft' };
  (function () { try { const q = new URLSearchParams(location.search).get('ret'); if (q && RET[q]) { ssSet('mm_vw_ret', q); history.replaceState(null, '', location.pathname + location.hash); } } catch (e) { /* */ } })();

  /* =====================================================================
     Anmeldung (Firebase Authentication per REST, optional TOTP)
     ===================================================================== */
  let ADM = null, D = null, screen = 'loading', mfaPending = null, lastAct = 0, lastPing = 0, idleTimer = null, loading = false;
  const AUTH_ERR = {
    INVALID_LOGIN_CREDENTIALS: 'E-Mail-Adresse oder Passwort ist falsch.', EMAIL_NOT_FOUND: 'E-Mail-Adresse oder Passwort ist falsch.', INVALID_PASSWORD: 'E-Mail-Adresse oder Passwort ist falsch.', INVALID_EMAIL: 'Bitte eine gültige E-Mail-Adresse eingeben.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Zu viele Fehlversuche. Die Anmeldung ist vorübergehend gesperrt. Bitte später erneut versuchen oder das Passwort zurücksetzen.',
    USER_DISABLED: 'Dieses Konto ist gesperrt.', EMAIL_EXISTS: 'Für diese E-Mail-Adresse gibt es schon ein Konto. Bitte anmelden.', WEAK_PASSWORD: 'Das Passwort ist zu schwach.',
    INVALID_MFA_PENDING_CREDENTIAL: 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.', MISSING_MFA_PENDING_CREDENTIAL: 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.',
    INVALID_VERIFICATION_CODE: 'Der Code stimmt nicht. Bitte den aktuellen Code aus der App eingeben.', INVALID_CODE: 'Der Code stimmt nicht. Bitte den aktuellen Code aus der App eingeben.', MISSING_CODE: 'Bitte den Code eingeben.',
    OPERATION_NOT_ALLOWED: 'Diese Anmeldeart ist im Firebase-Projekt nicht eingeschaltet.', INVALID_ID_TOKEN: 'Die Sitzung ist abgelaufen. Bitte neu anmelden.', TOKEN_EXPIRED: 'Die Sitzung ist abgelaufen. Bitte neu anmelden.',
    USER_NOT_FOUND: 'Die Sitzung ist abgelaufen. Bitte neu anmelden.', CREDENTIAL_TOO_OLD_LOGIN_AGAIN: 'Bitte melde dich neu an und versuche es dann noch einmal.', API_KEY_INVALID: 'Der Firebase-API-Schlüssel in config.js stimmt nicht.'
  };
  function authErr(m) { const c = String(m || '').split(/[ :]/)[0]; if (/fetch|network|load/i.test(m)) return 'Keine Verbindung. Bitte Internet prüfen.'; return AUTH_ERR[c] || 'Das hat nicht geklappt (' + c + ').'; }
  function jwtPayload(t) { try { let s = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)))); } catch (e) { return null; } }
  async function authPost(path, body, v) {
    const r = await fetch(AUTH_HOST + '/' + (v || 'v1') + '/' + path + '?key=' + encodeURIComponent(API_KEY), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP_' + r.status); return j;
  }
  function effPerms(acc, roles) {
    const out = {}; if (!acc || !acc.role) return out;
    if (acc.role === ADMIN_ROLE) { PERMS.forEach(p => { out[p[0]] = true; }); out.points_edit = true; return out; }
    const base = (roles && roles[acc.role] && roles[acc.role].perms) || {}, g = acc.grants || {};
    PERMS.concat([['points_edit']]).forEach(([p]) => { if ((base[p] === true && g[p] !== false) || g[p] === true) out[p] = true; });
    return out;
  }
  const can = p => !!(ADM && ADM.perms && ADM.perms[p]);
  const any = ps => ps.some(can);
  const isAdminUser = () => any(ADMIN_PERMS) || any(CONTENT_PERMS);
  const roleTitle = (r, roles) => r === ADMIN_ROLE ? ADMIN_TITLE : (roles && roles[r] && roles[r].title) || r || '–';
  // Sitzung: Tokens nur im sessionStorage (gleicher Schlüssel wie im MuDiverse – dieselbe Anmeldung gilt dort weiter)
  function saveSess() { try { if (ADM) sessionStorage.setItem('mm_adm', JSON.stringify({ idToken: ADM.idToken, refreshToken: ADM.refreshToken, last: lastAct })); else sessionStorage.removeItem('mm_adm'); } catch (e) { /* */ } }
  function setTokens(idToken, refreshToken) {
    const p = jwtPayload(idToken) || {};
    ADM = Object.assign(ADM || {}, { uid: p.user_id || p.sub, email: String(p.email || '').toLowerCase(), verified: !!p.email_verified, idToken, refreshToken: refreshToken || (ADM && ADM.refreshToken), exp: (p.exp || 0) * 1000, authTime: (p.auth_time || 0) * 1000, mfa: !!(p.firebase && p.firebase.sign_in_second_factor) });
    saveSess();
  }
  async function fresh() {
    if (!ADM) throw new Error('NO_SESSION');
    if (Date.now() - ADM.authTime > ADM_MAX_MS) throw new Error('SESSION_MAX');
    if (ADM.exp - Date.now() > 300000) return;
    const r = await fetch(TOKEN_HOST + '/v1/token?key=' + encodeURIComponent(API_KEY), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(ADM.refreshToken) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'TOKEN_EXPIRED');
    setTokens(j.id_token, j.refresh_token);
  }
  async function db(method, path, body, query) {
    try { await fresh(); } catch (e) { end(/fetch|network/i.test(e.message) ? 'Keine Verbindung. Bitte neu anmelden.' : 'Deine Sitzung ist abgelaufen. Bitte melde dich neu an.'); throw e; }
    const r = await fetch(cUrl(path) + '?auth=' + encodeURIComponent(ADM.idToken) + (query ? '&' + query : ''), { method, cache: 'no-store', headers: body !== undefined ? { 'Content-Type': 'application/json' } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
    if (r.status === 401 || r.status === 403) { const err = new Error('PERMISSION_DENIED'); err.denied = true; throw err; }
    if (!r.ok) throw new Error('http' + r.status);
    return r.json();
  }
  const dbTry = async (...a) => { try { return await db(...a); } catch (e) { if (e.denied) return null; throw e; } };
  const keyQ = (lim, end) => 'orderBy=' + encodeURIComponent('"$key"') + (end ? '&endAt=' + encodeURIComponent('"' + end + '"') : '') + '&limitToLast=' + lim;
  function touch() { lastAct = Date.now(); saveSess(); }
  function startTimers() {
    clearInterval(idleTimer);
    idleTimer = setInterval(() => {
      if (!ADM || !ADM.me) return; const n = Date.now();
      if (n - lastAct > ADM_IDLE_MS) { clearInterval(idleTimer); log('Abmeldung (automatisch nach Inaktivität)').finally(() => end('Du warst 15 Minuten nicht aktiv und wurdest abgemeldet.')); }
      else if (n - ADM.authTime > ADM_MAX_MS) end('Die Sitzung ist nach 12 Stunden abgelaufen. Bitte neu anmelden.');
    }, 10000);
  }
  async function ping(force) { if (!ADM || (!force && Date.now() - lastPing < 60000)) return; lastPing = Date.now(); try { await db('PUT', 'members/' + ADM.uid + '/lastActive', TS); } catch (e) { /* */ } }
  async function log(action, target, result, kind) { if (!ADM) return; try { await db('POST', 'auditLog', { at: TS, by: ADM.uid, email: ADM.email, action: scrub(action).slice(0, 200), target: scrub(target || '').slice(0, 160), result: result || 'ok', kind: kind || logKind(action) }); } catch (e) { /* */ } }
  function end(msg) {
    ADM = null; D = null; mfaPending = null; UI.bk = null; UI.rs = null; UI.logMore = null; autoChecked = false;
    saveSess(); clearInterval(idleTimer); screen = 'login'; render(); if (msg) toast(msg);
  }
  function denied(e) {
    if (e && e.denied) { reportEvent('denied', ADM ? maskEmail(ADM.email) : '', 'Verwaltung: Aktion vom Server abgelehnt'); log('Zugriff verweigert', 'Verwaltung (Rechte geändert, Konto deaktiviert oder Sitzung beendet)', 'denied', 'security').finally(() => end('Kein Zugriff: Das Konto ist deaktiviert, die Rechte wurden geändert oder die Sitzung wurde beendet.')); return; }
    if (window.ZFehler) ZFehler.toast(e); else toast('⚠ ' + ((e && e.message) || 'Das hat nicht geklappt.'), 'warn');   // verständlich, Details aufklappbar
  }
  async function login(email, pw) {
    const l = lsGet('mm_adm_lock', { n: 0, until: 0 });
    if (l.until > Date.now()) { toast('Zu viele Fehlversuche auf diesem Gerät. Bitte warte ' + Math.ceil((l.until - Date.now()) / 60000) + ' Minute(n).', 'warn'); return; }
    let r;
    try { r = await authPost('accounts:signInWithPassword', { email, password: pw, returnSecureToken: true }); }
    catch (e) {
      const n = (l.n || 0) + 1; lsSet('mm_adm_lock', n >= ADM_LOCK_N ? { n: 0, until: Date.now() + ADM_LOCK_MS } : { n, until: 0 }); toast(authErr(e.message), 'warn');
      reportEvent(n >= ADM_LOCK_N ? 'lockout' : 'login_fail', maskEmail(email), (n >= ADM_LOCK_N ? 'Gerät für 5 Min. gesperrt · ' : '') + String(e.message || '').replace(/[^A-Z_ ]/g, '').slice(0, 60)); return;
    }
    lsSet('mm_adm_lock', { n: 0, until: 0 });
    if (r.mfaPendingCredential) {
      const f = (r.mfaInfo || []).find(x => x.totpInfo) || (r.mfaInfo || [])[0];
      if (!f) { toast('Für dieses Konto ist ein zweiter Faktor eingerichtet, den diese Seite nicht kennt.', 'warn'); return; }
      mfaPending = { cred: r.mfaPendingCredential, id: f.mfaEnrollmentId }; screen = 'mfa'; render(); return;
    }
    setTokens(r.idToken, r.refreshToken); await afterLogin();
  }
  async function mfaFinish(code) {
    if (!mfaPending) return end();
    try { const r = await authPost('accounts/mfaSignIn:finalize', { mfaPendingCredential: mfaPending.cred, mfaEnrollmentId: mfaPending.id, totpVerificationInfo: { verificationCode: code } }, 'v2'); mfaPending = null; setTokens(r.idToken, r.refreshToken); await afterLogin(); }
    catch (e) { toast(authErr(e.message), 'warn'); reportEvent('mfa_fail', 'Verwaltung', 'falscher oder abgelaufener Code'); if (/PENDING/.test(e.message)) end(); }
  }
  async function loadMe() {
    const [me, acc, roles, settings] = await Promise.all([db('GET', 'members/' + ADM.uid), db('GET', 'access/' + ADM.uid), db('GET', 'roles'), db('GET', 'settings')]);
    ADM.me = me; ADM.acc = acc; ADM.settings = settings || {}; ADM.roles = roles || {}; ADM.perms = effPerms(acc, ADM.roles); ADM.reqMfa = !!(settings && settings.requireMfa) && acc && acc.role === ADMIN_ROLE;
    // Schulen, an denen dieses Konto Schul-Verwaltung ist (Rolle je Schule, 24.12.2026)
    ADM.sv = [];
    for (const sid of Object.keys((me && me.schools) || {})) { try { const e = await db('GET', 'schoolTeachers/' + sid + '/' + ADM.uid); if (e && e.role === SCHOOL_ADMIN && e.status === 'active') ADM.sv.push(sid); } catch (e) { /* */ } }
    return me;
  }
  const ichSV = () => !!(ADM && ((ADM.acc && ADM.acc.role === SCHOOL_ADMIN) || (ADM.sv && ADM.sv.length)));
  async function afterLogin() {
    touch();
    if (!ADM.verified) { screen = 'verify'; render(); return; }
    let me;
    try { me = await loadMe(); } catch (e) { if (ADM) end('Anmeldung nicht möglich. Bitte später noch einmal versuchen.'); return; }
    if (!me) {
      // a) Admin-Konto aus Monster 1.4.0 automatisch übernehmen (die Regeln erlauben das nur bei aktivem Alt-Eintrag)
      const old = await dbTry('GET', 'admins/' + ADM.uid).catch(() => null);
      if (old && old.active === true) {
        try { await db('PUT', 'members/' + ADM.uid, Object.assign({ email: ADM.email, name: String(old.name || '').slice(0, 60), status: 'active', active: true, validAfter: 0, created: TS }, old.role === 'owner' ? { owner: true } : {}));
          if (!ADM.acc) await db('PUT', 'access/' + ADM.uid, { role: ADMIN_ROLE }); }
        catch (e) { end('Die Umstellung deines Kontos hat nicht geklappt.'); return; }
        return afterLogin();
      }
      // b) Einladung annehmen: Profil (wartend) + Rolle aus der Einladung, danach Einladung löschen
      const inv = await dbTry('GET', 'invites/' + emailKey(ADM.email)).catch(() => null);
      if (inv && inv.expires > Date.now()) {
        try { const mem = { email: ADM.email, name: String(inv.name || '').slice(0, 60), status: 'pending', active: false, validAfter: 0, created: TS, invitedBy: String(inv.by || '') };
          if (inv.school) { mem.schools = { [inv.school]: true }; mem.regSchool = inv.school; }
          await db('PUT', 'members/' + ADM.uid, mem);
          await db('PUT', 'access/' + ADM.uid, { role: inv.role }); await db('DELETE', 'invites/' + emailKey(ADM.email)); }
        catch (e) { end('Die Einladung konnte nicht angenommen werden. Bitte die einladende Person fragen.'); return; }
        end('Einladung angenommen ✔ Dein Konto muss jetzt noch freigeschaltet werden.'); return;
      }
      end('Dieses Konto hat keinen Zugang zur Plattform.'); return;
    }
    if (me.status === 'pending') { end('Dein Konto wartet noch auf die Freischaltung.'); return; }
    if (me.active !== true) { end('Dieses Konto ist deaktiviert.'); return; }
    if (can('roles_manage')) for (const r of Object.keys(DEFAULT_ROLES)) if (!ADM.roles[r]) { try { await db('PUT', 'roles/' + r, DEFAULT_ROLES[r]); ADM.roles[r] = DEFAULT_ROLES[r]; ADM.perms = effPerms(ADM.acc, ADM.roles); } catch (e) { /* */ } }
    if (ADM.reqMfa && !ADM.mfa) { screen = 'mfaSetup'; render(); return; }
    if (ADM.mfa && !me.mfa) { try { await db('PUT', 'members/' + ADM.uid + '/mfa', true); ADM.me.mfa = true; } catch (e) { /* */ } }
    startTimers(); lastPing = 0; ping(true);
    if (!ADM.restored) log('Anmeldung');
    const ret = ssGet('mm_vw_ret');
    if (ret && RET[ret]) { ssSet('mm_vw_ret', null); location.href = RET[ret]; return; }
    screen = 'home';
    if (!isAdminUser() && !/^#\/konto/.test(location.hash)) location.hash = '#/start';
    render(); loadData();
  }
  async function restore() {
    let s = null; try { s = JSON.parse(sessionStorage.getItem('mm_adm') || 'null'); } catch (e) { /* */ }
    if (!s || !s.idToken) return false;
    if (Date.now() - (s.last || 0) > ADM_IDLE_MS) { ssSet('mm_adm', null); toast('Du warst länger nicht aktiv und wurdest abgemeldet.'); return false; }
    setTokens(s.idToken, s.refreshToken); lastAct = s.last || Date.now(); ADM.restored = true;
    screen = 'loading'; render(); await afterLogin(); if (ADM) ADM.restored = false; return true;
  }

  /* =====================================================================
     Daten der Verwaltung – keine Spielstände, keine Lernrunden
     ===================================================================== */
  const UI = { kontenTab: 'konten', q: '', logF: { kind: '', result: '', q: '' }, logMore: null, bk: null, rs: null, kid: null, events: null };
  let autoChecked = false;
  async function loadData(quiet) {
    if (!ADM || loading) return; loading = true;
    try {
      await loadMe();
      if (!ADM.me || ADM.me.active !== true) throw Object.assign(new Error('x'), { denied: true });
      const g = (cond, path, q) => cond ? db('GET', path, undefined, q).catch(e => { if (e.denied) return null; throw e; }) : Promise.resolve(null);
      const ownSchools = async () => { const o = {}; for (const sid of Object.keys(ADM.me.schools || {})) { const v = await dbTry('GET', 'schools/' + sid).catch(() => null); if (v) o[sid] = v; } return o; };
      const [members, access, invites, schools, logE, plat, backups, events, st, ix] = await Promise.all([
        g(can('users_view'), 'members'), g(can('users_view'), 'access'), g(can('users_view'), 'invites'),
        can('schools_manage') || can('users_view') ? g(true, 'schools') : ownSchools(),
        g(can('audit_view'), 'auditLog', keyQ(80)), g(true, 'platform'), g(can('backups_manage'), 'backups'), g(can('audit_view'), 'events', keyQ(300)), g(can('users_view'), 'schoolTeachers'), g(true, 'schoolIndex')]);
      D = { members: members || {}, access: access || {}, invites: invites || {}, schools: schools || {}, log: logE || {}, plat: plat || {}, backups: backups || {}, events: events || {}, st: st || {}, ix: ix || {}, at: Date.now() };
      if (can('schools_manage') && !UI.ixSynced) { UI.ixSynced = true; await syncIndex(); }
    } catch (e) { loading = false; denied(e); return; }
    loading = false;
    if (ADM && screen === 'home') render();
    if (ADM && can('backups_manage') && !autoChecked) { autoChecked = true; bkAutoCheck(); }
  }
  /* Schulverzeichnis (schoolIndex): Name, Ort, PLZ, Land der Schulen mit Lizenz – öffentlich für die Schulsuche bei der Registrierung.
     Testschulen stehen nicht darin. Wird beim Öffnen und nach jeder Schuländerung abgeglichen. */
  function ixDoc(s0) {
    if (!s0 || s0.test || !s0.name) return null; const s = schoolNorm(s0);
    const d = { name: String(s.name).slice(0, 80), ort: String(s.ort || '').slice(0, 60) };
    if (s0.lic && s0.lic.until) { d.lizBis = s0.lic.until; d.sperrAb = sperrAbOf(s0); }   // für Hinweise und Sperre in Plattform und Spielen
    if (s.plz) d.plz = String(s.plz).slice(0, 10); if (s.land) d.land = String(s.land).slice(0, 40); if (s.bundesland) d.bundesland = String(s.bundesland).slice(0, 40);
    return d;
  }
  async function syncIndex(only) {
    if (!can('schools_manage')) return;
    try {
      const cur = (await db('GET', 'schoolIndex')) || {}, ids = only ? [only] : Array.from(new Set(Object.keys(D.schools).concat(Object.keys(cur))));
      for (const sid of ids) {
        const want = ixDoc(D.schools[sid]), have = cur[sid] || null;
        if (canonEq(want, have)) continue;
        await db('PUT', 'schoolIndex/' + sid, want);
        if (want) cur[sid] = want; else delete cur[sid];
      }
      D.ix = cur;
    } catch (e) { /* ältere Regeln ohne schoolIndex: Registrierung findet die Schule dann nicht */ }
  }
  const canonEq = (a, b) => JSON.stringify(a && Object.keys(a).sort().map(k => [k, a[k]])) === JSON.stringify(b && Object.keys(b).sort().map(k => [k, b[k]]));
  // Eintrag im Kollegium einer Schule nachziehen (Freischalten, Deaktivieren, Rollenwechsel durch die Plattform-Verwaltung)
  /* Rolle je Schule (24.12.2026): Die Rolle an einer Schule steht im Kollegium der Schule (schoolTeachers/<Schule>/<Konto>/role).
     Die alte Kontorolle „Schul-Verwaltung“ (access/role) gilt in der Übergangszeit an allen Schulen des Kontos. */
  const schulRolle = (uid, sid) => { const e = (D.st[sid] || {})[uid]; return e && e.role === SCHOOL_ADMIN ? SCHOOL_ADMIN : ((D.access[uid] || {}).role === SCHOOL_ADMIN ? SCHOOL_ADMIN : 'teacher'); };
  const istSVan = (uid, sid) => { const e = (D.st[sid] || {})[uid], m = D.members[uid]; return !!(m && m.schools && m.schools[sid] && ((e && e.role === SCHOOL_ADMIN && e.status === 'active') || ((D.access[uid] || {}).role === SCHOOL_ADMIN && m.status === 'active'))); };
  const altSV = () => Object.keys(D.members).filter(u => (D.access[u] || {}).role === SCHOOL_ADMIN);
  // alte Kontorolle umstellen: an allen Schulen des Kontos Schul-Verwaltung im Kollegium, Kontorolle Lehrkraft
  async function svUmstellen(uid) {
    const m = D.members[uid]; if (!m || (D.access[uid] || {}).role !== SCHOOL_ADMIN) return;
    for (const sid of Object.keys(m.schools || {})) {
      const cur = (D.st[sid] || {})[uid];
      const doc = Object.assign({ name: String(m.name || m.email).slice(0, 80), email: m.email, status: m.status, at: (cur && cur.at) || TS }, cur || {}, { role: SCHOOL_ADMIN });
      await db('PUT', 'schoolTeachers/' + sid + '/' + uid, doc); (D.st[sid] = D.st[sid] || {})[uid] = doc;
    }
    const acc = Object.assign({}, D.access[uid], { role: 'teacher' }); await db('PUT', 'access/' + uid, acc); D.access[uid] = acc;
  }
  async function stSync(uid, patch) {
    const m = D.members[uid]; if (!m) return;
    for (const sid of Object.keys(m.schools || {})) {
      const cur = (D.st[sid] || {})[uid];
      const doc = Object.assign({ name: String(m.name || m.email).slice(0, 80), email: m.email, status: m.status, role: cur && cur.role ? cur.role : (((D.access[uid] || {}).role === SCHOOL_ADMIN) ? SCHOOL_ADMIN : 'teacher'), at: (cur && cur.at) || TS }, cur || {}, patch);
      if (m.anrede && !doc.anrede) doc.anrede = String(m.anrede).slice(0, 20);
      if ((D.access[uid] || {}).role === ADMIN_ROLE) doc.betrieb = true; else delete doc.betrieb;
      try { await db('PUT', 'schoolTeachers/' + sid + '/' + uid, doc); (D.st[sid] = D.st[sid] || {})[uid] = doc; } catch (e) { /* */ }
    }
  }
  async function act(label, target, fn, opt) {
    if (!ADM) return false; touch();
    try { await fn(); } catch (e) { await log(label, target, e && e.denied ? 'denied' : 'fail'); denied(e); return false; }
    await log(label, target); ping(); if (!(opt && opt.noReload)) await loadData(); toast('✔ ' + label, 'ok'); return true;
  }

  /* ---------- abgeleitete Werte ---------- */
  const DAYS = ms => Math.ceil((ms - Date.now()) / DAY);
  /* Lizenzablauf (Entscheidung Betreiber 12.12.2026):
     - Lizenzen laufen ein Schuljahr. Stand der Verlängerung (lic.stand): '' keine Angabe, 'offen' verlängert – Zahlung offen, 'ende' wird nicht verlängert.
     - Keine Angabe oder „Zahlung offen“: nach Ablauf läuft alles noch einen Monat normal (Kulanz), danach Sperre.
     - „Wird nicht verlängert“: Sperre am Ablauftag.
     - Sperre: Kinder können nicht mehr spielen; Lehrkräfte können nur noch ansehen, drucken und Kinder entfernen.
     - Verlängern = neues Datum eintragen; dann ist sofort alles wieder offen.
     sperrAb und lizBis stehen im öffentlichen Schulverzeichnis (schoolIndex), damit Plattform und Spiele die Sperre erkennen. */
  const LIC_STAND = [['', 'Keine Angabe (nach Ablauf 1 Monat Kulanz)'], ['offen', 'Verlängert – Zahlung offen (nach Ablauf 1 Monat Kulanz)'], ['ende', 'Wird nicht verlängert (Sperre am Ablauftag)']];
  const plusMonat = ms => { const d = new Date(ms); d.setMonth(d.getMonth() + 1); return d.getTime(); };
  function sperrAbOf(s) { s = s || {}; const L = s.lic || {}; if (s.test || !L.until) return null; return L.stand === 'ende' ? L.until : plusMonat(L.until); }
  function licOf(s) {
    s = s || {}; const L = s.lic || {};
    if (s.test) return { k: 'test', t: 'Testschule', cls: 'off', sort: 6 };
    if (!L.until) return { k: 'none', t: 'keine Lizenz eingetragen', cls: 'warn', sort: 2 };
    const d = DAYS(L.until), ab = sperrAbOf(s), zus = L.stand === 'ende' ? ' · wird nicht verlängert' : L.stand === 'offen' ? ' · Zahlung offen' : '';
    if (Date.now() >= ab) return { k: 'gesperrt', t: 'gesperrt seit ' + fmtD(ab) + zus, cls: 'bad', sort: 1, d, ab };
    if (d <= 0) return { k: 'kulanz', t: 'abgelaufen · läuft noch bis ' + fmtD(ab) + zus, cls: 'bad', sort: 0, d, ab };
    if (d <= LIC_WARN_DAYS) return { k: 'soon', t: 'läuft ab am ' + fmtD(L.until) + zus, cls: 'warn', sort: 3, d, ab };
    return { k: 'ok', t: 'gültig bis ' + fmtD(L.until) + zus, cls: 'ok', sort: 4, d, ab };
  }
  const teachersOf = sid => Object.entries(D.members).filter(([u, m]) => m.schools && m.schools[sid]);
  const inactiveLong = m => m.status === 'active' && (m.lastActive || m.created || 0) < Date.now() - INACTIVE_DAYS * DAY;
  const bkCfg = () => Object.assign({}, DEFAULT_BK, (ADM && ADM.settings && ADM.settings.backup) || {});
  const bkAreasOn = () => { const a = bkCfg().areas || {}; return BK_AREAS.filter(x => a[x.id] !== false).map(x => x.id); };
  const bkSorted = () => Object.entries((D && D.backups) || {}).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const lastBackup = () => bkSorted().find(([k, v]) => v.status === 'complete' || v.data);
  const sysCfg = () => Object.assign({ notice: '', paused: false }, ((D.plat.config || {}).system) || {});
  const memberName = uid => { const m = D.members[uid]; return m ? (m.name || m.email) : uid; };

  /* =====================================================================
     Rahmen und Navigation
     ===================================================================== */
  const PAGES = [
    ['uebersicht', 'Start', 'home', '', () => isAdminUser()],
    ['schulen', 'Schulen', 'organization', 'Organisation', () => any(['schools_manage', 'users_view', 'classes_manage'])],
    ['konten', 'Konten', 'people', 'Organisation', () => can('users_view')],
    ['codes', 'Schulwechsel', 'arrow-switch', 'Organisation', () => can('kids_manage')],
    ['spiele', 'Spiele', 'apps', 'Betrieb', () => any(['games_manage', 'universes_manage', 'settings_global'].concat(CONTENT_PERMS))],
    ['sicherheit', 'Sicherheit', 'shield-check', 'Betrieb', () => any(['backups_manage', 'backups_restore', 'audit_view'])],
    ['einstellungen', 'Einstellungen', 'gear', 'Betrieb', () => any(['settings_global', 'backups_manage', 'roles_manage', 'data_export'])],
    ['testmodus', 'Testmodus', 'beaker', 'Betrieb', () => !!(ADM && ADM.acc && ADM.acc.role === ADMIN_ROLE)],
    ['konto', 'Mein Konto', 'person', 'Konto', () => true]
  ];
  function route() {
    const p = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    return { page: p[0] || 'uebersicht', a: p[1] || '', b: p[2] || '' };
  }
  // Seitenleiste: Start, Schulen, Konten, Spiele, System. Die übrigen Seiten liegen darunter und behalten ihre Adressen.
  const GRUPPE = { codes: 'schulen', testmodus: 'spiele', einstellungen: 'sicherheit' };
  const seite = k => PAGES.find(p => p[0] === k && p[4]());
  function navEintraege(pend) {
    const sys = seite('sicherheit') || seite('einstellungen'), sp = seite('spiele') || seite('testmodus');
    return [['uebersicht', 'Start', 'home', seite('uebersicht')], ['schulen', 'Schulen', 'organization', seite('schulen') || seite('codes')], ['konten', 'Konten', 'people', seite('konten')],
      ['spiele', 'Spiele', 'apps', sp], ['sicherheit', 'System', 'gear', sys]].filter(e => e[3]).map(([k, l, i, ziel]) => ({ k, l, i, href: k === 'uebersicht' ? 'uebersicht' : ziel[0], nb: k === 'konten' ? pend : 0 }));
  }
  // Reiter oben auf den zusammengelegten Seiten
  function reiter(liste) {
    const R = route();
    return liste.length < 2 ? '' : '<nav class="vw-reiter" aria-label="Bereiche">' + liste.map(([hash, t, i]) => {
      const p = hash.split('/'), on = R.page === p[0] && (!p[1] || R.a === p[1] || (p[1] === 'sicherungen' && (!R.a || R.a === 'sicherung')));
      return '<a class="' + (on ? 'on' : '') + '" href="#/' + hash + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(i) + '<span>' + t + '</span></a>';
    }).join('') + '</nav>';
  }
  const spielReiter = () => reiter([seite('spiele') && ['spiele', 'Spiele', 'apps'], seite('testmodus') && ['testmodus', 'Testen', 'beaker']].filter(Boolean));
  const systemReiter = () => reiter([any(['backups_manage', 'backups_restore']) && ['sicherheit/sicherungen', 'Sicherungen', 'database'], can('audit_view') && ['sicherheit/ereignisse', 'Ereignisse', 'shield'],
    can('audit_view') && ['sicherheit/protokoll', 'Protokoll', 'history'], seite('einstellungen') && ['einstellungen', 'Einstellungen', 'gear']].filter(Boolean));
  function shell(title, body, opt) {
    opt = opt || {};
    const R = route(), pages = PAGES.filter(p => p[4]()), pend = D ? Object.values(D.members).filter(m => m.status === 'pending').length : 0;
    const akt = GRUPPE[R.page] || R.page;
    const ni = (href, l, i, on, nb) => '<a class="ttab ds-ni' + (on ? ' on' : '') + '" href="' + href + '"' + (on ? ' aria-current="page"' : '') + ' title="' + esc(l) + '">' + ic(i) + '<span class="ds-nl">' + esc(l) + '</span>' + (nb ? '<i class="ds-nb">' + nb + '</i>' : '') + '</a>';
    const nav = '<div class="ds-ng">' + navEintraege(pend).map(e => ni('#/' + e.href, e.l, e.i, akt === e.k, e.nb)).join('') + '</div>';
    const who = esc(roleTitle(ADM.acc && ADM.acc.role, ADM.roles));
    return '<div class="ds-app' + (dsRail ? ' rail' : '') + '">'
      + '<aside class="ds-side" aria-label="Navigation"><div class="ds-brand"><span class="ds-logo">' + LOGO + '</span><span class="ds-bt"><b>Zahlorama</b><small>Verwaltung</small></span><button class="ds-ibtn ds-close" data-ds="close" aria-label="Menü schließen">' + ic('x') + '</button></div>'
      + '<nav class="ttabs ds-nav">' + nav + '</nav>'
      + '<div class="ds-sfoot">' + ni('#/konto', 'Mein Konto', 'person', R.page === 'konto') + ni('../plattform.html#/lehrkraft/start', 'Zum Lehrkräftebereich', 'mortar-board', false)
      + '<button class="ds-ni" data-a="logout" title="Abmelden">' + ic('sign-out') + '<span class="ds-nl">Abmelden</span></button>' + themeSwitch()
      + '<button class="ds-ni ds-railbtn" data-ds="rail" title="Seitenleiste ein- oder ausklappen">' + ic(dsRail ? 'sidebar-expand' : 'sidebar-collapse') + '<span class="ds-nl">Einklappen</span></button></div></aside>'
      + '<div class="ds-scrim" data-ds="close"></div>'
      + '<div class="ds-main"><header class="ds-top thead"><button class="ds-ibtn ds-menu" data-ds="menu" aria-label="Menü öffnen">' + ic('three-bars') + '</button><div class="ds-title"><h1>' + title + '</h1><div class="ds-ctx"><span class="ds-chip">' + ic('person') + esc(ADM.email) + '</span><span class="ds-chip">' + who + '</span></div></div>'
      + '<div class="ds-actions">' + (opt.actions || '') + (isAdminUser() ? '<form class="vw-suche" id="vwSuche" role="search"><input class="tinput" type="search" id="vwSucheQ" placeholder="Konto, Schule oder Code" aria-label="Suchen: Konto, Schule oder Anmelde-Code" value="' + esc(R.page === 'suche' ? R.a : '') + '"></form>' : '') + '<button class="tbtn icon" data-a="refresh" title="Neu laden" aria-label="Neu laden">' + ic('sync') + '</button></div></header>'
      + '<main class="tbody ds-body"><div class="vw-wrap">' + body + '</div></main></div></div>';
  }
  const panel = (title, inner, opt) => { opt = opt || {}; return '<section class="tcard' + (opt.cls ? ' ' + opt.cls : '') + '"' + (opt.id ? ' id="' + opt.id + '"' : '') + '>' + (title ? '<div class="vw-head"><h3>' + title + '</h3>' + (opt.sub ? '<span class="vw-sub">' + opt.sub + '</span>' : '') + (opt.action || '') + '</div>' : '') + inner + '</section>'; };
  const note = (t, cls) => '<div class="vw-note' + (cls ? ' ' + cls : '') + '">' + ic(cls === 'warn' ? 'alert' : 'info') + '<div>' + t + '</div></div>';
  const loadingBox = () => panel('', '<p class="vw-muted">' + ic('hourglass') + ' Lade …</p>');
  const seg = (items, cur, act) => '<div class="vw-seg" role="tablist">' + items.map(([k, t, n]) => '<button class="' + (k === cur ? 'on' : '') + '" data-a="' + act + '" data-k="' + k + '" role="tab" aria-selected="' + (k === cur) + '">' + t + (n ? '<i>' + n + '</i>' : '') + '</button>').join('') + '</div>';
  const sw = (on, a, data, dis, label) => '<button class="vw-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label || '') + '" data-a="' + a + '" ' + data + (dis ? ' disabled' : '') + '></button>';

  /* =====================================================================
     Anmeldeseiten
     ===================================================================== */
  function gate(inner) {
    return '<div class="tgate"><div class="tcard narrow"><div class="tlogo big">' + LOGO + 'Zahlorama <span>Verwaltung</span></div>' + inner + '<div class="vw-theme-gate">' + themeSwitch() + '</div></div></div>';
  }
  const backBtn = '<div class="vw-gate-links"><button class="tbtn ghost" data-a="showLogin">' + ic('chevron-right', 'flip') + 'Zurück zur Anmeldung</button></div>';
  function qrSvg(text) { if (typeof window.qrcode !== 'function') return ''; try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag(4, 4); } catch (e) { return ''; } }
  function mfaEnrollHTML() {
    const en = ADM && ADM.enroll;
    if (ADM && (ADM.mfa || (ADM.me && ADM.me.mfa))) return '<p>' + tag('ok', ic('shield-check') + 'aktiv') + ' Bei jeder Anmeldung brauchst du zusätzlich den Code aus deiner Authenticator-App.</p>'
      + '<p class="small">Neues Handy oder Eintrag verloren? Dann richte den zweiten Faktor neu ein. Der alte Eintrag gilt danach nicht mehr.</p>'
      + (ADM.mfa ? '<div class="tbtnrow"><button class="tbtn" data-a="mfaReset">' + ic('sync') + 'Neu einrichten</button></div>' : '<p class="small">Zum Neu-Einrichten bitte einmal ab- und mit Code wieder anmelden.</p>');
    if (!en) return '<p>Mit einer Authenticator-App (z. B. Google Authenticator, Microsoft Authenticator, 2FAS) brauchst du bei der Anmeldung zusätzlich einen 6-stelligen Code.</p><div class="tbtnrow"><button class="tbtn primary" data-a="mfaStart">' + ic('shield-lock') + 'Zwei-Faktor einrichten</button></div>';
    const uri = 'otpauth://totp/' + encodeURIComponent('Zahlorama:' + ADM.email) + '?secret=' + encodeURIComponent(en.secret) + '&issuer=Zahlorama&algorithm=' + encodeURIComponent(en.alg) + '&digits=' + en.digits + '&period=' + en.period;
    const qr = qrSvg(uri);
    return '<p><b>1.</b> Scanne den QR-Code mit deiner Authenticator-App:</p>' + (qr ? '<div class="vw-qr">' + qr + '</div>' : '')
      + '<p class="small">Oder Schlüssel von Hand eingeben (zeitbasiert): <code style="word-break:break-all">' + esc(en.secret) + '</code></p>'
      + note('<b>Schreib dir den Schlüssel jetzt auf.</b> Er wird nur dieses eine Mal angezeigt. Auf dem Handy kannst du auch <a href="' + esc(uri) + '">diesen Link</a> antippen.', 'warn')
      + '<label><b>2.</b> Code aus der App<input id="aEnrollCode" class="tinput" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456"></label><div class="tbtnrow"><button class="tbtn primary" data-a="mfaConfirm">Bestätigen</button><button class="tbtn ghost" data-a="mfaCancel">Abbrechen</button></div>';
  }
  function renderGate() {
    if (!API_KEY) { app.innerHTML = gate('<h2>Noch nicht eingerichtet</h2><p>In <code>config.js</code> fehlt der Firebase-Web-API-Schlüssel.</p>'); return; }
    const retHint = ssGet('mm_vw_ret') ? note('Nach der Anmeldung geht es direkt zurück ' + (ssGet('mm_vw_ret') === 'lehrer' ? 'in die Lehrkraft-Ansicht des MuDiverse.' : ssGet('mm_vw_ret') === 'inhalte' ? 'zu den Inhalten des MuDiverse.' : 'in den Lehrkraft-Bereich.')) : '';
    switch (screen) {
      case 'loading': app.innerHTML = gate('<p class="vw-muted">' + ic('hourglass') + ' Prüfe Berechtigung …</p>'); return;
      case 'mfa': app.innerHTML = gate('<h2>Zweiter Faktor</h2><p class="small">Gib den 6-stelligen Code aus deiner Authenticator-App ein.</p><label>Code<input id="aCode" class="tinput" inputmode="numeric" autocomplete="one-time-code" maxlength="8"></label><button class="tbtn primary" data-a="mfaDo">Bestätigen</button>' + backBtn); enter('#aCode', 'mfaDo'); return;
      case 'reset': app.innerHTML = gate('<h2>Passwort zurücksetzen</h2><p class="small">Du bekommst einen Link per E-Mail und legst auf einer gesicherten Seite ein neues Passwort fest.</p><label>E-Mail-Adresse<input id="aEmail" type="email" class="tinput" autocomplete="username"></label><button class="tbtn primary" data-a="resetDo">Link senden</button>' + backBtn); enter('#aEmail', 'resetDo'); return;
      case 'register': app.innerHTML = gate('<h2>Einladung annehmen</h2><p class="small">Verwende genau die E-Mail-Adresse, an die die Einladung ging. Danach bestätigst du deine E-Mail, meldest dich an und wirst freigeschaltet.</p><label>E-Mail-Adresse<input id="aEmail" type="email" class="tinput" autocomplete="username"></label><label>Passwort (mindestens 12 Zeichen)<input id="aPw" type="password" class="tinput" autocomplete="new-password"></label><label>Passwort wiederholen<input id="aPw2" type="password" class="tinput" autocomplete="new-password"></label><button class="tbtn primary" data-a="registerDo">Konto erstellen</button>' + backBtn); enter('#aPw2', 'registerDo'); return;
      case 'verify': app.innerHTML = gate('<h2>E-Mail bestätigen</h2><p>Wir haben an <b>' + esc(ADM ? ADM.email : '') + '</b> einen Bestätigungslink geschickt. Öffne ihn und melde dich danach neu an.</p><button class="tbtn" data-a="resendVerify">Link erneut senden</button>' + backBtn); return;
      case 'mfaSetup': app.innerHTML = gate('<h2>Zwei-Faktor ist Pflicht</h2><p class="small">Für Plattformadministratoren ist die Zwei-Faktor-Anmeldung vorgeschrieben. Richte sie jetzt ein; danach meldest du dich neu an.</p>' + mfaEnrollHTML() + '<div class="vw-gate-links"><button class="tbtn ghost" data-a="logout">Abmelden</button></div>'); return;
      default:
        app.innerHTML = gate('<h2>Anmelden</h2>' + retHint + '<label>E-Mail-Adresse<input id="aEmail" type="email" class="tinput" autocomplete="username"></label><label>Passwort<input id="aPw" type="password" class="tinput" autocomplete="current-password"></label><button class="tbtn primary" data-a="loginDo">Anmelden</button>'
          + '<div class="vw-gate-links"><button class="tbtn ghost" data-a="showReset">Passwort vergessen?</button><button class="tbtn ghost" data-a="showRegister">Einladung annehmen</button></div>');
        enter('#aPw', 'loginDo');
    }
  }
  function enter(sel, a) { const i = $(sel); if (i) { setTimeout(() => i.focus(), 20); i.addEventListener('keydown', e => { if (e.key === 'Enter') action(a, i); }); } }

  /* =====================================================================
     Seiten
     ===================================================================== */
  function render() {
    applyTheme();
    if (screen !== 'home' || !ADM) { renderGate(); return; }
    const R = route(), page = PAGES.find(p => p[0] === R.page && p[4]());
    if (R.page === 'suche' && ADM && isAdminUser()) { const out = viewSearch(R); app.innerHTML = shell(out.title, out.body, out); sucheBinden(); return; }
    if (R.page === 'start' || !page) {
      if (!isAdminUser()) { app.innerHTML = shell('Willkommen', gruss() + startHTML()); return; }
      if (R.page !== 'uebersicht') { location.replace('#/uebersicht'); return; }
    }
    const V = { uebersicht: viewOverview, schulen: viewSchools, konten: viewAccounts, codes: viewCodes, spiele: viewGames, sicherheit: viewSecurity, einstellungen: viewSettings, testmodus: viewTest, konto: viewMe }[R.page];
    const out = V(R);
    app.innerHTML = shell(out.title, out.body, out);
    sucheBinden();
    if (out.after) out.after();
    const m = $('.ds-main'); if (m && UI.lastPage !== location.hash) { window.scrollTo(0, 0); UI.lastPage = location.hash; }
  }
  /* ---------- Suche (V17): ein Feld oben für Konto, Schule oder Anmelde-Code ---------- */
  function sucheBinden() {
    const f = $('#vwSuche'); if (!f) return;
    f.addEventListener('submit', e => { e.preventDefault(); const q = $('#vwSucheQ').value.trim(); if (q) location.hash = '#/suche/' + encodeURIComponent(q); });
  }
  function viewSearch(R) {
    if (!D) return { title: 'Suche', body: loadingBox() };
    const q = String(R.a || '').trim(), ql = q.toLowerCase(), code = normCode(q);
    const konten = can('users_view') ? Object.entries(D.members).filter(([u, m]) => (String(m.name || '') + ' ' + String(m.email || '') + ' ' + u).toLowerCase().includes(ql)).slice(0, 30) : [];
    const schulen = any(['schools_manage', 'users_view', 'classes_manage']) ? Object.entries(D.schools).filter(([sid, x]) => sid.toLowerCase() === ql || schoolMatch(schoolNorm(x), ql)).slice(0, 30) : [];
    let h = '';
    if (validCode(code) && can('kids_manage')) h += panel('Anmelde-Code', '<p>' + ic('key') + ' <b class="vw-code">' + fmtCode(code) + '</b> – Schule des Kindes ansehen oder ändern.</p><div class="tbtnrow"><a class="tbtn primary" href="#/codes/' + code + '">' + ic('arrow-switch') + 'Im Schulwechsel öffnen</a></div>');
    if (konten.length) h += panel('Konten', '<div class="tablewrap"><table class="ttable vw-table"><tbody>' + konten.map(([u, m]) => { const st = A_STATUS[m.status] || [m.status, 'off']; return '<tr class="click" data-a="acct" data-uid="' + esc(u) + '"><td><b>' + esc(m.name || '–') + '</b><span class="vw-sub">' + esc(m.email || '') + '</span></td><td class="small">' + esc(Object.keys(m.schools || {}).map(x => (D.schools[x] || {}).name || x).join(', ')) + '</td><td>' + tag(st[1], esc(st[0])) + '</td><td class="r">' + ic('chevron-right') + '</td></tr>'; }).join('') + '</tbody></table></div>', { sub: String(konten.length) });
    if (schulen.length) h += panel('Schulen', '<div class="tablewrap"><table class="ttable vw-table"><tbody>' + schulen.map(([sid, x]) => { const L = licOf(x); return '<tr class="click" data-href="#/schulen/' + encodeURIComponent(sid) + '"><td><b>' + esc(x.name) + '</b><span class="vw-sub">' + esc(schoolAddr(schoolNorm(x)) || '') + '</span></td><td>' + tag(L.cls, esc(L.t)) + '</td><td class="r">' + ic('chevron-right') + '</td></tr>'; }).join('') + '</tbody></table></div>', { sub: String(schulen.length) });
    if (!h) h = panel('', '<div class="vw-empty">Nichts gefunden für „' + esc(q) + '“. Gesucht wird in Namen und E-Mail-Adressen von Konten, in Namen, Orten und PLZ von Schulen und nach 8-stelligen Anmelde-Codes.</div>');
    return { title: 'Suche: ' + esc(q), body: h };
  }
  function startHTML() {
    if (ichSV()) return panel('Schul-Verwaltung', '<p>Anfragen bestätigen und Lehrkräfte verwalten kannst du in der Lernplattform. Hier richtest du unter „Mein Konto“ die Zwei-Faktor-Anmeldung ein.</p><div class="tbtnrow"><a class="tbtn primary" href="../plattform.html#/schule">' + ic('organization') + 'Zur Schul-Verwaltung</a><a class="tbtn" href="#/konto">' + ic('shield-lock') + 'Mein Konto</a></div>');
    return panel('Dein Konto hat keine Verwaltungsrechte', '<p>Hier verwalten Plattformadministratoren Schulen, Konten und den Betrieb. Deine Klassen findest du im Lehrkraft-Bereich.</p><div class="tbtnrow"><a class="tbtn primary" href="../plattform.html#/lehrkraft">' + ic('mortar-board') + 'Zum Lehrkraft-Bereich</a><a class="tbtn" href="#/konto">' + ic('person') + 'Mein Konto</a></div>');
  }

  /* ---------- Übersicht: Aufgaben, Bestand, Systemstatus ---------- */
  function tasks() {
    const T = [], add = (lvl, icon, t, s, go, btn, a, grp) => T.push({ lvl, icon, t, s, go, btn, a, grp: grp || (lvl === 'info' ? 'pflege' : 'jetzt') });
    const ord = { bad: 0, warn: 1, info: 2 };
    if (can('users_view')) {
      // Freischalten direkt aus der Übersicht – ein Klick je Person
      // Anfragen von Lehrkräften bestätigt die Schul-Verwaltung der Schule – hier nur, wenn es dort keine gibt oder sie länger als 7 Tage liegen
      const saSchulen = new Set(); Object.entries(D.members).forEach(([u, m]) => { Object.keys(m.schools || {}).forEach(x => { if (istSVan(u, x)) saSchulen.add(x); }); });
      Object.entries(D.members).filter(([u, m]) => m.status === 'pending' && !((D.access[u] || {}).role === 'teacher' && m.regSchool && saSchulen.has(m.regSchool) && Date.now() - (m.created || 0) < 7 * DAY)).sort((a, b) => (a[1].created || 0) - (b[1].created || 0)).forEach(([u, m]) => {
        const sch = Object.keys(m.schools || {}).map(x => (D.schools[x] || {}).name || x).join(', ');
        add('warn', 'person-add', (m.name || m.email || 'Ein neues Konto') + ' möchte Zugang', roleTitle((D.access[u] || {}).role, ADM.roles) + (sch ? ' · ' + sch : ' · noch keine Schule') + (m.email ? ' · ' + m.email : ''), null, 'Freischalten', can('users_edit') ? { a: 'approveQuick', uid: u } : null);
      });
      const alt = altSV();
      if (alt.length && can('roles_assign')) add('warn', 'organization', n1(alt.length, 'Schul-Verwaltung nutzt', 'Schul-Verwaltungen nutzen') + ' noch die alte Rolle', 'Sie gilt an allen Schulen des Kontos. Umstellen: danach gilt sie je Schule, und du legst fest, wo genau.', null, 'Umstellen', { a: 'svUmstellen', uid: '' }, 'bald');
      const exp = Object.values(D.invites).filter(v => v.expires < Date.now());
      if (exp.length) add('info', 'mail', n1(exp.length, 'Einladung ist', 'Einladungen sind') + ' abgelaufen', 'Zurückziehen oder neu einladen', '#/konten/einladungen', 'Ansehen');
      const old = Object.values(D.members).filter(inactiveLong);
      if (old.length) add('info', 'history', n1(old.length, 'Konto', 'Konten') + ' seit über 12 Monaten nicht angemeldet', 'Prüfen, ob die Zugänge noch gebraucht werden', '#/konten', 'Prüfen');
    }
    if (any(['schools_manage', 'users_view'])) {
      const sch = Object.entries(D.schools).map(([sid, s]) => [sid, s, licOf(s)]);
      sch.filter(x => x[2].k === 'kulanz').forEach(([sid, s, L]) => add('bad', 'alert', 'Lizenz abgelaufen: ' + s.name, 'Läuft noch bis ' + fmtD(L.ab) + ', danach gesperrt. Verlängert? Neues Datum eintragen.', '#/schulen/' + sid, 'Öffnen'));
      sch.filter(x => x[2].k === 'gesperrt').forEach(([sid, s, L]) => add('info', 'lock', 'Gesperrt: ' + s.name, 'Kinder können nicht spielen, Lehrkräfte nur ansehen. ' + L.t, '#/schulen/' + sid, 'Öffnen', null, 'bald'));
      sch.filter(x => x[2].k === 'soon').forEach(([sid, s, L]) => add('warn', 'calendar', 'Lizenz läuft in ' + n1(L.d, 'Tag', 'Tagen') + ' ab: ' + s.name, L.t, '#/schulen/' + sid, 'Öffnen', null, 'bald'));
      sch.filter(x => x[2].k === 'none').forEach(([sid, s]) => add('info', 'file', 'Lizenz fehlt: ' + s.name, 'Trage ein, bis wann die Lizenz gilt', '#/schulen/' + sid, 'Eintragen', null, 'bald'));
      sch.filter(x => !schoolComplete(x[1])).forEach(([sid, s]) => add('info', 'location', 'Adresse unvollständig: ' + s.name, 'Straße, PLZ, Ort, Bundesland und Land ergänzen', '#/schulen/' + sid, 'Ergänzen'));
    }
    if (can('backups_manage')) {
      const L = lastBackup(), c = bkCfg(), latest = bkSorted()[0];
      if (latest && latest[1].status === 'failed' && (!L || latest[1].at > L[1].at)) add('bad', 'database', 'Letzte Sicherung ist fehlgeschlagen', fmtDT(latest[1].at) + (latest[1].error ? ' · ' + latest[1].error : ''), '#/sicherheit', 'Ansehen');
      else if (!L) add('warn', 'database', 'Es gibt noch keine Datensicherung', 'Lege jetzt die erste Sicherung an', '#/sicherheit', 'Sichern');
      else if (Date.now() - L[1].at > c.everyHours * 3600000 * 1.5) add('warn', 'database', 'Sicherung ist überfällig', 'Letzte geprüfte Sicherung ' + ago(L[1].at), '#/sicherheit', 'Sichern');
    }
    if (sysCfg().paused) add('warn', 'pause', 'Alle Spiele sind pausiert', 'Kinder können keine Runden starten', '#/spiele', 'Ändern');
    if (ADM.acc && ADM.acc.role === ADMIN_ROLE && !(ADM.mfa || (ADM.me && ADM.me.mfa))) add('warn', 'shield-lock', 'Dein Konto ist nicht mit Zwei-Faktor geschützt', 'Für Administratoren dringend empfohlen', '#/konto', 'Einrichten');
    if (can('audit_view')) {
      const wk = Date.now() - 7 * DAY, ev = Object.values(D.events).filter(e => (e.at || 0) > wk);
      const sec = ev.filter(e => EVT_SECURITY.includes(e.type)).length, tech = ev.filter(e => EVT_TECH.includes(e.type)).length;
      if (sec >= 5) add('warn', 'shield', n1(sec, 'Sicherheitsereignis', 'Sicherheitsereignisse') + ' in den letzten 7 Tagen', 'Fehlgeschlagene Anmeldungen, Sperren oder verweigerte Zugriffe', '#/sicherheit/ereignisse', 'Ansehen');
      if (tech) add('info', 'cloud-offline', n1(tech, 'technische Fehlermeldung', 'technische Fehlermeldungen') + ' in den letzten 7 Tagen', 'Synchronisation, Speichern oder Sicherung', '#/sicherheit/ereignisse', 'Ansehen', null, 'bald');
    }
    Object.values(D.plat.seasons || {}).filter(s => s && s.status === 'published' && s.end && s.end > Date.now() && s.end < Date.now() + 14 * DAY).forEach(s => add('info', 'calendar', 'Saison „' + s.title + '“ endet am ' + fmtD(s.end), 'Monster-Pass: nächste Saison vorbereiten', '#/spiele', 'Ansehen', null, 'bald'));
    return T.sort((a, b) => ord[a.lvl] - ord[b.lvl]);
  }
  // Begrüßung mit dem Zahlorama-Symbol (wie im Lehrkräftebereich)
  function gruss() {
    const m = (D && D.members[ADM.uid]) || ADM.me || {};
    const name = m.anrede && m.anrede !== 'Vorname' && m.nachname ? m.anrede + ' ' + m.nachname : (m.vorname || m.name || '');
    return '<div class="vw-gruss"><img src="../plattform/icons/icon.svg" alt="" width="96" height="96"><div><h2>Hallo' + (name ? ' ' + esc(name) : '') + '!</h2><p>Willkommen bei Zahlorama</p></div></div>';
  }
  const AMPEL = { ok: 'gut', soon: 'uebt', none: 'uebt', kulanz: 'hilfe', gesperrt: 'hilfe', test: 'nicht' };
  const schulenSortiert = () => Object.entries(D.schools).map(([sid, s]) => ({ sid, s: schoolNorm(s), roh: s, L: licOf(s) })).sort((a, b) => a.L.sort - b.L.sort || String(a.s.name).localeCompare(String(b.s.name), 'de'));
  const lizenzText = L => L.k === 'test' ? 'Testschule' : L.k === 'none' ? 'keine Lizenz eingetragen' : 'Lizenz ' + L.t;
  function viewOverview() {
    if (!D) return { title: 'Start', body: loadingBox() };
    const T = tasks();
    const btn = x => x.a ? '<button class="tbtn primary" data-a="' + x.a.a + '" data-uid="' + esc(x.a.uid) + '">' + ic(x.a.a === 'svUmstellen' ? 'arrow-switch' : 'check') + esc(x.btn) + '</button>' : x.go ? '<a class="tbtn" href="' + x.go + '">' + esc(x.btn || 'Öffnen') + '</a>' : '';
    const li = x => '<li class="vw-task ' + (x.lvl === 'info' ? '' : x.lvl) + '"><span class="vw-ti">' + ic(x.icon) + '</span><span class="vw-tt"><b>' + esc(x.t) + '</b><span>' + esc(x.s || '') + '</span></span>' + btn(x) + '</li>';
    // Drei Gruppen: Jetzt (dringend) und Bald stehen offen, Pflege ist eingeklappt
    const G = { jetzt: T.filter(x => x.grp === 'jetzt'), bald: T.filter(x => x.grp === 'bald'), pflege: T.filter(x => x.grp === 'pflege') };
    const gruppe = (k, name, sub) => G[k].length ? '<h4 class="vw-tg">' + name + ' <span>' + G[k].length + '</span><small>' + sub + '</small></h4><ul class="vw-tasks">' + G[k].map(li).join('') + '</ul>' : '';
    const taskList = T.length ? (G.jetzt.length ? '' : '<ul class="vw-tasks"><li class="vw-task ok"><span class="vw-ti">' + ic('check') + '</span><span class="vw-tt"><b>Nichts Dringendes</b><span>Keine Aufgabe, die jetzt erledigt werden muss.</span></span></li></ul>')
        + gruppe('jetzt', 'Jetzt', 'dringend') + gruppe('bald', 'Bald', 'vorausplanen')
        + (G.pflege.length ? '<details class="vw-tpf"><summary class="vw-tg">Pflege <span>' + G.pflege.length + '</span><small>wenn Zeit ist</small></summary><ul class="vw-tasks">' + G.pflege.map(li).join('') + '</ul></details>' : '')
      : '<ul class="vw-tasks"><li class="vw-task ok"><span class="vw-ti">' + ic('check') + '</span><span class="vw-tt"><b>Alles erledigt</b><span>Keine offenen Aufgaben.</span></span></li></ul>';
    const st = [], games = gameRows(), on = games.filter(g => g.aktiv).length, sys = sysCfg();
    st.push([sys.paused ? 'warn' : 'ok', 'Spielbetrieb', sys.paused ? 'pausiert' : on + ' von ' + games.length + ' Spielen aktiv']);
    if (can('backups_manage')) { const L = lastBackup(); st.push([L ? (Date.now() - L[1].at > bkCfg().everyHours * 3600000 * 1.5 ? 'warn' : 'ok') : 'bad', 'Letzte Sicherung', L ? ago(L[1].at) : 'keine']); }
    st.push([ADM.settings && ADM.settings.requireMfa ? 'ok' : 'warn', 'Zwei-Faktor-Pflicht für Admins', ADM.settings && ADM.settings.requireMfa ? 'an' : 'aus']);
    if (can('audit_view')) { const d30 = Date.now() - 30 * DAY, n = Object.values(D.events).filter(e => (e.at || 0) > d30 && EVT_TECH.includes(e.type)).length; st.push([n ? 'warn' : 'ok', 'Technische Fehler (30 Tage)', String(n)]); }
    if (sys.notice) st.push(['off', 'Hinweis an alle Kinder', '„' + sys.notice + '“']);
    const status = '<ul class="vw-stat">' + st.map(([c, l, v]) => '<li><span class="vw-dot ' + c + '"></span>' + esc(l) + '<span class="vw-right vw-muted">' + esc(v) + '</span></li>').join('') + '</ul>';
    const kacheln = any(['schools_manage', 'users_view', 'classes_manage']) ? '<section><div class="vw-abschnitt"><h3>Schulen</h3><a class="tbtn" href="#/schulen">Alle ansehen</a></div><div class="vw-kacheln">'
      + schulenSortiert().map(x => '<a class="vw-kachel st-' + AMPEL[x.L.k] + '" href="#/schulen/' + encodeURIComponent(x.sid) + '"><b>' + esc(x.s.name) + '</b><span>' + esc(lizenzText(x.L)) + '</span><small>' + n1(teachersOf(x.sid).length, 'Lehrkraft', 'Lehrkräfte') + '</small></a>').join('')
      + (can('schools_manage') ? '<button type="button" class="vw-kachel neu" data-a="schoolNewDlg">' + ic('plus') + '<b>Schule anlegen</b></button>' : '') + '</div></section>' : '';
    const betrieb = '<details class="tcard vw-betrieb"><summary>Betrieb' + (st.some(x => x[0] === 'bad' || x[0] === 'warn') ? ' <span class="vw-dot warn"></span>' : ' <span class="vw-dot"></span>') + '</summary>' + status + '<p class="small vw-muted" style="margin-top:10px">Stand: ' + fmtDT(D.at) + '</p></details>';
    return { title: 'Start', body: gruss() + '<div class="vw-2"><div class="vw-spalte">' + kacheln + '</div><div class="vw-spalte">' + panel('Zu erledigen', taskList, { sub: T.length ? (T.filter(x => x.grp === 'jetzt').length + ' dringend · ' + T.length + ' gesamt') : '' }) + betrieb + '</div></div>' };
  }
  // Testschulen: selbst eintragen und Testklasse öffnen (Reiter „Testen“)
  function testSchulenHTML() {
    // Testen (C2): eigene Testschulen, Testklasse, Schul-Verwaltung, Testkinder, Kinderansicht
    const tests = Object.entries(D.schools).filter(([sid, x]) => x.test);
    const ich = D.members[ADM.uid] || {};
    const testBox = ADM.acc && ADM.acc.role === ADMIN_ROLE ? panel(ic('beaker') + ' Testen', tests.length ? tests.map(([sid, x]) => {
      const drin = !!(ich.schools && ich.schools[sid]), sv = istSVan(ADM.uid, sid);
      return '<div class="vw-test"><b>' + esc(x.name || sid) + '</b>' + (drin ? '<span class="vw-sub">' + (sv ? 'Du bist hier Schul-Verwaltung und kannst Klassen anlegen.' : 'Du bist hier Lehrkraft.') + '</span>' : '<span class="vw-sub">Du bist hier noch nicht eingetragen.</span>')
        + '<div class="vw-test-b">' + (drin ? '<a class="tbtn" href="../plattform.html#/lehrkraft/start">' + ic('people') + 'Testklasse öffnen</a>' + (sv ? '<a class="tbtn" href="../plattform.html#/schule/uebersicht/' + encodeURIComponent(sid) + '">' + ic('organization') + 'Schul-Verwaltung</a>' : '<button class="tbtn" data-a="meEintragen" data-sid="' + esc(sid) + '">' + ic('organization') + 'Als Schul-Verwaltung eintragen</button>') : '<button class="tbtn primary" data-a="meEintragen" data-sid="' + esc(sid) + '">' + ic('person-add') + 'Mich hier eintragen</button>') + '</div></div>';
    }).join('') + '<div class="vw-test-b"><a class="tbtn" href="../plattform.html#/" target="_blank" rel="noopener">' + ic('play') + 'Als Kind spielen</a></div>'
      : '<p>Lege unter „Schulen“ eine Testschule an (Häkchen „Testschule“). Dann kannst du dich hier eintragen und eine Testklasse anlegen.</p><a class="tbtn" href="#/schulen">' + ic('organization') + 'Zu den Schulen</a>') : '';
    return testBox;
  }
  /* ---------- Schulen: Adresse und Lizenz. Klassen und Kinder verwaltet die Schule selbst. ---------- */
  /* ---------- Aktivität je Schule (V14): Klassen, Kinder, im letzten Monat aktive Kinder – ohne Namen ----------
     Sparsam: wird nur auf Knopfdruck gezählt und als schools/<sid>/stats {at, klassen, kinder, aktiv} gespeichert.
     Quellen: schoolClasses/<sid> (ohne aufgelöste), schoolKids/<sid> (ohne „ohne Klasse“ und Abschluss), sync/<Code> (letzte Runde je Spiel). */
  const nutzungKurz = s => { const st = s && s.stats; return st ? '<span class="vw-nutz" title="Stand ' + fmtD(st.at) + '"><span><b>' + st.aktiv + '</b> aktiv</span><span class="vw-sub">' + n1(st.klassen, 'Klasse', 'Klassen') + ' · ' + n1(st.kinder, 'Kind', 'Kinder') + '</span></span>' : '<span class="vw-muted small">–</span>'; };
  async function schulZahlen(sid) {
    const [kl, ki] = await Promise.all([dbTry('GET', 'schoolClasses/' + sid), dbTry('GET', 'schoolKids/' + sid)]);
    const klassen = Object.values(kl || {}).filter(c => c && !c.aufgeloest).length;
    const codes = Object.entries(ki || {}).filter(([c, k]) => k && !k.ohne && !k.abschluss).map(([c]) => c), seit = Date.now() - 30 * DAY;
    let aktiv = 0, i = 0;
    const arbeiter = async () => { while (i < codes.length) { const c = codes[i++]; try { const sy = await dbTry('GET', 'sync/' + c); const g = (sy && sy.games) || {}; if (Object.values(g).some(x => x && (+x.lastRound || 0) >= seit)) aktiv++; } catch (e) { /* zählt nicht */ } } };
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    const stats = { at: Date.now(), klassen, kinder: codes.length, aktiv };
    await db('PUT', 'schools/' + sid + '/stats', stats); D.schools[sid] = Object.assign({}, D.schools[sid], { stats });
    return stats;
  }
  function viewSchools(R) {
    if (!D) return { title: 'Schulen', body: loadingBox() };
    if (R.a) return viewSchool(R.a);
    const q = UI.q.toLowerCase().trim(), rows = schulenSortiert().filter(x => !q || schoolMatch(x.s, q));
    const table = rows.length ? '<ul class="vw-liste">' + rows.map(({ sid, s, L }) => { const st = s.stats;
      return '<li class="st-' + AMPEL[L.k] + '"><a href="#/schulen/' + encodeURIComponent(sid) + '"><span class="vw-z"><b>' + esc(s.name) + '</b><small>' + esc(schoolAddr(s) || 'Adresse fehlt') + '</small></span><span class="vw-z2">' + esc(n1(teachersOf(sid).length, 'Lehrkraft', 'Lehrkräfte')) + (st ? '<small>' + esc(st.aktiv + ' von ' + st.kinder + ' Kindern aktiv') + '</small>' : '') + '</span>' + tag(L.cls, esc(L.t)) + ic('chevron-right') + '</a></li>'; }).join('') + '</ul>'
      : '<div class="vw-empty">' + (q ? 'Keine Schule gefunden.' : 'Noch keine Schule angelegt.') + '</div>';
    const h = panel('Schulen', '<div class="vw-tools"><input class="tinput" id="schQ" type="search" placeholder="Name, Ort oder PLZ" value="' + esc(UI.q) + '"></div>' + table, { sub: String(Object.keys(D.schools).length), action: (can('kids_manage') ? '<a class="tbtn vw-wechsel" href="#/codes">' + ic('arrow-switch') + 'Kind wechselt die Schule</a>' : '') + (can('schools_manage') ? '<span class="vw-acts"><button class="tbtn" data-a="statsAll" title="Klassen, Kinder und im letzten Monat aktive Kinder aller Schulen ermitteln">' + ic('graph') + (UI.statsLauf ? 'Ermittle … ' + esc(UI.statsLauf) : 'Aktivität ermitteln') + '</button> <button class="tbtn primary" data-a="schoolNewDlg">' + ic('plus') + 'Schule anlegen</button></span>' : '') });
    return { title: 'Schulen', body: h, after: () => { const i = $('#schQ'); if (i) i.addEventListener('input', () => { UI.q = i.value; const pos = i.selectionStart; render(); const j = $('#schQ'); if (j) { j.focus(); j.setSelectionRange(pos, pos); } }); } };
  }
  function regionField(land, val, dis) {
    const list = REGIONEN[land];
    if (list) return '<label>' + (land === 'Österreich' ? 'Bundesland' : 'Bundesland') + '<select class="tinput" id="sfRegion"' + dis + '><option value="">bitte wählen</option>' + list.map(l => '<option' + (val === l ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label>';
    return '<label>' + (land === 'Schweiz' ? 'Kanton' : 'Region (optional)') + '<input class="tinput" id="sfRegion" maxlength="40" value="' + esc(val || '') + '"' + dis + '></label>';
  }
  function schoolForm(s) {
    s = schoolNorm(s || {}); const L = s.lic || {}, ed = can('schools_manage'), dis = ed ? '' : ' disabled', land = s.land || 'Deutschland';
    return '<div class="vw-form">'
      + '<label class="vw-span">Name der Schule<input class="tinput" id="sfName" maxlength="80" value="' + esc(s.name || '') + '" placeholder="z. B. Mittelschule Am Park"' + dis + '></label>'
      + '<label class="vw-span">Straße und Hausnummer<input class="tinput" id="sfStr" maxlength="80" value="' + esc(s.strasse || '') + '" autocomplete="off"' + dis + '></label>'
      + '<label>PLZ<input class="tinput" id="sfPlz" inputmode="numeric" maxlength="10" value="' + esc(s.plz || '') + '" autocomplete="off"' + dis + '></label>'
      + '<label>Ort<input class="tinput" id="sfOrt" maxlength="60" value="' + esc(s.ort || '') + '" autocomplete="off"' + dis + '></label>'
      + '<label>Land<select class="tinput" id="sfLand"' + dis + '>' + LAND_LIST.map(l => '<option' + (land === l ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select></label>'
      + '<span id="sfRegionWrap">' + regionField(land, s.bundesland, dis) + '</span>'
      + '<label>Lizenz gültig bis<input class="tinput" id="sfUntil" inputmode="numeric" maxlength="10" placeholder="TT.MM.JJJJ" value="' + (L.until ? fmtD(L.until) : '') + '" autocomplete="off"' + dis + '></label>'
      + '<label>Notiz zur Lizenz<input class="tinput" id="sfNote" maxlength="200" value="' + esc(L.note || '') + '" placeholder="z. B. Rechnungsnummer"' + dis + '></label>'
      + '<label class="vw-span">Verlängerung<select class="tinput" id="sfStand"' + dis + '>' + LIC_STAND.map(([k, t]) => '<option value="' + k + '"' + ((L.stand || '') === k ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label></div>'
      + '<label class="vw-check"><input type="checkbox" id="sfTest"' + (s.test ? ' checked' : '') + dis + '>Testschule (braucht keine Lizenz, z. B. für deine Testklasse)</label>';
  }
  function wireSchoolForm(root) {
    const land = $('#sfLand', root), wrap = $('#sfRegionWrap', root), d = $('#sfUntil', root), plz = $('#sfPlz', root);
    if (land) land.addEventListener('change', () => { wrap.innerHTML = regionField(land.value, '', ''); });
    if (d) d.addEventListener('input', () => { const v = d.value.replace(/\D/g, '').slice(0, 8), f = v.length > 4 ? v.slice(0, 2) + '.' + v.slice(2, 4) + '.' + v.slice(4) : v.length > 2 ? v.slice(0, 2) + '.' + v.slice(2) : v; if (d.value !== f) d.value = f; });
    if (plz) plz.addEventListener('input', () => { if ((land.value === 'Deutschland' || land.value === 'Österreich' || land.value === 'Schweiz') && /\D/.test(plz.value)) plz.value = plz.value.replace(/\D/g, ''); });
  }
  function readSchoolForm(old, root) {
    const g = id => ($('#' + id, root).value || '').trim();
    const land = g('sfLand'), plz = g('sfPlz'), untilS = g('sfUntil'), test = $('#sfTest', root).checked;
    const doc = Object.assign({}, old || {}, { name: g('sfName').slice(0, 80), strasse: g('sfStr').slice(0, 80), plz: plz.slice(0, 10), ort: g('sfOrt').slice(0, 60), land, bundesland: g('sfRegion').slice(0, 40), test });
    const err = !doc.name ? 'Bitte den Namen der Schule eingeben.' : !doc.strasse ? 'Bitte Straße und Hausnummer eingeben.' : !/\d/.test(doc.strasse) ? 'Bitte auch die Hausnummer eingeben.'
      : !plz ? 'Bitte die PLZ eingeben.' : (land === 'Deutschland' && !/^\d{5}$/.test(plz)) ? 'Eine deutsche PLZ hat 5 Ziffern.' : ((land === 'Österreich' || land === 'Schweiz') && !/^\d{4}$/.test(plz)) ? 'Die PLZ hat in ' + land + ' 4 Ziffern.'
      : !doc.ort ? 'Bitte den Ort eingeben.' : (REGIONEN[land] && !doc.bundesland) ? 'Bitte das Bundesland wählen.' : '';
    if (err) return { err };
    const until = untilS ? parseDE(untilS) : null;
    if (untilS && !until) return { err: 'Bitte das Datum als TT.MM.JJJJ eingeben, z. B. 31.07.2027.' };
    if (!test && !until) return { err: 'Bitte eintragen, bis wann die Lizenz gilt – oder „Testschule“ ankreuzen.' };
    if (!doc.test) delete doc.test; if (!doc.bundesland) delete doc.bundesland;
    const lic = {}; if (until) lic.until = until; if (g('sfNote')) lic.note = g('sfNote').slice(0, 200);
    const stand = $('#sfStand', root) ? $('#sfStand', root).value : ''; if (until && (stand === 'offen' || stand === 'ende')) lic.stand = stand;
    if (Object.keys(lic).length) doc.lic = lic; else delete doc.lic;
    return { doc };
  }
  function viewSchool(sid) {
    const s0 = D.schools[sid];
    if (!s0) return { title: 'Schule', body: panel('Schule nicht gefunden', '<a class="tbtn" href="#/schulen">Zur Liste</a>') };
    const s = schoolNorm(s0), L = licOf(s0), T = teachersOf(sid), ed = can('schools_manage');
    let h = '<div><a class="tbtn ghost" href="#/schulen">' + ic('chevron-right', 'flip') + 'Alle Schulen</a></div>';
    const bearb = ed && UI.schoolEdit === sid;
    const zeile = (k, v) => v ? '<div class="vw-fact"><span>' + k + '</span><b>' + v + '</b></div>' : '';
    const ansicht = '<div class="vw-facts">' + zeile('Name', esc(s.name || '–')) + zeile('Adresse', esc(s.strasse || '') + (s.strasse ? '<br>' : '') + esc([s.plz, s.ort].filter(Boolean).join(' ')))
      + zeile('Land', esc([s.land || 'Deutschland', s.bundesland].filter(Boolean).join(' · '))) + zeile('Lizenz gültig bis', s0.test ? 'Testschule (ohne Lizenz)' : (s0.lic && s0.lic.until ? fmtD(s0.lic.until) : '–'))
      + zeile('Notiz zur Lizenz', s0.lic && s0.lic.note ? esc(s0.lic.note) : '') + (s0.lic && s0.lic.until && !s0.test ? zeile('Verlängerung', esc((LIC_STAND.find(x => x[0] === (s0.lic.stand || '')) || ['', ''])[1])) + zeile('Gesperrt ab', fmtD(sperrAbOf(s0))) : '') + '</div>';
    h += panel('Adresse und Lizenz', bearb
      ? '<div id="sfRoot">' + schoolForm(s0) + '</div>' + note('Nach Ablauf läuft alles noch einen Monat normal weiter, danach wird gesperrt: Kinder können nicht mehr spielen, Lehrkräfte nur noch ansehen. Bei „Wird nicht verlängert“ wird am Ablauftag gesperrt. Verlängert eine Schule, trag einfach das neue Datum ein – dann ist sofort alles wieder offen. Lehrkräfte dieser Schule können diese Angaben sehen; schreib keine vertraulichen Notizen hinein.')
        + '<div class="tbtnrow"><button class="tbtn primary" data-a="schoolSave" data-sid="' + esc(sid) + '">' + ic('check') + 'Speichern</button><button class="tbtn ghost" data-a="schoolCancel">Abbrechen</button>' + (!T.length ? '<button class="tbtn danger ghost vw-right" data-a="schoolDel" data-sid="' + esc(sid) + '">' + ic('trash') + 'Schule entfernen</button>' : '') + '</div>'
      : ansicht, { action: tag(L.cls, esc(L.t)) + (ed && !bearb ? ' <button class="tbtn" data-a="schoolEdit" data-sid="' + esc(sid) + '">' + ic('pencil') + 'Bearbeiten</button>' : '') });
    const st = s0.stats;
    h += panel('Aktivität', st ? '<div class="vw-kpis3"><div><b>' + st.klassen + '</b><span>' + (st.klassen === 1 ? 'Klasse' : 'Klassen') + '</span></div><div><b>' + st.kinder + '</b><span>Kinder</span></div><div><b>' + st.aktiv + '</b><span>im letzten Monat aktiv</span></div></div><p class="small vw-muted">Ermittelt am ' + fmtD(st.at) + '. Ohne Namen; aktiv = mindestens eine Runde in einem Spiel in den letzten 30 Tagen.</p>' : '<p class="vw-muted">Noch nicht ermittelt.</p>',
      { action: ed ? '<button class="tbtn" data-a="statsOne" data-sid="' + esc(sid) + '">' + ic('graph') + (st ? 'Aktivität neu ermitteln' : 'Aktivität ermitteln') + '</button>' : '' });
    h += panel('Lehrkräfte', (T.length ? '<ul class="vw-liste">' + T.map(([u, m]) => { const st = A_STATUS[m.status] || [m.status, 'off'], rolle = (D.access[u] || {}).role === ADMIN_ROLE ? ADMIN_TITLE + (istSVan(u, sid) ? ' · Schul-Verwaltung' : '') : istSVan(u, sid) ? 'Schul-Verwaltung' : 'Lehrkraft';
      return personZeile(u, m, rolle, tag(st[1], st[0]), m.status, can('users_view')); }).join('') + '</ul>' : (s0.test ? '<div class="vw-empty">Noch niemand an dieser Testschule. Trag dich selbst ein, dann kannst du auf der Lernplattform eine Testklasse anlegen.</div>' : '<div class="vw-empty">Noch keine Lehrkraft. Lade die Schul-Verwaltung unter „Konten“ ein und wähle dabei diese Schule.</div>'))
      + '<p class="small vw-muted" style="margin-top:8px">Klassen und Kinder verwaltet die Schule selbst. Hier stehen sie bewusst nicht.</p>', { sub: String(T.length), action: (s0.test && !istSVan(ADM.uid, sid) ? '<button class="tbtn primary" data-a="meEintragen" data-sid="' + esc(sid) + '">' + ic('person-add') + 'Mich hier eintragen</button> ' : '') + (can('users_create') ? '<button class="tbtn" data-a="inviteDlg" data-sid="' + esc(sid) + '">' + ic('mail') + 'Einladen</button>' : '') });
    return { title: esc(s.name), body: h, after: () => { if (bearb) wireSchoolForm($('#sfRoot')); } };
  }
  const initialen = t => String(t || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
  function personZeile(uid, m, unter, marke, status, auf) {
    const innen = '<span class="vw-av" aria-hidden="true">' + esc(initialen(m.name || m.email)) + '</span><span class="vw-z"><b>' + esc(m.name || '–') + (uid === ADM.uid ? ' <em>(du)</em>' : '') + '</b><small>' + esc(m.email || '') + '</small></span><span class="vw-z2">' + esc(unter) + '</span>' + marke;
    return '<li class="st-' + (status === 'pending' ? 'uebt' : status === 'active' ? 'gut' : 'nicht') + '">' + (auf ? '<button type="button" data-a="acct" data-uid="' + esc(uid) + '">' + innen + ic('chevron-right') + '</button>' : '<div>' + innen + '</div>') + '</li>';
  }
  function viewAccounts(R) {
    if (!D) return { title: 'Konten', body: loadingBox() };
    const tab = R.a === 'einladungen' ? 'einladungen' : 'konten', inv = Object.entries(D.invites).sort((x, y) => (y[1].at || 0) - (x[1].at || 0));
    const list = Object.entries(D.members).map(([uid, m]) => Object.assign({ uid, acc: D.access[uid] || null }, m));
    const head = '<div class="vw-tools">' + seg([['konten', 'Konten', ''], ['einladungen', 'Einladungen', inv.length || '']], tab, 'accTab') + (tab === 'konten' ? '<input class="tinput" id="accQ" type="search" placeholder="Name, E-Mail oder Schule" value="' + esc(UI.q) + '">' : '') + (can('users_create') ? '<button class="tbtn primary vw-right" data-a="inviteDlg">' + ic('mail') + 'Einladen</button>' : '') + '</div>';
    if (tab === 'einladungen') {
      const now = Date.now();
      const t = inv.length ? '<ul class="vw-liste">' + inv.map(([k, v]) => '<li class="st-' + (v.expires < now ? 'hilfe' : 'uebt') + '"><div><span class="vw-av" aria-hidden="true">' + esc(initialen(v.name || v.email)) + '</span><span class="vw-z"><b>' + esc(v.name || '–') + '</b><small>' + esc(v.email) + '</small></span><span class="vw-z2">' + esc(roleTitle(v.role, ADM.roles)) + '</span>' + (v.expires < now ? tag('bad', 'abgelaufen') : tag('warn', 'bis ' + fmtD(v.expires))) + (can('users_create') ? '<button class="tbtn" data-a="uninvite" data-key="' + esc(k) + '">Zurückziehen</button>' : '') + '</div></li>').join('') + '</ul>' : '<div class="vw-empty">Keine offenen Einladungen.</div>';
      return { title: 'Konten', body: panel('', head + t + note('So geht es weiter: Die eingeladene Person öffnet den Link aus der Einladung, erstellt ihr Konto mit genau dieser E-Mail-Adresse und bestätigt ihre E-Mail. Danach schaltet die Schul-Verwaltung (oder du) den Zugang frei.')), after: accAfter };
    }
    const q = UI.q.toLowerCase(), schoolNames = m => Object.keys(m.schools || {}).map(s => (D.schools[s] || {}).name || s);
    const rows = list.filter(m => !q || (m.name + ' ' + m.email + ' ' + schoolNames(m).join(' ')).toLowerCase().includes(q))
      .sort((x, y) => (x.status === 'pending' ? -1 : 0) - (y.status === 'pending' ? -1 : 0) || String(x.name || x.email).localeCompare(String(y.name || y.email), 'de'));
    const t = rows.length ? '<ul class="vw-liste">' + rows.map(m => {
      const st = A_STATUS[m.status] || [m.status, 'off'], ex = m.acc && m.acc.grants ? Object.keys(m.acc.grants).length : 0;
      const zweiFaktorFehlt = m.acc && (m.acc.role === ADMIN_ROLE || Object.keys(effPerms(m.acc, ADM.roles)).some(p => p !== 'classes_own')) && !m.mfa;
      const unter = [roleTitle(m.acc && m.acc.role, ADM.roles) + (ex ? ' +' + ex : '') + (m.owner ? ' · Inhaber' : ''), schoolNames(m).join(', ') || 'keine Schule'].join(' · ');
      return personZeile(m.uid, m, unter, tag(st[1], st[0]) + (inactiveLong(m) ? tag('off', 'lange inaktiv') : '') + (zweiFaktorFehlt ? tag('warn', '2FA fehlt') : ''), m.status, true);
    }).join('') + '</ul>' : '<div class="vw-empty">Kein Konto gefunden.</div>';
    return { title: 'Konten', body: panel('', head + t), after: accAfter };
  }
  function accAfter() { const i = $('#accQ'); if (i) i.addEventListener('input', () => { UI.q = i.value; const p = i.selectionStart; render(); const j = $('#accQ'); if (j) { j.focus(); j.setSelectionRange(p, p); } }); }
  function roleOptions(sel, plattform) { const r = Object.keys(ADM.roles || {}).filter(k => !plattform || k !== SCHOOL_ADMIN || sel === SCHOOL_ADMIN).map(k => [k, plattform && k === 'teacher' ? 'Lehrkraft (keine Plattform-Rolle)' : plattform && k === SCHOOL_ADMIN ? 'Schul-Verwaltung (alt – an allen Schulen)' : roleTitle(k, ADM.roles)]); if (can('roles_assign')) r.unshift([ADMIN_ROLE, ADMIN_TITLE]); return r.map(([k, t]) => '<option value="' + esc(k) + '"' + (k === sel ? ' selected' : '') + '>' + esc(t) + '</option>').join(''); }
  /* ---------- Schulauswahl mit Vorschlägen (statt langer Liste) ---------- */
  function schoolPicker(id, selected, multi, dis) {
    const sel = (selected || []).filter(x => D.schools[x]);
    return '<div class="vw-pick" id="' + id + '" data-multi="' + (multi ? 1 : 0) + '" data-val="' + esc(JSON.stringify(sel)) + '"><div class="vw-chips">' + sel.map(x => pickChip(x, dis)).join('') + '</div>'
      + (dis ? '' : '<div class="vw-pick-in"' + (!multi && sel.length ? ' style="display:none"' : '') + '><input class="tinput" placeholder="Schule suchen: Name, Ort oder PLZ" autocomplete="off"><div class="vw-sugg" role="listbox" hidden></div></div>') + '</div>';
  }
  function pickChip(sid, dis) { const s = schoolNorm(D.schools[sid] || {}); return '<span class="vw-chip" data-sid="' + esc(sid) + '">' + ic('organization') + '<span>' + esc(s.name || sid) + ((D.schools[sid] || {}).test ? ' <small>· Testschule</small>' : '') + (s.ort ? ' <small>' + esc((s.plz ? s.plz + ' ' : '') + s.ort) + '</small>' : '') + '</span>' + (dis ? '' : '<button type="button" data-unpick="' + esc(sid) + '" aria-label="Entfernen">' + ic('x') + '</button>') + '</span>'; }
  const pickVal = el => { try { return JSON.parse(el.dataset.val || '[]'); } catch (e) { return []; } };
  function wirePicker(el) {
    if (!el) return; const inp = $('input', el), box = $('.vw-sugg', el), multi = el.dataset.multi === '1'; let hits = [], hi = 0;
    const set = v => { el.dataset.val = JSON.stringify(v); $('.vw-chips', el).innerHTML = v.map(x => pickChip(x)).join(''); if (inp) inp.parentNode.style.display = !multi && v.length > 0 ? 'none' : ''; };
    const show = () => {
      const q = inp.value.trim().toLowerCase(), have = pickVal(el);
      hits = q ? Object.entries(D.schools).filter(([sid, s]) => !have.includes(sid) && schoolMatch(schoolNorm(s), q)).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name), 'de')).slice(0, 8) : [];
      hi = 0; box.hidden = !q;
      box.innerHTML = hits.length ? hits.map(([sid, s], i) => { s = schoolNorm(s); return '<button type="button" class="' + (i === 0 ? 'on' : '') + '" data-pick="' + esc(sid) + '"><b>' + esc(s.name) + (D.schools[sid] && D.schools[sid].test ? ' · Testschule' : '') + '</b><small>' + esc(schoolAddr(s) || '') + '</small></button>'; }).join('') : '<div class="vw-sugg-none">Keine Schule gefunden.</div>';
    };
    const pick = sid => { const v = multi ? pickVal(el).concat([sid]) : [sid]; set(v); inp.value = ''; box.hidden = true; if (multi) inp.focus(); };
    if (inp) {
      inp.addEventListener('input', show);
      inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hits.length) return; hi = (hi + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; $$('[data-pick]', box).forEach((b, i) => b.classList.toggle('on', i === hi)); }
        else if (e.key === 'Enter') { e.preventDefault(); if (hits[hi]) pick(hits[hi][0]); }
        else if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); box.hidden = true; }
      });
      inp.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 150));
    }
    el.addEventListener('mousedown', e => { const b = e.target.closest('[data-pick]'); if (b) { e.preventDefault(); pick(b.dataset.pick); } });
    el.addEventListener('click', e => { const u = e.target.closest('[data-unpick]'); if (u) { set(pickVal(el).filter(x => x !== u.dataset.unpick)); if (inp) inp.focus(); } });
  }

  function accountDlg(uid) {
    const m = D.members[uid]; if (!m) return;
    const acc = D.access[uid] || { role: '', grants: {} }, g = acc.grants || {}, me = uid === ADM.uid, isAdm = acc.role === ADMIN_ROLE;
    const canR = can('roles_assign') && !me && !m.owner, canU = can('users_edit') && !me && !m.owner && (!isAdm || can('roles_assign'));
    const canS = canU || (me && can('schools_manage'));   // sich selbst einer Schule zuordnen (z. B. für eigene Klassen)
    const st = A_STATUS[m.status] || [m.status, 'off'];
    // Einzelrechte nur zeigen, wo sie sinnvoll sind: nicht bei Lehrkraft/Schul-Verwaltung (außer es gibt dort schon welche)
    const einzelZeigen = role => !(role === 'teacher' || role === SCHOOL_ADMIN) || Object.keys(g).length > 0;
    const groups = {}; PERMS.forEach(p => { (groups[p[2]] = groups[p[2]] || []).push(p); });
    const permRows = Object.entries(groups).map(([gn, ps]) => '<tr><th colspan="2" style="text-align:left">' + esc(gn) + '</th></tr>' + ps.map(([p, t]) => '<tr><td>' + esc(t) + '</td><td><select class="tinput" data-perm="' + p + '"' + (canR ? '' : ' disabled') + ' style="margin:0;min-height:32px"><option value="">laut Rolle</option><option value="1"' + (g[p] === true ? ' selected' : '') + '>zusätzlich</option><option value="0"' + (g[p] === false ? ' selected' : '') + '>entziehen</option></select></td></tr>').join('')).join('');
    const b = (a, t, cls, icon) => '<button class="tbtn ' + (cls || '') + '" data-m="' + a + '">' + (icon ? ic(icon) : '') + t + '</button>';
    let acts = '';
    if (canU) acts += m.status === 'pending' ? b('approve', 'Freischalten', 'primary', 'check') : m.status === 'active' ? b('disable', 'Deaktivieren', 'danger', 'lock') : b('enable', 'Aktivieren', '', 'unlock');
    if (canU && m.status === 'active') acts += b('revoke', 'Sitzungen beenden', '', 'sign-out');
    if (can('users_edit') && !me) acts += b('pwmail', 'Passwort-Link senden', '', 'mail');
    if (canR && D.access[uid]) acts += b('strip', 'Alle Rechte entziehen', 'danger ghost', 'x-circle');
    const adminish = isAdm || Object.keys(effPerms(acc, ADM.roles)).some(p => p !== 'classes_own');
    const info = [tag(st[1], st[0]), adminish ? (m.mfa ? tag('ok', ic('shield-check') + '2FA') : tag('off', 'ohne 2FA')) : '', inactiveLong(m) ? tag('off', 'seit über 12 Monaten nicht angemeldet') : '', m.owner ? tag('', 'Inhaber') : ''].join(' ');
    const md = modal('<h2>' + esc(m.name || m.email) + '</h2><p class="small" style="margin:0 0 8px">' + esc(m.email) + (m.created ? ' · Konto seit ' + fmtD(m.created) : '') + '</p><p>' + info + '</p>'
      + (me ? note('Das ist dein eigenes Konto. Deine Rolle kann nur jemand anderes ändern.' + (canS ? ' Deine Schulen kannst du selbst wählen – dort kannst du Klassen anlegen.' : '')) : m.owner ? note('Inhaber-Konten lassen sich nur in der Firebase-Konsole ändern.') : '')
      + '<h3 class="vw-h">' + ic('person') + 'Plattform-Rolle</h3><select id="rRole" class="tinput" aria-label="Plattform-Rolle"' + (canR ? '' : ' disabled') + '>' + roleOptions(acc.role, true) + '</select>'
      + (acc.role === SCHOOL_ADMIN ? note('Alte Rolle „Schul-Verwaltung“: Sie gilt an allen Schulen dieses Kontos. Wähle oben „Lehrkraft (keine Plattform-Rolle)“ und lege unten je Schule fest, wo die Person Schul-Verwaltung ist.', 'warn') : '<p class="small vw-muted" style="margin:6px 0 0">Ob jemand Schul-Verwaltung ist, legst du unten je Schule fest.</p>')
      + '<h3 class="vw-h">' + ic('organization') + 'Schulen und Rollen</h3>'
      + (Object.keys(m.schools || {}).length ? '<div class="tablewrap"><table class="ttable vw-table vw-sr"><thead><tr><th>Schule</th><th>Rolle an der Schule</th><th>Status</th></tr></thead><tbody>' + Object.keys(m.schools || {}).filter(x => D.schools[x]).map(sid => { const e = (D.st[sid] || {})[uid], r = schulRolle(uid, sid), dis = !(canU || (me && can('users_edit')));
          return '<tr><td><b>' + esc(schoolNorm(D.schools[sid]).name || sid) + '</b>' + (D.schools[sid].test ? ' <small class="vw-muted">· Testschule</small>' : '') + (m.regSchool === sid ? ' <small class="vw-muted">· Stammschule</small>' : '') + '</td><td><select class="tinput" data-srole="' + esc(sid) + '"' + (dis ? ' disabled' : '') + ' style="margin:0;min-height:40px"><option value="teacher"' + (r === SCHOOL_ADMIN ? '' : ' selected') + '>Lehrkraft</option><option value="schoolAdmin"' + (r === SCHOOL_ADMIN ? ' selected' : '') + '>Schul-Verwaltung</option></select></td><td>' + (!e ? tag('off', 'kein Eintrag') : e.status === 'active' ? tag('ok', 'aktiv') : e.status === 'pending' ? tag('warn', 'wartet') : tag('off', 'Zugang beendet')) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '')
      + '<p class="small vw-muted" style="margin:8px 0 4px">Schulen hinzufügen oder entfernen:</p>' + schoolPicker('rSchools', Object.keys(m.schools || {}), true, !canS)
      + '<div id="rEinzel"' + (einzelZeigen(acc.role) ? '' : ' hidden') + '><h3 class="vw-h">' + ic('key') + 'Einzelrechte</h3><details><summary>Einzelrechte anzeigen (selten nötig)</summary><p class="small">Gelten zusätzlich zur Rolle oder heben ein Recht der Rolle auf.</p><div class="tablewrap" style="max-height:280px;overflow:auto"><table class="ttable"><tbody>' + permRows + '</tbody></table></div></details></div>'
      + (acts ? '<h3 class="vw-h">' + ic('gear') + 'Aktionen</h3><div class="vw-mbtns" style="margin-top:6px">' + acts + '</div>' : '')
      + '<div class="mbtns"><button class="btn ghost" data-m="close">Schließen</button>' + (canR || canS ? '<button class="btn" data-m="save">Speichern</button>' : '') + '</div>', {
      save: async x => {
        if (me && !canR && !canU) {   // eigenes Konto: nur Schulen, einzeln schreiben (die Regeln erlauben es je Schule)
          const neu = {}; pickVal($('#rSchools', x.el)).forEach(sid => { neu[sid] = true; }); const alt = Object.keys(m.schools || {});
          x.close();
          const sr = {}; $$('[data-srole]', x.el).forEach(sel => { sr[sel.dataset.srole] = sel.value; });
          await act('Eigene Schulen geändert', m.email + ' · ' + (Object.keys(neu).map(sid => (D.schools[sid] || {}).name || sid).join(', ') || 'keine'), async () => {
            for (const sid of Object.keys(neu).filter(s2 => !alt.includes(s2))) await db('PUT', 'members/' + uid + '/schools/' + sid, true);
            for (const sid of alt.filter(s2 => !neu[s2])) { await db('DELETE', 'members/' + uid + '/schools/' + sid); try { await db('DELETE', 'schoolTeachers/' + sid + '/' + uid); } catch (e) { /* */ } }
            m.schools = neu; await stSync(uid, {});
            if (can('users_edit')) for (const sid of Object.keys(sr).filter(x2 => neu[x2] && sr[x2] !== schulRolle(uid, x2))) { await db('PATCH', 'schoolTeachers/' + sid + '/' + uid, { role: sr[sid] }); (D.st[sid] = D.st[sid] || {})[uid] = Object.assign({}, (D.st[sid] || {})[uid], { role: sr[sid] }); }
          });
          return;
        }
        const role = $('#rRole', x.el).value, grants = {}; $$('[data-perm]', x.el).forEach(s => { if (s.value !== '') grants[s.dataset.perm] = s.value === '1'; });
        const sch = {}; pickVal($('#rSchools', x.el)).forEach(sid => { sch[sid] = true; });
        const sr = {}; $$('[data-srole]', x.el).forEach(sel => { sr[sel.dataset.srole] = sel.value; });
        x.close();
        await act('Rolle, Rechte und Schulen geändert: ' + roleTitle(role, ADM.roles), m.email + ' · ' + Object.keys(sch).map(sid => (D.schools[sid] || {}).name || sid).join(', '), async () => {
          if (canR) await db('PUT', 'access/' + uid, Object.keys(grants).length ? { role, grants } : { role });
          if (canU) await db('PUT', 'members/' + uid + '/schools', Object.keys(sch).length ? sch : null);
          // Kollegium: neue Schulen bekommen einen Eintrag, entfernte verlieren ihn
          D.access[uid] = Object.assign({}, D.access[uid], { role }); const alt = Object.keys(m.schools || {}); m.schools = sch;
          for (const sid of alt.filter(x => !sch[x])) { try { await db('DELETE', 'schoolTeachers/' + sid + '/' + uid); } catch (e) { /* */ } }
          await stSync(uid, {});
          // Rolle je Schule; wer die alte Kontorolle abgibt, behält sie dort, wo es unten so steht
          if (canU) for (const sid of Object.keys(sch)) { const want = sr[sid] || ((D.access[uid] || {}).role === SCHOOL_ADMIN ? SCHOOL_ADMIN : null); const cur = ((D.st[sid] || {})[uid] || {}).role;
            if (want && want !== cur) { await db('PATCH', 'schoolTeachers/' + sid + '/' + uid, { role: want }); (D.st[sid] = D.st[sid] || {})[uid] = Object.assign({}, (D.st[sid] || {})[uid], { role: want }); } }
        });
      },
      approve: async x => { x.close(); await approve(uid); },
      enable: async x => { x.close(); await act('Konto aktiviert', m.email, async () => { await db('PATCH', 'members/' + uid, { status: 'active', active: true }); m.status = 'active'; await stSync(uid, { status: 'active' }); }); },
      disable: x => { x.close(); confirmBox('Konto deaktivieren?', esc(m.email) + ' kann sich danach nicht mehr anmelden. Offene Sitzungen verlieren sofort den Zugriff. Daten bleiben erhalten.', 'Deaktivieren', () => act('Konto deaktiviert', m.email, async () => { await db('PATCH', 'members/' + uid, { status: 'disabled', active: false, validAfter: TS }); m.status = 'disabled'; await stSync(uid, { status: 'disabled' }); }), true); },
      revoke: async x => { x.close(); await act('Sitzungen beendet', m.email, () => db('PUT', 'members/' + uid + '/validAfter', TS)); },
      pwmail: async x => { x.close(); try { await authPost('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: m.email }); await log('Passwort-Link für anderes Konto gesendet', m.email, 'ok', 'accounts'); toast('✔ Link zum Zurücksetzen an ' + m.email + ' gesendet', 'ok'); } catch (e) { toast(authErr(e.message), 'warn'); } },
      strip: x => { x.close(); confirmBox('Alle Rechte entziehen?', esc(m.email) + ' verliert Rolle und Einzelrechte und hat danach keinen Zugriff mehr auf Verwaltungs- oder Lehrkraft-Funktionen.', 'Rechte entziehen', () => act('Alle Rechte entzogen', m.email, () => db('DELETE', 'access/' + uid)), true); }
    });
    wirePicker($('#rSchools', md.el));
    const rr = $('#rRole', md.el); if (rr) rr.addEventListener('change', () => { $('#rEinzel', md.el).hidden = !einzelZeigen(rr.value); });
    if (!canR && !canU) $$('select,input', md.el).forEach(e => { if (!(canS && e.closest('#rSchools'))) e.disabled = true; });
  }
  async function approve(uid) {
    const m = D.members[uid]; if (!m) return;
    const sch = Object.keys(m.schools || {}).map(s => (D.schools[s] || {}).name || s).join(', ');
    await act('Konto freigeschaltet', m.email + (sch ? ' · ' + sch : ''), async () => { await db('PATCH', 'members/' + uid, { status: 'active', active: true, approvedBy: ADM.uid, approvedAt: TS }); m.status = 'active'; await stSync(uid, { status: 'active' }); if (can('roles_assign')) await svUmstellen(uid); });
  }
  /* Einladung als fertige E-Mail: Betreff + Text, zum Kopieren oder direkt im E-Mail-Programm öffnen
     (Weg A: die Plattform verschickt selbst keine E-Mails). */
  const EINL_BETREFF = 'Einladung zur Lernplattform Zahlorama';
  function einladungsText(o) {
    const bis = fmtD(Date.now() + ADM_INVITE_DAYS * DAY), sv = o.rolle === SCHOOL_ADMIN, abs = String((ADM.me && ADM.me.name) || '').trim();
    return 'Hallo' + (o.vorname ? ' ' + o.vorname : '') + ',\n\n'
      + 'die ' + o.schule + ' nutzt die Lernplattform Zahlorama. Deine Schülerinnen und Schüler üben dort Mathematik mit Lernspielen, und du siehst ihre Lernstände übersichtlich an einem Ort.\n\n'
      + (sv ? 'Du bist als Schul-Verwaltung eingeladen. Damit bestätigst du später, welche Kolleginnen und Kollegen an eurer Schule unterrichten.\n\n' : 'Hiermit lade ich dich herzlich ein, mitzumachen.\n\n')
      + 'So richtest du deinen Zugang ein (etwa 2 Minuten):\n'
      + '1. Öffne diesen Link: ' + o.link + '\n'
      + '2. Wähle „Lehrkraft“ und gib deinen Namen ein. Die Schule ist bereits ausgewählt.\n'
      + '3. Erstelle dein Konto mit dieser E-Mail-Adresse: ' + o.email + '\n'
      + '4. Bestätige den Link in der E-Mail, die du danach erhältst.\n\n'
      + (sv ? 'Anschließend schalte ich deinen Zugang frei.\n\n' : 'Sobald dein Zugang freigeschaltet ist, kannst du deine Klassen anlegen.\n\n')
      + 'Die Einladung ist bis zum ' + bis + ' gültig. Bei Fragen antworte einfach auf diese E-Mail.\n\n'
      + 'Viele Grüße\n' + (abs ? abs + '\n' : '') + 'Zahlorama';
  }
  function einladungZeigen(email, text) {
    const mail = 'mailto:' + encodeURIComponent(email) + '?subject=' + encodeURIComponent(EINL_BETREFF) + '&body=' + encodeURIComponent(text);
    modal('<h2>Einladung angelegt</h2><p>Schicke diese E-Mail an <b>' + esc(email) + '</b> – am einfachsten über „Im E-Mail-Programm öffnen“.</p>'
      + '<label>Betreff<input class="tinput" id="iSubj" readonly value="' + esc(EINL_BETREFF) + '"></label>'
      + '<label>Text<textarea class="tinput" id="iText" rows="14" style="width:100%">' + esc(text) + '</textarea></label>'
      + '<div class="mbtns"><button class="btn ghost" data-m="close">Fertig</button><button class="btn ghost" data-m="copy">' + ic('copy') + ' Text kopieren</button><a class="btn" href="' + esc(mail) + '">' + ic('mail') + ' Im E-Mail-Programm öffnen</a></div>', {
      copy: y => { const t = $('#iText', y.el); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('✔ Text kopiert – Betreff: ' + EINL_BETREFF, 'ok')); } catch (err) { document.execCommand('copy'); toast('✔ Kopiert', 'ok'); } }
    });
  }
  function inviteDlg(presetSid) {
    const md = modal('<h2>Person einladen</h2><p class="small">Die Einladung gilt ' + ADM_INVITE_DAYS + ' Tage. Mit der gewählten Schule ist die Person nach dem Freischalten gleich richtig zugeordnet.</p><div class="vw-form"><label>Name<input id="iName" class="tinput" maxlength="60" autocomplete="off"></label><label>Dienstliche E-Mail-Adresse<input id="iEmail" type="email" class="tinput" autocomplete="off"></label></div>'
      + '<label>Rolle<select id="iRole" class="tinput">' + roleOptions('teacher') + '</select></label><label style="margin-bottom:4px">Schule</label>' + schoolPicker('iSchool', presetSid ? [presetSid] : [], false, false)
      + '<div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Einladung anlegen</button></div>', {
      ok: async x => {
        const n = $('#iName', x.el).value.trim(), e = $('#iEmail', x.el).value.trim().toLowerCase(), role = $('#iRole', x.el).value, sid = pickVal($('#iSchool', x.el))[0] || '';
        if (!validEmail(e)) { toast('Bitte eine gültige E-Mail-Adresse eingeben.', 'warn'); return; }
        if (Object.values(D.members).some(a => a.email === e)) { toast('Für diese Adresse gibt es schon ein Konto.', 'warn'); return; }
        if (!sid && role !== ADMIN_ROLE) { toast('Bitte die Schule wählen.', 'warn'); return; }
        if (sid && (D.schools[sid] || {}).test && x.el.dataset.testOk !== sid) { x.el.dataset.testOk = sid; toast('Das ist eine Testschule – Lehrkräfte dort gehören zu keiner echten Schule. Zum Bestätigen noch einmal auf „Einladung anlegen“ klicken.', 'warn'); return; }
        x.close();
        const doc = { email: e, name: n.slice(0, 60), role, by: ADM.uid, at: TS, expires: Date.now() + ADM_INVITE_DAYS * DAY }; let noSchool = false;
        const ok = await act('Einladung angelegt (' + roleTitle(role, ADM.roles) + ')', e + (sid ? ' · ' + ((D.schools[sid] || {}).name || sid) : ''), async () => {
          if (!sid) return db('PUT', 'invites/' + emailKey(e), doc);
          try { await db('PUT', 'invites/' + emailKey(e), Object.assign({ school: sid }, doc)); }
          catch (err) { if (!err.denied) throw err; noSchool = true; await db('PUT', 'invites/' + emailKey(e), doc); }   // alte Regeln ohne „school“
        });
        if (ok) {
          if (noSchool) toast('Einladung angelegt – die Schule konnte noch nicht mitgespeichert werden. Bitte die neuen Datenbankregeln veröffentlichen.', 'warn');
          const base = location.href.split('#')[0].split('?')[0];
          if (sid && role !== ADMIN_ROLE) {
            const link2 = base.replace(/verwaltung\/(index\.html)?$/, '') + 'plattform.html#/registrieren/' + encodeURIComponent(sid);
            const text2 = einladungsText({ vorname: n ? n.split(' ')[0] : '', rolle: role, schule: (D.schools[sid] || {}).name || 'eure Schule', link: link2, email: e });
            einladungZeigen(e, text2);
            return;
          }
          const link = base;
          const text = 'Hallo' + (n ? ' ' + n.split(' ')[0] : '') + ',\n\ndu bist zu Zahlorama eingeladen. Öffne ' + link + ', wähle „Einladung annehmen“ und registriere dich mit ' + e + '. Danach bestätigst du deine E-Mail und meldest dich an. Ich schalte dein Konto dann frei.\n\nDie Einladung gilt ' + ADM_INVITE_DAYS + ' Tage.';
          modal('<h2>Einladung angelegt</h2><p>Schicke diese Nachricht an <b>' + esc(e) + '</b>:</p><textarea class="tinput" id="iText" rows="7" style="width:100%">' + esc(text) + '</textarea><div class="mbtns"><button class="btn ghost" data-m="close">Fertig</button><button class="btn" data-m="copy">' + ic('copy') + ' Kopieren</button></div>', {
            copy: y => { const t = $('#iText', y.el); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('✔ Kopiert', 'ok')); } catch (err) { document.execCommand('copy'); toast('✔ Kopiert', 'ok'); } }
          });
        }
      }
    });
    wirePicker($('#iSchool', md.el));
  }
  /* ---------- Kinder-Codes (Support: Schule, Klassen, Schulwechsel) ---------- */
  function viewCodes() {
    if (!D) return { title: 'Schulwechsel', body: loadingBox() };
    const rc = normCode(route().a);
    if (validCode(rc) && (!UI.kid || UI.kid.code !== rc) && UI.kidSuche !== rc) { UI.kidSuche = rc; setTimeout(async () => { try { const [l, ex] = await Promise.all([db('GET', 'kidLinks/' + rc), dbTry('GET', 'saves/' + rc, undefined, 'shallow=true')]); UI.kid = { code: rc, link: l, exists: ex !== null && ex !== undefined }; } catch (e) { denied(e); } render(); }, 0); }
    let h = (seite('schulen') ? '<div><a class="tbtn ghost" href="#/schulen">' + ic('chevron-right', 'flip') + 'Alle Schulen</a></div>' : '') + panel('Kind wechselt die Schule', '<p>Kinder sind in der Verwaltung nur über ihren 8-stelligen Code zu finden – Namen siehst du hier nicht. Den Code nennt dir die bisherige Lehrkraft: Sie sieht in ihrer Klasse Name und Code nebeneinander.</p><div class="vw-tools"><input id="kidCode" class="tinput vw-code" maxlength="24" placeholder="ABCD-EFGH" autocomplete="off" value="' + esc(UI.kid ? fmtCode(UI.kid.code) : '') + '"><button class="tbtn primary" data-a="kidFind">' + ic('search') + 'Code prüfen</button></div>'
      + '<p class="small vw-muted">Wechsel innerhalb einer Schule (z. B. in eine andere Klasse) erledigt die Schule selbst.</p>');
    if (UI.kid) {
      const { code, link: l, exists } = UI.kid, cur = l && l.school;
      let inner = '<ul class="vw-stat"><li>' + ic('key') + 'Code<span class="vw-right vw-code">' + fmtCode(code) + '</span></li><li>' + ic('organization') + 'Bisherige Schule<span class="vw-right"><b>' + esc(cur ? schoolNorm(D.schools[cur] || {}).name || cur : 'keine') + '</b></span></li><li>' + ic('device-mobile') + 'Spielstand<span class="vw-right">' + (exists ? tag('ok', 'vorhanden') : tag('off', 'noch keiner')) + '</span></li></ul>';
      inner += '<label style="margin:14px 0 4px">' + (cur ? 'Neue Schule' : 'Schule zuordnen') + '</label>' + schoolPicker('kNewSchool', [], false, false);
      inner += cur ? note('Das Kind bekommt für die neue Schule einen <b>neuen Code</b>. Der alte wird gesperrt, damit die bisherige Schule keinen Zugriff mehr hat. Spielstand und Fortschritt ziehen mit um.') + '<div class="tbtnrow"><button class="tbtn danger" data-a="kidMove">' + ic('arrow-switch') + 'Schulwechsel durchführen</button></div>'
        : '<div class="tbtnrow"><button class="tbtn primary" data-a="kidSchool">Schule zuordnen</button></div>';
      inner += '<div class="tbtnrow" style="margin-top:18px"><button class="tbtn danger" data-a="kidDelete">' + ic('trash') + 'Kind komplett löschen</button></div><p class="small vw-muted">Für Test-Konten: Spielstände, Runden, Monster und Code werden sofort gelöscht. Nicht rückgängig zu machen.</p>';
      h += panel('Kind ' + fmtCode(code), inner);
    }
    return { title: 'Schulen', body: h, after: () => { wirePicker($('#kNewSchool')); const i = $('#kidCode'); if (i) { i.addEventListener('keydown', e => { if (e.key === 'Enter') action('kidFind', i); }); i.addEventListener('input', () => { const c = normCode(i.value).slice(0, 8); const f = c.length > 4 ? c.slice(0, 4) + '-' + c.slice(4) : c; if (i.value !== f) i.value = f; }); } } };
  }
  async function kidMove(code, newSchool) {
    // 1. neuen Code reservieren 2. Spielstand, Runden und Kurzprofil kopieren 3. Zuordnung zur neuen Schule 4. alten Code sperren und löschen
    let nc = null; for (let k = 0; k < 6 && !nc; k++) { const c = newCode(); if ((await db('GET', 'saves/' + c, undefined, 'shallow=true')) === null) nc = c; }
    if (!nc) throw new Error('Kein freier Code');
    const [sv, actv, sy] = await Promise.all(['saves', 'act', 'sync'].map(p => db('GET', p + '/' + code)));
    if (sv) await db('PUT', 'saves/' + nc, sv); if (actv) await db('PUT', 'act/' + nc, actv); if (sy) await db('PUT', 'sync/' + nc, sy);
    // eigene Spielstände weiterer Monster-Spiele (z. B. PluMiverse: msaves/plumi-arena/<Code>) mitnehmen
    const MS = ['plumi-arena'], ms = await Promise.all(MS.map(g => dbTry('GET', 'msaves/' + g + '/' + code).catch(() => null)));
    for (let i = 0; i < MS.length; i++) if (ms[i]) await db('PUT', 'msaves/' + MS[i] + '/' + nc, ms[i]);
    const mp = await dbTry('GET', 'monster/' + code).catch(() => null); if (mp) await db('PUT', 'monster/' + nc, mp);   // Monster-Profil mitnehmen
    const alt = await dbTry('GET', 'kidLinks/' + code);
    await db('PUT', 'kidLinks/' + nc, { school: newSchool });
    await db('PUT', 'moved/' + code, true);
    if (alt && alt.school) await dbTry('DELETE', 'schoolKids/' + alt.school + '/' + code);   // Schulverzeichnis der bisherigen Schule
    await Promise.all(['saves', 'act', 'sync', 'cmds', 'kidLinks'].map(p => db('DELETE', p + '/' + code)));
    await Promise.all(MS.map(g => dbTry('DELETE', 'msaves/' + g + '/' + code).catch(() => null)));
    await dbTry('DELETE', 'monster/' + code).catch(() => null);
    return nc;
  }

  /* ---------- Testmodus (22.12.2026): Testkinder mit allem offen und unbegrenzten Coins ----------
     test/<Code> = {an, t, by, reset}. Lesen und schreiben darf nur die Plattform-Administration; jedes Kind liest nur seinen eigenen Eintrag.
     Spiele und Plattform werten das mit kern/testmodus.js aus. Runden von Testkindern werden nicht gemeldet. */
  const TEST_PFADE = c => ['saves/' + c, 'msaves/plumi-arena/' + c, 'monster/' + c, 'sync/' + c, 'act/' + c];
  function viewTest() {
    if (UI.test === undefined) { UI.test = null; setTimeout(async () => { try { UI.test = (await dbTry('GET', 'test')) || {}; } catch (e) { UI.test = {}; } render(); }, 0); }
    if (!UI.test) return { title: 'Spiele', body: spielReiter() + loadingBox() };
    const L = Object.entries(UI.test).filter(([c, v]) => v && validCode(c)).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
    let h = panel('Testkind einschalten', '<p>Mit einem Testkind spielst du alle Spiele wie ein Kind, aber <b>alles ist offen</b>: alle Stufen, Welten und Bereiche, die ganze Monster-Sammlung, <b>unbegrenzte Coins</b> in allen Währungen, die Pizzeria-Schicht ohne Tagesgrenze. Runden eines Testkinds werden nicht gemeldet und zählen in keiner Auswertung.</p>'
      + '<p>Nimm dafür ein Kind aus deiner Testklasse. Melde dich auf der Lernplattform mit seinem Code an. In jedem Spiel steht dann unten links „🧪 Testmodus“.</p>'
      + '<div class="vw-tools"><input id="tmCode" class="tinput vw-code" maxlength="24" placeholder="ABCD-EFGH" autocomplete="off"><button class="tbtn primary" data-a="tmAdd">' + ic('beaker') + 'Als Testkind einschalten</button></div>'
      + note('Nur für Testkinder, nie für echte Kinder: Ein Testkind hat danach alles, was es in der Sammlung gibt.', 'warn'));
    h += panel('Testkinder', L.length ? '<div class="tablewrap"><table class="ttable vw-table"><thead><tr><th>Code</th><th>Testmodus</th><th>Zuletzt zurückgesetzt</th><th></th></tr></thead><tbody>' + L.map(([c, v]) =>
      '<tr><td class="vw-code"><b>' + fmtCode(c) + '</b></td><td>' + (v.an ? tag('ok', 'an') : tag('off', 'aus')) + '</td><td>' + (v.reset ? fmtDT(v.reset) : '–') + '</td>'
      + '<td><div class="tbtnrow" style="justify-content:flex-end"><button class="tbtn" data-a="tmToggle" data-code="' + c + '">' + (v.an ? 'Ausschalten' : 'Einschalten') + '</button>'
      + '<button class="tbtn" data-a="tmReset" data-code="' + c + '">' + ic('undo') + 'Zurücksetzen</button><button class="tbtn danger" data-a="tmDel" data-code="' + c + '">' + ic('trash') + 'Entfernen</button></div></td></tr>').join('') + '</tbody></table></div>'
      + '<p class="small vw-muted">„Zurücksetzen“ löscht Spielstände, Monster, Pizzeria, Pass und Runden dieses Codes. Beim nächsten Öffnen leeren die Geräte auch ihren Speicher für diesen Code. So kannst du testen, wie ein neues Kind startet.</p>'
      : '<p class="vw-muted">Noch kein Testkind.</p>');
    return { title: 'Spiele', body: spielReiter() + testSchulenHTML() + h, after: () => { const i = $('#tmCode'); if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') action('tmAdd', i); }); } };
  }
  async function testNeu() { UI.test = undefined; render(); }

  /* ---------- Spiele und Betrieb ---------- */
  function gameRows() {
    const G = (D.plat && D.plat.games) || {}, U = (D.plat && D.plat.universes) || {}, paused = sysCfg().paused;
    return (window.KATALOG || []).map((k, i) => {
      const g = G[k.id] || {}, uni = g.universe && U[g.universe];
      return { k, i, g, has: !!g.title, on: g.active !== false, uniOff: !!(uni && uni.active === false), aktiv: k.bereit && !paused && g.active !== false && !(uni && uni.active === false), icon: '../' + String(k.start || '').replace(/[^/]*$/, '') + 'icons/icon-192.png' };
    });
  }
  function viewGames() {
    if (!D) return { title: 'Spiele', body: loadingBox() };
    const sys = sysCfg(), edS = can('settings_global'), edG = can('games_manage'), edU = can('universes_manage');
    let h = panel('Betrieb', '<div class="vw-row"><div class="vw-rt"><b>Alle Spiele pausieren</b><span>' + (sys.paused ? 'Pausiert – Kinder können keine Runden starten.' : 'Spiele laufen normal.') + '</span></div>' + sw(sys.paused, 'pauseToggle', '', !edS, 'Alle Spiele pausieren') + '</div>'
      + '<label style="margin-top:10px">Hinweis für alle Kinder (erscheint auf der Startseite der Kinder und im MuDiverse, leer = keiner)<input class="tinput" id="sysNotice" maxlength="200" value="' + esc(sys.notice) + '"' + (edS ? '' : ' disabled') + '></label>' + (edS ? '<div class="tbtnrow"><button class="tbtn" data-a="noticeSave">Hinweis speichern</button></div>' : ''), { cls: sys.paused ? 'warn' : '' });
    h += panel('Spiele', gameRows().map(r => '<div class="vw-row"><img src="' + esc(r.icon) + '" alt=""><div class="vw-rt"><b>' + esc(r.g.title && r.k.id !== 'mudi-arena' ? r.g.title : r.k.titel) + '</b><span>' + esc(r.k.bereich + ' · ' + r.k.zweck) + (r.uniOff ? ' · Universum ausgeschaltet' : '') + '</span></div>' + tag(r.aktiv ? 'ok' : 'off', r.aktiv ? 'aktiv' : sys.paused ? 'pausiert' : 'aus') + sw(r.on, 'gameToggle', 'data-g="' + esc(r.k.id) + '"', !edG, 'Spiel ein- oder ausschalten') + '</div>').join('')
      + '<p class="small vw-muted" style="margin-top:8px">Ein ausgeschaltetes Spiel verschwindet für Kinder von der Startseite. Spielstände bleiben erhalten.</p>');
    const U = Object.entries((D.plat && D.plat.universes) || {}).sort((a, b) => (a[1].order || 0) - (b[1].order || 0));
    if (U.length) h += panel('Universen im MuDiverse', U.map(([u, x]) => '<div class="vw-row"><div class="vw-rt"><b>' + esc((x.emoji ? x.emoji + ' ' : '') + x.title) + '</b><span>' + n1(Object.keys(x.worlds || {}).length, 'Welt', 'Welten') + '</span></div>' + sw(x.active !== false, 'univToggle', 'data-u="' + esc(u) + '"', !edU, 'Universum ein- oder ausschalten') + '</div>').join(''));
    if (any(CONTENT_PERMS.concat(['games_manage']))) {
      const S = Object.values((D.plat && D.plat.seasons) || {}), pub = S.filter(s => s && s.status === 'published').length, draft = S.filter(s => s && s.status === 'draft').length;
      h += panel('Inhalte des MuDiverse', '<p>Welten und Lernbereiche, Monster-Pass und Saisons, Belohnungen, Missionen und Punktevergabe bearbeitest du direkt im Spiel – dort gibt es die passende Vorschau.</p><p class="small vw-muted">Saisons: ' + pub + ' veröffentlicht' + (draft ? ' · ' + draft + ' Entwurf' + (draft === 1 ? '' : 'e') : '') + '</p><div class="tbtnrow"><a class="tbtn primary" href="../mudi-monster/index.html#inhalte">' + ic('link-external') + 'Inhalte im MuDiverse öffnen</a></div>');
    }
    return { title: 'Spiele', body: spielReiter() + h };
  }

  /* ---------- Sicherheit: Sicherungen, Ereignisse, Protokoll ---------- */
  function viewSecurity(R) {
    if (!D) return { title: 'Sicherheit', body: loadingBox() };
    const items = [];
    if (any(['backups_manage', 'backups_restore'])) items.push(['sicherungen', 'Sicherungen', '']);
    if (can('audit_view')) { items.push(['ereignisse', 'Ereignisse', '']); items.push(['protokoll', 'Protokoll', '']); }
    let sub = R.a || items[0][0]; if (!items.some(i => i[0] === sub) && sub !== 'sicherung') sub = items[0][0];
    const head = systemReiter();
    const body = sub === 'ereignisse' ? eventsHTML() : sub === 'protokoll' ? logHTML() : sub === 'sicherung' ? backupDetailHTML(R.b) : backupsHTML();
    return { title: 'System', body: head + body };
  }
  function backupsHTML() {
    if (!can('backups_manage')) return panel('Sicherungen', '<p class="small">Zum Ansehen der Sicherungen fehlt dir das Recht „Sicherungen erstellen und einsehen“.</p>');
    const c = bkCfg(), list = bkSorted(), L = lastBackup(), due = !L || Date.now() - L[1].at > c.everyHours * 3600000;
    const statusH = '<div class="vw-row"><div class="vw-rt"><b>' + (L ? 'Letzte geprüfte Sicherung ' + ago(L[1].at) : 'Noch keine Sicherung') + '</b><span>Automatisch alle ' + c.everyHours + ' Stunden, sobald jemand mit Sicherungsrecht die Verwaltung öffnet · Aufbewahrung ' + c.keepDays + ' Tage, die jüngsten ' + c.keepMin + ' bleiben immer</span></div><button class="tbtn primary" data-a="bkNow"' + (UI.bkRunning ? ' disabled' : '') + '>' + (UI.bkRunning ? ic('hourglass') + 'Läuft …' : ic('database') + 'Jetzt sichern') + '</button></div>';
    const t = list.length ? '<div class="tablewrap"><table class="ttable vw-table"><thead><tr><th>Zeitpunkt</th><th>Art</th><th>Größe</th><th>Status</th><th></th></tr></thead><tbody>' + list.map(([k, v]) => {
      const size = v.areas ? Object.values(v.areas).reduce((s, a) => s + (a.bytes || 0), 0) : (v.data || '').length, ok = v.status === 'complete' || v.data;
      return '<tr' + (ok ? ' class="click" data-href="#/sicherheit/sicherung/' + esc(k) + '"' : '') + '><td>' + fmtDT(v.at) + '<span class="vw-sub">' + esc(v.email || '') + '</span></td><td>' + esc(KIND_LABEL[v.kind] || (v.data ? 'alt' : '–')) + (v.reason ? '<span class="vw-sub">' + esc(v.reason) + '</span>' : '') + '</td><td>' + fmtBytes(size) + '</td><td>' + (v.status === 'complete' ? tag('ok', v.verified ? 'geprüft' : 'fertig') : v.data ? tag('', 'alt') : v.status === 'writing' ? tag('warn', 'wird geschrieben') : tag('bad', 'fehlgeschlagen')) + (v.error ? '<span class="vw-sub">' + esc(v.error) + '</span>' : '') + '</td><td class="r">' + (ok ? ic('chevron-right') : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="vw-empty">Noch keine Sicherung.</div>';
    return panel('Stand', statusH, { cls: due ? 'warn' : '' }) + panel('Alle Sicherungen', t, { sub: String(list.length) });
  }
  function backupDetailHTML(bid) {
    const v = (D.backups || {})[bid];
    if (!v) return panel('Sicherung nicht gefunden', '<a class="tbtn" href="#/sicherheit">Zurück</a>');
    const S = UI.rs && UI.rs.bid === bid ? UI.rs : (UI.rs = { bid });
    if (S.done) { const d = S.done; return panel(d.error ? 'Wiederherstellung fehlgeschlagen' : d.bad ? 'Wiederhergestellt – mit Abweichungen' : 'Wiederherstellung abgeschlossen', '<p>' + esc(d.label) + '</p>'
      + (d.error ? '<p>' + esc(d.error) + '</p>' : '<p><b>' + d.written + '</b> Einträge geschrieben. Prüfung danach: ' + (d.bad ? '<b>' + d.bad + ' Einträge weichen ab</b>' : '<b>alle Einträge stimmen mit der Sicherung überein</b>') + '.</p>')
      + (d.kids ? '<p class="small">' + d.kids + ' Spielstände wurden markiert. Die Geräte laden den wiederhergestellten Stand beim nächsten Start.</p>' : '')
      + (d.pre ? '<p class="small">Der Stand <b>vor</b> der Wiederherstellung liegt in der Sicherung <code>' + esc(d.pre) + '</code>.</p>' : '')
      + '<div class="tbtnrow"><button class="tbtn" data-a="rsClose">Zurück zu den Sicherungen</button></div>', { cls: d.error || d.bad ? 'warn' : '' }); }
    const ar = v.areas ? Object.keys(v.areas) : ['platform'];
    let h = '<div><a class="tbtn ghost" href="#/sicherheit">' + ic('chevron-right', 'flip') + 'Alle Sicherungen</a></div>';
    h += panel('Sicherung vom ' + fmtDT(v.at), '<p class="small">' + esc(KIND_LABEL[v.kind] || 'alt') + (v.reason ? ' · ' + esc(v.reason) : '') + ' · ' + esc(v.email || v.by || '') + ' · Version ' + esc(v.app || '–') + '</p>'
      + '<div class="tablewrap"><table class="ttable vw-table"><thead><tr><th>Bereich</th><th>Einträge</th><th>Größe</th></tr></thead><tbody>' + ar.map(a => { const x = (v.areas || {})[a] || {}; return '<tr><td>' + esc((BK_AREAS.find(y => y.id === a) || { title: a }).title) + '</td><td class="small">' + Object.entries(x.counts || {}).map(([p, n]) => esc(p) + ': ' + n).join(' · ') + '</td><td>' + fmtBytes(x.bytes || 0) + '</td></tr>'; }).join('') + '</tbody></table></div>'
      + '<div class="tbtnrow"><button class="tbtn" data-a="bkCheck">' + ic('checklist') + 'Probe-Wiederherstellung (nur prüfen)</button><button class="tbtn ghost" data-a="bkDownload">' + ic('download') + 'Herunterladen</button></div><div id="bkCheckOut">' + (S.check || '') + '</div>');
    if (!can('backups_restore')) return h + note('Zum Wiederherstellen fehlt dir das Recht „Sicherungen wiederherstellen“.');
    const rest = ar.filter(a => !(BK_AREAS.find(y => y.id === a) || {}).noRestore);
    h += panel('Wiederherstellen', '<div class="vw-form"><label>Bereich<select class="tinput" id="rsArea">' + rest.map(a => '<option value="' + a + '"' + (S.area === a ? ' selected' : '') + '>' + esc((BK_AREAS.find(y => y.id === a) || { title: a }).title) + '</option>').join('') + '</select></label>'
      + '<label>Umfang<select class="tinput" id="rsScope"><option value="all">alles in diesem Bereich</option>' + Object.entries(D.schools).map(([sid, x]) => '<option value="school:' + esc(sid) + '"' + (S.scopeV === 'school:' + sid ? ' selected' : '') + '>nur Schule ' + esc(x.name) + '</option>').join('') + '<option value="kid"' + (S.scopeV === 'kid' ? ' selected' : '') + '>nur ein Kind (Code)</option></select></label>'
      + '<label>Kind-Code (nur bei „ein Kind“)<input class="tinput" id="rsKid" maxlength="24" placeholder="ABCD-EFGH" value="' + esc(S.kid ? fmtCode(S.kid) : '') + '"></label>'
      + '<label>Art<select class="tinput" id="rsMode"><option value="missing">nur fehlende Einträge ergänzen (sicher)</option><option value="overwrite"' + (S.mode === 'overwrite' ? ' selected' : '') + '>abweichende Einträge überschreiben</option></select></label></div>'
      + note('Eine Wiederherstellung löscht nie etwas. Dein eigenes Konto, die Zwei-Faktor-Pflicht, die Sicherungs-Einstellungen sowie veröffentlichte Saisons werden nie überschrieben. Vorher wird der aktuelle Stand automatisch gesichert.')
      + '<div class="tbtnrow"><button class="tbtn primary" data-a="rsPreview">Vorschau berechnen</button></div>');
    if (S.pv) h += previewHTML(S.pv);
    return h;
  }
  function previewHTML(pv) {
    const rows = Object.entries(pv.paths).map(([p, r]) => '<tr><td><code>' + esc(p) + '</code></td><td>' + r.missing + '</td><td>' + r.differ + (r.newer ? ' ' + tag('bad', r.newer + ' neuer') : '') + '</td><td>' + r.same + '</td><td>' + r.onlyCur + '</td><td>' + (r.prot + r.skip) + '</td><td>' + r.out + '</td></tr>').join('');
    const sch = Object.entries(pv.schools).map(([s, n]) => esc((D.schools[s] || {}).name || s) + ': ' + n).join(' · ');
    return panel('Vorschau', '<p>Es würden <b>' + pv.writes.length + '</b> Einträge geschrieben' + (pv.mode === 'overwrite' ? '' : ' (nur fehlende)') + '. Betroffen: ' + (sch || '–') + '</p>'
      + '<div class="tablewrap"><table class="ttable vw-table"><thead><tr><th>Pfad</th><th>fehlt</th><th>abweichend</th><th>gleich</th><th>nur aktuell</th><th>geschützt</th><th>außerhalb</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      + (pv.newer ? note('<b>' + pv.newer + ' Einträge wurden nach dieser Sicherung geändert.</b> Diese neueren Daten gehen beim Überschreiben verloren (sie bleiben in der Vorab-Sicherung). Zum Bestätigen tippe <b>ÜBERSCHREIBEN</b>:', 'warn') + '<input class="tinput" id="rsConfirm" placeholder="ÜBERSCHREIBEN" style="max-width:260px">' : '')
      + (pv.writes.length ? '<div class="tbtnrow"><button class="tbtn ' + (pv.newer || pv.mode === 'overwrite' ? 'danger' : 'primary') + '" data-a="rsGo">Jetzt wiederherstellen</button></div>' : '<p class="small">Nichts zu tun – der aktuelle Stand enthält bereits alles aus der Sicherung.</p>'), { cls: pv.newer ? 'warn' : '' });
  }
  function eventsHTML() {
    const ev = Object.values(D.events).sort((a, b) => (b.at || 0) - (a.at || 0)), d30 = Date.now() - 30 * DAY, recent = ev.filter(e => (e.at || 0) > d30);
    const cnt = ts => recent.filter(e => ts.includes(e.type)).length, logBad = Object.values(D.log).filter(v => v.result && v.result !== 'ok');
    const k = [['cloud-offline', 'Synchronisation', cnt(['sync_fail', 'act_fail', 'teacher_sync_fail'])], ['device-mobile', 'Speichern auf Geräten', cnt(['save_fail'])], ['database', 'Sicherung / Wiederherstellung', cnt(['backup_fail', 'restore_fail'])], ['key', 'Fehlgeschlagene Anmeldungen', cnt(['login_fail', 'mfa_fail', 'teacher_login_fail'])], ['shield', 'Sperren / verweigert', cnt(['denied', 'lockout'])]];
    let h = '<div class="vw-grid">' + k.map(([i, l, v]) => '<div class="vw-kpi"><span class="l">' + ic(i) + esc(l) + '</span><b>' + v + '</b><small>letzte 30 Tage</small></div>').join('') + '</div>';
    h += panel('Ereignisse von Geräten', ev.length ? '<div class="tablewrap" style="max-height:520px;overflow:auto"><table class="ttable vw-table"><thead><tr><th>Zeit</th><th>Ereignis</th><th>Quelle</th><th>Details</th></tr></thead><tbody>' + ev.slice(0, 200).map(e => '<tr><td class="small">' + fmtDT(e.at) + '</td><td>' + (EVT_SECURITY.includes(e.type) ? tag('warn', esc(EVT_LABEL[e.type] || e.type)) : esc(EVT_LABEL[e.type] || e.type)) + '</td><td class="small">' + esc(e.src || '') + '<span class="vw-sub">' + esc(e.app || '') + '</span></td><td class="small" style="white-space:normal">' + esc(e.msg || '') + (e.n ? ' (' + e.n + ')' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="vw-empty">Keine Ereignisse.</div>', { sub: String(ev.length) })
      + note('Geräte melden Fehler ohne Inhalte, Passwörter oder Namen; E-Mail-Adressen erscheinen nur gekürzt. Gleiche Meldungen eines Geräts werden höchstens alle 6 Stunden erfasst (Sicherheitsereignisse jede Minute).');
    if (logBad.length) h += panel('Fehlgeschlagene oder verweigerte Verwaltungsaktionen', '<ul class="tlist">' + logBad.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 40).map(v => '<li><span class="small">' + fmtDT(v.at) + '</span> · ' + esc(v.email || '') + ' · <b>' + esc(v.action) + '</b> ' + tag(v.result === 'denied' ? 'warn' : 'bad', v.result === 'denied' ? 'verweigert' : 'fehlgeschlagen') + '</li>').join('') + '</ul>');
    return h;
  }
  function logHTML() {
    const all = Object.assign({}, D.log, UI.logMore || {}), f = UI.logF, q = f.q.toLowerCase();
    const e = Object.entries(all).sort((x, y) => (y[1].at || 0) - (x[1].at || 0)).filter(([k, v]) => (!f.kind || (v.kind || logKind(v.action)) === f.kind) && (!f.result || (v.result || 'ok') === f.result) && (!q || ((v.action || '') + ' ' + (v.target || '') + ' ' + (v.email || '')).toLowerCase().includes(q)));
    const res = r => r === 'denied' ? tag('warn', 'verweigert') : r === 'fail' ? tag('bad', 'fehlgeschlagen') : tag('ok', 'ok');
    return panel('Änderungsprotokoll', '<div class="vw-tools"><select class="tinput" id="lgKind"><option value="">alle Bereiche</option>' + Object.entries(LOG_KIND).map(([k, t]) => '<option value="' + k + '"' + (f.kind === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>'
      + '<select class="tinput" id="lgRes"><option value="">alle Ergebnisse</option><option value="ok"' + (f.result === 'ok' ? ' selected' : '') + '>erfolgreich</option><option value="fail"' + (f.result === 'fail' ? ' selected' : '') + '>fehlgeschlagen</option><option value="denied"' + (f.result === 'denied' ? ' selected' : '') + '>verweigert</option></select>'
      + '<input class="tinput" id="lgQ" type="search" placeholder="Suchen" value="' + esc(f.q) + '"><button class="tbtn" data-a="logFilter">' + ic('filter') + 'Filtern</button></div>'
      + (e.length ? '<div class="tablewrap"><table class="ttable vw-table"><thead><tr><th>Zeit</th><th>Konto</th><th>Aktion</th><th>Betrifft</th><th>Ergebnis</th></tr></thead><tbody>' + e.map(([k, v]) => '<tr><td class="small">' + fmtDT(v.at) + '</td><td class="small">' + esc(v.email || v.by) + '</td><td>' + esc(v.action) + '<span class="vw-sub">' + esc(LOG_KIND[v.kind || logKind(v.action)] || '') + '</span></td><td class="small" style="white-space:normal;max-width:340px">' + esc(v.target || '') + '</td><td>' + res(v.result || 'ok') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="vw-empty">Keine Einträge.</div>')
      + '<div class="tbtnrow"><button class="tbtn ghost" data-a="logOlder">Ältere Einträge laden</button></div>' + note('Jeder Eintrag mit Serverzeit, Konto und Ergebnis. Einträge kann niemand ändern oder löschen; Passwörter und Schlüssel werden nie protokolliert.'));
  }

  /* ---------- Sicherungen: Logik (unverändert aus dem MuDiverse übernommen) ---------- */
  function canon(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  }
  async function sha256hex(s) { const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); return Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); }
  async function bkHash(s) {
    if (window.crypto && crypto.subtle) return ['sha256', await sha256hex(s)];
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ['cyrb53', (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16)];
  }
  async function bkCreate(kind, areaIds, reason) {
    const bid = 'b' + Date.now() + Math.random().toString(36).slice(2, 6), meta = { by: ADM.uid, email: ADM.email, kind, status: 'writing', reason: scrub(reason || '').slice(0, 160), app: APP_TAG };
    await db('PUT', 'backups/' + bid, Object.assign({ at: TS }, meta));
    const at = await db('GET', 'backups/' + bid + '/at'), areas = {}; let alg = 'sha256';
    try {
      for (const id of areaIds) {
        const A = BK_AREAS.find(x => x.id === id); if (!A) continue;
        const data = {}, counts = {};
        for (const p of A.paths) { const v = await bkGet(p); data[p] = v; counts[countKey(p)] = v && typeof v === 'object' ? Object.keys(v).length : 0; }
        const str = canon(data), [a, hash] = await bkHash(str); alg = a;
        const n = Math.max(1, Math.ceil(str.length / BK_CHUNK));
        for (let i = 0; i < n; i++) await db('PUT', 'backupData/' + bid + '/' + id + '/' + i, str.slice(i * BK_CHUNK, (i + 1) * BK_CHUNK));
        areas[id] = { hash, chunks: n, bytes: str.length, counts };
      }
      let verified = true;
      for (const [id, a] of Object.entries(areas)) { try { const s = await bkFetchStr(bid, id, a.chunks); const [, h] = await bkHash(s); if (h !== a.hash) verified = false; else JSON.parse(s); } catch (e) { verified = false; } }
      await db('PUT', 'backups/' + bid, Object.assign({ at }, meta, { status: verified ? 'complete' : 'failed', alg, verified, areas }, verified ? {} : { error: 'Prüfung nach dem Schreiben fehlgeschlagen' }));
      if (!verified) throw new Error('Prüfung nach dem Schreiben fehlgeschlagen');
      return { bid, areas };
    } catch (e) {
      try { await db('PUT', 'backups/' + bid, Object.assign({ at }, meta, { status: 'failed', error: scrub(e.message).slice(0, 160) })); } catch (x) { /* */ }
      reportEvent('backup_fail', KIND_LABEL[kind] || kind, e.message);
      throw e;
    }
  }
  async function bkFetchStr(bid, area, chunks) {
    const parts = []; for (let i = 0; i < chunks; i++) { const c = await db('GET', 'backupData/' + bid + '/' + area + '/' + i); if (typeof c !== 'string') throw new Error('Teil ' + (i + 1) + ' fehlt'); parts.push(c); }
    return parts.join('');
  }
  async function bkLoadArea(bid, area) {
    const m = await db('GET', 'backups/' + bid);
    if (m && m.data && !m.areas) { const d = JSON.parse(m.data); return area === 'platform' ? { platform: d.platform || null, settings: d.settings || null } : null; }
    const a = m && m.areas && m.areas[area]; if (!a) throw new Error('Dieser Bereich ist in der Sicherung nicht enthalten.');
    const s = await bkFetchStr(bid, area, a.chunks), [, h] = await bkHash(s);
    if (h !== a.hash) throw new Error('Prüfsumme stimmt nicht – die Sicherung ist beschädigt.');
    return JSON.parse(s);
  }
  async function bkReload() { D.backups = (await db('GET', 'backups')) || {}; }
  async function bkCleanup() {
    const c = bkCfg(), all = bkSorted(), keep = new Set(all.filter(([k, v]) => v.status === 'complete').slice(0, c.keepMin).map(([k]) => k)); let n = 0;
    for (const [k, v] of all) {
      const old = (v.at || 0) < Date.now() - c.keepDays * DAY, broken = v.status !== 'complete' && (v.at || 0) < Date.now() - 3600000;
      if (keep.has(k) || !(old || broken)) continue;
      try { await db('DELETE', 'backupData/' + k); await db('DELETE', 'backups/' + k); n++; } catch (e) { /* */ }
    }
    if (can('audit_view')) {
      try { const lim = (Date.now() - c.eventDays * DAY).toString(36).padStart(9, '0'), ev = (await db('GET', 'events', undefined, 'orderBy=' + encodeURIComponent('"$key"') + '&endAt=' + encodeURIComponent('"' + lim + '"') + '&limitToFirst=200')) || {};
        for (const k of Object.keys(ev)) await dbTry('DELETE', 'events/' + k); } catch (e) { /* */ }
    }
    if (n) await log('Abgelaufene Sicherungen gelöscht', n + ' Sicherung(en)', 'ok', 'backup');
    return n;
  }
  async function bkAutoCheck() {
    if (UI.bkRunning || !ADM || !can('backups_manage')) return;
    try {
      const last = bkSorted().find(([k, v]) => v.status === 'complete' && (v.kind === 'auto' || v.kind === 'manual'));
      if (last && Date.now() - last[1].at < bkCfg().everyHours * 3600000) { await bkCleanup(); return; }
      UI.bkRunning = true; toast('Automatische Datensicherung läuft …');
      const r = await bkCreate('auto', bkAreasOn(), 'regelmäßige Sicherung');
      await log('Datensicherung erstellt (automatisch)', r.bid + ' · ' + Object.keys(r.areas).length + ' Bereiche · geprüft', 'ok', 'backup');
      toast('✔ Automatische Datensicherung erstellt und geprüft', 'ok'); await bkReload(); await bkCleanup(); await bkReload();
    } catch (e) { if (ADM) log('Datensicherung erstellt (automatisch)', scrub(e.message), e.denied ? 'denied' : 'fail', 'backup'); }
    finally { UI.bkRunning = false; if (ADM && screen === 'home') render(); }
  }
  function bkUnits(path, obj) {
    const d = BK_DEPTH[path] || 1, out = {};
    const walk = (o, pre, lv) => { if (!o || typeof o !== 'object') return; Object.keys(o).forEach(k => { const key = pre ? pre + '/' + k : k; if (lv < d && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) walk(o[k], key, lv + 1); else out[key] = o[k]; }); };
    walk(obj, '', 1); return out;
  }
  const tsOf = v => v && typeof v === 'object' ? Math.max(+v.t || 0, +v.at || 0, +v.updated || 0, +v.lastActive || 0, +v.approvedAt || 0) : 0;
  function rsSchoolsOf(ctx, path, key, val) {
    const kid = c => ((ctx.kidLinks[c] || {}).school), cls = c => ((ctx.classMeta[c] || {}).school), top = key.split('/')[0];
    switch (path) {
      case 'schools': return [top];
      case 'classMeta': return [(val || {}).school || cls(top)];
      case 'classAcl': case 'classes': case 'klassen': return [cls(top)];
      case 'schoolKids': case 'schoolClasses': return [top];
      case 'kidLinks': return [(val || {}).school || kid(top)];
      case 'saves': case 'msaves/plumi-arena': case 'monster': case 'sync': case 'act': case 'cmds': case 'moved': return [kid(top)];
      case 'members': return Object.keys(((val || ctx.members[top] || {}).schools) || {});
      case 'access': return Object.keys((ctx.members[top] || {}).schools || {});
      default: return null;
    }
  }
  const KID_PATHS = ['saves', 'msaves/plumi-arena', 'monster', 'sync', 'act', 'cmds', 'moved', 'kidLinks'];
  const stripR = (v, c) => { if (!v || typeof v !== 'object') return v; const o = Object.assign({}, v); if (c && c.r) o.r = c.r; else delete o.r; return o; };
  async function rsPreview(bid, area, scope, mode) {
    const bk = await bkLoadArea(bid, area), A = BK_AREAS.find(x => x.id === area), meta = (D.backups || {})[bid] || {};
    const cur = {}; for (const p of A.paths) cur[p] = await bkGet(p);
    const both = n => Object.assign({}, (bk && bk[n]) || {}, cur[n] || {});
    const ctx = { kidLinks: Object.assign({}, both('kidLinks'), cur.kidLinks || {}), classMeta: Object.assign({}, both('classMeta')), members: Object.assign({}, both('members')) };
    if (!A.paths.includes('kidLinks')) Object.assign(ctx.kidLinks, (await dbTry('GET', 'kidLinks')) || {});
    if (!A.paths.includes('classMeta')) Object.assign(ctx.classMeta, (await dbTry('GET', 'classMeta')) || {});
    if (!A.paths.includes('members')) Object.assign(ctx.members, (await dbTry('GET', 'members')) || {});
    const P2 = {}, writes = [], schools = {};
    for (const p of A.paths) {
      const b = bkUnits(p, bk ? bk[p] : null), c = bkUnits(p, cur[p]), r = { missing: 0, same: 0, differ: 0, newer: 0, prot: 0, skip: 0, out: 0, onlyCur: 0, list: [] };
      for (const [k, v] of Object.entries(b)) {
        const top = k.split('/')[0], sch = rsSchoolsOf(ctx, p, k, v);
        if (scope.type === 'kid' && !(KID_PATHS.includes(p) && top === scope.id)) { r.out++; continue; }
        if (scope.type === 'school' && !(sch && sch.includes(scope.id))) { r.out++; continue; }
        if ((p === 'members' || p === 'access') && top === ADM.uid) { r.skip++; continue; }
        if (p === 'settings' && (top === 'requireMfa' || top === 'backup')) { r.skip++; continue; }
        const has = Object.prototype.hasOwnProperty.call(c, k) && c[k] !== null, same = has && canon(c[k]) === canon(isSave(p) ? stripR(v, c[k]) : v);
        if (same) { r.same++; continue; }
        const prot = has && p === 'platform' && /^(seasons|passSeries)\//.test(k);
        if (prot) { r.prot++; continue; }
        const newer = has && tsOf(c[k]) > (meta.at || 0);
        if (has && mode !== 'overwrite') { r.differ++; if (newer) r.newer++; continue; }
        if (has) { r.differ++; if (newer) r.newer++; } else r.missing++;
        writes.push({ p, k, v, newer, has }); (sch || ['(plattformweit)']).forEach(s => { schools[s || '(ohne Schule)'] = (schools[s || '(ohne Schule)'] || 0) + 1; });
        if (r.list.length < 12) r.list.push({ k, has, newer });
      }
      Object.keys(c).forEach(k => { if (!Object.prototype.hasOwnProperty.call(b, k)) r.onlyCur++; });
      P2[p] = r;
    }
    return { bid, area, scope, mode, paths: P2, writes, schools, newer: writes.filter(w => w.newer).length, at: meta.at };
  }
  async function rsExecute(pv) {
    const A = BK_AREAS.find(x => x.id === pv.area), label = A.title + ' · ' + (pv.scope.type === 'all' ? 'alles' : pv.scope.type === 'school' ? 'Schule ' + ((D.schools[pv.scope.id] || {}).name || pv.scope.id) : 'Kind ' + fmtCode(pv.scope.id)) + ' · ' + (pv.mode === 'overwrite' ? 'überschreiben' : 'nur ergänzen');
    if (!pv.writes.length) { toast('Es gibt nichts wiederherzustellen.'); return; }
    let audit = null, pre = null, written = 0;
    try {
      pre = await bkCreate('prerestore', [pv.area], 'vor Wiederherstellung aus ' + pv.bid);
      audit = (await db('POST', 'auditLog', { at: TS, by: ADM.uid, email: ADM.email, action: 'Wiederherstellung gestartet', target: scrub(label + ' · Sicherung ' + pv.bid + ' · ' + pv.writes.length + ' Einträge · Vorab-Sicherung ' + pre.bid).slice(0, 160), result: 'ok', kind: 'restore' })).name;
      await db('PUT', 'restoreLock', { by: ADM.uid, until: Date.now() + 15 * 60000, audit, scope: label.slice(0, 120) });
      const rid = Date.now(), byPath = {};
      pv.writes.forEach(w => { const v = isSave(w.p) && w.v && typeof w.v === 'object' ? Object.assign({}, w.v, { r: rid }) : w.v; w.final = v; (byPath[w.p] = byPath[w.p] || []).push(w); });
      for (const [p, list] of Object.entries(byPath)) {
        for (let i = 0; i < list.length; i += 100) { const body = {}; list.slice(i, i + 100).forEach(w => { body[w.k] = w.final; }); await db('PATCH', p, body); written += Object.keys(body).length; }
      }
      const kids = Array.from(new Set(Object.keys(byPath).filter(isSave).reduce((l, p) => l.concat(byPath[p].map(w => w.k)), [])));
      for (const c of kids) { const cm = (await dbTry('GET', 'cmds/' + c)) || {}; await db('PUT', 'cmds/' + c, Object.assign({}, cm, { restore: rid, t: Date.now() })); }
      let bad = 0;
      for (const [p, list] of Object.entries(byPath)) { const now = bkUnits(p, await bkGet(p)); list.forEach(w => { if (canon(now[w.k]) !== canon(w.final)) bad++; }); }
      await dbTry('DELETE', 'restoreLock');
      await log('Wiederherstellung abgeschlossen', label + ' · ' + written + ' geschrieben · Prüfung: ' + (bad ? bad + ' Abweichungen' : 'alles gleich'), bad ? 'fail' : 'ok', 'restore');
      if (bad) reportEvent('restore_fail', 'Prüfung', bad + ' Einträge weichen ab', bad);
      UI.rs = { bid: pv.bid, done: { written, bad, kids: kids.length, pre: pre.bid, label } };
    } catch (e) {
      if (audit) await dbTry('DELETE', 'restoreLock').catch(() => { /* */ });
      await log('Wiederherstellung fehlgeschlagen', label + ' · ' + written + ' geschrieben · ' + scrub(e.message) + (pre ? ' · Vorab-Sicherung ' + pre.bid : ''), e.denied ? 'denied' : 'fail', 'restore');
      reportEvent('restore_fail', A.id, e.message);
      UI.rs = { bid: pv.bid, done: { error: e.denied ? 'Keine Berechtigung (oder eine andere Wiederherstellung läuft gerade).' : e.message, written, pre: pre && pre.bid, label } };
    }
    await bkReload().catch(() => { /* */ }); render();
  }

  /* ---------- Einstellungen ---------- */
  function viewSettings() {
    if (!D) return { title: 'Einstellungen', body: loadingBox() };
    let h = '';
    if (can('settings_global')) { const req = !!(ADM.settings && ADM.settings.requireMfa);
      h += panel('Zwei-Faktor-Pflicht für Plattformadministratoren', '<div class="vw-row"><div class="vw-rt"><b>' + (req ? 'Pflicht ist an' : 'Pflicht ist aus') + '</b><span>Bei „an“ lassen die Datenbankregeln Administratoren nur noch mit zweitem Faktor zu. Einschalten kannst du sie, wenn du selbst mit Code angemeldet bist.</span></div>' + sw(req, 'reqMfa', '', !ADM.mfa && !req, 'Zwei-Faktor-Pflicht') + '</div>'); }
    if (can('backups_manage')) { const c = bkCfg();
      h += panel('Datensicherung', '<div class="vw-form"><label>Abstand automatischer Sicherungen (Stunden, 6–168)<input class="tinput" type="number" id="bkEvery" min="6" max="168" value="' + c.everyHours + '"></label><label>Aufbewahrung (Tage, 7–3650)<input class="tinput" type="number" id="bkKeep" min="7" max="3650" value="' + c.keepDays + '"></label><label>Immer behalten: jüngste Sicherungen (3–100)<input class="tinput" type="number" id="bkMin" min="3" max="100" value="' + c.keepMin + '"></label><label>Geräte-Ereignisse aufbewahren (Tage, 30–3650)<input class="tinput" type="number" id="bkEvt" min="30" max="3650" value="' + c.eventDays + '"></label></div>'
        + '<h4>Gesicherte Bereiche</h4><div class="vw-checks" style="max-height:none">' + BK_AREAS.map(A => '<label><input type="checkbox" data-bka="' + A.id + '"' + (bkAreasOn().includes(A.id) ? ' checked' : '') + '>' + esc(A.title) + '</label>').join('') + '</div><div class="tbtnrow"><button class="tbtn primary" data-a="bkCfgSave">Speichern</button></div>'); }
    if (can('roles_manage') || can('users_view')) h += rolesHTML();
    if (can('data_export')) h += panel('Daten exportieren', '<p class="small">Konten, Rollen, Schulen und Plattform-Einstellungen als JSON-Datei. Spielstände und Klassendaten sind nicht enthalten.</p><div class="tbtnrow"><button class="tbtn" data-a="export">' + ic('download') + 'Export herunterladen</button></div>');
    return { title: 'System', body: systemReiter() + (h || panel('', '<p class="vw-muted">Keine Einstellungen für dein Konto.</p>')) };
  }
  function rolesHTML() {
    const roles = ADM.roles || {}, ids = Object.keys(roles), edit = can('roles_manage');
    const head = '<tr><th>Recht</th><th>' + ADMIN_TITLE + '</th>' + ids.map(r => '<th>' + esc(roleTitle(r, roles)) + '</th>').join('') + '</tr>';
    let last = '';
    const rows = PERMS.map(([p, t, gn]) => { const hd = gn !== last ? '<tr><th colspan="' + (ids.length + 2) + '" style="text-align:left">' + esc(gn) + '</th></tr>' : ''; last = gn;
      return hd + '<tr><td>' + esc(t) + '</td><td>' + ic('check') + '</td>' + ids.map(r => '<td>' + (edit ? '<input type="checkbox" data-rp="' + esc(r) + '|' + p + '"' + (roles[r].perms && roles[r].perms[p] ? ' checked' : '') + '>' : (roles[r].perms && roles[r].perms[p] ? ic('check') : '–')) + '</td>').join('') + '</tr>'; }).join('');
    return panel('Rollen und Rechte', '<p class="small">Jedes Konto hat eine Rolle. „' + ADMIN_TITLE + '“ hat immer alle Rechte; „Lehrkraft“ darf eigene Klassen absichern. Weitere Rollen brauchst du nur, wenn andere Personen Teile der Verwaltung übernehmen sollen.</p>'
      + '<details' + (UI.rolesOpen ? ' open' : '') + ' id="rolesDet"><summary class="tbtn ghost" style="display:inline-flex">' + ic('table') + 'Rechte-Tabelle anzeigen</summary><div class="tablewrap" style="margin-top:10px"><table class="ttable vw-table">' + head + rows + '</table></div>'
      + (edit ? '<div class="tbtnrow"><button class="tbtn primary" data-a="rolesSave">Rollen speichern</button><button class="tbtn" data-a="roleNewDlg">' + ic('plus') + 'Neue Rolle</button></div>' : '') + '</details>');
  }

  /* ---------- Mein Konto ---------- */
  function viewMe() {
    const mine = Object.keys(ADM.perms || {}).filter(p => PERMS.some(x => x[0] === p)), adm = isAdminUser() || ichSV();
    const zugang = panel('Mein Zugang', '<ul class="vw-stat"><li>' + ic('person') + 'E-Mail<span class="vw-right">' + esc(ADM.email) + '</span></li><li>' + ic('shield') + 'Rolle<span class="vw-right">' + esc(roleTitle(ADM.acc && ADM.acc.role, ADM.roles)) + '</span></li>' + (adm ? '<li>' + ic('key') + 'Rechte<span class="vw-right">' + (ADM.acc && ADM.acc.role === ADMIN_ROLE ? 'alle' : mine.length) + '</span></li>' : '') + (ADM.me && ADM.me.schools ? '<li>' + ic('organization') + 'Schule<span class="vw-right">' + esc(Object.keys(ADM.me.schools).map(s => schoolNorm(D && D.schools[s] || {}).name || s).join(', ')) + '</span></li>' : '') + '</ul>');
    // Zwei-Faktor nur für Konten mit Verwaltungsrechten – Lehrkräfte brauchen das nicht
    let h = adm ? '<div class="vw-2">' + panel('Zwei-Faktor-Anmeldung', mfaEnrollHTML()) + zugang + '</div>' : zugang;
    h += panel('Passwort', '<p class="small">Du bekommst einen Link per E-Mail und legst auf einer gesicherten Seite ein neues Passwort fest.</p><div class="tbtnrow"><button class="tbtn" data-a="pwMail">' + ic('mail') + 'Link zum Ändern senden</button></div>');
    h += panel('Sitzungen', '<p class="small">Nach 15 Minuten ohne Aktivität wirst du abgemeldet, spätestens nach 12 Stunden muss jede Sitzung neu angemeldet werden.</p><div class="tbtnrow"><button class="tbtn" data-a="logout">' + ic('sign-out') + 'Abmelden</button><button class="tbtn danger" data-a="logoutAll">Überall abmelden (alle Geräte)</button></div>');
    return { title: 'Mein Konto', body: h };
  }
  /* =====================================================================
     Aktionen
     ===================================================================== */
  async function action(a, el) {
    if (ADM && screen === 'home') touch();
    const ds = (el && el.dataset) || {};
    try {
      switch (a) {
        // Anmeldung
        case 'showLogin': end(); break;
        case 'showReset': screen = 'reset'; render(); break;
        case 'showRegister': screen = 'register'; render(); break;
        case 'loginDo': { const e = $('#aEmail').value.trim(), p = $('#aPw').value; if (!e || !p) { toast('Bitte E-Mail-Adresse und Passwort eingeben.', 'warn'); return; } busy(el, true); await login(e, p); busy(el, false); break; }
        case 'mfaDo': { const c = $('#aCode').value.replace(/\D/g, ''); if (c.length < 6) { toast('Bitte den 6-stelligen Code eingeben.', 'warn'); return; } await mfaFinish(c); break; }
        case 'resetDo': { const e = $('#aEmail').value.trim(); if (!validEmail(e)) { toast('Bitte eine gültige E-Mail-Adresse eingeben.', 'warn'); return; }
          try { await authPost('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: e }); } catch (err) { if (/fetch|network/i.test(err.message)) { toast(authErr(err.message), 'warn'); return; } }
          end('Falls es zu dieser Adresse ein Konto gibt, ist jetzt eine E-Mail mit dem Link unterwegs.'); break; }
        case 'registerDo': { const e = $('#aEmail').value.trim().toLowerCase(), p = $('#aPw').value, p2 = $('#aPw2').value;
          if (!validEmail(e)) { toast('Bitte eine gültige E-Mail-Adresse eingeben.', 'warn'); return; } if (p.length < 12) { toast('Das Passwort braucht mindestens 12 Zeichen.', 'warn'); return; } if (p !== p2) { toast('Die Passwörter sind nicht gleich.', 'warn'); return; }
          try { const r = await authPost('accounts:signUp', { email: e, password: p, returnSecureToken: true }); await authPost('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: r.idToken }); }
          catch (err) { toast(authErr(err.message), 'warn'); return; }
          end('Konto erstellt. Bitte bestätige den Link in deiner E-Mail und melde dich dann an.'); break; }
        case 'resendVerify': try { await authPost('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: ADM.idToken }); toast('✔ Link gesendet', 'ok'); } catch (err) { toast(authErr(err.message), 'warn'); } break;
        case 'logout': confirmBox('Abmelden?', 'Möchtest du dich wirklich abmelden?', 'Abmelden', async () => { if (ADM && ADM.me) await log('Abmeldung'); end('Abgemeldet.'); try { const v = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); if (v && v.lehrkraft) sessionStorage.removeItem('pf_kind'); } catch (e) { /* */ } }); break;
        case 'logoutAll': confirmBox('Überall abmelden?', 'Alle Sitzungen deines Kontos werden sofort ungültig – auf allen Geräten, auch auf diesem.', 'Überall abmelden', async () => {
          try { await log('Alle eigenen Sitzungen beendet'); await db('PUT', 'members/' + ADM.uid + '/validAfter', TS); } catch (e) { /* */ } end('Alle Sitzungen wurden beendet. Bitte neu anmelden.'); }, true); break;
        case 'refresh': UI.logMore = null; await loadData(); toast('✔ Aktualisiert', 'ok'); break;
        case 'statsOne': { const btn = el; btn.disabled = true; try { const r = await schulZahlen(ds.sid); toast('✔ ' + n1(r.aktiv, 'Kind', 'Kinder') + ' im letzten Monat aktiv', 'ok'); } catch (e) { denied(e); } render(); break; }
        case 'statsAll': { if (UI.statsLauf) return; const ids = Object.keys(D.schools).filter(x => !D.schools[x].test); let n = 0, f = 0;
          for (const sid of ids) { UI.statsLauf = (++n) + ' von ' + ids.length; render(); try { await schulZahlen(sid); } catch (e) { f++; } }
          UI.statsLauf = null; render(); toast(f ? '⚠ ' + f + ' Schulen konnten nicht ermittelt werden' : '✔ Aktivität aller Schulen ermittelt', f ? 'warn' : 'ok'); break; }
        // Zwei-Faktor
        case 'mfaStart': await fresh(); { const r = await authPost('accounts/mfaEnrollment:start', { idToken: ADM.idToken, totpEnrollmentInfo: {} }, 'v2'), s = r.totpSessionInfo || {};
          ADM.enroll = { secret: s.sharedSecretKey, session: s.sessionInfo, digits: s.verificationCodeLength || 6, period: s.periodSec || 30, alg: s.hashingAlgorithm || 'SHA1' }; render(); } break;
        case 'mfaCancel': if (ADM) ADM.enroll = null; render(); break;
        case 'mfaReset': confirmBox('Zwei-Faktor neu einrichten?', 'Der bisherige Eintrag in deiner Authenticator-App funktioniert danach nicht mehr. Schließe die Einrichtung direkt ab.', 'Neu einrichten', async () => {
          try {
            await fresh();
            const lk = await authPost('accounts:lookup', { idToken: ADM.idToken }), infos = (lk.users && lk.users[0] && lk.users[0].mfaInfo) || [];
            const mi = infos.find(x => x.totpInfo) || infos[0];
            await log('Zwei-Faktor neu eingerichtet (alter Faktor entfernt)');
            try { await db('DELETE', 'members/' + ADM.uid + '/mfa'); } catch (e) { /* */ }
            if (mi) { const w = await authPost('accounts/mfaEnrollment:withdraw', { idToken: ADM.idToken, mfaEnrollmentId: mi.mfaEnrollmentId }, 'v2'); if (w.idToken) setTokens(w.idToken, w.refreshToken); }
            if (ADM.me) ADM.me.mfa = false; ADM.mfa = false;
            const r = await authPost('accounts/mfaEnrollment:start', { idToken: ADM.idToken, totpEnrollmentInfo: {} }, 'v2'), s2 = r.totpSessionInfo || {};
            ADM.enroll = { secret: s2.sharedSecretKey, session: s2.sessionInfo, digits: s2.verificationCodeLength || 6, period: s2.periodSec || 30, alg: s2.hashingAlgorithm || 'SHA1' }; render();
          } catch (e) { const m = String(e.message || ''); toast(/RECENT|TOO_OLD|LOGIN_AGAIN/.test(m) ? 'Bitte kurz ab- und wieder anmelden und es direkt danach noch einmal versuchen.' : authErr(m), 'warn'); }
        }); break;
        case 'mfaConfirm': { const c = (($('#aEnrollCode') || {}).value || '').replace(/\D/g, ''); if (c.length < 6) { toast('Bitte den Code aus der App eingeben.', 'warn'); return; }
          try { await authPost('accounts/mfaEnrollment:finalize', { idToken: ADM.idToken, displayName: 'Authenticator-App', totpVerificationInfo: { sessionInfo: ADM.enroll.session, verificationCode: c } }, 'v2'); }
          catch (e) { toast(authErr(e.message), 'warn'); return; }
          if (screen === 'home') await log('Zwei-Faktor eingerichtet');
          end('Zwei-Faktor ist eingerichtet ✔ Bitte melde dich neu an – ab jetzt mit Code.'); break; }
        case 'pwMail': try { await authPost('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: ADM.email }); await log('Passwort-Link angefordert'); toast('✔ Link gesendet – schau in dein Postfach.', 'ok'); } catch (e) { toast(authErr(e.message), 'warn'); } break;
        case 'reqMfa': { const on = !(ADM.settings && ADM.settings.requireMfa); if (on && !ADM.mfa) { toast('Melde dich zuerst mit Zwei-Faktor an.', 'warn'); return; }
          confirmBox(on ? 'Zwei-Faktor-Pflicht einschalten?' : 'Zwei-Faktor-Pflicht ausschalten?', on ? 'Administratoren ohne zweiten Faktor kommen danach nicht mehr an Verwaltungsdaten.' : 'Administratoren können sich dann auch ohne Code anmelden.', on ? 'Einschalten' : 'Ausschalten', () => act(on ? 'Zwei-Faktor-Pflicht eingeschaltet' : 'Zwei-Faktor-Pflicht ausgeschaltet', '', () => db('PUT', 'settings/requireMfa', on)), !on); break; }
        // Konten
        case 'accTab': location.hash = ds.k === 'einladungen' ? '#/konten/einladungen' : '#/konten'; break;
        case 'acct': accountDlg(ds.uid); break;
        case 'inviteDlg': inviteDlg(ds.sid); break;
        case 'approveQuick': await approve(ds.uid); break;
        case 'uninvite': { const v = D.invites[ds.key], k = ds.key; confirmBox('Einladung zurückziehen?', esc(v ? v.email : k) + ' kann sich mit dieser Einladung dann nicht mehr anmelden.', 'Zurückziehen', () => act('Einladung zurückgezogen', v ? v.email : k, () => db('DELETE', 'invites/' + k)), true); break; }
        // Schulen
        case 'schoolNewDlg': { const md = modal('<h2>Schule anlegen</h2>' + schoolForm({ land: 'Deutschland' }) + '<div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Anlegen</button></div>', {
          ok: async x => { const r = readSchoolForm({}, x.el); if (r.err) { toast(r.err, 'warn'); return; } const doc = r.doc;
            if (Object.values(D.schools).some(s => String(s.name).toLowerCase() === doc.name.toLowerCase() && String(s.plz || '') === doc.plz)) { toast('Diese Schule gibt es schon.', 'warn'); return; }
            x.close(); const sid = 's' + Date.now().toString(36) + newCode().slice(0, 4).toLowerCase();
            if (await act('Schule angelegt', doc.name + ', ' + doc.plz + ' ' + doc.ort + ' · Lizenz bis ' + (doc.lic && doc.lic.until ? fmtD(doc.lic.until) : '–') + ' (' + sid + ')', async () => { await db('PUT', 'schools/' + sid, doc); D.schools[sid] = doc; await syncIndex(sid); })) location.hash = '#/schulen/' + sid; } });
          wireSchoolForm(md.el); break; }
        case 'schoolEdit': UI.schoolEdit = ds.sid; render(); break;
        case 'schoolCancel': UI.schoolEdit = null; render(); break;
        case 'schoolSave': { const sid = ds.sid, old = D.schools[sid], r = readSchoolForm(old, $('#sfRoot')); if (r.err) { toast(r.err, 'warn'); return; } const doc = r.doc;
          const ch = []; if (doc.name !== old.name) ch.push('Name'); if (['strasse', 'plz', 'ort', 'land', 'bundesland'].some(k => (doc[k] || '') !== (old[k] || ''))) ch.push('Adresse'); if (!!doc.test !== !!old.test) ch.push(doc.test ? 'Testschule' : 'keine Testschule');
          const lu = (doc.lic || {}).until, ou = (old.lic || {}).until; if (lu !== ou) ch.push('Lizenz bis ' + (lu ? fmtD(lu) : '–')); if (((doc.lic || {}).stand || '') !== ((old.lic || {}).stand || '')) ch.push('Lizenz-Verlängerung: ' + (LIC_STAND.find(x => x[0] === ((doc.lic || {}).stand || '')) || ['', ''])[1]); if (((doc.lic || {}).note || '') !== ((old.lic || {}).note || '')) ch.push('Lizenz-Notiz');
          if (!ch.length) { UI.schoolEdit = null; render(); toast('Keine Änderung.'); return; }
          UI.schoolEdit = null;
          await act((ch.some(c => /Lizenz/.test(c)) ? 'Lizenz geändert' : 'Schule geändert'), doc.name + ': ' + ch.join(', '), async () => { await db('PUT', 'schools/' + sid, doc); D.schools[sid] = doc; await syncIndex(sid); }); break; }
        case 'schoolDel': { const sid = ds.sid, n = (D.schools[sid] || {}).name || sid;
          // Sicherheitsprüfung (ohne Anzeige): keine Klassen und keine Kinder an dieser Schule
          const [cm, kl] = await Promise.all([dbTry('GET', 'classMeta'), dbTry('GET', 'kidLinks')]);
          if (Object.values(cm || {}).some(c => c && c.school === sid) || Object.values(kl || {}).some(k => k && k.school === sid)) { toast('Die Schule hat noch Klassen oder Kinder und kann nicht entfernt werden.', 'warn'); return; }
          confirmBox('Schule entfernen?', esc(n) + ' wird aus der Liste entfernt.', 'Entfernen', async () => { if (await act('Schule entfernt', n, async () => { await dbTry('DELETE', 'schoolIndex/' + sid); await db('DELETE', 'schools/' + sid); })) location.hash = '#/schulen'; }, true); break; }
        // Kinder-Codes
        case 'svUmstellen': { const L0 = altSV(); confirmBox('Schul-Verwaltungen umstellen?', n1(L0.length, 'Konto', 'Konten') + ' mit der alten Rolle: ' + L0.map(u => esc(memberName(u))).join(', ') + '.<br><br>Danach ist jede Person an den Schulen Schul-Verwaltung, an denen sie bisher war. Unter „Konten“ legst du dann je Schule fest, wo genau. Klassen, Kinder und Spielstände ändern sich nicht.', 'Umstellen',
            () => act('Schul-Verwaltungen auf Rolle je Schule umgestellt', L0.map(memberName).join(', '), async () => { for (const u of L0) await svUmstellen(u); })); break; }
        case 'meEintragen': { const sid = ds.sid, sx = D.schools[sid]; if (!sx) return; const me0 = D.members[ADM.uid] || {};
          if (await act('Mich an der Schule eingetragen (Schul-Verwaltung)', sx.name || sid, async () => {
            await db('PUT', 'members/' + ADM.uid + '/schools/' + sid, true); me0.schools = Object.assign({}, me0.schools, { [sid]: true });
            const cur = (D.st[sid] || {})[ADM.uid], doc = Object.assign({ name: String(me0.name || ADM.email).slice(0, 80), email: ADM.email, status: 'active', at: (cur && cur.at) || TS }, cur || {}, { role: SCHOOL_ADMIN, status: 'active', betrieb: true });
            await db('PUT', 'schoolTeachers/' + sid + '/' + ADM.uid, doc); (D.st[sid] = D.st[sid] || {})[ADM.uid] = doc;
          })) toast('✔ Eingetragen. Auf der Lernplattform kannst du jetzt an „' + (sx.name || sid) + '“ Klassen anlegen.', 'ok');
          break; }
        case 'tmAdd': { const c = normCode($('#tmCode').value); if (!validCode(c)) { toast('Der Code hat 8 Zeichen (ohne I, O, 0, 1).', 'warn'); return; }
          // nur Kinder aus Testschulen: ein echtes Kind bekäme sonst die ganze Sammlung
          let kl = null; try { kl = await dbTry('GET', 'kidLinks/' + c); } catch (e) { kl = null; }
          const ksid = kl && kl.school, ks = ksid && D.schools[ksid];
          if (!ks) { toast('Diesen Code gibt es nicht oder er gehört zu keiner Schule. Lege das Kind zuerst in deiner Testklasse an.', 'warn'); return; }
          if (!ks.test) { toast('Das Kind gehört zu „' + (ks.name || ksid) + '“ – das ist keine Testschule. Testkinder nur aus Testschulen.', 'warn'); return; }
          if (await act('Testmodus eingeschaltet', fmtCode(c), () => db('PATCH', 'test/' + c, { an: true, t: TS, by: ADM.uid }), { noReload: true })) testNeu(); break; }
        case 'tmToggle': { const c = ds.code, v = (UI.test || {})[c] || {};
          if (await act(v.an ? 'Testmodus ausgeschaltet' : 'Testmodus eingeschaltet', fmtCode(c), () => db('PATCH', 'test/' + c, { an: !v.an, t: TS, by: ADM.uid }), { noReload: true })) testNeu(); break; }
        case 'tmReset': { const c = ds.code;
          confirmBox('Testkind zurücksetzen?', 'Alles von <b>' + fmtCode(c) + '</b> wird gelöscht: Spielstände, Monster, Sammlung, Coins, Pizzeria, Pass und Runden. Der Testmodus bleibt eingeschaltet. Das lässt sich nicht rückgängig machen.', 'Zurücksetzen', async () => {
            if (await act('Testkind zurückgesetzt', fmtCode(c), async () => { for (const p of TEST_PFADE(c)) { try { await db('DELETE', p); } catch (e) { if (!e.denied) throw e; } } await db('PATCH', 'test/' + c, { reset: TS }); }, { noReload: true })) testNeu(); }, true);
          break; }
        case 'tmDel': { const c = ds.code;
          confirmBox('Testkind entfernen?', '<b>' + fmtCode(c) + '</b> ist danach wieder ein normales Kind. Was es im Testmodus bekommen hat, bleibt in seinem Spielstand. Setze es vorher zurück, wenn es neu anfangen soll.', 'Entfernen', async () => {
            if (await act('Testkind entfernt', fmtCode(c), () => db('DELETE', 'test/' + c), { noReload: true })) testNeu(); }, true);
          break; }
        case 'kidFind': { const c = normCode($('#kidCode').value); if (!validCode(c)) { toast('Der Code hat 8 Zeichen (ohne I, O, 0, 1).', 'warn'); return; }
          const [l, ex] = await Promise.all([db('GET', 'kidLinks/' + c), dbTry('GET', 'saves/' + c, undefined, 'shallow=true')]);
          UI.kid = { code: c, link: l, exists: ex !== null && ex !== undefined }; render(); break; }
        case 'kidDelete': { const c = UI.kid.code, sid = (UI.kid.link || {}).school;
          confirmBox('Kind komplett löschen?', 'Alles zum Code ' + fmtCode(c) + ' wird sofort und endgültig gelöscht.', 'Endgültig löschen', async () => {
            const w = { ['moved/' + c]: true };
            ['saves', 'act', 'sync', 'cmds', 'msaves/plumi-arena', 'monster', 'kidLinks'].forEach(p => { w[p + '/' + c] = null; });
            if (sid) w['schoolKids/' + sid + '/' + c] = null;
            if (await act('Kind vollständig gelöscht', fmtCode(c), () => db('PATCH', '', w))) { UI.kid = null; UI.kidSuche = c; render(); }
          }, true); break; }
        case 'kidSchool': { const c = UI.kid.code, sid = pickVal($('#kNewSchool'))[0]; if (!sid) { toast('Bitte die Schule wählen.', 'warn'); return; } await act('Kind einer Schule zugeordnet', fmtCode(c) + ' → ' + ((D.schools[sid] || {}).name || sid), () => db('PUT', 'kidLinks/' + c, { school: sid })); await refreshKid(); break; }
        case 'kidMove': { const c = UI.kid.code, sid = pickVal($('#kNewSchool'))[0]; if (!sid) { toast('Bitte die neue Schule wählen.', 'warn'); return; } if (sid === (UI.kid.link || {}).school) { toast('Das ist die bisherige Schule.', 'warn'); return; } const sn = (D.schools[sid] || {}).name || sid;
          confirmBox('Schule wechseln?', 'Das Kind bekommt einen neuen Code für ' + esc(sn) + '. Der alte Code ' + fmtCode(c) + ' wird gesperrt. Gib dem Kind und der neuen Lehrkraft danach den neuen Code.', 'Wechsel durchführen', async () => { let nc = null;
            await act('Schulwechsel eines Kindes', fmtCode(c) + ' → ' + sn, async () => { nc = await kidMove(c, sid); });
            if (nc) { UI.kid = { code: nc, link: { school: sid }, exists: true }; render(); modal('<h2>Neuer Code</h2><p>Der neue Spielstand-Code für ' + esc(sn) + ':</p><p style="font-size:28px" class="vw-code">' + fmtCode(nc) + '</p><p class="small">Gib ihn der neuen Schule. Die Lehrkraft trägt das Kind mit diesem Code in ihre Klasse ein, das Kind meldet sich damit an.</p><div class="mbtns"><button class="btn" data-m="close">Fertig</button></div>'); } }, true); break; }
        // Spiele und Betrieb
        case 'pauseToggle': { const cur = sysCfg(), v = { notice: cur.notice || '', paused: !cur.paused };
          if (v.paused) confirmBox('Alle Spiele pausieren?', 'Kinder können dann keine Runden mehr starten, bis du die Pause aufhebst.', 'Pausieren', () => act('Plattform pausiert', v.notice, () => db('PUT', 'platform/config/system', v)), true);
          else await act('Pause aufgehoben', '', () => db('PUT', 'platform/config/system', v)); break; }
        case 'noticeSave': { const cur = sysCfg(), v = { notice: $('#sysNotice').value.trim().slice(0, 200), paused: !!cur.paused }; if (v.notice === (cur.notice || '')) { toast('Keine Änderung.'); return; }
          await act('Hinweis für alle Kinder geändert', '„' + v.notice + '“', () => db('PUT', 'platform/config/system', v)); break; }
        case 'gameToggle': { const r = gameRows().find(x => x.k.id === ds.g); if (!r) return; const on = !r.on, ti = r.g.title || r.k.titel;
          if (r.has) await act(on ? 'Spiel aktiviert' : 'Spiel deaktiviert', ti, () => db('PUT', 'platform/games/' + r.k.id + '/active', on));
          else if (r.k.id === 'mudi-arena') toast('Das MuDiverse ist noch nicht in der Cloud angelegt. Öffne „Inhalte im MuDiverse“ und übernimm dort die Standardinhalte.', 'warn');
          else await act(on ? 'Spiel aktiviert' : 'Spiel deaktiviert', ti, () => db('PUT', 'platform/games/' + r.k.id, { title: String(r.k.titel).slice(0, 60), active: on, status: 'live', order: r.i + 1 }));
          break; }
        case 'univToggle': { const u = ds.u, x = (D.plat.universes || {})[u]; if (!x) return; const on = x.active === false; await act(on ? 'Universum aktiviert' : 'Universum deaktiviert', x.title, () => db('PUT', 'platform/universes/' + u + '/active', on)); break; }
        // Sicherheit
        case 'secTab': location.hash = '#/sicherheit/' + ds.k; break;
        case 'bkNow': if (UI.bkRunning) return; UI.bkRunning = true; render();
          try { const r = await bkCreate('manual', bkAreasOn(), 'von Hand'); await log('Datensicherung erstellt (von Hand)', r.bid + ' · ' + Object.keys(r.areas).length + ' Bereiche · geprüft', 'ok', 'backup'); toast('✔ Sicherung erstellt und geprüft', 'ok'); }
          catch (e) { await log('Datensicherung erstellt (von Hand)', scrub(e.message), e.denied ? 'denied' : 'fail', 'backup'); if (window.ZFehler) ZFehler.toast(e); else toast('⚠ Sicherung fehlgeschlagen: ' + e.message, 'warn'); }
          UI.bkRunning = false; await bkReload().catch(() => { /* */ }); render(); break;
        case 'bkCheck': { const S = UI.rs, v = D.backups[S.bid], out = []; let ok = true; $('#bkCheckOut').innerHTML = '<p class="small">' + ic('hourglass') + ' Prüfe …</p>';
          for (const ar of (v.areas ? Object.keys(v.areas) : ['platform'])) {
            try { const d = await bkLoadArea(S.bid, ar), n = Object.entries(d || {}).map(([p, x]) => p + ': ' + (x && typeof x === 'object' ? Object.keys(x).length : 0)).join(' · '), exp = (v.areas || {})[ar];
              const cntOk = !exp || Object.entries(exp.counts || {}).every(([ck, c]) => { const x = d[countPath(ck)]; return (x && typeof x === 'object' ? Object.keys(x).length : 0) === c; }); if (!cntOk) ok = false;
              out.push('<li>' + (cntOk ? tag('ok', 'ok') : tag('warn', 'Abweichung')) + ' ' + esc((BK_AREAS.find(y => y.id === ar) || { title: ar }).title) + ' <span class="vw-muted">(' + esc(n) + ')</span></li>'); }
            catch (e) { ok = false; out.push('<li>' + tag('bad', 'Fehler') + ' ' + esc(ar) + ': ' + esc(e.message) + '</li>'); } }
          S.check = note(ok ? '<b>Die Sicherung ist vollständig und wiederherstellbar.</b> Prüfsummen stimmen, alle Teile sind lesbar.' : '<b>Die Sicherung ist nicht vollständig wiederherstellbar.</b>', ok ? '' : 'warn') + '<ul class="tlist small">' + out.join('') + '</ul>';
          await log('Sicherung geprüft (Probe-Wiederherstellung)', S.bid, ok ? 'ok' : 'fail', 'backup'); if (!ok) reportEvent('backup_fail', 'Prüfung', S.bid); render(); break; }
        case 'bkDownload': { const bid = UI.rs.bid, v = D.backups[bid], o = { meta: v, data: {} }; for (const ar of (v.areas ? Object.keys(v.areas) : [])) o.data[ar] = await bkLoadArea(bid, ar); if (v.data) o.data.legacy = JSON.parse(v.data);
          download('Zahlorama-Sicherung_' + bid + '.json', o); await log('Datenexport: Sicherung heruntergeladen', bid, 'ok', 'export'); break; }
        case 'rsPreview': { const S = UI.rs, area = $('#rsArea').value, sv = $('#rsScope').value, mode = $('#rsMode').value, kid = normCode($('#rsKid').value);
          if (sv === 'kid' && !validCode(kid)) { toast('Bitte einen gültigen Kind-Code eingeben.', 'warn'); return; }
          const scope = sv === 'all' ? { type: 'all' } : sv === 'kid' ? { type: 'kid', id: kid } : { type: 'school', id: sv.slice(7) };
          Object.assign(S, { area, scopeV: sv, mode, kid, pv: null }); toast('Vorschau wird berechnet …');
          try { S.pv = await rsPreview(S.bid, area, scope, mode); } catch (e) { if (window.ZFehler) ZFehler.toast(e); else toast('⚠ ' + (e.denied ? 'Keine Berechtigung.' : e.message), 'warn'); }
          render(); break; }
        case 'rsGo': { const pv = UI.rs && UI.rs.pv; if (!pv) return;
          if (pv.newer && ((($('#rsConfirm') || {}).value || '').trim() !== 'ÜBERSCHREIBEN')) { toast('Bitte zum Bestätigen ÜBERSCHREIBEN eintippen.', 'warn'); return; }
          confirmBox('Wirklich wiederherstellen?', '<b>' + pv.writes.length + '</b> Einträge werden aus der Sicherung vom ' + fmtDT(pv.at) + ' geschrieben' + (pv.newer ? ', davon <b>' + pv.newer + ' mit neueren Daten</b>' : '') + '. Vorher wird der aktuelle Stand gesichert.', 'Wiederherstellen', async () => { toast('Wiederherstellung läuft …'); await rsExecute(pv); }, !!pv.newer || pv.mode === 'overwrite'); break; }
        case 'rsClose': UI.rs = null; location.hash = '#/sicherheit'; render(); break;
        case 'logFilter': UI.logF = { kind: $('#lgKind').value, result: $('#lgRes').value, q: $('#lgQ').value.trim() }; render(); break;
        case 'logOlder': { const all = Object.keys(Object.assign({}, D.log, UI.logMore || {})).sort(), first = all[0]; if (!first) return;
          const v = (await db('GET', 'auditLog', undefined, keyQ(200, first))) || {};
          UI.logMore = Object.assign(UI.logMore || {}, v); if (Object.keys(v).length <= 1) toast('Keine älteren Einträge.'); render(); break; }
        // Einstellungen
        case 'bkCfgSave': { const v = { everyHours: Math.round(+$('#bkEvery').value), keepDays: Math.round(+$('#bkKeep').value), keepMin: Math.round(+$('#bkMin').value), eventDays: Math.round(+$('#bkEvt').value), areas: {} };
          if (!(v.everyHours >= 6 && v.everyHours <= 168 && v.keepDays >= 7 && v.keepDays <= 3650 && v.keepMin >= 3 && v.keepMin <= 100 && v.eventDays >= 30 && v.eventDays <= 3650)) { toast('Bitte die Grenzen beachten.', 'warn'); return; }
          $$('[data-bka]').forEach(c => { v.areas[c.dataset.bka] = c.checked; });
          const old = bkCfg(); await act('Sicherungs-Einstellungen geändert', 'alle ' + old.everyHours + ' → ' + v.everyHours + ' h · Aufbewahrung ' + old.keepDays + ' → ' + v.keepDays + ' Tage · mind. ' + v.keepMin + ' · Ereignisse ' + v.eventDays + ' Tage · Bereiche: ' + Object.values(v.areas).filter(Boolean).length, () => db('PUT', 'settings/backup', v)); break; }
        case 'rolesSave': { const roles = JSON.parse(JSON.stringify(ADM.roles)); Object.keys(roles).forEach(r => { roles[r].perms = {}; });
          $$('[data-rp]').forEach(c => { const [r, p] = c.dataset.rp.split('|'); if (c.checked) roles[r].perms[p] = true; });
          UI.rolesOpen = true;
          await act('Rollen geändert', Object.keys(roles).join(', '), async () => { for (const r of Object.keys(roles)) await db('PUT', 'roles/' + r, { title: roles[r].title, builtin: !!roles[r].builtin, perms: Object.keys(roles[r].perms).length ? roles[r].perms : null }); }); break; }
        case 'roleNewDlg': modal('<h2>Neue Rolle</h2><p class="small">Eine neue Rolle hat zunächst keine Rechte. Du legst sie danach in der Tabelle fest.</p><label>Bezeichnung (z. B. Schul-Verwaltung)<input id="rnTitle" class="tinput" maxlength="60" autocomplete="off"></label><div class="mbtns"><button class="btn ghost" data-m="close">Abbrechen</button><button class="btn" data-m="ok">Anlegen</button></div>', {
          ok: async x => { const title = $('#rnTitle', x.el).value.trim(); if (!title) { toast('Bitte eine Bezeichnung eingeben.', 'warn'); return; }
            let id = title.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+(.)?/g, (m, c) => c ? c.toUpperCase() : '').replace(/^[^a-z]+/, '').slice(0, 30);
            if (!/^[a-z][a-zA-Z0-9]{1,30}$/.test(id) || id === ADMIN_ROLE || ADM.roles[id]) id = 'rolle' + Date.now().toString(36);
            x.close(); UI.rolesOpen = true; await act('Rolle angelegt', title, () => db('PUT', 'roles/' + id, { title, builtin: false })); } }); break;
        case 'export': { const [members, access, roles, schools, platform, settings] = await Promise.all(['members', 'access', 'roles', 'schools', 'platform', 'settings'].map(p => db('GET', p)));
          download('Zahlorama-Export_' + todayStr() + '.json', { exportedAt: new Date().toISOString(), by: ADM.email, members, access, roles, schools, platform, settings }); await log('Daten exportiert', 'Konten, Rollen, Schulen, Plattform'); break; }
      }
    } catch (e) { if (e && e.message && /NO_SESSION|SESSION_MAX/.test(e.message)) return; denied(e); }
  }
  async function refreshKid() { if (!UI.kid) return; const c = UI.kid.code; try { const l = await db('GET', 'kidLinks/' + c); UI.kid.link = l; render(); } catch (e) { /* */ } }
  function busy(btn, on) { if (!btn || btn.tagName !== 'BUTTON') return; btn.disabled = on; if (on) { btn.dataset.t = btn.innerHTML; btn.innerHTML = ic('hourglass') + '<span>Bitte warten …</span>'; } else if (btn.dataset.t) btn.innerHTML = btn.dataset.t; }

  /* ---------- Ereignisse ---------- */
  document.addEventListener('click', e => {
    const d = e.target.closest && e.target.closest('[data-ds]');
    if (d) {
      const a = d.dataset.ds;
      if (a === 'menu') document.body.classList.add('ds-nav-open');
      else if (a === 'close') document.body.classList.remove('ds-nav-open');
      else if (a === 'theme') { dsTheme = d.dataset.v; lsSet('mm_ds_theme', dsTheme); applyTheme(); }
      else if (a === 'rail') { dsRail = !dsRail; lsSet('mm_ds_rail', dsRail); const el = $('.ds-app'); if (el) el.classList.toggle('rail', dsRail); d.innerHTML = ic(dsRail ? 'sidebar-expand' : 'sidebar-collapse') + '<span class="ds-nl">Einklappen</span>'; }
      return;
    }
    if (e.target.closest('.modal-back')) return;
    if (e.target.closest('.ds-nav a')) document.body.classList.remove('ds-nav-open');
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled) { e.preventDefault(); action(b.dataset.a, b); return; }
    const h = e.target.closest('[data-href]');
    if (h && !e.target.closest('a,button,input,select')) location.hash = h.dataset.href;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { document.body.classList.remove('ds-nav-open'); const m = $$('.modal-back').pop(); if (m) m.remove(); }
    if (ADM && ADM.me) touch();
  }, { capture: true });
  document.addEventListener('pointerdown', () => { if (ADM && ADM.me) touch(); }, { capture: true, passive: true });
  window.addEventListener('hashchange', () => { if (screen === 'home' && ADM) { if (!/^#\/(konten|schulen)/.test(location.hash) || !UI.lastPage || UI.lastPage.split('/')[1] !== location.hash.split('/')[1]) UI.q = ''; render(); ping(); } });

  /* ---------- Start ---------- */
  applyTheme();
  (async () => { screen = 'login'; if (!(await restore())) render(); })();
  window.__VW = { version: VERSION, get D() { return D; }, get ADM() { return ADM; } };   // nur für Tests
})();
