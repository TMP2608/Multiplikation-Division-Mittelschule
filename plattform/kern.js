/* =========================================================================
   Lernplattform – Kern
   Gemeinsame Bausteine der Plattform-Hülle. Alles hier ist dem Mathemonster
   (index.html, Version 1.23.0) nachgebildet, damit beide mit denselben Daten
   arbeiten: gleiche Datenbank, gleiche Kindercodes, gleiche Klassen-Anmeldung
   und Verschlüsselung, gleiche Konten. Kinder werden zentral hier angelegt; das Mathemonster übernimmt sie (ab 1.25.1).
   ========================================================================= */
(function () {
  'use strict';

  /* ---------------- Hilfsfunktionen ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const utf8 = s => Array.from(new TextEncoder().encode(s));
  // wie im Monster: Namen höchstens 24 Byte
  function trimName(s) { s = String(s || '').replace(/\s+/g, ' ').trim(); while (utf8(s).length > 24) s = Array.from(s).slice(0, -1).join(''); return s; }
  const bytesToHex = a => Array.from(a).map(b => b.toString(16).padStart(2, '0')).join('');
  function b64url(bytes) { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64url(t) { t = String(t).replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return Array.from(atob(t), c => c.charCodeAt(0)); }
  const toB64 = x => b64url(x instanceof Uint8Array ? x : new Uint8Array(x));
  const fromB64 = t => Uint8Array.from(unb64url(t));
  const sessGet = k => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const sessSet = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignorieren */ } };

  /* ---------------- Verbindung (wie im Monster) ---------------- */
  const CFG = (window.MUDI_CONFIG && typeof window.MUDI_CONFIG === 'object') ? window.MUDI_CONFIG : {};
  const CLOUD_URL_BUILTIN = 'https://mudi-monster-default-rtdb.europe-west1.firebasedatabase.app';
  const CLOUD_URL = (u => /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/.test(u) ? u : CLOUD_URL_BUILTIN)(String(CFG.databaseURL || '').trim().replace(/\/+$/, ''));
  const FB_API_KEY = (k => /^[A-Za-z0-9_-]{8,}$/.test(k) ? k : '')(String(CFG.apiKey || '').trim());
  const AUTH_HOST = 'https://identitytoolkit.googleapis.com', TOKEN_HOST = 'https://securetoken.googleapis.com';
  const TS = { '.sv': 'timestamp' };
  const cUrl = p => CLOUD_URL + '/' + p + '.json';

  async function cReq(method, p, body, query) {
    const q = [await authQ(), query || ''].filter(Boolean).join('&');
    const r = await fetch(cUrl(p) + (q ? '?' + q : ''), {
      method, cache: 'no-store',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    if (!r.ok) { const e = new Error('http' + r.status); e.status = r.status; e.denied = r.status === 401 || r.status === 403; throw e; }
    return r.json();
  }
  const cGet = (p, q) => cReq('GET', p, undefined, q);
  const cPut = (p, v) => cReq('PUT', p, v);
  const cPatch = (p, v) => cReq('PATCH', p, v);
  const cPost = (p, v) => cReq('POST', p, v);
  const cTry = async (...a) => { try { return await cGet(...a); } catch (e) { return null; } };

  /* ---------------- Kindercodes (wie im Monster) ---------------- */
  const CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 32 Zeichen, ohne I, O, 0, 1
  function newCode() { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a, b => CODE_ALPHA[b % 32]).join(''); }
  const normCode = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const validCode = c => /^[A-HJ-NP-Z2-9]{8}$/.test(c);
  const fmtCode = c => c ? c.slice(0, 4) + '-' + c.slice(4) : '';
  // freien Code finden: weder Spielstand noch Nachricht vorhanden
  async function freeCode(taken) {
    for (let k = 0; k < 8; k++) {
      const c = newCode(); if (taken && taken.has(c)) continue;
      const [s, m] = await Promise.all([cGet('saves/' + c), cGet('cmds/' + c)]);
      if (s === null && m === null) return c;
    }
    throw new Error('Kein freier Code gefunden');
  }
  // Nur den Namen aus einem Monster-Spielstand lesen (Format „MM-…“, Typ 1). Es wird nichts verändert.
  function nameFromSave(b) {
    try {
      const m = String(b || '').match(/MM-([A-Za-z0-9_-]+)/); if (!m) return '';
      const a = unb64url(m[1]); if (a[0] !== 0x4D || a[1] !== 0x4D || a[3] !== 1) return '';
      const n = a[10]; return new TextDecoder().decode(Uint8Array.from(a.slice(11, 11 + n)));
    } catch (e) { return ''; }
  }

  /* ---------------- Konto (Firebase Authentication, wie im Monster) ----------------
     Sitzung im selben Format wie das Monster (sessionStorage „mm_adm“), damit das
     Mathemonster eine Anmeldung aus der Plattform im selben Tab übernimmt. */
  const ADMIN_ROLE = 'platformAdmin';
  const PERMS = ['users_view', 'users_create', 'users_edit', 'roles_assign', 'roles_manage', 'schools_manage', 'classes_manage', 'classes_own', 'kids_manage',
    'games_manage', 'universes_manage', 'seasons_edit', 'seasons_publish', 'rewards_edit', 'missions_edit', 'points_edit', 'settings_global', 'stats_view',
    'data_export', 'backups_manage', 'backups_restore', 'audit_view'];
  const CLASS_OWNER_PERMS = { class_view: true, class_edit: true, kids_manage: true, class_share: true };
  let ADM = null, MFA = null;
  const accountsOn = () => !!FB_API_KEY;
  function jwtPayload(t) { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(unb64url(String(t).split('.')[1])))); } catch (e) { return null; } }
  const AUTH_ERR = {
    INVALID_LOGIN_CREDENTIALS: 'E-Mail-Adresse oder Passwort ist falsch.', EMAIL_NOT_FOUND: 'E-Mail-Adresse oder Passwort ist falsch.', INVALID_PASSWORD: 'E-Mail-Adresse oder Passwort ist falsch.',
    INVALID_EMAIL: 'Bitte eine gültige E-Mail-Adresse eingeben.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Zu viele Fehlversuche. Bitte später erneut versuchen.', USER_DISABLED: 'Dieses Konto ist gesperrt.',
    INVALID_VERIFICATION_CODE: 'Der Code stimmt nicht.', INVALID_CODE: 'Der Code stimmt nicht.', TOKEN_EXPIRED: 'Die Sitzung ist abgelaufen. Bitte neu anmelden.',
    INVALID_MFA_PENDING_CREDENTIAL: 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.'
  };
  function authErr(m) { const c = String(m || '').split(/[ :]/)[0]; if (/fetch|network|load/i.test(m)) return 'Keine Verbindung. Bitte Internet prüfen.'; return AUTH_ERR[c] || 'Das hat nicht geklappt (' + c + ').'; }
  async function authPost(path, body, v) {
    const r = await fetch(AUTH_HOST + '/' + (v || 'v1') + '/' + path + '?key=' + encodeURIComponent(FB_API_KEY), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP_' + r.status); return j;
  }
  function setTokens(idToken, refreshToken) {
    const p = jwtPayload(idToken) || {};
    ADM = Object.assign(ADM || {}, { uid: p.user_id || p.sub, email: String(p.email || '').toLowerCase(), verified: !!p.email_verified, idToken,
      refreshToken: refreshToken || (ADM && ADM.refreshToken), exp: (p.exp || 0) * 1000, authTime: (p.auth_time || 0) * 1000 });
    sessSet('mm_adm', { idToken: ADM.idToken, refreshToken: ADM.refreshToken, last: Date.now() });
  }
  async function fresh() {
    if (!ADM) throw new Error('NO_SESSION');
    if (Date.now() - ADM.authTime > 12 * 3600000) throw new Error('TOKEN_EXPIRED');
    if (ADM.exp - Date.now() > 300000) return;
    const r = await fetch(TOKEN_HOST + '/v1/token?key=' + encodeURIComponent(FB_API_KEY), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(ADM.refreshToken) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || 'TOKEN_EXPIRED');
    setTokens(j.id_token, j.refresh_token);
  }
  async function authQ() { if (!ADM || !ADM.idToken || !accountsOn()) return ''; try { await fresh(); return 'auth=' + encodeURIComponent(ADM.idToken); } catch (e) { return ''; } }
  function effPerms(acc, roles) {
    const out = {}; if (!acc || !acc.role) return out;
    if (acc.role === ADMIN_ROLE) { PERMS.forEach(p => { out[p] = true; }); return out; }
    const base = (roles && roles[acc.role] && roles[acc.role].perms) || {}, g = acc.grants || {};
    PERMS.forEach(p => { if ((base[p] === true && g[p] !== false) || g[p] === true) out[p] = true; });
    return out;
  }
  async function loadMe() {
    const [me, acc, roles] = await Promise.all([cGet('members/' + ADM.uid), cGet('access/' + ADM.uid), cTry('roles')]);
    ADM.me = me || null; ADM.acc = acc || null; ADM.roles = roles || {}; ADM.perms = effPerms(acc, ADM.roles);
    if (!me || me.active !== true) { const m = me && me.status === 'pending' ? 'Dein Konto wartet noch auf die Freischaltung.' : 'Dieses Konto ist nicht aktiv.'; logout(); throw new Error(m); }
  }
  async function afterLogin() {
    if (!ADM.verified) { logout(); throw new Error('Bitte bestätige zuerst deine E-Mail-Adresse (Link in der Bestätigungs-E-Mail).'); }
    await loadMe();
  }
  async function login(email, pw) {
    let r; try { r = await authPost('accounts:signInWithPassword', { email, password: pw, returnSecureToken: true }); } catch (e) { throw new Error(authErr(e.message)); }
    if (r.mfaPendingCredential) {
      const f = (r.mfaInfo || []).find(x => x.totpInfo) || (r.mfaInfo || [])[0];
      if (!f) throw new Error('Für dieses Konto ist ein zweiter Faktor eingerichtet, den diese Seite nicht kennt.');
      MFA = { cred: r.mfaPendingCredential, id: f.mfaEnrollmentId }; return { mfa: true };
    }
    setTokens(r.idToken, r.refreshToken); await afterLogin(); return { ok: true };
  }
  async function loginMfa(code) {
    if (!MFA) throw new Error('Die Anmeldung ist abgelaufen. Bitte neu anmelden.');
    let r; try { r = await authPost('accounts/mfaSignIn:finalize', { mfaPendingCredential: MFA.cred, mfaEnrollmentId: MFA.id, totpVerificationInfo: { verificationCode: code } }, 'v2'); } catch (e) { throw new Error(authErr(e.message)); }
    MFA = null; setTokens(r.idToken, r.refreshToken); await afterLogin(); return { ok: true };
  }
  // Sitzung aus dem Tab wiederherstellen (auch eine Anmeldung, die im Monster entstand)
  async function restore() {
    if (!accountsOn() || ADM) return !!ADM;
    const s = sessGet('mm_adm'); if (!s || !s.refreshToken) return false;
    try { setTokens(s.idToken, s.refreshToken); await fresh(); await afterLogin(); return true; } catch (e) { logout(); return false; }
  }
  function logout() { ADM = null; MFA = null; sessSet('mm_adm', null); }
  const can = p => !!(ADM && ADM.perms && ADM.perms[p]);
  async function audit(action, target) {
    if (!ADM) return;
    try { await cPost('auditLog', { at: TS, by: ADM.uid, email: ADM.email, action: String(action).slice(0, 200), target: String(target || '').slice(0, 160), result: 'ok', kind: 'class' }); } catch (e) { /* wie im Monster: Protokollfehler blockieren nichts */ }
  }

  /* ---------------- Klassen (verschlüsselt, wie im Monster) ----------------
     Klassen-ID = SHA-256 aus „mudi|klassenname“; Daten mit AES-GCM, Schlüssel aus dem
     Klassenpasswort per PBKDF2 (150 000 Durchläufe, SHA-256). */
  const tEnc = new TextEncoder(), tDec = new TextDecoder();
  async function sha256hex(s) { return bytesToHex(new Uint8Array(await crypto.subtle.digest('SHA-256', tEnc.encode(s)))); }
  const classId = name => sha256hex('mudi|' + String(name).trim().toLowerCase().replace(/\s+/g, ' '));
  async function deriveKey(pw, salt) {
    const base = await crypto.subtle.importKey('raw', tEnc.encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const defaultT = () => ({ v: 2, className: '', classSize: 25, level: 'leicht', pin: '', students: {}, sessions: [], open: null });
  // eigenes Feld der Plattform in den Klassendaten – das Monster lässt unbekannte Felder unverändert
  const plat = T => { T.plattform = T.plattform && typeof T.plattform === 'object' ? T.plattform : {}; const P = T.plattform;
    P.kinder = P.kinder && typeof P.kinder === 'object' ? P.kinder : {}; P.spiele = P.spiele && typeof P.spiele === 'object' ? P.spiele : {}; P.auftrag = P.auftrag || null; return P; };

  let K = null;   // angemeldete Klasse: {id, name, salt, key, lastT, T, acl, meta, schoolName}
  const credGet = () => sessGet('mm_tcred'), credSet = (n, p) => sessSet('mm_tcred', { name: n, pw: p }), credClear = () => sessSet('mm_tcred', null);

  async function decryptDoc(doc, pw) {
    const salt = fromB64(doc.s), key = await deriveKey(pw, salt);
    const obj = JSON.parse(tDec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(doc.iv) }, key, fromB64(doc.d))));
    return { salt, key, T: Object.assign(defaultT(), obj) };
  }
  async function classLogin(name, pw) {
    const id = await classId(name);
    let doc; try { doc = await cGet('classes/' + id); } catch (e) { throw new Error('Keine Verbindung zur Cloud. Bitte Internet prüfen.'); }
    if (!doc || !doc.d) throw new Error('Diese Klasse gibt es nicht. Prüfe den Namen oder lege die Klasse neu an.');
    let r; try { r = await decryptDoc(doc, pw); } catch (e) { throw new Error('Falsches Passwort.'); }
    K = { id, name: r.T.className || name, salt: r.salt, key: r.key, lastT: doc.t, T: r.T, acl: null, meta: null, schoolName: '' };
    plat(K.T); credSet(name, pw); await loadAcl(); return K;
  }
  async function classCreate(name, pw) {
    const id = await classId(name);
    let ex; try { ex = await cGet('classes/' + id); } catch (e) { throw new Error('Keine Verbindung zur Cloud. Bitte Internet prüfen.'); }
    if (ex) throw new Error('Diese Klasse gibt es schon. Bitte melde dich an oder wähle einen anderen Namen.');
    const salt = crypto.getRandomValues(new Uint8Array(16)), key = await deriveKey(pw, salt);
    const T = Object.assign(defaultT(), { className: name }); plat(T);
    K = { id, name, salt, key, lastT: 0, T, acl: null, meta: null, schoolName: '' };
    await pushT(T); credSet(name, pw); await loadAcl(); return K;
  }
  async function pushT(T) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), t = Date.now();
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, K.key, tEnc.encode(JSON.stringify(T)));
    await cPut('classes/' + K.id, { s: toB64(K.salt), iv: toB64(iv), d: toB64(ct), t, v: 2 });
    K.lastT = t; K.T = T;
  }
  /* Änderung an den Klassendaten: immer zuerst den neuesten Stand laden (er kann im Monster
     geändert worden sein), dann nur die eigene Änderung anwenden und speichern.
     So werden Einstellungen des Monsters nie überschrieben. */
  async function updateClass(change) {
    if (!K) throw new Error('Nicht angemeldet');
    const doc = await cGet('classes/' + K.id);
    if (!doc || !doc.d) throw new Error('Die Klasse wurde gelöscht.');
    let T = K.T;
    if (doc.t !== K.lastT) {
      const key = await deriveKey(credGet().pw, fromB64(doc.s));
      T = Object.assign(defaultT(), JSON.parse(tDec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(doc.iv) }, key, fromB64(doc.d)))));
      K.salt = fromB64(doc.s); K.key = key; K.lastT = doc.t;
    }
    T = JSON.parse(JSON.stringify(T)); plat(T);
    const res = await change(T);
    const now = await cGet('classes/' + K.id + '/t');   // kurz vor dem Speichern nochmals prüfen
    if (now !== K.lastT) throw Object.assign(new Error('Die Klasse wurde gerade an einem anderen Gerät geändert. Bitte noch einmal versuchen.'), { conflict: true });
    try { await pushT(T); }
    catch (e) { throw new Error(e.denied ? 'Diese Klasse ist abgesichert. Änderungen speichern nur Lehrkräfte mit Konto und Klassenrecht.' : 'Speichern hat nicht geklappt. Bitte Internet prüfen.'); }
    return res;
  }
  async function reloadClass() { const c = credGet(); if (!c) throw new Error('Nicht angemeldet'); return classLogin(c.name, c.pw); }
  async function tryAutoLogin() { const c = credGet(); if (!c) return false; try { await classLogin(c.name, c.pw); return true; } catch (e) { credClear(); return false; } }
  function classLogout() { K = null; credClear(); }
  async function classDelete() { if (!K) return; await cPut('classes/' + K.id, null); classLogout(); }

  /* ---------------- Klassenrechte (abgesicherte Klassen, wie im Monster) ---------------- */
  const tPerm = p => !!(K && K.acl && K.acl.perms && K.acl.perms[p]);
  async function loadAcl() {
    if (!K) return; K.acl = null; K.meta = null; K.schoolName = '';
    if (!ADM || !ADM.me) return;
    K.acl = await cTry('classAcl/' + K.id + '/' + ADM.uid);
    if (!K.acl) return;
    K.meta = await cTry('classMeta/' + K.id);
    K.schoolName = K.meta ? ((await cTry('schools/' + K.meta.school)) || {}).name || '' : '';
  }
  async function secureClass(sid) {
    await cPut('classMeta/' + K.id, { school: sid, name: String(K.T.className).slice(0, 40), created: TS });
    await cPut('classAcl/' + K.id + '/' + ADM.uid, { perms: CLASS_OWNER_PERMS, owner: true, name: K.T.className, at: TS, by: ADM.uid });
    await cPut('members/' + ADM.uid + '/classes/' + K.id, K.T.className);
    await loadAcl(); await loadMe();
    await audit('Klasse abgesichert', K.T.className);
  }
  async function linkKids(codes) {
    if (!K || !K.meta || !tPerm('kids_manage')) return { ok: 0, foreign: [] };
    let ok = 0; const foreign = [];
    for (const c of codes) {
      if (await cTry('kidLinks/' + c + '/classes/' + K.id)) { ok++; continue; }
      try { await cPatch('kidLinks/' + c, { ['classes/' + K.id]: { since: TS } }); ok++; }
      catch (e) { try { await cPatch('kidLinks/' + c, { school: K.meta.school, ['classes/' + K.id]: { since: TS } }); ok++; } catch (e2) { foreign.push(c); } }
    }
    return { ok, foreign };
  }
  async function unlinkKid(code) { if (!K || !K.acl || !tPerm('kids_manage')) return; try { await cPut('kidLinks/' + code + '/classes/' + K.id, null); } catch (e) { /* wie im Monster */ } }

  /* ---------------- Nachrichten an Kinder (cmds/<Code>) ----------------
     sendCmd wie im Monster: bestehende Nachricht lesen, ergänzen, neuer Zeitstempel t.
     Das Monster wertet name/unlock/adapt aus. Die Plattform-Felder (pf) werden ohne
     neuen Zeitstempel geschrieben, damit das Monster keine erneute Meldung zeigt. */
  const via = () => (K && K.acl ? { via: K.id } : {});
  async function sendCmd(code, patch) {
    let cur = {}; try { cur = (await cGet('cmds/' + code)) || {}; } catch (e) { /* leer */ }
    await cPut('cmds/' + code, Object.assign({}, cur, patch, { t: Date.now() }, via()));
  }
  async function sendPlatform(code, pf) {
    let cur = {}; try { cur = (await cGet('cmds/' + code)) || {}; } catch (e) { /* leer */ }
    await cPut('cmds/' + code, Object.assign({}, cur, { pf }, via()));
  }
  // Vorgaben der Lehrkraft für ein Spiel: cmds/<Code>/vorgaben/<Spiel-ID> (null = keine Vorgabe).
  // Ändert t nicht, damit das Mathemonster nichts neu ausführt.
  async function sendVorgabe(code, spiel, v) {
    let cur = {}; try { cur = (await cGet('cmds/' + code)) || {}; } catch (e) { /* leer */ }
    const vg = Object.assign({}, cur.vorgaben || {});
    if (v) vg[spiel] = v; else delete vg[spiel];
    const neu = Object.assign({}, cur, via()); if (Object.keys(vg).length) neu.vorgaben = vg; else delete neu.vorgaben;
    await cPut('cmds/' + code, neu);
  }

  /* ---------------- Lesen von Spieldaten ---------------- */
  const readCmd = code => cTry('cmds/' + code);
  const readSync = code => cTry('sync/' + code);
  const readMoved = async code => (await cTry('moved/' + code)) === true;
  async function readActs(code, sinceMs) {
    const start = Math.max(0, sinceMs).toString(36).padStart(9, '0');
    try { return (await cGet('act/' + code, 'orderBy=' + encodeURIComponent('"$key"') + '&startAt=' + encodeURIComponent('"' + start + '"'))) || {}; }
    catch (e) { if (e.status === 400) { const all = (await cTry('act/' + code)) || {}; Object.keys(all).forEach(k => { if (k < start) delete all[k]; }); return all; } throw e; }
  }
  async function readSaveName(code) { const s = await cTry('saves/' + code); return s && s.b ? nameFromSave(s.b) : ''; }
  const readPlatform = () => cTry('platform');

  /* ---------------- Runden melden (gemeinsame Ergebnis-Schnittstelle für alle Spiele) ----------------
     Eine Runde landet in act/<Code>/<Schlüssel> mit g = Spiel-ID, die Summen in sync/<Code>/games/<Spiel>.
     Schlüssel = Zeit (Basis 36, 9 Stellen, sortierbar wie im Monster) + Gerät + laufende Nummer.
     Ohne Lernpunkte (lp), damit Runden anderer Spiele den Wochen-Boss des Monsters nicht verändern. */
  function geraet() {
    let d = ''; try { d = localStorage.getItem('pf_dev_v1') || ''; } catch (e) { /* */ }
    if (!/^[a-z0-9]{6}$/.test(d)) { d = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join(''); try { localStorage.setItem('pf_dev_v1', d); } catch (e) { /* */ } }
    return d;
  }
  let rundeNr = 0;
  const rundenSchluessel = t => Math.max(0, t || Date.now()).toString(36).padStart(9, '0') + geraet() + (rundeNr++ % 1296).toString(36).padStart(2, '0');
  // runde: { g, t, v, c, f, ... } – wird unverändert gespeichert. Gleicher Schlüssel = gleiche Runde (doppeltes Senden schadet nicht).
  async function rundeMelden(code, schluessel, runde) {
    if (!validCode(code)) throw new Error('Ungültiger Code');
    const g = String(runde.g || ''); if (!/^[a-z0-9-]{2,40}$/.test(g)) throw new Error('Ungültige Spiel-ID');
    const schon = await cTry('act/' + code + '/' + schluessel);
    await cPatch('act/' + code, { [schluessel]: runde });
    if (schon) return;   // Summe nicht doppelt zählen
    const cur = (await cTry('sync/' + code + '/games/' + g)) || {};
    await cPatch('sync/' + code, { ['games/' + g]: {
      runden: (+cur.runden || 0) + 1, richtig: (+cur.richtig || 0) + (+runde.c || 0), falsch: (+cur.falsch || 0) + (+runde.f || 0),
      lastRound: runde.t || Date.now(), v: runde.v || '' } });
  }

  /* ---------------- Kinderliste der Klasse (eine Quelle für alle Spiele) ----------------
     Maßgeblich ist die Klasse in der Cloud. Kinder stehen in T.plattform.kinder (angelegt in der Plattform)
     und/oder in T.students (Klassenliste des Mathemonsters, mit Spielstand-Schnappschuss).
     Je Code gibt es genau einen Eintrag. Doppelte Monster-Einträge mit demselben Code werden gezählt. */
  function kinderListe(T) {
    const P = plat(T), list = [], byCode = {};
    Object.values(T.students || {}).forEach(st => {
      if (!st || typeof st !== 'object') return;
      if (st.code && byCode[st.code]) { byCode[st.code].doppelt = (byCode[st.code].doppelt || 1) + 1; byCode[st.code].ids.push(st.id); return; }
      const k = { key: 'm:' + st.id, id: st.id, ids: [st.id], name: st.name || '–', code: st.code || '', quelle: 'monster', gespielt: !!(st.latest && (+st.latest.rounds || 0) > 0), imMonster: true, inPlattform: false, pendingName: st.pendingName || null };
      list.push(k); if (st.code) byCode[st.code] = k;
    });
    Object.keys(P.kinder).forEach(c => {
      const pk = P.kinder[c]; if (!pk || typeof pk !== 'object') return;
      const code = validCode(pk.code) ? pk.code : validCode(c) ? c : ''; if (!code) return;
      const k = byCode[code]; if (k) { k.inPlattform = true; k.plName = pk.name || ''; return; }
      const n = { key: 'p:' + code, name: pk.name || '–', code, quelle: 'plattform', angelegt: pk.created, imMonster: false, inPlattform: true, plName: pk.name || '' };
      list.push(n); byCode[code] = n;
    });
    return list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'de'));
  }
  const nameKey = n => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');

  /* ---------------- Protokoll (in den verschlüsselten Klassendaten) ----------------
     T.plattform.protokoll = [{t, art: 'fehler'|'ok'|'info', text, code?}], neueste zuerst, höchstens 80 Einträge.
     Gleiche Fehlermeldung zum selben Kind wird höchstens alle 12 Stunden neu eingetragen. */
  function protokollRein(T, eintraege) {
    const P = plat(T); P.protokoll = Array.isArray(P.protokoll) ? P.protokoll : [];
    const jetzt = Date.now(); let n = 0;
    (eintraege || []).forEach(e => {
      if (!e || !e.text) return;
      if (e.art === 'fehler' && P.protokoll.some(x => x.art === 'fehler' && x.text === e.text && (x.code || '') === (e.code || '') && jetzt - x.t < 12 * 3600000)) return;
      P.protokoll.unshift({ t: e.t || jetzt, art: e.art || 'info', text: String(e.text).slice(0, 200), code: e.code || undefined }); n++;
    });
    P.protokoll = P.protokoll.slice(0, 80);
    return n;
  }
  // zentrales Fehler-Ereignis für die Plattform-Verwaltung (gleiches Format wie im Monster, Typ sync_fail)
  let evtLast = 0;
  async function ereignisMelden(msg, n) {
    if (Date.now() - evtLast < 3600000) return; evtLast = Date.now();
    try {
      const id = Date.now().toString(36).padStart(9, '0') + Math.random().toString(36).slice(2, 8);
      const ev = { type: 'sync_fail', at: TS, src: 'Lernplattform', msg: String(msg).replace(/[A-Za-z0-9_\-]{24,}/g, '[…]').slice(0, 160), app: 'pf-1.28.0' };
      if (n != null) ev.n = +n || 0;
      await fetch(cUrl('events/' + id), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ev) });
    } catch (e) { /* nur Hinweis */ }
  }
  const fehlerText = e => e && e.denied ? 'keine Berechtigung (Cloud-Regeln)' : e && /http/.test(e.message || '') ? 'Cloud antwortet nicht (' + e.message + ')' : 'keine Verbindung';

  /* ---------------- Abgleich: Klasse ↔ Cloud ↔ Spiele ----------------
     Prüft für jedes Kind der Klasse, ob alles, was die Spiele brauchen, in der Cloud stimmt, und repariert es:
       cmds/<Code>.name     Name (Plattform-Kind oder ausstehende Namensänderung)  → Mathemonster, Kontospiel, Zehnerübergang
       cmds/<Code>.pf       freigeschaltete Spiele und Auftrag                       → Kinder-Startseite
       cmds/<Code>.vorgaben Vorgaben der Lehrkraft je Spiel                          → z. B. Zehnerübergang
       kidLinks/<Code>      Zuordnung zur Klasse (nur bei abgesicherten Klassen)
     Außerdem: Ist das Kind schon in der Klassenliste des Mathemonsters? Code in der Verwaltung geändert (moved)?
     Ergebnis je Kind: {status: 'ok'|'wartet'|'fehler', probleme: [...], repariert: [...]}.
     Fehler und Reparaturen landen im Protokoll der Klasse und (Fehler) als Ereignis „sync_fail“ in der Verwaltung. */
  async function abgleich(opt) {
    if (!K) throw new Error('Nicht angemeldet');
    opt = opt || {};
    const T = K.T, P = plat(T), ks = kinderListe(T).filter(k => k.code), pfOpt = opt.pf || null, res = {}, log = [];
    let i = 0, fehler = 0, repariert = 0, wartet = 0;
    async function eins(k) {
      const r = { status: 'ok', probleme: [], repariert: [], hinweis: '' };
      const pf = typeof pfOpt === 'function' ? pfOpt(k.code) : pfOpt;   // Freigaben können je Kind abweichen
      let cmd = null, moved = false, save = null;
      try { [cmd, moved, save] = await Promise.all([cGet('cmds/' + k.code).catch(e => { if (e.status === 401 || e.status === 403) return null; throw e; }), readMoved(k.code), cGet('saves/' + k.code + '/t').catch(() => undefined)]); }
      catch (e) { r.status = 'fehler'; r.probleme.push('Cloud nicht erreichbar: ' + fehlerText(e)); return r; }
      if (moved) { r.status = 'fehler'; r.probleme.push('Der Code wurde in der Verwaltung ersetzt. Bitte den neuen Code eintragen.'); return r; }
      cmd = cmd || null;
      const patch = {};
      // Name: Plattform-Kinder immer, Monster-Kinder nur bei ausstehender Namensänderung
      const sollName = k.quelle === 'plattform' ? k.name : k.pendingName;
      if (sollName && (!cmd || cmd.name !== sollName)) patch.name = sollName;
      try {
        if (patch.name) { await sendCmd(k.code, { name: patch.name }); r.repariert.push('Name „' + patch.name + '“ an das Kind gesendet'); cmd = Object.assign({}, cmd, { name: patch.name }); }
        if (pf) {
          const ist = cmd && cmd.pf ? JSON.stringify({ s: cmd.pf.spiele || [], a: cmd.pf.auftrag || null }) : '', soll = JSON.stringify({ s: pf.spiele || [], a: pf.auftrag || null });
          if (ist !== soll) { await sendPlatform(k.code, pf); if (cmd && cmd.pf && !opt.pfGewollt) r.repariert.push('Freigaben und Auftrag aktualisiert'); }
        }
        const V = P.vorgaben && typeof P.vorgaben === 'object' ? P.vorgaben : {};
        for (const spiel of Object.keys(V)) {
          const d = V[spiel] || {}, soll = (d.kinder && d.kinder[k.code]) || d.klasse || null, ist = (cmd && cmd.vorgaben && cmd.vorgaben[spiel]) || null;
          if ((soll ? soll.t : 0) !== (ist ? ist.t : 0)) { await sendVorgabe(k.code, spiel, soll); r.repariert.push('Vorgabe für ' + spiel + ' übertragen'); }
        }
      } catch (e) { r.status = 'fehler'; r.probleme.push('Übertragen an das Kind fehlgeschlagen: ' + fehlerText(e)); }
      if (k.doppelt > 1) r.probleme.push('Steht ' + k.doppelt + '× in der Klassenliste des Mathemonsters (wird dort beim nächsten Öffnen zusammengeführt).');
      if (!k.imMonster) { r.hinweis = save ? 'spielt schon – wird beim Öffnen der Mathemonster-Auswertung übernommen' : 'wird beim Öffnen der Mathemonster-Auswertung angelegt'; if (r.status === 'ok') r.status = 'wartet'; }
      else if (save === null && k.imMonster) r.hinweis = 'kein Spielstand in der Cloud – das Kind hat sich noch nicht mit dem Code angemeldet';
      return r;
    }
    async function arbeiter() { while (i < ks.length) { const k = ks[i++]; res[k.code] = await eins(k); } }
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    // Zuordnung zur Klasse (abgesicherte Klassen)
    if (K.acl && K.meta && tPerm('kids_manage') && ks.length) {
      try { const l = await linkKids(ks.map(k => k.code)); l.foreign.forEach(c => { const r = res[c]; if (r) { r.status = 'fehler'; r.probleme.push('Gehört zu einer anderen Schule – Zuordnung nicht möglich.'); } }); }
      catch (e) { log.push({ art: 'fehler', text: 'Zuordnung der Kinder zur Klasse fehlgeschlagen: ' + fehlerText(e) }); }
    }
    ks.forEach(k => { const r = res[k.code];
      if (r.status === 'fehler') { fehler++; r.probleme.forEach(p => log.push({ art: 'fehler', code: k.code, text: k.name + ' (' + fmtCode(k.code) + '): ' + p })); }
      if (r.status === 'wartet') wartet++;
      if (r.repariert.length) { repariert++; log.push({ art: 'ok', code: k.code, text: k.name + ': ' + r.repariert.join(', ') }); } });
    const ohneCode = kinderListe(T).filter(k => !k.code).length;
    const ergebnis = { at: Date.now(), kinder: res, fehler, repariert, wartet, ohneCode, anzahl: ks.length };
    if (log.length && !opt.ohneProtokoll) { try { await updateClass(T2 => { protokollRein(T2, log); }); } catch (e) { ergebnis.protokollFehler = e.message; } }
    if (fehler) ereignisMelden('Abgleich: ' + fehler + ' Kinder mit Fehlern', fehler);
    return ergebnis;
  }

  window.Kern = {
    esc, trimName, fmtCode, normCode, validCode, freeCode, nameFromSave, TS,
    accountsOn, login, loginMfa, restore, logout, can, get ADM() { return ADM; }, loadMe,
    classLogin, classCreate, updateClass, reloadClass, tryAutoLogin, classLogout, classDelete, get K() { return K; }, plat,
    tPerm, loadAcl, secureClass, linkKids, unlinkKid,
    sendCmd, sendPlatform, readCmd, readSync, readMoved, readActs, readSaveName, readPlatform, cTry,
    rundenSchluessel, rundeMelden, sendVorgabe,
    kinderListe, nameKey, protokollRein, abgleich, ereignisMelden, fehlerText
  };
})();
