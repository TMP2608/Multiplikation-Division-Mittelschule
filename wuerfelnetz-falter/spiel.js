/* Würfelnetz-Falter – Rahmen: Startseite, Stufen, Runde, Hilfe, Album, Merkheft, Teile fürs Monster.
   3.0.0 (30.12.2026): ein Spielwürfel mit Augenzahlen, fünf Hallen und das Netz-Album, feste Sprechblase, ohne Quader.
   3.1.0 (30.12.2026): Halle „Falten“ entfällt (dafür kurze Einführung), vier Hallen, Pausenraum „Würfel rollen“ (rollen.js). */
'use strict';
const SPIEL_ID = 'wuerfelnetz', SPIEL_NAME = 'Würfelnetz-Falter', SPIEL_VERSION = '3.1.0';
const N = 10, UEBUNGEN = 1;
const st = (name, mk, merk, ueb) => ({ name, mk, merk, ueb });
/* Ein Bereich mit vier Stufen; jede Stufe ist auf der Startseite eine Halle.
   Kennung „h“ (vorher „w“ mit fünf Stufen): alte Stände würden sonst auf die falsche Stufe rutschen. */
const WELTEN = [
  { id: 'h', name: 'Würfelhallen', stufen: [
    st('Oben und unten', i => gegenStufe(i), 'Die Fläche gegenüber berührt die untere nie.', 'Oben und unten sind zusammen 7.'),
    st('Augen ergänzen', i => ergaenzen(i), 'Erst die Fläche gegenüber suchen, dann auf 7 ergänzen.', 'Gegenüber sind zusammen 7. Setz die fehlenden Zahlen ein.'),
    st('Netz oder nicht?', i => welches(i), 'Kein Netz: Zwei Flächen landen aufeinander und eine Seite bleibt offen.', 'Nur ein Netz wird ein Würfel. Welches?'),
    st('Fläche fehlt', i => fehlt(i), 'Oft passt die fehlende Fläche an mehreren Stellen.', 'Ein Würfel braucht 6 Flächen. Wo fehlt eine?')] }
];
/* Alte Bereiche (bis 1.9.0) in Vorgaben ignorieren, sonst wäre alles gesperrt */
function vgSauber(v) {
  if (!v || typeof v !== 'object' || !Array.isArray(v.bereiche)) return v;
  const l = v.bereiche.map(b => b === 'w' ? 'h' : b).filter(b => WELTEN.some(w => w.id === b)); return Object.assign({}, v, { bereiche: l });
}
const BEREICHE = WELTEN.map(w => ({ id: w.id, name: w.name, stufen: w.stufen.map(s => s.name) }));
const welt = id => WELTEN.find(w => w.id === id);

const $ = s => document.querySelector(s), app = $('#app');
if (window.ZKopf && ZKopf.icon) { $('#gear').innerHTML = ZKopf.icon('zahnrad'); $('#abortBtn').innerHTML = ZKopf.icon('x') + '<span class="zr-weg">Beenden</span>'; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const merke = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return v === undefined ? '1' : null; } };

/* ---------- Spielkern, Einstellungen, Stufen ---------- */
const PE = window.PlattformEinstellungen || null;
let R = null, seite = 'start';
const K = window.ZSpielkern ? ZSpielkern.start({ id: SPIEL_ID, name: SPIEL_NAME, version: SPIEL_VERSION,
  postausgangKey: c => SPIEL_ID + '_out_v1:' + c, nameKey: c => SPIEL_ID + '_name:' + c, vorgabeKey: c => SPIEL_ID + '_vg_v1:' + c,
  beiVorgabe: v => { if (window.ZStufen) ZStufen.vorgabe(vgSauber(v)); neuZeichnen(); } })
  : { kind: () => ({ code: '', name: '' }), rundeMerken: () => false, peOptionen: x => x || {}, vorgabe: () => null };
const kindJetzt = () => K.kind();
if (PE) PE.init(K.peOptionen({ funktionen: { ton: false, musik: false } }));
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#gear') && PE) { e.preventDefault(); PE.oeffnen(); } });
const ZS = () => window.ZStufen || null;
function neuZeichnen() { if (R || seite === 'rollen' || seite === 'einf') return; if (seite === 'album') albumSeite(); else if (seite === 'pass') passSeite(); else if (seite === 'merk') merkheft(); else startseite(); }
if (ZS()) { ZStufen.init({ spiel: SPIEL_ID, kind: kindJetzt, bereiche: BEREICHE, beiAenderung: neuZeichnen }); ZStufen.vorgabe(vgSauber(K.vorgabe())); ZStufen.laden(); }

/* ---------- Monster (eigenes Monster des Kindes, mit Bauhelm) ---------- */
const HELM = '<g><path d="M54 58 Q56 10 100 8 Q144 10 146 58 Z" fill="#f5c331" stroke="#b98a0c" stroke-width="4" stroke-linejoin="round"/><path d="M100 8 V56" stroke="#ffd95c" stroke-width="12" stroke-linecap="round"/><rect x="42" y="52" width="116" height="14" rx="7" fill="#e8b21c" stroke="#b98a0c" stroke-width="4"/></g>';
function monsterMitHelm() {
  if (typeof monsterSVG !== 'function') return '';
  let d = { look: {}, level: 1, stage: 0, form: 'rund' };
  try { if (kindJetzt().code && window.MonsterProfil) d = MonsterProfil.zeichenDaten({}); } catch (e) { /* ohne Profil: Standard-Monster */ }
  const hk = d.look && COS[d.look.head], eigen = !!hk && /^wf_/.test(hk.k);   // eigener Fabrik-Helm bleibt, sonst der Bauhelm des Spiels
  try { d = Object.assign({}, d, { look: Object.assign({}, d.look, eigen ? {} : { head: undefined }), blink: true }); const svg = monsterSVG(d); return eigen ? svg : svg.replace(/<\/svg>\s*$/, HELM + '</svg>'); } catch (e) { return ''; }
}
try { if (window.MonsterProfil && kindJetzt().code) { MonsterProfil.beiAenderung(() => neuZeichnen()); } } catch (e) { /* */ }

