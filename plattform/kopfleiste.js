/* =========================================================================
   Zahlorama – Kopfleiste aller Spiele (Baustein, Variante B „Schwebende Kapsel“, 23.12.2026)
   Eine runde Kapsel mit Abstand zum Rand, hell oder dunkel. Fester Aufbau:
     Monster · Zurück oder Beenden · Spielname (darunter optional eine kleine Zeile)
     · eigene Knöpfe und Infokästchen des Spiels · Coins des Spiels · Zahnrad
     · Fortschritt als dünne Linie am unteren Rand der Kapsel.
   Aussehen und Verhalten stehen NUR hier. Ändert sich etwas, ändert es sich in allen Spielen.

   Zwei Wege, die Leiste zu bauen:
   1) Feste Leiste im HTML (normale Spiele):
        <header class="zr-kopf mit-infos" data-coins="pizza">
          <button id="abortBtn" class="zr-knopf abort">…<span class="zr-weg">Beenden</span></button>
          <h1 class="zr-kopf-titel">Spielname</h1>
          <div class="zr-kopf-infos"><span class="zr-chip">Runde 1/10</span> …</div>
          <button class="zr-rund gear" aria-label="Einstellungen">…</button>
        </header>
        <div class="zr-balken"><i id="hudBar"></i></div>
      Der Baustein holt den Balken in die Kapsel, setzt die Coins (data-coins = Geldbörse:
      mudi, plumi, pizza, prozent, monster) und – über kern/umkleiden-knopf.js – das Monster links ein.
   2) Leiste als HTML-Text (Spiele, die ihre Ansichten selbst zeichnen):
        ZKopf.html({ titel, unter, zurueck, beenden, infos, knoepfe, coins, zahnrad, fortschritt, dunkel, klebt, monster })
      - zurueck / beenden / zahnrad: Attribute als Text, z. B. 'data-action="back"' (true = ohne Attribute)
      - beenden kann ein Objekt sein: { attrs, text, warn }
      - infos: Texte für Infokästchen; knoepfe: [{ text, icon, zahl, attrs, aria, bereit }]
        icon: zurueck, x, zahnrad, stern, heft, karten, pokal, ziel, liste, laden, hilfe
      - coins: { k: 'mudi', wert, attrs } (attrs → Knopf, z. B. zum Laden); ohne wert: Kontostand aus dem Monster-Profil
      - fortschritt: 0 … 1 (null = keine Linie); dunkel: true erzwingt die dunkle Kapsel
      - klebt: true = bleibt beim Scrollen oben; monster: eigenes HTML oder false (sonst ZUmkleiden.monsterHTML())
   Knopf „Zahlorama“ (ab 25.12.2026, Variante B): Der Baustein setzt links einen Knopf mit Haus ein, der zur Startseite
   der Lernplattform führt. Er erscheint nur, wenn in der Leiste kein „Beenden“, kein „Zurück“ und kein eigener Link zur
   Plattform zu sehen ist – also auf der Startseite des Spiels, nie in einer Runde. Abschalten: data-heim="aus" am
   <header> bzw. ZKopf.html({ heim: false }).
   Hell oder dunkel: von selbst nach Systemeinstellung bzw. data-theme am <html>; Klasse „dunkel“ erzwingt dunkel,
   Klasse „hell“ erzwingt hell. Starker Kontrast und große Schrift (Einstellungen-Baustein) werden beachtet.
   ========================================================================= */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const SVG = (d, extra) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + d + '</svg>';
  const ICON = {
    zurueck: SVG('<path d="M15 5l-7 7 7 7"/>', ' stroke-width="2.6"'),
    x: SVG('<path d="M6 6l12 12M18 6L6 18"/>', ' stroke-width="2.8"'),
    zahnrad: SVG('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', ' stroke-width="2"'),
    stern: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" fill="#f7c948" stroke="#d9a441" stroke-width="1.2"/></svg>',
    heft: SVG('<path d="M5 4h11l3 3v13H5z"/><path d="M9 9h7M9 13h7M9 17h4"/>', ' stroke-width="2"'),
    karten: SVG('<rect x="4" y="5" width="11" height="15" rx="2"/><path d="M9 3h9a2 2 0 0 1 2 2v13"/>', ' stroke-width="2"'),
    pokal: SVG('<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/>', ' stroke-width="2"'),
    ziel: SVG('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>', ' stroke-width="2"'),
    liste: SVG('<path d="M5 6h14M5 12h14M5 18h9"/>', ' stroke-width="2"'),
    laden: SVG('<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6"/>', ' stroke-width="2"'),
    heim: SVG('<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5"/>', ' stroke-width="2.2"'),
    hilfe: SVG('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8M12 17.2v.1"/>', ' stroke-width="2"')
  };

  /* ---------- Aussehen (nur hier) ---------- */
  function stil() {
    if (document.getElementById('zk-css')) return;
    const st = document.createElement('style'); st.id = 'zk-css';
    const HELL = '--zk-bg:#fff;--zk-text:#1f2a44;--zk-leise:#5b6478;--zk-chip:#eef3ff;--zk-chip-text:#1f2a44;--zk-akzent:#1f63c9;--zk-rand:rgba(31,42,68,.08);--zk-schatten:0 6px 18px rgba(31,42,68,.12);--zk-grund:rgba(31,42,68,.07);--zk-warn-bg:#fdecec;--zk-warn:#b42318;--zk-fokus:#1f63c9;';
    const DUNKEL = '--zk-bg:#1d1747;--zk-text:#fff;--zk-leise:#d6d0ff;--zk-chip:rgba(255,255,255,.13);--zk-chip-text:#fff;--zk-akzent:#ffd23f;--zk-rand:rgba(255,255,255,.12);--zk-schatten:0 6px 18px rgba(0,0,0,.35);--zk-grund:rgba(255,255,255,.1);--zk-warn-bg:rgba(255,110,110,.2);--zk-warn:#ffc2bb;--zk-fokus:#ffd23f;';
    st.textContent = ':root{' + HELL + '}'
      + '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){' + DUNKEL + '}}:root[data-theme="dark"]{' + DUNKEL + '}'
      + '.zr-kopf.dunkel{' + DUNKEL + '}.zr-kopf.hell{' + HELL + '}'
      + ':root[data-pe-kontrast="hoch"] .zr-kopf{--zk-bg:#fff;--zk-text:#000;--zk-leise:#000;--zk-chip:#fff;--zk-chip-text:#000;--zk-akzent:#0039a6;--zk-rand:#000;--zk-grund:#c9d1db;--zk-warn-bg:#fff;--zk-warn:#8a0000;--zk-fokus:#0039a6}'
      // Kapsel
      + '.zr-kopf{position:relative;display:flex;align-items:center;gap:10px;min-height:66px;margin:12px 12px 6px;padding:8px 12px 10px 10px;border-radius:22px;background:var(--zk-bg);color:var(--zk-text);border:1px solid var(--zk-rand);box-shadow:var(--zk-schatten);box-sizing:border-box;'
      + 'font:600 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-backdrop-filter:none;backdrop-filter:none}'
      + '.zr-kopf.voll{width:calc(100vw - 24px);margin-left:calc(50% - 50vw + 12px);margin-right:0}'
      + '.zr-kopf.klebt{position:sticky;top:8px;z-index:20}'
      + '.zr-kopf>.zr-mon{position:relative;display:inline-flex;flex:none;width:48px;height:48px;margin:0;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:rgba(127,127,127,.15);box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;text-decoration:none}'
      + '.zr-kopf>.zr-mon .mstage,.zr-kopf>.zr-mon>svg{width:100%;height:100%;border-radius:50%}'
      + '.zr-kopf .zr-mon-lv{position:absolute;right:-5px;bottom:-5px;min-width:20px;height:20px;padding:0 4px;border-radius:10px;background:#ffd23f;color:#3a1d00;font:800 11px/16px system-ui,sans-serif;text-align:center;border:2px solid #fff;box-sizing:border-box}'
      + '.zr-kopf .zk-titelblock{display:flex;flex-direction:column;min-width:0}'
      + '.zr-kopf .zr-kopf-titel{margin:0;font:900 21px/1.15 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--zk-text);-webkit-text-fill-color:currentColor;background:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}'
      + '.zr-kopf .zk-unter{font-size:13px;font-weight:700;color:var(--zk-leise);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.zr-kopf .zr-kopf-infos{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-left:auto;min-width:0}'
      // Kästchen und Knöpfe
      + '.zr-kopf .zr-chip,.zr-kopf .zk-coins{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 13px;border-radius:20px;border:0;background:var(--zk-chip);color:var(--zk-chip-text);font:800 15px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;white-space:nowrap;box-shadow:none;margin:0;box-sizing:border-box;text-decoration:none}'
      + '.zr-kopf button.zr-chip,.zr-kopf button.zk-coins{cursor:pointer}'
      + '.zr-kopf .zr-chip svg{width:18px;height:18px;flex:none}.zr-kopf .zk-coins svg{width:24px;height:24px}'
      + '.zr-kopf .zk-zahl{display:inline-block;min-width:18px;padding:0 6px;border-radius:9px;background:#c2185b;color:#fff;font-size:12px;line-height:18px;text-align:center}'
      + '.zr-kopf .zr-chip.bereit{box-shadow:0 0 0 2px var(--zk-akzent) inset}'
      + '.zr-kopf .zr-knopf{display:inline-flex;align-items:center;gap:6px;flex:none;min-height:40px;margin:0;padding:0 14px;border-radius:20px;border:0;background:var(--zk-chip);color:var(--zk-chip-text);font:800 15px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;box-shadow:none}'
      + '.zr-kopf .zr-knopf.abort,.zr-kopf #abortBtn,.zr-kopf #ex,.zr-kopf .zr-knopf.warn{background:var(--zk-warn-bg);color:var(--zk-warn)}'
      + '.zr-kopf .zr-knopf.warn{box-shadow:0 0 0 2px var(--zk-warn) inset}'
      + '.zr-kopf .zr-knopf svg{width:16px;height:16px;flex:none}'
      + '.zr-kopf .zr-rund{flex:none;display:grid;place-items:center;width:44px;height:44px;min-width:0;min-height:0;margin:0;padding:0;border-radius:50%;border:0;background:var(--zk-chip);color:var(--zk-chip-text);cursor:pointer;box-shadow:none}'
      + '.zr-kopf .zr-rund svg{width:22px;height:22px}'
      + '.zr-kopf .zr-knopf:focus-visible,.zr-kopf .zr-rund:focus-visible,.zr-kopf .zr-chip:focus-visible,.zr-kopf .zk-coins:focus-visible{outline:3px solid var(--zk-fokus);outline-offset:2px}'
      + '.zr-kopf a[href*="plattform.html"]:not(.zk-heim){display:none!important}'   // eigener Plattform-Link eines Spiels: der Knopf „Zahlorama“ ersetzt ihn
      + '.zr-kopf .zr-knopf.zk-heim{text-decoration:none;color:var(--zk-akzent);box-shadow:0 0 0 2px var(--zk-akzent) inset}.zr-kopf .zr-knopf.zk-heim svg{width:18px;height:18px}'
      + '.zr-kopf [hidden]{display:none!important}'
      // Fortschritt als Linie am unteren Rand
      + '.zr-kopf .zr-balken{position:absolute;left:16px;right:16px;bottom:4px;height:4px;width:auto;margin:0;border-radius:2px;background:var(--zk-grund);overflow:hidden}'
      + '.zr-kopf .zr-balken>i{display:block;height:100%;width:0;background:var(--zk-akzent);border-radius:2px;transition:width .4s}'
      + '[data-pe-bewegung="wenig"] .zr-kopf .zr-balken>i{transition:none}'
      + ':root[data-pe-kontrast="hoch"] .zr-kopf{border-width:3px;box-shadow:none}:root[data-pe-kontrast="hoch"] .zr-kopf .zr-chip,:root[data-pe-kontrast="hoch"] .zr-kopf .zr-knopf,:root[data-pe-kontrast="hoch"] .zr-kopf .zr-rund,:root[data-pe-kontrast="hoch"] .zr-kopf .zk-coins{border:2px solid #000}'
      + '[data-pe-schrift="gross"] .zr-kopf .zr-chip,[data-pe-schrift="gross"] .zr-kopf .zr-knopf,[data-pe-schrift="gross"] .zr-kopf .zk-coins{font-size:18px}[data-pe-schrift="gross"] .zr-kopf .zr-kopf-titel{font-size:24px}'
      // schmal: Spielname weg, Knöpfe nur mit Zeichen
      + '@media (max-width:760px){.zr-kopf .zk-wort{display:none}.zr-kopf button.zr-chip:has(svg){padding:0 11px}}'
      + '@media (max-width:640px){.zr-kopf.mit-infos .zk-titelblock,.zr-kopf.mit-infos>.zr-kopf-titel{display:none}.zr-kopf{gap:7px;margin:10px 10px 6px;padding:7px 8px 10px}.zr-kopf .zr-chip,.zr-kopf .zk-coins{font-size:14px;padding:0 10px}.zr-kopf .zr-kopf-infos{gap:6px}}'
      + '@media (max-width:420px){.zr-kopf .zr-weg{display:none}.zr-kopf .zr-knopf{padding:0 11px}.zr-kopf .zr-rund{width:40px;height:40px}.zr-kopf>.zr-mon{width:42px;height:42px}.zr-kopf .zr-chip,.zr-kopf .zk-coins{font-size:13px;padding:0 8px;min-height:38px}}'
      + '@media print{.zr-kopf{display:none}}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- Coins (Geldbörse des Spiels, Zeichen aus kern/muenzen.js) ---------- */
  function coinsWert(k) { try { return window.MonsterProfil ? MonsterProfil.geldVon(k) : 0; } catch (e) { return 0; } }
  function angemeldet() { try { return !!sessionStorage.getItem('pf_kind'); } catch (e) { return false; } }
  function coinsHTML(c) {
    if (!c || !c.k) return '';
    if (c.wert == null && !angemeldet()) return '';   // Gäste: Kontostand steht nur im Spiel selbst
    const Z = window.ZMuenzen, name = Z ? Z.name(c.k) : 'Coins', w = c.wert != null ? c.wert : coinsWert(c.k), zahl = Z ? Z.fmt(w) : String(w);
    const inhalt = (Z ? Z.muenze(c.k, 24) : '') + '<b class="zk-coins-wert">' + esc(zahl) + '</b>';
    return c.attrs ? '<button class="zk-coins" data-zk-coins="' + esc(c.k) + '" ' + c.attrs + ' aria-label="' + esc(name) + ': ' + esc(zahl) + '" title="' + esc(name) + '">' + inhalt + '</button>'
      : '<span class="zk-coins" data-zk-coins="' + esc(c.k) + '" role="img" aria-label="' + esc(name) + ': ' + esc(zahl) + '" title="' + esc(name) + '">' + inhalt + '</span>';
  }
  function coinsAuffrischen() {
    document.querySelectorAll('.zr-kopf [data-zk-coins]').forEach(el => {
      const k = el.getAttribute('data-zk-coins'), k0 = el.closest('.zr-kopf'); if (k0 && k0.hasAttribute('data-coins-fest')) return;
      const b = el.querySelector('.zk-coins-wert'); if (b && window.ZMuenzen) b.textContent = ZMuenzen.fmt(coinsWert(k));
    });
  }

  /* ---------- Leiste als HTML-Text ---------- */
  function knopfHTML(b) {
    if (!b) return '';
    if (typeof b === 'string') return '<span class="zr-chip">' + esc(b) + '</span>';
    if (b.html) return b.html;
    const ic = b.icon && ICON[b.icon] ? ICON[b.icon] : '', zahl = b.zahl ? '<b class="zk-zahl">' + esc(b.zahl) + '</b>' : '';
    const wort = b.text ? (ic ? '<span class="zk-wort">' + esc(b.text) + '</span>' : esc(b.text)) : '';
    return '<button type="button" class="zr-chip' + (b.bereit ? ' bereit' : '') + (b.cls ? ' ' + b.cls : '') + '" ' + (b.attrs || '') + ' aria-label="' + esc(b.aria || b.text || '') + '"' + (b.text ? ' title="' + esc(b.text) + '"' : '') + '>' + ic + wort + zahl + '</button>';
  }
  function html(o) {
    o = o || {}; stil();
    const attr = a => a === true || a == null ? '' : ' ' + a;
    const mon = o.monster === false ? '' : (typeof o.monster === 'string' ? o.monster : (window.ZUmkleiden ? ZUmkleiden.monsterHTML() : ''));
    let links = '';
    if (o.beenden) { const b = typeof o.beenden === 'object' ? o.beenden : { attrs: o.beenden }; const t = b.text || 'Beenden';
      links = '<button type="button" class="zr-knopf abort' + (b.warn ? ' warn' : '') + '"' + attr(b.attrs) + ' aria-label="' + esc(b.aria || t) + '">' + ICON.x + '<span class="zr-weg">' + esc(t) + '</span></button>'; }
    else if (o.zurueck) links = '<button type="button" class="zr-rund zk-zurueck"' + attr(o.zurueck) + ' aria-label="' + esc(o.zurueckText || 'Zurück') + '" title="' + esc(o.zurueckText || 'Zurück') + '">' + ICON.zurueck + '</button>';
    const infos = (o.infos || []).map(t => '<span class="zr-chip">' + esc(t) + '</span>').join('') + (o.knoepfe || []).map(knopfHTML).join('');
    const mitInfos = infos || o.coins;
    if (o.heim === false) o.cls = (o.cls ? o.cls + ' ' : '') + 'zk-ohne-heim';
    return '<header class="zr-kopf' + (mitInfos ? ' mit-infos' : '') + (o.dunkel ? ' dunkel' : o.hell ? ' hell' : '') + (o.klebt ? ' klebt' : '') + (o.voll ? ' voll' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.coins && o.coins.wert != null ? ' data-coins-fest' : '') + '>'
      + mon + (o.heim === false ? '' : heimHTML()) + links
      + '<div class="zk-titelblock"><h1 class="zr-kopf-titel">' + esc(o.titel || '') + '</h1>' + (o.unter ? '<span class="zk-unter">' + esc(o.unter) + '</span>' : '') + '</div>'
      + '<div class="zr-kopf-infos">' + infos + coinsHTML(o.coins) + '</div>'
      + (o.zahnrad ? '<button type="button" class="zr-rund gear"' + attr(o.zahnrad) + ' aria-label="Einstellungen" title="Einstellungen">' + ICON.zahnrad + '</button>' : '')
      + (o.fortschritt != null ? '<div class="zr-balken" aria-hidden="true"><i style="width:' + Math.round(Math.max(0, Math.min(1, +o.fortschritt || 0)) * 100) + '%"></i></div>' : '')
      + '</header>';
  }

  /* ---------- Knopf „Zahlorama“ zur Startseite der Lernplattform ---------- */
  const HEIM_URL = '../plattform.html#/kind';
  function heimHTML() {
    if (/plattform\.html$/.test(location.pathname)) return '';
    return '<a class="zr-knopf zk-heim" href="' + HEIM_URL + '" hidden aria-label="Zur Lernplattform" title="Zur Lernplattform">' + ICON.heim + '<span class="zr-weg">Zahlorama</span></a>';
  }
  const sichtbar = el => !!(el && !el.hidden && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  // Sichtbar nur, wenn die Leiste weder „Beenden“ noch „Zurück“ noch einen eigenen Weg zur Plattform zeigt (Runde läuft → aus)
  function heimPruefen() {
    document.querySelectorAll('header.zr-kopf').forEach(k => {
      const h = k.querySelector(':scope > .zk-heim'); if (!h) return;
      const anderes = [].some.call(k.querySelectorAll('.zr-knopf.abort, #abortBtn, #ex, .zr-knopf:not(.zk-heim), .zk-zurueck'), sichtbar);
      const aus = anderes || !sichtbar(k);
      if (h.hidden !== aus) h.hidden = aus;
    });
  }
  let heimPlan = 0;
  function heimBald() { if (heimPlan) return; heimPlan = requestAnimationFrame(() => { heimPlan = 0; heimPruefen(); }); }

  /* ---------- feste Leisten im HTML einordnen ---------- */
  function einordnen(k) {
    if (!k || k.__zk) return; k.__zk = true; stil();
    // Balken direkt nach der Leiste in die Kapsel holen
    const n = k.nextElementSibling; if (n && n.classList && n.classList.contains('zr-balken')) k.appendChild(n);
    // Coins der Geldbörse (data-coins)
    const c = k.getAttribute('data-coins');
    if (c && !k.querySelector('[data-zk-coins]')) { const ziel = k.querySelector('.zr-kopf-infos'); const h = coinsHTML({ k: c });
      if (ziel) ziel.insertAdjacentHTML('beforeend', h); else { const g = k.querySelector('.zr-rund.gear,#gear,#setBtn'); if (g) g.insertAdjacentHTML('beforebegin', h); else k.insertAdjacentHTML('beforeend', h); } }
    // Spielname in den Titelblock (gleiche Struktur wie bei ZKopf.html)
    const t = k.querySelector(':scope > .zr-kopf-titel'); if (t) { const tb = document.createElement('div'); tb.className = 'zk-titelblock'; t.replaceWith(tb); tb.appendChild(t); }
    // Knopf „Zahlorama“ hinter dem Monster (bzw. ganz links)
    if (k.getAttribute('data-heim') !== 'aus' && !k.classList.contains('zk-ohne-heim') && !k.querySelector(':scope > .zk-heim')) {
      const hh = heimHTML(); if (hh) { const m = k.querySelector(':scope > .zr-mon'); if (m) m.insertAdjacentHTML('afterend', hh); else k.insertAdjacentHTML('afterbegin', hh); }
    }
    heimBald();
  }
  function alle() { document.querySelectorAll('header.zr-kopf').forEach(einordnen); heimBald(); }
  stil();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { alle(); beobachten(); }); else { alle(); beobachten(); }
  function beobachten() {
    new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length)) alle(); else heimBald(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
    window.addEventListener('resize', heimBald);
    try { if (window.MonsterProfil && MonsterProfil.beiAenderung) MonsterProfil.beiAenderung(coinsAuffrischen); } catch (e) { /* */ }
  }
  window.ZKopf = { html, icon: k => ICON[k] || '', knopf: knopfHTML, coinsHTML, coinsAuffrischen, einordnen, heimPruefen };
})();
