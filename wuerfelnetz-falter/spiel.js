/* Würfelnetz-Falter – Rahmen: Startseite, Stufen, Runde, Hilfe, Merkheft, Kistenfabrik */
'use strict';
const SPIEL_ID = 'wuerfelnetz', SPIEL_NAME = 'Würfelnetz-Falter', SPIEL_VERSION = '1.9.0';
const N = 5, UEBUNGEN = 2;
const st = (name, mk, merk) => ({ name, mk, merk });
const WELTEN = [
  { id: 'w1', name: 'Würfel verstehen', stufen: [
    st('Teile sammeln', (i, ue) => sammeln(WUERFEL, i, true), 'Ein Würfel hat 6 gleich große Quadrate.'),
    st('Klebestreifen', () => klebestreifen(WUERFEL), 'Das flache Bild einer aufgeklappten Kiste heißt Netz.'),
    st('Fläche für Fläche', i => zuklappen(WUERFEL, i), 'Zuerst die Wände hochklappen. Der Deckel kommt zum Schluss.'),
    st('Wohin kommt sie?', i => wohin(WUERFEL, i), 'Jede Fläche im Netz bekommt einen Platz: Boden, Deckel, vorn, hinten, links oder rechts.')] },
  { id: 'w2', name: 'Würfelnetze', stufen: [
    st('Prüfliste', i => pruefliste(false, i, FOLGE[i]), 'Ein Würfelnetz hat 6 Quadrate, keinen 2×2-Block und nichts liegt doppelt.'),
    st('Plätze verteilen', i => plaetze(wuerfelDims, i), 'Bei einem Netz gibt es jeden Platz genau einmal.'),
    st('Eine Fläche fehlt', i => fehlt(wuerfelDims, i), 'Oft gibt es mehrere richtige Stellen für eine Fläche.'),
    st('Versetzen', i => versetzen(wuerfelDims, i), 'Aus einem falschen Netz wird ein richtiges, wenn eine Fläche umzieht.'),
    st('Kundenauftrag', i => bauen({ dims: WUERFEL, vorgabe: i < 2 ? null : VORGABEN[(i + R.zahl) % VORGABEN.length], neu: i >= 4, frage: 'Bau ein Netz für den Würfel.', sag: 'Tippe auf die gestrichelten Stellen.' }), 'Es gibt 11 verschiedene Würfelnetze.')] },
  { id: 'w3', name: 'Gegenüber und nebeneinander', stufen: [
    st('Gegenüber am Würfel', i => gegenWuerfel(i), 'Jede Fläche hat 4 Nachbarn und 1 Gegenüber.'),
    st('Gegenüber im Netz', i => gegenNetz(i), 'In einer Reihe liegt eine Fläche dazwischen.'),
    st('Kanten, die sich treffen', i => kanten(i), 'Beim Falten treffen sich immer zwei Kanten.'),
    st('Bedruckte Kiste', i => bedruckt(i), 'Bilder druckt man auf das flache Netz. Oben heißt: weg vom Boden.')] },
  { id: 'q1', name: 'Quader verstehen', stufen: [
    st('Teile sammeln', i => quaderTeile(i), 'Ein Quader hat 6 Flächen, 8 Ecken und 12 Kanten.'),
    st('Gleiche Paare', i => gleichePaare(i), 'Gegenüberliegende Rechtecke sind gleich groß. Es gibt 3 Paare.'),
    st('Länge, Breite, Höhe', i => laengeBreiteHoehe(i), 'Ein Quader hat Länge, Breite und Höhe. Je 4 Kanten sind gleich lang.'),
    st('Klebestreifen', () => klebestreifen(quaderDims()), 'Auch ein Quader lässt sich zu einem Netz aufklappen.'),
    st('Fläche für Fläche', i => zuklappen(quaderDims(), i), 'Der Boden bleibt liegen, die Wände klappen hoch, der Deckel schließt.'),
    st('Wohin kommt sie?', i => wohin(quaderDims(), i), 'Gegenüber vom Boden liegt der Deckel. Er ist gleich groß.')] },
  { id: 'q2', name: 'Quadernetze', stufen: [
    st('Prüfliste', i => pruefliste(true, i, FOLGE_Q[i]), 'Ein Quadernetz hat 6 Rechtecke, 3 gleiche Paare und nichts liegt doppelt.'),
    st('Plätze verteilen', i => plaetze(quaderDims, i), 'Im Quadernetz liegen gleiche Rechtecke nie direkt an derselben Kante der Kiste.'),
    st('Ein Rechteck fehlt', i => fehlt(quaderDims, i), 'Beim Anlegen müssen die Kanten gleich lang sein.'),
    st('Rechteck versetzen', i => versetzen(quaderDims, i), 'Ein Rechteck kann an mehreren Stellen passen, wenn die Kante gleich lang ist.'),
    st('Kundenauftrag', i => quaderAuftrag(i), 'Aus Länge, Breite und Höhe folgen alle 6 Rechtecke.')] },
  { id: 'q3', name: 'Wie viel Karton?', stufen: [
    st('Kästchen zählen', i => kaestchen(i), 'Die Oberfläche ist so groß wie das ganze Netz.'),
    st('Fläche für Fläche', i => flaechenweise(i), 'Fläche eines Rechtecks = Länge · Breite. Alle 6 Flächen addieren.'),
    st('Paare nutzen', i => paarweise(i), 'Je zwei Flächen sind gleich: Fläche mal 2.'),
    st('Ohne Netz', i => ohneNetz(i), 'Oberfläche = 2 · L · B + 2 · L · H + 2 · B · H'),
    st('Reicht der Karton?', i => reicht(i), 'Erst die Oberfläche berechnen, dann vergleichen.')] }
];
/* Aufgabenfolge der Prüfliste (wird je Runde gemischt, die letzte bleibt „nur die letzte Frage“) */
let FOLGE = ['sechs', 'block', 'ueberlappt', 'anzahl', 'sechs'], FOLGE_Q = ['sechs', 'paare', 'ueberlappt', 'anzahl', 'sechs'];
function neueFolge() { const m = (l, rest) => mische(l).concat([Math.random() < .5 ? 'sechs' : rest]); FOLGE = m(['sechs', 'block', 'ueberlappt', 'anzahl'], 'ueberlappt'); FOLGE_Q = m(['sechs', 'paare', 'ueberlappt', 'anzahl'], 'ueberlappt'); }
function quaderAuftrag(i) {
  const d = quaderDims(), eigen = [[d[0], d[1]], [d[0], d[2]], [d[1], d[2]]].filter((p, n, l) => l.findIndex(q => groesse(fl(0, 0, ...q)) === groesse(fl(0, 0, ...p))) === n);
  let vorrat = eigen;
  if (i >= 2) { const falsch_ = []; const da = new Set(eigen.map(p => groesse(fl(0, 0, ...p))));
    mische([[d[0] + 1, d[1]], [d[0], d[2] + 1], [d[1] + 1, d[2]], [d[0], d[0]], [d[2], d[2]], [d[0] + 1, d[2]]]).forEach(p => { const g = groesse(fl(0, 0, ...p)); if (falsch_.length < 3 && !da.has(g)) { da.add(g); falsch_.push(p); } });
    vorrat = mische(eigen.concat(falsch_)); }
  return bauen({ dims: d, vorrat, mal: i < 2, frage: 'Bau das Netz: ' + d[0] + ' cm lang, ' + d[1] + ' cm breit, ' + d[2] + ' cm hoch.', sag: i < 2 ? 'Wähle ein Rechteck, dann die Stelle.' : 'Nimm nur die passenden Rechtecke.', gutGemacht: 'Super, die Kiste hat die richtigen Maße!' });
}
const BEREICHE = WELTEN.map(w => ({ id: w.id, name: w.name, stufen: w.stufen.map(s => s.name) }));
const welt = id => WELTEN.find(w => w.id === id);