/* ---------- Kopf und Zustand der Seite ---------- */
function kopf(seitenName, imSpiel, fest) { R = null; if (window.ZEinfuehrung) ZEinfuehrung.aus(); seite = seitenName; document.body.classList.toggle('fest', !!fest); $('#abortBtn').hidden = !imSpiel; $('#nochmalKopf').hidden = true; $('#info').hidden = true; $('#balken').style.width = '0'; }
const geschafft = (b, s) => !!ZS() && ['geschafft', 'sicher'].includes(ZS().zustand(b, s));
const weiterBei = () => { try { return ZS() ? ZS().empfehlung() : null; } catch (e) { return null; } };
const testkind = () => { try { return !!(window.ZTest && ZTest.jetzt()); } catch (e) { return false; } };
const albumOffen = () => geschafft('h', 4) || testkind();

/* ---------- Startseite: Pausenraum, vier Hallen am Hafen und die Album-Fabrik ---------- */
const HALLEN = [[42, 440, 166, 92], [250, 440, 164, 92], [455, 440, 163, 92], [659, 440, 164, 92], [865, 440, 163, 92], [1075, 440, 410, 92]];
const GRAU = [['w1', 21, 395, 205, 405], ['w2', 228, 395, 205, 405], ['w3', 434, 395, 204, 405], ['w4', 640, 395, 201, 405], ['w5', 845, 395, 201, 405], ['album', 1038, 228, 484, 572]]
  .map(([n, x, y, w, h]) => ['bilder/grau/halle-' + n + '.webp', x, y, w, h]);
/* s = 1 … 4: Hallen, 5: Album */
function zuSatz(s) { const w = WELTEN[0]; if (s === 5) return 'Schaffe zuerst „' + w.stufen[3].name + '“.'; return 'Übe „' + w.stufen[s - 2].name + '“, bis du sie sicher kannst.'; }
function weltStart() {
  const zs = ZS(), e = weiterBei(), auf = albumOffen(), pause = rollOffen();
  const platz = (i, o) => { const f = HALLEN[i]; return Object.assign({ x: f[0], y: f[1], w: f[2], h: f[3], grau: GRAU[i] }, o); };
  /* die erste Tür ist der Pausenraum */
  const orte = [platz(0, { titel: 'Würfel rollen', name: 'Pause: Würfel rollen', zu: !pause, zuText: 'Schaff zuerst eine Halle.',
    attrs: pause ? 'data-rollen' : 'data-zw-zu="Schaff zuerst eine Halle."' })];
  WELTEN[0].stufen.forEach((x, i) => {
    const s = i + 1, offen = !zs || zs.offen('h', s);
    orte.push(platz(s, { titel: s + ' · ' + x.name, name: x.name, zu: !offen, zuText: offen ? '' : zuSatz(s),
      stufen: [zs ? zs.zustand('h', s) : 'offen'], attrs: offen ? 'data-stufe="' + s + '"' : 'data-zw-zu="' + esc(zuSatz(s)) + '"' }));
  });
  const n = daten().album.length;
  orte.push(platz(5, { titel: '5 · Netz-Album', name: 'Netz-Album', zu: !auf, zuText: zuSatz(5),
    unter: auf ? n + ' von 11 Netzen' : '', attrs: auf ? 'data-album' : 'data-zw-zu="' + esc(zuSatz(5)) + '"' }));
  const s = e && WELTEN[0].stufen[e.stufe - 1];
  const tipp = { monster: monsterMitHelm(),
    text: s ? 'Weiter geht\'s mit <b>' + e.stufe + ' · ' + esc(s.name) + '</b><small>Tippe auf eine Halle oder auf „Los geht\'s“.</small>' : '<b>Wähle eine Halle.</b>',
    knopf: s ? { text: 'Los geht\'s', attrs: 'data-welt-los' } : null };
  app.innerHTML = ZWelt.html({ bild: 'bilder/hallen.webp', breite: 1536, hoehe: 1024, himmel: '#6cbcfd', boden: '#c8c9ce', orte, tipp, schrift: 0.8, tippBoden: true,
    knoepfe: '<button class="zw-einf" data-einf type="button">▶ Einführung</button><button class="zw-einf" data-merk type="button">📒 Merkheft</button><button class="zw-einf" data-pass type="button">🎁 Monster-Teile</button>' });
}
function startseite() {
  kopf('start');
  if (window.ZWelt) return weltStart();
  app.innerHTML = '<div class="stufen"><button class="karte stufe" data-rollen' + (rollOffen() ? '' : ' aria-disabled="true"') + '><b>Würfel rollen</b></button>' + WELTEN[0].stufen.map((x, i) => '<button class="karte stufe" data-stufe="' + (i + 1) + '"' + (!ZS() || ZS().offen('h', i + 1) ? '' : ' aria-disabled="true"') + '><b>' + (i + 1) + ' · ' + x.name + '</b></button>').join('')
    + '<button class="karte stufe" data-album><b>5 · Netz-Album</b></button></div>';
}
/* ---------- Merkheft: ein Satz je Stufe, sichtbar sobald sie geschafft ist ---------- */
const gemerkt = (b, s) => geschafft(b, s) || !!merke(SPIEL_ID + '_merk:' + (kindJetzt().code || 'gast') + ':' + b + '-' + s);
const lautKnopf = text => '<button class="laut" type="button" data-sprich="' + esc(text) + '" aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button>';
function merkheft() {
  kopf('merk');
  app.innerHTML = '<p><button class="karte zurueck" data-home>← Zurück</button></p><h2>📒 Merkheft</h2>' + WELTEN.map(w => {
    const l = w.stufen.map((s, i) => gemerkt(w.id, i + 1) ? '<li class="karte"><span><b>' + s.name + '</b><br>' + s.merk + '</span>' + lautKnopf(s.merk) + '</li>' : '').join('');
    return l ? '<ul class="merk">' + l + '</ul>' : '';
  }).join('') + (WELTEN.some(w => w.stufen.some((s, i) => gemerkt(w.id, i + 1))) ? '' : '<p class="karte frage">Noch leer. Spiel eine Stufe!</p>');
}


