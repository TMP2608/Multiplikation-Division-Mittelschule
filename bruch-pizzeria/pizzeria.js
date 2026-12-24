// Bruch-Pizzeria – die eigene Pizzeria (Etappe 5, 22.12.2026).
// Raum einrichten (kern/einrichten.js, Zeichnungen in pizzeria-raum.js), Laden, Lager, Ausbau, Schicht mit Gästen,
// Pizza-Coins (Geldbörse „pizza“ im Monster-Profil), Pizzeria-Pass, Ufo.
// Das Rechnen macht die Spielfläche in index.html (window.BP). Diese Datei hängt sich über window.BPZ daran.
// Speichern: auf dem Gerät und im Monster-Profil unter monster/<Code>/pass/bruch-pizzeria (keine neue Firebase-Regel).
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const BP = () => window.BP;
  const MP = () => window.MonsterProfil || null;
  const R = () => window.PZRaum;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const heute = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  /* ---------- Werte (alle an einer Stelle, nach den ersten Wochen mit echten Daten prüfen) ---------- */
  const COIN = { GAST_SOFORT: 10, GAST_FEHLER: 4, UFO_FAKTOR: 2, BONUS: [10, 25, 50], STUFE_PUNKT: 2, STUFE_MAX: 20, STUFE_NEU: 50 };
  const PASS = { STUFEN: 25, PUNKTE: 30, BONUS_PUNKTE: 50, BONUS_COINS: 100, DOPPELT_COINS: 50 };
  const GAESTE_STD = 8;
  const AUSBAU = [
    { id: 'garten', n: 'Garten mit Spielecke', text: 'Kräuterbeete, Rutsche und Bank. Dazu Platz für eigene Deko.', p: 2000, e: '🌻' },
    { id: 'terrasse', n: 'Terrasse', text: 'Ein Holzdeck über die ganze Vorderseite, mit Geländer und Lichterkette.', p: 3000, e: '☂️' },
    { id: 'raum2', n: '2. Gastraum', text: 'Ein neuer Raum hinten links. Die Pizzeria wird fast doppelt so groß.', p: 5000, e: '🚪' }
  ];
  const RAUM_WARE = [
    { id: 'boden:holz', n: 'Holzboden', p: 0 }, { id: 'boden:terrakotta', n: 'Terrakotta-Fliesen', p: 300 }, { id: 'boden:fliesen', n: 'Blaue Fliesen', p: 400 }, { id: 'boden:schach', n: 'Schachbrett-Boden', p: 600 },
    { id: 'wand:pfirsich', n: 'Wand Pfirsich', p: 0 }, { id: 'wand:mint', n: 'Wand Mint', p: 300 }, { id: 'wand:himmel', n: 'Wand Himmelblau', p: 400 }, { id: 'wand:rose', n: 'Wand Rosa', p: 400 },
    { id: 'liefer', n: 'Pizza-Lieferroller', p: 1500, text: 'statt des Tretrollers (nur Aussehen)' }
  ];
  const GRUPPEN = [['klein', 'Kleinkram'], ['moebel', 'Möbel'], ['gross', 'Große Stücke'], ['raum', 'Raum'], ['ofen', 'Öfen']];
  /* Pizzeria-Pass: 25 Stufen zu je 30 Punkten. Gegenstände für das Monster aus der gemeinsamen Sammlung,
     Deko für die Pizzeria (gibt es nur hier) und Pizza-Coins. Hat das Kind den Gegenstand schon, gibt es Pizza-Coins. */
  const PASS_LISTE = [
    { item: 'head:kochmuetze', n: 'Kochmütze', e: '👨‍🍳' }, { c: 100 }, { item: 'body:pz_schuerze', n: 'Pizzaschürze', e: '🍕' }, { deko: 'tomate', n: 'Tomatenpflanze', e: '🍅' }, { c: 150 },
    { item: 'hand:pz_schieber', n: 'Pizzaschieber', e: '🪵' }, { item: 'title:pz_pizzaiolo', n: 'Titel „Pizzaiolo“', e: '🏷️' }, { c: 200 }, { item: 'pattern:pz_peperoni', n: 'Muster Peperoni', e: '🔴' }, { deko: 'statue', n: 'Pizza-Statue', e: '🗿' },
    { item: 'head:pz_baeckermuetze', n: 'Bäckermütze', e: '🧁' }, { c: 200 }, { item: 'hand:pz_schneider', n: 'Pizzaschneider', e: '🔪' }, { item: 'color:pz_tomate', n: 'Farbe Tomatenrot', e: '🎨' }, { c: 250 },
    { deko: 'olive', n: 'Olivenbaum', e: '🌳' }, { item: 'pet:pz_tomatenkaefer', n: 'Haustier Tomatenkäfer', e: '🐞' }, { c: 300 }, { item: 'hand:pz_handschuh', n: 'Ofenhandschuh', e: '🧤' }, { deko: 'uhr', n: 'Pizza-Standuhr', e: '🕰️' },
    { item: 'fx:pz_mehl', n: 'Effekt Mehlwolke', e: '☁️' }, { c: 350 }, { item: 'body:pz_kochjacke', n: 'Kochjacke', e: '🥼' }, { deko: 'goldschieber', n: 'Goldener Pizzaschieber', e: '🏅', c: 400 }, { item: 'title:pz_meister', n: 'Titel „Meister-Pizzaiolo“', e: '👑', c: 500 }
  ];
  /* Ende des Bonuspfads (10 Bonus-Stufen): goldene Kochmütze und goldener Pizzaofen */
  const BONUS_ENDE = { stufe: 10, item: 'head:pz_goldmuetze', n: 'Goldene Kochmütze', deko: 'goldofen', n2: 'Goldener Pizzaofen' };


  /* ---------- Stand ---------- */
  function leer() {
    return { v: 1, t: 0, ei: null, own: {}, raum: { boden: 'holz', wand: 'pfirsich' }, ausbau: {}, liefer: false, pp: 0, pz: 0, sd: { d: '', n: 0 }, sch: 0, ufo: '', gr: {}, gl: {}, fk: {}, gast: 0, sb: '' };
  }
  let PR = leer(), mpAn = false, geladenFuer = null;
  const code = () => (BP() && BP().kindJetzt().code) || '';
  const KEY = () => 'bp_pz_v1:' + (code() || 'gast');
  function ausfuellen(v) { const n = Object.assign(leer(), v); ['own', 'raum', 'ausbau', 'gr', 'gl', 'fk'].forEach(k => { n[k] = n[k] && typeof n[k] === 'object' ? n[k] : {}; }); n.raum = Object.assign({ boden: 'holz', wand: 'pfirsich' }, n.raum); n.sd = n.sd || { d: '', n: 0 }; return n; }
  function lokal() { PR = leer(); try { const v = JSON.parse(localStorage.getItem(KEY()) || 'null'); if (v && v.v) PR = ausfuellen(v); } catch (e) { /* neu */ } }
  let cT = null;
  function speichern() {
    PR.t = Date.now();
    try { localStorage.setItem(KEY(), JSON.stringify(PR)); } catch (e) { /* Speicher voll */ }
    if (mpAn) { clearTimeout(cT); cT = setTimeout(() => { try { MP().passSchreiben('bruch-pizzeria', PR); } catch (e) { /* offline */ } }, 1200); }
  }
  /* Zwei Stände zusammenführen (Schule und zu Hause): der neuere ist die Grundlage, Gekauftes und Pass-Punkte gehen nie verloren */
  function zusammen(a, b) {
    const neuer = (b.t || 0) > (a.t || 0), n = ausfuellen(JSON.parse(JSON.stringify(neuer ? b : a))), o = neuer ? a : b;
    Object.keys(o.own || {}).forEach(k => { n.own[k] = Math.max(n.own[k] || 0, o.own[k]); });
    Object.keys(o.ausbau || {}).forEach(k => { if (o.ausbau[k]) n.ausbau[k] = o.ausbau[k]; });
    n.pp = Math.max(n.pp || 0, o.pp || 0); n.pz = Math.max(n.pz || 0, o.pz || 0); n.sch = Math.max(n.sch || 0, o.sch || 0); n.liefer = !!(n.liefer || o.liefer);
    if (o.sd && n.sd && o.sd.d === n.sd.d) n.sd.n = Math.max(n.sd.n, o.sd.n);
    return n;
  }
  async function start() {
    const c = code(); if (geladenFuer === c) return; geladenFuer = c; lokal();
    if (!c || !MP()) { neuZeichnen(); return; }
    try {
      await MP().start(c, 'bruch-pizzeria'); mpAn = true;
      const r = MP().passLesen('bruch-pizzeria'); if (r && r.v) PR = zusammen(PR, r);
      speichern();
    } catch (e) { /* offline: Stand auf dem Gerät */ }
    neuZeichnen();
  }
  function neuZeichnen() {
    KB = null;
    if (BP() && BP().atHome && BP().atHome() && BP().renderMenu) BP().renderMenu();
    if (offen()) zeige();
    if (BP() && BP().S && BP().monsterNeu) BP().monsterNeu();
  }

  /* ---------- Pizza-Coins und XP ---------- */
  const coins = () => mpAn ? MP().geldVon('pizza') : (PR.gast || 0);
  function gib(n, grund, fest) {
    n = Math.round(n || 0); if (n <= 0) return 0;
    if (mpAn) { const x = MP().geld('pizza', n, grund, fest); kopf(); return x || 0; }
    if (fest) { if (PR.fk[fest]) return 0; PR.fk[fest] = 1; }
    PR.gast = (PR.gast || 0) + n; speichern(); kopf(); return n;
  }
  function zahle(n, grund) {
    let ok;
    if (mpAn) ok = MP().ausgeben('pizza', n, grund);
    else { ok = (PR.gast || 0) >= n; if (ok) { PR.gast -= n; speichern(); } }
    kopf(); return ok;
  }
  const xpGeben = sofort => { try { return mpAn && sofort > 0 ? MP().xpRunde('bruch-pizzeria', sofort) : null; } catch (e) { return null; } };
  const muenze = g => window.ZMuenzen ? ZMuenzen.muenze('pizza', g || 22, 'Pizza-Coins') : '🍕';
  const fmt = n => window.ZMuenzen ? ZMuenzen.fmt(n) : String(n);

  /* ---------- Monster ---------- */
  function monsterHTML(cls) {
    try { if (typeof monsterSVG !== 'function') return ''; return monsterSVG(mpAn ? MP().zeichenDaten({ cls }) : { cls, level: 1 }); } catch (e) { return ''; }
  }
  const name = () => { const n = (BP() && BP().kindJetzt().name) || ''; if (!n) return 'Deine Pizzeria'; return /[sßxz]$/i.test(n) ? n + "' Pizzeria" : n + 's Pizzeria'; };

  /* ---------- Pizzeria-Pass ---------- */
  const passStufe = () => Math.min(PASS.STUFEN, Math.floor((PR.pp || 0) / PASS.PUNKTE));
  function passText() {
    const s = passStufe(); if (s >= PASS.STUFEN) { const b = (PR.pp || 0) - PASS.STUFEN * PASS.PUNKTE; return { stufe: 'Bonus', jetzt: b % PASS.BONUS_PUNKTE, von: PASS.BONUS_PUNKTE }; }
    return { stufe: s + 1, jetzt: (PR.pp || 0) % PASS.PUNKTE, von: PASS.PUNKTE };
  }
  const besitzt = id => { try { return mpAn && MP().besitzt(id); } catch (e) { return false; } };
  /* Punkte dazu (1 je Aufgabe, die sofort richtig ist). Gibt die neuen Belohnungen als Texte zurück. */
  function passPunkte(n) {
    if (!n) return [];
    PR.pp = (PR.pp || 0) + n; const neu = [];
    while ((PR.pz || 0) < Math.floor(PR.pp / PASS.PUNKTE) && (PR.pz || 0) < PASS.STUFEN) { const i = PR.pz; PR.pz = i + 1; neu.push(belohne(i)); }
    if (PR.pp >= PASS.STUFEN * PASS.PUNKTE) {
      const b = Math.floor((PR.pp - PASS.STUFEN * PASS.PUNKTE) / PASS.BONUS_PUNKTE);
      while ((PR.pb || 0) < b) { PR.pb = (PR.pb || 0) + 1; gib(PASS.BONUS_COINS, 'Pizzeria-Pass Bonus ' + PR.pb, 'pass-bonus-' + PR.pb); neu.push('+' + PASS.BONUS_COINS + ' Pizza-Coins (Bonus-Stufe ' + PR.pb + ')');
        if (PR.pb === BONUS_ENDE.stufe) { if (mpAn && !besitzt(BONUS_ENDE.item)) { try { MP().gib(BONUS_ENDE.item, 'Pizzeria-Pass'); } catch (e) { /* weiter */ } } PR.own[BONUS_ENDE.deko] = (PR.own[BONUS_ENDE.deko] || 0) + 1; neu.push(BONUS_ENDE.n + ' für dein Monster und ' + BONUS_ENDE.n2 + ' für deine Pizzeria!'); } }
    }
    speichern(); return neu;
  }
  function belohne(i) {
    const B = PASS_LISTE[i]; const t = [];
    if (B.item) {
      if (mpAn && !besitzt(B.item)) { try { MP().gib(B.item, 'Pizzeria-Pass'); } catch (e) { /* weiter */ } t.push(B.n + ' für dein Monster'); }
      else if (mpAn) { gib(PASS.DOPPELT_COINS, 'Pizzeria-Pass Stufe ' + (i + 1), 'pass-' + (i + 1)); t.push(B.n + ' (hast du schon: +' + PASS.DOPPELT_COINS + ' Pizza-Coins)'); }
      else t.push(B.n + ' (gibt es, wenn du angemeldet bist)');
    }
    if (B.deko) { PR.own[B.deko] = (PR.own[B.deko] || 0) + 1; t.push(B.n + ' für deine Pizzeria (im Lager)'); }
    if (B.deko2) { PR.own[B.deko2] = (PR.own[B.deko2] || 0) + 1; t.push(B.n2 + ' für deine Pizzeria (im Lager)'); }
    if (B.c) { gib(B.c, 'Pizzeria-Pass Stufe ' + (i + 1), 'pass-c-' + (i + 1)); t.push('+' + B.c + ' Pizza-Coins'); }
    return 'Pass-Stufe ' + (i + 1) + ': ' + t.join(', ');
  }

  /* ---------- Was ist schon da? ---------- */
  const OEFEN = () => 1 + (PR.own.ofen2 ? 1 : 0) + (PR.own.ofen3 ? 1 : 0);
  const schichtenHeute = () => PR.sd && PR.sd.d === heute() ? PR.sd.n : 0;
  const TESTKIND = () => !!(window.ZTest && ZTest.jetzt());   // Testkind: keine Tagesgrenze, Pizzeria immer offen
  const schichtenFrei = () => TESTKIND() ? 99 : Math.max(0, OEFEN() - schichtenHeute());
  function gaeste() { const v = (BP() && BP().vgRoh && BP().vgRoh()) || {}; const n = +v.gaeste; return [4, 6, 8, 10, 12].includes(n) ? n : GAESTE_STD; }
  const pizzeriaAus = () => { if (TESTKIND()) return false; const v = (BP() && BP().vgRoh && BP().vgRoh()) || {}; return v.pizzeria === 'aus'; };
  const stufenFuerSchicht = () => (BP() ? BP().geschaffteStufen() : []);

  /* ---------- Raum (Raster, feste Teile, Ansicht) ---------- */
  function geo() {
    const A = PR.ausbau, gross = !!(A.raum2 || A.terrasse || A.garten);
    const vmin = A.raum2 ? -7 : 0, nu = (A.terrasse || A.garten) ? 11 : 8, nv = (A.garten ? 16 : 10) - vmin;
    // Ausschnitt so eng wie möglich um das, was gebaut ist (Pixel relativ zur hinteren Raumecke)
    const jmax = A.terrasse ? 11.75 : 8, links = Math.min(-380, (vmin - jmax) * 40 - 50), rechts = 770;
    const oben = Math.min(-220, vmin * 20 - 230), unten = Math.max(432, A.terrasse ? 480 : 432, A.garten ? 570 : 432);
    return { gross, vmin, nu, nv, ox: -links, oy: -oben, bw: rechts - links, bh: unten - oben };
  }
  function felder(G) {
    const A = PR.ausbau, aus = [], ges = [];
    for (let u = 0; u < G.nu; u++) for (let v = 0; v < G.nv; v++) {
      const i = v + G.vmin, j = u;
      const ok = (j < 8 && ((i >= 0 && i < 10) || (A.raum2 && i >= -7 && i < 0))) || (A.terrasse && j >= 8 && j < 11 && i >= G.vmin && i < 10) || (A.garten && i >= 11 && i < 16 && j >= 7 && j < 11);
      if (!ok) aus.push([u, v]);
    }
    // Platz für den Gast vor der Theke, Weg zur Tür, Küche hinter der Theke
    [[4, 4], [4, 5], [4, 6], [5, 9]].forEach(([j, i]) => ges.push([j, i - G.vmin]));
    for (let i = 4; i < 7; i++) for (let j = 0; j < 3; j++) ges.push([j, i - G.vmin]);
    return { aus, ges };
  }
  const START = [{ k: 't1', id: 'tisch', i: 0, j: 4, r: 0 }];
  function festeTeile() {
    const l = [{ k: 'f-ofen', id: 'ofen', i: 7, j: 0 }, { k: 'f-theke', id: 'theke', i: 4, j: 3 }, { k: 'f-mon', id: 'monster', i: 5, j: 2 }];
    if (PR.ausbau.raum2) l.push({ k: 'f-pf', id: 'pfeiler', i: -1, j: 0 });
    if (PR.ausbau.garten) l.push({ k: 'f-beete', id: 'beete', i: 11, j: 7 }, { k: 'f-rutsche', id: 'rutsche', i: 13, j: 7 }, { k: 'f-bank', id: 'bank_g', i: 15, j: 9 });
    return l.map(x => Object.assign({ r: 0 }, x));
  }
  const istFest = k => /^f-/.test(k);
  const moebel = () => (PR.ei || START);
  function standFuer(G) { return festeTeile().concat(moebel()).map(x => ({ k: x.k, id: x.id, u: x.j, v: x.i - G.vmin, r: x.r || 0 })); }
  function zurueck(st, G) { return st.filter(x => !istFest(x.k)).map(x => ({ k: x.k, id: x.id, i: x.v + G.vmin, j: x.u, r: x.r || 0 })); }
  function szeneC(G, extra) { return Object.assign({ name: name(), boden: PR.raum.boden, wand: PR.raum.wand, ox: G.ox, oy: G.oy, raum2: !!PR.ausbau.raum2, terrasse: !!PR.ausbau.terrasse, garten: !!PR.ausbau.garten, ufoWeg: PR.ufo === heute(), liefer: !!PR.liefer }, extra || {}); }
  /* Raum in ein Element zeichnen. o: {bearbeiten, gast, beiAenderung, beiAuswahl} */
  function raumIn(el, o) {
    o = o || {}; const G = geo(), F = felder(G);
    R().setzeUrsprung(G.ox, G.oy); const P = R().P, C = szeneC(G);
    return window.ZEinrichten.neu(el, {
      bild: '', bw: G.bw, bh: G.bh, B: P(G.vmin, 0), L: P(G.vmin, G.nu), R: P(G.vmin + G.nv, 0), nu: G.nu, nv: G.nv, hoehe: 1, aus: F.aus, gesperrt: F.ges,
      titel: name(), katalog: R().katalog(!!PR.liefer, monsterHTML('')), stand: standFuer(G),
      unten: () => R().hintergrund(C), oben: () => R().vorne(C) + R().ufo(C) + (o.gast ? R().gast(C, o.gast) : '') + (o.oben || ''),
      beiAenderung: o.beiAenderung ? st => o.beiAenderung(zurueck(st, G)) : null, beiAuswahl: o.beiAuswahl || null
    });
  }

  /* ---------- Ansicht „Deine Pizzeria“ ---------- */
  let raum = null, edit = false, tab = 'laden', gruppe = 'klein', sichtbar = false;
  const offen = () => sichtbar && $('pzView') && !$('pzView').hidden;
  const ICON = {
    zur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    stern: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="#f7c948" stroke="#d9a441" stroke-width="1.2"/></svg>',
    schloss: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'
  };
  function kopf() {
    const k = $('pzKopf'); if (!k) return;
    const p = passText();
    // Gemeinsame Kopfleiste (plattform/kopfleiste.js, 23.12.2026); Linie unten = Fortschritt im Pizzeria-Pass
    const stufe = p.stufe === 'Bonus' ? 'Bonus' : 'Stufe ' + p.stufe;
    k.innerHTML = ZKopf.html({ hell: true, monster: window.ZUmkleiden && code() ? ZUmkleiden.monsterHTML() : false,
      zurueck: 'data-pz="zurueck"', titel: name(),
      knoepfe: [{ icon: 'stern', text: 'Pass ' + stufe + ' · ' + p.jetzt + '/' + p.von, attrs: 'data-pz="pass"', aria: 'Pizzeria-Pass öffnen: ' + stufe + ', ' + p.jetzt + ' von ' + p.von }],
      coins: { k: 'pizza', wert: coins() }, fortschritt: p.von ? p.jetzt / p.von : 0 });
  }
  function oeffnen(mitEdit, mitTab) {
    if (pizzeriaAus()) { if (BP()) BP().toast('Deine Lehrkraft hat die Pizzeria gerade geschlossen.'); return; }
    sichtbar = true; edit = !!mitEdit; if (mitTab) tab = mitTab;
    ['home', 'seite'].forEach(id => { if ($(id)) $(id).hidden = true; });
    document.body.classList.add('at-pz'); document.body.classList.remove('at-home');
    $('pzView').hidden = false; scrollTo(0, 0); zeige();
  }
  function schliessen() { sichtbar = false; edit = false; if ($('pzView')) $('pzView').hidden = true; document.body.classList.remove('at-pz'); }
  function zeige() {
    if (!$('pzView')) return;
    kopf();
    raum = raumIn($('pzRaum'), { beiAenderung: st => { PR.ei = st; speichern(); fuss(); }, beiAuswahl: () => fuss() });
    raum.bearbeiten(edit);
    $('pzView').classList.toggle('edit', edit);
    blase(); fuss();
  }
  function blase() {
    const b = $('pzBlase'); if (!b) return;
    const st = stufenFuerSchicht(), frei = schichtenFrei();
    let t = '';
    if (edit) t = '';
    else if (!st.length) t = 'Schaffe zuerst eine Stufe. Dann kommen die ersten Gäste in deine Pizzeria!';
    else if (!frei) t = 'Für heute ist geschlossen. Morgen geht\'s weiter! Üben in den Stufen geht immer.';
    else t = 'Bereit für die Schicht? Heute kommen ' + gaeste() + ' Gäste!';
    b.hidden = !t; b.innerHTML = t ? '<p>' + t + '</p>' : '';
  }
  function fuss() {
    const el = $('pzFuss'); if (!el) return;
    if (!edit) {
      const st = stufenFuerSchicht(), frei = schichtenFrei(), kann = st.length && frei;
      const sub = !st.length ? 'Erst eine Stufe schaffen' : frei ? (frei === 1 ? 'Heute noch 1 Schicht' : 'Heute noch ' + frei + ' Schichten') : 'Morgen wieder';
      el.innerHTML = '<button class="pz-gross" data-pz="schicht"' + (kann ? '' : ' disabled') + '>🍕 Schicht starten<small>' + sub + '</small></button>'
        + '<button class="pz-k2" data-pz="einrichten">🪑 Einrichten</button><button class="pz-k2" data-pz="laden">🛒 Laden</button><button class="pz-k2" data-pz="pass">⭐ Pass</button>';
      return;
    }
    const inf = raum ? raum.info() : { modus: 'nichts' }, K = R().KAT;
    let wz = '';
    const nm = id => (K[id] && K[id].n) || id;
    if (inf.modus === 'neu' || inf.modus === 'verschieben') wz = '<div class="pz-wz"><p><b>' + esc(nm(inf.id)) + '</b>: Tippe auf ein grünes Feld' + (inf.passt ? '' : ' (hier ist kein Platz)') + '.</p><div><button data-pz="drehen">↻ Drehen</button><button data-pz="abbrechen">Abbrechen</button><button class="pri" data-pz="abstellen"' + (inf.passt ? '' : ' disabled') + '>✓ Hier hinstellen</button></div></div>';
    else if (inf.modus === 'gewaehlt') wz = '<div class="pz-wz"><p><b>' + esc(nm(inf.id)) + '</b></p><div><button data-pz="verschieben">✥ Verschieben</button><button data-pz="drehen">↻ Drehen</button><button data-pz="weg">📦 Ins Lager</button></div></div>';
    else wz = '<div class="pz-wz leer"><p>Tippe auf ein Möbelstück, um es zu verschieben, zu drehen oder ins Lager zu räumen.</p></div>';
    const tabs = [['laden', 'Laden'], ['lager', 'Lager (' + lagerListe().reduce((s, x) => s + x[1], 0) + ')'], ['ausbau', '🏗️ Ausbau']];
    let inhalt = '';
    if (tab === 'laden') {
      inhalt = '<div class="pz-gr">' + GRUPPEN.map(([g, n]) => '<button data-pz="gruppe" data-v="' + g + '" aria-pressed="' + (gruppe === g) + '">' + n + '</button>').join('') + '</div><div class="pz-waren">'
        + (gruppe === 'raum' ? RAUM_WARE.map(raumWare).join('') : Object.keys(K).filter(id => K[id].g === gruppe).map(ware).join('')) + '</div>';
    } else if (tab === 'lager') {
      const l = lagerListe();
      inhalt = l.length ? '<div class="pz-waren">' + l.map(([id, n]) => '<div class="pz-ware im"><div class="pz-vs">' + vorschau(id) + '</div><b>' + esc(nm(id)) + '</b><small>' + n + ' im Lager</small><button data-pz="aufstellen" data-v="' + id + '">Aufstellen</button></div>').join('') + '</div>'
        : '<p class="pz-klein">Dein Lager ist leer. Gekaufte Dinge, die du wegräumst, liegen hier.</p>';
    } else {
      inhalt = '<p class="pz-klein">Du wählst selbst, was du zuerst baust. Ein Ausbau bringt mehr Platz zum Einrichten.</p><div class="pz-waren aus">' + AUSBAU.map(a => {
        const hat = !!PR.ausbau[a.id], kann = coins() >= a.p;
        return '<div class="pz-ware ausbau' + (hat ? ' hat' : '') + '"><div class="pz-ae">' + a.e + '</div><b>' + a.n + '</b><small>' + a.text + '</small>'
          + (hat ? '<span class="pz-ok">✓ gebaut</span>' : '<button class="pri" data-pz="ausbau" data-v="' + a.id + '"' + (kann ? '' : ' disabled') + '>' + (kann ? 'Bauen · ' : '') + muenze(18) + fmt(a.p) + (kann ? '' : ' · noch sparen') + '</button>') + '</div>';
      }).join('') + '</div>';
    }
    const pos = el.querySelector('.pz-waren') ? el.querySelector('.pz-waren').scrollLeft : 0;
    el.innerHTML = '<div class="pz-edit">' + wz + '<div class="pz-tabs" role="tablist">' + tabs.map(([t, n]) => '<button role="tab" data-pz="tab" data-v="' + t + '" aria-selected="' + (tab === t) + '">' + n + '</button>').join('')
      + '<span class="pz-luecke"></span><button class="pri pz-fertig" data-pz="fertig">✓ Fertig</button></div>' + inhalt + '</div>';
    const w = el.querySelector('.pz-waren'); if (w) w.scrollLeft = pos;
  }
  function ware(id) {
    const K = R().KAT[id], preis = K.p, kann = coins() >= preis, n = PR.own[id] || 0;
    const ofenHat = K.ofen && n > 0;
    return '<div class="pz-ware"><div class="pz-vs">' + vorschau(id) + '</div><b>' + esc(K.n) + '</b>' + (K.ofen ? '<small>+1 Schicht pro Tag</small>' : n ? '<small>' + n + '× gekauft</small>' : '<small>&nbsp;</small>')
      + (ofenHat ? '<span class="pz-ok">✓ gekauft</span>' : '<button data-pz="kauf" data-v="' + id + '"' + (kann ? '' : ' disabled') + '>' + muenze(18) + fmt(preis) + '</button>') + '</div>';
  }
  function raumWare(w) {
    const [art, wert] = w.id.split(':'), hat = w.id === 'liefer' ? PR.liefer : (w.p === 0 || PR.own[w.id]), aktiv = art === 'boden' ? PR.raum.boden === wert : art === 'wand' ? PR.raum.wand === wert : PR.liefer;
    const vs = art === 'boden' ? '<svg viewBox="0 0 60 44" aria-hidden="true"><polygon points="30,4 58,18 30,32 2,18" fill="' + R().BODEN[wert][0] + '" stroke="' + R().BODEN[wert][2] + '" stroke-width="2"/><polygon points="30,4 44,11 30,18 16,11" fill="' + R().BODEN[wert][1] + '"/><polygon points="30,18 44,25 30,32 16,25" fill="' + R().BODEN[wert][1] + '"/></svg>'
      : art === 'wand' ? '<svg viewBox="0 0 60 44" aria-hidden="true"><polygon points="6,10 30,2 30,36 6,42" fill="' + R().WAND[wert][0] + '" stroke="#c98d4a"/><polygon points="30,2 54,10 54,42 30,36" fill="' + R().WAND[wert][2] + '" stroke="#c98d4a"/></svg>'
        : '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M8 32 Q24 12 46 20 L50 32Z" fill="#c0392b"/><circle cx="12" cy="36" r="6" fill="#333"/><circle cx="48" cy="36" r="6" fill="#333"/><rect x="6" y="14" width="18" height="12" rx="2" fill="#fff4dc" stroke="#b08a52"/></svg>';
    let knopf;
    if (aktiv && hat) knopf = '<span class="pz-ok">✓ ' + (w.id === 'liefer' ? 'gekauft' : 'ist drin') + '</span>';
    else if (hat) knopf = '<button data-pz="raum" data-v="' + w.id + '">Wählen</button>';
    else knopf = '<button data-pz="raumkauf" data-v="' + w.id + '"' + (coins() >= w.p ? '' : ' disabled') + '>' + muenze(18) + fmt(w.p) + '</button>';
    return '<div class="pz-ware"><div class="pz-vs">' + vs + '</div><b>' + esc(w.n) + '</b><small>' + (w.text || '&nbsp;') + '</small>' + knopf + '</div>';
  }
  const VS = {};
  function vorschau(id) {
    if (VS[id]) return VS[id];
    const tmp = document.createElement('div'); tmp.style.cssText = 'position:absolute;left:-9999px;top:0;width:600px'; document.body.appendChild(tmp);
    R().setzeUrsprung(380, 220); const P = R().P;
    const r = window.ZEinrichten.neu(tmp, { bild: '', bw: 1150, bh: 652, B: P(0, 0), L: P(0, 8), R: P(10, 0), nu: 8, nv: 10, hoehe: 1, katalog: R().katalog(false, ''), stand: [{ k: 'v', id, u: 3, v: 3, r: 0 }] });
    const g = tmp.querySelector('.ze-it'); let bb = null; try { bb = g.getBBox(); } catch (e) { /* ohne Maße */ }
    const inner = g ? g.innerHTML : ''; tmp.remove(); void r;
    const vb = bb && bb.width ? [bb.x - 6, bb.y - 6, bb.width + 12, bb.height + 12].map(x => x.toFixed(0)).join(' ') : '300 250 300 250';
    return (VS[id] = '<svg viewBox="' + vb + '" aria-hidden="true">' + inner + '</svg>');
  }
  const platziert = id => moebel().filter(x => x.id === id).length;
  const lagerListe = () => Object.keys(R().KAT).map(id => [id, Math.max(0, (PR.own[id] || 0) + (id === 'tisch' ? 1 : 0) - platziert(id))]).filter(x => x[1] > 0);
  function kaufen(id) {
    const K = R().KAT[id]; if (!K || !K.p) return;
    if (!zahle(K.p, 'Pizzeria: ' + K.n)) { BP().toast('Dafür fehlen dir noch Pizza-Coins.'); return; }
    PR.own[id] = (PR.own[id] || 0) + 1; speichern();
    if (K.ofen) BP().toast('Neuer Ofen! Jetzt kannst du jeden Tag eine Schicht mehr machen.');
    if (!raum.neu(id)) BP().toast('Gerade ist kein Platz frei. Es liegt im Lager, bis du Platz schaffst.');
    fuss(); kopf();
  }
  function aufstellen(id) { if (!raum.neu(id)) BP().toast('Gerade ist kein Platz frei. Räume erst etwas ins Lager.'); fuss(); }
  function raumKauf(wid) {
    const w = RAUM_WARE.find(x => x.id === wid); if (!w) return;
    if (w.p && !zahle(w.p, 'Pizzeria: ' + w.n)) { BP().toast('Dafür fehlen dir noch Pizza-Coins.'); return; }
    if (wid === 'liefer') PR.liefer = true; else { PR.own[wid] = 1; raumWahl(wid); return; }
    speichern(); zeige();
  }
  function raumWahl(wid) { const [art, wert] = wid.split(':'); if (art === 'boden') PR.raum.boden = wert; if (art === 'wand') PR.raum.wand = wert; speichern(); zeige(); }
  function ausbauen(id) {
    const a = AUSBAU.find(x => x.id === id); if (!a || PR.ausbau[id]) return;
    if (!zahle(a.p, 'Pizzeria-Ausbau: ' + a.n)) { BP().toast('Dafür fehlen dir noch Pizza-Coins.'); return; }
    PR.ausbau[id] = Date.now(); speichern(); zeige(); BP().toast(a.n + ' ist fertig gebaut!');
  }

  /* ---------- Ufo ---------- */
  function ufoTippen(g) {
    if (!g || g.classList.contains('flieg')) return;
    const bb = g.getBBox(), cx = bb.x + bb.width / 2, top = bb.y + 20;
    g.insertAdjacentHTML('afterbegin', '<polygon class="pz-strahl" points="' + (cx - 14) + ',' + top + ' ' + (cx + 14) + ',' + top + ' ' + (cx + 46) + ',' + (bb.y + bb.height) + ' ' + (cx - 46) + ',' + (bb.y + bb.height) + '" fill="#fff6a8" opacity=".55"/>'
      + '<g class="pz-hoch" transform="translate(' + cx + ',' + (bb.y + bb.height - 10) + ')"><g class="pz-hoch-i"><circle r="14" fill="#d99a4e"/><circle r="11" fill="#e8553f"/><circle r="9" fill="#ffd77a"/><circle cx="-3" cy="-2" r="2" fill="#a8262f"/><circle cx="3" cy="2" r="2" fill="#a8262f"/></g></g>');
    g.classList.add('flieg');
    setTimeout(() => { PR.ufo = heute(); speichern(); if (offen()) zeige(); }, 2600);
  }

  /* ---------- Pass-Fenster ---------- */
  function passZeigen() {
    const ov = $('pzOv'); const s = passStufe(), p = passText();
    const karte = (B, i) => {
      const da = i < (PR.pz || 0), jetzt = i === s;
      const was = B.item ? 'Für dein Monster' : B.deko ? 'Für deine Pizzeria' : 'Für deine Pizzeria-Kasse';
      return '<div class="pz-pk' + (da ? ' da' : '') + (jetzt ? ' jetzt' : '') + '"><span class="pz-pn">' + (i + 1) + '</span><span class="pz-pe">' + passBild(B) + '</span>'
        + '<b>' + (B.n || '') + (B.n2 ? ' + ' + B.n2 : '') + (B.c ? (B.n ? ' + ' : '') + B.c + ' Pizza-Coins' : '') + '</b><small>' + (da ? '✓ bekommen' : was) + '</small></div>';
    };
    ov.innerHTML = '<div class="pz-fenster pz-passf" role="dialog" aria-modal="true" aria-labelledby="pzPassT"><div class="pz-fk"><h2 class="band" id="pzPassT">Pizzeria-Pass</h2><button class="pz-kn" data-pz="ovzu" aria-label="Schließen">✕</button></div>'
      + '<p>Für jede Aufgabe, die gleich richtig ist, gibt es <b>1 Pass-Punkt</b>, in den Stufen und in der Schicht. Alle ' + PASS.PUNKTE + ' Punkte kommt die nächste Belohnung.</p>'
      + '<div class="pz-pstand">' + (p.stufe === 'Bonus' ? 'Bonus-Stufen: alle ' + PASS.BONUS_PUNKTE + ' Punkte ' + PASS.BONUS_COINS + ' Pizza-Coins' : 'Stufe ' + p.stufe + ' von ' + PASS.STUFEN) + '<span class="pz-bar gross"><i style="width:' + Math.round(100 * p.jetzt / p.von) + '%"></i></span><b>' + p.jetzt + ' / ' + p.von + '</b></div>'
      + '<div class="pz-pgrid">' + PASS_LISTE.map(karte).join('') + '</div><p class="pz-klein">Danach geht es mit Bonus-Stufen weiter: alle ' + PASS.BONUS_PUNKTE + ' Punkte ' + PASS.BONUS_COINS + ' Pizza-Coins. Nach 10 Bonus-Stufen gibt es die <b>goldene Kochmütze</b> und den <b>goldenen Pizzaofen</b>.</p></div>';
    ov.hidden = false; const z = ov.querySelector('[data-pz="ovzu"]'); if (z) z.focus();
    const j = ov.querySelector('.pz-pk.jetzt'); if (j && j.scrollIntoView) j.scrollIntoView({ block: 'center' });
  }
  /* Bild einer Belohnung: Monster mit dem Gegenstand, Deko aus der Pizzeria, sonst Münze oder Zeichen */
  const PB = {};
  function passBild(B) {
    const key = B.item || B.deko || 'c'; if (PB[key]) return PB[key];
    let h = '';
    try {
      if (B.item && /^(head|body|hand|pet|pattern|color|eyes|mouth|face):/.test(B.item) && typeof monsterSVG === 'function' && typeof COS_IDX !== 'undefined' && COS_IDX[B.item] != null) {
        const slot = B.item.split(':')[0], look = {}; look[slot] = COS_IDX[B.item];
        h = monsterSVG({ look, level: 1, cls: 'pz-pmon' });
      } else if (B.deko) h = vorschau(B.deko);
      else if (!B.item) h = muenze(34);
    } catch (e) { h = ''; }
    return (PB[key] = h || (B.e || ''));
  }
  function ovZu() { const ov = $('pzOv'); ov.hidden = true; ov.innerHTML = ''; }

  /* ---------- Schicht ---------- */
  /* Aufgaben: Gäste aus geschafften Stufen. Je Stufe 3 Schwierigkeitsgrade (Nenner bis 4 / bis 8 / alle der Lehrkraft):
     3 Gäste dieser Stufe hintereinander sofort richtig → nächster Grad, 2 Fehler → einen Grad zurück. */
  function nennerFuer(key, nen) { const g = PR.gr[key] || 1, lim = g === 1 ? 4 : g === 2 ? 8 : 99; const l = nen.filter(n => n <= lim); return l.length >= 2 ? l : nen.slice(0, Math.max(2, Math.min(nen.length, 3))); }
  function schichtStarten() {
    const st = stufenFuerSchicht(); if (!st.length || !schichtenFrei()) { fuss(); return; }
    const n = gaeste(), ufoNr = Math.random() < 0.1 && PR.sch >= 1 ? Math.floor(Math.random() * n) : -1;
    let zuletzt = null; const plan = [];
    for (let k = 0; k < n; k++) {
      let pool = st.filter(x => !zuletzt || x[0] + '-' + x[1] !== zuletzt); if (!pool.length) pool = st;
      const w = pool[Math.floor(Math.random() * pool.length)]; zuletzt = w[0] + '-' + w[1];
      plan.push({ b: w[0], s: w[1], ufo: k === ufoNr });
    }
    schliessen();
    BP().schichtStarten(plan, { nennerFuer, coins: 0 });
  }
  /* Eine Aufgabe ist fertig (aus index.html). Gibt die Pizza-Coins zurück. */
  function aufgabeFertig(e, t, a, S) {
    const sofort = !!a.punkt, key = t.b + '-' + t.s;
    let n = 0;
    if (S && S.schicht) {
      n = sofort ? COIN.GAST_SOFORT : COIN.GAST_FEHLER; if (t.ufo) n *= COIN.UFO_FAKTOR;
      n = gib(n, t.ufo ? 'Ufo-Gast in der Schicht' : 'Gast in der Schicht'); S.pzCoins = (S.pzCoins || 0) + n;
      const gl = PR.gl[key] = PR.gl[key] || { a: 0, f: 0 }, alt = PR.gr[key] || 1;
      if (sofort) { gl.a++; gl.f = 0; if (gl.a >= 3) { gl.a = 0; PR.gr[key] = Math.min(3, alt + 1); } }
      else { gl.a = 0; gl.f++; if (gl.f >= 2) { gl.f = 0; PR.gr[key] = Math.max(1, alt - 1); } }
    }
    if (sofort) { const neu = passPunkte(1); if (neu.length) setTimeout(() => neu.forEach(x => BP().toast('⭐ ' + x)), 600); }
    speichern();
    return n;
  }
  /* Zwischen zwei Gästen: kurz in die Pizzeria – das Monster backt, der Gast bezahlt */
  function bezahlen(t, n, weiter) {
    const ov = $('pzBez'); if (!ov) { weiter(); return; }
    const liefer = t.b === 5;
    ov.innerHTML = '<div class="pz-bez-in"><div class="pz-bez-raum" id="pzBezRaum"></div><div class="pz-bez-t">' + (liefer ? '🛵 Das Monster liefert die Pizza aus. ' : t.ufo ? '🛸 Der Ufo-Gast ist begeistert! ' : 'Das Monster backt die Pizza. ') + '<b>+' + n + '</b> ' + muenze(24) + '</div>'
      + '<button class="pz-gross klein" id="pzBezWeiter">Nächster Gast ▶</button></div>';
    ov.hidden = false;
    const C = { karton: true, ufo: !!t.ufo, farbe: ['#2fb389', '#e4572e', '#2f6fd0', '#8e5bd6', '#f2b134'][Math.floor(Math.random() * 5)] };
    const coinsSvg = () => { const G = geo(); R().setzeUrsprung(G.ox, G.oy); const p = R().P(5.4, 4.6, 0); return '<g class="pz-coinflug">' + [[-58, -178, 1], [-14, -214, .8], [30, -190, .7]].map(([dx, dy, sc]) => '<g transform="translate(' + (p[0] + dx) + ',' + (p[1] + dy) + ') scale(' + sc + ')"><circle r="22" fill="#f97316" stroke="#9a3412" stroke-width="3"/><path d="M0 -13 L12 10 Q0 16 -12 10Z" fill="#ffd36b" stroke="#7c2d12" stroke-width="2"/></g>').join('') + '<g transform="translate(' + (p[0] + 70) + ',' + (p[1] - 240) + ')"><rect x="-44" y="-24" width="88" height="44" rx="22" fill="#1f8a43"/><text y="9" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" font-family="sans-serif">+' + n + '</text></g></g>'; };
    raumIn($('pzBezRaum'), { gast: liefer ? null : C, oben: coinsSvg() });
    let fertig = false; const los = () => { if (fertig) return; fertig = true; ov.hidden = true; ov.innerHTML = ''; weiter(); };
    $('pzBezWeiter').onclick = los; $('pzBezWeiter').focus();
    setTimeout(los, 2600);
  }
  /* Schicht zu Ende: Abrechnung */
  function schichtEnde(S) {
    const n = S.liste.length, sofort = S.liste.filter(x => x.p).length, hilfe = n - sofort, anteil = n ? sofort / n : 0;
    const sterne = anteil >= .85 ? 3 : anteil >= .6 ? 2 : anteil >= .3 ? 1 : 0;
    const bonus = sterne ? gib(COIN.BONUS[sterne - 1], 'Schicht-Bonus (' + sterne + ' Sterne)') : 0;
    if (PR.sd.d !== heute()) PR.sd = { d: heute(), n: 0 }; PR.sd.n++; PR.sch = (PR.sch || 0) + 1; speichern();
    const x = xpGeben(sofort);
    const ufo = S.tasks.some(t => t.ufo);
    const zeile = (l, r) => '<div class="pz-ez"><span>' + l + '</span><b>' + r + '</b></div>';
    const p = passText(), frei = schichtenFrei();
    const sternSvg = an => '<svg viewBox="0 0 24 24" width="66" height="66" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="' + (an ? '#f7c948' : '#efe9dc') + '" stroke="' + (an ? '#d9a441' : '#c9c2b2') + '" stroke-width="1.2"/></svg>';
    const ov = $('pzOv');
    ov.innerHTML = '<div class="pz-fenster pz-abr" role="dialog" aria-modal="true" aria-labelledby="pzAbrT"><h2 class="band" id="pzAbrT">Schicht geschafft!</h2>'
      + '<div class="pz-sterne" aria-label="' + sterne + ' von 3 Sternen">' + [1, 2, 3].map(i => sternSvg(i <= sterne)).join('') + '</div>'
      + '<p class="pz-gross-t">' + n + ' Gäste bedient · ' + sofort + ' sofort richtig</p>'
      + zeile('Die Gäste haben bezahlt' + (ufo ? ' (🛸 der Ufo-Gast doppelt)' : ''), '+' + fmt(S.pzCoins || 0) + ' ' + muenze(22))
      + '<p class="pz-klein">Sofort richtig: ' + COIN.GAST_SOFORT + ' Pizza-Coins. Nach Fehler oder Hilfe: ' + COIN.GAST_FEHLER + ' Pizza-Coins.</p>'
      + (bonus ? zeile('Schicht-Bonus (' + sterne + (sterne === 1 ? ' Stern' : ' Sterne') + ')', '+' + fmt(bonus) + ' ' + muenze(22)) : '')
      + (x && x.xp ? zeile('Erfahrung für dein Monster', '+' + x.xp + ' XP') : '')
      + '<div class="pz-pstand">' + ICON.stern + ' <b>+' + sofort + ' Pass-Punkte</b><span class="pz-bar gross"><i style="width:' + Math.round(100 * p.jetzt / p.von) + '%"></i></span><span>' + (p.stufe === 'Bonus' ? 'Bonus' : 'Stufe ' + p.stufe) + ': ' + p.jetzt + '/' + p.von + '</span></div>'
      + '<p class="pz-klein">' + (frei ? 'Heute kannst du noch ' + (frei === 1 ? '1 Schicht' : frei + ' Schichten') + ' machen.' : 'Für heute ist geschlossen. Morgen geht\'s weiter! Üben in den Stufen geht immer.') + ' Du hast jetzt ' + fmt(coins()) + ' Pizza-Coins.</p>'
      + '<div class="pz-row"><button class="pz-gross klein" data-pz="ovpizzeria">Zurück in die Pizzeria</button><button class="pz-k2" data-pz="ovstufen">Zu den Stufen</button></div></div>';
    ov.hidden = false; ov.querySelector('[data-pz="ovpizzeria"]').focus();
    return { sterne, bonus, coins: (S.pzCoins || 0) + bonus };
  }
  /* Normale Runde in einer Stufe: etwas Pizza-Coins, beim ersten Mal geschafft mehr. Gibt einen Satz für den Hinweis zurück. */
  function rundeEnde(o) {
    const c1 = gib(Math.min(COIN.STUFE_MAX, COIN.STUFE_PUNKT * (o.punkte || 0)), 'Bereich ' + o.b + ', Stufe ' + o.s);
    const c2 = o.neuGeschafft ? gib(COIN.STUFE_NEU, 'Stufe ' + o.b + '.' + o.s + ' geschafft', 'stufe-' + o.b + '-' + o.s) : 0;
    xpGeben(o.sofort || 0);
    const n = c1 + c2; return n ? '+' + n + ' Pizza-Coins für deine Pizzeria' : '';
  }

  /* ---------- Kachel auf der Startseite ---------- */
  function kachelHTML() {
    if (pizzeriaAus()) return '<div class="baldk" aria-disabled="true"><span class="pill">Geschlossen</span><b>Deine eigene Pizzeria</b><span>Deine Lehrkraft hat die Pizzeria gerade geschlossen.</span></div>';
    const st = stufenFuerSchicht(), frei = schichtenFrei();
    const sub = !st.length ? 'Schaffe eine Stufe, dann kommen Gäste.' : frei ? 'Heute ' + (frei === 1 ? '1 Schicht' : frei + ' Schichten') + ' · ' + gaeste() + ' Gäste' : 'Für heute geschlossen. Einrichten geht immer.';
    return '<button class="pzk" data-h="pizzeria"><span class="pzk-bild" aria-hidden="true">' + kachelBild() + '</span><span class="pzk-t"><small>Deine eigene Pizzeria</small><b>' + esc(name()) + '</b><span>' + sub + '</span><span class="pzk-c">' + muenze(22) + fmt(coins()) + ' Pizza-Coins</span></span></button>';
  }
  let KB = null;
  function kachelBild() {
    if (KB) return KB;
    const tmp = document.createElement('div'); tmp.style.cssText = 'position:absolute;left:-9999px;top:0;width:600px'; document.body.appendChild(tmp);
    try { raumIn(tmp, {}); const s = tmp.querySelector('svg'); const G = geo(); s.setAttribute('viewBox', (G.ox - 360) + ' ' + (G.oy - 150) + ' ' + 900 + ' ' + 560); KB = s.outerHTML; } catch (e) { KB = ''; }
    tmp.remove(); return KB;
  }

  /* ---------- Klicks ---------- */
  const AKT = {
    zurueck: () => { schliessen(); BP().goHome(); },
    pass: passZeigen, ovzu: ovZu,
    ovpizzeria: () => { ovZu(); oeffnen(false); }, ovstufen: () => { ovZu(); schliessen(); BP().goHome(); },
    schicht: schichtStarten,
    einrichten: () => { edit = true; tab = 'laden'; zeige(); }, laden: () => { edit = true; tab = 'laden'; zeige(); },
    fertig: () => { if (raum) raum.abbrechen(); edit = false; KB = null; zeige(); },
    tab: v => { tab = v; if (raum) raum.abbrechen(); fuss(); }, gruppe: v => { gruppe = v; fuss(); },
    kauf: kaufen, aufstellen, raumkauf: raumKauf, raum: raumWahl, ausbau: ausbauen,
    drehen: () => { if (raum && !raum.drehen()) BP().toast('Gedreht passt es hier nicht.'); fuss(); },
    verschieben: () => { if (raum) raum.verschieben(); fuss(); },
    abstellen: () => { if (raum && !raum.abstellen()) BP().toast('Hier ist kein Platz. Tippe auf ein grünes Feld.'); fuss(); },
    abbrechen: () => { if (raum) raum.abbrechen(); fuss(); },
    weg: () => { if (raum) raum.weg(); fuss(); }
  };
  document.addEventListener('click', e => {
    const u = e.target.closest && e.target.closest('#pzRaum .pz-ufo'); if (u && !edit) { ufoTippen(u); return; }
    const b = e.target.closest && e.target.closest('[data-pz]'); if (!b || b.disabled) return;
    const f = AKT[b.dataset.pz]; if (f) f(b.dataset.v);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('pzOv') && !$('pzOv').hidden && $('pzOv').querySelector('[data-pz="ovzu"]')) ovZu();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#pzRaum .pz-ufo')) { e.preventDefault(); ufoTippen(e.target.closest('.pz-ufo')); }
  });

  window.BPZ = {
    start, oeffnen, schliessen, offen, kachelHTML, monsterHTML, aufgabeFertig, bezahlen, schichtEnde, rundeEnde, passPunkte,
    coins, muenze, fmt, gaeste, COIN, PASS, PASS_LISTE, get PR() { return PR; }, set PR(v) { PR = ausfuellen(v); speichern(); }, schichtenFrei, zeige, ufoTippen
  };
})();