const $ = s => document.querySelector(s), app = $('#app');
if (window.ZKopf && ZKopf.icon) { $('#gear').innerHTML = ZKopf.icon('zahnrad'); $('#abortBtn').innerHTML = ZKopf.icon('x') + '<span class="zr-weg">Beenden</span>'; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const merke = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return v === undefined ? '1' : null; } };

/* ---------- Spielkern, Einstellungen, Stufen ---------- */
const PE = window.PlattformEinstellungen || null;
let R = null, seite = 'start', aktWelt = 'w1';
const K = window.ZSpielkern ? ZSpielkern.start({ id: SPIEL_ID, name: SPIEL_NAME, version: SPIEL_VERSION,
  postausgangKey: c => SPIEL_ID + '_out_v1:' + c, nameKey: c => SPIEL_ID + '_name:' + c, vorgabeKey: c => SPIEL_ID + '_vg_v1:' + c,
  beiVorgabe: v => { if (window.ZStufen) ZStufen.vorgabe(v); neuZeichnen(); } })
  : { kind: () => ({ code: '', name: '' }), rundeMerken: () => false, peOptionen: x => x || {}, vorgabe: () => null };
const kindJetzt = () => K.kind();
if (PE) PE.init(K.peOptionen({ funktionen: { ton: false, musik: false } }));
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#gear') && PE) { e.preventDefault(); PE.oeffnen(); } });
const ZS = () => window.ZStufen || null;
function neuZeichnen() { if (R) return; if (seite === 'fabrik') fabrikSeite(); else if (seite === 'pass') passSeite(); else if (seite === 'stufen') stufenSeite(aktWelt); else if (seite === 'merk') merkheft(); else startseite(); }
if (ZS()) { ZStufen.init({ spiel: SPIEL_ID, kind: kindJetzt, bereiche: BEREICHE, beiAenderung: neuZeichnen }); ZStufen.vorgabe(K.vorgabe()); ZStufen.laden(); }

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
function kopf(seitenName, imSpiel) { R = null; if (window.ZEinfuehrung) ZEinfuehrung.aus(); seite = seitenName; $('#abortBtn').hidden = !imSpiel; $('#nochmalKopf').hidden = true; $('#info').hidden = true; $('#balken').style.width = '0'; }
const geschafft = (b, s) => !!ZS() && ['geschafft', 'sicher'].includes(ZS().zustand(b, s));
const weiterBei = () => { try { return ZS() ? ZS().empfehlung() : null; } catch (e) { return null; } };
const HIER = '<em class="hier">Hier weiter</em>';
const testkind = () => { try { return !!(window.ZTest && ZTest.jetzt()); } catch (e) { return false; } };
const fabrikOffen = () => geschafft('w1', 4) || geschafft('w2', 5) || testkind();

/* ---------- Startseite ---------- */
const SCHLOSS = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const ic = i => '<svg viewBox="0 0 80 100" width="72" height="90" aria-hidden="true" stroke="#a8784a" stroke-width="1.5" stroke-linejoin="round">' + i + '</svg>';
const q = (x, y, w, h, f) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (f || '#e0b380') + '"/>';
const BILD = [
  ic('<path d="M10 36L40 22L70 36L40 50Z" fill="#eabd85"/><path d="M10 36L40 50V84L10 70Z" fill="#cd9a63"/><path d="M70 36L40 50V84L70 70Z" fill="#b67f4e"/>'),
  ic([q(30, 10, 20, 20), q(10, 30, 20, 20), q(30, 30, 20, 20), q(50, 30, 20, 20), q(30, 50, 20, 20), q(30, 70, 20, 20)].join('')),
  ic('<path d="M8 40L30 30L52 40L30 50Z" fill="#8fbac0"/><path d="M8 40L30 50V78L8 68Z" fill="#83aab3"/><path d="M52 40L30 50V78L52 68Z" fill="#c4915e"/><path d="M58 30L74 22V48L58 56Z" fill="#a9c8cb"/>'),
  ic('<path d="M6 44L48 26L74 38L32 56Z" fill="#eabd85"/><path d="M6 44L32 56V80L6 68Z" fill="#cd9a63"/><path d="M74 38L32 56V80L74 62Z" fill="#b67f4e"/>'),
  ic([q(24, 4, 32, 20), q(10, 24, 14, 26), q(24, 24, 32, 26), q(56, 24, 14, 26), q(24, 50, 32, 20), q(24, 70, 32, 26)].join('')),
  ic(q(18, 18, 46, 50, '#eec28a') + '<path d="M10 80L66 56L72 68L16 92Z" fill="#8fa9ad"/>')];