/* ---------- Runde ---------- */
function rundeStarten(b, s, mitUebung) {
  const u = mitUebung ? UEBUNGEN : 0;
  R = { b, s, u, n: N, i: 0, richtig: 0, falsch: 0, hilfe: 0, liste: [], t0: Date.now() };
  document.body.classList.add('fest'); seite = 'spiel';
  $('#abortBtn').hidden = false; $('#nochmalKopf').hidden = false; neueAufgabe();
}
const uebKey = (b, s) => SPIEL_ID + '_ueb' + b + '-' + s + ':' + (kindJetzt().code || 'gast');
const ueMerken = (b, s) => { merke(uebKey(b, s), '1'); if (window.ZEinfuehrung) ZEinfuehrung.merken(SPIEL_ID, 'uebung-' + b + '-' + s); };
function wnGespielt(b, s) { try { return !!(ZS() && ZS().info && ((ZS().info(b, s) || {}).runden || 0) > 0); } catch (e) { return false; } }
function ersteMal(b, s) {
  const Z = window.ZEinfuehrung, k = 'uebung-' + b + '-' + s;
  if (merke(uebKey(b, s))) { if (Z) Z.merken(SPIEL_ID, k); return false; }
  return Z ? Z.erstesMal(SPIEL_ID, k, wnGespielt(b, s)) : true;
}
function start(b, s) {
  const runde = () => rundeStarten(b, s, ersteMal(b, s));
  /* vor der ersten Runde „Oben und unten“: einmal zeigen, wie aus dem Netz ein Würfel wird */
  const los = () => { const Z = window.ZEinfuehrung; if (s === 1 && Z && !merke(einfKey()) && !Z.gesehen(SPIEL_ID, 'netz') && !wnGespielt(b, s)) return einfSeite(runde); runde(); };
  if (window.ZEinfuehrung) ZEinfuehrung.laden(SPIEL_ID).then(los); else los();
}
/* ---------- Einführung: vom Netz zum Würfel (keine Aufgaben, Blase bleibt unten) ---------- */
const einfKey = () => SPIEL_ID + '_netz:' + (kindJetzt().code || 'gast');
function einfSeite(danach) {
  kopf('einf', false, true); if (!window.ZEinfuehrung) return danach();
  const N = netzNeu(true);
  R = { intro: true, schritt: 0, busy: false, augen: augenFuer(N), danach, A: { N, a: flach(N), yaw: 0, phase: 'schau' } };
  R.A.view = () => ({ fen: { N, a: R.A.a, yaw: R.A.yaw, farbe: einfFarbe, augen: einfAugen } });
  einfZeichnen(); window.scrollTo(0, 0);
}
const einfFarbe = j => j === R.A.N.root ? BODEN : R.schritt >= 3 && j === R.A.N.deckel ? GUT : null;
const einfAugen = j => R.schritt >= 4 ? R.augen[j] : 0;
const EINF = ['Das ist ein Netz. Daraus wird ein Würfel.', 'Tippe auf „Falten“ und schau genau hin.', 'Fertig! Der Würfel hat 6 Seiten.',
  'Diese Seite ist oben. Die gegenüber ist unten.', 'Beim Spielwürfel sind oben und unten zusammen immer 7.'];
