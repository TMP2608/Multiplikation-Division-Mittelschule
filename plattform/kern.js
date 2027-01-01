/* =========================================================================
   Lernplattform – Kern
   Gemeinsame Bausteine der Plattform-Hülle. Alles hier ist dem MuDiverse
   (index.html, Version 1.23.0) nachgebildet, damit beide mit denselben Daten
   arbeiten: gleiche Datenbank, gleiche Kindercodes, gleiche Klassen-Anmeldung
   und Verschlüsselung, gleiche Konten. Kinder werden zentral hier angelegt; das MuDiverse übernimmt sie (ab 1.25.1).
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

  /* Lizenz abgelaufen und gesperrt: Lehrkräfte können nur noch ansehen (Paket 5, V15). Schreiben ist dann gesperrt,
     außer dem eigenen Konto (members/<uid>), Ereignissen und dem, was in trotzSperre() läuft (Kinder entfernen). */
  let nurLesen = false, sperreAus = 0;
  const lizenzFehler = () => { const e = new Error('Die Lizenz eurer Schule ist abgelaufen. Nichts wurde geändert. Du kannst Auswertungen ansehen und drucken; zum Verlängern wende dich an die Schul-Verwaltung.'); e.lizenz = true; return e; };
  async function trotzSperre(fn) { sperreAus++; try { return await fn(); } finally { sperreAus--; } }
  async function cReq(method, p, body, query) {
    if (nurLesen && !sperreAus && method !== 'GET' && body !== null && !/^(members|events|auditLog)\//.test(p)) throw lizenzFehler();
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

  /* ---------------- Konto (Firebase Authentication) ----------------
     Sitzung im selben Format wie Monster und Verwaltung (sessionStorage „mm_adm“), damit eine
     Anmeldung im selben Tab überall gilt.
     Zustände eines Kontos (ADM.state):
       unverified  E-Mail noch nicht bestätigt
       noprofile   Login ohne Profil (weder Registrierung noch Einladung)
       pending     wartet auf Bestätigung durch die Schul-Verwaltung
       rejected    von der Schule abgelehnt
       disabled    Zugang beendet
       ok          aktiv
     Registrierung (Assistent der Plattform): Profil members/<uid> (wartend, Stammschule regSchool) entsteht sofort,
     die Rolle und die Anfrage an die Schule (schoolTeachers/<Schule>/<uid>) erst nach der E-Mail-Bestätigung. */
  const ADMIN_ROLE = 'platformAdmin', SCHOOL_ADMIN = 'schoolAdmin';
  const PERMS = ['users_view', 'users_create', 'users_edit', 'roles_assign', 'roles_manage', 'schools_manage', 'classes_manage', 'classes_own', 'kids_manage',
    'games_manage', 'universes_manage', 'seasons_edit', 'seasons_publish', 'rewards_edit', 'missions_edit', 'points_edit', 'settings_global', 'stats_view',
    'data_export', 'backups_manage', 'backups_restore', 'audit_view'];
  const CLASS_OWNER_PERMS = { class_view: true, class_edit: true, kids_manage: true, class_share: true };
  let ADM = null, MFA = null;
  const accountsOn = () => !!FB_API_KEY;
  const emailKey = e => String(e || '').trim().toLowerCase().replace(/\./g, ',');
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } };
  function jwtPayload(t) { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(unb64url(String(t).split('.')[1])))); } catch (e) { return null; } }
  const AUTH_ERR = {
    INVALID_LOGIN_CREDENTIALS: 'E-Mail-Adresse oder Passwort ist falsch.', EMAIL_NOT_FOUND: 'E-Mail-Adresse oder Passwort ist falsch.', INVALID_PASSWORD: 'E-Mail-Adresse oder Passwort ist falsch.',
    INVALID_EMAIL: 'Bitte eine gültige E-Mail-Adresse eingeben.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Zu viele Fehlversuche. Bitte später erneut versuchen.', USER_DISABLED: 'Dieses Konto ist gesperrt.',
    EMAIL_EXISTS: 'Mit dieser E-Mail-Adresse gibt es schon ein Konto. Bitte melde dich an.', WEAK_PASSWORD: 'Das Passwort ist zu schwach.',
    INVALID_VERIFICATION_CODE: 'Der Code stimmt nicht.', INVALID_CODE: 'Der Code stimmt nicht.', TOKEN_EXPIRED: 'Die Sitzung ist abgelaufen. Bitte neu anmelden.',
    INVALID_MFA_PENDING_CREDENTIAL: 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.', OPERATION_NOT_ALLOWED: 'Die Anmeldung mit E-Mail und Passwort ist im Firebase-Projekt nicht eingeschaltet.'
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
  async function fresh(force) {
    if (!ADM) throw new Error('NO_SESSION');
    if (Date.now() - ADM.authTime > 12 * 3600000) throw new Error('TOKEN_EXPIRED');
    if (!force && ADM.exp - Date.now() > 300000) return;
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
  // Profil, Rolle und Rechte laden (wirft nicht – der Zustand steht in ADM.state)
  async function loadMe() {
    const [me, acc, roles] = await Promise.all([cGet('members/' + ADM.uid), cTry('access/' + ADM.uid), cTry('roles')]);
    ADM.me = me || null; ADM.acc = acc || null; ADM.roles = roles || {}; ADM.perms = me && me.active === true ? effPerms(acc, ADM.roles) : {};
    await kollegiumLaden();
    return me;
  }
  /* Rolle je Schule (24.12.2026): eigener Eintrag schoolTeachers/<Schule>/<Konto> mit role ('teacher' | 'schoolAdmin') und status.
     Schul-Verwaltung ist man nur an den Schulen, an denen dort role = 'schoolAdmin' und status = 'active' steht.
     Übergang: Konten mit der alten Rolle access/role = 'schoolAdmin' gelten an allen ihren Schulen weiter als Schul-Verwaltung,
     bis der Betreiber sie in der Verwaltung umstellt. */
  async function kollegiumLaden() {
    const out = {};
    const sids = ADM && ADM.me && ADM.me.schools ? Object.keys(ADM.me.schools).filter(x => ADM.me.schools[x]) : [];
    await Promise.all(sids.map(async sid => { const e = await cTry('schoolTeachers/' + sid + '/' + ADM.uid); if (e) out[sid] = e; }));
    ADM.st = out;
    try { sessionStorage.setItem('zr_sv', JSON.stringify(svSchulen())); } catch (e) { /* */ }
    return out;
  }
  const anzeigeName = me => me ? (me.anrede && me.anrede !== 'Vorname' && me.nachname ? me.anrede + ' ' + me.nachname : (me.vorname || me.name || me.email || '')) : '';
  // eigenen Eintrag im Kollegium der Stammschule anlegen bzw. angleichen (Anfrage an die Schul-Verwaltung)
  async function kollegiumEintrag(me, acc) {
    const sid = me.regSchool; if (!sid || !(me.schools && me.schools[sid]) || !ADM.verified) return null;
    const cur = await cTry('schoolTeachers/' + sid + '/' + ADM.uid);
    if (cur && cur.status === 'rejected' && me.status === 'disabled') return cur;
    if (cur && (cur.status === 'disabled' || cur.status === 'rejected')) return cur;   // Zugang an dieser Schule beendet: nur die Schul-Verwaltung ändert das
    const want = { name: String(me.name || ADM.email).slice(0, 80), email: ADM.email, status: me.status, role: cur && cur.role ? cur.role : acc && acc.role === SCHOOL_ADMIN ? SCHOOL_ADMIN : 'teacher', at: (cur && cur.at) || TS };
    if (me.anrede) want.anrede = String(me.anrede).slice(0, 20);
    if ((cur && cur.betrieb) || (acc && acc.role === ADMIN_ROLE)) want.betrieb = true;   // Betreiber: die Schul-Verwaltung kann den Eintrag nicht ändern
    if (cur && cur.status === want.status && cur.role === want.role && cur.name === want.name && (cur.anrede || '') === (want.anrede || '') && !!cur.betrieb === !!want.betrieb) return cur;
    try { await cPut('schoolTeachers/' + sid + '/' + ADM.uid, want); } catch (e) { /* ältere Regeln: Anfrage sieht dann nur die Plattform-Verwaltung */ }
    return want;
  }
  async function kontoPruefen() {
    if (!ADM) return null;
    await fresh();
    let me = await cTry('members/' + ADM.uid);
    if (!me) {
      // a) Registrierung auf diesem Gerät, Profil noch nicht gespeichert
      const reg = lsGet('pf_reg', null);
      if (reg && reg.email === ADM.email) { try { await profilAnlegen(reg); } catch (e) { /* bleibt ohne Profil */ } me = await cTry('members/' + ADM.uid); }
      // b) Einladung (aus der Verwaltung) – erst mit bestätigter E-Mail lesbar
      if (!me && ADM.verified) {
        const inv = await cTry('invites/' + emailKey(ADM.email));
        if (inv && inv.expires > Date.now()) {
          const doc = { email: ADM.email, name: String(inv.name || '').slice(0, 60), status: 'pending', active: false, validAfter: 0, created: TS, invitedBy: String(inv.by || '') };
          if (inv.school) { doc.regSchool = inv.school; doc.schools = { [inv.school]: true }; }
          try { await cPut('members/' + ADM.uid, doc); } catch (e) { /* */ }
          me = await cTry('members/' + ADM.uid);
        }
      }
    }
    ADM.me = me || null;
    if (!me) { ADM.state = ADM.verified ? 'noprofile' : 'unverified'; return ADM.state; }
    if (!ADM.verified) { ADM.state = 'unverified'; return ADM.state; }
    let acc = await cTry('access/' + ADM.uid);
    if (!acc && me.status === 'pending') {
      const inv = await cTry('invites/' + emailKey(ADM.email));
      try {
        if (inv && inv.expires > Date.now()) { await cPut('access/' + ADM.uid, { role: inv.role }); await cPut('invites/' + emailKey(ADM.email), null).catch(() => null); }
        else if (me.regSchool) await cPut('access/' + ADM.uid, { role: 'teacher' });
      } catch (e) { /* */ }
      acc = await cTry('access/' + ADM.uid);
    }
    const eintrag = await kollegiumEintrag(me, acc);
    lsSet('pf_reg', null);
    await loadMe();
    ADM.state = me.status === 'active' && me.active === true ? 'ok' : me.status === 'pending' ? 'pending' : (eintrag && eintrag.status === 'rejected') ? 'rejected' : 'disabled';
    return ADM.state;
  }
  async function login(email, pw) {
    let r; try { r = await authPost('accounts:signInWithPassword', { email, password: pw, returnSecureToken: true }); } catch (e) { throw new Error(authErr(e.message)); }
    if (r.mfaPendingCredential) {
      const f = (r.mfaInfo || []).find(x => x.totpInfo) || (r.mfaInfo || [])[0];
      if (!f) throw new Error('Für dieses Konto ist ein zweiter Faktor eingerichtet, den diese Seite nicht kennt.');
      MFA = { cred: r.mfaPendingCredential, id: f.mfaEnrollmentId }; return { mfa: true };
    }
    setTokens(r.idToken, r.refreshToken); return { state: await kontoPruefen() };
  }
  async function loginMfa(code) {
    if (!MFA) throw new Error('Die Anmeldung ist abgelaufen. Bitte neu anmelden.');
    let r; try { r = await authPost('accounts/mfaSignIn:finalize', { mfaPendingCredential: MFA.cred, mfaEnrollmentId: MFA.id, totpVerificationInfo: { verificationCode: code } }, 'v2'); } catch (e) { throw new Error(authErr(e.message)); }
    MFA = null; setTokens(r.idToken, r.refreshToken); return { state: await kontoPruefen() };
  }
  // Sitzung aus dem Tab wiederherstellen (auch eine Anmeldung aus Monster oder Verwaltung). Ergebnis: Zustand oder false.
  async function restore() {
    if (!accountsOn()) return false; if (ADM && ADM.state) return ADM.state;
    const s = sessGet('mm_adm'); if (!s || !s.refreshToken) return false;
    try { setTokens(s.idToken, s.refreshToken); await fresh(); return await kontoPruefen(); } catch (e) { logout(); return false; }
  }
  // nach dem Klick auf den Bestätigungslink: Token neu holen (enthält dann email_verified) und Zustand neu prüfen
  async function neuPruefen() { if (!ADM) return false; await fresh(true); return kontoPruefen(); }
  async function bestaetigungSenden() { await fresh(); await authPost('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: ADM.idToken }); }
  async function passwortLink(email) { await authPost('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: String(email || '').trim() }); }
  function logout() { ADM = null; MFA = null; sessSet('mm_adm', null); }
  // Überall abmelden: alle Anmeldungen vor jetzt werden ungültig (Regel validAfter), danach auch hier abmelden
  async function ueberallAbmelden() { if (!ADM) return; await cPut('members/' + ADM.uid + '/validAfter', TS); logout(); }
  const can = p => !!(ADM && ADM.perms && ADM.perms[p]);
  // Schulen, an denen das Konto Schul-Verwaltung ist (neu: je Schule; alt: Rolle des Kontos)
  function svSchulen() {
    if (!ADM || !ADM.me || !ADM.me.schools) return [];
    const alle = Object.keys(ADM.me.schools).filter(x => ADM.me.schools[x]), st = ADM.st || {};
    if (ADM.acc && ADM.acc.role === SCHOOL_ADMIN) return alle;
    return alle.filter(x => st[x] && st[x].role === SCHOOL_ADMIN && st[x].status === 'active');
  }
  // ohne Schule: an irgendeiner Schule; mit Schule: genau dort
  const istSchulVerwaltung = sid => !!(ADM && ADM.state === 'ok' && (sid ? svSchulen().includes(sid) : svSchulen().length > 0));
  const altesSV = () => !!(ADM && ADM.acc && ADM.acc.role === SCHOOL_ADMIN);
  const istAdmin = () => !!(ADM && ADM.state === 'ok' && PERMS.some(p => p !== 'classes_own' && can(p)));
  async function audit(action, target, kind) {
    if (!ADM) return;
    try { await cPost('auditLog', { at: TS, by: ADM.uid, email: ADM.email, action: String(action).slice(0, 200), target: String(target || '').slice(0, 160), result: 'ok', kind: kind || 'class' }); } catch (e) { /* Protokollfehler blockieren nichts */ }
  }

  /* Eigene Angaben ändern (30.12.2026): Anrede, Vorname, Nachname im Konto und im Kollegium jeder eigenen Schule.
     E-Mail (= Anmeldung) und Schule bleiben unverändert. Braucht die Datenbank-Regeln vom 30.12. */
  async function meineAngaben(d) {
    if (!ADM || !ADM.me) throw new Error('Bitte zuerst anmelden.');
    const vorname = String(d.vorname || '').replace(/\s+/g, ' ').trim().slice(0, 40), nachname = String(d.nachname || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const neu = { vorname, nachname, anrede: String(d.anrede || '').slice(0, 20), name: (vorname + ' ' + nachname).trim().slice(0, 60) };
    await cPatch('members/' + ADM.uid, neu);
    Object.assign(ADM.me, neu);
    await trotzSperre(async () => {
      for (const sid of Object.keys(ADM.me.schools || {})) {
        const cur = await cTry('schoolTeachers/' + sid + '/' + ADM.uid); if (!cur) continue;
        try { await cPatch('schoolTeachers/' + sid + '/' + ADM.uid, { name: neu.name, anrede: neu.anrede }); if (ADM.st && ADM.st[sid]) Object.assign(ADM.st[sid], { name: neu.name, anrede: neu.anrede }); }
        catch (e) { /* beendeter Zugang an dieser Schule */ }
      }
    });
    return neu;
  }

  /* ---------------- Registrierung ---------------- */
  // Schulen mit Schullizenz für die Suche (öffentliches Verzeichnis, ohne Testschulen)
  let schulCache = null;
  async function schulVerzeichnis(neu) { if (!schulCache || neu) schulCache = (await cGet('schoolIndex')) || {}; return schulCache; }
  async function profilAnlegen(d) {
    const vorname = String(d.vorname || '').trim().slice(0, 40), nachname = String(d.nachname || '').trim().slice(0, 40);
    const doc = { email: ADM.email, name: (vorname + ' ' + nachname).trim().slice(0, 60), vorname, nachname, anrede: String(d.anrede || '').slice(0, 20),
      status: 'pending', active: false, validAfter: 0, created: TS, regSchool: d.sid, schools: { [d.sid]: true } };
    await cPut('members/' + ADM.uid, doc);
  }
  // schon angemeldet, aber noch ohne Profil (z. B. Bestätigung in einem anderen Browser): nur das Profil anlegen
  async function profilAbschliessen(d) {
    if (!ADM) throw new Error('Bitte zuerst anmelden.');
    try { await profilAnlegen(d); } catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Das Profil konnte nicht gespeichert werden. Bitte melde dich ab und wieder an und versuche es erneut.' : 'Keine Verbindung. Bitte Internet prüfen.'); }
    return kontoPruefen();
  }
  // d: {vorname, nachname, anrede, sid, email, passwort}
  async function registrieren(d) {
    let r; try { r = await authPost('accounts:signUp', { email: String(d.email).trim(), password: d.passwort, returnSecureToken: true }); } catch (e) { throw new Error(authErr(e.message)); }
    setTokens(r.idToken, r.refreshToken);
    lsSet('pf_reg', { email: ADM.email, vorname: d.vorname, nachname: d.nachname, anrede: d.anrede, sid: d.sid });
    try { await profilAnlegen(d); } catch (e) { /* wird bei der nächsten Anmeldung nachgeholt */ }
    try { await authPost('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: ADM.idToken }); } catch (e) { /* „erneut senden“ möglich */ }
    return kontoPruefen();
  }

  /* ---------------- Schul-Verwaltung ---------------- */
  const meineSchulen = () => (ADM && ADM.me && ADM.me.schools) ? Object.keys(ADM.me.schools).filter(s => ADM.me.schools[s] && !(ADM.st && ADM.st[s] && (ADM.st[s].status === 'disabled' || ADM.st[s].status === 'rejected'))) : [];
  async function kollegium(sid) { return (await cGet('schoolTeachers/' + sid)) || {}; }
  /* Anfragen bestätigen/ablehnen wirken auf das Konto (es wartet noch). Zugang beenden und wieder freischalten wirken
     nur an dieser Schule (24.12.2026): Eintrag im Kollegium und die Schule im Konto. Das Konto selbst bleibt aktiv. */
  async function lkSetzen(uid, sid, art) {
    const st = { freischalten: 'active', ablehnen: 'rejected', sperren: 'disabled', entsperren: 'active' }[art];
    if (art === 'freischalten' || art === 'ablehnen') {
      await cPatch('members/' + uid, art === 'freischalten' ? { status: 'active', active: true, approvedBy: ADM.uid, approvedAt: TS } : { status: 'disabled', active: false });
      await cPatch('schoolTeachers/' + sid + '/' + uid, { status: st });
    } else if (art === 'sperren') {
      await cPatch('schoolTeachers/' + sid + '/' + uid, { status: 'disabled' });
      await cPut('members/' + uid + '/schools/' + sid, null);
    } else {
      await cPut('members/' + uid + '/schools/' + sid, true);
      await cPatch('schoolTeachers/' + sid + '/' + uid, { status: 'active' });
      try { await cPatch('members/' + uid, { status: 'active', active: true }); } catch (e) { /* Konto war nicht gesperrt */ }
    }
    await audit({ freischalten: 'Lehrkraft freigeschaltet (Schul-Verwaltung)', ablehnen: 'Anfrage abgelehnt (Schul-Verwaltung)', sperren: 'Zugang an der Schule beendet (Schul-Verwaltung)', entsperren: 'Zugang an der Schule wieder freigeschaltet (Schul-Verwaltung)' }[art], uid + ' · ' + sid, 'accounts');
  }
  // Rolle an einer Schule: 'teacher' oder 'schoolAdmin' (nur für andere aktive Lehrkräfte dieser Schule)
  async function svRolle(uid, sid, role) {
    if (role !== 'teacher' && role !== SCHOOL_ADMIN) throw new Error('Unbekannte Rolle');
    await cPatch('schoolTeachers/' + sid + '/' + uid, { role });
    await audit(role === SCHOOL_ADMIN ? 'Zur Schul-Verwaltung gemacht (Schul-Verwaltung)' : 'Rolle Schul-Verwaltung entzogen (Schul-Verwaltung)', uid + ' · ' + sid, 'accounts');
  }

  /* ---------------- Klassen (ab Etappe 2: mit Konto, ohne Klassenpasswort) ----------------
     klassen/<Klassen-ID> = { t, d } – d sind die Klassendaten als JSON-Text (wie bisher, nur unverschlüsselt).
     Zugriff regelt der Server über classAcl/<Klasse>/<Konto>: Klassenleitung (alle Rechte) oder Mitlehrkraft.
     classMeta/<Klasse> (Schule, Stufe, Zusatz, Schuljahr), schoolClasses/<Schule>/<Klasse> (Klassenliste der Schule),
     schoolKids/<Schule>/<Code> (Schulverzeichnis: Name, Code, Klasse – ohne Lernstände).
     Alte Klassen (classes/<SHA-256 aus Klassenname>, verschlüsselt) werden einmalig mit dem alten Passwort umgezogen;
     die verschlüsselte Fassung bleibt als Sicherung liegen. */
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
  const MIT_PERMS = { class_view: true, class_edit: true, kids_manage: true };
  const newCid = () => bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
  // Jahrgangsstufe: eine Stufe (3) oder zwei Stufen zusammen, z. B. im SFZ (5/6). Gespeichert als stufe (untere) und stufeBis (obere).
  const stufeText = (stufe, bis) => stufe ? String(stufe) + (bis ? '/' + bis : '') : '';
  // „5/6“, „5“ oder 5 → {stufe, bis}; bis nur, wenn größer als stufe (höchstens 13)
  const stufeLesen = v => { const m = String(v == null ? '' : v).match(/^\s*(\d{1,2})\s*(?:[\/–-]\s*(\d{1,2}))?\s*$/); if (!m) return { stufe: 0, bis: 0 };
    const st = Math.max(1, Math.min(13, +m[1])), b = m[2] ? Math.min(13, +m[2]) : 0; return { stufe: st, bis: b > st ? b : 0 }; };
  const klassenName = (stufe, zusatz, bis) => { const sl = typeof stufe === 'string' && stufe.includes('/') ? stufeLesen(stufe) : { stufe, bis };
    return (stufeText(sl.stufe, sl.bis) + String(zusatz || '').trim()).slice(0, 40); };
  // laufendes Schuljahr: ab August das neue (z. B. 2026/27)
  // Heute – in Tests über window.PF_HEUTE (Zeitstempel) einstellbar
  const heute = () => new Date(window.PF_HEUTE || Date.now());
  // Schuljahr: beginnt für die Plattform am 1. August (z. B. 2026/27)
  function schuljahrJetzt(d) { d = d || heute(); const y = d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; return y + '/' + String((y + 1) % 100).padStart(2, '0'); }
  const schuljahrNach = sj => { const y = (parseInt(String(sj).slice(0, 4), 10) || heute().getFullYear()) + 1; return y + '/' + String((y + 1) % 100).padStart(2, '0'); };
  /* Stand einer Klasse beim Schuljahreswechsel:
     'alt'   – Klasse steht noch in einem vergangenen Schuljahr (ab 1. August)
     'endet' – Juni/Juli: das laufende Schuljahr endet bald, noch nicht ins nächste versetzt
     ''      – nichts zu tun */
  function wechselStand(meta) {
    const sj = (meta && meta.schuljahr) || '', jetzt = schuljahrJetzt(), m = heute().getMonth();
    if (!sj || sj < jetzt) return 'alt';
    if (sj === jetzt && (m === 5 || m === 6)) return 'endet';
    return '';
  }
  const zielSchuljahr = () => { const m = heute().getMonth(); return m >= 7 ? schuljahrJetzt() : schuljahrNach(schuljahrJetzt()); };
  const JAHR_MS = 365 * 86400000, WARN_MS = 304 * 86400000;   // Löschen nach einem Jahr ohne Klasse, Hinweis ab etwa 10 Monaten

  let K = null;   // geöffnete Klasse: {id, name, lastT, T, acl, meta, sid, schoolName}
  const KEY_KLASSE = 'pf_klasse';
  const ichName = () => (anzeigeName(ADM && ADM.me) || (ADM && ADM.email) || 'Lehrkraft').slice(0, 60);   // Sitzung: zuletzt geöffnete Klasse (gemeinsam mit MuDiverse und Spielen)

  async function pushT(T) {
    const t = Date.now();
    await cPut('klassen/' + K.id, { t, d: JSON.stringify(T) });
    K.lastT = t; K.T = T;
  }
  const parseT = doc => { const T = Object.assign(defaultT(), JSON.parse(doc.d)); plat(T); return T; };

  // Klassen des Kontos (members/<uid>/classes) mit Rolle und Schuldaten
  async function meineKlassen() {
    if (!ADM || !ADM.me) return [];
    try { await loadMe(); } catch (e) { /* letzter Stand */ }
    const liste = ADM.me && ADM.me.classes ? ADM.me.classes : {};
    const out = await Promise.all(Object.keys(liste).map(async cid => {
      const [acl, meta, neu] = await Promise.all([cTry('classAcl/' + cid + '/' + ADM.uid), cTry('classMeta/' + cid), cTry('klassen/' + cid + '/t')]);
      if (!acl) return null;
      if (!meta && !neu && !istAdmin()) return null;   // Klasse einer Schule, an der der Zugang beendet ist (nicht mehr lesbar)
      return { id: cid, name: (meta && meta.name) || liste[cid], meta: meta || {}, leitung: acl.owner === true, von: acl.by || '', seit: +acl.at || 0, umzug: !neu, aufgeloest: !!(meta && meta.aufgeloest) };
    }));
    return out.filter(k => k && !k.aufgeloest).sort((x, y) => String(y.meta.schuljahr || '').localeCompare(String(x.meta.schuljahr || '')) || (x.meta.stufe || 99) - (y.meta.stufe || 99) || x.name.localeCompare(y.name, 'de', { numeric: true }));
  }
  async function klasseOeffnen(cid) {
    if (!ADM || !ADM.me) throw new Error('Bitte zuerst mit deinem Konto anmelden.');
    let doc; try { doc = await cGet('klassen/' + cid); } catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Du hast keinen Zugang zu dieser Klasse.' : 'Keine Verbindung zur Cloud. Bitte Internet prüfen.'); }
    if (!doc || !doc.d) throw new Error('Diese Klasse ist noch nicht umgezogen oder wurde aufgelöst.');
    K = { id: cid, name: '', lastT: doc.t, T: parseT(doc), acl: null, meta: null, sid: '', schoolName: '' };
    await loadAcl();
    K.name = (K.meta && K.meta.name) || K.T.className || 'Klasse';
    sessSet(KEY_KLASSE, cid); return K;
  }
  async function klasseAnlegen(o) {
    const sid = o.sid, sl = stufeLesen(o.stufe), stufe = sl.stufe, bis = sl.bis, zusatz = String(o.zusatz || '').trim().slice(0, 12), schuljahr = o.schuljahr || schuljahrJetzt();
    if (!sid) throw new Error('Bitte eine Schule wählen.');
    if (!stufe) throw new Error('Bitte die Jahrgangsstufe wählen.');
    const name = klassenName(stufe, zusatz, bis), cid = newCid();
    const T = Object.assign(defaultT(), { className: name }); plat(T);
    try {
      await cPut('classMeta/' + cid, Object.assign({ school: sid, name, created: TS, stufe, zusatz, schuljahr }, bis ? { stufeBis: bis } : {}));
      await cPut('classAcl/' + cid + '/' + ADM.uid, { perms: CLASS_OWNER_PERMS, owner: true, name, at: TS, by: ADM.uid });
      await cPut('klassen/' + cid, { t: Date.now(), d: JSON.stringify(T) });
      await cPut('members/' + ADM.uid + '/classes/' + cid, name);
    } catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Dir fehlt das Recht, an dieser Schule Klassen anzulegen.' : 'Anlegen hat nicht geklappt. Bitte Internet prüfen.'); }
    await klasseOeffnen(cid);
    await schulKlasseEintragen().catch(() => {});
    await audit('Klasse angelegt', name + ' · ' + schuljahr).catch(() => {});
    return K;
  }
  // Eintrag in der Klassenliste der Schule aktuell halten (Name, Schuljahr, Klassenleitung)
  async function schulKlasseEintragen() {
    if (!K || !K.sid || !tPerm('class_edit')) return;
    const e = { name: K.name };
    if (K.meta.stufe) e.stufe = K.meta.stufe; if (K.meta.stufeBis) e.stufeBis = K.meta.stufeBis; if (K.meta.schuljahr) e.schuljahr = K.meta.schuljahr;
    if (K.acl.owner) e.leitung = ichName();
    else { const alt = await cTry('schoolClasses/' + K.sid + '/' + K.id); if (alt && alt.leitung) e.leitung = alt.leitung; }
    await cPut('schoolClasses/' + K.sid + '/' + K.id, e);
  }
  /* Änderung an den Klassendaten: immer zuerst den neuesten Stand laden (er kann im Monster
     geändert worden sein), dann nur die eigene Änderung anwenden und speichern.
     So werden Einstellungen des Monsters nie überschrieben. */
  async function updateClass(change) {
    if (!K) throw new Error('Keine Klasse geöffnet');
    const doc = await cGet('klassen/' + K.id);
    if (!doc || !doc.d) throw new Error('Die Klasse wurde aufgelöst.');
    let T = doc.t !== K.lastT ? parseT(doc) : K.T;
    if (doc.t !== K.lastT) K.lastT = doc.t;
    T = JSON.parse(JSON.stringify(T)); plat(T);
    const res = await change(T);
    const now = await cGet('klassen/' + K.id + '/t');   // kurz vor dem Speichern nochmals prüfen
    if (now !== K.lastT) throw Object.assign(new Error('Die Klasse wurde gerade an einem anderen Gerät geändert. Bitte noch einmal versuchen.'), { conflict: true });
    try { await pushT(T); }
    catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Dir fehlt das Recht, diese Klasse zu ändern.' : 'Speichern hat nicht geklappt. Bitte Internet prüfen.'); }
    return res;
  }
  async function reloadClass() { if (!K) throw new Error('Keine Klasse geöffnet'); return klasseOeffnen(K.id); }
  // nach dem Neuladen einer Seite: zuletzt geöffnete Klasse wieder öffnen (Konto muss angemeldet sein)
  async function tryAutoLogin() {
    const cid = sessGet(KEY_KLASSE); if (!cid || typeof cid !== 'string' || !ADM || !ADM.me) return false;
    try { await klasseOeffnen(cid); return true; } catch (e) { sessSet(KEY_KLASSE, null); return false; }
  }
  function classLogout() { K = null; sessSet(KEY_KLASSE, null); }
  /* Klasse auflösen (nur Klassenleitung): Klassendaten löschen, Mitlehrkräfte austragen.
     Die Kinder bleiben im Schulverzeichnis „ohne Klasse“ und können von einer anderen Klasse geholt werden. */
  async function classDelete(abschluss) {
    if (!K) return; if (!K.acl || !K.acl.owner) throw Object.assign(new Error('Nur die Klassenleitung kann die Klasse auflösen.'), { denied: true });
    const team = (await cTry('classAcl/' + K.id)) || {};
    for (const uid of Object.keys(team)) if (uid !== ADM.uid) { await cPut('members/' + uid + '/classes/' + K.id, null).catch(() => {}); await cPut('classAcl/' + K.id + '/' + uid, null).catch(() => {}); }
    const sk = (await cTry('schoolKids/' + K.sid)) || {};
    for (const code of Object.keys(sk)) if (sk[code].cid === K.id) { await cPatch('schoolKids/' + K.sid + '/' + code, Object.assign({ klasse: '', at: TS, ohne: TS }, abschluss ? { abschluss: true } : {})).catch(() => {}); await unlinkKid(code); }
    await cPatch('classMeta/' + K.id, { aufgeloest: TS });
    await cPatch('schoolClasses/' + K.sid + '/' + K.id, { aufgeloest: TS }).catch(() => {});
    await cPut('klassen/' + K.id, null);
    await cPut('members/' + ADM.uid + '/classes/' + K.id, null);
    await audit(abschluss ? 'Klasse abgeschlossen' : 'Klasse aufgelöst', K.name).catch(() => {});
    classLogout(); try { await loadMe(); } catch (e) { /* egal */ }
  }
  /* Versetzen: Stufe + 1, gleicher Zusatz (oder neuer), neues Schuljahr. Kinder, Codes und Spielstände bleiben.
     Der neue Name wird überall nachgezogen: Meta, Klassendaten, Schulverzeichnis, Klassenliste, Listen des Teams. */
  const naechsteStufe = M => { const st = Math.min(13, (M.stufe || 0) + 1) || 1, b = M.stufeBis ? Math.min(13, M.stufeBis + 1) : 0; return { stufe: st, bis: b > st ? b : 0 }; };
  async function versetzen(o) {
    if (!K || !K.acl || !K.acl.owner) throw Object.assign(new Error('Nur die Klassenleitung kann die Klasse versetzen.'), { denied: true });
    const M = K.meta || {}, sl = o && o.stufe ? stufeLesen(o.stufe) : naechsteStufe(M), stufe = sl.stufe || 1, bis = sl.bis || 0;
    const zusatz = String(o && o.zusatz != null ? o.zusatz : (M.zusatz || '')).trim().slice(0, 12), name = klassenName(stufe, zusatz, bis), sj = (o && o.schuljahr) || zielSchuljahr();
    await cPatch('classMeta/' + K.id, { name, stufe, stufeBis: bis || null, zusatz, schuljahr: sj });
    await updateClass(T => { T.className = name; protokollRein(T, [{ art: 'info', text: (o && o.umbenennen ? 'Klasse geändert: ' : 'Ins Schuljahr ' + sj + ' versetzt: ') + K.name + ' → ' + name }]); });
    const alt = K.name; K.name = name; K.meta = Object.assign({}, M, { name, stufe, zusatz, schuljahr: sj }); if (bis) K.meta.stufeBis = bis; else delete K.meta.stufeBis;
    const team = (await cTry('classAcl/' + K.id)) || {};
    for (const uid of Object.keys(team)) await cPut('members/' + uid + '/classes/' + K.id, name).catch(() => {});
    const sk = (await cTry('schoolKids/' + K.sid)) || {};
    for (const code of Object.keys(sk)) if (sk[code].cid === K.id && sk[code].klasse) await cPatch('schoolKids/' + K.sid + '/' + code, { klasse: name }).catch(() => {});
    await schulKlasseEintragen().catch(() => {});
    await audit(o && o.umbenennen ? 'Klasse geändert' : 'Klasse versetzt', alt + ' → ' + name + ' · ' + sj).catch(() => {});
    try { await loadMe(); } catch (e) { /* egal */ }
    return { name, schuljahr: sj };
  }

  /* ---------------- Schul-Verwaltung: Schuljahr, Topf „ohne Klasse“, Löschen nach einem Jahr ---------------- */
  // Kinder eines Schulverzeichnisses, die keiner Klasse zugeordnet sind
  const ohneKlasse = sk => Object.keys(sk || {}).filter(c => sk[c] && sk[c].klasse === '').map(c => Object.assign({ code: c, seit: sk[c].ohne || sk[c].at || 0 }, sk[c]));
  // Alle Daten eines Kindes löschen (Reihenfolge wichtig: die Regeln prüfen Zuordnung und Schulverzeichnis)
  async function kindLoeschen(sid, code) {
    for (const p of ['saves', 'act', 'sync', 'cmds', 'msaves/plumi-arena', 'monster']) await cPut(p + '/' + code, null).catch(() => {});
    await cPut('moved/' + code, true).catch(() => {});   // Code sperren, damit ein altes Gerät nichts neu anlegt
    await cPut('kidLinks/' + code, null).catch(() => {});
    await cPut('schoolKids/' + sid + '/' + code, null);
  }
  /* Kind sofort und vollständig löschen (30.12.2026): alles in EINEM Schreibvorgang, also ganz oder gar nicht.
     Erlaubt nach den Datenbank-Regeln: Lehrkraft mit Kinder-Recht in der Klasse des Kindes, Schul-Verwaltung der Schule, Plattform-Administration. */
  async function kindKomplettLoeschen(code, name) {
    if (!K || !K.sid) throw new Error('Keine Klasse geöffnet.');
    // Zuordnung und Verzeichniseintrag nachtragen, falls sie fehlen – daran erkennen die Regeln, wessen Kind es ist
    if (!(await cTry('kidLinks/' + code))) await linkKids([code]);
    let e = await cTry('schoolKids/' + K.sid + '/' + code);
    if (!e) { try { await schulEintrag(code, name); e = true; } catch (x) { /* dann ohne */ } }
    const w = { ['moved/' + code]: true };
    ['saves', 'act', 'sync', 'cmds', 'msaves/plumi-arena', 'monster', 'kidLinks'].forEach(p => { w[p + '/' + code] = null; });
    if (e) w['schoolKids/' + K.sid + '/' + code] = null;
    await cPatch('', w);
    await audit('Kind vollständig gelöscht', code).catch(() => {});
  }
  /* Schul-Verwaltung: Kind ohne Klasse vollständig löschen – ebenfalls in einem Schritt */
  async function svKindLoeschen(sid, code) {
    const w = { ['moved/' + code]: true, ['schoolKids/' + sid + '/' + code]: null };
    ['saves', 'act', 'sync', 'cmds', 'msaves/plumi-arena', 'monster', 'kidLinks'].forEach(p => { w[p + '/' + code] = null; });
    await trotzSperre(() => cPatch('', w));
    await audit('Kind vollständig gelöscht (ohne Klasse)', code).catch(() => {});
  }
  /* Beim Öffnen der Schul-Verwaltung: alte Einträge ohne Datum nachtragen, Kinder nach einem Jahr ohne Klasse löschen.
     Ergebnis: { klassen, kinder (ohne Klasse), bald (Löschung in ≤ 2 Monaten), geloescht } */
  async function svSchuljahr(sid) {
    const [kl, sk] = await Promise.all([cTry('schoolClasses/' + sid), cTry('schoolKids/' + sid)]);
    const jetzt = Date.now(), geloescht = [];
    for (const k of ohneKlasse(sk)) if (!sk[k.code].ohne) { try { await cPatch('schoolKids/' + sid + '/' + k.code, { ohne: k.at || TS }); sk[k.code].ohne = k.at; } catch (e) { /* nächstes Mal */ } }
    let kinder = ohneKlasse(sk);
    for (const k of kinder.filter(x => x.ohne && jetzt - x.ohne > JAHR_MS)) {
      try { await kindLoeschen(sid, k.code); geloescht.push(k); } catch (e) { /* nächstes Mal */ }
    }
    if (geloescht.length) { await audit('Kinder nach einem Jahr ohne Klasse gelöscht', geloescht.length + ' · ' + geloescht.map(k => k.code).join(', ')).catch(() => {}); const weg = new Set(geloescht.map(k => k.code)); kinder = kinder.filter(k => !weg.has(k.code)); }
    kinder.forEach(k => { k.loeschAm = (k.ohne || jetzt) + JAHR_MS; });
    const zahl = Object.values(sk || {}).filter(x => x && x.klasse && !(x.cid && (kl || {})[x.cid] && kl[x.cid].aufgeloest)).length;
    return { klassen: kl || {}, zahl, kinder, bald: kinder.filter(k => jetzt - (k.ohne || jetzt) > WARN_MS), geloescht };
  }
  // Notfall: Kinder einer Klasse, deren Klassenleitung nicht mehr da ist, in den Topf „ohne Klasse“ geben
  async function svFreigeben(sid, cid) {
    const sk = (await cTry('schoolKids/' + sid)) || {}; let n = 0;
    for (const code of Object.keys(sk)) if (sk[code].cid === cid && sk[code].klasse !== '') { await cPatch('schoolKids/' + sid + '/' + code, { klasse: '', ohne: TS }); n++; }
    await cPatch('schoolClasses/' + sid + '/' + cid, { aufgeloest: TS });
    await audit('Klasse freigegeben (Schul-Verwaltung)', cid + ' · ' + n + ' Kinder').catch(() => {});
    return n;
  }

  /* ---------------- Klassenrechte ---------------- */
  const tPerm = p => !!(K && K.acl && K.acl.perms && K.acl.perms[p]);
  async function loadAcl() {
    if (!K) return; K.acl = null; K.meta = null; K.sid = ''; K.schoolName = ''; K.lizenz = { art: 'ok' }; nurLesen = false;
    if (!ADM || !ADM.me) return;
    K.acl = await cTry('classAcl/' + K.id + '/' + ADM.uid);
    if (!K.acl) return;
    K.meta = (await cTry('classMeta/' + K.id)) || {};
    K.sid = K.meta.school || '';
    const ix = K.sid ? ((await cTry('schoolIndex/' + K.sid)) || (await cTry('schools/' + K.sid)) || {}) : {};
    K.schoolName = ix.name || '';
    K.lizenz = lizenzStand(ix); nurLesen = K.lizenz.art === 'gesperrt';
  }
  async function linkKids(codes) {
    if (!K || !K.sid || !tPerm('kids_manage')) return { ok: 0, foreign: [] };
    let ok = 0; const foreign = [];
    for (const c of codes) {
      if (await cTry('kidLinks/' + c + '/classes/' + K.id)) { ok++; continue; }
      try { await cPatch('kidLinks/' + c, { ['classes/' + K.id]: { since: TS } }); ok++; }
      catch (e) { try { await cPatch('kidLinks/' + c, { school: K.sid, ['classes/' + K.id]: { since: TS } }); ok++; } catch (e2) { foreign.push(c); } }
    }
    return { ok, foreign };
  }
  async function unlinkKid(code) { if (!K || !K.acl || !tPerm('kids_manage')) return; try { await cPut('kidLinks/' + code + '/classes/' + K.id, null); } catch (e) { /* wie im Monster */ } }

  /* ---------------- Team der Klasse (Klassenleitung, Mitlehrkräfte) ---------------- */
  async function team() {
    if (!K) return [];
    const [acl, kol] = await Promise.all([cTry('classAcl/' + K.id), K.sid ? cTry('schoolTeachers/' + K.sid) : null]);
    return Object.keys(acl || {}).map(uid => { const p = (kol || {})[uid] || {};
      return { uid, leitung: acl[uid].owner === true, name: p.name || (uid === ADM.uid ? ichName() : 'Lehrkraft'), email: p.email || '', anrede: p.anrede || '', ich: uid === ADM.uid }; })
      .sort((x, y) => (y.leitung - x.leitung) || x.name.localeCompare(y.name, 'de'));
  }
  async function teamHinzu(uid) {
    if (!tPerm('class_share')) throw Object.assign(new Error('Nur die Klassenleitung kann Lehrkräfte hinzufügen.'), { denied: true });
    try {
      await cPut('classAcl/' + K.id + '/' + uid, { perms: MIT_PERMS, name: K.name, at: TS, by: ADM.uid });
      await cPut('members/' + uid + '/classes/' + K.id, K.name);
    } catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Diese Lehrkraft kann nicht hinzugefügt werden (nicht freigeschaltet oder an einer anderen Schule).' : 'Hinzufügen hat nicht geklappt. Bitte Internet prüfen.'); }
    await audit('Mitlehrkraft hinzugefügt', K.name + ' · ' + uid).catch(() => {});
  }
  async function teamEntfernen(uid) {
    if (!tPerm('class_share')) throw Object.assign(new Error('Nur die Klassenleitung kann Lehrkräfte entfernen.'), { denied: true });
    await cPut('members/' + uid + '/classes/' + K.id, null);
    await cPut('classAcl/' + K.id + '/' + uid, null);
    await audit('Mitlehrkraft entfernt', K.name + ' · ' + uid).catch(() => {});
  }
  /* Klassenleitung an eine Mitlehrkraft der Klasse übergeben; man selbst bleibt als Mitlehrkraft im Team. */
  async function leitungUebergeben(uid) {
    if (!K || !K.acl || !K.acl.owner) throw Object.assign(new Error('Nur die Klassenleitung kann die Klassenleitung übergeben.'), { denied: true });
    const ziel = await cTry('classAcl/' + K.id + '/' + uid);
    if (!ziel) throw new Error('Diese Lehrkraft ist noch nicht im Team. Füge sie zuerst als Mitlehrkraft hinzu.');
    try {
      await cPut('classAcl/' + K.id + '/' + uid, { perms: CLASS_OWNER_PERMS, owner: true, name: K.name, at: TS, by: ADM.uid });
      await cPut('classAcl/' + K.id + '/' + ADM.uid, { perms: MIT_PERMS, name: K.name, at: TS, by: ADM.uid, nach: uid });
    } catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Übergabe nicht möglich: Die Lehrkraft muss freigeschaltet und an dieser Schule sein.' : 'Übergabe hat nicht geklappt. Bitte Internet prüfen.'); }
    const p = K.sid ? ((await cTry('schoolTeachers/' + K.sid + '/' + uid)) || {}) : {};
    if (K.sid) await cPatch('schoolClasses/' + K.sid + '/' + K.id, { leitung: String(p.name || 'Lehrkraft').slice(0, 60) }).catch(() => {});
    await audit('Klassenleitung übergeben', K.name + ' · an ' + uid).catch(() => {});
    await loadAcl();
  }
  async function klasseVerlassen() {
    if (!K || !K.acl || K.acl.owner) throw new Error('Die Klassenleitung kann die Klasse nicht verlassen.');
    await cPut('members/' + ADM.uid + '/classes/' + K.id, null);
    await cPut('classAcl/' + K.id + '/' + ADM.uid, null);
    classLogout(); try { await loadMe(); } catch (e) { /* egal */ }
  }

  /* ---------------- Schulverzeichnis der Kinder und Klassenwechsel ----------------
     schoolKids/<Schule>/<Code> = { name, cid (aktuelle Klasse), klasse (Name), von (vorherige Klasse), durch, at }.
     Abgeben: die bisherige Klasse setzt cid auf die neue Klasse. Holen: die neue Klasse setzt cid auf sich.
     Die jeweils andere Klasse gleicht beim nächsten Öffnen ab (schulAbgleich) und bekommt einen Hinweis im Protokoll. */
  const schulKinder = async sid => (await cTry('schoolKids/' + (sid || (K && K.sid)))) || {};
  const schulKlassen = async sid => (await cTry('schoolClasses/' + (sid || (K && K.sid)))) || {};
  async function schulEintrag(code, name, von) {
    if (!K || !K.sid) return;
    const e = { name: trimName(name || '').slice(0, 40) || 'Kind', cid: K.id, klasse: K.name, at: TS }; if (von) { e.von = von; e.durch = ichName(); }
    await cPut('schoolKids/' + K.sid + '/' + code, e);
  }
  async function schulEintragName(code, name) {
    if (!K || !K.sid) return; try { const e = await cTry('schoolKids/' + K.sid + '/' + code); if (e && e.cid === K.id) await cPatch('schoolKids/' + K.sid + '/' + code, { name: trimName(name).slice(0, 40) }); } catch (e) { /* holt der Abgleich nach */ }
  }
  async function schulEintragWeg(code) {
    if (!K || !K.sid) return; try { const e = await cTry('schoolKids/' + K.sid + '/' + code); if (e && e.cid === K.id) await cPut('schoolKids/' + K.sid + '/' + code, null); } catch (e) { /* egal */ }
  }
  // Kinder an eine andere Klasse der Schule abgeben
  async function abgeben(kids, ziel) {
    const ok = [];
    for (const k of kids) {
      try { await cPut('schoolKids/' + K.sid + '/' + k.code, { name: trimName(k.name).slice(0, 40) || 'Kind', cid: ziel.id, klasse: String(ziel.name).slice(0, 40), von: K.id, durch: ichName(), at: TS }); ok.push(k); } catch (e) { /* unten gemeldet */ }
    }
    if (ok.length) {
      await updateClass(T => { ausKlasse(T, ok.map(k => k.code)); protokollRein(T, ok.map(k => ({ art: 'info', code: k.code, text: k.name + ' (' + fmtCode(k.code) + ') an ' + ziel.name + ' abgegeben' }))); });
      for (const k of ok) await unlinkKid(k.code);
    }
    return { ok: ok.length, fehler: kids.length - ok.length };
  }
  // Kinder aus dem Schulverzeichnis in diese Klasse holen
  async function holen(eintraege) {
    const ok = [];
    for (const e of eintraege) {
      try { await cPut('schoolKids/' + K.sid + '/' + e.code, { name: trimName(e.name).slice(0, 40) || 'Kind', cid: K.id, klasse: K.name, von: e.cid || '', durch: ichName(), at: TS }); ok.push(e); } catch (err) { /* unten gemeldet */ }
    }
    if (ok.length) {
      await updateClass(T => { const P = plat(T); ok.forEach(e => { if (!P.kinder[e.code]) P.kinder[e.code] = { name: trimName(e.name) || 'Kind', code: e.code, created: Date.now(), vorhanden: true }; });
        protokollRein(T, ok.map(e => ({ art: 'ok', code: e.code, text: e.name + ' (' + fmtCode(e.code) + ') aus ' + (e.klasse || 'ohne Klasse') + ' geholt' }))); });
      await linkKids(ok.map(e => e.code));
    }
    return { ok: ok.length, fehler: eintraege.length - ok.length, liste: ok };
  }
  function ausKlasse(T, codes) {
    const P = plat(T), set = new Set(codes);
    codes.forEach(c => { delete P.kinder[c]; });
    Object.keys(T.students || {}).forEach(id => { if (set.has(T.students[id].code)) { delete T.students[id]; if (T.open && T.open.scans) delete T.open.scans[id]; } });
  }
  /* Abgleich mit dem Schulverzeichnis beim Öffnen der Klasse:
     – Kinder der Klasse ohne Eintrag → eintragen (z. B. nach dem Umzug einer alten Klasse)
     – Kinder, die von hier weggegeben/geholt wurden (cid ≠ diese Klasse, von = diese Klasse) → aus der Klasse nehmen
     – Kinder, die an diese Klasse abgegeben wurden (cid = diese Klasse, noch nicht in der Liste) → aufnehmen */
  async function schulAbgleich() {
    const r = { weg: [], neu: [], anderswo: [] };
    if (!K || !K.sid || !tPerm('kids_manage')) return r;
    const sk = await schulKinder(), liste = kinderListe(K.T).filter(k => k.code), hier = new Set(liste.map(k => k.code));
    for (const k of liste) {
      const e = sk[k.code];
      if (!e) { try { await schulEintrag(k.code, k.name); } catch (err) { /* nächstes Mal */ } }
      else if (e.cid !== K.id) { if (e.von === K.id) r.weg.push({ code: k.code, name: k.name, klasse: e.klasse || 'ohne Klasse', durch: e.durch || '' }); else r.anderswo.push({ code: k.code, klasse: e.klasse || '' }); }
    }
    Object.keys(sk).forEach(code => { const e = sk[code]; if (e.cid === K.id && !hier.has(code) && validCode(code)) r.neu.push({ code, name: e.name, von: e.von || '', durch: e.durch || '' }); });
    if (r.weg.length || r.neu.length) {
      const namen = await schulKlassen().catch(() => ({}));
      await updateClass(T => {
        const P = plat(T);
        ausKlasse(T, r.weg.map(k => k.code));
        r.neu.forEach(k => { if (!P.kinder[k.code]) P.kinder[k.code] = { name: trimName(k.name) || 'Kind', code: k.code, created: Date.now(), vorhanden: true }; });
        protokollRein(T, r.weg.map(k => ({ art: 'info', code: k.code, text: k.name + ' (' + fmtCode(k.code) + ') ist jetzt in ' + k.klasse + (k.durch ? ' – geholt von ' + k.durch : '') }))
          .concat(r.neu.map(k => ({ art: 'ok', code: k.code, text: k.name + ' (' + fmtCode(k.code) + ') ist neu in der Klasse' + (k.von && namen[k.von] ? ' – kommt aus ' + namen[k.von].name : '') + (k.durch ? ' (' + k.durch + ')' : '') }))));
      });
      for (const k of r.weg) await unlinkKid(k.code);
      if (r.neu.length) await linkKids(r.neu.map(k => k.code));
    }
    return r;
  }

  /* ---------------- Umzug einer alten Klasse (Klassenname + Klassenpasswort) ----------------
     Einmalig: alte Daten entschlüsseln, mit dem Konto verbinden und als neue Klasse speichern.
     Die Klassen-ID bleibt gleich, damit Kinder-Zuordnungen und Nachrichten weiter passen. */
  async function altUebernehmen(name, pw, sid) {
    if (!ADM || !ADM.me) throw new Error('Bitte zuerst mit deinem Konto anmelden.');
    const id = await classId(name);
    let doc; try { doc = await cGet('classes/' + id); } catch (e) { throw new Error('Keine Verbindung zur Cloud. Bitte Internet prüfen.'); }
    if (!doc || !doc.d) throw new Error('Eine alte Klasse mit diesem Namen gibt es nicht. Prüfe die Schreibweise.');
    let T; try { const key = await deriveKey(pw, fromB64(doc.s)); T = Object.assign(defaultT(), JSON.parse(tDec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(doc.iv) }, key, fromB64(doc.d))))); }
    catch (e) { throw new Error('Das alte Klassenpasswort stimmt nicht.'); }
    plat(T);
    const [acl, meta, schon] = await Promise.all([cTry('classAcl/' + id + '/' + ADM.uid), cTry('classMeta/' + id), cTry('klassen/' + id + '/t')]);
    if (schon && acl) { await cPut('members/' + ADM.uid + '/classes/' + id, (meta && meta.name) || String(T.className || name).slice(0, 40)).catch(() => {}); return klasseOeffnen(id); }
    const klName = String((meta && meta.name) || T.className || name).slice(0, 40);
    try {
      if (!meta) await cPut('classMeta/' + id, { school: sid, name: klName, created: TS, schuljahr: schuljahrJetzt() });
      if (!acl) await cPut('classAcl/' + id + '/' + ADM.uid, { perms: CLASS_OWNER_PERMS, owner: true, name: klName, at: TS, by: ADM.uid });
      await cPut('klassen/' + id, { t: Date.now(), d: JSON.stringify(T) });
      await cPut('members/' + ADM.uid + '/classes/' + id, klName);
    } catch (e) { if (e.lizenz) throw e; throw new Error(e.denied ? 'Diese Klasse gehört schon einer anderen Lehrkraft. Bitte die Klassenleitung, dich hinzuzufügen.' : 'Umzug hat nicht geklappt. Bitte Internet prüfen.'); }
    await klasseOeffnen(id);
    await schulKlasseEintragen().catch(() => {});
    await audit('Alte Klasse umgezogen', klName).catch(() => {});
    return K;
  }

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
  // Ändert t nicht, damit das MuDiverse nichts neu ausführt.
  async function sendVorgabe(code, spiel, v) {
    let cur = {}; try { cur = (await cGet('cmds/' + code)) || {}; } catch (e) { /* leer */ }
    const vg = Object.assign({}, cur.vorgaben || {});
    if (v) vg[spiel] = v; else delete vg[spiel];
    const neu = Object.assign({}, cur, via()); if (Object.keys(vg).length) neu.vorgaben = vg; else delete neu.vorgaben;
    await cPut('cmds/' + code, neu);
  }

  /* ---------------- Lehrer-Spielkonto ----------------
     Eigener Spielcode je Lehrkraft, aus der Konto-Kennung berechnet (auf jedem Gerät gleich, nichts zu speichern).
     Er steht in keiner Klasse und taucht in keiner Auswertung auf. */
  async function lehrerCode() {
    if (!ADM) throw new Error('Bitte zuerst anmelden.');
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('zahlorama-lehrkraft|' + ADM.uid)));
    return Array.from(h.slice(0, 8), b => CODE_ALPHA[b % 32]).join('');
  }

  /* ---------------- Lesen von Spieldaten ---------------- */
  const readCmd = code => cTry('cmds/' + code);
  /* Lizenzstand aus dem Schulverzeichnis: {art: 'ok'|'bald'|'kulanz'|'gesperrt', bis, ab}
     bald = höchstens 30 Tage bis Ablauf · kulanz = abgelaufen, läuft noch bis ab · gesperrt = ab erreicht */
  function lizenzStand(ix) {
    const bis = ix && +ix.lizBis, ab = ix && +ix.sperrAb, jetzt = Date.now();
    if (!bis || !ab) return { art: 'ok' };
    if (jetzt >= ab) return { art: 'gesperrt', bis, ab };
    if (jetzt >= bis) return { art: 'kulanz', bis, ab };
    if (bis - jetzt <= 30 * 86400000) return { art: 'bald', bis, ab };
    return { art: 'ok', bis, ab };
  }
  // Für Kinder: Schule aus der Nachricht der Lehrkraft (cmds/<Code>.pf.sid) → gesperrt?
  async function kindGesperrt(cmd) { const sid = cmd && cmd.pf && cmd.pf.sid; if (!sid) return false; try { return lizenzStand(await cTry('schoolIndex/' + sid)).art === 'gesperrt'; } catch (e) { return false; } }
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
    if (window.ZTest && window.ZTest.an(code)) return;   // Testkind (kern/testmodus.js): Runden zählen nirgends
    const g = String(runde.g || ''); if (!/^[a-z0-9-]{2,40}$/.test(g)) throw new Error('Ungültige Spiel-ID');
    const schon = await cTry('act/' + code + '/' + schluessel);
    await cPatch('act/' + code, { [schluessel]: runde });
    if (schon) return;   // Summe nicht doppelt zählen
    const cur = (await cTry('sync/' + code + '/games/' + g)) || {};
    await cPatch('sync/' + code, { ['games/' + g]: {
      runden: (+cur.runden || 0) + 1, richtig: (+cur.richtig || 0) + (+runde.c || 0), falsch: (+cur.falsch || 0) + (+runde.f || 0),
      lastRound: runde.t || Date.now(), v: runde.v || '' } });
  }

  /* ---------------- Stufen der Spiele (plattform/stufen.js, 23.12.2026) ----------------
     sync/<Code>/stufen/<Spiel-ID> = { <Bereich>: { o, s1: {st, n, w, z, t}, … } } – Kind schreibt, Lehrkraft liest. */
  const stufenLesen = (code, spiel) => cGet('sync/' + code + '/stufen/' + spiel);
  async function stufenSchreiben(code, spiel, d) {
    if (!validCode(code)) throw new Error('Ungültiger Code');
    if (!/^[a-z0-9-]{2,40}$/.test(String(spiel || ''))) throw new Error('Ungültige Spiel-ID');
    if (window.ZTest && window.ZTest.an(code)) return;   // Testkind: nichts speichern
    await cPut('sync/' + code + '/stufen/' + spiel, d);
  }

  /* ---------------- Kinderliste der Klasse (eine Quelle für alle Spiele) ----------------
     Maßgeblich ist die Klasse in der Cloud. Kinder stehen in T.plattform.kinder (angelegt in der Plattform)
     und/oder in T.students (Klassenliste des MuDiverse, mit Spielstand-Schnappschuss).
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
       cmds/<Code>.name     Name (Plattform-Kind oder ausstehende Namensänderung)  → MuDiverse, Kontospiel, Zehnerübergang
       cmds/<Code>.pf       freigeschaltete Spiele und Auftrag                       → Kinder-Startseite
       cmds/<Code>.vorgaben Vorgaben der Lehrkraft je Spiel                          → z. B. Zehnerübergang
       kidLinks/<Code>      Zuordnung zur Klasse (nur bei abgesicherten Klassen)
     Außerdem: Ist das Kind schon in der Klassenliste des MuDiverse? Code in der Verwaltung geändert (moved)?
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
      if (moved) { r.moved = true; r.status = 'fehler'; r.probleme.push('Der Code wurde in der Verwaltung ersetzt. Bitte den neuen Code eintragen.'); return r; }
      cmd = cmd || null;
      const patch = {};
      // Name: Plattform-Kinder immer, Monster-Kinder nur bei ausstehender Namensänderung
      const sollName = k.quelle === 'plattform' ? k.name : k.pendingName;
      if (sollName && (!cmd || cmd.name !== sollName)) patch.name = sollName;
      try {
        if (patch.name) { await sendCmd(k.code, { name: patch.name }); r.repariert.push('Name „' + patch.name + '“ an das Kind gesendet'); cmd = Object.assign({}, cmd, { name: patch.name }); }
        if (pf) {
          const ist = cmd && cmd.pf ? JSON.stringify({ s: cmd.pf.spiele || [], a: cmd.pf.auftrag || null, af: cmd.pf.auftraege || [], sid: cmd.pf.sid || '' }) : '', soll = JSON.stringify({ s: pf.spiele || [], a: pf.auftrag || null, af: pf.auftraege || [], sid: pf.sid || '' });
          if (ist !== soll) { await sendPlatform(k.code, pf); if (cmd && cmd.pf && !opt.pfGewollt) r.repariert.push('Freigaben und Auftrag aktualisiert'); }
        }
        const V = P.vorgaben && typeof P.vorgaben === 'object' ? P.vorgaben : {};
        for (const spiel of Object.keys(V)) {
          const d = V[spiel] || {}, soll = (d.kinder && d.kinder[k.code]) || d.klasse || null, ist = (cmd && cmd.vorgaben && cmd.vorgaben[spiel]) || null;
          if ((soll ? soll.t : 0) !== (ist ? ist.t : 0)) { await sendVorgabe(k.code, spiel, soll); r.repariert.push('Vorgabe für ' + spiel + ' übertragen'); }
        }
      } catch (e) { r.status = 'fehler'; r.probleme.push('Übertragen an das Kind fehlgeschlagen: ' + fehlerText(e)); }
      if (k.doppelt > 1) r.probleme.push('Steht ' + k.doppelt + '× in der Klassenliste des MuDiverse (wird dort beim nächsten Öffnen zusammengeführt).');
      if (!k.imMonster) { r.hinweis = save ? 'spielt schon – wird beim Öffnen der MuDiverse-Auswertung übernommen' : 'wird beim Öffnen der MuDiverse-Auswertung angelegt'; if (r.status === 'ok') r.status = 'wartet'; }
      else if (save === null && k.imMonster) r.hinweis = 'kein Spielstand in der Cloud – das Kind hat sich noch nicht mit dem Code angemeldet';
      return r;
    }
    async function arbeiter() { while (i < ks.length) { const k = ks[i++]; res[k.code] = await eins(k); } }
    await Promise.all([arbeiter(), arbeiter(), arbeiter(), arbeiter()]);
    // Zuordnung zur Klasse (abgesicherte Klassen)
    if (K.acl && K.sid && tPerm('kids_manage') && ks.length) {
      try { const l = await linkKids(ks.map(k => k.code)); l.foreign.forEach(c => { const r = res[c]; if (r) { r.status = 'fehler'; r.probleme.push('Gehört zu einer anderen Schule – Zuordnung nicht möglich.'); } }); }
      catch (e) { log.push({ art: 'fehler', text: 'Zuordnung der Kinder zur Klasse fehlgeschlagen: ' + fehlerText(e) }); }
    }
    // Kind ist in eine andere Schule umgezogen (alter Code gesperrt und gehört zu einer fremden Schule): aus der Klasse nehmen (01.01.2027)
    const umgezogen = ks.filter(k => res[k.code] && res[k.code].moved && res[k.code].probleme.some(p => /andere[nr]? Schule/.test(p)));
    if (umgezogen.length) {
      try {
        await updateClass(T2 => {
          umgezogen.forEach(k => {
            Object.keys(T2.students || {}).forEach(id => { if (T2.students[id] && T2.students[id].code === k.code) { delete T2.students[id]; if (T2.open && T2.open.scans) delete T2.open.scans[id]; } });
            delete plat(T2).kinder[k.code];
          });
          protokollRein(T2, umgezogen.map(k => ({ art: 'info', code: k.code, text: k.name + ' (' + fmtCode(k.code) + ') ist in eine andere Schule umgezogen und wurde aus der Klasse genommen' })));
        });
        umgezogen.forEach(k => { const r = res[k.code]; r.status = 'ok'; r.probleme = []; r.entfernt = true; r.hinweis = 'in eine andere Schule umgezogen – aus der Klasse genommen'; });
      } catch (e) { log.push({ art: 'fehler', text: 'Umgezogene Kinder konnten nicht aus der Klasse genommen werden: ' + fehlerText(e) }); }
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
    accountsOn, login, loginMfa, restore, logout, ueberallAbmelden, can, get ADM() { return ADM; }, loadMe, kontoPruefen, neuPruefen, bestaetigungSenden, passwortLink,
    istSchulVerwaltung, svSchulen, altesSV, kollegiumLaden, svRolle, istAdmin, anzeigeName, meineAngaben, schulVerzeichnis, registrieren, profilAbschliessen, meineSchulen, kollegium, lkSetzen, audit, emailKey,
    lehrerCode, kindKomplettLoeschen, svKindLoeschen, meineKlassen, klasseOeffnen, klasseAnlegen, schuljahrJetzt, schuljahrNach, zielSchuljahr, wechselStand, heute, versetzen, ohneKlasse, svSchuljahr, svFreigeben, JAHR_MS, klassenName, stufeText, stufeLesen, naechsteStufe, updateClass, reloadClass, tryAutoLogin, classLogout, classDelete, get K() { return K; }, plat,
    tPerm, loadAcl, linkKids, unlinkKid, team, teamHinzu, teamEntfernen, leitungUebergeben, klasseVerlassen, schulKlasseEintragen,
    schulKinder, schulKlassen, schulEintrag, schulEintragName, schulEintragWeg, abgeben, holen, schulAbgleich, altUebernehmen,
    sendCmd, sendPlatform, readCmd, lizenzStand, kindGesperrt, trotzSperre, get nurLesen() { return nurLesen; }, readSync, readMoved, readActs, readSaveName, readPlatform, cTry,
    rundenSchluessel, rundeMelden, sendVorgabe, stufenLesen, stufenSchreiben,
    kinderListe, nameKey, protokollRein, abgleich, ereignisMelden, fehlerText
  };
})();