function karte(i) {
  const w = WELTEN[i], offen = !ZS() || ZS().bereichOffen(w.id);
  const e = weiterBei(), hier = offen && e && e.bereich === w.id;
  return '<button class="karte bk' + (hier ? ' dran' : '') + '" data-bereich="' + w.id + '"' + (offen ? '' : ' aria-disabled="true"') + '>' + (hier ? HIER : '') + '<span class="pic">' + BILD[i] + '</span><span><b>' + w.name + '</b>'
    + (offen ? '<span class="punkte" aria-label="Stufen">' + w.stufen.map((s, n) => '<i class="' + (ZS() ? ZS().klasse(w.id, n + 1) : '') + '"></i>').join('') + '</span>' : '<span class="bald" style="display:block">' + SCHLOSS + ' Noch gesperrt</span>') + '</span></button>';
}
/* Welt-Startseite „Fabrikgelände“ (plattform/weltstart.js, 1.3.0, 26.12.2026): links drei Würfel-Hallen, in der Mitte die Kistenfabrik,
   rechts drei Quader-Hallen. Auf jedem Schild der Bereich und je Stufe ein Kästchen. Ohne Baustein bleibt die alte Startseite. */
const WELT_FELD = { w1: [43, 519, 130, 62], w2: [229, 519, 129, 62], w3: [415, 519, 127, 62], fabrik: [623, 467, 291, 66], q1: [998, 519, 128, 62], q2: [1181, 519, 129, 62], q3: [1365, 519, 131, 62] };
/* Graue Ausschnitte der Hallen und der Fabrik (bilder/grau/) – gesperrt = grau (1.7.0) */
const WELT_GRAU = {'w1': ['bilder/grau/fabrik-w1.webp', 19, 459, 179, 359], 'w2': ['bilder/grau/fabrik-w2.webp', 207, 459, 177, 359], 'w3': ['bilder/grau/fabrik-w3.webp', 393, 459, 171, 359], 'q1': ['bilder/grau/fabrik-q1.webp', 975, 459, 175, 359], 'q2': ['bilder/grau/fabrik-q2.webp', 1157, 459, 175, 359], 'q3': ['bilder/grau/fabrik-q3.webp', 1339, 459, 183, 359], 'fabrik': ['bilder/grau/fabrik-fabrik.webp', 565, 261, 409, 565]};
const WELT_TITEL = { w1: 'Würfel verstehen', w2: 'Würfelnetze', w3: 'Gegenüber', q1: 'Quader verstehen', q2: 'Quadernetze', q3: 'Wie viel Karton?' };
function weltStart() {
  const zs = ZS(), e = weiterBei(), auf = fabrikOffen();
  let vg = null; try { vg = K.vorgabe ? K.vorgabe() : null; } catch (x) { /* */ }
  const erl = !testkind() && vg && Array.isArray(vg.bereiche) && vg.bereiche.length ? vg.bereiche : null;
  const sichtbar = WELTEN.filter(w => !erl || erl.includes(w.id));
  const orte = sichtbar.map((w, i) => {
    const f = WELT_FELD[w.id], offen = !zs || zs.bereichOffen(w.id), vor = sichtbar[i - 1];
    const zuText = vor ? 'Schaffe zuerst „' + vor.name + '“.' : 'Noch gesperrt.';
    return { x: f[0], y: f[1], w: f[2], h: f[3], grau: WELT_GRAU[w.id], titel: WELT_TITEL[w.id] || w.name, name: w.name, zu: !offen, zuText,
      stufen: w.stufen.map((s, n) => zs ? zs.zustand(w.id, n + 1) : 'offen'),
      attrs: offen ? 'data-bereich="' + w.id + '"' : 'data-zw-zu="' + esc(zuText) + '"' };
  });
  const ff = WELT_FELD.fabrik, fzu = 'Schaffe zuerst „Würfel verstehen“, Stufe 4.';
  orte.push({ x: ff[0], y: ff[1], w: ff[2], h: ff[3], grau: WELT_GRAU.fabrik, titel: 'Kistenfabrik', name: 'Deine Kistenfabrik', zu: !auf, zuText: fzu,
    unter: auf ? 'Aufträge bauen, Würfel-Coins verdienen' : '', attrs: auf ? 'data-fabrik' : 'data-zw-zu="' + esc(fzu) + '"' });
  const ew = e && welt(e.bereich), st = ew && ew.stufen[e.stufe - 1];
  const tipp = { monster: monsterMitHelm(),
    text: ew ? 'Weiter geht\'s mit <b>' + esc(ew.name) + ' · ' + esc(st ? st.name : 'Stufe ' + e.stufe) + '</b><small>Tippe auf eine Halle oder auf „Los geht\'s“.</small>' : '<b>Wähle eine Halle.</b>',
    knopf: ew ? { text: 'Los geht\'s', attrs: 'data-welt-los' } : null };
  app.innerHTML = ZWelt.html({ bild: 'bilder/fabrik.webp', breite: 1536, hoehe: 1024, himmel: '#9ecffc', boden: '#c9c7ce', orte, tipp, schrift: 0.8, tippBoden: true,
    knoepfe: '<button class="zw-einf" data-merk type="button">📒 Merkheft</button>' });
}
function startseite() {
  kopf('start');
  if (window.ZWelt) return weltStart();
  const auf = fabrikOffen();
  app.innerHTML = '<div class="start"><section><h2>Würfel</h2>' + [0, 1, 2].map(karte).join('') + '</section><section class="q"><h2>Quader</h2>' + [3, 4, 5].map(karte).join('')
    + '</section><section class="karte fabrik' + (auf ? ' auf' : '') + '" data-fabrik role="button" tabindex="0"' + (auf ? '' : ' aria-disabled="true"') + '><h2>Deine Kistenfabrik</h2><div class="raum"><img class="r" src="bilder/fabrik-raum.webp" alt=""><img class="m" src="bilder/faltmaschine.webp" alt="Faltmaschine"></div>'
    + '<p class="bald">' + (auf ? 'Aufträge bauen und Würfel-Coins verdienen' : SCHLOSS + ' Schaffe zuerst „Würfel verstehen“, Stufe 4') + '</p>' + (auf ? '<span class="kn blau start-fabrik">Zur Fabrik</span>' : '')
    + '<div class="gross-mon">' + monsterMitHelm() + '</div></section></div><p class="unter"><button class="kn" data-merk>📒 Merkheft</button></p>';
}
function stufenSeite(id) {
  const w = welt(id || aktWelt); aktWelt = w.id; kopf('stufen');
  app.innerHTML = '<p><button class="karte zurueck" data-home>← Zurück</button></p><h2>' + w.name + '</h2><div class="stufen">' + w.stufen.map((x, i) => { const s = i + 1, offen = !ZS() || ZS().offen(w.id, s);
    const e = weiterBei(), hier = offen && e && e.bereich === w.id && e.stufe === s;
    return '<button class="karte stufe ' + (ZS() ? ZS().klasse(w.id, s) : '') + (hier ? ' dran' : '') + '" data-stufe="' + s + '"' + (offen ? '' : ' aria-disabled="true"') + '>' + (hier ? HIER : '') + '<span>Stufe ' + s + '</span><b>' + x.name + '</b>' + (ZS() ? ZS().markeHTML(w.id, s) : '') + '</button>'; }).join('')
    + '</div>' + (ZS() ? ZS().legendeHTML() : '');
}
/* ---------- Merkheft: ein Satz je Stufe, sichtbar sobald sie geschafft ist ---------- */
const gemerkt = (b, s) => geschafft(b, s) || !!merke(SPIEL_ID + '_merk:' + (kindJetzt().code || 'gast') + ':' + b + '-' + s);
const lautKnopf = text => '<button class="laut" type="button" data-sprich="' + esc(text) + '" aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button>';
function merkheft() {
  kopf('merk');
  app.innerHTML = '<p><button class="karte zurueck" data-home>← Zurück</button></p><h2>📒 Merkheft</h2>' + WELTEN.map(w => {
    const l = w.stufen.map((s, i) => gemerkt(w.id, i + 1) ? '<li class="karte"><span><b>' + s.name + '</b><br>' + s.merk + '</span>' + lautKnopf(s.merk) + '</li>' : '').join('');
    return l ? '<h3>' + w.name + '</h3><ul class="merk">' + l + '</ul>' : '';
  }).join('') + (WELTEN.some(w => w.stufen.some((s, i) => gemerkt(w.id, i + 1))) ? '' : '<p class="karte frage">Noch leer. Spiel eine Stufe!</p>');
}