function einfZeichnen() {
  if (!R || !R.intro) return;
  const k = R.schritt, A = R.A;
  $('#info').hidden = false; $('#info').textContent = 'Einführung';
  app.innerHTML = '<div class="karte frage oben"><div><span class="q">So wird ein Würfel daraus.</span></div></div>'
    + '<div class="flaechen"><div class="bank"><b>Das Netz</b><div class="inhalt">' + netzBild(A.N.f, { farbe: einfFarbe, augen: einfAugen }) + '</div></div>'
    + '<div class="karte fenster"><b class="titel">Der Würfel</b><div id="tischfeld">' + feld() + '</div><div class="knopfreihe">' + (k === 1 ? '<button type="button" class="kn blau zeig" data-einf-falten' + (R.busy ? ' disabled' : '') + '>Falten</button>' : '') + '</div></div></div>'
    + '<div class="unten einfplatz"></div>';
  zuschneiden();
  const ende = () => { if (!R || !R.intro) return; const d = R.danach; merke(einfKey(), '1'); ZEinfuehrung.merken(SPIEL_ID, 'netz'); ZEinfuehrung.aus(); R = null; d(); };
  ZEinfuehrung.zeigen({ id: 'wnnetz' + k, text: EINF[k], platz: '#app .einfplatz', ziel: k === 1 || k === 2 ? '#app .fenster' : '#app .flaechen',
    weiter: k === 1 ? null : k === 4 ? 'Los geht\'s' : 'Weiter', ende: k === 4, beiSkip: ende,
    beiWeiter: () => { if (!R || !R.intro) return; if (k === 4) return ende(); R.schritt++; einfZeichnen(); } });
}
function einfFalten() {
  if (!R || !R.intro || R.busy || R.schritt !== 1) return;
  const r = R; falteHin(R.A, 1, () => { if (R !== r) return; R.busy = false; R.schritt = 2; einfZeichnen(); });
}
/* „Zeig's mir nochmal“: die aktuelle Aufgabe wird zur geführten Übung */
function nochmal() { if (!R || R.busy || uebt()) return; R.nochmal = true; neueAufgabe(); }
const uebt = () => !!R && (R.i < R.u || !!R.nochmal);
const zeigeLoesung = () => uebt() || R.h >= 3 || (R.h === 2 && !R.A.halb);
function neueAufgabe() {
  Object.assign(R, { fehler: 0, h: 0, hmax: 0, wrong: null, note: '', lob: '', busy: false, tags: [] });
  R.A = welt(R.b).stufen[R.s - 1].mk(R.i < R.u || R.nochmal ? 0 : R.i - R.u);
  zeichne(); window.scrollTo(0, 0);
}
const leerFenster = () => '<div class="leer">Hier faltet sich gleich der Würfel.</div>';
function feld() {
  if (!R || !R.A) return '';
  const v = R.A.view(); if (!v.fen) return leerFenster();
  return tischSVG(Object.assign({}, v.fen, { a: R.A.a, yaw: R.A.yaw }));
}
function steuerHTML(A) {
  const l = [];
  if (A.dreh) l.push('<button type="button" class="kn klein" data-steuer="links" aria-label="Würfel drehen, links herum">⟲ drehen</button><button type="button" class="kn klein" data-steuer="rechts" aria-label="Würfel drehen, rechts herum">drehen ⟳</button>');
  if (A.regler) l.push('<label class="regler"><span>auf</span><input type="range" min="0" max="100" value="' + Math.round(100 * reglerWert(A)) + '" aria-label="Würfel auf- und zuklappen"><span>zu</span></label><button type="button" class="kn klein" data-steuer="nochmal" aria-label="Falten noch einmal ansehen">↻ Nochmal</button>');
  return l.length ? '<div class="steuer">' + l.join('') + '</div>' : '';
}
const reglerWert = A => { const l = reihenfolge(A.N); return l.reduce((n, j) => n + A.a[j], 0) / l.length; };
function zeichne() {
  if (!R || !R.A) return;
  const A = R.A, v = A.view(), fertig_ = A.phase === 'fertig';
  $('#info').hidden = false;
  $('#info').textContent = uebt() ? 'Übung' : 'Aufgabe ' + (R.i - R.u + 1) + ' von ' + N;
  $('#balken').style.width = Math.round(Math.max(0, R.i - R.u) / R.n * 100) + '%';
  const sag = fertig_ ? R.lob : R.note || (R.h === 1 ? v.tipp : R.h === 2 ? v.tipp + (A.halb ? ' Schau auf den Würfel.' : ' Schau auf das Gelbe.') : R.h >= 3 ? 'Tippe auf das Gelbe.' : '');
  const auftrag = fertig_ ? '' : v.sag;
  R.frageText = v.q + ' ' + auftrag; R.sagText = sag;
  const letzte = R.i + 1 >= R.u + R.n;
  app.innerHTML = '<div class="karte frage oben"><div><span class="q">' + v.q + '</span>' + (auftrag ? '<span class="auftrag">' + auftrag + '</span>' : '') + '</div><button class="laut" type="button" data-laut="frage" aria-label="Aufgabe vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div>'
    + '<div class="flaechen' + (v.eins ? ' eins' : '') + '">' + (v.eins ? '' : '<div class="bank"><b>' + (R.s === 3 ? 'Drei Netze' : 'Dein Netz') + '</b><div class="inhalt">' + v.bank + '</div></div>')
    + '<div class="karte fenster' + (A.plopp ? ' plopp' : '') + '"><b class="titel">Der Würfel</b>' + (uebt() ? '<span class="uebung">Übung</span>' : '') + '<div id="tischfeld">' + feld() + '</div>' + (v.fen ? steuerHTML(A) : '') + (v.kn ? '<div class="knopfreihe">' + v.kn + '</div>' : '') + '</div></div>'
    + '<div class="unten"><div class="mon">' + monsterMitHelm() + '</div><div class="karte sag' + (sag ? '' : ' still') + '" role="status"><span>' + sag + '</span><button class="laut" type="button" data-laut aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div>'
    + (fertig_ ? '<button class="kn blau" data-weiter>' + (letzte ? 'Ergebnis ansehen' : 'Weiter') + '</button>' : '<button class="kn" data-hilfe' + (R.busy ? ' disabled' : '') + '>Hilfe</button>') + '</div>';
  A.plopp = false;
  zuschneiden();
  if (zeigeLoesung() && !fertig_ && !R.busy && v.ziel) app.querySelectorAll('[data-w="' + v.ziel + '"]').forEach(e => e.classList.add('zeig'));
  uebungGuide(v, auftrag, sag, fertig_, letzte);
}
/* Netz auf der Werkbank so groß wie möglich zeigen (wichtig auf kleinen Geräten) */
function zuschneiden(minB, minH) {
  app.querySelectorAll('.inhalt>svg').forEach(s => { try { const b = s.getBBox(); if (!b.width) return; const w = Math.max(minB || 260, b.width + 16), h = Math.max(minH || 200, b.height + 16);
    s.setAttribute('viewBox', [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h].join(' ')); } catch (e) { /* noch nicht sichtbar */ } });
}
/* Während des Faltens wird nur das Bild auf dem Tisch neu gezeichnet */
function nurTisch(text) {
  const t = $('#tischfeld'); if (!t || !R) return; t.innerHTML = feld();
  if (text !== undefined) { const s = app.querySelector('.sag'); if (s) { s.classList.toggle('still', !text); s.querySelector('span').textContent = text; } R.sagText = text; }
}
/* Geführte erste Aufgabe: die Blase bleibt unten beim Monster stehen, das Ziel blinkt nur gelb. */
function uebungGuide(v, auftrag, sag, fertig_, letzte) {
  const Z = window.ZEinfuehrung; if (!Z) return;
  if (!R || !uebt()) return Z.aus();
  const knopfT = letzte ? 'Ergebnis ansehen' : 'Weiter';
  Z.zeigen({ id: 'wn' + R.s + (fertig_ ? 'f' : ''), text: fertig_ ? (R.lob || 'Gut gemacht!') : welt(R.b).stufen[R.s - 1].ueb, tun: fertig_ ? 'Tippe auf „' + knopfT + '“.' : auftrag,
    platz: '#app .unten', skip: !fertig_,
    beiSkip: () => { if (R.nochmal) { R.nochmal = false; return neueAufgabe(); } ueMerken(R.b, R.s); R.i = R.u; neueAufgabe(); },
    sprechen: t => t });
  Z.fehler(!fertig_ && sag ? sag : '', R.note ? '' : 'hinweis');
}
/* ---------- Schritte und Bewegung ---------- */
const ruhig = () => document.documentElement.getAttribute('data-pe-bewegung') === 'wenig' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const TEMPO = () => +window.WN_TEMPO || 1;
const JE_FLAECHE = 1100;   // eine Fläche braucht gut 1 Sekunde – bewusst langsam
function animiere(dauer, schritt, ende) {
  const r = R, A = r.A; r.busy = true; const t0 = performance.now(); dauer = ruhig() ? 1 : dauer / TEMPO(); zeichne();
  const lauf = t => { if (R !== r || r.A !== A) return; const k = Math.max(0, Math.min(1, (t - t0) / dauer)); schritt(k * k * (3 - 2 * k)); nurTisch(); if (k < 1) requestAnimationFrame(lauf); else { r.busy = false; if (ende) ende(); if (R === r && r.A === A) zeichne(); } };
  requestAnimationFrame(lauf);
}
/* Falten (ziel 1) oder Aufklappen (ziel 0): eine Fläche nach der anderen, mit Ansage */
function falteHin(A, ziel, ende, liste) {
  const r = R, l = (liste || reihenfolge(A.N)).slice(); if (!ziel) l.reverse();
  let n = 0;
  const naechste_ = () => {
    if (R !== r || r.A !== A) return;
    if (n >= l.length) { r.busy = false; r.note = ''; if (ende) ende(); if (R === r && r.A === A) zeichne(); return; }
    const j = l[n++], von = A.a[j]; if (Math.abs(von - ziel) < .01) return naechste_();
    const t0 = performance.now(), dauer = ruhig() ? 1 : JE_FLAECHE / TEMPO();
    const text = j === A.N.deckel ? (ziel ? 'Zum Schluss klappt der Deckel zu.' : 'Der Deckel geht auf.') : (ziel ? 'Die nächste Fläche klappt hoch.' : 'Die nächste Fläche klappt auf.');
    nurTisch(text);
    const lauf = t => { if (R !== r || r.A !== A) return; const k = Math.max(0, Math.min(1, (t - t0) / dauer)); A.a[j] = von + (ziel - von) * k * k * (3 - 2 * k); nurTisch(); if (k < 1) requestAnimationFrame(lauf); else setTimeout(naechste_, ruhig() ? 0 : 150 / TEMPO()); };
    requestAnimationFrame(lauf);
  };
  r.busy = true; zeichne(); naechste_();
}
function spaeter(ms, fn) { const r = R, A = r.A; r.busy = true; setTimeout(() => { if (R === r && r.A === A) { r.busy = false; fn(); zeichne(); } }, ms / TEMPO()); zeichne(); }
/* Seitlich drehen – nie auf den Kopf */
function drehZu(A, yaw) { const von = A.yaw; animiere(700, k => A.yaw = von + (yaw - von) * k); }
function steuer(w) {
  if (!R || R.busy) return; const A = R.A;
  if (w === 'links') return drehZu(A, A.yaw - 45);
  if (w === 'rechts') return drehZu(A, A.yaw + 45);
  if (w === 'nochmal') { const auf = reglerWert(A) < .5; if (!auf) A.a = A.a.map(() => 0); falteHin(A, 1); }
}
function weiter() { R.note = ''; R.h = 0; R.wrong = null; }
function fertig(lob) { if (!uebt() && window.ZEinfuehrung) ZEinfuehrung.antwort(true); R.A.phase = 'fertig'; R.lob = lob; R.note = ''; R.h = 0; R.wrong = null; zeichne(); }
function falsch(w, satz, tag) { R.fehler++; if (!uebt() && window.ZEinfuehrung) setTimeout(() => ZEinfuehrung.antwort(false, nochmal), 0); if (tag && !R.tags.includes(tag)) R.tags.push(tag); R.wrong = w; R.note = satz; zeichne(); }
function tippe(w) { if (!R || R.busy || R.A.phase === 'fertig') return; R.A.tap(w); }
/* Hilfe: 1 = Tipp, 2 = an der Kiste ansehen, 3 = die richtige Stelle wird markiert */
function hilfe() {
  if (!R || R.busy || R.A.phase === 'fertig') return;
  R.h = Math.min(3, R.h + 1); R.hmax = Math.max(R.hmax, R.h); R.note = '';
  zeichne();
  if (R.h === 2 && R.A.halb) R.A.halb();
}
function naechste() {
  if (R.busy) return;
  if (R.nochmal) { R.nochmal = false; return neueAufgabe(); }
  if (!uebt()) {
    const ok = R.fehler === 0 && R.hmax < 2; if (ok) R.richtig++; else R.falsch++; if (R.hmax >= 2) R.hilfe++;
    R.liste.push({ i: R.i - R.u + 1, ok: ok ? 1 : 0, v: R.fehler + 1, h: R.hmax, d: R.tags.slice() });
  }
  R.i++;
  if (R.u && R.i === R.u) ueMerken(R.b, R.s);
  if (R.i >= R.u + R.n) return rundeEnde(false);
  neueAufgabe();
}
function melden(abgebrochen) {
  if (!R || !R.liste || R.gemeldet || !R.liste.length) return; R.gemeldet = true;
  K.rundeMerken({ c: R.richtig, f: R.falsch, z: { bereich: R.b, stufe: R.s, anzahl: R.n, gespielt: R.liste.length, hilfe: R.hilfe, abgebrochen: abgebrochen ? 1 : 0, dauer: Math.round((Date.now() - R.t0) / 1000), liste: R.liste } });
}
const monsterXP = n => { try { if (K.monsterXP) K.monsterXP(n); } catch (e) { /* */ } };
function rundeEnde(abgebrochen) {
  const r = R;
  if (abgebrochen) { melden(true); return startseite(); }
  const zr = ZS() ? ZS().runde(r.b, r.s, { richtig: r.richtig, gesamt: N, mitHilfe: r.hilfe }) : null;
  melden(false);
  merke(SPIEL_ID + '_merk:' + (kindJetzt().code || 'gast') + ':' + r.b + '-' + r.s, '1');
  let neu = r.richtig >= 7 && r.hilfe <= 3 ? belohnen(r.b + '-' + r.s) : [];
  if (ZS() && ZS().zustand(r.b, r.s) === 'sicher') neu = neu.concat(belohnen(r.b + '-' + r.s + '-sicher'));
  startseite(); $('#balken').style.width = '100%';
  if (window.ZEndseite) {
    const nx = zr && zr.neuOffen ? zr.neuOffen : r.s < welt(r.b).stufen.length && ZS() && ZS().offen(r.b, r.s + 1) ? { bereich: r.b, stufe: r.s + 1 } : null;
    const nochmal_ = { text: 'Nochmal üben', aktion: () => rundeStarten(r.b, r.s, false) }, zu_ = { text: 'Zu den Hallen', aktion: startseite };
    ZEndseite.zeigen({ richtig: r.richtig, gesamt: N, name: kindJetzt().name,
      satz: r.richtig === N ? 'Alles richtig! Das hast du toll gemacht.' : r.richtig >= N - 2 ? 'Fast alles richtig. Weiter so!' : null,
      knoepfe: nx ? [{ text: 'Nächste Stufe', aktion: () => { startseite(); start(nx.bereich, nx.stufe); } }, nochmal_, zu_] : [nochmal_, zu_, { text: '📒 Merkheft', aktion: merkheft }],
      hinweis: (zr && zr.text) || neu.length ? { text: [zr && zr.text, neuText(neu)].filter(Boolean).join(' '), art: neu.length || (zr && zr.neuOffen) ? 'neu' : zr.nachher } : null });
    monsterXP(r.richtig);
  }
}

