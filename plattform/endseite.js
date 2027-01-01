/* =========================================================================
   Zahlorama – Endseite der normalen Spiele (nicht MuDiverse)
   Datei: plattform/endseite.js · Version 1.7.0 (01.01.2027: iPad quer zweispaltig ohne Scrollen, bis zu 4 Knöpfe · 1.6.0 27.12.2026: eigenes Monster vor seiner Kulisse oben auf der Karte · 1.5.0 26.12.2026: optional „wort“ und „satz“; 1.4.0: XP für das eigene Monster)

   Alle normalen Spiele zeigen am Ende einer Runde dieselbe Seite:
   Lob mit Namen · große Zahl „x von y richtig“ · ein Lob-Satz mit 🔊 · höchstens vier Knöpfe.
   Querformat (iPad quer, 1.7.0): links Monster, Lob und Zahl, rechts Satz, Hinweise und Knöpfe – alles ohne Scrollen.
   Keine Aufgabenliste, keine Fehlerarten (die stehen in der Auswertung der Lehrkraft).

   Einbau:
     <script src="../plattform/endseite.js"></script>
     ZEndseite.zeigen({
       richtig: 8, gesamt: 10, name: 'Mia',
       knoepfe: [
         { text: 'Nochmal üben', aktion: () => … },                 // 1. Knopf = Hauptknopf
         { text: 'Fehler-Aufgaben üben', aktion: () => … },         // optional, spieleigen
         { text: 'Zur Startseite', aktion: () => … }
       ],
       hinweis: { text: 'Super! Stufe 2 ist jetzt offen.', art: 'neu' }   // optional (plattform/stufen.js): neu | sicher | geschafft
     });
       wort: 'gelöst',                                            // optional: statt „richtig“ („x von y gelöst“)
       satz: '6 davon ganz allein.'                               // optional: eigener Satz statt Lob-Satz
     ZEndseite.schliessen();   // schließt die Seite (passiert auch automatisch beim Tippen auf einen Knopf)
     ZEndseite.auftrag(info);  // kommt von plattform/auftrag.js (über den Spielkern), vor oder nach zeigen():
                               // Abschnitt „Deine Aufgabe“ mit Balken; ist sie gerade fertig: „Aufgabe geschafft!“,
                               // Konfetti und Hauptknopf „Zu meinen Aufgaben“. Ohne Auftrag bleibt die Seite wie bisher.
     ZEndseite.xp(x);          // kommt vom Spielkern (K.monsterXP), vor oder nach zeigen(): x = Ergebnis von MonsterProfil.xpRunde
                               // → „+30 XP für dein Monster“, beim Levelaufstieg „Dein Monster ist jetzt Level 6!“

   Beachtet die Einstellungen des Kindes (plattform/einstellungen.js):
   data-pe-bewegung="wenig" → kein Konfetti, keine Animation · --pe-schrift-faktor → große Schrift ·
   data-pe-kontrast="hoch" → starker Kontrast. Eigenes Aussehen im Shadow DOM.
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZEndseite) return;

  // Lob in vier Stufen. {n} = Name. Immer positiv, lobt das Üben. Je Stufe wechseln die Sätze.
  var LOB = [
    { ab: 1,   titel: ['Super, {n}!', 'Spitze, {n}!', 'Klasse, {n}!'],
               satz: ['Alles richtig! Du bist ein Rechenprofi.', 'Alles richtig! Das hast du toll gemacht.', 'Alles richtig! Super gerechnet.'] },
    { ab: 0.8, titel: ['Toll gemacht, {n}!', 'Sehr gut, {n}!'],
               satz: ['Fast alles richtig. Weiter so!', 'Du hast sehr gut gerechnet.'] },
    { ab: 0.5, titel: ['Gut geübt, {n}!', 'Prima, {n}!'],
               satz: ['Mit jeder Runde wirst du sicherer.', 'Du bist auf einem guten Weg.'] },
    { ab: 0,   titel: ['Schön, dass du geübt hast, {n}!', 'Toll, dass du dranbleibst, {n}!'],
               satz: ['Üben macht stark. Probier es gleich noch einmal!', 'Jede Runde macht dich besser.'] }
  ];

  var host = null, root = null, letzte = {}, jetzt = null, afWartet = null, xpWartet = null;

  function wahl(liste, stufe, art) {   // nicht zweimal hintereinander derselbe Satz
    var k = stufe + art, i = Math.floor(Math.random() * liste.length);
    if (liste.length > 1 && i === letzte[k]) i = (i + 1) % liste.length;
    letzte[k] = i; return liste[i];
  }
  function mitName(t, name) {
    return name ? t.replace('{n}', name) : t.replace(', {n}', '').replace(' {n}', '');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var wenigBewegung = function () {
    return document.documentElement.getAttribute('data-pe-bewegung') === 'wenig' ||
      (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  var kannSprechen = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  function sprechen(text) {
    if (!kannSprechen) return;
    if (window.ZVorlesen) { ZVorlesen.sprechen(text); return; }   // gemeinsame Stimme und Knopf (plattform/vorlesen.js)
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 0.9;
      var v = speechSynthesis.getVoices().filter(function (x) { return /^de/i.test(x.lang); })[0]; if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* */ }
  }

  var CSS = [
    ':host{all:initial;position:fixed;inset:0;z-index:2147483000;display:block;--f:var(--pe-schrift-faktor,1);',
    '--akzent:#2563eb;--akzent2:#7c3aed;--text:#1f2937;--leise:#5b6470;--karte:#ffffff;--linie:#e5e7eb;--gut:#16a34a;--ring:#e8edf5;',
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--text)}',
    '@media (prefers-color-scheme:dark){:host(:not(.hell)){--text:#eef2f6;--leise:#b3bdc8;--karte:#1f2731;--linie:#3a4653;--ring:#2c3744;--gut:#4ade80}}',
    ':host(.kontrast){--akzent:#0039a6;--akzent2:#0039a6;--text:#000;--leise:#000;--karte:#fff;--linie:#000;--gut:#00561b;--ring:#c9d1db}',
    '*{box-sizing:border-box}',
    '.grund{position:absolute;inset:0;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));',
    'background:radial-gradient(circle at 10% 6%,rgba(255,170,100,.5),transparent 40%),radial-gradient(circle at 92% 92%,rgba(110,160,255,.42),transparent 42%),linear-gradient(155deg,#ffe9d2,#e6f1ff 52%,#efe3ff)}',   // gleicher Hintergrund wie die Spiele (plattform/spiele.css)
    '@media (prefers-color-scheme:dark){:host(:not(.hell)) .grund{background:radial-gradient(circle at 10% 6%,rgba(255,140,70,.18),transparent 40%),radial-gradient(circle at 92% 92%,rgba(90,130,255,.22),transparent 42%),linear-gradient(155deg,#1b2233,#182a45 52%,#2a2149)}}',
    ':host(.kontrast) .grund{background:#fff}',
    '.karte{position:relative;margin:auto;width:100%;max-width:460px;background:var(--karte);border-radius:28px;padding:calc(28px*var(--f)) 22px 22px;text-align:center;',
    'box-shadow:0 18px 50px rgba(30,40,80,.18);border:2px solid var(--linie)}',
    ':host(.kontrast) .karte{border-width:3px;box-shadow:none}',
    'h1{margin:0 0 4px;font-size:calc(30px*var(--f));line-height:1.15;font-weight:850;letter-spacing:-.01em;',
    'background:linear-gradient(90deg,var(--akzent),var(--akzent2));-webkit-background-clip:text;background-clip:text;color:transparent}',
    ':host(.kontrast) h1{color:#000;background:none}',
    '.ring{position:relative;width:calc(190px*var(--f));max-width:62vw;aspect-ratio:1;margin:18px auto 10px;container-type:inline-size}',
    '.ring svg{width:100%;height:100%;transform:rotate(-90deg)}',
    '.ring .bahn{fill:none;stroke:var(--ring);stroke-width:14}',
    '.ring .wert{fill:none;stroke:url(#zverlauf);stroke-width:14;stroke-linecap:round;transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)}',
    ':host(.kontrast) .ring .wert{stroke:#0039a6}',
    '.mitte{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}',
    '.zahl{font-size:min(calc(72px*var(--f)),38cqw);font-weight:900;line-height:1;font-variant-numeric:tabular-nums}',
    '.von{font-size:min(calc(18px*var(--f)),9cqw);font-weight:700;color:var(--leise);margin-top:4px}',
    '.satz{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0 22px;font-size:calc(19px*var(--f));line-height:1.35;font-weight:600}',
    '.laut{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid var(--akzent);background:var(--karte);color:var(--akzent);font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.knoepfe{display:grid;gap:10px}',
    'button.k{width:100%;min-height:calc(56px*var(--f));border-radius:16px;font:inherit;font-size:calc(19px*var(--f));font-weight:750;cursor:pointer;padding:8px 14px;',
    'border:2px solid var(--linie);background:var(--karte);color:var(--text);box-shadow:0 3px 0 var(--linie)}',
    'button.k.haupt{border:0;color:#fff;background:linear-gradient(90deg,var(--akzent),var(--akzent2));box-shadow:0 4px 0 rgba(37,50,140,.35)}',
    ':host(.kontrast) button.k.haupt{background:#0039a6}',
    'button:active{transform:translateY(2px)}',
    'button:focus-visible{outline:4px solid #f59e0b;outline-offset:3px}',
    /* Eigenes Monster vor seiner Kulisse, im Breitformat (1.6.0) */
    '.mb{width:100%;aspect-ratio:1800/760;border-radius:20px;overflow:hidden;margin:calc(-8px*var(--f)) 0 14px;box-shadow:0 4px 14px rgba(30,40,80,.16)}',
    '.mb .mstage{width:100%;height:100%}',
    ':host(.kontrast) .mb{box-shadow:none;border:3px solid #000}',
    /* Hinweis zur Stufe (plattform/stufen.js) */
    '.hw-z{margin:0 0 16px}.hw{display:inline-block;padding:8px 16px;border-radius:999px;font-weight:800;font-size:calc(16px*var(--f));line-height:1.3;background:#e0e7ff;color:#1e3a8a}',
    '.hw.neu,.hw.sicher{background:#dcfce7;color:#14532d}.hw.geschafft{background:#ffedd5;color:#7c2d12}',
    ':host(.kontrast) .hw{background:#fff;color:#000;border:3px solid #000}',
    /* XP für das eigene Monster */
    '.xp-z:empty{display:none}.xp-z{margin:0 0 16px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.xp{display:inline-block;padding:8px 16px;border-radius:999px;font-weight:800;font-size:calc(16px*var(--f));line-height:1.3;background:#fef3c7;color:#78350f}.xp.lv{background:#ede9fe;color:#4c1d95}.xp.leise{background:transparent;color:var(--leise);font-weight:650}',
    '@media (prefers-color-scheme:dark){:host(:not(.hell)) .xp{background:#4a3a12;color:#fde68a}:host(:not(.hell)) .xp.lv{background:#352a5c;color:#ddd6fe}:host(:not(.hell)) .xp.leise{background:transparent}}',
    ':host(.kontrast) .xp{background:#fff;color:#000;border:3px solid #000}',
    /* Deine Aufgabe (plattform/auftrag.js) */
    '.af{margin:0 0 16px;padding:12px 16px;border-radius:18px;background:#eef2ff;text-align:left;border:2px solid transparent}',
    '.af b{display:block;font-size:calc(14px*var(--f));color:var(--leise);font-weight:750}',
    '.af .aft{display:flex;justify-content:space-between;gap:10px;align-items:baseline;font-size:calc(18px*var(--f));font-weight:800;margin:2px 0 8px}',
    '.af .afb{height:12px;border-radius:6px;background:#dbe3f3;overflow:hidden}.af .afb i{display:block;height:100%;border-radius:6px;background:#16a34a;transition:width .8s}',
    '.af.ok{background:#dcfce7;border-color:#86efac}.af.ok b{color:#14532d}.af.ok .aft{color:#14532d}',
    '.af.nein{background:transparent;padding:0;text-align:center}.af.nein span{color:var(--leise);font-size:calc(15px*var(--f));font-weight:600}',
    '@media (prefers-color-scheme:dark){:host(:not(.hell)) .af{background:#26324a}:host(:not(.hell)) .af .afb{background:#3a4653}:host(:not(.hell)) .af.ok{background:#173d27;border-color:#2f7a48}:host(:not(.hell)) .af.ok b,:host(:not(.hell)) .af.ok .aft{color:#bbf7d0}:host(:not(.hell)) .af.nein{background:transparent}}',
    ':host(.kontrast) .af{background:#fff;border:3px solid #000}:host(.kontrast) .af .afb i{background:#00561b}',
    /* Einblenden */
    '.karte{animation:rein .45s cubic-bezier(.2,.8,.2,1) both}',
    '@keyframes rein{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}',
    ':host(.ruhig) .karte{animation:none}:host(.ruhig) .ring .wert{transition:none}',
    /* Konfetti */
    '.konfetti{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:28px}',
    '.konfetti i{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;opacity:0;animation:fall 1.6s ease-in forwards}',
    '@keyframes fall{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(420px) rotate(540deg)}}',
    /* Kleine Handys: kleinerer Ring, weniger Abstand */
    '@media (max-height:640px) and (orientation:portrait){.karte{padding:20px 16px 16px}.ring{width:calc(150px*var(--f));margin:12px auto 6px}.zahl{font-size:min(calc(58px*var(--f)),38cqw)}h1{font-size:calc(26px*var(--f))}.satz{margin:4px 0 14px;font-size:calc(17px*var(--f))}button.k{min-height:calc(50px*var(--f))}}',
    '@media (max-height:640px) and (orientation:portrait){.mb{width:78%;margin:0 auto 10px}}',
    /* Querformat mit wenig Höhe: Zahl neben dem Text (dort ohne Monster-Bild, kein Platz) */
    '@media (orientation:landscape) and (max-height:520px){.mb{display:none}}',
    '@media (orientation:landscape) and (max-height:520px){.karte{max-width:720px;display:grid;grid-template-columns:auto 1fr;column-gap:24px;align-items:center;text-align:left;padding:18px}',
    '.ring{grid-row:1/4;width:calc(150px*var(--f));margin:0}h1{font-size:calc(26px*var(--f))}.satz{justify-content:flex-start;margin:6px 0 14px}.knoepfe{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}}',
    /* Linke und rechte Hälfte (1.7.0): sonst unsichtbar (die Teile stehen untereinander wie bisher) */
    '.li,.re{display:contents}',
    /* iPad quer und Laptop (1.7.0): zwei Spalten, damit alles ohne Scrollen passt */
    '@media (orientation:landscape) and (min-height:521px) and (max-height:980px) and (min-width:740px){.grund{align-items:center}',
    '.karte{max-width:880px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);column-gap:30px;align-items:center;padding:calc(22px*var(--f)) 26px 22px}',
    '.li,.re{display:flex;flex-direction:column;min-width:0}.li{align-items:center}.re{justify-content:center}',
    '.mb{margin:0 0 12px}h1{font-size:calc(28px*var(--f))}.ring{width:calc(min(180px,25vh)*var(--f));margin:12px auto 0}',
    '.satz{margin:0 0 14px}.hw-z,.xp-z,.af{margin-bottom:12px}.knoepfe{gap:9px}button.k{min-height:calc(min(54px,7.4vh)*var(--f))}}'
  ].join('');

  function zeigen(o) {
    o = o || {};
    var gesamt = Math.max(0, +o.gesamt || 0), richtig = Math.max(0, Math.min(gesamt, +o.richtig || 0));
    var anteil = gesamt ? richtig / gesamt : 0, name = String(o.name || '').trim();
    var s = 0; while (s < LOB.length - 1 && anteil < LOB[s].ab) s++;
    var titel = mitName(wahl(LOB[s].titel, s, 't'), name), satz = o.satz || wahl(LOB[s].satz, s, 's');   // o.satz: eigener Satz eines Spiels (optional)
    var wort = o.wort ? String(o.wort) : 'richtig';
    var knoepfe = (o.knoepfe || []).filter(function (k) { return k && k.text; }).slice(0, 4);
    var hw = o.hinweis && o.hinweis.text ? o.hinweis : null, hwArt = hw && /^(neu|sicher|geschafft)$/.test(hw.art || '') ? hw.art : 'info';

    schliessen();
    host = document.createElement('zahlorama-endseite');
    root = host.attachShadow({ mode: 'open' });
    var d = document.documentElement, ruhig = wenigBewegung();
    if (ruhig) host.classList.add('ruhig');
    if (d.getAttribute('data-pe-kontrast') === 'hoch') host.classList.add('kontrast');
    if (d.getAttribute('data-theme') === 'light') host.classList.add('hell');

    var U = 2 * Math.PI * 80, ziel = U * (1 - anteil);
    var vorlesen = titel + ' Du hast ' + richtig + ' von ' + gesamt + ' Aufgaben ' + wort + '. ' + satz + (hw ? ' ' + hw.text : '');
    var mcss = document.getElementById('mstage-css');   // Monster-Zeichnung (kern/monster.js) auch im Shadow DOM
    root.innerHTML = '<style>' + CSS + (window.ZVorlesen ? ZVorlesen.css : '') + (mcss ? mcss.textContent : '') + '</style>' +
      '<div class="grund"><div class="karte" role="dialog" aria-modal="true" aria-labelledby="t">' +
      '<div class="konfetti" aria-hidden="true"></div>' +
      '<div class="li">' + monsterBuehne(anteil) +
      '<h1 id="t">' + esc(titel) + '</h1>' +
      '<div class="ring" role="img" aria-label="' + richtig + ' von ' + gesamt + ' ' + esc(wort) + '">' +
      '<svg viewBox="0 0 180 180" aria-hidden="true"><defs><linearGradient id="zverlauf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>' +
      '<circle class="bahn" cx="90" cy="90" r="80"/><circle class="wert" cx="90" cy="90" r="80" stroke-dasharray="' + U.toFixed(1) + '" stroke-dashoffset="' + (ruhig ? ziel : U).toFixed(1) + '"/></svg>' +
      '<div class="mitte"><span class="zahl">' + richtig + '</span><span class="von">von ' + gesamt + ' ' + esc(wort) + '</span></div></div></div>' +
      '<div class="re"><p class="satz"><span>' + esc(satz) + '</span>' + (kannSprechen ? '<button class="laut" type="button" aria-label="Vorlesen">' + (window.ZVorlesen ? ZVorlesen.icon() : '🔊') + '</button>' : '') + '</p>' +
      (hw ? '<p class="hw-z"><span class="hw ' + hwArt + '">' + esc(hw.text) + '</span></p>' : '') +
      '<div class="xp-z"></div>' +
      '<div class="af-z"></div>' +
      '<div class="knoepfe">' + knoepfe.map(function (k, i) { return '<button class="k' + (i === 0 ? ' haupt' : '') + '" type="button" data-i="' + i + '">' + esc(k.text) + '</button>'; }).join('') + '</div></div>' +
      '</div></div>';
    document.body.appendChild(host);
    jetzt = { knoepfe: knoepfe, ruhig: ruhig, vorlesen: vorlesen };

    var laut = root.querySelector('.laut'); if (laut) laut.addEventListener('click', function () { sprechen(jetzt ? jetzt.vorlesen : vorlesen); });
    knoepfeBinden();
    // Ring füllt sich, Konfetti ab 80 %
    if (!ruhig) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { var w = root && root.querySelector('.wert'); if (w) w.setAttribute('stroke-dashoffset', ziel.toFixed(1)); }); });
      if (anteil >= 0.8) {
        var kf = root.querySelector('.konfetti'), farben = ['#f97316', '#2563eb', '#16a34a', '#a855f7', '#eab308', '#ec4899'], h = '';
        for (var i = 0; i < 36; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + farben[i % farben.length] + ';animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's;animation-duration:' + (1.3 + Math.random() * 0.9).toFixed(2) + 's"></i>';
        kf.innerHTML = h;
      }
    }
    if (afWartet && Date.now() - afWartet.t < 8000) auftrag(afWartet.info);
    afWartet = null;
    if (xpWartet && Date.now() - xpWartet.t < 8000) xp(xpWartet.x);
    xpWartet = null;
    return { titel: titel, satz: satz, vorlesen: vorlesen };
  }
  /* Eigenes Monster jubelt vor seiner Kulisse (27.12.2026, Wunsch Tobias: Kulisse öfter zeigen). Nur wenn das Spiel
     kern/monster.js und kern/monster-profil.js geladen hat; sonst bleibt die Seite wie bisher. */
  function monsterBuehne(anteil) {
    try {
      var M = window.MonsterProfil; if (!M || typeof monsterStage !== 'function') return '';
      var expr = anteil >= 0.8 ? 'jubel' : anteil >= 0.5 ? 'freude' : 'aufmuntern';
      return '<div class="mb" aria-hidden="true">' + monsterStage(Object.assign({}, M.zeichenDaten({}), { blink: true, deko: 0, expr: expr })) + '</div>';
    } catch (e) { return ''; }
  }
  function knoepfeBinden() {
    Array.prototype.forEach.call(root.querySelectorAll('button.k'), function (b) {
      b.addEventListener('click', function () { var k = jetzt.knoepfe[+b.getAttribute('data-i')]; schliessen(); if (k && k.aktion) k.aktion(); });
    });
  }
  function konfetti() {
    var kf = root && root.querySelector('.konfetti'); if (!kf || jetzt.ruhig) return;
    var farben = ['#f97316', '#2563eb', '#16a34a', '#a855f7', '#eab308', '#ec4899'], h = '';
    for (var i = 0; i < 36; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + farben[i % farben.length] + ';animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's;animation-duration:' + (1.3 + Math.random() * 0.9).toFixed(2) + 's"></i>';
    kf.innerHTML = h;
  }
  /* Abschnitt „Deine Aufgabe“ (plattform/auftrag.js). info = { zaehlt, text, n, soll, einheit, anteil, fertigJetzt, alleFertig, rest, basis } */
  function auftrag(info) {
    if (!info) return;
    if (!host || !root) { afWartet = { info: info, t: Date.now() }; return; }
    var z = root.querySelector('.af-z'); if (!z) return;
    if (!info.zaehlt) { z.innerHTML = '<div class="af nein"><span>Diese Runde zählt nicht für deine Aufgabe.</span></div>'; return; }
    var menge = function (n) { return info.einheit === 'minuten' ? n + (n === 1 ? ' Minute' : ' Minuten') : n + (n === 1 ? ' Runde' : ' Runden'); };
    var ok = !!info.fertigJetzt, titel = ok ? (info.alleFertig ? 'Alle Aufgaben geschafft!' : 'Aufgabe geschafft!') : info.rest || '';
    z.innerHTML = '<div class="af' + (ok ? ' ok' : '') + '" role="status"><b>' + (ok ? (info.alleFertig ? 'Jetzt darfst du frei spielen.' : 'Deine Aufgabe') : 'Deine Aufgabe') + '</b>'
      + '<div class="aft"><span>' + esc(titel) + '</span><span>' + Math.min(info.n, info.soll) + ' von ' + menge(info.soll) + '</span></div>'
      + '<div class="afb" role="img" aria-label="' + Math.min(info.n, info.soll) + ' von ' + menge(info.soll) + '"><i style="width:' + Math.round(Math.max(0, Math.min(1, +info.anteil || 0)) * 100) + '%"></i></div></div>';
    jetzt.vorlesen += ' ' + titel + ' ' + Math.min(info.n, info.soll) + ' von ' + menge(info.soll) + '.';
    if (ok) {
      var zu = { text: 'Zu meinen Aufgaben', aktion: function () { location.href = (info.basis || '../') + 'plattform.html#/kind'; } };
      jetzt.knoepfe = [zu].concat(jetzt.knoepfe.filter(function (k) { return k.text !== zu.text; })).slice(0, 3);
      var kn = root.querySelector('.knoepfe');
      if (kn) { kn.innerHTML = jetzt.knoepfe.map(function (k, i) { return '<button class="k' + (i === 0 ? ' haupt' : '') + '" type="button" data-i="' + i + '">' + esc(k.text) + '</button>'; }).join(''); knoepfeBinden(); }
      konfetti();
    }
  }
  /* XP für das eigene Monster (über den Spielkern). x = { xp, gekappt, levelVorher, level } */
  function xp(x) {
    if (!x) return;
    if (!host || !root) { xpWartet = { x: x, t: Date.now() }; return; }
    var z = root.querySelector('.xp-z'); if (!z) return;
    var h = '', t = '';
    if (x.xp > 0) { h += '<span class="xp">+' + x.xp + ' XP für dein Monster</span>'; t += ' Dein Monster bekommt ' + x.xp + ' XP.'; }
    else if (x.gekappt) { h += '<span class="xp leise">Dein Monster hat heute schon genug XP gesammelt.</span>'; t += ' Dein Monster hat heute schon genug XP gesammelt.'; }
    if (x.level > x.levelVorher) { h += '<span class="xp lv">Dein Monster ist jetzt Level ' + x.level + '!</span>'; t += ' Dein Monster ist jetzt Level ' + x.level + '!'; }
    z.innerHTML = h;
    if (jetzt) jetzt.vorlesen += t;
  }
  function schliessen() {
    if (kannSprechen) try { speechSynthesis.cancel(); } catch (e) { /* */ }
    if (host && host.parentNode) host.parentNode.removeChild(host);
    host = root = null; jetzt = null;
  }
  window.ZEndseite = { zeigen: zeigen, schliessen: schliessen, auftrag: auftrag, xp: xp, offen: function () { return !!host; }, version: '1.6.0' };
})();