/* ---------- Runde ---------- */
function rundeStarten(b, s, mitUebung) {
  const u = mitUebung ? UEBUNGEN : 0;
  neueFolge();
  R = { b, s, u, n: N, i: 0, zahl: Math.floor(Math.random() * 3), richtig: 0, falsch: 0, hilfe: 0, liste: [], t0: Date.now() };
  $('#abortBtn').hidden = false; $('#nochmalKopf').hidden = false; neueAufgabe();
}
const uebKey = (b, s) => SPIEL_ID + '_ueb' + b + '-' + s + ':' + (kindJetzt().code || 'gast');
/* Nur beim ersten Mal (27.12.2026): Merker in der Cloud (plattform/einfuehrung.js), alter Gerätemerker zählt mit.
   Schon gespielte Stufen bekommen keine Übung mehr. Fünf Quader-Stufen wiederholen eine Würfel-Stufe: dort kommt ein Satz statt der Übung. */
const WN_SATZ = { 'q1-4': 'Wie beim Würfel: Auch ein Quader lässt sich aufklappen.',
  'q1-5': 'Wie beim Würfel: Der Boden bleibt liegen, die Wände klappen hoch, der Deckel kommt zum Schluss.',
  'q1-6': 'Wie beim Würfel. Neu: Gegenüber vom Boden liegt der Deckel. Er ist gleich groß.',
  'q2-2': 'Wie beim Würfelnetz: Jeden Platz gibt es genau einmal.',
  'q2-4': 'Wie beim Würfelnetz. Achte darauf, dass die Kanten gleich lang sind.' };