/* ---------- Teile fürs Monster (ohne Münzen) ----------
   Je geschaffte Stufe ein Teil, dazu bei 3, 6, 9 und 11 Netzen im Album. Gespeichert unter pass/wuerfelnetz = { belohnt, gegeben, album, qalbum, roll } und auf dem Gerät.
   Schon verdiente Teile bleiben. */
const MP = () => window.MonsterProfil || null;
async function profil() {
  const code = kindJetzt().code, M = MP(); if (!code || !M) return false;
  try { const s = M.stand && M.stand(); if (!s || s.code !== code) await M.start(code, SPIEL_ID); } catch (e) { /* offline: Stand auf dem Gerät */ }
  return true;
}
const angemeldet = () => !!(kindJetzt().code && MP());
const datenKey = () => SPIEL_ID + '_daten:' + (kindJetzt().code || 'gast');
function daten() {
  let p = null, g = null;
  try { if (angemeldet()) p = MP().passLesen(SPIEL_ID); } catch (e) { /* */ }
  try { g = JSON.parse(merke(datenKey()) || 'null'); } catch (e) { /* */ }
  const l = k => [...new Set([].concat((p && p[k]) || [], (g && g[k]) || []))].filter(x => typeof x === 'string');
  return { belohnt: l('belohnt'), gegeben: l('gegeben'), album: l('album'), qalbum: l('qalbum'), roll: l('roll') };
}
function datenSpeichern(d) {
  merke(datenKey(), JSON.stringify(d));
  try { if (angemeldet()) MP().passSchreiben(SPIEL_ID, Object.assign({}, MP().passLesen(SPIEL_ID) || {}, d)); } catch (e) { /* */ }
}
const passTeile = () => (window.WUERFEL_MONSTER ? WUERFEL_MONSTER.list() : []).map(a => ({ s: a[0], k: a[1], n: a[2], id: a[0] + ':' + a[1] }));
function belohnen(key) { const d = daten(); if (!d.belohnt.includes(key)) { d.belohnt.push(key); datenSpeichern(d); } return austeilen(); }
function austeilen() {
  if (!angemeldet()) return [];
  const d = daten(), neu = []; let geaendert = false;
  d.belohnt.filter(k => !d.gegeben.includes(k)).forEach(k => {
    try { const t = passTeile().find(x => !MP().besitzt(x.id)); if (!t) return; MP().gib(t.id, 'Würfelnetz-Falter'); if (MP().besitzt(t.id)) { neu.push(t.n); d.gegeben.push(k); geaendert = true; } } catch (e) { /* weiter */ }
  });
  if (geaendert) datenSpeichern(d);
  return neu;
}
const neuText = l => l.length ? 'Neu für dein Monster: ' + l.join(', ') + '.' : '';
function teilBild(t) {
  const i = COS.findIndex(c => c.s + ':' + c.k === t.id); if (i < 0 || typeof monsterSVG !== 'function') return '';
  if (t.s === 'title') return '<span class="titelschild">' + t.n + '</span>';
  if (t.s === 'fx') return '<span class="fxreihe">' + (COS[i].svg || []).join('') + '</span>';
  let d = { look: {}, level: 1, stage: 0, form: 'rund' };
  try { if (angemeldet()) d = MP().zeichenDaten({}); } catch (e) { /* */ }
  return monsterSVG(Object.assign({}, d, { look: Object.assign({}, d.look, { [t.s]: i }) }));
}
function passSeite() {
  kopf('pass');
  const hat = t => { try { return angemeldet() && MP().besitzt(t.id); } catch (e) { return false; } };
  app.innerHTML = '<p><button class="karte zurueck" data-home>← Zurück</button></p><h2>Monster-Teile</h2><p class="karte frage">Für jede geschaffte und jede sichere Stufe und für neue Netze im Album bekommt dein Monster ein Teil.</p>'
    + '<ul class="paesse">' + passTeile().map(t => '<li class="karte' + (hat(t) ? '' : ' zu') + '"><div class="bild">' + teilBild(t) + '</div>' + t.n + '<small>' + (hat(t) ? '✓ verdient' : 'noch nicht') + '</small></li>').join('') + '</ul>';
  window.scrollTo(0, 0);
}

