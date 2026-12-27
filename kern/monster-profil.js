// Zahlorama – Monster-Profil eines Kindes (Bauplan Monster-Profil, 19.12.2026)
// Ein Monster je Kind für die ganze Plattform. Alle Spiele leveln dasselbe Monster.
// Braucht vorher: kern/monster-plumi.js, kern/monster-teile.js (alle Gegenstände) und kern/monster.js (Stufen, Formen).
// Speicherort: Gerät (localStorage „zr_mp_v1:<Code>“) und Cloud monster/<Code>:
//   aussehen          {eq: {Platz: Kennung}, form, merk: {fl, ho, au}, anim, t}   – das Neueste gilt
//   own/<Kennung>     {h: Herkunft, t}                                            – Gegenstände (Kennung = „Platz:Name“, z. B. „head:safari“)
//   formen/<Form>     Zeit                                                         – gekaufte oder erspielte Grundformen
//   merkmale/<Kennung> Zeit                                                        – freigeschaltete Weltmerkmale, z. B. „fl:blatt“
//   xp/<Schlüssel>    {x, g: Spiel, d: Tag}                                         – XP-Ereignisse, werden addiert
//   geld/<Börse>/<Schlüssel> {b: Betrag (+/−), w: Grund, t}                         – Kontostand = Summe; Börsen: monster, mudi, plumi, pizza
//   pass/<Spiel>      Stand des Passes dieses Spiels (verwaltet das Spiel)
//   neu/<Kennung>     1                                                             – noch nicht im Umkleidezimmer angesehen
// Level-Belohnungen werden mit festen Schlüsseln geschrieben (z. B. geld/monster/lv24): So zahlt auch ein zweites Gerät nie doppelt.
(function () {
  'use strict';
  /* ---------- Regeln (alle Werte an einer Stelle) ---------- */
  const REGEL = {
    XP_JE_AUFGABE: 10,        // XP je Aufgabe, die gleich richtig ist
    AUFGABEN_MAX: 10,         // höchstens so viele Aufgaben zählen je Runde
    XP_TAG_MAX: 500,          // Tagesgrenze über alle Spiele
    LEVEL_MAX: 100,
    MEISTERSTERN_XP: 3000,    // nach Level 100: ein Meisterstern je 3.000 XP
    COINS_LEVEL: L => 20 + 2 * L,   // Monster-Coins je erreichtem Level
    BONUS_ALLE: 5, BONUS_COINS: 100, // alle 5 Level zusätzlich 100 Monster-Coins
    COINS_MEISTERSTERN: 100,
    KULISSE_ERSATZ: 200,      // Monster-Coins statt einer weggefallenen Kulisse (Level 23, Entscheidung 19.12.2026)
    TAUSCH_KURS: 2,           // 2 Spiel-Coins = 1 Monster-Coin (nur in diese Richtung)
    GROESSE_MAX: 1.25,        // bei Level 100 ist das Monster ein Viertel größer
    FORM_PREIS: 750           // Grundform im Monster-Laden (Monster-Coins), Stand 19.12.2026 – später nach den Minispielen im Monster-Heim prüfen
  };
  const xpNeed = L => 100 + 25 * (L - 1);
  function levelInfo(xp) {
    xp = Math.max(0, Math.floor(xp || 0)); let L = 1, rest = xp;
    while (L < REGEL.LEVEL_MAX && rest >= xpNeed(L)) { rest -= xpNeed(L); L++; }
    if (L >= REGEL.LEVEL_MAX) { const ms = Math.floor(rest / REGEL.MEISTERSTERN_XP); return { level: L, ms, inLevel: rest - ms * REGEL.MEISTERSTERN_XP, need: REGEL.MEISTERSTERN_XP, max: true }; }
    return { level: L, ms: 0, inLevel: rest, need: xpNeed(L), max: false };
  }
  const groesseVon = L => 1 + (REGEL.GROESSE_MAX - 1) * (Math.min(REGEL.LEVEL_MAX, Math.max(1, L)) - 1) / (REGEL.LEVEL_MAX - 1);

  /* ---------- Gegenstände: Kennung <-> Nummer in COS ---------- */
  const cos = () => (typeof COS !== 'undefined' ? COS : []);
  let IDX = null;
  function index() { if (!IDX || IDX.n !== cos().length) { IDX = { n: cos().length, m: {} }; cos().forEach((c, i) => { IDX.m[c.s + ':' + c.k] = i; }); } return IDX.m; }
  const idVon = i => { const c = cos()[i]; return c ? c.s + ':' + c.k : null; };
  const indexVon = id => { const i = index()[id]; return i == null ? -1 : i; };
  const starter = () => (typeof STARTER !== 'undefined' ? STARTER : []).filter(i => cos()[i] && !cos()[i].off).map(idVon).filter(Boolean);
  const STANDARD_EQ = () => { const d = typeof DEFAULT_EQ !== 'undefined' ? DEFAULT_EQ : {}, r = {}; Object.keys(d).forEach(s => { r[s] = idVon(d[s]); }); return r; };

  /* ---------- Hilfen ---------- */
  const tag = (t) => { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const schluessel = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const kopie = o => JSON.parse(JSON.stringify(o == null ? null : o));
  const CFG = window.MUDI_CONFIG || {};
  const URL0 = (u => /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/.test(u) ? u : 'https://mudi-monster-default-rtdb.europe-west1.firebasedatabase.app')(String(CFG.databaseURL || '').trim().replace(/\/+$/, ''));
  async function cloud(method, pfad, body) {
    const r = await fetch(URL0 + '/' + pfad + '.json', { method, cache: 'no-store', headers: body !== undefined ? { 'Content-Type': 'application/json' } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
    if (!r.ok) { const e = new Error('http' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  const gueltig = c => /^[A-HJ-NP-Z2-9]{8}$/.test(String(c || ''));

  /* ---------- Zustand ---------- */
  let CODE = '', SPIEL = '', D = leer(), OUT = [], sendet = null, hoerer = [], geladen = false;
  function leer() { return { aussehen: null, own: {}, formen: {}, merkmale: {}, xp: {}, geld: {}, pass: {}, neu: {} }; }
  // Vorschau bis start() fertig ist (26.12.2026): Ist ein Kind angemeldet (sessionStorage „pf_kind“), zeigt das Profil sofort
  // den letzten Stand dieses Kindes aus dem Gerät – sonst sähe man in Kopfleiste und Begrüßung kurz das Startmonster mit Level 1.
  // stand().code bleibt leer, bis start() gelaufen ist (die Spiele prüfen daran, ob sie start() noch aufrufen müssen).
  let VOR = '';
  try { const k = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'), c = k && String(k.code || '');
    if (/^[A-HJ-NP-Z2-9]{8}$/.test(c || '')) { const v = JSON.parse(localStorage.getItem('zr_mp_v1:' + c) || 'null'); if (v && v.d) { D = Object.assign(leer(), v.d); VOR = c; } } } catch (e) { /* kein Speicher */ }
  const KEY = () => 'zr_mp_v1:' + (CODE || 'gast');
  function lokalLaden() { try { const v = JSON.parse(localStorage.getItem(KEY()) || 'null'); if (v && v.d) { D = Object.assign(leer(), v.d); OUT = Array.isArray(v.out) ? v.out : []; } else { D = leer(); OUT = []; } } catch (e) { D = leer(); OUT = []; } }
  function lokalSpeichern() { if (!CODE && VOR) return;   // Vorschau des Kindes nie unter „gast“ ablegen
    try { localStorage.setItem(KEY(), JSON.stringify({ d: D, out: OUT })); } catch (e) { /* Speicher voll: Cloud bleibt maßgeblich */ } }
  /* Änderung an einem Pfad (relativ zu monster/<Code>) im Spiegel eintragen; null löscht */
  function setze(pfad, wert) {
    const t = pfad.split('/'); let o = D;
    for (let i = 0; i < t.length - 1; i++) { if (!o[t[i]] || typeof o[t[i]] !== 'object') o[t[i]] = {}; o = o[t[i]]; }
    if (wert === null) delete o[t[t.length - 1]]; else o[t[t.length - 1]] = wert;
  }
  /* mehrere Änderungen: Spiegel, Postausgang, Gerät, Cloud */
  function aendern(updates) {
    Object.keys(updates).forEach(p => setze(p, updates[p]));
    if (CODE) OUT.push(updates);
    lokalSpeichern(); melden(); if (CODE) senden();
  }
  function senden() {
    if (!CODE || sendet) return sendet || Promise.resolve();
    sendet = (async () => {
      while (OUT.length) {
        const n = Math.min(40, OUT.length), u = {}; OUT.slice(0, n).forEach(x => Object.assign(u, x));
        try { await cloud('PATCH', 'monster/' + CODE, u); } catch (e) { return; }
        OUT = OUT.slice(n); lokalSpeichern();
      }
      kurzprofil();
    })().finally(() => { sendet = null; });
    return sendet;
  }
  let kpZeit = 0;
  /* Kurzprofil für Startseite und Lehrkraft (sync/<Code>/it), höchstens alle 20 Sekunden */
  async function kurzprofil(sofort) {
    if (!CODE || (!sofort && Date.now() - kpZeit < 20000)) return; kpZeit = Date.now();
    const s = stand(), eq = Object.values(look()).filter(v => typeof v === 'number' && v >= 0);
    try { await cloud('PATCH', 'sync/' + CODE + '/it', { mp: 1, eq, f: s.form, lv: s.level, st: s.stufe, m: s.merk, an: s.anim, own: s.anzahl }); } catch (e) { /* später */ }
  }
  function melden() { const s = stand(); hoerer.forEach(f => { try { f(s); } catch (e) { /* weiter */ } }); }

  /* ---------- Laden ---------- */
  async function start(code, spiel) {
    // Testkind? Zuerst fragen: wurde es in der Verwaltung zurückgesetzt, ist das Gerät danach leer (kern/testmodus.js)
    if (window.ZTest && gueltig(code)) { try { await window.ZTest.pruefen(code); } catch (e) { /* offline */ } }
    CODE = gueltig(code) ? code : ''; SPIEL = spiel || ''; VOR = ''; lokalLaden(); geladen = true;
    if (!CODE) { melden(); return stand(); }
    try {
      const c = await cloud('GET', 'monster/' + CODE);
      D = Object.assign(leer(), c || {});
      OUT.forEach(u => Object.keys(u).forEach(p => setze(p, u[p])));   // noch nicht gesendete Änderungen wieder darüberlegen
      lokalSpeichern();
    } catch (e) { /* offline: Stand auf dem Gerät */ }
    belohnen();   // fehlende Level-Belohnungen nachholen (feste Schlüssel: nie doppelt)
    melden(); senden();
    return stand();
  }

  /* ---------- Rechnen ---------- */
  const summe = o => Object.values(o || {}).reduce((s, e) => s + (+(e && (e.x != null ? e.x : e.b)) || 0), 0);
  function xpGesamt() {   // alte Spielstände: nur der höchere zählt (nicht beide zusammen)
    let n = 0, alt = 0; Object.keys(D.xp || {}).forEach(k => { const x = +(D.xp[k] && D.xp[k].x) || 0; if (k.indexOf('alt-') === 0) alt = Math.max(alt, x); else n += x; }); return n + alt; }
  function xpHeute() { const h = tag(); return Object.values(D.xp || {}).reduce((s, e) => s + (e && e.d === h ? +e.x || 0 : 0), 0); }
  /* Testmodus (Testkind aus der Verwaltung): alles besitzen, Coins unbegrenzt, Kaufen kostet nichts */
  const TEST = () => !!(window.ZTest && CODE && window.ZTest.an(CODE));
  const TEST_MERK = ['fl:blatt', 'ho:kristall', 'au:glut', 'fl:stern'];
  const alleIds = () => cos().map((c, i) => c && !c.off && c.k !== 'none' ? idVon(i) : null).filter(Boolean);
  const besitzt = id => TEST() || !!(D.own && D.own[id]) || starter().includes(id);
  function geldVon(b) { if (TEST()) return window.ZTest.GELD || 999999; return Math.max(0, summe(D.geld && D.geld[b])); }
  function look() {
    const a = D.aussehen || {}, eq = Object.assign(STANDARD_EQ(), a.eq || {}), r = {};
    Object.keys(eq).forEach(s => { const i = indexVon(eq[s]); r[s] = i >= 0 && cos()[i].s === s && besitzt(eq[s]) ? i : (typeof DEFAULT_EQ !== 'undefined' ? DEFAULT_EQ[s] : 0); });
    return r;
  }
  function stand() {
    const xp = xpGesamt(), li = levelInfo(xp), a = D.aussehen || {}, formen = ['rund'].concat(Object.keys(D.formen || {}), TEST() && typeof FORM_BODY !== 'undefined' ? Object.keys(FORM_BODY) : []).filter((f, i, l) => l.indexOf(f) === i);
    const stufe = typeof stageFor === 'function' ? stageFor(li.level) : 0;
    const anims = typeof ANIMS !== 'undefined' ? ANIMS.filter(x => li.level >= x.lv).map(x => x.k) : [''];
    const geld = {}; Object.keys(D.geld || {}).forEach(b => { geld[b] = geldVon(b); }); if (geld.monster == null) geld.monster = 0; if (TEST()) ['monster', 'mudi', 'plumi', 'pizza', 'prozent', 'wuerfel'].forEach(b => { geld[b] = geldVon(b); });
    return { code: CODE, xp, level: li.level, ms: li.ms, inLevel: li.inLevel, need: li.need, max: li.max, stufe, groesse: groesseVon(li.level),
      xpHeute: xpHeute(), xpRestHeute: Math.max(0, REGEL.XP_TAG_MAX - xpHeute()),
      look: look(), form: formen.includes(a.form) ? a.form : 'rund', formen, merk: a.merk || {}, merkmale: Object.keys(D.merkmale || {}).concat(TEST() ? TEST_MERK : []).filter((x, i, l) => l.indexOf(x) === i),
      anim: anims.includes(a.anim) ? a.anim : '', anims, own: Object.keys(D.own || {}).concat(starter(), TEST() ? alleIds() : []).filter((x, i, l) => l.indexOf(x) === i),
      anzahl: Object.keys(D.own || {}).length + starter().length, neu: Object.keys(D.neu || {}), geld, pass: kopie(D.pass || {}), geladen,
      benutzt: xp > 0 || !!D.aussehen || Object.keys(D.own || {}).length > 0, test: TEST() };
  }
  /* Daten für monsterSVG */
  const zeichenDaten = (x) => { const s = stand(); return Object.assign({ look: s.look, level: s.level, stage: s.stufe, form: s.form, merk: s.merk }, x || {}); };

  /* ---------- Ereignisse der Spiele ---------- */
  /* Gegenstand geben (Kennung oder Nummer). Gibt true zurück, wenn er neu ist. */
  function gib(id, herkunft, still) {
    if (typeof id === 'number') id = idVon(id); if (!id || indexVon(id) < 0 || besitzt(id)) return false;
    const u = { ['own/' + id]: { h: String(herkunft || ''), t: Date.now() } }; if (!still) u['neu/' + id] = 1; aendern(u); return true;
  }
  function gibForm(f, herkunft) { if (!f || f === 'rund' || (D.formen && D.formen[f])) return false; aendern({ ['formen/' + f]: Date.now() }); return true; }
  function gibMerkmal(k) { if (!k || (D.merkmale && D.merkmale[k])) return false; aendern({ ['merkmale/' + k]: Date.now() }); return true; }
  function gesehen(ids) {   // eine Kennung oder eine Liste
    const u = {}; [].concat(ids || []).forEach(id => { if (D.neu && D.neu[id]) u['neu/' + id] = null; }); if (Object.keys(u).length) aendern(u); }
  /* Kulisse (Szene) im Monster-Laden kaufen: Bezahlen und Gegenstand in einem Schritt */
  function kaufeKulisse(id) {
    const i = indexVon(id), c = cos()[i], P = window.MonsterSzenen ? MonsterSzenen.PREIS : 500;
    if (i < 0 || c.s !== 'bg' || !c.szene || besitzt(id) || geldVon('monster') < P) return false;
    const k = schluessel(), t = Date.now();
    aendern({ ['geld/monster/' + k]: { b: -P, w: 'Kulisse ' + c.n, t }, ['own/' + id]: { h: 'Monster-Laden', t } }); return true;
  }
  /* Grundform im Monster-Laden kaufen: Bezahlen und Form in einem Schritt */
  function kaufeForm(f) {
    const F = typeof FORM_BODY !== 'undefined' ? FORM_BODY[f] : null;
    if (!F || F.special || f === 'rund' || (D.formen && D.formen[f]) || geldVon('monster') < REGEL.FORM_PREIS) return false;
    const k = schluessel(), t = Date.now();
    aendern({ ['geld/monster/' + k]: { b: -REGEL.FORM_PREIS, w: 'Form ' + F.n, t }, ['formen/' + f]: t }); return true;
  }
  /* Geld dazu (betrag > 0) mit Grund; schluessel optional fest (dann nur einmal) */
  function geld(boerse, betrag, grund, festerSchluessel) {
    betrag = Math.round(+betrag || 0); if (!betrag || !boerse) return 0;
    const k = festerSchluessel || schluessel(); if (festerSchluessel && D.geld && D.geld[boerse] && D.geld[boerse][k]) return 0;
    aendern({ ['geld/' + boerse + '/' + k]: { b: betrag, w: String(grund || ''), t: Date.now() } }); return betrag;
  }
  function ausgeben(boerse, preis, grund) { preis = Math.round(+preis || 0); if (TEST()) return preis > 0; if (preis <= 0 || geldVon(boerse) < preis) return false; geld(boerse, -preis, grund); return true; }
  /* Wechselstube: Spiel-Coins in Monster-Coins (nur in diese Richtung) */
  function tauschen(boerse, betrag) {
    betrag = Math.floor(+betrag || 0); betrag -= betrag % REGEL.TAUSCH_KURS;
    if (boerse === 'monster' || betrag <= 0 || geldVon(boerse) < betrag) return 0;
    if (TEST()) return betrag / REGEL.TAUSCH_KURS;
    const k = schluessel(), mc = betrag / REGEL.TAUSCH_KURS;
    aendern({ ['geld/' + boerse + '/' + k]: { b: -betrag, w: 'Tausch in Monster-Coins', t: Date.now() }, ['geld/monster/' + k]: { b: mc, w: 'Tausch aus ' + boerse, t: Date.now() } });
    return mc;
  }
  /* XP nach einer Runde: 10 je gleich richtiger Aufgabe, höchstens 10 Aufgaben, Tagesgrenze 500. Gibt Belohnungen zurück. */
  function xpRunde(spiel, sofortRichtig) {
    const vorher = levelInfo(xpGesamt()), roh = Math.min(REGEL.AUFGABEN_MAX, Math.max(0, Math.floor(sofortRichtig || 0))) * REGEL.XP_JE_AUFGABE;
    const x = Math.min(roh, Math.max(0, REGEL.XP_TAG_MAX - xpHeute()));
    if (x > 0) aendern({ ['xp/' + schluessel()]: { x, g: String(spiel || SPIEL || ''), d: tag() } });
    const nachher = levelInfo(xpGesamt());
    return { xp: x, gekappt: x < roh, levelVorher: vorher.level, level: nachher.level, msVorher: vorher.ms, ms: nachher.ms, belohnungen: belohnen() };
  }
  /* Level-Belohnungen nachholen (feste Schlüssel: nie doppelt). Gibt die neuen Belohnungen zurück. */
  function belohnen() {
    const li = levelInfo(xpGesamt()), mg = (D.geld && D.geld.monster) || {}, neu = [], u = {}, jetzt = Date.now();
    for (let L = 2; L <= li.level; L++) {
      const k = 'lv' + L; if (mg[k]) continue;
      let coins = REGEL.COINS_LEVEL(L) + (L % REGEL.BONUS_ALLE === 0 ? REGEL.BONUS_COINS : 0);
      const items = [];
      cos().forEach((c, i) => { if (c.src !== L) return; if (c.off) { coins += REGEL.KULISSE_ERSATZ; return; }   // ausgeblendeter Gegenstand: Monster-Coins
        const id = idVon(i); if (!besitzt(id) && !u['own/' + id]) { u['own/' + id] = { h: 'Level ' + L, t: jetzt }; u['neu/' + id] = 1; items.push(id); } });
      u['geld/monster/' + k] = { b: coins, w: 'Level ' + L, t: jetzt };
      neu.push({ level: L, coins, items });
    }
    for (let m = 1; m <= li.ms; m++) { const k = 'ms' + m; if (mg[k]) continue; u['geld/monster/' + k] = { b: REGEL.COINS_MEISTERSTERN, w: 'Meisterstern ' + m, t: jetzt }; neu.push({ meisterstern: m, coins: REGEL.COINS_MEISTERSTERN, items: [] }); }
    if (Object.keys(u).length) aendern(u);
    return neu;
  }
  /* Aussehen ändern: teilweise, z. B. {eq: {head: 'head:safari'}} oder {form: 'flausch'} */
  function anziehen(teil) {
    const a = Object.assign({ eq: {}, form: 'rund', merk: {}, anim: '' }, kopie(D.aussehen) || {});
    if (teil.eq) Object.keys(teil.eq).forEach(s => { let id = teil.eq[s]; if (typeof id === 'number') id = idVon(id); if (id && besitzt(id)) a.eq[s] = id; });
    if (teil.form != null && (teil.form === 'rund' || (D.formen && D.formen[teil.form]))) a.form = teil.form;
    if (teil.merk) a.merk = Object.assign({}, a.merk, teil.merk);
    if (teil.anim != null) a.anim = teil.anim;
    a.t = Date.now(); aendern({ aussehen: a });
  }
  function passLesen(spiel) { return kopie((D.pass || {})[spiel]) || null; }
  function passSchreiben(spiel, wert) { aendern({ ['pass/' + spiel]: kopie(wert) }); }
  function beiAenderung(f) { hoerer.push(f); return () => { hoerer = hoerer.filter(x => x !== f); }; }

  /* Übernahme eines alten Spielstands (MuDi oder PluMi, Format bis 19.12.2026). Feste Schlüssel: nur einmal. */
  function uebernehmeAlt(p, boerse) {
    if (!p || !boerse || (D.geld && D.geld[boerse] && D.geld[boerse].alt)) return false;
    const u = {}, jetzt = Date.now();
    (p.own || []).forEach(i => { const id = idVon(i); if (id && !besitzt(id)) u['own/' + id] = { h: boerse === 'mudi' ? 'MuDiverse' : 'PluMiverse', t: jetzt }; });
    (p.forms || []).forEach(f => { if (f !== 'rund' && !(D.formen && D.formen[f])) u['formen/' + f] = jetzt; });
    if (p.coins > 0) u['geld/' + boerse + '/alt'] = { b: Math.floor(p.coins), w: 'Übernahme aus dem alten Spielstand', t: jetzt };
    else u['geld/' + boerse + '/alt'] = { b: 0, w: 'Übernahme', t: jetzt };
    const altXp = Math.floor(p.xp || 0), da = (D.xp && D.xp['alt-' + boerse]) ? +D.xp['alt-' + boerse].x : 0;
    if (altXp > da) u['xp/alt-' + boerse] = { x: altXp, g: boerse, d: 'alt' };
    if (!D.aussehen && p.eq) { const eq = {}; Object.keys(p.eq).forEach(s => { const id = idVon(p.eq[s]); if (id) eq[s] = id; }); u.aussehen = { eq, form: p.form || 'rund', merk: p.merk || {}, anim: p.anim || '', t: jetzt }; }
    aendern(u); return true;
  }

  if (typeof addEventListener === 'function') addEventListener('online', () => senden());
  window.MonsterProfil = { REGEL, levelInfo, xpNeed, groesseVon, idVon, indexVon, start, stand, look, zeichenDaten, besitzt, geldVon,
    gib, gibForm, gibMerkmal, gesehen, kaufeForm, kaufeKulisse, geld, ausgeben, tauschen, xpRunde, belohnen, anziehen, passLesen, passSchreiben, beiAenderung, senden, uebernehmeAlt,
    kurzprofil: () => kurzprofil(true), _roh: () => kopie({ D, OUT }) };
})();