let wnSatz = false;
function wnSatzZeigen(text) { const Z = window.ZEinfuehrung; if (!Z) return; wnSatz = true; Z.satz(text, () => { wnSatz = false; }); }
const ueMerken = (b, s) => { merke(uebKey(b, s), '1'); if (window.ZEinfuehrung) ZEinfuehrung.merken(SPIEL_ID, 'uebung-' + b + '-' + s); };
function wnGespielt(b, s) { try { return !!(ZS() && ZS().info && ((ZS().info(b, s) || {}).runden || 0) > 0); } catch (e) { return false; } }
function ersteMal(b, s) {
  const Z = window.ZEinfuehrung, k = 'uebung-' + b + '-' + s;
  if (merke(uebKey(b, s))) { if (Z) Z.merken(SPIEL_ID, k); return false; }
  return Z ? Z.erstesMal(SPIEL_ID, k, wnGespielt(b, s)) : true;
}
function start(b, s) {
  const los = () => {
    const satz = WN_SATZ[b + '-' + s], neu = ersteMal(b, s);
    if (satz) { rundeStarten(b, s, false); if (neu) { ueMerken(b, s); wnSatzZeigen(satz); } return; }
    rundeStarten(b, s, neu);
  };
  if (window.ZEinfuehrung) ZEinfuehrung.laden(SPIEL_ID).then(los); else los();
}
/* „Zeig's mir nochmal“ (Knopf und Hilfe nach 3 Fehlern): Satz-Stufen zeigen den Satz, sonst wird die aktuelle Aufgabe zur geführten Übung */
function nochmal() {
  if (!R || R.fabrik || R.busy || uebt()) return;
  const satz = WN_SATZ[R.b + '-' + R.s]; if (satz) return wnSatzZeigen(satz);
  R.nochmal = true; neueAufgabe();
}
const uebt = () => !!R && (R.i < R.u || !!R.nochmal);
const zeigeLoesung = () => R.h >= 2 || (uebt() && (R.i === 0 || R.nochmal || R.fehler > 0));
function neueAufgabe() {
  Object.assign(R, { fehler: 0, h: 0, hmax: 0, wrong: null, note: '', lob: '', busy: false, tags: [], zeigen: (R.i < R.u && R.i === 0) || !!R.nochmal });
  R.A = R.fabrik ? R.auftraege[R.i].mk() : welt(R.b).stufen[R.s - 1].mk(R.i < R.u || R.nochmal ? 0 : R.i - R.u, uebt());
  zeichne(); window.scrollTo(0, 0);
}
function zeichne() {
  if (!R || !R.A) return;
  const A = R.A; R.zeigen = zeigeLoesung();
  const v = A.view(), fertig_ = A.phase === 'fertig';
  $('#info').hidden = false;
  $('#info').textContent = R.fabrik ? 'Auftrag ' + (R.i + 1) + ' von ' + R.n : R.nochmal ? 'Übung' : uebt() ? 'Übung ' + (R.i + 1) + ' von ' + R.u : 'Stufe ' + R.s + ' · ' + (R.i - R.u + 1) + '/' + N;
  $('#balken').style.width = Math.round(Math.max(0, R.i - R.u) / R.n * 100) + '%';
  const sag = fertig_ ? R.lob : R.note || (R.h === 1 ? v.tipp : R.h === 2 ? v.tipp + ' Schau auf das Gelbe.' : '');
  const auftrag = fertig_ ? '' : v.sag;
  R.frageText = v.q + ' ' + auftrag; R.sagText = sag;
  const letzte = R.i + 1 >= R.u + R.n;
  app.innerHTML = '<div class="karte frage oben"><div><span class="q">' + v.q + '</span>' + (auftrag ? '<span class="auftrag">' + auftrag + '</span>' : '') + '</div><button class="laut" type="button" data-laut="frage" aria-label="Aufgabe vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div><div class="flaechen"><div class="bank"><b>' + (R.fabrik ? 'Deine Fabrik' : 'Deine Werkbank') + '</b>' + v.bank + (uebt() ? '<span class="uebung">Übung</span>' : '') + '</div>'
    + '<div class="karte fenster' + (R.fabrik ? ' halle' + (fabrikStand().bau > 0 ? ' blau' : '') : '') + (A.plopp ? ' plopp' : '') + '">' + (R.fabrik ? '<img class="maschine" src="bilder/' + maschinenBild() + '" alt=""' + (R.busy && !ruhig() ? ' style="transform:rotate(' + (Math.sin(performance.now() / 55) * 5).toFixed(1) + 'deg)"' : '') + '>' : '') + (v.fen || '') + (v.kn ? '<div class="knopfreihe">' + v.kn + '</div>' : '') + '</div></div>'
    + '<div class="unten"><div class="mon">' + monsterMitHelm() + '</div><div class="karte sag' + (sag ? '' : ' still') + '" role="status"><span>' + sag + '</span><button class="laut" type="button" data-laut aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button></div>'
    + (fertig_ ? '<button class="kn blau" data-weiter>' + (letzte ? 'Ergebnis ansehen' : R.fabrik ? 'Nächster Auftrag' : 'Nächste Aufgabe') + '</button>' : '<button class="kn" data-hilfe>Hilfe</button>') + '</div>';
  A.plopp = false;
  if (R.zeigen && !fertig_ && v.ziel) app.querySelectorAll('[data-w="' + v.ziel + '"]').forEach(e => e.classList.add('zeig'));
  uebungGuide(v, auftrag, sag, fertig_, letzte);
}
/* Einführung mit dem eigenen Monster (1.8.0): In der 1. Übungsaufgabe einer Stufe führt das Monster wie im Kontospiel
   (gemeinsamer Baustein plattform/einfuehrung.js). Die 2. Übungsaufgabe macht das Kind allein. */