/* ---------- Album: selbst Netze bauen und sammeln ---------- */
const ALBUM = { ziel: 11 };
/* Schlüssel eines Netzes: gedreht und gespiegelt zählt als dasselbe */
function netzSchluessel(f) {
  const l = [];
  for (let m = 0; m < 2; m++) for (let d = 0; d < 4; d++) {
    const g = f.map(c => { let p = [[c.x, c.y], [c.x + c.w, c.y + c.h]].map(([x, y]) => { if (m) x = -x; for (let k = 0; k < d; k++) [x, y] = [-y, x]; return [x, y]; });
      return [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), Math.abs(p[1][0] - p[0][0]), Math.abs(p[1][1] - p[0][1])]; });
    const mx = Math.min(...g.map(c => c[0])), my = Math.min(...g.map(c => c[1]));
    l.push(g.map(c => [c[0] - mx, c[1] - my, c[2], c[3]].join(',')).sort().join(';'));
  }
  return l.sort()[0];
}
const ausSchluessel = k => k.split(';').map(s => { const v = s.split(',').map(Number); return fl(v[0], v[1], v[2], v[3]); });
let AB = null;
const gueltig = k => { try { return istNetz(ausSchluessel(k)) && k.split(';').every(s => s.endsWith(',1,1')); } catch (e) { return false; } };
const albumNetze = () => daten().album.filter(gueltig);
function albumStarten() {
  AB = { f: [fl(0, 0)], text: '' };
  albumSeite();
  const Z = window.ZEinfuehrung, k = SPIEL_ID + '_albumsatz:' + (kindJetzt().code || 'gast');
  if (Z && !merke(k)) { merke(k, '1'); if (!albumNetze().length) Z.zeigen({ id: 'wnalbum', text: 'Bau ein Netz. Findest du alle 11?', platz: '#app .unten', weiter: 'Los geht\'s', ende: true, skip: false, beiWeiter: () => Z.aus() }); }
}
const albumBild = () => ({ N: R.A.N, a: R.A.a, yaw: R.A.yaw, glas: !!R.A.dop, farbe: j => R.A.dop && R.A.dop.has(j) ? ROTF : j === R.A.N.root ? BODEN : null });
function albumSeite() {
  kopf('album', false, true);
  R = { album: true, busy: false, note: '', A: { a: [], yaw: 0, phase: 'bauen', N: null, dreh: false, regler: false, view: () => ({ fen: R.A.N ? albumBild() : null }) } };
  albumZeichnen();
}
function albumZeichnen() {
  const l = albumNetze(), A = R.A, voll = AB.f.length >= 6, ziel = ALBUM.ziel;
  $('#info').hidden = false; $('#info').textContent = l.length + ' von ' + ziel;
  $('#balken').style.width = Math.min(100, l.length / ziel * 100) + '%';
  const slots = voll || A.phase !== 'bauen' ? [] : alleSlots(AB.f);
  const q = l.length >= ziel ? 'Geschafft! Du hast alle ' + ziel + ' Netze gefunden.' : A.phase === 'schau' ? 'Schau gut zu …' : A.phase === 'fertig' ? (A.dop ? 'Kein Würfel.' : 'Der Würfel ist zu!') : voll ? 'Wird das ein Würfel? Tippe auf „Falten“.' : 'Bau ein neues Netz aus 6 Flächen.';
  const sag = AB.text || (voll ? 'Eine Fläche ändern? Tippe sie an.' : 'Tippe auf eine gestrichelte Stelle. Noch ' + (6 - AB.f.length) + '.');
  R.frageText = q; R.sagText = sag;
  const netzbild = netzSVG(AB.f, { slots: slots.map((s, n) => ({ w: 'p' + n, r: s })), tippbar: i => A.phase === 'bauen' && AB.f.length > 1, farbe: i => i === 0 ? BODEN : null });
  const regal = Array.from({ length: ziel }, (_, n) => l[n] ? '<button type="button" class="fach voll' + (AB.zeigt === l[n] ? ' an' : '') + '" data-fach="' + n + '" aria-label="Netz ' + (n + 1) + ' ansehen">' + miniNetz(ausSchluessel(l[n])) + '</button>' : '<span class="fach">?</span>').join('');
  app.innerHTML = '<div class="karte frage oben"><div><span class="q">' + q + '</span></div><button class="laut" type="button" data-laut="frage" aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div>'
    + '<div class="regal" aria-label="Deine gefundenen Netze">' + regal + '</div>'
    + '<div class="flaechen"><div class="bank"><b>Dein Netz</b><div class="inhalt" data-bau>' + netzbild + '</div></div>'
    + '<div class="karte fenster"><b class="titel">Der Würfel</b><div id="tischfeld">' + feld() + '</div>' + (A.N ? steuerHTML(A) : '') + '<div class="knopfreihe"><button type="button" class="kn" data-neu>Neu anfangen</button><button type="button" class="kn blau" data-falten' + (voll && A.phase === 'bauen' ? '' : ' disabled') + '>Falten</button></div></div></div>'
    + '<div class="unten"><button type="button" class="karte zurueck" data-album-zu>← Zurück</button><div class="karte sag" role="status"><span>' + sag + '</span><button class="laut" type="button" data-laut aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div><button type="button" class="kn" data-tippkn>Tipp</button></div>';
  zuschneiden(380, 300);
}
const albumAlt = () => { R.A.N = null; R.A.dop = null; R.A.phase = 'bauen'; R.A.dreh = R.A.regler = false; AB.text = ''; AB.zeigt = null; };
function albumTipp(w) {
  if (!R || !R.album || R.busy) return;
  if (w[0] === 'p') { if (R.A.phase !== 'bauen') albumAlt(); const s = alleSlots(AB.f)[+w.slice(1)]; if (!s || AB.f.length >= 6) return; AB.f.push(s); albumAlt(); return albumZeichnen(); }
  if (w.slice(0, 2) === 'f:') { const i = +w.slice(2), rest = AB.f.filter((c, k) => k !== i);
    if (!zusammen(rest)) { AB.text = 'Sonst fällt das Netz auseinander.'; return albumZeichnen(); }
    AB.f = rest; albumAlt(); return albumZeichnen(); }
}
function albumFalten() {
  if (!R || !R.album || R.busy || AB.f.length !== 6) return;
  const A = R.A, M = netzObj(AB.f.slice(), 0);
  if (hatBlock(AB.f)) { AB.text = 'Vier Flächen wie ein Fenster: Das lässt sich nicht falten.'; return albumZeichnen(); }
  A.N = M; A.a = flach(M); A.yaw = 0; A.dop = null; A.phase = 'schau'; AB.text = ''; albumZeichnen();
  falteHin(A, 1, () => {
    A.dreh = A.regler = true; A.phase = 'fertig';
    if (!istNetz(AB.f)) { A.dop = new Set(doppelte(AB.f, 0)); AB.text = A.dop.size ? 'Kein Netz: Die roten Flächen liegen aufeinander.' : 'Die Flächen passen nicht zusammen.'; return; }
    const d = daten(), k = netzSchluessel(AB.f), l = d.album;
    if (l.includes(k)) { AB.zeigt = k; AB.text = 'Das ist ein Netz. Du hast es schon (nur gedreht oder gespiegelt).'; return; }
    l.push(k); datenSpeichern(d); AB.zeigt = k;
    const anz = albumNetze().length, neu = [3, 6, 9, 11].includes(anz) ? belohnen('album-' + anz) : [];
    AB.text = 'Neues Netz! Du hast ' + anz + ' von 11. ' + neuText(neu);
    A.plopp = true; monsterXP(1);
  });
}
/* zeichne() während des Albums */
const spielZeichne = zeichne;
zeichne = function () { if (R && R.album) return albumZeichnen(); if (R && R.intro) return einfZeichnen(); spielZeichne(); };
function albumHinweis() {
  const n = albumNetze().length;
  AB.text = n < 4 ? 'Lege 4 Flächen in eine Reihe. Dann je eine oben und unten an.' : n < 7 ? 'Verschiebe bei 4 in einer Reihe die obere oder die untere Fläche.' : n < 10 ? 'Probiere 3 Flächen in einer Reihe.' : 'Probiere eine Treppe oder zwei Dreierreihen.';
  albumZeichnen();
}

