// Prozent-Laden – die Prozent-Welt (Gesamtkonzept, Etappen 1–5, 21.12.2026).
// Straße als Startseite: Kaufhaus (Abteilungen W, G, p mit Stufen), Werkstatt (8 Stationen), Mein Laden (Kunden, Einrichtung).
// Das Rechnen selbst macht die Spielfläche in index.html (window.PL). Diese Datei steuert alles drumherum und hängt sich
// über window.PLW an die Spielfläche (modus, home, rundeEnde, aufgabeFertig, …).
// Fortschritt: auf dem Gerät und im Monster-Profil (monster/<Code>/pass/prozent-laden). Prozent-Coins: monster/<Code>/geld/prozent.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const PL = () => window.PL;
  const MP = () => window.MonsterProfil || null;
  const BS = ['W', 'G', 'p'];
  const ABT = {
    W: { n: 'Prozentwert', thema: 'Rabattschilder', etage: '2. Etage', farbe: '#14B8A6', dunkel: '#0F766E', hell: '#CCFBF1', was: 'Gesucht ist der Teil: Wie viel spart man?', ding: 'Schild' },
    G: { n: 'Grundwert', thema: 'Inventur', etage: '1. Etage', farbe: '#7C3AED', dunkel: '#5B21B6', hell: '#EDE9FE', was: 'Gesucht ist das Ganze: Wie viel war es vorher?', ding: 'Fach' },
    p: { n: 'Prozentsatz', thema: 'Preistafel', etage: 'Erdgeschoss', farbe: '#F59E0B', dunkel: '#B45309', hell: '#FEF3C7', was: 'Gesucht sind die Prozent: Wie viel Prozent sind das?', ding: 'Zeile' }
  };
  const STUFEN = ['', 'Mit Sicherheitsnetz', 'Zuordnen und rechnen', 'Selbst aufbauen', 'Sachaufgaben'];
  const COIN = {
    KUNDE_SOFORT: 10, KUNDE_FEHLER: 4, BONUS: [[10, 50], [8, 25], [5, 10]], ABT_PUNKT: 2, ABT_MAX: 20, STUFE_NEU: 50
  };
  const heute = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ---------- Fortschritt ---------- */
  function leer() { return { v: 1, t: 0, ab: { W: {}, G: {}, p: {} }, st: {}, gr: { W: 1, G: 1, p: 1 }, gl: { W: { a: 0, f: 0 }, G: { a: 0, f: 0 }, p: { a: 0, f: 0 } }, ls: {}, vl: [], ei: null, own: {}, raum: {}, sb: '', gp: 0, gast: 0, sch: 0, fk: {} }; }
  let PR = leer(), mpAn = false, geladenFuer = null;
  const code = () => (PL() && PL().kindJetzt().code) || '';
  const KEY = () => 'pl_welt_v1:' + (code() || 'gast');
  function lokal() { PR = leer(); try { const v = JSON.parse(localStorage.getItem(KEY()) || 'null'); if (v && v.v) PR = ausfuellen(v); } catch (e) { /* neu */ } }
  function ausfuellen(v) { const n = Object.assign(leer(), v); BS.forEach(b => { n.ab[b] = n.ab[b] || {}; n.gl[b] = n.gl[b] || { a: 0, f: 0 }; n.gr[b] = n.gr[b] || 1; }); n.raum = n.raum || {};
    if (Array.isArray(n.ei2)) { if (n.ei2.length) n.ei = (n.ei || window.PLLaden.START).concat(n.ei2.map(x => Object.assign({}, x, { v: x.v + 8 }))); delete n.ei2; delete n.raum2; } n.own = n.own || {}; n.st = n.st || {}; n.vl = Array.isArray(n.vl) ? n.vl : []; return n; }
  let cT = null;
  function speichern() {
    PR.t = Date.now();
    try { localStorage.setItem(KEY(), JSON.stringify(PR)); } catch (e) { /* Speicher voll */ }
    if (mpAn) { clearTimeout(cT); cT = setTimeout(() => { try { MP().passSchreiben('prozent-laden', PR); } catch (e) { /* offline */ } }, 1200); }
  }
  /* Zwei Stände zusammenführen (z. B. Tablet in der Schule und Gerät zu Hause): der neuere ist die Grundlage,
     Geschafftes geht nie verloren (Stationen, Bestwerte, gekaufte Dinge). */
  function zusammen(a, b) {
    const n = ausfuellen(JSON.parse(JSON.stringify((b.t || 0) > (a.t || 0) ? b : a))), o = (b.t || 0) > (a.t || 0) ? a : b;
    Object.keys(o.st || {}).forEach(k => { n.st[k] = Math.max(n.st[k] || 0, o.st[k]); });
    BS.forEach(x => Object.keys((o.ab || {})[x] || {}).forEach(s => { const q = o.ab[x][s], z = n.ab[x][s]; if (!z || q.s > z.s || (q.s === z.s && q.h < z.h)) n.ab[x][s] = Object.assign({}, q, { r: !!(q.r || (z && z.r)) }); else if (q.r) z.r = true; }));
    Object.keys(o.own || {}).forEach(k => { n.own[k] = Math.max(n.own[k] || 0, o.own[k]); });
    Object.keys(o.raum || {}).forEach(k => { if (n.raum[k] == null) n.raum[k] = o.raum[k]; });
    /* Laden von vorn: Gekauftes, Stufen, Farben und Ausbau gehen nie verloren */
    if (o.vorn && o.vorn.mig) { if (!n.vorn || !n.vorn.mig) n.vorn = o.vorn; else ['besitz', 'stufe', 'farben', 'offen'].forEach(k => { const a = n.vorn[k] = n.vorn[k] || {}; Object.keys(o.vorn[k] || {}).forEach(x => { a[x] = Math.max(+a[x] || 0, +o.vorn[k][x] || 0); }); }); }
    return n;
  }
  async function cloudStart() {
    const c = code(); if (geladenFuer === c) return; geladenFuer = c; lokal();
    if (!c || !MP()) return;
    try {
      await MP().start(c, 'prozent-laden'); mpAn = true;
      const r = MP().passLesen('prozent-laden'); if (r && r.v) PR = zusammen(PR, r);
      speichern(); grundpaket(); if (ZS()) ZS().uebernehmen(); neuZeichnen();
    } catch (e) { /* offline: Stand auf dem Gerät */ }
  }

  /* ---------- Prozent-Coins und XP ---------- */
  const coins = () => mpAn ? MP().geldVon('prozent') : (PR.gast || 0);
  function gib(n, grund, fest) {
    n = Math.round(n || 0); if (n <= 0) return 0;
    if (mpAn) { const x = MP().geld('prozent', n, grund, fest); kopf(); return x; }
    if (fest) { if (PR.fk[fest]) return 0; PR.fk[fest] = 1; }
    PR.gast = (PR.gast || 0) + n; speichern(); kopf(); return n;
  }
  function zahle(n, grund) {
    let ok;
    if (mpAn) ok = MP().ausgeben('prozent', n, grund);
    else { ok = (PR.gast || 0) >= n; if (ok) { PR.gast -= n; speichern(); } }
    kopf(); return ok;
  }
  const xpGeben = sofort => { try { return mpAn ? MP().xpRunde('prozent-laden', sofort) : null; } catch (e) { return null; } };
  const muenze = g => window.ZMuenzen ? ZMuenzen.muenze('prozent', g || 22, 'Prozent-Coins') : '';
  const fmt = n => window.ZMuenzen ? ZMuenzen.fmt(n) : String(n);

  /* ---------- Vorgaben der Lehrkraft ---------- */
  const vg = () => (PL() && PL().vorgabe()) || {};
  const TESTKIND = () => !!(window.ZTest && ZTest.jetzt());   // Testkind aus der Verwaltung: alles offen
  function freieAbt() { if (TESTKIND()) return BS.slice(); const v = vg(), b = Array.isArray(v.bereiche) ? v.bereiche.filter(x => BS.includes(x)) : []; return b.length ? b : BS.slice(); }
  const abtFrei = b => freieAbt().includes(b);
  const stufenFrei = () => PL().stufenFrei();
  /* Stufen freischalten (plattform/stufen.js, 23.12.2026): die nächste freie Stufe öffnet sich, wenn die vorige sicher ist
     (2 Runden mit mindestens 9 Punkten, höchstens 1 Aufgabe mit Hilfe). „Alle freien Stufen sofort offen“ = freie Wahl.
     „geschafft“ (eine Runde ab 7 Punkten) bleibt für den Laden und die Prozent-Coins wie bisher. */
  const ZS = () => window.ZStufen || null;
  function zsVorgabe() { const z = ZS(); if (!z) return; const v = vg(); z.vorgabe({ bereiche: Array.isArray(v.bereiche) && v.bereiche.length ? v.bereiche : null, freieWahl: !!v.stufenOffen, freiBis: v.freiBis || {} }); }
  function zsUebernahme(b) {   // alte Stände: geschafft = orange, gespielte Stufen und die nächste nach einer geschafften bleiben offen
    const l = []; let hi = 0;
    [1, 2, 3, 4].forEach(s => { const x = PR.ab[b] && PR.ab[b][s]; if (x && x.r) { l.push({ stufe: s, st: 1, offen: true }); hi = s; } else if (x) l.push({ stufe: s, offen: true }); });
    const n = hi ? stufenFrei().find(x => x > hi) : 0; if (n) l.push({ stufe: n, offen: true });
    return l;
  }
  function stufeOffen(b, s) {
    if (TESTKIND()) return true;
    if (ZS()) return abtFrei(b) && ZS().offen(b, s);
    const fr = stufenFrei(); if (!fr.includes(s)) return false;
    if (s === fr[0] || vg().stufenOffen) return true;
    const vor = fr.filter(x => x < s).pop(); return !!(vor && PR.ab[b][vor] && PR.ab[b][vor].r);
  }
  const geschafft = (b, s) => !!(PR.ab[b][s] && PR.ab[b][s].r);
  function aktuelleStufe(b) { const fr = stufenFrei(); if (ZS()) { const n = fr.find(x => stufeOffen(b, x) && ZS().zustand(b, x) !== 'sicher'); if (n) return n; } let s = fr[0]; fr.forEach(x => { if (stufeOffen(b, x)) s = x; }); return s; }
  const ladenModus = () => ['an', 'aus', 'direkt'].includes(vg().laden) ? vg().laden : 'an';
  function ladenTypen() {
    if (TESTKIND()) return freieAbt();
    const m = ladenModus(); if (m === 'aus') return [];
    return freieAbt().filter(b => m === 'direkt' || [2, 3, 4].some(s => geschafft(b, s)));
  }
  const ladenOffen = () => ladenTypen().length > 0;
  function stationFrei(nr) {
    if (TESTKIND()) return true;
    const S = window.PLWerkstatt.STATIONEN.find(x => x.nr === nr); if (!S || !S.weg) return true;
    const v = vg(); if (Array.isArray(v.werkstatt)) return v.werkstatt.map(Number).includes(nr);
    return (PL().wegeLehrkraft || PL().wegeFrei)().includes(S.weg);
  }
  /* Rechenweg im Spiel erst, wenn die Station in der Werkstatt geschafft ist (Dreisatz immer). Streifen: Station 4 „Wichtige Anteile“. */
  const WEG_STATION = { k: 7, f: 8, s: 4 };
  const wegErarbeitet = w => w === 'd' || !!(PR && PR.st && PR.st[WEG_STATION[w]]);
  function grundpaket() {
    const t = vg().grundpaket; if (!t || PR.gp === t) return;
    PR.gp = t; const v = vornBereit();
    if (v) ['regal', 'angebot', 'pflanze'].forEach(id => { v.besitz[id] = (v.besitz[id] || 0) + 1; }); else window.PLLaden.GRUNDPAKET.forEach(id => { PR.own[id] = (PR.own[id] || 0) + 1; });
    speichern();
    toast('Deine Lehrkraft schenkt dir ein Grundpaket für den Laden: Regal, Angebotstisch und Pflanze. Du findest sie beim Einrichten unter „Meine Sachen“.');
  }

  /* ---------- Auftrag der Lehrkraft (Spiele und Auftrag auf der Plattform) ----------
     {spiel, text, at, teil?, anzahl?}. Mit Teil zählt das Spiel ab dem Auftrag mit (PR.af = {at, n}). */
  const TEILE = { 'abt-W': ['Runde', 'Runden', ' in Abteilung W'], 'abt-G': ['Runde', 'Runden', ' in Abteilung G'], 'abt-p': ['Runde', 'Runden', ' in Abteilung p'], laden: ['Schicht', 'Schichten', ' im Laden'], werkstatt: ['Station', 'Stationen', ' in der Werkstatt'] };
  const teilN = (art, n) => { const t = TEILE[art] || ['Runde', 'Runden', '']; return (n === 1 ? t[0] : t[1]) + t[2]; };
  function auftrag() {
    const af = PL().auftragJetzt && PL().auftragJetzt(); if (!af) return null;
    if (!PR.af || PR.af.at !== af.at) PR.af = { at: af.at || 0, n: 0 };
    const soll = af.teil ? Math.max(1, +af.anzahl || 1) : 0;
    return Object.assign({}, af, { soll, n: PR.af.n, fertig: !!soll && PR.af.n >= soll });
  }
  /* art: 'abt-W' … 'laden', 'werkstatt'. Gibt eine Zeile für die Endseite zurück. */
  function auftragZaehlen(art) {
    const a = auftrag(); if (!a || !a.soll || a.fertig || a.teil !== art) return '';
    PR.af.n++; speichern();
    if (PR.af.n >= a.soll) { setTimeout(() => toast('Auftrag geschafft! ' + esc(a.text)), 300); return '<p class="pw-ok">Auftrag geschafft! ' + a.soll + ' von ' + a.soll + ' ' + teilN(art, a.soll) + '.</p>'; }
    return '<p class="pw-ok">Auftrag: ' + PR.af.n + ' von ' + a.soll + ' ' + teilN(art, a.soll) + '.</p>';
  }
  function auftragTipp() {
    const a = auftrag(); if (!a || !a.soll || a.fertig) return null;
    const rest = a.soll - a.n, t = 'Auftrag von deiner Lehrkraft: ' + a.text + ' Noch ' + rest + ' ' + teilN(a.teil, rest) + '.';
    if (a.teil === 'laden') return ladenOffen() ? { text: t, ziel: { art: 'laden' }, knopf: 'Zum Laden' } : { text: t + ' Dein Laden ist noch zu. Schaffe zuerst Stufe 2.', ziel: { art: 'abteilung', b: freieAbt()[0], stufe: aktuelleStufe(freieAbt()[0]) }, knopf: 'Ins Kaufhaus' };
    if (a.teil === 'werkstatt') { const nr = window.PLWerkstatt.STATIONEN.map(x => x.nr).find(n => stationFrei(n) && !PR.st[n]) || 1; return { text: t, ziel: { art: 'station', nr }, knopf: 'Zu Station ' + nr }; }
    const b = a.teil.slice(4); return { text: t, ziel: { art: 'abteilung', b, stufe: aktuelleStufe(b), start: true }, knopf: 'Los geht’s' };
  }

  /* ---------- Monster ---------- */
  function monsterHTML(cls) {
    try { if (typeof monsterSVG !== 'function') return ''; return monsterSVG(mpAn ? MP().zeichenDaten({ cls }) : { cls, level: 1 }); } catch (e) { return ''; }
  }

  /* ---------- Rahmen: Kopfleiste, Ansichten ---------- */
  let ansicht = 'strasse', arg = null, raum = null, ladenEdit = false, ladenTab = 'kaufen', stationZ = null, introLaeuft = false, fokus = null;
  const ICON = {
    zur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 3v18M12 8h4M12 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1L11 21h4l.4-2.9a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z"/></svg>',
    schloss: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
    haken: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const TITEL = { strasse: 'Prozent-Welt', kaufhaus: 'Kaufhaus', werkstatt: 'Werkstatt', station: 'Werkstatt', laden: 'Mein Laden' };
  function kopf() {
    const k = $('pwKopf'); if (!k) return;
    const zur = ansicht === 'station' ? 'werkstatt' : 'strasse';
    const mon = window.ZUmkleiden && code() ? ZUmkleiden.monsterHTML() : '';   // Monster links oben (kern/umkleiden-knopf.js)
    // Gemeinsame Kopfleiste (plattform/kopfleiste.js, 23.12.2026)
    k.innerHTML = ZKopf.html({ monster: mon || '<span class="zr-mon pw-mon-k">' + monsterHTML('pw-mini') + '</span>',
      zurueck: ansicht !== 'strasse' ? 'data-pw="geh" data-v="' + zur + '"' : null, titel: TITEL[ansicht],
      knoepfe: [{ icon: 'heft', text: 'Werkstattheft', attrs: 'data-pw="heft"' }],
      coins: { k: 'prozent', wert: coins() }, zahnrad: window.PlattformEinstellungen ? 'data-pw="gear"' : null });
    const cb = k.querySelector('.zk-coins-wert'); if (cb) cb.id = 'pwCoins';
  }
  function zeige(v, a) {
    ansicht = v; arg = a == null ? null : a; document.body.classList.add('in-welt'); $('welt').hidden = false;
    if (window.PLWerkstatt.monsterWeg) window.PLWerkstatt.monsterWeg();
    $('welt').classList.toggle('ist-strasse', v === 'strasse');   // Straße füllt den ganzen Bildschirm
    $('welt').classList.toggle('ist-laden', v === 'laden');   // Laden füllt den ganzen Bildschirm, Knöpfe als Bläschen (wie die eigene Pizzeria)
    if (v !== 'laden') { ladenEdit = false; raum = null; if (window.PLVorn) window.PLVorn.zu(); }
    kopf(); neuZeichnen(); $('welt').scrollTop = 0;
  }
  function neuZeichnen() {
    if (!$('welt') || $('welt').hidden) return;
    kopf();
    const el = $('pwInhalt');
    el.className = 'pw-inhalt v-' + ansicht;
    if (ansicht === 'strasse') el.innerHTML = strasseHTML();
    else if (ansicht === 'kaufhaus') el.innerHTML = kaufhausHTML();
    else if (ansicht === 'werkstatt') el.innerHTML = werkstattHTML();
    else if (ansicht === 'station') stationZeigen(el);
    else if (ansicht === 'laden') ladenZeigen(el);
  }
  function zeigeSpiel() { document.body.classList.remove('in-welt'); $('welt').hidden = true; }
  let toastT = null;
  function toast(t) { const e = $('pwToast'); e.innerHTML = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 4200); }

  /* ---------- Straße ---------- */
  function abtStand(b) {
    const s = aktuelleStufe(b), g = [1, 2, 3, 4].filter(x => ZS() ? ZS().zustand(b, x) === 'sicher' : geschafft(b, x)).length;
    return { s, g };
  }
  function strasseHTML() {
    const lo = ladenOffen(), lm = ladenModus(), t = window.PLBerater.tipp(bctx());
    const etage = (b, top) => { const A = ABT[b], st = abtStand(b), frei = abtFrei(b);
      return '<button class="pw-etage' + (frei ? '' : ' zu') + '" data-pw="abt" data-v="' + b + '" style="top:' + top + '%;--f:' + A.farbe + '">'
        + '<span class="pw-bu" style="background:' + A.farbe + '">' + b + '</span><span><b>' + A.n + '</b><small>' + (frei ? 'Stufe ' + st.s + ' · ' + st.g + ' von 4 sicher' : 'noch gesperrt') + '</small></span></button>'; };
    const stFrei = window.PLWerkstatt.STATIONEN.filter(x => stationFrei(x.nr)), stDone = stFrei.filter(x => PR.st[x.nr]).length, stN = stFrei.length;
    const ladenTxt = 'Mein Laden';
    const ladenUnter = lo ? (PR.sch ? PR.sch + (PR.sch === 1 ? ' Schicht' : ' Schichten') : 'Kunden warten') : lm === 'aus' ? 'Deine Lehrkraft öffnet ihn' : 'Öffnet ab Stufe 2';
    const bild = '<div class="pw-bild"><img src="bilder/strasse.webp" alt="" draggable="false">'
      + '<button class="pw-hot" data-pw="geh" data-v="kaufhaus" style="left:35%;top:21%;width:33%;height:57%" aria-label="Kaufhaus"></button>'
      + '<div class="pw-schild" style="left:41.1%;top:25.4%;width:20.6%;height:4.4%">Kaufhaus</div>'
      + etage('W', 35.5) + etage('G', 49.5) + etage('p', 64)
      + '<button class="pw-hot" data-pw="geh" data-v="werkstatt" style="left:1%;top:46%;width:29%;height:33%" aria-label="Werkstatt"></button>'
      + '<div class="pw-schild hell" style="left:1.6%;top:51.2%;width:28%;height:6.2%">Werkstatt</div>'
      + '<div class="pw-pill" style="left:6%;top:75%">' + stDone + ' von ' + stN + ' Stationen</div>'
      + '<button class="pw-hot' + (lo ? '' : ' zu') + '" data-pw="geh" data-v="laden" style="left:75.8%;top:46.5%;width:23.2%;height:32%" aria-label="Mein Laden"></button>'
      + '<div class="pw-schild dunkel" style="left:79.6%;top:55.5%;width:14.8%;height:4.2%">' + ladenTxt + '</div>'
      + (lo ? '' : '<div class="pw-zu-laden" style="left:77.5%;top:61%;width:13%">' + ICON.schloss + '<span>' + ladenUnter + '</span></div>')
      + (lo ? '<div class="pw-pill" style="left:80%;top:75%">' + ladenUnter + '</div>' : '') + '</div>';
    const karten = '<div class="pw-karten"><button class="pw-karte" data-pw="geh" data-v="kaufhaus"><span class="pw-k-t">Kaufhaus</span>'
      + BS.map(b => { const A = ABT[b], st = abtStand(b); return '<span class="pw-k-z"><span class="pw-bu" style="background:' + A.farbe + '">' + b + '</span>' + A.n + '<small>' + (abtFrei(b) ? 'Stufe ' + st.s : 'gesperrt') + '</small></span>'; }).join('')
      + '</button><button class="pw-karte" data-pw="geh" data-v="werkstatt"><span class="pw-k-t">Werkstatt</span><span class="pw-k-u">' + stDone + ' von ' + stN + ' Stationen im Heft</span></button>'
      + '<button class="pw-karte' + (lo ? '' : ' zu') + '" data-pw="geh" data-v="laden"><span class="pw-k-t">' + ladenTxt + '</span><span class="pw-k-u">' + ladenUnter + '</span></button></div>';
    const af = auftrag(), frei = af && !af.soll ? '<div class="pw-auftrag"><b>Auftrag:</b> ' + esc(af.text) + '</div>' : af && af.fertig ? '<div class="pw-auftrag ok"><b>Auftrag geschafft:</b> ' + esc(af.text) + '</div>' : '';
    return '<div class="pw-strasse">' + bild + karten + frei + '<div class="pw-berater"><div class="pw-b-mon">' + monsterHTML('pw-bm') + '</div><p>' + esc(t.text) + '</p>' + lautKnopf('berater')
      + (t.ziel ? '<button class="pw-pri" data-pw="tipp">' + esc(t.knopf) + '</button>' : '') + '</div></div>';
  }
  function bctx() { return { PR, auftrag: auftragTipp(), stationFrei, stufeOffen, abteilungFrei: abtFrei, aktuelleStufe, ladenOffen: ladenOffen(), name: PL().kindJetzt().name }; }

  const lautKnopf = w => PL().TTS && PL().TTS() ? '<button class="pw-laut" data-pw="laut" data-v="' + w + '" aria-label="Vorlesen" title="Vorlesen">'+(window.ZVorlesen?ZVorlesen.icon():'🔊')+'</button>' : '';

  /* ---------- Kaufhaus ---------- */
  function kaufhausHTML() {
    const fr = stufenFrei();
    return '<div class="pw-kh"><div class="pw-kh-bg"></div><p class="pw-intro">Wähle eine Abteilung. Die nächste Stufe öffnet, wenn du eine Stufe sicher kannst: 2 Runden mit mindestens 9 Punkten.</p><div class="pw-abts">'
      + BS.map(b => {
        const A = ABT[b], frei = abtFrei(b);
        const leiste = [1, 2, 3, 4].map(s => {
          const best = PR.ab[b][s], offen = frei && stufeOffen(b, s), lehr = !fr.includes(s), z = ZS() ? ZS().zustand(b, s) : (geschafft(b, s) ? 'sicher' : offen ? 'offen' : 'zu'), inf = ZS() ? ZS().info(b, s) : { nochSehrGut: 0 };
          const vor = fr.filter(x => x < s).pop();
          return '<button class="pw-stufe' + (z === 'sicher' ? ' ok' : '') + (offen ? '' : ' zu') + ' zs-' + (offen ? z : 'zu') + '" data-pw="stufe" data-b="' + b + '" data-v="' + s + '"' + (offen ? '' : ' aria-disabled="true"') + '>'
            + '<span class="pw-s-n">' + (z === 'sicher' ? ICON.haken : offen ? s : ICON.schloss) + '</span><span class="pw-s-t"><b>Stufe ' + s + '</b><small>' + STUFEN[s] + '</small>'
            + '<small class="pw-s-b">' + (lehr ? 'Lehrkraft gibt frei' : !offen ? 'Erst Stufe ' + (vor || s - 1) + ' sicher können' : z === 'sicher' ? 'Sicher' + (best ? ' · Bestwert ' + best.s : '')
              : z === 'geschafft' ? 'Geschafft · noch ' + inf.nochSehrGut + '× fast ohne Fehler' : best ? 'Bestwert ' + best.s + ' von 10' : 'Noch nicht gespielt') + '</small></span></button>';
        }).join('');
        return '<section class="pw-abt' + (frei ? '' : ' zu') + (fokus === b ? ' fokus' : '') + '" style="--f:' + A.farbe + ';--fd:' + A.dunkel + ';--fh:' + A.hell + '"><div class="pw-abt-k"><span class="pw-bu gross">' + b + '</span><div><small>' + A.etage + ' · ' + A.thema + '</small><h2>' + A.n + '</h2></div></div>'
          + '<p class="pw-abt-w">' + A.was + '</p>' + (frei ? '<div class="pw-leiste">' + leiste + '</div>' : '<p class="pw-gesperrt">' + ICON.schloss + ' Deine Lehrkraft schaltet diese Abteilung frei.</p>') + '</section>';
      }).join('') + '</div></div>';
  }
  function startAbteilung(b, s) {
    if (!abtFrei(b) || !stufeOffen(b, s)) return;
    setModus({ ort: 'abteilung', bereich: b, typen: [b], zurueck: 'kaufhaus', stufe: s });
    zeigeSpiel(); PL().startLevel(s);
  }
  function setModus(m) { window.PLW.modus = m; }

  /* ---------- Werkstatt ---------- */
  function werkstattHTML() {
    const L = window.PLWerkstatt.STATIONEN;
    return '<div class="pw-ws"><div class="pw-ws-bild"><img src="bilder/werkstatt.webp" alt="" draggable="false"></div><div class="pw-ws-kopf"><p>Hier probierst du aus, wie Prozent funktioniert. Jede Station endet mit einem Merksatz für dein Werkstattheft. In der Werkstatt gibt es keine Prozent-Coins, nur Wissen.</p>'
      + '<button class="pw-sek" data-pw="heft">' + ICON.heft + ' Werkstattheft</button></div><div class="pw-stationen">'
      + L.filter(s => stationFrei(s.nr)).map(s => { const frei = true, da = !!PR.st[s.nr];
        return '<button class="pw-station' + (da ? ' da' : '') + (frei ? '' : ' zu') + '" data-pw="station" data-v="' + s.nr + '"' + (frei ? '' : ' aria-disabled="true"') + '><span class="pw-st-n">' + (da ? ICON.haken : frei ? s.nr : ICON.schloss) + '</span>'
          + '<span><b>' + s.titel + '</b><small>' + (frei ? s.kurz : 'Deine Lehrkraft gibt diese Station frei.') + '</small>' + (da ? '<small class="pw-st-da">im Heft</small>' : '') + '</span></button>'; }).join('')
      + '</div></div>';
  }
  function stationZeigen(el) {
    const nr = +arg;
    if (!stationZ || stationZ.nr !== nr) stationZ = { nr, Z: null, introFertig: false };
    el.innerHTML = '<div id="pwStation"></div>';
    stationZ.Z = window.PLWerkstatt.oeffnen($('pwStation'), nr, {
      bz: PL().bz, zustand: stationZ.Z, introFertig: stationZ.introFertig,
      zurueck: () => { stationZ = null; zeige('werkstatt'); },
      monster: () => monsterHTML('ws-mon-m'),
      vorlesen: PL().TTS && PL().TTS() ? html => PL().vorlesen(html) : null,
      fertig: (n, Z) => { const neu = !PR.st[n]; PR.st[n] = Date.now(); const af = auftragZaehlen('werkstatt'); speichern();
        PL().werkstattMelden({ station: n, neu, fehler: (Z && Z.fehler) || 0, werkstatt: Object.keys(PR.st).map(Number).sort((x, y) => x - y) });
        stationZ = null; zeige('werkstatt'); toast((neu ? 'Der Merksatz von Station ' + n + ' steht jetzt in deinem Werkstattheft.' : 'Station ' + n + ' wiederholt. Gut gemacht!') + (af ? ' ' + af.replace(/<[^>]+>/g, '') : '')); }
    });
  }
  function heftZeigen() {
    $('pwHeftListe').innerHTML = window.PLWerkstatt.heftHTML(PR.st, PL().bz, stationFrei);
    $('pwHeft').hidden = false; $('pwHeftZu').focus();
  }

  /* ---------- Mein Laden ---------- */
  function katalog() {
    const K = window.PLLaden.KATALOG, o = {};
    Object.keys(K).forEach(k => { o[k] = K[k]; });
    return o;
  }
  const rset = () => PR.raum;
  const platziert = id => (PR.ei || window.PLLaden.START).filter(x => x.id === id).length;
  const besitz = id => id === 'kasse' ? 1 : (PR.own[id] || 0);
  const imLager = id => Math.max(0, besitz(id) - platziert(id));
  /* „Mein Laden“ von vorn (28.12.2026, wie die eigene Pizzeria): laden-vorn.js. Stand in PR.vorn.
     Übernahme alter Stände: Gekauftes liegt einmal bei „Meine Sachen“ (Entscheidung Tobias), Farben und Vergrößerung bleiben. */
  const ALT_ID = { kartons: 'kartons', eimer: 'eimer', pflanze: 'pflanze', hocker: 'hocker', lampe: 'lampe', wagen: 'wagen', aufsteller: 'aufsteller', spiegel: 'standspiegel', tisch: 'angebot', korb: 'korb', bank: 'bank', teppich: 'teppich', regal: 'regal', sofa: 'sofa', theke: 'vitrine', info: 'bildschirm', baum: 'baum', obst: 'obst', kuehl: 'truhe', kleider: 'kleider', getraenke: 'getraenke', tech: 'tech' };
  const ALT_WAND = { mint: 'mint', sand: 'sand', blau: 'hellblau' }, ALT_BODEN = { fliesen: 'hell', holz: 'holz' };
  function vornBereit() {
    const V = window.PLVorn; if (!V) return null;
    if (PR.vorn && PR.vorn.mig) { const off = PR.vorn.offen || {}; PR.vorn = Object.assign(V.ausfuellen(PR.vorn), { mig: 1, offen: off }); return PR.vorn; }
    const v = V.leer(), o = PR.own || {}; v.offen = {};
    Object.keys(ALT_ID).forEach(a => { if (o[a]) v.besitz[ALT_ID[a]] = (v.besitz[ALT_ID[a]] || 0) + o[a]; });
    if (o.licht) v.besitz.licht = (v.besitz.licht || 0) + 1;
    if (o.deko || (PR.raum && PR.raum.deko)) v.stufe.schild = 2;   // Schaufenster-Leuchtschild → schöneres Schild
    Object.keys(o).forEach(id => { const m = /^(wand|boden):(.+)$/.exec(id); if (!m) return; const x = (m[1] === 'wand' ? ALT_WAND : ALT_BODEN)[m[2]]; if (x) v.farben[x] = 1; });
    v.wand = ALT_WAND[PR.raum && PR.raum.wand] || 'creme'; v.boden = ALT_BODEN[PR.raum && PR.raum.boden] || 'grau'; v.farben[v.wand] = v.farben[v.boden] = 1;
    if (PR.raum && PR.raum.r2) v.offen.raum2 = Date.now();
    v.mig = 1; PR.vorn = v; speichern(); return v;
  }
  const HOST_L = {
    stand: () => PR.vorn, speichern: () => speichern(), coins: () => coins(), fmt: n => fmt(n), coinIcon: () => muenze(16),
    zahle: (n, grund) => !n || zahle(n, grund), offen: o => !!(PR.vorn && PR.vorn.offen && PR.vorn.offen[o]),
    name: () => { const n = (PL().kindJetzt() || {}).name; return n ? (/[sxzß]$/i.test(n) ? n + '’ Laden' : n + 's Laden') : 'Mein Laden'; },
    monster: () => monsterHTML('pw-raum-mon'),
    wackel: () => { const c = document.querySelector('#pwKopf .zr-coins, #pwKopf [class*="coin"]'); if (c && c.animate) c.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300); },
    ausbauen: (id, preis, n) => { const v = PR.vorn; if (v.offen[id]) return true; if (!zahle(preis, 'Laden-Ausbau: ' + n)) return false; v.offen[id] = Date.now(); speichern(); return true; },
    schicht: () => {
      if (!ladenOffen()) return { kann: false, unter: 'noch zu', text: ladenModus() === 'aus' ? 'Deine Lehrkraft hat den Laden noch nicht geöffnet.' : 'Dein Laden öffnet, sobald du in einer Abteilung Stufe 2 geschafft hast.' };
      return { kann: true, unter: '10 Kunden' };
    },
    schichtStart: () => startSchicht(), fertig: () => { ladenEdit = false; }
  };
  function ladenZeigen(el) {
    raum = null;
    if (!vornBereit()) { el.innerHTML = '<p class="pw-klein">Der Laden lädt nicht. Bitte lade die Seite neu.</p>'; return; }
    const lo = ladenOffen();
    window.PLVorn.zeige(el, HOST_L, { edit: ladenEdit, sag: lo ? (ladenEdit ? '' : 'Willkommen in deinem Laden!') : 'Noch ist der Laden zu.' });
  }
  /* Monster hinter der Kasse, ein Kunde davor und einer an der Tür (nur zum Ansehen, nicht beim Einrichten) */
  function figuren(st) {
    const k = st.find(x => x.id === 'kasse'), L = window.PLLaden, f = [];
    if (!k) return f;
    const lang = !k.r;   // r = 0: Kasse liegt entlang v (2 Fliesen), Kundenseite ist u + 1
    const mon = monsterHTML('pw-raum-mon');
    if (mon) f.push(lang ? { u: k.u - 0.25, v: k.v + 0.6, h: 250, svg: mon } : { u: k.u + 0.6, v: k.v - 0.25, h: 250, svg: mon });
    const n = (PR.sch || 0) * 3;
    f.push(lang ? { u: k.u + 1.75, v: k.v + 2, h: 250, svg: L.kundeGanz(n) } : { u: k.u + 2, v: k.v + 1.75, h: 250, svg: L.kundeGanz(n) });
    f.push({ u: 1.1, v: 6.6, h: 250, svg: L.kundeGanz(n + 5) });
    return f;
  }
  const VORSCHAU = {};
  function vorschau(id) {
    if (VORSCHAU[id]) return VORSCHAU[id];
    const L = window.PLLaden, K = L.KATALOG[id];
    if (!K) { const E = L.EXTRA[id] || {}, f = id.startsWith('wand:') ? ({ 'wand:mint': '#A7E3CF', 'wand:sand': '#E6CFA3', 'wand:blau': '#A9C8EE' })[id] : id === 'boden:holz' ? '#C9A26E' : id === 'boden:fliesen' ? '#E2E8F0' : id === 'licht' ? '#FDE68A' : id === 'deko' ? '#F97316' : '#94A3B8';
      return (VORSCHAU[id] = '<svg viewBox="0 0 60 44" class="pw-vs" aria-hidden="true"><polygon points="30,4 58,18 30,32 2,18" fill="' + f + '" stroke="#475569" stroke-width="1.5"/>' + (id === 'deko' ? '<text x="30" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">%</text>' : id === 'raum2' ? '<text x="30" y="24" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">+</text>' : '') + '</svg>'); }
    if (K.bild) return (VORSCHAU[id] = '<img class="pw-vs" src="' + K.bild.src + '" alt="">');
    const tmp = document.createElement('div'); tmp.style.cssText = 'position:absolute;left:-9999px;top:0;width:600px'; document.body.appendChild(tmp);
    const r = window.ZEinrichten.neu(tmp, Object.assign({}, L.RAUM, { bild: '', katalog: L.KATALOG, stand: [{ k: 'v', id, u: 3, v: 3, r: 0 }] }));
    const g = tmp.querySelector('.ze-it'); let bb = null; try { bb = g.getBBox(); } catch (e) { /* ohne Maße */ }
    const inner = g ? g.innerHTML : ''; tmp.remove(); void r;
    const vb = bb && bb.width ? [bb.x - 6, bb.y - 6, bb.width + 12, bb.height + 12].map(x => x.toFixed(0)).join(' ') : '400 300 600 500';
    return (VORSCHAU[id] = '<svg class="pw-vs" viewBox="' + vb + '" aria-hidden="true">' + inner + '</svg>');
  }
  function seite() {
    const el = $('pwSeite'); if (!el) return;
    const L = window.PLLaden, lo = ladenOffen();
    if (!lo) { el.innerHTML = '<h2>Dein Laden</h2><p>Noch ist der Laden zu. Du kannst ihn schon ansehen.</p>'; return; }
    if (!ladenEdit) {
      const typen = ladenTypen();
      el.innerHTML = '<h2>Schicht im Laden</h2><p>10 Kunden kommen an die Kasse. Du weißt vorher nicht, was sie fragen.</p>'
        + '<ul class="pw-grade">' + typen.map(b => '<li><span class="pw-bu" style="background:' + ABT[b].farbe + '">' + b + '</span>' + ('Kunden fragen nach ' + ABT[b].n).replace('Preistafel', 'Kunden fragen nach p')
          + '<span class="pw-sterne" aria-label="Kunden-Stufe ' + PR.gr[b] + ' von 3">' + [1, 2, 3].map(i => '<i class="' + (i <= PR.gr[b] ? 'an' : '') + '"></i>').join('') + '</span></li>').join('') + '</ul>'
        + '<p class="pw-klein">Sofort richtig: ' + COIN.KUNDE_SOFORT + ' Prozent-Coins. Nach einem Fehler: ' + COIN.KUNDE_FEHLER + ' Prozent-Coins. Dazu ein Bonus für die ganze Schicht.</p>'
        + '<button class="pw-pri gross" data-pw="schicht">Schicht starten</button><button class="pw-sek" data-pw="einrichten">Laden einrichten</button>';
      return;
    }
    const inf = raum ? raum.info() : { modus: 'nichts' };
    let leiste = '';
    if (inf.modus === 'neu' || inf.modus === 'verschieben') leiste = '<div class="pw-wz"><p><b>' + esc(L.name(inf.id)) + '</b>: Schieb es mit dem Finger auf einen grünen Platz.</p><div class="pw-wz-k"><button data-pw="drehen">Drehen</button><button class="pw-pri" data-pw="abstellen"' + (inf.passt ? '' : ' disabled') + '>Hier abstellen</button><button data-pw="abbr">Abbrechen</button></div></div>';
    else if (inf.modus === 'gewaehlt') leiste = '<div class="pw-wz"><p><b>' + esc(L.name(inf.id)) + '</b></p><div class="pw-wz-k"><button data-pw="verschieben">Verschieben</button><button data-pw="drehen">Drehen</button>' + (inf.id === 'kasse' ? '' : '<button data-pw="weg">Ins Lager</button>') + '</div></div>';
    else leiste = '<p class="pw-klein">Tippe im Laden auf ein Möbelstück, um es zu verschieben, zu drehen oder ins Lager zu räumen.</p>';
    const lager = Object.keys(L.KATALOG).filter(id => imLager(id) > 0);
    const shop = L.SHOP.map(g => '<h3>' + g.gruppe + '</h3><div class="pw-shop">' + g.teile.map(([id, preis]) => {
      const E = L.EXTRA[id] || {}, extra = !L.KATALOG[id], wahl = /^(boden|wand):/.test(id), hat = extra && (wahl ? PR.own[id] : id === 'raum2' ? PR.raum.r2 : PR.raum[id]), aktiv = wahl && rset()[id.split(':')[0]] === id.split(':')[1];
      const kann = coins() >= preis && !E.bald;
      return '<div class="pw-ware' + (!E.bald && !hat && kann ? ' kaufbar' : '') + '"' + (!E.bald && !hat ? ' data-pw="kauf" data-v="' + id + '" data-p="' + preis + '"' : '') + '><div class="pw-ware-b">' + vorschau(id) + '</div><div class="pw-ware-t"><b>' + esc(L.name(id)) + '</b>' + (E.text ? '<small>' + esc(E.text) + '</small>' : imLager(id) ? '<small>' + imLager(id) + ' im Lager</small>' : '') + '</div>'
        + (E.bald ? '<span class="pw-bald">bald</span>' : hat ? (wahl ? '<button data-pw="boden" data-v="' + id + '"' + (aktiv ? ' disabled' : '') + '>' + (aktiv ? 'Ist drin' : 'Nehmen') + '</button>' : '<span class="pw-bald">gekauft</span>')
          : (kann ? '<button class="pw-kauf" data-pw="kauf" data-v="' + id + '" data-p="' + preis + '">' : '<button class="pw-kauf zu" tabindex="-1">') + muenze(18) + fmt(preis) + '</button>') + '</div>';
    }).join('') + '</div>').join('');
    const pos = el.scrollTop;
    el.innerHTML = '<div class="pw-ed-oben"><div class="pw-ed-kopf"><h2>Einrichten</h2><button class="pw-pri" data-pw="fertig">Fertig</button></div>' + leiste + '</div>'
      + '<div class="pw-tabs" role="tablist"><button role="tab" data-pw="tab" data-v="kaufen" aria-selected="' + (ladenTab === 'kaufen') + '">Kaufen</button><button role="tab" data-pw="tab" data-v="lager" aria-selected="' + (ladenTab === 'lager') + '">Lager (' + lager.reduce((s, id) => s + imLager(id), 0) + ')</button></div>'
      + (ladenTab === 'kaufen' ? shop : lager.length ? '<div class="pw-shop">' + lager.map(id => '<div class="pw-ware"><div class="pw-ware-b">' + vorschau(id) + '</div><div class="pw-ware-t"><b>' + esc(L.name(id)) + '</b><small>' + imLager(id) + ' im Lager</small></div><button data-pw="aufstellen" data-v="' + id + '">Aufstellen</button></div>').join('') + '</div>' : '<p class="pw-klein">Dein Lager ist leer.</p>');
    el.scrollTop = pos;
  }
  function kaufen(id, preis) {
    const L = window.PLLaden; if (L.EXTRA[id] && L.EXTRA[id].bald) return;
    if (!zahle(preis, 'Laden: ' + L.name(id))) { toast('Dafür fehlen dir noch Prozent-Coins.'); return; }
    if (/^(boden|wand):/.test(id)) { const [art, wert] = id.split(':'); PR.own[id] = 1; rset()[art] = wert; speichern(); raum.render(); seite(); return; }
    if (id === 'raum2') { PR.raum.r2 = true; PR.own.raum2 = 1; speichern(); toast('Dein Laden ist jetzt doppelt so groß. Rechts ist viel neuer Platz.'); return ladenZeigen($('pwInhalt')); }
    if (!L.KATALOG[id]) { PR.raum[id] = true; PR.own[id] = 1; speichern(); raum.render(); seite(); return; }
    PR.own[id] = (PR.own[id] || 0) + 1; speichern();
    if (!raum.neu(id)) toast('Im Laden ist gerade kein Platz frei. Es liegt im Lager, bis du Platz schaffst.');
    else toast('Gekauft! ' + L.name(id) + ' steht jetzt im Laden. Schieb es mit dem Finger an seinen Platz und tippe auf „Hier abstellen“.');
    seite(); const sei = $('pwSeite'); if (sei) sei.scrollTop = 0;
  }
  function startSchicht() {
    const typen = ladenTypen(); if (!typen.length) return;
    const fr = stufenFrei(), max = fr[fr.length - 1];
    setModus({ ort: 'laden', typen, laden: true, kontext: 'laden', zurueck: 'laden', coins: 0, sofort: 0, seed: Math.floor(Math.random() * 50),
      levelFuer: b => { const l = Math.min(1 + (PR.gr[b] || 1), max); return fr.includes(l) ? l : fr.filter(x => x <= l).pop() || fr[0]; } });
    zeigeSpiel(); PL().startLevel(Math.min(2, max));
  }

  /* ---------- Szene über der Spielfläche: Fortschritt als Schilder, Fächer, Zeilen oder Kunden ---------- */
  function szene(S) {
    const el = $('pwSzene'), m = window.PLW.modus; if (!el) return;
    if (!m || !S || S.intro) { el.hidden = true; return; }
    el.hidden = false;
    const fertig = S.liste.length, akt = S.i;
    if (m.ort === 'laden') {
      el.style.setProperty('--f', '#3D5AFE');
      el.innerHTML = '<span class="pw-sz-t">Kunden</span><span class="pw-sz-l">' + Array.from({ length: 10 }, (_, i) => '<i class="kd' + (i < fertig ? ' ok' : i === akt ? ' jetzt' : '') + '"></i>').join('') + '</span><span class="pw-sz-c">' + muenze(20) + '+' + m.coins + '</span>';
      return;
    }
    const A = ABT[m.bereich]; el.style.setProperty('--f', A.farbe);
    el.innerHTML = '<span class="pw-sz-t">' + A.n + ' (' + A.thema + ')</span><span class="pw-sz-l">' + Array.from({ length: 10 }, (_, i) => '<i class="' + m.bereich + (i < fertig ? ' ok' : i === akt ? ' jetzt' : '') + '"></i>').join('') + '</span><span class="pw-sz-c">' + fertig + ' von 10</span>';
  }

  /* ---------- Rundenende ---------- */
  function ende(o) {
    $('pwEndeT').textContent = o.titel;
    $('pwEndeI').innerHTML = o.html;
    const k = $('pwEndeK'); k.innerHTML = '';
    o.knoepfe.forEach((x, i) => { const b = document.createElement('button'); b.className = i ? 'pw-sek' : 'pw-pri gross'; b.textContent = x.text; b.onclick = () => { $('pwEnde').hidden = true; x.aktion(); }; k.append(b); });
    $('pwEnde').hidden = false; k.firstChild.focus();
  }
  const zeileC = (t, n) => '<div class="pw-ez"><span>' + t + '</span><b>' + (n > 0 ? '+' : '') + fmt(n) + ' ' + muenze(22) + '</b></div>';
  function xpZeile(x) { return x && x.xp ? '<div class="pw-ez"><span>Erfahrung für dein Monster</span><b>+' + x.xp + ' XP</b></div>' + (x.level > x.levelVorher ? '<p class="pw-ok">Dein Monster ist jetzt Level ' + x.level + '!</p>' : '') : ''; }
  function rundeEnde(info) {
    const m = window.PLW.modus; if (!m) return false;
    const sofort = info.liste.filter(x => x.ok && x.v == 1 && !x.h).length;
    if (m.ort === 'abteilung') {
      const b = m.bereich, s = info.level, best = PR.ab[b][s];
      const besser = !best || info.punkte > best.s || (info.punkte === best.s && info.hilfe < (best.h == null ? 99 : best.h));
      const neuGeschafft = info.bereit && !(best && best.r);
      if (besser) PR.ab[b][s] = { s: info.punkte, h: info.hilfe, r: info.bereit || !!(best && best.r) };
      else if (neuGeschafft) best.r = true;
      if (neuGeschafft) PR.neuGeschafft = { b, s };
      speichern();
      const zr = ZS() ? ZS().runde(b, s, { richtig: info.punkte, gesamt: 10, mitHilfe: info.hilfe }) : null;   // Stufe sicher? nächste öffnen
      const c1 = gib(Math.min(COIN.ABT_MAX, COIN.ABT_PUNKT * info.punkte), 'Abteilung ' + b + ', Stufe ' + s);
      const c2 = neuGeschafft ? gib(COIN.STUFE_NEU, 'Stufe ' + s + ' in Abteilung ' + b + ' geschafft', 'stufe-' + b + '-' + s) : 0;
      const x = xpGeben(sofort), fr = stufenFrei(), naechste = fr.find(l => l > s), afZ = auftragZaehlen('abt-' + b);
      const ladenNeu = neuGeschafft && s >= 2 && ladenModus() === 'an' && ladenTypen().length === 1 && ladenTypen()[0] === b && !PR.sch;
      const offenNeu = zr ? !!(zr.neuOffen && zr.neuOffen.bereich === b) : neuGeschafft && naechste && stufeOffen(b, naechste), weiterS = zr && zr.neuOffen ? zr.neuOffen.stufe : naechste;
      ende({ titel: zr && zr.nachher === 'sicher' && zr.vorher !== 'sicher' ? 'Stufe ' + s + ' sicher!' : neuGeschafft ? 'Stufe ' + s + ' geschafft!' : 'Runde fertig',
        html: '<div class="pw-epkt"><b>' + info.punkte + '</b> von 10 Punkten</div>'
          + zeileC('Punkte in der Abteilung', c1) + (c2 ? zeileC('Stufe zum ersten Mal geschafft', c2) : '') + xpZeile(x)
          + (zr && zr.text ? '<p class="' + (zr.neuOffen || zr.nachher === 'sicher' ? 'pw-ok' : 'pw-klein') + '">' + esc(zr.text) + '</p>' : offenNeu ? '<p class="pw-ok">Stufe ' + weiterS + ' ist jetzt offen.</p>' : '')
          + (ladenNeu ? '<p class="pw-ok">Dein eigener Laden hat jetzt geöffnet!</p>' : '') + afZ
          + (!info.bereit ? '<p class="pw-klein">Für „geschafft“ brauchst du mindestens 7 Punkte und höchstens 3 Aufgaben mit Hilfe.</p>' : ''),
        knoepfe: [].concat(offenNeu ? [{ text: 'Stufe ' + weiterS + ' spielen', aktion: () => startAbteilung(b, weiterS) }] : [])
          .concat([{ text: 'Nochmal üben', aktion: () => startAbteilung(b, s) }])
          .concat(ladenNeu ? [{ text: 'Zu meinem Laden', aktion: () => { setModus(null); zeige('laden'); } }] : [])
          .concat([{ text: 'Zurück ins Kaufhaus', aktion: () => { setModus(null); zeige('kaufhaus'); } }]) });
      return true;
    }
    if (m.ort === 'laden') {
      let bonus = 0; COIN.BONUS.some(([ab, c]) => { if (sofort >= ab) { bonus = c; return true; } return false; });
      let gekuerzt = false;
      /* Voller Bonus so oft am Tag, wie die Tür Stufen hat (Stufe 1: einmal); danach ein Fünftel */
      const volle = PR.vorn && window.PLVorn ? window.PLVorn.volleBoni(PR.vorn) : 1;
      if (PR.sbd !== heute()) { PR.sbn = PR.sb === heute() ? 1 : 0; PR.sbd = heute(); }
      if (bonus) { if (PR.sbn >= volle) { bonus = Math.round(bonus / 5); gekuerzt = true; } else { PR.sbn++; PR.sb = heute(); } }
      PR.sch = (PR.sch || 0) + 1; const afZ = auftragZaehlen('laden'); speichern();
      const cb = gib(bonus, 'Schicht-Bonus'), x = xpGeben(sofort);
      ende({ titel: 'Schicht vorbei!',
        html: '<div class="pw-epkt"><b>' + sofort + '</b> von 10 Kunden sofort richtig</div>' + zeileC('Kunden haben bezahlt', m.coins) + (cb || bonus ? zeileC('Schicht-Bonus' + (gekuerzt ? ' (heute schon bekommen)' : ''), cb) : '')
          + xpZeile(x) + afZ + (m.grad && m.grad.length ? '<p class="pw-ok">' + m.grad.join(' ') + '</p>' : '') + '<p class="pw-klein">Du hast jetzt ' + fmt(coins()) + ' Prozent-Coins.</p>',
        knoepfe: [{ text: 'Laden einrichten', aktion: () => { setModus(null); ladenEdit = true; ladenTab = 'kaufen'; zeige('laden'); } }, { text: 'Noch eine Schicht', aktion: startSchicht }, { text: 'Zur Straße', aktion: () => { setModus(null); zeige('strasse'); } }] });
      return true;
    }
    return false;
  }
  function aufgabeFertig(x, S) {
    const m = window.PLW.modus; if (!m) return;
    const sofort = x.ok && x.v == 1 && !x.h && !S.loesung;
    PR.vl.push({ b: x.b, d: x.d || undefined, ok: sofort, t: Date.now(), o: m.ort }); if (PR.vl.length > 30) PR.vl = PR.vl.slice(-30);
    if (m.ort === 'laden') {
      const f = PR.vorn && window.PLVorn ? window.PLVorn.faktor(PR.vorn) : 1;   // +5 % je Stufe von Kasse, Schild, Lieferwagen
      const n = S.loesung ? 0 : Math.round((sofort ? COIN.KUNDE_SOFORT : COIN.KUNDE_FEHLER) * f);
      S.pwCoins = n; m.coins += gib(n, 'Kunde im Laden');
      const ls = PR.ls[x.b] = PR.ls[x.b] || { n: 0, ok: 0 }; ls.n++; if (sofort) ls.ok++;
      const gl = PR.gl[x.b], alt = PR.gr[x.b]; m.grad = m.grad || [];
      if (sofort) { gl.a++; gl.f = 0; if (gl.a >= 3) { gl.a = 0; if (PR.gr[x.b] < 3) PR.gr[x.b]++; } }
      else { gl.a = 0; gl.f++; if (gl.f >= 2) { gl.f = 0; if (PR.gr[x.b] > 1) PR.gr[x.b]--; } }
      if (PR.gr[x.b] > alt) m.grad.push('Kunden mit ' + x.b + ' fragen jetzt schwieriger.');
    }
    speichern(); szene(S);
  }
  function feedbackExtra(S) {
    const m = window.PLW.modus; if (!m || S.intro) return '';
    if (m.ort === 'laden') return S.loesung ? '<p class="pw-fbx">Die Lösung steht jetzt da. Lies sie dir in Ruhe durch. Diesmal gibt es keine Prozent-Coins.</p>'
      : '<p class="pw-fbx">Der Kunde bezahlt. <b>+' + (S.pwCoins || 0) + '</b> ' + muenze(20) + '</p>';
    if (m.ort === 'abteilung') return '<p class="pw-fbx">' + ABT[m.bereich].ding + ' ' + S.liste.length + ' von 10 ist fertig.</p>';
    return '';
  }
  function aufgabeHtml(t, html) {
    const m = window.PLW.modus, S = PL().S; if (!m || m.ort !== 'laden' || !S || S.intro) return html;
    return '<div class="pw-kunde"><div class="pw-kfig">' + window.PLLaden.kundeSVG((m.seed || 0) + S.i * 7) + '</div><div class="pw-blase">' + html + '</div><div class="pw-theke"><div class="pw-mon">' + monsterHTML('pw-tm') + '</div></div></div>';
  }
  function hudText(level) { const m = window.PLW.modus; if (!m) return 'Stufe ' + level; return m.ort === 'laden' ? 'Laden' : m.bereich + ' · Stufe ' + level; }
  function reportZ() { const m = window.PLW.modus; if (!m) return {}; return { ort: m.ort, bereich: m.bereich || 'M', gr: m.ort === 'laden' ? Object.assign({}, PR.gr) : undefined, werkstatt: Object.keys(PR.st).map(Number).sort((a, b) => a - b) }; }
  /* Rückkehr aus einer Runde (Abbruch, Ende der Einführung, Einstellungen) */
  function home() {
    $('pwEnde').hidden = true;
    if (introLaeuft) {
      introLaeuft = false;
      if (stationZ && !PL().S) stationZ.introFertig = true;
      zeige('station', stationZ ? stationZ.nr : 5); return;
    }
    const m = window.PLW.modus, z = (m && m.zurueck) || ansicht || 'strasse'; setModus(null);
    zeige(z === 'station' ? 'werkstatt' : z);
  }
  function vorgabenNeu() { grundpaket(); zsVorgabe(); if (!$('welt').hidden) neuZeichnen(); }

  /* ---------- Ereignisse ---------- */
  function klick(e) {
    const b = e.target.closest('[data-pw]'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    const a = b.dataset.pw, v = b.dataset.v;
    if (a === 'geh') { fokus = null; if (v === 'laden') { ladenEdit = false; } return zeige(v); }
    if (a === 'abt') { fokus = v; return zeige('kaufhaus'); }
    if (a === 'stufe') return startAbteilung(b.dataset.b, +v);
    if (a === 'station') { stationZ = null; return zeige('station', +v); }
    if (a === 'heft') return heftZeigen();
    if (a === 'gear') { const PE = window.PlattformEinstellungen; if (PE) PE.oeffnen(); return; }
    if (a === 'laut') { const p = b.closest('.pw-berater, .pw-seite'); if (p) PL().vorlesen((p.querySelector('p') || p).innerHTML); return; }
    if (a === 'tipp') { const t = window.PLBerater.tipp(bctx()); if (!t.ziel) return; if (t.ziel.start && abtFrei(t.ziel.b) && stufeOffen(t.ziel.b, t.ziel.stufe)) return startAbteilung(t.ziel.b, t.ziel.stufe); if (t.ziel.art === 'station') { stationZ = null; return zeige('station', t.ziel.nr); } if (t.ziel.art === 'laden') return zeige('laden'); if (t.ziel.stufe && /^Stufe/.test(t.knopf) && stufeOffen(t.ziel.b, t.ziel.stufe)) return startAbteilung(t.ziel.b, t.ziel.stufe); fokus = t.ziel.b; return zeige('kaufhaus'); }
    if (a === 'schicht') return startSchicht();
    if (a === 'einrichten') { ladenEdit = true; ladenTab = 'kaufen'; raum.bearbeiten(true); return seite(); }
    if (a === 'fertig') { ladenEdit = false; raum.abbrechen(); raum.bearbeiten(false); return seite(); }
    if (a === 'tab') { ladenTab = v; return seite(); }
    if (a === 'kauf') return kaufen(v, +b.dataset.p);
    if (a === 'zuteuer') return toast('Dafür fehlen dir noch Prozent-Coins. Verdiene sie mit einer Schicht im Laden.');
    if (a === 'aufstellen') { if (!raum.neu(v)) toast('Im Laden ist gerade kein Platz frei.'); return seite(); }
    if (a === 'boden') { const [art, wert] = v.split(':'); rset()[art] = wert; speichern(); raum.render(); return seite(); }
    if (a === 'drehen') { if (!raum.drehen()) toast('Zum Drehen ist hier kein Platz.'); return; }
    if (a === 'abstellen') { raum.abstellen(); return; }
    if (a === 'abbr') { raum.abbrechen(); return; }
    if (a === 'verschieben') { raum.verschieben(); return; }
    if (a === 'weg') { raum.weg(); return; }
  }

  /* ---------- Start ---------- */
  function aufbauen() {
    const w = document.createElement('div'); w.id = 'welt'; w.className = 'pw'; w.hidden = true;
    w.innerHTML = '<div class="pw-kopfplatz" id="pwKopf"></div><div id="pwInhalt" class="pw-inhalt"></div>';
    document.body.appendChild(w);
    const sz = document.createElement('div'); sz.id = 'pwSzene'; sz.className = 'pw-szene'; sz.hidden = true;
    const balken = document.querySelector('.zr-balken'); if (balken) balken.after(sz);
    const ov = document.createElement('div');
    ov.innerHTML = '<div class="pw-ov" id="pwEnde" hidden><div class="pw-box" role="dialog" aria-labelledby="pwEndeT"><h2 id="pwEndeT"></h2><div id="pwEndeI"></div><div class="pw-ek" id="pwEndeK"></div></div></div>'
      + '<div class="pw-ov" id="pwHeft" hidden><div class="pw-box breit" role="dialog" aria-labelledby="pwHeftT"><h2 id="pwHeftT">Mein Werkstattheft</h2><ol class="pw-heft" id="pwHeftListe"></ol><button class="pw-pri gross" id="pwHeftZu">Schließen</button></div></div>'
      + '<div class="pw-toast" id="pwToast" role="status" hidden></div>';
    [...ov.children].forEach(x => document.body.appendChild(x));
    w.addEventListener('click', klick);
    $('pwHeftZu').onclick = () => { $('pwHeft').hidden = true; };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('pwHeft').hidden) $('pwHeft').hidden = true; } });
  }
  window.PLW = { modus: null, wegErarbeitet: w => wegErarbeitet(w), home, rundeEnde, aufgabeFertig, feedbackExtra, aufgabeHtml, hudText, hudExtra: szene, reportZ, vorgabenNeu,
    /* für Tests */ get PR() { return PR; }, zeige, startAbteilung, startSchicht, kaufen, get raum() { return raum; }, gib, coins, vornBereit };
  function start() {
    aufbauen(); lokal(); grundpaket();
    if (ZS()) { ZS().init({ spiel: 'prozent-laden', kind: () => PL().kindJetzt(), bereicheStandard: 'alle', stufeErlaubt: (b, s) => stufenFrei().includes(s),
      bereiche: BS.map(b => ({ id: b, name: ABT[b].n + ' ' + b + ' (' + ABT[b].thema + ')', stufen: STUFEN.slice(1) })), uebernahme: zsUebernahme, beiAenderung: () => { if (!$('welt').hidden) neuZeichnen(); } });
      zsVorgabe(); ZS().uebernehmen(); ZS().laden(); }
    cloudStart(); zeige('strasse');
  }
  window.PLW.start = start;
})();
