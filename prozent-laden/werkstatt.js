// Prozent-Laden – Werkstatt: 8 Stationen zum Verstehen (ohne Prozent-Coins).
// Ablauf je Station: Ausprobieren (kleine Ziele) → Beobachten (3 Fragen) → Merksatz ins Werkstattheft.
// Station 5 ist die bisherige Einführung (G, p, W zuordnen). Stationen 6–8 nur, wenn die Lehrkraft das Werkzeug freigibt.
(function () {
  'use strict';
  const MAL = '×', DURCH = '÷', ENT = '≙';
  const zf = x => { const r = Math.round(x * 100) / 100; return String(r).replace('.', ','); };
  const mischen = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bW = '<b class="cW">W</b>', bG = '<b class="cG">G</b>', bp = '<b class="cp">p</b>';

  /* Dreisatz mit Bögen auf beiden Seiten und dem Faktor daneben (wie in Abteilung W, abgenommen 21.12.2026) */
  function dreisatzSVG(zeilen, ops, markLetzte, einheit) {
    const zh = 58, h = zeilen.length * zh, w = 440;
    let s = '<svg class="ws-ds" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Dreisatz"><defs><marker id="wsPf" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>';
    zeilen.forEach((z, i) => {
      const y = i * zh + 36, letzte = markLetzte && i === zeilen.length - 1;
      s += '<text x="196" y="' + y + '" text-anchor="end" class="ws-ds-z">' + zf(z[0]) + ' %</text><text x="220" y="' + y + '" text-anchor="middle" class="ws-ds-e">' + ENT + '</text>'
        + (letzte ? '<rect x="246" y="' + (y - 28) + '" width="' + (String(zf(z[1])).length * 15 + 52) + '" height="38" rx="9" class="ws-ds-mark"/>' : '')
        + '<text x="256" y="' + y + '" class="ws-ds-z">' + zf(z[1]) + ' ' + einheit + '</text>';
      if (i < zeilen.length - 1) {
        const y1 = y - 10, y2 = y + zh - 14, op = ops[i] || '';
        s += '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" class="ws-ds-bog"><path d="M84 ' + y1 + 'C56 ' + (y1 + 6) + ' 56 ' + (y2 - 6) + ' 82 ' + y2 + '" marker-end="url(#wsPf)"/>'
          + '<path d="M354 ' + y1 + 'C382 ' + (y1 + 6) + ' 382 ' + (y2 - 6) + ' 356 ' + y2 + '" marker-end="url(#wsPf)"/></g>'
          + '<text x="50" y="' + (y + zh / 2 - 2) + '" text-anchor="end" class="ws-ds-f">' + op + '</text><text x="388" y="' + (y + zh / 2 - 2) + '" class="ws-ds-f">' + op + '</text>';
      }
    });
    return s + '</svg>';
  }
  function kuchen(n) {   // Kreis in n gleiche Teile, ein Teil gefärbt
    const a = 2 * Math.PI / n, x = 30 + 26 * Math.sin(a), y = 30 - 26 * Math.cos(a);
    let s = '<svg viewBox="0 0 60 60" class="ws-kuchen" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#fff" stroke="#1F2933" stroke-width="2"/>';
    s += n === 2 ? '<path d="M30 4A26 26 0 0 1 30 56Z" fill="#3D5AFE"/>' : '<path d="M30 30L30 4A26 26 0 0 1 ' + x.toFixed(2) + ' ' + y.toFixed(2) + 'Z" fill="#3D5AFE"/>';
    for (let i = 0; i < n; i++) { const b = i * a; s += '<line x1="30" y1="30" x2="' + (30 + 26 * Math.sin(b)).toFixed(2) + '" y2="' + (30 - 26 * Math.cos(b)).toFixed(2) + '" stroke="#1F2933" stroke-width="1.6"/>'; }
    return s + '</svg>';
  }

  const STATIONEN = [
    { nr: 1, titel: 'Hunderterfeld', kurz: 'Was heißt Prozent?',
      ziele: [25, 50, 10], start: () => ({ f: new Set() }),
      auftrag: z => 'Färbe <b>' + z + ' Kästchen</b>. Tipp: Die Zahl links färbt eine ganze Reihe.',
      feld(W) {
        let s = '<div class="ws-hf" role="group" aria-label="Hunderterfeld">';
        for (let r = 0; r < 10; r++) {
          s += '<button class="ws-reihe" data-w="reihe" data-v="' + r + '" aria-label="Reihe ' + (r + 1) + '">10</button>';
          for (let c = 0; c < 10; c++) { const i = r * 10 + c; s += '<button class="ws-k' + (W.f.has(i) ? ' an' : '') + '" data-w="k" data-v="' + i + '" aria-label="Kästchen"></button>'; }
        }
        return s + '</div><div class="ws-zahl"><b>' + W.f.size + '</b> von 100 Kästchen = <b>' + W.f.size + ' %</b></div>';
      },
      klick(W, a, v) {
        if (a === 'k') { const i = +v; W.f.has(i) ? W.f.delete(i) : W.f.add(i); }
        if (a === 'reihe') { const r = +v, alle = [...Array(10).keys()].every(c => W.f.has(r * 10 + c)); for (let c = 0; c < 10; c++) alle ? W.f.delete(r * 10 + c) : W.f.add(r * 10 + c); }
      },
      erfuellt: (W, z) => W.f.size === z, neuZiel: W => { W.f = new Set(); },
      gut: z => z + ' von 100 sind ' + z + ' %.',
      fragen: [
        { f: 'Wie viele Kästchen hat das ganze Feld?', a: ['100', '10', '50'], tipp: 'Zähle die Reihen: 10 Reihen mit je 10 Kästchen.' },
        { f: '25 Kästchen von 100 sind …', a: ['25 %', '75 %', '2,5 %'], tipp: 'Prozent heißt „von Hundert“.' },
        { f: 'Alle Kästchen zusammen sind …', a: ['100 %', '10 %', '50 %'], tipp: 'Alle 100 von 100.' }],
      merk: 'Prozent heißt „von Hundert“. 25 % sind 25 von 100 Teilen. Alles zusammen sind 100 %.' },

    { nr: 2, titel: 'Das Ganze ist 100 %', kurz: 'Das Ganze heißt Grundwert G.',
      ziele: [0, 1, 2], start: () => ({ f: new Set() }),
      dinge: [{ n: 'Jacke', g: 80, u: '€', t: 4 }, { n: 'Klasse', g: 20, u: 'Kinder', t: 5 }, { n: 'Weg zur Schule', g: 5, u: 'km', t: 10 }],
      auftrag(z) { const d = this.dinge[z]; return d.n + ': <b>' + zf(d.g) + ' ' + d.u + '</b>. Färbe <b>das Ganze</b>.'; },
      feld(W, z) {
        const d = this.dinge[z], teil = d.g / d.t, an = W.f.size;
        let s = '<div class="ws-ding">' + d.n + '</div><div class="ws-streifen" style="--n:' + d.t + '">';
        for (let i = 0; i < d.t; i++) s += '<button class="ws-teil' + (W.f.has(i) ? ' an' : '') + '" data-w="t" data-v="' + i + '">' + zf(teil) + ' ' + d.u + '</button>';
        return s + '</div><div class="ws-zahl">Gefärbt: <b>' + zf(an * teil) + ' ' + d.u + '</b> von ' + zf(d.g) + ' ' + d.u + ' = <b>' + zf(an / d.t * 100) + ' %</b></div>';
      },
      klick(W, a, v) { if (a === 't') { const i = +v; W.f.has(i) ? W.f.delete(i) : W.f.add(i); } },
      erfuellt(W, z) { return W.f.size === this.dinge[z].t; }, neuZiel: W => { W.f = new Set(); },
      gut(z) { const d = this.dinge[z]; return 'Das Ganze: ' + zf(d.g) + ' ' + d.u + ' = 100 %.'; },
      fragen: [
        { f: 'Eine Jacke kostet 80 €. Wie viel Prozent sind die ganzen 80 €?', a: ['100 %', '80 %', '8 %'], tipp: 'Das Ganze ist immer 100 %.' },
        { f: 'In der Klasse sind 20 Kinder. Das Ganze ist …', a: ['20 Kinder', '100 Kinder', '1 Kind'], tipp: 'Das Ganze ist die ganze Klasse.' },
        { f: 'Wie heißt das Ganze?', a: ['Grundwert G', 'Prozentsatz p', 'Prozentwert W'], tipp: 'G wie Ganzes.' }],
      merk: 'Das Ganze ist immer 100 %. Das Ganze heißt Grundwert G.' },

    { nr: 3, titel: 'Teil und Ganzes', kurz: 'Der Teil heißt Prozentwert W.',
      ziele: [75, 50, 20], start: () => ({ p: 0 }),
      auftrag: z => 'Die Jacke kostet <b>60 €</b>. Schieb auf <b>' + z + ' %</b>.',
      feld(W) {
        const w = 60 * W.p / 100;
        return '<div class="ws-balken"><i style="width:' + W.p + '%"></i><span>60 € = 100 %</span></div>'
          + '<input class="ws-regler" type="range" min="0" max="100" step="5" value="' + W.p + '" data-w="p" aria-label="Prozentsatz">'
          + '<div class="ws-zahl">' + bp + ' = <b>' + W.p + ' %</b> &nbsp;→&nbsp; ' + bW + ' = <b>' + zf(w) + ' €</b></div>';
      },
      eingabe(W, v) { W.p = +v; }, erfuellt: (W, z) => W.p === z, neuZiel: () => {},
      gut: z => z + ' % von 60 € sind ' + zf(60 * z / 100) + ' €.',
      fragen: [
        { f: '60 € sind 100 %. Wie viel sind 50 %?', a: ['30 €', '50 €', '120 €'], tipp: '50 % ist die Hälfte.' },
        { f: 'Der Teil vom Ganzen heißt …', a: ['Prozentwert W', 'Grundwert G', 'Prozentsatz p'], tipp: 'W ist der Wert vom Teil.' },
        { f: 'Wird p größer, dann wird W …', a: ['größer', 'kleiner', 'gleich'], tipp: 'Schieb den Regler nach rechts und schau auf W.' }],
      merk: 'Der Prozentsatz p sagt: wie viel Prozent. Der Teil vom Ganzen heißt Prozentwert W.' },

    { nr: 4, titel: 'Wichtige Anteile', kurz: 'Hälfte, Viertel, Fünftel, Zehntel',
      ziele: [0], start: () => ({ wahl: null, ok: {}, rechts: mischen([2, 4, 5, 10]), falsch: null }),
      auftrag: () => 'Tippe links auf eine Prozentzahl und dann rechts auf den passenden Anteil.',
      feld(W) {
        const P = { 2: 50, 4: 25, 5: 20, 10: 10 }, N = { 2: 'die Hälfte', 4: 'ein Viertel', 5: 'ein Fünftel', 10: 'ein Zehntel' };
        return '<div class="ws-paare"><div>' + [2, 4, 5, 10].map(n => '<button class="ws-karte-p' + (W.ok[n] ? ' ok' : W.wahl === n ? ' wahl' : '') + '" data-w="l" data-v="' + n + '"' + (W.ok[n] ? ' disabled' : '') + '>' + P[n] + ' %</button>').join('')
          + '</div><div>' + W.rechts.map(n => '<button class="ws-karte-p r' + (W.ok[n] ? ' ok' : W.falsch === n ? ' wackel' : '') + '" data-w="r" data-v="' + n + '"' + (W.ok[n] ? ' disabled' : '') + '>' + kuchen(n) + '<span>' + N[n] + '</span></button>').join('') + '</div></div>';
      },
      klick(W, a, v) { const n = +v; W.falsch = null; if (a === 'l') W.wahl = n; if (a === 'r' && W.wahl) { if (W.wahl === n) { W.ok[n] = true; W.wahl = null; } else W.falsch = n; } },
      meldung: W => W.falsch ? 'Das passt noch nicht. Schau auf den Kreis: Wie viele Teile hat er?' : '',
      erfuellt: W => Object.keys(W.ok).length === 4, neuZiel: () => {},
      gut: () => 'Alle Paare passen.',
      fragen: [
        { f: '10 % von 70 € sind …', a: ['7 €', '10 €', '0,7 €'], tipp: '10 % ist ein Zehntel: 70 € ÷ 10.' },
        { f: '50 % von 40 € sind …', a: ['20 €', '4 €', '80 €'], tipp: '50 % ist die Hälfte.' },
        { f: '25 % sind …', a: ['ein Viertel', 'die Hälfte', 'ein Fünftel'], tipp: '4 · 25 % = 100 %.' }],
      merk: '50 % = die Hälfte. 25 % = ein Viertel. 20 % = ein Fünftel. 10 % = ein Zehntel.' },

    { nr: 5, titel: 'G, p und W', kurz: 'Gegeben und gesucht ordnen',
      ziele: [0], start: () => ({}), intro: true,
      auftrag: () => 'Löse eine Aufgabe zusammen mit dem Spiel. Du ordnest zuerst: Was ist gegeben? Was ist gesucht?',
      feld: (W, z, ctx) => '<div class="ws-gpw"><span class="g">G<small>Ganzes</small></span><span class="p">p<small>Prozent</small></span><span class="w">W<small>Teil</small></span></div>'
        + (ctx.introFertig ? '<p class="ws-zahl">Geschafft! Du hast die Aufgabe gelöst.</p>' : '<button class="ws-los" data-w="intro">Aufgabe starten</button>'),
      erfuellt: (W, z, ctx) => !!ctx.introFertig, neuZiel: () => {}, gut: () => 'Du hast G, p und W richtig geordnet.',
      fragen: [
        { f: '„Preis vorher: 80 €“ ist …', a: ['der Grundwert G', 'der Prozentsatz p', 'der Prozentwert W'], tipp: 'Der Preis vorher ist das Ganze.' },
        { f: '„25 % Rabatt“ ist …', a: ['der Prozentsatz p', 'der Grundwert G', 'der Prozentwert W'], tipp: 'Wo steht das Prozentzeichen?' },
        { f: '„Du sparst 20 €“ ist …', a: ['der Prozentwert W', 'der Grundwert G', 'der Prozentsatz p'], tipp: 'Du sparst einen Teil vom Preis.' }],
      merk: 'Zuerst aufschreiben: Was ist gegeben? Was ist gesucht? G ist das Ganze, p sind die Prozent, W ist der Teil.' },

    { nr: 6, titel: 'Dreisatz', kurz: 'Auf beiden Seiten gleich rechnen', weg: 'd',
      ziele: [0, 1], start: () => ({ z: [], o: [], msg: '' }),
      aufg: [{ G: 60, ziel: 30, schritte: [[DURCH, 10], [MAL, 3]], wahl: [[DURCH + ' 10', DURCH + ' 2', MAL + ' 3'], [MAL + ' 3', MAL + ' 30', DURCH + ' 3']] },
        { G: 80, ziel: 25, schritte: [[DURCH, 4]], wahl: [[DURCH + ' 4', DURCH + ' 25', MAL + ' 4']] }],
      auftrag(z) { const a = this.aufg[z]; return 'Die Jacke kostet <b>' + a.G + ' €</b>. Gesucht: <b>' + a.ziel + ' %</b>. Wähle den nächsten Schritt.'; },
      feld(W, z) {
        const a = this.aufg[z]; if (!W.z.length) W.z = [[100, a.G]];
        const fertig = W.z.length > a.schritte.length, k = W.z.length - 1;
        return dreisatzSVG(W.z, W.o, fertig, '€') + (fertig ? '' : '<div class="ws-wahl">' + a.wahl[k].map(x => '<button data-w="op" data-v="' + x + '">' + x + '</button>').join('') + '</div>')
          + (W.msg ? '<p class="ws-msg">' + W.msg + '</p>' : '');
      },
      klick(W, a, v, z) {
        if (a !== 'op') return; const A = this.aufg[z], k = W.z.length - 1, soll = A.schritte[k][0] + ' ' + A.schritte[k][1];
        const [op, n] = [v.split(' ')[0], +v.split(' ')[1]], alt = W.z[k], pz = op === MAL ? alt[0] * n : alt[0] / n;
        if (v !== soll) { W.msg = 'Dann kämen ' + zf(pz) + ' % heraus. ' + (k === 0 && A.schritte.length > 1 ? 'Tipp: Geh erst auf 10 %.' : 'Wir wollen ' + A.ziel + ' %.'); return; }
        W.msg = ''; W.o.push(v); W.z.push([pz, op === MAL ? alt[1] * n : alt[1] / n]);
      },
      erfuellt(W, z) { return W.z.length > this.aufg[z].schritte.length; }, neuZiel: W => { W.z = []; W.o = []; W.msg = ''; },
      gut(z) { const a = this.aufg[z]; return a.ziel + ' % von ' + a.G + ' € sind ' + zf(a.G * a.ziel / 100) + ' €.'; },
      fragen: [
        { f: 'Im Dreisatz rechnest du links und rechts …', a: ['das Gleiche', 'etwas anderes', 'nur links'], tipp: 'Schau auf die Pfeile: Links und rechts steht derselbe Faktor.' },
        { f: '100 % ≙ 50 €. Dann sind 10 % ≙ …', a: ['5 €', '10 €', '500 €'], tipp: 'Teile auf beiden Seiten durch 10.' },
        { f: '10 % ≙ 5 €. Dann sind 30 % ≙ …', a: ['15 €', '35 €', '8 €'], tipp: 'Nimm auf beiden Seiten mal 3.' }],
      merk: 'Dreisatz: Oben steht 100 % ≙ G. Teile oder multipliziere auf beiden Seiten mit der gleichen Zahl.' },

    { nr: 7, titel: 'Faktor', kurz: 'p : 100 als Kommazahl', weg: 'k',
      ziele: [25, 70, 5], start: () => ({ p: 0 }),
      auftrag: z => 'Schieb auf <b>' + z + ' %</b> und schau auf den Faktor.',
      feld(W) {
        const f = W.p / 100;
        return '<input class="ws-regler" type="range" min="0" max="100" step="5" value="' + W.p + '" data-w="p" aria-label="Prozentsatz">'
          + '<div class="ws-faktor"><span>' + W.p + ' %</span><span>=</span><span>' + W.p + ' : 100</span><span>=</span><b>' + zf(f) + '</b></div>'
          + '<div class="ws-zahl">80 € ' + MAL + ' ' + zf(f) + ' = <b>' + zf(80 * f) + ' €</b></div>';
      },
      eingabe(W, v) { W.p = +v; }, erfuellt: (W, z) => W.p === z, neuZiel: () => {},
      gut: z => z + ' % = Faktor ' + zf(z / 100) + '.',
      fragen: [
        { f: '25 % als Faktor ist …', a: ['0,25', '25', '2,5'], tipp: 'Teile durch 100: Das Komma rückt zwei Stellen nach links.' },
        { f: '80 € × 0,5 = …', a: ['40 €', '80,5 €', '160 €'], tipp: '0,5 ist die Hälfte.' },
        { f: 'Den Prozentwert rechnest du so:', a: ['G × Faktor', 'G + Faktor', 'p × 100'], tipp: 'Mal nehmen mit dem Faktor.' }],
      merk: 'Faktor = p : 100. Zum Beispiel 25 % = 0,25. Prozentwert: W = G × Faktor.' },

    { nr: 8, titel: 'Formel-Dreieck', kurz: 'Abdecken, was gesucht ist', weg: 'f',
      ziele: ['W', 'G', 'p'], start: () => ({ d: null }),
      auftrag: z => 'Tippe auf <b>' + z + '</b>. Was gesucht ist, deckst du ab.',
      feld(W) {
        const d = W.d, ecke = (k, x, y) => '<g data-w="ecke" data-v="' + k + '" class="ws-ecke' + (d === k ? ' zu' : '') + '"><circle cx="' + x + '" cy="' + y + '" r="31"/>'
          + (d === k ? '<text x="' + x + '" y="' + (y + 12) + '" text-anchor="middle">?</text>' : k === 'p' ? '<text x="' + x + '" y="' + (y - 3) + '" text-anchor="middle" class="cp" font-size="26">p</text><line x1="' + (x - 17) + '" y1="' + (y + 2) + '" x2="' + (x + 17) + '" y2="' + (y + 2) + '" stroke="currentColor" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 21) + '" text-anchor="middle" font-size="17" class="cp">100</text>' : '<text x="' + x + '" y="' + (y + 12) + '" text-anchor="middle" class="c' + k + '">' + k + '</text>') + '</g>';
        const F = { W: 'W = G ' + MAL + ' p ' + DURCH + ' 100', G: 'G = W ' + MAL + ' 100 ' + DURCH + ' p', p: 'p = W ' + MAL + ' 100 ' + DURCH + ' G' };
        return '<svg class="ws-dreieck" viewBox="0 0 240 190" role="group" aria-label="Formel-Dreieck"><path d="M120 8L232 182H8Z" class="ws-dr"/><line x1="62" y1="104" x2="178" y2="104" class="ws-drl"/><line x1="120" y1="104" x2="120" y2="182" class="ws-drl"/>'
          + ecke('W', 120, 62) + ecke('G', 72, 146) + ecke('p', 168, 146) + '</svg><div class="ws-zahl ws-formel">' + (d ? F[d].replace(/([WGp])/g, '<b class="c$1">$1</b>') : 'Tippe auf einen Buchstaben.') + '</div>';
      },
      klick(W, a, v) { if (a === 'ecke') W.d = v; }, erfuellt: (W, z) => W.d === z, neuZiel: () => {},
      gut: z => ({ W: 'W = G × p : 100', G: 'G = W × 100 : p', p: 'p = W × 100 : G' })[z],
      fragen: [
        { f: 'Du deckst W ab. Du rechnest …', a: ['G × p : 100', 'W : G', 'G : p'], tipp: 'G und p stehen unten nebeneinander: mal.' },
        { f: 'Gesucht ist G. Du rechnest …', a: ['W × 100 : p', 'W × p', 'G × p : 100'], tipp: 'W steht oben, p steht unten: geteilt.' },
        { f: 'Gesucht ist p. Du rechnest …', a: ['W × 100 : G', 'G × W', 'W : 100'], tipp: 'W steht oben, G steht unten: geteilt.' }],
      merk: 'W = G × p : 100.   G = W × 100 : p.   p = W × 100 : G.' }
  ];

  /* Station öffnen. ctx: {bz, fertig(nr), zurueck(), introStarten(), introFertig, zustand} */
  function oeffnen(el, nr, ctx) {
    const S = STATIONEN.find(x => x.nr === nr); if (!S) return;
    const Z = ctx.zustand || { phase: 'probe', zi: 0, W: S.start(), geschafft: false, fi: 0, fr: null, tipp: '' };
    const bz = ctx.bz || (x => x);
    if (!Z.fr) Z.fr = S.fragen.map(q => ({ f: q.f, a: mischen(q.a), r: q.a[0], tipp: q.tipp }));
    function karte() {
      if (Z.phase === 'probe') {
        const z = S.ziele[Z.zi], m = S.meldung ? S.meldung(Z.W) : '';
        return '<div class="ws-schritt">Ausprobieren · ' + (Z.zi + 1) + ' von ' + S.ziele.length + '</div>'
          + (Z.geschafft ? '<p class="ws-gut">' + S.gut.call(S, z) + '</p><button class="ws-pri" data-w="weiter">' + (Z.zi + 1 < S.ziele.length ? 'Weiter' : 'Zu den Fragen') + '</button>'
            : '<p class="ws-auftrag">' + S.auftrag.call(S, z) + '</p>' + (m ? '<p class="ws-msg">' + m + '</p>' : ''));
      }
      if (Z.phase === 'fragen') {
        const q = Z.fr[Z.fi];
        return '<div class="ws-schritt">Was siehst du? · Frage ' + (Z.fi + 1) + ' von 3</div><p class="ws-frage">' + q.f + '</p><div class="ws-antw">'
          + q.a.map(x => '<button data-w="antw" data-v="' + x.replace(/"/g, '&quot;') + '">' + x + '</button>').join('') + '</div>' + (Z.tipp ? '<p class="ws-msg">Noch nicht. ' + Z.tipp + '</p>' : '');
      }
      return '<div class="ws-schritt">Merksatz</div><div class="ws-merk">' + S.merk + '</div><button class="ws-pri" data-w="heft">Ins Werkstattheft</button>';
    }
    function zeichne() {
      const stufen = ['probe', 'fragen', 'merk'], ix = stufen.indexOf(Z.phase);
      el.innerHTML = bz('<div class="ws-st"><div class="ws-kopf"><div><small>Station ' + S.nr + '</small><h2>' + S.titel + '</h2></div>'
        + '<ol class="ws-phasen">' + ['Ausprobieren', 'Beobachten', 'Merken'].map((t, i) => '<li class="' + (i < ix ? 'fertig' : i === ix ? 'jetzt' : '') + '">' + t + '</li>').join('') + '</ol></div>'
        + '<div class="ws-grid"><div class="ws-feld">' + S.feld.call(S, Z.W, S.ziele[Z.zi], ctx) + '</div><div class="ws-karte">' + (ctx.vorlesen ? '<button class="pw-laut ws-laut" data-w="laut" aria-label="Vorlesen" title="Vorlesen">'+(window.ZVorlesen?ZVorlesen.icon():'🔊')+'</button>' : '') + karte() + '</div></div></div>');
    }
    function pruefe() { if (Z.phase === 'probe' && !Z.geschafft && S.erfuellt.call(S, Z.W, S.ziele[Z.zi], ctx)) Z.geschafft = true; }
    el.onclick = e => {
      const b = e.target.closest('[data-w]'); if (!b || b.tagName === 'INPUT') return;
      const a = b.dataset.w, v = b.dataset.v;
      if (a === 'zurueck') return ctx.zurueck(Z);
      if (a === 'laut') { const k = el.querySelector('.ws-karte').cloneNode(true); k.querySelectorAll('button:not([data-w=antw])').forEach(x => x.remove()); k.querySelectorAll('.ws-schritt').forEach(x => x.remove()); k.querySelectorAll('[data-w=antw]').forEach(x => { x.textContent = x.textContent + '.'; }); ctx.vorlesen(k.innerHTML); return; }
      if (a === 'intro') return ctx.introStarten(Z);
      if (a === 'weiter') { Z.geschafft = false; if (Z.zi + 1 < S.ziele.length) { Z.zi++; S.neuZiel(Z.W); } else Z.phase = 'fragen'; return zeichne(); }
      if (a === 'antw') { const q = Z.fr[Z.fi]; if (v === q.r) { Z.tipp = ''; if (Z.fi < 2) Z.fi++; else Z.phase = 'merk'; } else { Z.tipp = q.tipp; Z.fehler = (Z.fehler || 0) + 1; } return zeichne(); }
      if (a === 'heft') return ctx.fertig(nr, Z);
      if (Z.phase !== 'probe' || Z.geschafft || !S.klick) return;
      S.klick.call(S, Z.W, a, v, Z.zi); pruefe(); zeichne();
    };
    el.oninput = e => { const t = e.target; if (t.dataset && t.dataset.w === 'p' && S.eingabe && !Z.geschafft) { S.eingabe(Z.W, t.value); pruefe();
      if (Z.geschafft) return zeichne();
      const f = el.querySelector('.ws-feld'), tmp = document.createElement('div'); tmp.innerHTML = bz(S.feld.call(S, Z.W, S.ziele[Z.zi], ctx));
      const neu = [...tmp.children], alt = [...f.children];   // der Regler bleibt stehen, damit das Ziehen weitergeht
      neu.forEach((n, i) => { if (alt[i] && !alt[i].classList.contains('ws-regler')) f.replaceChild(n, alt[i]); }); } };
    pruefe(); zeichne();
    return Z;
  }
  function heftHTML(fertig, bz) {
    bz = bz || (x => x);
    return bz(STATIONEN.map(s => '<li class="' + (fertig[s.nr] ? 'da' : 'nein') + '"><b>' + s.nr + ' · ' + s.titel + '</b>' + (fertig[s.nr] ? '<p>' + s.merk + '</p>' : '<p class="leer">Noch offen. Dieser Merksatz kommt nach Station ' + s.nr + '.</p>') + '</li>').join(''));
  }
  window.PLWerkstatt = { STATIONEN, oeffnen, heftHTML, dreisatzSVG };
})();