/* ---------- Bedienung ---------- */
function klick(e) {
  const t = sel => e.target.closest(sel); let el;
  if ((el = t('[data-sprich]'))) { if (window.ZVorlesen) ZVorlesen.sprechen(el.dataset.sprich); return; }
  if ((el = t('[data-laut]'))) { if (R && window.ZVorlesen) ZVorlesen.sprechen(el.dataset.laut === 'frage' ? R.frageText : R.sagText); return; }
  if (rollKlick(e)) return;
  if (t('[data-rollen]')) { if (rollOffen()) rollSeite(); return; }
  if (t('[data-einf]')) return einfSeite(startseite);
  if (t('[data-einf-falten]')) return einfFalten();
  if (t('[data-weiter]')) { if (R) naechste(); return; }
  if (t('[data-hilfe]')) return hilfe();
  if ((el = t('[data-steuer]'))) return steuer(el.dataset.steuer);
  if ((el = t('[data-w]'))) { if (el.disabled) return; const w = el.getAttribute('data-w'); return R && R.album ? albumTipp(w) : tippe(w); }
  if ((el = t('[data-stufe]'))) { if (el.getAttribute('aria-disabled') !== 'true') start('h', +el.dataset.stufe); return; }
  if ((el = t('[data-album]'))) { if (el.getAttribute('aria-disabled') !== 'true') albumStarten(); return; }
  if (t('[data-album-zu]')) return startseite();
  if ((el = t('[data-fach]'))) { if (R && !R.busy) { const k = albumNetze()[+el.dataset.fach]; AB.f = ausSchluessel(k); albumAlt(); AB.zeigt = k; const M = netzObj(AB.f.slice(), 0); R.A.N = M; R.A.a = flach(M); R.A.yaw = 0; R.A.phase = 'schau'; albumZeichnen(); falteHin(R.A, 1, () => { R.A.phase = 'fertig'; R.A.dreh = R.A.regler = true; }); } return; }
  if (t('[data-neu]')) { if (R && !R.busy) { AB.f = [fl(0, 0)]; albumAlt(); albumZeichnen(); } return; }
  if (t('[data-falten]')) return albumFalten();
  if (t('[data-tippkn]')) { if (R && !R.busy) albumHinweis(); return; }
  if (t('[data-welt-los]')) { const w = weiterBei(); if (w) start(w.bereich, w.stufe); return; }
  if (t('[data-home]')) return startseite();
  if (t('[data-merk]')) return merkheft();
  if (t('[data-pass]')) return passSeite();
}
app.addEventListener('click', klick);
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-w],polygon[data-w]')) { e.preventDefault(); klick(e); } });
app.addEventListener('input', e => {
  if (!e.target.matches('.regler input') || !R || R.busy) return;
  const A = R.A, l = reihenfolge(A.N), v = e.target.value / 100;
  l.forEach((j, k) => A.a[j] = Math.max(0, Math.min(1, v * l.length - k)));
  const t = $('#tischfeld'); if (t) t.innerHTML = feld();
});
$('#abortBtn').addEventListener('click', () => {
  if (!R) return;
  const ende = () => { if (R) rundeEnde(true); };
  if (!window.ZMeldung) return ende();
  ZMeldung.frage({ titel: 'Runde beenden?', text: 'Die Aufgaben, die du schon gelöst hast, werden gespeichert.', ja: 'Ja, beenden' }).then(ja => { if (ja) ende(); });
});
startseite();
profil().then(ok => { if (ok) { austeilen(); neuZeichnen(); } });
(function einfuehrung() {
  const key = SPIEL_ID + '_einf:' + (kindJetzt().code || 'gast'), Z = window.ZEinfuehrung;
  (Z ? Z.laden(SPIEL_ID) : Promise.resolve()).then(() => {
    if (merke(key)) { if (Z) Z.merken(SPIEL_ID, 'spiel'); return; }
    if ((Z && Z.gesehen(SPIEL_ID, 'spiel')) || !window.ZMeldung || seite !== 'start') return;
    ZMeldung.einfuehrung({ titel: SPIEL_NAME, satz: 'Wir falten Würfel. Ich zeig dir, wie es geht.' }).then(w => { merke(key, '1'); if (Z) Z.merken(SPIEL_ID, 'spiel'); if (w === 'los') start('h', 1); });
  });
})();
$('#nochmalKopf').addEventListener('click', () => nochmal());
window.addEventListener('pagehide', () => melden(true));