function uebungGuide(v, auftrag, sag, fertig_, letzte) {
  const Z = window.ZEinfuehrung; if (!Z) return;
  if (!R || R.fabrik || !uebt() || (R.i !== 0 && !R.nochmal)) { if (!wnSatz) Z.aus(); return; }
  const knopf = letzte ? 'Ergebnis ansehen' : 'Nächste Aufgabe';
  Z.zeigen({ id: 'wn' + R.b + R.s + (fertig_ ? 'f' : (auftrag || '')), text: fertig_ ? (R.lob || 'Gut gemacht!') : v.q, tun: fertig_ ? 'Tippe auf „' + knopf + '“.' : auftrag,
    ziel: () => fertig_ ? app.querySelector('[data-weiter]') : app.querySelector('.zeig') || app.querySelector('.fenster'),
    beiSkip: () => { if (R.nochmal) { R.nochmal = false; return neueAufgabe(); } ueMerken(R.b, R.s); R.i = R.u; neueAufgabe(); },
    meiden: [['#app .frage', 30], ['#app .bank', 25], ['#app .knopfreihe', 40], ['#app [data-hilfe]', 20]], sprechen: t => t });
  Z.fehler(!fertig_ && sag ? sag : '', R.note ? '' : 'hinweis');
}
/* ---------- Schritte ---------- */
const ruhig = () => document.documentElement.getAttribute('data-pe-bewegung') === 'wenig' || matchMedia('(prefers-reduced-motion: reduce)').matches;
function animiere(dauer, schritt, ende) {
  const r = R, A = R.A; R.busy = true; const t0 = performance.now(); if (ruhig()) dauer = 1;
  const lauf = t => { if (R !== r || R.A !== A) return; const k = Math.max(0, Math.min(1, (t - t0) / dauer)); schritt(k * k * (3 - 2 * k)); zeichne(); if (k < 1) requestAnimationFrame(lauf); else { R.busy = false; if (ende) ende(); zeichne(); } };
  requestAnimationFrame(lauf);
}
function weiter() { R.note = ''; R.h = 0; R.wrong = null; }
function fertig(lob) { if (!uebt() && !R.fabrik && window.ZEinfuehrung) ZEinfuehrung.antwort(true); R.A.phase = 'fertig'; R.lob = lob; R.note = ''; R.h = 0; R.wrong = null; zeichne(); }
function falsch(w, satz, tag, ohneZaehlen) { if (!ohneZaehlen) R.fehler++; if (!ohneZaehlen && !uebt() && !R.fabrik && window.ZEinfuehrung) setTimeout(() => ZEinfuehrung.antwort(false, nochmal), 0); if (tag && !R.tags.includes(tag)) R.tags.push(tag); R.wrong = w; R.note = satz; zeichne(); }
function tippe(w) {
  if (!R || R.busy || R.A.phase === 'fertig') return;
  R.A.tap(w, app.querySelector('[data-w="' + w + '"]'));
}
function hilfe() {
  if (!R || R.busy || R.A.phase === 'fertig') return;
  R.h = Math.min(3, R.h + 1); R.hmax = Math.max(R.hmax, R.h); R.note = ''; R.zeigen = zeigeLoesung();
  if (R.h === 3) {   // Hilfe 3 macht den Schritt vor
    R.h = 0; R.zeigen = true; const v = R.A.view(), w = v.tippe ? v.tippe() : v.ziel;
    if (w) return tippe(w);
  }
  zeichne();
}
function naechste() {
  if (R.nochmal) { R.nochmal = false; return neueAufgabe(); }
  if (!uebt()) {
    const ok = R.fehler === 0 && R.hmax < 2; if (ok) R.richtig++; else R.falsch++; if (R.hmax >= 2) R.hilfe++;
    R.liste.push({ i: R.i - R.u + 1, ok: ok ? 1 : 0, v: R.fehler + 1, h: R.hmax, d: R.tags.slice() });
  }
  const coins = R.fabrik ? (R.fehler === 0 && R.hmax < 2 ? LOHN.gut : LOHN.sonst) : 0; if (R.fabrik) R.lohn += coins;
  R.i++;
  if (R.u && R.i === R.u) ueMerken(R.b, R.s);
  if (R.i >= R.u + R.n) return R.fabrik ? schichtEnde(false) : rundeEnde(false);
  neueAufgabe();
}
function melden(abgebrochen) {
  if (!R || R.gemeldet || !R.liste.length) return; R.gemeldet = true;
  K.rundeMerken({ c: R.richtig, f: R.falsch, z: { bereich: R.fabrik ? 'fabrik' : R.b, stufe: R.fabrik ? 0 : R.s, anzahl: R.n, gespielt: R.liste.length, hilfe: R.hilfe, abgebrochen: abgebrochen ? 1 : 0, dauer: Math.round((Date.now() - R.t0) / 1000), liste: R.liste } });
}
const monsterXP = n => { try { if (K.monsterXP) K.monsterXP(n); } catch (e) { /* */ } };
function rundeEnde(abgebrochen) {
  const r = R;
  if (abgebrochen) { melden(true); return stufenSeite(r.b); }
  const zr = ZS() ? ZS().runde(r.b, r.s, { richtig: r.richtig, gesamt: N, mitHilfe: r.hilfe }) : null;
  melden(false);
  merke(SPIEL_ID + '_merk:' + (kindJetzt().code || 'gast') + ':' + r.b + '-' + r.s, '1');
  const neu = passPruefen();
  stufenSeite(r.b); $('#balken').style.width = '100%';
  if (window.ZEndseite) {
    const nx = zr && zr.neuOffen ? zr.neuOffen : r.s < welt(r.b).stufen.length && ZS() && ZS().offen(r.b, r.s + 1) ? { bereich: r.b, stufe: r.s + 1 } : null;
    const nochmal = { text: 'Nochmal üben', aktion: () => rundeStarten(r.b, r.s, false) }, zu = { text: 'Zu den Stufen', aktion: () => stufenSeite(r.b) };
    const satz = r.b === 'q3' ? null : r.richtig === N ? 'Alles richtig! Das hast du toll gemacht.' : r.richtig >= N - 1 ? 'Fast alles richtig. Weiter so!' : null;
    ZEndseite.zeigen({ richtig: r.richtig, gesamt: N, name: kindJetzt().name, satz,
      knoepfe: nx ? [{ text: 'Nächste Stufe', aktion: () => { aktWelt = nx.bereich; stufenSeite(nx.bereich); start(nx.bereich, nx.stufe); } }, nochmal, zu] : [nochmal, zu, { text: '📒 Merkheft', aktion: merkheft }],
      hinweis: zr && zr.text || neu.length ? { text: [zr && zr.text, neuText(neu)].filter(Boolean).join(' '), art: neu.length || zr.neuOffen ? 'neu' : zr.nachher } : null });
    monsterXP(r.richtig);
  }
}

/* ---------- Kistenfabrik: 5 Aufträge = 1 Schicht ---------- */
const KUNDEN = ['Frau Kaya', 'Herr Sommer', 'Die Bäckerei', 'Der Spielzeugladen', 'Frau Lindner', 'Der Blumenladen', 'Herr Nowak'];
function auftragsArten() {
  const t = testkind(), l = [];
  const frei = k => k + ' braucht eine Würfelkiste.';
  l.push({ mk: k => bauen({ dims: WUERFEL, frage: frei(k), sag: 'Bau das Netz. Die Maschine faltet es.', gutGemacht: 'Die Kiste ist fertig zum Liefern!' }) });
  l.push({ mk: k => bauen({ dims: WUERFEL, vorgabe: zufall(VORGABEN), frage: frei(k), sag: 'Der Kunde wünscht:', gutGemacht: 'Genau so wollte es der Kunde!' }) });
  if (geschafft('w3', 4) || t) l.push({ mk: () => bedruckt(0, true) });
  if (geschafft('q2', 5) || t) l.push({ mk: () => quaderAuftrag(1) }, { mk: () => quaderAuftrag(4) });
  if (geschafft('q3', 2) || t) l.push({ mk: () => reicht(2) });
  return l;
}
function mitKunde(A, k) {
  const view = A.view; A.view = () => { const v = view(); if (A.phase !== 'fertig' && !v.q.includes(k)) v.q = '<small class="kundenname">Auftrag von: ' + k + '</small>' + v.q; return v; };
  return A;
}
function schichtStarten() {
  let arten = mische(auftragsArten()); while (arten.length < 5) arten = arten.concat(mische(auftragsArten()));
  const kunden = mische(KUNDEN);
  R = { fabrik: true, b: 'fabrik', s: 0, u: 0, n: 5, i: 0, zahl: 0, lohn: 0, richtig: 0, falsch: 0, hilfe: 0, liste: [], t0: Date.now(), auftraege: arten.slice(0, 5).map((a, i) => ({ mk: () => mitKunde(a.mk(kunden[i]), kunden[i]) })) };
  $('#abortBtn').hidden = false; neueAufgabe();
}
async function lohnZahlen(n) {
  const code = kindJetzt().code, M = window.MonsterProfil; if (!n || !code || !M) return false;
  try { const s = M.stand && M.stand(); if (!s || s.code !== code) await M.start(code, SPIEL_ID); } catch (e) { /* offline: Stand auf dem Gerät */ }
  try { return !!M.geld('wuerfel', n, 'Schicht in der Kistenfabrik'); } catch (e) { return false; }
}
function schichtEnde(abgebrochen) {
  const r = R; melden(abgebrochen);
  let neu = [];
  if (!abgebrochen) { const st = fabrikStand(); st.sch++; fabrikSpeichern(st); neu = passPruefen(); }
  if (r.lohn) lohnZahlen(r.lohn);   // fertige Aufträge werden auch beim Abbrechen bezahlt
  fabrikSeite();
  if (abgebrochen) return;
  $('#balken').style.width = '100%';
  if (window.ZEndseite) {
    ZEndseite.zeigen({ richtig: r.richtig, gesamt: r.n, name: kindJetzt().name,
      knoepfe: [{ text: 'Neue Schicht', aktion: schichtStarten }, { text: 'Zur Fabrik', aktion: fabrikSeite }],
      hinweis: kindJetzt().code ? { text: ['Dein Lohn: ' + r.lohn + ' Würfel-Coins.', neuText(neu)].filter(Boolean).join(' '), art: 'neu' } : null });
    monsterXP(r.richtig);
  }
}

