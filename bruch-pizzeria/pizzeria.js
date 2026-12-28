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
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const heute = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  /* ---------- Werte (alle an einer Stelle, nach den ersten Wochen mit echten Daten prüfen) ---------- */
  const COIN = { GAST_SOFORT: 10, GAST_FEHLER: 4, UFO_FAKTOR: 2, BONUS: [10, 25, 50], STUFE_PUNKT: 2, STUFE_MAX: 20, STUFE_NEU: 50 };
  const PASS = { STUFEN: 25, PUNKTE: 30, BONUS_PUNKTE: 50, BONUS_COINS: 100, DOPPELT_COINS: 50 };
  const GAESTE_STD = 8;
  const AUSBAU = [
    { id: 'garten', n: 'Garten mit Spielecke', text: 'Kräuterbeete, Rutsche und Bank. Dazu Platz für eigene Deko.', p: 2000, e: '🌻' },
    { id: 'terrasse', n: 'Terrasse', text: 'Mit Blick über die Dächer auf die Weinberge.', p: 3000, e: '☂️' }
  ];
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
    return { v: 1, t: 0, ei: null, own: {}, raum: { boden: 'holz', wand: 'pfirsich' }, ausbau: {}, liefer: false, pp: 0, pz: 0, sd: { d: '', n: 0 }, sch: 0, ufo: '', gr: {}, gl: {}, fk: {}, gast: 0, sb: '', vorn: null };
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
    /* Pizzeria von vorn: Aufstellung vom neueren Stand, Gekauftes, Stufen und Farben gehen nie verloren */
    if (!n.vorn && o.vorn) n.vorn = JSON.parse(JSON.stringify(o.vorn));
    else if (n.vorn && o.vorn) {
      ['besitz', 'stufe', 'farben'].forEach(k => { n.vorn[k] = n.vorn[k] || {}; Object.keys(o.vorn[k] || {}).forEach(x => { n.vorn[k][x] = Math.max(+n.vorn[k][x] || 0, +o.vorn[k][x] || 0); }); });
      n.vorn.nr = Math.max(n.vorn.nr || 0, o.vorn.nr || 0);
    }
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
        if (PR.pb === BONUS_ENDE.stufe) { if (mpAn && !besitzt(BONUS_ENDE.item)) { try { MP().gib(BONUS_ENDE.item, 'Pizzeria-Pass'); } catch (e) { /* weiter */ } } PR.own[BONUS_ENDE.deko] = (PR.own[BONUS_ENDE.deko] || 0) + 1; neu.push(BONUS_ENDE.n + ' für dein Monster und ' + BONUS_ENDE.n2 + ' für deine Pizzeria! Tippe beim Einrichten auf deinen Ofen.'); } }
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
    if (B.deko) { PR.own[B.deko] = (PR.own[B.deko] || 0) + 1; vornGib(B.deko); t.push(B.n + ' für deine Pizzeria (bei „Meine Sachen“ im Laden)'); }
    if (B.deko2) { PR.own[B.deko2] = (PR.own[B.deko2] || 0) + 1; vornGib(B.deko2); t.push(B.n2 + ' für deine Pizzeria (bei „Meine Sachen“ im Laden)'); }
    if (B.c) { gib(B.c, 'Pizzeria-Pass Stufe ' + (i + 1), 'pass-c-' + (i + 1)); t.push('+' + B.c + ' Pizza-Coins'); }
    return 'Pass-Stufe ' + (i + 1) + ': ' + t.join(', ');
  }

  /* ---------- Was ist schon da? ---------- */
  const V = () => window.PZVorn;
  const OEFEN = () => (PR.vorn && PR.vorn.stufe && PR.vorn.stufe.ofen) || 1;
  const schichtenHeute = () => PR.sd && PR.sd.d === heute() ? PR.sd.n : 0;
  const TESTKIND = () => !!(window.ZTest && ZTest.jetzt());   // Testkind: keine Tagesgrenze, Pizzeria immer offen
  const schichtenFrei = () => TESTKIND() ? 99 : Math.max(0, OEFEN() - schichtenHeute());
  function gaeste() { const v = (BP() && BP().vgRoh && BP().vgRoh()) || {}; const n = +v.gaeste; return [4, 6, 8, 10, 12].includes(n) ? n : GAESTE_STD; }
  const pizzeriaAus = () => { if (TESTKIND()) return false; const v = (BP() && BP().vgRoh && BP().vgRoh()) || {}; return v.pizzeria === 'aus'; };
  const stufenFuerSchicht = () => (BP() ? BP().geschaffteStufen() : []);

  /* ---------- Pizzeria von vorn (28.12.2026): Stand PR.vorn, Ansicht in pizzeria-vorn.js ---------- */
  /* Alte Pizzeria (schräge Ansicht bis 3.17) einmal übernehmen: Gekauftes, Öfen, Farben und Ausbau bleiben */
  const ALT_ID = { pflanze: 'pflanze', kaktus: 'kaktus', lampe: 'lampe', kuebel: 'blumen', garderobe: 'garderobe', tisch: 'tisch', tisch4: 'tisch-gross', bank: 'sofa', regal: 'regal', teppich: 'teppich', aquarium: 'aquarium', musikbox: 'jukebox', tafel: 'tafel', kuehlschrank: 'kuehl', kicker: 'kicker', schirm: 'schirm', lichterkette: 'licht', tomate: 'tomate', statue: 'statue', olive: 'olive', uhr: 'standuhr', goldschieber: 'schieber' };
  const ALT_WAND = { pfirsich: 'pfirsich', mint: 'mintgrau', himmel: 'pastellblau', rose: 'altrosa' };
  const ALT_BODEN = { holz: 'terrakotta', terrakotta: 'terrakotta', fliesen: 'taubengrau', schach: 'anthrazit' };
  /* Pass-Deko: alte Namen → neue Gegenstände */
  const DEKO = { tomate: 'tomate', statue: 'statue', olive: 'olive', uhr: 'standuhr', goldschieber: 'schieber' };
  function vornBereit() {
    if (!V()) return false;
    if (PR.vorn && PR.vorn.mig) { PR.vorn = Object.assign(V().ausfuellen(PR.vorn), { mig: 1 }); return true; }
    const v = V().leer(), o = PR.own || {};
    v.dinge = []; v.besitz = {};
    Object.keys(ALT_ID).forEach(a => { const n = (o[a] || 0) + (a === 'tisch' ? 1 : 0); if (n) v.besitz[ALT_ID[a]] = (v.besitz[ALT_ID[a]] || 0) + n; });
    Object.keys(o).forEach(id => { const m = /^(wand|boden):(.+)$/.exec(id); if (!m) return; const x = (m[1] === 'wand' ? ALT_WAND : ALT_BODEN)[m[2]]; if (x) v.farben[x] = 1; });
    v.wand = ALT_WAND[PR.raum && PR.raum.wand] || 'pfirsich'; v.boden = ALT_BODEN[PR.raum && PR.raum.boden] || 'terrakotta'; v.farben[v.wand] = v.farben[v.boden] = 1;
    v.stufe.ofen = 1 + (o.ofen2 ? 1 : 0) + (o.ofen3 ? 1 : 0);
    if (PR.liefer) v.stufe.fahrzeug = 2;
    v.mig = 1; PR.vorn = v;
    V().aufstellen(v, x => !!PR.ausbau[x]);
    if (PR.ausbau.raum2) gib(5000, 'Pizzeria: 2. Gastraum gibt es nicht mehr, Coins zurück', 'erstatt-raum2');
    speichern(); return true;
  }
  function vornGib(deko) { const id = DEKO[deko]; if (!id || !PR.vorn) return; PR.vorn.besitz[id] = (PR.vorn.besitz[id] || 0) + 1; }
  const HOST = {
    stand: () => PR.vorn, speichern: () => speichern(), coins: () => coins(), fmt: n => fmt(n),
    zahle: (n, grund) => !n || zahle(n, grund), offen: o => !!PR.ausbau[o], gold: () => !!PR.own.goldofen,
    name: () => name(), monster: () => monsterHTML(''), wackel: () => { const c = document.querySelector('#pzKopf .zr-coins, #pzKopf [class*="coin"]'); if (c && c.animate) c.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300); },
    ausbauen: (id, preis, n) => { if (PR.ausbau[id]) return true; if (!zahle(preis, 'Pizzeria-Ausbau: ' + n)) return false; PR.ausbau[id] = Date.now(); speichern(); return true; },
    schicht: () => {
      const st = stufenFuerSchicht(), frei = schichtenFrei();
      if (!st.length) return { kann: false, unter: 'Erst eine Stufe', text: 'Schaffe zuerst eine Stufe. Dann kommen die ersten Gäste in deine Pizzeria!' };
      if (!frei) return { kann: false, unter: 'Morgen wieder', text: 'Für heute ist geschlossen. Morgen geht\'s weiter! Üben in den Stufen geht immer.' };
      return { kann: true, unter: TESTKIND() ? '' : frei === 1 ? 'Heute noch 1' : 'Heute noch ' + frei };
    },
    schichtStart: () => schichtStarten(), fertig: () => { KB = null; }
  };

  /* ---------- Ansicht „Deine Pizzeria“ ---------- */
  let edit = false, sichtbar = false;
  const offen = () => sichtbar && $('pzView') && !$('pzView').hidden;
  const ICON = {
    stern: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="#f7c948" stroke="#d9a441" stroke-width="1.2"/></svg>'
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
  function oeffnen(mitEdit) {
    if (pizzeriaAus()) { if (BP()) BP().toast('Deine Lehrkraft hat die Pizzeria gerade geschlossen.'); return; }
    sichtbar = true; edit = !!mitEdit;
    ['home', 'seite'].forEach(id => { if ($(id)) $(id).hidden = true; });
    document.body.classList.add('at-pz'); document.body.classList.remove('at-home');
    $('pzView').hidden = false; scrollTo(0, 0); zeige(true);
  }
  function schliessen() { sichtbar = false; edit = false; if (V()) V().zu(); if ($('pzView')) $('pzView').hidden = true; document.body.classList.remove('at-pz'); }
  function begruessung() {
    const st = stufenFuerSchicht(), frei = schichtenFrei();
    if (!st.length) return 'Schaffe zuerst eine Stufe!';
    if (!frei) return 'Morgen geht\'s weiter!';
    return 'Heute kommen ' + gaeste() + ' Gäste!';
  }
  function zeige(mitGruss) {
    if (!$('pzView')) return;
    kopf();
    $('pzView').classList.add('vorn');
    if ($('pzFuss')) $('pzFuss').innerHTML = ''; if ($('pzBlase')) $('pzBlase').hidden = true;
    if (!vornBereit()) { $('pzRaum').innerHTML = '<p class="pz-klein">Die Pizzeria lädt nicht. Bitte lade die Seite neu.</p>'; return; }
    V().zeige($('pzRaum'), HOST, { edit, sag: mitGruss ? begruessung() : '' });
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
      } else if (B.deko) h = '<img src="' + (V() ? V().B : 'bilder/vorn/') + (B.deko === 'goldofen' ? 'ofen-gold' : DEKO[B.deko] || B.deko) + '.webp" alt="" style="max-height:74px;max-width:110px">';
      else if (!B.item) h = muenze(34);
    } catch (e) { h = ''; }
    return (PB[key] = h || (B.e || ''));
  }
  function ovZu() { const ov = $('pzOv'); ov.hidden = true; ov.innerHTML = ''; if (planWartet) { planWartet = null; alien = null; } }

  /* ---------- Schicht ---------- */
  /* Aufgaben: Gäste aus geschafften Stufen. Je Stufe 3 Schwierigkeitsgrade (Nenner bis 4 / bis 8 / alle der Lehrkraft):
     3 Gäste dieser Stufe hintereinander sofort richtig → nächster Grad, 2 Fehler → einen Grad zurück. */
  function nennerFuer(key, nen) { const g = PR.gr[key] || 1, lim = g === 1 ? 4 : g === 2 ? 8 : 99; const l = nen.filter(n => n <= lim); return l.length >= 2 ? l : nen.slice(0, Math.max(2, Math.min(nen.length, 3))); }
  /* Besuch aus dem All (28.12.2026, statt des einzelnen Ufo-Gasts): in 5 % der Schichten kommt ein Alien-Monsterchen,
     mit dem Ufo als Deko draußen in 15 %. Dann zahlen alle Gäste dieser Schicht doppelt. Das Alien wird aus Monster-Teilen gebaut. */
  const ALIEN = { BASIS: 0.05, MIT_UFO: 0.15 };
  let alien = null, planWartet = null;
  function alienSVG() {
    try {
      if (typeof monsterSVG !== 'function' || typeof COS_IDX === 'undefined') return '👽';
      const z = l => l[Math.floor(Math.random() * l.length)], look = {};
      const teil = (slot, l) => { const i = COS_IDX[slot + ':' + z(l)]; if (i != null) look[slot] = i; };
      teil('color', ['gruen', 'lila', 'galaxie', 'gift', 'kosmos', 'tuerkis', 'smaragd', 'mint']);
      teil('eyes', ['zyklop', 'drei', 'stern', 'spirale', 'laser']);
      teil('head', ['antennen', 'raumschiffhelm', 'astronaut', 'antennen']);
      teil('mouth', ['laecheln', 'breit', 'zunge', 'o', 'monster']);
      if (Math.random() < 0.5) teil('body', ['raumanzug', 'astroshirt']);
      return monsterSVG({ look, level: 1, cls: 'pz-alien' });
    } catch (e) { return '👽'; }
  }
  const hatUfo = () => !!(PR.vorn && PR.vorn.dinge.some(d => d.id === 'ufo'));
  function schichtStarten() {
    const st = stufenFuerSchicht(); if (!st.length || !schichtenFrei()) return;
    const n = gaeste();
    let zuletzt = null; const plan = [];
    for (let k = 0; k < n; k++) {
      let pool = st.filter(x => !zuletzt || x[0] + '-' + x[1] !== zuletzt); if (!pool.length) pool = st;
      const w = pool[Math.floor(Math.random() * pool.length)]; zuletzt = w[0] + '-' + w[1];
      plan.push({ b: w[0], s: w[1] });
    }
    alien = Math.random() < (hatUfo() ? ALIEN.MIT_UFO : ALIEN.BASIS) ? alienSVG() : null;
    if (!alien) { schliessen(); BP().schichtStarten(plan, { nennerFuer, coins: 0 }); return; }
    planWartet = plan;
    const ov = $('pzOv');
    ov.innerHTML = '<div class="pz-fenster pz-abr" role="dialog" aria-modal="true" aria-labelledby="pzAlienT"><h2 class="band" id="pzAlienT">Besuch aus dem All!</h2>'
      + '<div class="pz-alien-bild">' + alien + '</div><p class="pz-gross-t">Heute zahlen alle Gäste doppelt!</p>'
      + '<div class="pz-row"><button class="pz-gross klein" data-pz="alienlos">Los geht\'s ▶</button></div></div>';
    ov.hidden = false; ov.querySelector('[data-pz="alienlos"]').focus();
  }
  function alienLos() { const plan = planWartet; planWartet = null; ovZu(); if (!plan) return; schliessen(); BP().schichtStarten(plan, { nennerFuer, coins: 0 }); }
  /* Eine Aufgabe ist fertig (aus index.html). Gibt die Pizza-Coins zurück. */
  function aufgabeFertig(e, t, a, S) {
    const sofort = !!a.punkt, key = t.b + '-' + t.s;
    let n = 0;
    if (S && S.schicht) {
      n = sofort ? COIN.GAST_SOFORT : COIN.GAST_FEHLER; if (t.ufo) n *= COIN.UFO_FAKTOR;
      if (PR.vorn && V()) n = Math.round(n * V().faktor(PR.vorn));   // bessere Theke, Schild, Lieferfahrzeug: +5 % je Stufe
      if (alien) n *= 2;   // Besuch aus dem All: doppelte Coins
      n = gib(n, alien ? 'Gast in der Schicht (Alien-Besuch: doppelt)' : t.ufo ? 'Ufo-Gast in der Schicht' : 'Gast in der Schicht'); S.pzCoins = (S.pzCoins || 0) + n;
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
    ov.innerHTML = '<div class="pz-bez-in"><div class="pz-bez-raum" id="pzBezRaum"></div><div class="pz-bez-t">' + (liefer ? '🛵 Das Monster liefert die Pizza aus. ' : t.ufo ? '🛸 Der Ufo-Gast ist begeistert! ' : 'Das Monster backt die Pizza. ') + (alien ? '👽 Doppelt! ' : '') + '<b>+' + n + '</b> ' + muenze(24) + '</div>'
      + '<button class="pz-gross klein" id="pzBezWeiter">Nächster Gast ▶</button></div>';
    ov.hidden = false;
    try { if (vornBereit()) V().bild($('pzBezRaum'), HOST, { ort: liefer && PR.ausbau.garten ? 'garten' : 'gastraum', gaeste: !liefer, plus: n, alien: liefer ? '' : alien }); } catch (e) { /* ohne Bild */ }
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
    const ufo = S.tasks.some(t => t.ufo), warAlien = !!alien; alien = null;
    const zeile = (l, r) => '<div class="pz-ez"><span>' + l + '</span><b>' + r + '</b></div>';
    const p = passText(), frei = schichtenFrei();
    const sternSvg = an => '<svg viewBox="0 0 24 24" width="66" height="66" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="' + (an ? '#f7c948' : '#efe9dc') + '" stroke="' + (an ? '#d9a441' : '#c9c2b2') + '" stroke-width="1.2"/></svg>';
    const ov = $('pzOv');
    ov.innerHTML = '<div class="pz-fenster pz-abr" role="dialog" aria-modal="true" aria-labelledby="pzAbrT"><h2 class="band" id="pzAbrT">Schicht geschafft!</h2>'
      + '<div class="pz-sterne" aria-label="' + sterne + ' von 3 Sternen">' + [1, 2, 3].map(i => sternSvg(i <= sterne)).join('') + '</div>'
      + '<p class="pz-gross-t">' + n + ' Gäste bedient · ' + sofort + ' sofort richtig</p>'
      + zeile('Die Gäste haben bezahlt' + (warAlien ? ' (👽 Besuch aus dem All: doppelt)' : ufo ? ' (🛸 der Ufo-Gast doppelt)' : ''), '+' + fmt(S.pzCoins || 0) + ' ' + muenze(22))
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
    return (KB = '<img src="' + (V() ? V().B : 'bilder/vorn/') + 'gastraum.webp" alt="">');
  }


  /* ---------- Klicks ---------- */
  const AKT = {
    zurueck: () => { schliessen(); BP().goHome(); },
    pass: passZeigen, ovzu: ovZu,
    ovpizzeria: () => { ovZu(); oeffnen(false); }, ovstufen: () => { ovZu(); schliessen(); BP().goHome(); },
    schicht: schichtStarten, alienlos: alienLos, einrichten: () => oeffnen(true)
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-pz]'); if (!b || b.disabled) return;
    const f = AKT[b.dataset.pz]; if (f) f(b.dataset.v);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('pzOv') && !$('pzOv').hidden && $('pzOv').querySelector('[data-pz="ovzu"]')) ovZu();
  });

  window.BPZ = {
    start, oeffnen, schliessen, offen, kachelHTML, monsterHTML, aufgabeFertig, bezahlen, schichtEnde, rundeEnde, passPunkte,
    coins, muenze, fmt, gaeste, COIN, PASS, PASS_LISTE, get PR() { return PR; }, set PR(v) { PR = ausfuellen(v); speichern(); }, schichtenFrei, zeige
  };
})();
