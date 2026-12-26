// Prozent-Laden – Werkstatt: 8 Stationen zum Verstehen (ohne Prozent-Coins).
// Ablauf je Station: Ausprobieren (kleine Ziele, mit „Prüfen“) → Beobachten (3 Fragen, jede mit eigenem Bild) → Merksatz ins Werkstattheft.
// Überarbeitet am 25.12.2026 (Rückmeldung des Betreibers):
// - Nichts schließt sich von selbst ab. Das Kind prüft selbst. Fehler sind erlaubt: Dann erscheint das Monster mit einem Tipp und geht wieder.
// - Beim Beobachten verschwindet das Ausprobieren. Jede Frage zeigt ihr eigenes Bild.
// - Station 5 übt nur das Ordnen von G, p und W (kein Dreisatz). Station 6 erlaubt auch ÷ 100 und fragt nach dem zweiten Weg.
// - Stationen 6–8 nur, wenn die Lehrkraft das Werkzeug freigibt (sonst gar nicht sichtbar).
(function () {
  'use strict';
  const MAL = '×', DURCH = '÷', ENT = '≙';
  const zf = x => { const r = Math.round(x * 100) / 100; return String(r).replace('.', ','); };
  const mischen = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bW = '<b class="cW">W</b>', bG = '<b class="cG">G</b>', bp = '<b class="cp">p</b>';
  const esc = s => String(s).replace(/"/g, '&quot;');

  /* ---------- Bausteine für Bilder ---------- */
  function hunderter(n, klein, an) {   // n gefärbte Kästchen (statisch) oder an = Set (zum Färben)
    let s = '<div class="ws-hf' + (klein ? ' klein' : '') + '"' + (an ? ' data-hf="1" role="group" aria-label="Hunderterfeld"' : ' aria-hidden="true"') + '>';
    for (let i = 0; i < 100; i++) { const voll = an ? an.has(i) : i < n; s += an ? '<button class="ws-k' + (voll ? ' an' : '') + '" data-k="' + i + '" aria-label="Kästchen ' + (i + 1) + '"></button>' : '<i class="ws-k' + (voll ? ' an' : '') + '"></i>'; }
    return s + '</div>';
  }
  function streifen(teile, voll, beschr, farbe) {   // statischer Streifen
    let s = '<div class="ws-streifen statisch" style="--n:' + teile + (farbe ? ';--sf:' + farbe : '') + '">';
    for (let i = 0; i < teile; i++) s += '<span class="ws-teil' + (i < voll ? ' an' : '') + '">' + (beschr ? beschr(i) : '') + '</span>';
    return s + '</div>';
  }
  function balken(p, links, rechts, farbe) { return '<div class="ws-balken"><i style="width:' + p + '%' + (farbe ? ';background:' + farbe : '') + '"></i><span class="l">' + (links || '') + '</span><span>' + (rechts || '') + '</span></div>'; }
  function kuchen(n, voll) {   // Kreis in n gleiche Teile, „voll“ Teile gefärbt (Standard 1)
    voll = voll == null ? 1 : voll;
    const a = 2 * Math.PI / n;
    let s = '<svg viewBox="0 0 60 60" class="ws-kuchen" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#fff" stroke="#1F2933" stroke-width="2"/>';
    for (let i = 0; i < voll; i++) {
      const b0 = i * a, b1 = (i + 1) * a;
      s += n === 1 || voll === n && n === 1 ? '<circle cx="30" cy="30" r="26" fill="#3D5AFE"/>' : '<path d="M30 30L' + (30 + 26 * Math.sin(b0)).toFixed(2) + ' ' + (30 - 26 * Math.cos(b0)).toFixed(2) + 'A26 26 0 ' + (b1 - b0 > Math.PI ? 1 : 0) + ' 1 ' + (30 + 26 * Math.sin(b1)).toFixed(2) + ' ' + (30 - 26 * Math.cos(b1)).toFixed(2) + 'Z" fill="#3D5AFE"/>';
    }
    for (let i = 0; i < n; i++) { const b = i * a; s += '<line x1="30" y1="30" x2="' + (30 + 26 * Math.sin(b)).toFixed(2) + '" y2="' + (30 - 26 * Math.cos(b)).toFixed(2) + '" stroke="#1F2933" stroke-width="1.6"/>'; }
    return s + '<circle cx="30" cy="30" r="26" fill="none" stroke="#1F2933" stroke-width="2"/></svg>';
  }
  /* Dreisatz mit Bögen auf beiden Seiten und dem Faktor daneben (wie in Abteilung W, abgenommen 21.12.2026) */
  function dreisatzSVG(zeilen, ops, markLetzte, einheit) {
    const zh = 58, h = zeilen.length * zh, w = 440;
    let s = '<svg class="ws-ds" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Dreisatz"><defs><marker id="wsPf" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>';
    zeilen.forEach((z, i) => {
      const y = i * zh + 36, letzte = markLetzte && i === zeilen.length - 1, rechts = z[1] == null ? '?' : zf(z[1]) + ' ' + einheit;
      s += '<text x="196" y="' + y + '" text-anchor="end" class="ws-ds-z">' + zf(z[0]) + ' %</text><text x="222" y="' + y + '" text-anchor="middle" class="ws-ds-e">' + ENT + '</text>'
        + (letzte ? '<rect x="246" y="' + (y - 28) + '" width="' + (String(rechts).length * 15 + 30) + '" height="38" rx="9" class="ws-ds-mark"/>' : '')
        + '<text x="256" y="' + y + '" class="ws-ds-z">' + rechts + '</text>';
      if (i < zeilen.length - 1) {
        const y1 = y - 10, y2 = y + zh - 14, op = ops[i] || '';
        s += '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" class="ws-ds-bog"><path d="M84 ' + y1 + 'C56 ' + (y1 + 6) + ' 56 ' + (y2 - 6) + ' 82 ' + y2 + '" marker-end="url(#wsPf)"/>'
          + '<path d="M354 ' + y1 + 'C382 ' + (y1 + 6) + ' 382 ' + (y2 - 6) + ' 356 ' + y2 + '" marker-end="url(#wsPf)"/></g>'
          + '<text x="50" y="' + (y + zh / 2 - 2) + '" text-anchor="end" class="ws-ds-f">' + op + '</text><text x="388" y="' + (y + zh / 2 - 2) + '" class="ws-ds-f">' + op + '</text>';
      }
    });
    return s + '</svg>';
  }
  function dreieck(zu, klick) {   // Formel-Dreieck, zu = abgedeckter Buchstabe
    const ecke = (k, x, y) => '<g' + (klick ? ' data-w="ecke" data-v="' + k + '"' : '') + ' class="ws-ecke' + (zu === k ? ' zu' : '') + '"><circle cx="' + x + '" cy="' + y + '" r="31"/>'
      + (zu === k ? '<text x="' + x + '" y="' + (y + 12) + '" text-anchor="middle">?</text>' : k === 'p' ? '<text x="' + x + '" y="' + (y - 3) + '" text-anchor="middle" class="cp" font-size="26">p</text><line x1="' + (x - 17) + '" y1="' + (y + 2) + '" x2="' + (x + 17) + '" y2="' + (y + 2) + '" stroke="currentColor" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 21) + '" text-anchor="middle" font-size="17" class="cp">100</text>' : '<text x="' + x + '" y="' + (y + 12) + '" text-anchor="middle" class="c' + k + '">' + k + '</text>') + '</g>';
    return '<svg class="ws-dreieck" viewBox="0 0 240 190" role="group" aria-label="Formel-Dreieck"><path d="M120 8L232 182H8Z" class="ws-dr"/><line x1="62" y1="104" x2="178" y2="104" class="ws-drl"/><line x1="120" y1="104" x2="120" y2="182" class="ws-drl"/>'
      + ecke('W', 120, 62) + ecke('G', 72, 146) + ecke('p', 168, 146) + '</svg>';
  }
  const FORMEL = { W: 'W = G ' + MAL + ' p ' + DURCH + ' 100', G: 'G = W ' + MAL + ' 100 ' + DURCH + ' p', p: 'p = W ' + MAL + ' 100 ' + DURCH + ' G' };
  const farbigFormel = t => t.replace(/([WGp])/g, '<b class="c$1">$1</b>');

  /* Dreisatz-Logik für Station 6: Ein Schritt ist sinnvoll, wenn er auf das Ziel führt oder auf einen Wert, von dem aus man das Ziel mit Malnehmen erreicht. */
  function anwenden(p, op) { const n = +op.split(' ')[1]; return op[0] === MAL ? p * n : p / n; }
  function sinnvoll(neu, ziel) { return Math.abs(neu - ziel) < 1e-9 || (neu > 0 && neu < ziel && Math.abs(ziel / neu - Math.round(ziel / neu)) < 1e-9); }

  /* Ordnen-Aufgaben für Station 5 */
  const ORDNEN = [
    { text: 'Eine Jacke kostet <b>80 €</b>. Heute gibt es <b>25 %</b> Rabatt. <b>Wie viel Euro sparst du?</b>', teile: [['80 €', 'G', 'Die Jacke kostet 80 €. Das ist der ganze Preis, also das Ganze: der Grundwert G.'], ['25 %', 'p', 'Hier steht das Prozentzeichen. Das ist der Prozentsatz p.'], ['Wie viel Euro sparst du?', 'W', 'Du sparst einen Teil vom Preis. Ein Teil vom Ganzen ist der Prozentwert W.']] },
    { text: 'In der Klasse sind <b>20 Kinder</b>. <b>5 Kinder</b> haben einen Hund. <b>Wie viel Prozent sind das?</b>', teile: [['20 Kinder', 'G', 'Das ist die ganze Klasse, also das Ganze: der Grundwert G.'], ['5 Kinder', 'W', 'Das ist ein Teil der Klasse, ohne Prozentzeichen. Das ist der Prozentwert W.'], ['Wie viel Prozent sind das?', 'p', 'Gefragt ist nach Prozent. Das ist der Prozentsatz p.']] },
    { text: 'Ein Handy ist heute <b>30 €</b> billiger. Das sind <b>10 %</b> vom alten Preis. <b>Wie teuer war es vorher?</b>', teile: [['30 €', 'W', 'Die 30 € sind nur ein Teil vom Preis. Das ist der Prozentwert W.'], ['10 %', 'p', 'Hier steht das Prozentzeichen. Das ist der Prozentsatz p.'], ['Wie teuer war es vorher?', 'G', 'Der alte Preis ist der ganze Preis, also das Ganze: der Grundwert G.']] },
    { text: 'Beim Schulfest gibt es <b>200 Lose</b>. <b>15 %</b> davon gewinnen. <b>Wie viele Lose gewinnen?</b>', teile: [['200 Lose', 'G', 'Das sind alle Lose, also das Ganze: der Grundwert G.'], ['15 %', 'p', 'Hier steht das Prozentzeichen. Das ist der Prozentsatz p.'], ['Wie viele Lose gewinnen?', 'W', 'Nur ein Teil der Lose gewinnt. Ein Teil vom Ganzen ist der Prozentwert W.']] }
  ];

  const STATIONEN = [
    { nr: 1, titel: 'Hunderterfeld', kurz: 'Was heißt Prozent?',
      ziele: [25, 50, 10], start: () => ({ f: new Set() }), neuZiel: W => { W.f = new Set(); },
      auftrag: z => 'Färbe <b>' + z + ' %</b> des Hunderterfeldes. Tipp: Du kannst mit dem Finger über eine ganze Reihe wischen.',
      feld: W => hunderter(0, false, W.f) + '<div class="ws-zahl">Gefärbt: <b>' + W.f.size + '</b> von 100 Kästchen</div>',
      pruefe: (W, z) => W.f.size === z ? null : W.f.size < z ? 'Du hast ' + W.f.size + ' Kästchen gefärbt. ' + z + ' % heißt ' + z + ' von 100. Es fehlen noch ' + (z - W.f.size) + '. Eine Reihe hat 10 Kästchen.'
        : 'Du hast ' + W.f.size + ' Kästchen gefärbt. Das sind zu viele. ' + z + ' % heißt nur ' + z + ' von 100. Tippe auf Kästchen, um sie wieder weiß zu machen.',
      gut: z => 'Richtig! ' + z + ' von 100 Kästchen sind ' + z + ' %.',
      fragen: [
        { f: 'Wie viele Kästchen hat das ganze Feld?', a: ['100', '10', '50'], tipp: 'Zähle die Reihen: 10 Reihen mit je 10 Kästchen.', bild: () => hunderter(0, true) },
        { f: '25 Kästchen von 100 sind …', a: ['25 %', '75 %', '2,5 %'], tipp: 'Prozent heißt „von Hundert“. 25 von 100 sind also …', bild: () => hunderter(25, true) },
        { f: 'Alle Kästchen zusammen sind …', a: ['100 %', '10 %', '50 %'], tipp: 'Alle 100 von 100 Kästchen sind gefärbt.', bild: () => hunderter(100, true) }],
      merk: 'Prozent heißt „von Hundert“. 25 % sind 25 von 100 Teilen. Alles zusammen sind 100 %.', merkBild: () => hunderter(25, true) },

    { nr: 2, titel: 'Das Ganze ist 100 %', kurz: 'Das Ganze heißt Grundwert G.',
      dinge: [{ n: 'Jacke', g: 80, u: '€', t: 4, satz: 'Die Jacke kostet <b>80 €</b>. Der Streifen zeigt diesen Preis in 4 gleichen Teilen. Färbe den <b>ganzen Preis</b> der Jacke.' },
        { n: 'Klasse', g: 20, u: 'Kinder', t: 5, satz: 'In der Klasse sind <b>20 Kinder</b>. Jedes Teil im Streifen sind 4 Kinder. Färbe die <b>ganze Klasse</b>.' },
        { n: 'Schulweg', g: 5, u: 'km', t: 10, satz: 'Der Schulweg ist <b>5 km</b> lang. Jedes Teil ist ein halber Kilometer. Färbe den <b>ganzen Weg</b>.' }],
      ziele: [0, 1, 2], start: () => ({ f: new Set() }), neuZiel: W => { W.f = new Set(); },
      auftrag(z) { return this.dinge[z].satz; },
      feld(W, z) {
        const d = this.dinge[z], teil = d.g / d.t;
        let s = '<div class="ws-ding">' + d.n + '</div><div class="ws-streifen" style="--n:' + d.t + '">';
        for (let i = 0; i < d.t; i++) s += '<button class="ws-teil' + (W.f.has(i) ? ' an' : '') + '" data-w="t" data-v="' + i + '">' + zf(teil) + ' ' + d.u + '</button>';
        return s + '</div><div class="ws-zahl">Gefärbt: <b>' + zf(W.f.size * teil) + ' ' + d.u + '</b></div>';
      },
      klick(W, a, v) { if (a === 't') { const i = +v; W.f.has(i) ? W.f.delete(i) : W.f.add(i); } },
      pruefe(W, z) { const d = this.dinge[z], teil = d.g / d.t, hat = W.f.size * teil; return W.f.size === d.t ? null : 'Du hast ' + zf(hat) + ' ' + d.u + ' gefärbt. Das Ganze sind aber ' + zf(d.g) + ' ' + d.u + '. Es fehlen noch ' + zf(d.g - hat) + ' ' + d.u + '. Färbe alles.'; },
      gut(z) { const d = this.dinge[z]; return 'Genau! Das Ganze sind ' + zf(d.g) + ' ' + d.u + '. Das Ganze ist immer 100 %.'; },
      fragen: [
        { f: 'Eine Jacke kostet 80 €. Wie viel Prozent sind die ganzen 80 €?', a: ['100 %', '80 %', '8 %'], tipp: 'Das Ganze ist immer gleich viel Prozent, egal wie teuer etwas ist.', bild: () => streifen(4, 4, () => '20 €', '#7C3AED') + '<div class="ws-zahl">80 €</div>' },
        { f: 'In der Klasse sind 20 Kinder. Das Ganze ist …', a: ['20 Kinder', '100 Kinder', '1 Kind'], tipp: 'Das Ganze ist die ganze Klasse.', bild: () => streifen(5, 5, () => '4 Kinder', '#7C3AED') + '<div class="ws-zahl">die ganze Klasse = 100 %</div>' },
        { f: 'Wie heißt das Ganze?', a: ['Grundwert G', 'Prozentsatz p', 'Prozentwert W'], tipp: 'G wie Ganzes.', bild: () => '<div class="ws-gpw"><span class="g">G<small>?</small></span></div>' }],
      merk: 'Das Ganze ist immer 100 %. Das Ganze heißt Grundwert G.' },

    { nr: 3, titel: 'Teil und Ganzes', kurz: 'Der Teil heißt Prozentwert W.',
      ziele: [75, 50, 20], start: () => ({ p: 0 }), neuZiel: W => { W.p = 0; }, regler: true,
      auftrag: z => 'Die Jacke kostet <b>60 €</b>. Stell den Regler auf <b>' + z + ' %</b>. Dann siehst du, wie viel Euro das sind.',
      feld: W => balken(W.p, '', '60 € = 100 %', '#14B8A6') + '<input class="ws-regler" type="range" min="0" max="100" step="5" value="' + W.p + '" data-w="p" aria-label="Prozentsatz">'
        + '<div class="ws-zahl">' + bp + ' = <b>' + W.p + ' %</b> &nbsp;→&nbsp; ' + bW + ' = <b>' + zf(60 * W.p / 100) + ' €</b></div>',
      eingabe(W, v) { W.p = +v; },
      pruefe: (W, z) => W.p === z ? null : 'Der Regler steht auf ' + W.p + ' %. Gesucht sind ' + z + ' %. Schieb ihn weiter nach ' + (W.p < z ? 'rechts' : 'links') + '.',
      gut: z => 'Richtig! ' + z + ' % von 60 € sind ' + zf(60 * z / 100) + ' €.',
      fragen: [
        { f: '60 € sind 100 %. Wie viel sind 50 %?', a: ['30 €', '50 €', '120 €'], tipp: '50 % ist die Hälfte vom Ganzen.', bild: () => balken(50, '50 %', '60 € = 100 %', '#14B8A6') },
        { f: 'Der Teil vom Ganzen heißt …', a: ['Prozentwert W', 'Grundwert G', 'Prozentsatz p'], tipp: 'W ist der Wert vom Teil.', bild: () => balken(40, 'Teil = ?', 'Ganzes', '#14B8A6') },
        { f: 'Wird p größer, dann wird W …', a: ['größer', 'kleiner', 'gleich'], tipp: 'Vergleiche die beiden Balken: Wo ist der gefärbte Teil länger?', bild: () => balken(25, '25 %', '', '#14B8A6') + balken(75, '75 %', '', '#14B8A6') }],
      merk: 'Der Prozentsatz p sagt: wie viel Prozent. Der Teil vom Ganzen heißt Prozentwert W.' },

    { nr: 4, titel: 'Wichtige Anteile', kurz: 'Hälfte, Viertel, Fünftel, Zehntel', paarweise: true,
      ziele: [0], start: () => ({ wahl: null, ok: {}, rechts: mischen([2, 4, 5, 10]), falsch: null }), neuZiel: () => {},
      auftrag: () => 'Tippe links auf eine Prozentzahl und dann rechts auf den Kreis, der genauso viel zeigt.',
      feld(W) {
        const P = { 2: 50, 4: 25, 5: 20, 10: 10 }, N = { 2: 'die Hälfte', 4: 'ein Viertel', 5: 'ein Fünftel', 10: 'ein Zehntel' };
        return '<div class="ws-paare"><div>' + [2, 4, 5, 10].map(n => '<button class="ws-karte-p' + (W.ok[n] ? ' ok' : W.wahl === n ? ' wahl' : '') + '" data-w="l" data-v="' + n + '"' + (W.ok[n] ? ' disabled' : '') + '>' + P[n] + ' %</button>').join('')
          + '</div><div>' + W.rechts.map(n => '<button class="ws-karte-p r' + (W.ok[n] ? ' ok' : W.falsch === n ? ' wackel' : '') + '" data-w="r" data-v="' + n + '"' + (W.ok[n] ? ' disabled' : '') + '>' + kuchen(n) + '<span>' + N[n] + '</span></button>').join('') + '</div></div>';
      },
      /* gibt einen Tipp zurück, wenn das Paar nicht passt */
      klick(W, a, v) {
        const n = +v, P = { 2: 50, 4: 25, 5: 20, 10: 10 }; W.falsch = null;
        if (a === 'l') { W.wahl = n; return null; }
        if (a !== 'r') return null;
        if (!W.wahl) return 'Tippe zuerst links auf eine Prozentzahl.';
        if (W.wahl === n) { W.ok[n] = true; W.wahl = null; return null; }
        const p = P[W.wahl]; W.falsch = n;
        return p + ' % heißt ' + p + ' von 100. Wie oft passen ' + p + ' in 100? Genau ' + (100 / p) + '-mal. Such den Kreis, der in ' + (100 / p) + ' gleiche Teile geteilt ist.';
      },
      fertig: W => Object.keys(W.ok).length === 4,
      gut: () => 'Super! Alle Paare passen.',
      fragen: [
        { f: '10 % von 70 € sind …', a: ['7 €', '10 €', '0,7 €'], tipp: '10 % ist ein Zehntel. Teile 70 € in 10 gleiche Teile.', bild: () => kuchen(10) + '<div class="ws-zahl">70 €</div>' },
        { f: '50 % von 40 € sind …', a: ['20 €', '4 €', '80 €'], tipp: '50 % ist die Hälfte.', bild: () => kuchen(2) + '<div class="ws-zahl">40 €</div>' },
        { f: '25 % sind …', a: ['ein Viertel', 'die Hälfte', 'ein Fünftel'], tipp: '25 + 25 + 25 + 25 = 100. Wie viele gleiche Teile sind das?', bild: () => kuchen(4) }],
      merk: '50 % = die Hälfte. 25 % = ein Viertel. 20 % = ein Fünftel. 10 % = ein Zehntel.' },

    { nr: 5, titel: 'G, p und W', kurz: 'Was ist gegeben, was ist gesucht?',
      ziele: [0, 1, 2, 3], start: () => ({ w: {}, falsch: {} }), neuZiel: W => { W.w = {}; W.falsch = {}; },
      auftrag: () => 'Lies die Aufgabe. Ordne jedem Teil den richtigen Buchstaben zu. Die Frage zeigt, was gesucht ist.',
      feld(W, z) {
        const A = ORDNEN[z];
        return '<div class="ws-aufg">' + A.text + '</div><div class="ws-ordnen">' + A.teile.map((t, i) => '<div class="ws-ord' + (W.falsch[i] ? ' falsch' : '') + '"><span class="ws-ord-t">' + (i === 2 ? '<small>gesucht</small>' : '<small>gegeben</small>') + t[0] + '</span><span class="ws-ord-k">'
          + ['G', 'p', 'W'].map(k => '<button class="c' + k + (W.w[i] === k ? ' an' : '') + '" data-w="o" data-v="' + i + ':' + k + '" aria-pressed="' + (W.w[i] === k) + '">' + k + '</button>').join('') + '</span></div>').join('') + '</div>';
      },
      klick(W, a, v) { if (a !== 'o') return; const [i, k] = v.split(':'); W.w[i] = k; delete W.falsch[i]; },
      pruefe(W, z) {
        const A = ORDNEN[z]; W.falsch = {};
        if (A.teile.some((t, i) => !W.w[i])) return 'Gib jedem Teil einen Buchstaben: G, p oder W.';
        const f = A.teile.findIndex((t, i) => W.w[i] !== t[1]); if (f < 0) return null;
        A.teile.forEach((t, i) => { if (W.w[i] !== t[1]) W.falsch[i] = true; });
        return '„' + A.teile[f][0] + '“: ' + A.teile[f][2];
      },
      gut: z => 'Richtig geordnet! Gesucht ist hier ' + ORDNEN[z].teile[2][1] + '.',
      fragen: [
        { f: '„Preis vorher: 80 €“ ist …', a: ['der Grundwert G', 'der Prozentsatz p', 'der Prozentwert W'], tipp: 'Der Preis vorher ist das Ganze.', bild: () => '<div class="ws-chip">Preis vorher: 80 €</div>' },
        { f: '„25 % Rabatt“ ist …', a: ['der Prozentsatz p', 'der Grundwert G', 'der Prozentwert W'], tipp: 'Wo steht das Prozentzeichen?', bild: () => '<div class="ws-chip">25 % Rabatt</div>' },
        { f: '„Du sparst 20 €“ ist …', a: ['der Prozentwert W', 'der Grundwert G', 'der Prozentsatz p'], tipp: 'Du sparst nur einen Teil vom Preis.', bild: () => '<div class="ws-chip">Du sparst 20 €</div>' }],
      merk: 'Zuerst aufschreiben: Was ist gegeben? Was ist gesucht? G ist das Ganze, p sind die Prozent (mit %), W ist der Teil.' },

    { nr: 6, titel: 'Dreisatz', kurz: 'Auf beiden Seiten gleich rechnen', weg: 'd', eigeneKnoepfe: true,
      aufg: [{ G: 60, ziel: 30, start: [DURCH + ' 10', DURCH + ' 100', DURCH + ' 2'], wege: [DURCH + ' 10 und ' + MAL + ' 3', DURCH + ' 100 und ' + MAL + ' 30'], falsch: [DURCH + ' 100 und ' + MAL + ' 3', DURCH + ' 3 und ' + MAL + ' 10'] },
        { G: 80, ziel: 25, start: [DURCH + ' 4', DURCH + ' 100', DURCH + ' 10'], wege: [DURCH + ' 4', DURCH + ' 100 und ' + MAL + ' 25'], falsch: [DURCH + ' 100 und ' + MAL + ' 4', DURCH + ' 25'] }],
      ziele: [0, 1], start: () => ({ z: [], o: [], frage: null }), neuZiel: W => { W.z = []; W.o = []; W.frage = null; },
      auftrag(z) { const a = this.aufg[z]; return 'Die Jacke kostet <b>' + a.G + ' €</b>. Das sind 100 %. Gesucht: <b>' + a.ziel + ' %</b>. Wähle den nächsten Schritt.'; },
      optionen(W, z) {
        const A = this.aufg[z], p = W.z[W.z.length - 1][0];
        if (p === 100) return A.start;
        const f = A.ziel / p; return mischen([MAL + ' ' + zf(f), MAL + ' ' + zf(f * 10), DURCH + ' ' + zf(f)].filter((x, i, l) => l.indexOf(x) === i));
      },
      feld(W, z) {
        const A = this.aufg[z]; if (!W.z.length) { W.z = [[100, A.G]]; W.wahl = this.optionen(W, z); }
        const da = W.z[W.z.length - 1][0] === A.ziel;
        let s = dreisatzSVG(W.z, W.o, da, '€');
        if (!da) s += '<div class="ws-wahl">' + W.wahl.map(x => '<button data-w="op" data-v="' + x + '">' + x + '</button>').join('') + '</div>';
        else if (W.frage) s += '<div class="ws-frage2"><p>Super! Welchen Weg hättest du <b>auch</b> gehen können?</p><div class="ws-antw">' + W.frage.map(x => '<button data-w="weg2" data-v="' + esc(x) + '">' + x + '</button>').join('') + '</div></div>';
        return s;
      },
      klick(W, a, v, z) {
        const A = this.aufg[z];
        if (a === 'op') {
          const alt = W.z[W.z.length - 1], neu = anwenden(alt[0], v);
          if (!sinnvoll(neu, A.ziel)) return 'Mit ' + v + ' kämst du auf ' + zf(neu) + ' %. Von dort kommst du nicht gut auf ' + A.ziel + ' %.' + (alt[0] === 100 ? ' Tipp: Über 10 % oder über 1 % kommst du gut weiter.' : ' Überlege: Wie oft passen ' + zf(alt[0]) + ' % in ' + A.ziel + ' %?');
          W.o.push(v); W.z.push([neu, anwenden(alt[1], v)]);
          if (neu === A.ziel) { const benutzt = W.o.join(' und '); W.benutzt = benutzt; W.frage = mischen(A.wege.filter(x => x !== benutzt).slice(0, 1).concat(A.falsch)); }
          else W.wahl = this.optionen(W, z);
          return null;
        }
        if (a === 'weg2') {
          if (A.wege.includes(v) && v !== W.benutzt) { W.frage = null; W.weg2 = true; return null; }
          return 'Rechne den Weg im Kopf nach: Was kommt nach dem ersten Schritt heraus? Landest du am Ende bei ' + A.ziel + ' %?';
        }
        return null;
      },
      fertig: W => !!W.weg2,
      gut(z) { const a = this.aufg[z]; return 'Richtig! ' + a.ziel + ' % von ' + a.G + ' € sind ' + zf(a.G * a.ziel / 100) + ' €. Es gibt mehrere Wege zum Ziel.'; },
      fragen: [
        { f: 'Im Dreisatz rechnest du links und rechts …', a: ['das Gleiche', 'etwas anderes', 'nur links'], tipp: 'Schau auf die Pfeile: Links und rechts steht derselbe Faktor.', bild: () => dreisatzSVG([[100, 60], [10, 6]], [DURCH + ' 10'], false, '€') },
        { f: '100 % ≙ 50 €. Dann sind 1 % ≙ …', a: ['0,50 €', '5 €', '50 €'], tipp: 'Teile auf beiden Seiten durch 100.', bild: () => dreisatzSVG([[100, 50], [1, null]], [DURCH + ' 100'], true, '€') },
        { f: '10 % ≙ 5 €. Dann sind 30 % ≙ …', a: ['15 €', '35 €', '8 €'], tipp: 'Nimm auf beiden Seiten mal 3.', bild: () => dreisatzSVG([[10, 5], [30, null]], [MAL + ' 3'], true, '€') }],
      merk: 'Dreisatz: Oben steht 100 % ≙ G. Teile oder multipliziere auf beiden Seiten mit der gleichen Zahl. Über 1 % (÷ 100) kommst du immer ans Ziel.' },

    { nr: 7, titel: 'Faktor', kurz: 'p : 100 als Kommazahl', weg: 'k',
      ziele: [25, 70, 5], start: () => ({ p: 0 }), neuZiel: W => { W.p = 0; }, regler: true,
      auftrag: z => 'Stell den Regler auf <b>' + z + ' %</b> und schau, welcher Faktor dazu gehört.',
      feld(W) {
        const f = W.p / 100;
        return '<input class="ws-regler" type="range" min="0" max="100" step="5" value="' + W.p + '" data-w="p" aria-label="Prozentsatz">'
          + '<div class="ws-faktor"><span>' + W.p + ' %</span><span>=</span><span>' + W.p + ' : 100</span><span>=</span><b>' + zf(f) + '</b></div>'
          + '<div class="ws-zahl">80 € ' + MAL + ' ' + zf(f) + ' = <b>' + zf(80 * f) + ' €</b></div>';
      },
      eingabe(W, v) { W.p = +v; },
      pruefe: (W, z) => W.p === z ? null : 'Der Regler steht auf ' + W.p + ' %. Gesucht sind ' + z + ' %. Schieb ihn weiter nach ' + (W.p < z ? 'rechts' : 'links') + '.',
      gut: z => 'Richtig! ' + z + ' % = Faktor ' + zf(z / 100) + '.',
      fragen: [
        { f: '25 % als Faktor ist …', a: ['0,25', '25', '2,5'], tipp: 'Teile durch 100: Das Komma rückt zwei Stellen nach links.', bild: () => '<div class="ws-faktor"><span>25 %</span><span>=</span><span>25 : 100</span><span>=</span><b>?</b></div>' },
        { f: '80 € × 0,5 = …', a: ['40 €', '80,5 €', '160 €'], tipp: '0,5 ist die Hälfte.', bild: () => balken(50, '0,5', '80 €', '#3D5AFE') },
        { f: 'Den Prozentwert rechnest du so:', a: ['G × Faktor', 'G + Faktor', 'p × 100'], tipp: 'Mal nehmen mit dem Faktor.', bild: () => '<div class="ws-faktor"><span>' + bW + '</span><span>=</span><span>' + bG + ' ? Faktor</span></div>' }],
      merk: 'Faktor = p : 100. Zum Beispiel 25 % = 0,25. Prozentwert: W = G × Faktor.' },

    { nr: 8, titel: 'Formel-Dreieck', kurz: 'Abdecken, was gesucht ist', weg: 'f', eigeneKnoepfe: true,
      ziele: ['W', 'G', 'p'], start: () => ({ d: null }), neuZiel: W => { W.d = null; },
      auftrag: z => 'Gesucht ist <b>' + z + '</b>. Deck es im Dreieck ab: Tippe darauf.',
      feld: W => dreieck(W.d, true) + '<div class="ws-zahl ws-formel">' + (W.d ? farbigFormel(FORMEL[W.d]) : 'Tippe auf einen Buchstaben.') + '</div>',
      klick(W, a, v, z) { if (a !== 'ecke') return null; W.d = v; return v === this.ziele[z] ? null : 'Du hast ' + v + ' abgedeckt. Gesucht ist aber ' + this.ziele[z] + '. Deck immer das ab, was du ausrechnen willst.'; },
      fertig: (W, z, S) => W.d === S.ziele[z],
      gut: z => 'Richtig! ' + FORMEL[z] + '.',
      fragen: [
        { f: 'Du deckst W ab. Du rechnest …', a: ['G × p : 100', 'W : G', 'G : p'], tipp: 'G und p stehen unten nebeneinander: Dann wird mal gerechnet.', bild: () => dreieck('W') },
        { f: 'Gesucht ist G. Du rechnest …', a: ['W × 100 : p', 'W × p', 'G × p : 100'], tipp: 'W steht oben, p steht unten: Dann wird geteilt.', bild: () => dreieck('G') },
        { f: 'Gesucht ist p. Du rechnest …', a: ['W × 100 : G', 'G × W', 'W : 100'], tipp: 'W steht oben, G steht unten: Dann wird geteilt.', bild: () => dreieck('p') }],
      merk: 'W = G × p : 100.   G = W × 100 : p.   p = W × 100 : G.', merkBild: () => dreieck(null) }
  ];

  /* ---------- Monster mit Tipp: erscheint, sagt den Tipp, geht wieder ---------- */
  let monT = null;
  function monsterTipp(text, ctx) {
    let el = document.getElementById('wsMon');
    if (!el) { el = document.createElement('div'); el.id = 'wsMon'; el.className = 'ws-mon'; el.setAttribute('role', 'status'); document.body.appendChild(el); el.addEventListener('click', () => weg()); }
    const weg = () => { el.classList.remove('da'); clearTimeout(monT); monT = setTimeout(() => { el.hidden = true; }, 350); };
    el.innerHTML = '<div class="ws-mon-blase">' + text + '<small>Tippe hier, um den Tipp zu schließen.</small></div><div class="ws-mon-fig">' + (ctx.monster ? ctx.monster() : '') + '</div>';
    el.hidden = false; void el.offsetWidth; el.classList.add('da');
    if (ctx.vorlesen) { try { ctx.vorlesen(text); } catch (e) { /* ohne Ton */ } }
    clearTimeout(monT); monT = setTimeout(weg, Math.max(6000, text.length * 75));
  }
  function monsterWeg() { const el = document.getElementById('wsMon'); if (el) { el.classList.remove('da'); el.hidden = true; } clearTimeout(monT); }

  /* Station öffnen. ctx: {bz, fertig(nr, Z), zurueck(), vorlesen(html), monster(), zustand} */
  function oeffnen(el, nr, ctx) {
    const S = STATIONEN.find(x => x.nr === nr); if (!S) return;
    const Z = ctx.zustand || { phase: 'probe', zi: 0, W: S.start(), geschafft: false, fi: 0, fr: null, fehler: 0 };
    const bz = ctx.bz || (x => x);
    if (!Z.fr) Z.fr = S.fragen.map(q => ({ f: q.f, a: mischen(q.a), r: q.a[0], tipp: q.tipp, bild: q.bild }));
    const laut = ctx.vorlesen ? '<button class="pw-laut ws-laut" data-w="laut" aria-label="Vorlesen" title="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button>' : '';
    const tipp = t => { Z.fehler = (Z.fehler || 0) + 1; monsterTipp(t, ctx); };
    function karteProbe() {
      const z = S.ziele[Z.zi];
      if (Z.geschafft) return '<div class="ws-schritt">Ausprobieren · ' + (Z.zi + 1) + ' von ' + S.ziele.length + '</div><p class="ws-gut">' + S.gut.call(S, z) + '</p><button class="ws-pri" data-w="weiter">' + (Z.zi + 1 < S.ziele.length ? 'Weiter' : 'Zum Beobachten') + '</button>';
      return '<div class="ws-schritt">Ausprobieren · ' + (Z.zi + 1) + ' von ' + S.ziele.length + '</div><p class="ws-auftrag">' + S.auftrag.call(S, z) + '</p>'
        + (S.pruefe ? '<button class="ws-pri" data-w="pruefen">Prüfen</button>' : '');
    }
    function zeichne() {
      const stufen = ['probe', 'fragen', 'merk'], ix = stufen.indexOf(Z.phase);
      const kopf = '<div class="ws-kopf"><div><small>Station ' + S.nr + '</small><h2>' + S.titel + '</h2></div><ol class="ws-phasen">' + ['Ausprobieren', 'Beobachten', 'Merken'].map((t, i) => '<li class="' + (i < ix ? 'fertig' : i === ix ? 'jetzt' : '') + '">' + t + '</li>').join('') + '</ol></div>';
      let inhalt;
      if (Z.phase === 'probe') inhalt = '<div class="ws-grid"><div class="ws-feld">' + S.feld.call(S, Z.W, S.ziele[Z.zi], ctx) + '</div><div class="ws-karte">' + laut + karteProbe() + '</div></div>';
      else if (Z.phase === 'fragen') {   // Beobachten ersetzt das Ausprobieren: eine Karte mit eigenem Bild
        const q = Z.fr[Z.fi];
        inhalt = '<div class="ws-einzel ws-karte">' + laut + '<div class="ws-schritt">Was siehst du? · Frage ' + (Z.fi + 1) + ' von 3</div>' + (q.bild ? '<div class="ws-bild">' + q.bild() + '</div>' : '')
          + '<p class="ws-frage">' + q.f + '</p><div class="ws-antw">' + q.a.map(x => '<button data-w="antw" data-v="' + esc(x) + '">' + x + '</button>').join('') + '</div></div>';
      } else inhalt = '<div class="ws-einzel ws-karte">' + laut + '<div class="ws-schritt">Merksatz</div>' + (S.merkBild ? '<div class="ws-bild">' + S.merkBild() + '</div>' : '') + '<div class="ws-merk">' + S.merk + '</div><button class="ws-pri" data-w="heft">Ins Werkstattheft</button></div>';
      el.innerHTML = bz('<div class="ws-st">' + kopf + inhalt + '</div>');
    }
    function fertigPruefen() { if (S.fertig && !Z.geschafft && S.fertig(Z.W, Z.zi, S)) Z.geschafft = true; }
    el.onclick = e => {
      const b = e.target.closest('[data-w]'); if (!b || b.tagName === 'INPUT' || b.disabled) return;
      const a = b.dataset.w, v = b.dataset.v;
      if (a === 'laut') { const k = el.querySelector('.ws-karte').cloneNode(true); k.querySelectorAll('button:not([data-w=antw]), .ws-schritt, .ws-bild').forEach(x => x.remove()); k.querySelectorAll('[data-w=antw]').forEach(x => { x.textContent += '.'; }); ctx.vorlesen(k.innerHTML); return; }
      if (a === 'weiter') { Z.geschafft = false; monsterWeg(); if (Z.zi + 1 < S.ziele.length) { Z.zi++; S.neuZiel(Z.W); } else { Z.phase = 'fragen'; Z.fi = 0; } return zeichne(); }
      if (a === 'pruefen') { const t = S.pruefe.call(S, Z.W, S.ziele[Z.zi]); if (t) { tipp(t); return zeichne(); } Z.geschafft = true; monsterWeg(); return zeichne(); }
      if (a === 'antw') { const q = Z.fr[Z.fi]; if (v === q.r) { monsterWeg(); if (Z.fi < 2) Z.fi++; else Z.phase = 'merk'; } else tipp('Noch nicht. ' + q.tipp); return zeichne(); }
      if (a === 'heft') { monsterWeg(); return ctx.fertig(nr, Z); }
      if (Z.phase !== 'probe' || Z.geschafft || !S.klick) return;
      const t = S.klick.call(S, Z.W, a, v, Z.zi); if (t) tipp(t);
      fertigPruefen(); zeichne();
    };
    /* Hunderterfeld: tippen färbt oder löscht ein Kästchen, Wischen färbt alles, worüber der Finger geht */
    let malen = null;
    el.onpointerdown = e => {
      const k = e.target.closest('[data-k]'); if (!k || Z.phase !== 'probe' || Z.geschafft) return;
      const i = +k.dataset.k; malen = !Z.W.f.has(i); e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
      setze(k);
    };
    function setze(k) { const i = +k.dataset.k; if (malen) Z.W.f.add(i); else Z.W.f.delete(i); k.classList.toggle('an', malen); const z = el.querySelector('.ws-zahl b'); if (z) z.textContent = Z.W.f.size; }
    el.onpointermove = e => { if (malen === null) return; const t = document.elementFromPoint(e.clientX, e.clientY), k = t && t.closest && t.closest('[data-k]'); if (k && el.contains(k)) setze(k); };
    el.onpointerup = el.onpointercancel = () => { malen = null; };
    el.oninput = e => {
      const t = e.target; if (!(t.dataset && t.dataset.w === 'p' && S.eingabe && !Z.geschafft)) return;
      S.eingabe(Z.W, t.value);
      const f = el.querySelector('.ws-feld'), tmp = document.createElement('div'); tmp.innerHTML = bz(S.feld.call(S, Z.W, S.ziele[Z.zi], ctx));
      const neu = [...tmp.children], alt = [...f.children];   // der Regler bleibt stehen, damit das Ziehen weitergeht
      neu.forEach((n, i) => { if (alt[i] && !alt[i].classList.contains('ws-regler')) f.replaceChild(n, alt[i]); });
    };
    zeichne();
    return Z;
  }
  function heftHTML(fertig, bz, frei) {
    bz = bz || (x => x); frei = frei || (() => true);
    return bz(STATIONEN.filter(s => frei(s.nr)).map(s => '<li class="' + (fertig[s.nr] ? 'da' : 'nein') + '"><b>' + s.nr + ' · ' + s.titel + '</b>' + (fertig[s.nr] ? '<p>' + s.merk + '</p>' : '<p class="leer">Noch offen. Dieser Merksatz kommt nach Station ' + s.nr + '.</p>') + '</li>').join(''));
  }
  window.PLWerkstatt = { STATIONEN, oeffnen, heftHTML, dreisatzSVG, monsterWeg };
})();