/* ---------- Fabrik-Seite: Ausbau (feste Plätze, reine Optik) und Fabrik-Pass (Ausrüstung fürs Monster) ----------
   Gespeichert im Monster-Profil unter pass/wuerfelnetz = { bau: Zahl der gekauften Ausbauten, sch: beendete Schichten }.
   Ohne Anmeldung nur auf dem Gerät. Pass-Punkte = geschaffte Stufen + beendete Schichten. */
const LOHN = { gut: 10, sonst: 4 }, JE_TEIL = 3;
const BAU = [   // Reihenfolge = Kauf-Reihenfolge (gezeichnet in fabrik-raum.js)
  { n: 'Neue Wandfarbe', preis: 40 },
  { n: 'Kistenregal', preis: 60, bild: 'regal' },
  { n: 'Förderband', preis: 80, bild: 'foerderband' },
  { n: 'Neue Faltmaschine', preis: 100, bild: 'maschine-neu' },
  { n: 'Gabelstapler', preis: 120, bild: 'stapler' },
  { n: 'Lieferwagen', preis: 150, bild: 'lieferwagen' }];
const MP = () => window.MonsterProfil || null;
async function profil() {
  const code = kindJetzt().code, M = MP(); if (!code || !M) return false;
  try { const s = M.stand && M.stand(); if (!s || s.code !== code) await M.start(code, SPIEL_ID); } catch (e) { /* offline: Stand auf dem Gerät */ }
  return true;
}
const angemeldet = () => !!(kindJetzt().code && MP());
const fabKey = () => SPIEL_ID + '_fabrik:' + (kindJetzt().code || 'gast');
function fabrikStand() {
  let v = null;
  try { if (angemeldet()) v = MP().passLesen(SPIEL_ID); } catch (e) { /* */ }
  let g = null; try { g = JSON.parse(merke(fabKey()) || 'null'); } catch (e) { /* */ }
  const zahl = k => Math.max(0, +(v && v[k]) || 0, +(g && g[k]) || 0);   // nie zurückfallen: höherer Stand zählt
  return { bau: Math.min(BAU.length, zahl('bau')), sch: zahl('sch') };
}
function fabrikSpeichern(st) {
  merke(fabKey(), JSON.stringify(st));
  try { if (angemeldet()) MP().passSchreiben(SPIEL_ID, st); } catch (e) { /* */ }
}
const maschinenBild = () => fabrikStand().bau > 3 ? 'maschine-neu.webp' : 'faltmaschine.webp';
const coinsJetzt = () => { try { return angemeldet() ? MP().geldVon('wuerfel') : 0; } catch (e) { return 0; } };
const muenzBild = n => (window.ZMuenzen ? ZMuenzen.muenze('wuerfel', n, '') : '');
/* Pass */
const passTeile = () => (window.WUERFEL_MONSTER ? WUERFEL_MONSTER.list() : []).map(a => ({ s: a[0], k: a[1], n: a[2], id: a[0] + ':' + a[1] }));
const passPunkte = () => WELTEN.reduce((n, w) => n + w.stufen.filter((s, i) => geschafft(w.id, i + 1)).length, 0) + fabrikStand().sch;
const passAnzahl = () => Math.min(passTeile().length, Math.floor(passPunkte() / JE_TEIL));
function passPruefen() {   // gibt alle fälligen Teile ins Monster-Profil, meldet die neuen
  if (!angemeldet()) return [];
  const neu = [];
  passTeile().slice(0, passAnzahl()).forEach(t => { try { if (!MP().besitzt(t.id)) { MP().gib(t.id, 'Fabrik-Pass'); if (MP().besitzt(t.id)) neu.push(t.n); } } catch (e) { /* weiter */ } });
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
function szeneHTML(bau) {
  const vn = String(kindJetzt().name || '').trim().split(' ')[0];
  const name = vn ? vn + (/[sßxz]$/i.test(vn) ? '’' : 's') + ' Kistenfabrik' : 'Kistenfabrik';
  const alt = 'Deine Kistenfabrik am Hafen' + (bau ? ', gekauft: ' + BAU.slice(0, bau).map(b => b.n).join(', ') : '');
  return '<div class="szene">' + (window.FabrikSzene ? FabrikSzene.svg(bau, name, alt) : '') + '</div>';
}
function fabrikSeite() {   // wie „Deine Pizzeria“: Bild über die ganze Seite, Knöpfe darunter
  kopf('fabrik');
  const st = fabrikStand(), nx = BAU[st.bau], geld = coinsJetzt(), teile = passTeile(), hat = passAnzahl(), naechstes = teile[hat];
  let bau;
  if (!nx) bau = '<button class="kn fab-k" type="button" disabled><b>Alles ausgebaut ✓</b><small>Deine Fabrik ist fertig.</small></button>';
  else {
    const info = !angemeldet() ? 'Melde dich an' : geld < nx.preis ? 'dir fehlen ' + (nx.preis - geld) : 'jetzt kaufen';
    bau = '<button class="kn fab-k" type="button" data-bauen' + (angemeldet() && geld >= nx.preis ? '' : ' disabled') + '><b>Ausbau: ' + nx.n + '</b><small>' + muenzBild(20) + nx.preis + ' Würfel-Coins · ' + info + '</small></button>';
  }
  const rest = JE_TEIL * (hat + 1) - passPunkte();
  const pass = '<button class="kn fab-k" type="button" data-pass><b>Fabrik-Pass</b><small>' + (naechstes ? naechstes.n + ': noch ' + rest + (rest === 1 ? ' Punkt' : ' Punkte') : 'Du hast alle Teile!') + '</small></button>';
  app.innerHTML = '<div class="fabseite"><div class="fab-kopf"><button class="karte zurueck" data-home>← Zurück</button><h2>Deine Kistenfabrik</h2><span class="boerse" aria-label="Deine Würfel-Coins">' + muenzBild(32) + (angemeldet() ? (geld >= 999999 ? '∞' : geld) : 0) + '</span></div>'
    + szeneHTML(st.bau)
    + '<div class="fab-fuss"><button class="kn blau fab-start" type="button" data-schicht>Schicht starten</button>' + bau + pass + '</div></div>';
}
function passSeite() {
  kopf('pass');
  const hat = passAnzahl(), p = passPunkte();
  app.innerHTML = '<p><button class="karte zurueck" data-fabrik>← Zur Fabrik</button></p><h2>Fabrik-Pass</h2><p class="karte frage">Jede geschaffte Stufe und jede Schicht gibt 1 Punkt. Alle ' + JE_TEIL + ' Punkte gibt es ein Teil für dein Monster. Du hast ' + p + (p === 1 ? ' Punkt.' : ' Punkte.') + '</p>'
    + '<ul class="paesse">' + passTeile().map((t, i) => '<li class="karte' + (i < hat ? '' : ' zu') + '"><div class="bild">' + teilBild(t) + '</div>' + t.n + '<small>' + (i < hat ? '✓ geschafft' : JE_TEIL * (i + 1) + ' Punkte') + '</small></li>').join('') + '</ul>';
  window.scrollTo(0, 0);
}
let baut = false;
async function ausbauen() {
  const st = fabrikStand(), nx = BAU[st.bau]; if (!nx || baut || !angemeldet() || coinsJetzt() < nx.preis) return;
  baut = true;
  try {
    const ja = window.ZMeldung ? await ZMeldung.frage({ titel: nx.n + ' kaufen?', text: 'Das kostet ' + nx.preis + ' Würfel-Coins.', ja: 'Ja, kaufen', nein: 'Nein' }) : true;
    if (!ja || seite !== 'fabrik') return;
    await profil();
    const jetzt = fabrikStand(); if (jetzt.bau !== st.bau || !MP().ausgeben('wuerfel', nx.preis, 'Fabrik: ' + nx.n)) return;
    fabrikSpeichern({ bau: jetzt.bau + 1, sch: jetzt.sch });
    fabrikSeite();
  } finally { baut = false; }
}

/* ---------- Bedienung ---------- */
function klick(e) {
  const t = sel => e.target.closest(sel); let el;
  if ((el = t('[data-sprich]'))) { if (window.ZVorlesen) ZVorlesen.sprechen(el.dataset.sprich); return; }
  if ((el = t('[data-laut]'))) { if (R && window.ZVorlesen) ZVorlesen.sprechen(el.dataset.laut === 'frage' ? R.frageText : R.sagText); return; }
  if (t('[data-weiter]')) { if (R) naechste(); return; }
  if (t('[data-hilfe]')) return hilfe();
  if ((el = t('[data-w]'))) { if (!el.disabled) tippe(el.getAttribute('data-w')); return; }
  if ((el = t('[data-bereich]'))) { if (el.getAttribute('aria-disabled') !== 'true') stufenSeite(el.dataset.bereich); return; }
  if ((el = t('[data-stufe]'))) { if (el.getAttribute('aria-disabled') !== 'true') start(aktWelt, +el.dataset.stufe); return; }
  if (t('[data-welt-los]')) { const w = weiterBei(); if (w) { aktWelt = w.bereich; start(w.bereich, w.stufe); } return; }
  if (t('[data-home]')) return startseite();
  if (t('[data-merk]')) return merkheft();
  if ((el = t('[data-fabrik]'))) { if (fabrikOffen()) fabrikSeite(); return; }
  if (t('[data-schicht]')) return schichtStarten();
  if (t('[data-bauen]')) return ausbauen();
  if (t('[data-pass]')) return passSeite();
}
app.addEventListener('click', klick);
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-w],polygon[data-w],section[data-w],section[data-fabrik]')) { e.preventDefault(); klick(e); } });
$('#abortBtn').addEventListener('click', () => {
  if (!R) return;
  const ende = () => { if (R) (R.fabrik ? schichtEnde : rundeEnde)(true); };
  if (!window.ZMeldung) return ende();
  ZMeldung.frage({ titel: R.fabrik ? 'Schicht beenden?' : 'Runde beenden?', text: 'Die Aufgaben, die du schon gelöst hast, werden gespeichert.', ja: 'Ja, beenden' }).then(ja => { if (ja) ende(); });
});
startseite();
profil().then(ok => { if (ok) { passPruefen(); neuZeichnen(); } });
(function einfuehrung() {
  const key = SPIEL_ID + '_einf:' + (kindJetzt().code || 'gast'), Z = window.ZEinfuehrung;
  (Z ? Z.laden(SPIEL_ID) : Promise.resolve()).then(() => {
    if (merke(key)) { if (Z) Z.merken(SPIEL_ID, 'spiel'); return; }
    if ((Z && Z.gesehen(SPIEL_ID, 'spiel')) || !window.ZMeldung || seite !== 'start') return;
    ZMeldung.einfuehrung({ titel: SPIEL_NAME, satz: 'Wir bauen Kisten. Ich zeig dir, wie es geht.' }).then(w => { merke(key, '1'); if (Z) Z.merken(SPIEL_ID, 'spiel'); if (w === 'los') start('w1', 1); });
  });
})();
$('#nochmalKopf').addEventListener('click', () => nochmal());
window.addEventListener('pagehide', () => melden(true));
