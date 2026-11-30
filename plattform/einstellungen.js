/*!
 * Plattform-Einstellungen – gemeinsamer Baustein für alle Lernspiele
 * Version 1.1.0 (29.11.2026)
 *
 * Einbinden:   <script src="plattform/einstellungen.js"></script>
 * Starten:     PlattformEinstellungen.init({ ... })   (siehe EINBAU.md)
 *
 * Der Baustein bringt sein eigenes Aussehen mit (Shadow DOM) und wird
 * vom CSS des Spiels nicht beeinflusst. Er speichert nur Einstellungen
 * des Kindes im Browser (localStorage, pro Kindercode) und schreibt
 * nichts in die Cloud.
 */
(function (global) {
  'use strict';
  if (global.PlattformEinstellungen) return;

  var VERSION = '1.1.0';
  var PREFIX = 'pf_einst_v1:';
  var STANDARD = { ton: true, musik: true, wenigBewegung: null, schrift: 'normal', kontrast: false };

  /* ---------- Zustand ---------- */
  var opt = null;
  var host, root, el = {};
  var zustand = {};
  var gesperrt = {};
  var hoerer = [];
  var istOffen = false;
  var codeSichtbar = false, codeTimer = null;
  var letzterFokus = null;
  var speichertGerade = false;
  var plattformFehlt = false;

  /* ---------- Hilfen ---------- */
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rufe(fn, standard) {
    if (typeof fn !== 'function') return standard;
    try { var r = fn(); return r == null ? standard : r; } catch (e) { console.warn('[Einstellungen]', e); return standard; }
  }
  function normCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function zeigeCode(c, sichtbar) {
    if (!c) return '—';
    var a = c.slice(0, 4), b = c.slice(4);
    if (!b) return sichtbar ? a : '••••';
    return sichtbar ? a + '-' + b : a + '-' + '••••';
  }
  function runden(n) { return n === 1 ? '1 Runde' : n + ' Runden'; }
  function kind() {
    var k = rufe(opt.kind, {}) || {};
    return { name: String(k.name || '').trim(), code: normCode(k.code) };
  }
  function schluessel() { var c = kind().code; return PREFIX + (c || '_geraet'); }
  function systemWenigBewegung() {
    try { return global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function hat(funktion) { return !opt.funktionen || opt.funktionen[funktion] !== false; }

  /* ---------- Icons ---------- */
  function svg(p) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  }
  var I = {
    zahnrad: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    zu: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    auge: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    augeZu: svg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/>'),
    haus: svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>'),
    raus: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>'),
    wolkeOk: svg('<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.78A6 6 0 1 0 6 18.9"/><path d="m9 15 2 2 4-4"/>'),
    wolkeWarten: svg('<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.78A6 6 0 1 0 6 18.9"/><path d="M12 12v4"/><path d="M12 19h.01"/>'),
    wolkeAus: svg('<path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0 4 15h9a5 5 0 0 0 1.7-.3"/><path d="M1 1l22 22"/>'),
    neu: svg('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>'),
    ton: svg('<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'),
    musik: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    bewegung: svg('<path d="M5 12h14"/><path d="M5 7h9"/><path d="M5 17h6"/>'),
    schrift: svg('<path d="M4 20 9.5 5h1L16 20"/><path d="M6.5 14h7"/><path d="M17 20l2.5-6h.5l2.5 6"/>'),
    kontrast: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>')
  };

  /* ---------- Einstellungen laden, berechnen, anwenden ---------- */
  function laden() {
    var gespeichert = lsGet(schluessel()) || lsGet(PREFIX + '_geraet') || {};
    zustand = {};
    for (var k in STANDARD) zustand[k] = (k in gespeichert) ? gespeichert[k] : STANDARD[k];
    if (zustand.wenigBewegung === null) zustand.wenigBewegung = systemWenigBewegung();
    if (zustand.schrift !== 'gross') zustand.schrift = 'normal';
  }
  function vorgabenLesen() {
    // Vorgaben der Lehrkraft werden still angewendet und im Fenster nicht angezeigt.
    // Erlaubt: { ton: false, ... }  oder  [{ setzt: { ton: false } }, ...]
    var roh = rufe(opt.lehrkraft, {});
    var liste = Array.isArray(roh) ? roh.map(function (v) { return v && v.setzt; }) : [roh];
    gesperrt = {};
    liste.forEach(function (w) {
      if (w && typeof w === 'object') for (var k in w) if (k in STANDARD) gesperrt[k] = w[k];
    });
  }
  function effektiv() {
    var e = {};
    for (var k in zustand) e[k] = zustand[k];
    for (var g in gesperrt) e[g] = gesperrt[g];
    return e;
  }
  function anwenden(melden) {
    var e = effektiv(), d = document.documentElement;
    d.setAttribute('data-pe-ton', e.ton ? 'an' : 'aus');
    d.setAttribute('data-pe-musik', e.musik ? 'an' : 'aus');
    d.setAttribute('data-pe-bewegung', e.wenigBewegung ? 'wenig' : 'normal');
    d.setAttribute('data-pe-schrift', e.schrift);
    d.setAttribute('data-pe-kontrast', e.kontrast ? 'hoch' : 'normal');
    d.style.setProperty('--pe-schrift-faktor', e.schrift === 'gross' ? '1.2' : '1');
    if (host) {
      host.classList.toggle('pe-wenig-bewegung', !!e.wenigBewegung);
      host.classList.toggle('pe-kontrast', !!e.kontrast);
      host.classList.toggle('pe-gross', e.schrift === 'gross');
    }
    if (melden === false) return;
    var kopie = effektiv();
    hoerer.forEach(function (fn) { try { fn(kopie); } catch (x) { console.warn(x); } });
    if (typeof opt.beiAenderung === 'function') { try { opt.beiAenderung(kopie); } catch (x) { console.warn(x); } }
    try { global.dispatchEvent(new CustomEvent('plattform-einstellungen', { detail: kopie })); } catch (x) {}
  }
  function setze(k, v) {
    if (!(k in STANDARD) || (k in gesperrt)) return false;
    zustand[k] = v;
    lsSet(schluessel(), zustand);
    anwenden();
    renderSchalter();
    return true;
  }

  /* ---------- Aussehen ---------- */
  var CSS = [
    ':host{all:initial;--akzent:#2563eb;--akzent-dunkel:#1d4ed8;--akzent-hell:#eff6ff;--text:#1f2937;--text-leise:#6b7280;--flaeche:#ffffff;--grund:#f3f4f6;--linie:#e5e7eb;--gut:#15803d;--gut-hell:#ecfdf3;--warn:#b45309;--warn-hell:#fffbeb;--rot:#b91c1c;--rot-hell:#fef2f2;--f:1;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--text);}',
    ':host(.pe-gross){--f:1.2}',
    ':host(.pe-kontrast){--akzent:#0039a6;--akzent-dunkel:#00256e;--akzent-hell:#ffffff;--text:#000;--text-leise:#000;--linie:#000;--grund:#fff;--gut:#00561b;--warn:#6b3a00;--rot:#8a0000}',
    '*{box-sizing:border-box}',
    '.zahnrad,.schleier,.panel{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--text);line-height:1.35;text-align:left;letter-spacing:normal;text-transform:none}',
    '.zahnrad.offen{visibility:hidden}',
    'svg{width:1.25em;height:1.25em;flex:none}',
    'button,a{font:inherit;color:inherit}',
    'button{cursor:pointer}',
    ':focus-visible{outline:3px solid var(--akzent);outline-offset:2px}',
    '.zahnrad{position:fixed;top:calc(env(safe-area-inset-top,0px) + var(--oben,12px));right:calc(env(safe-area-inset-right,0px) + var(--rechts,12px));z-index:2147483000;width:48px;height:48px;border-radius:50%;border:1px solid rgba(0,0,0,.08);background:rgba(255,255,255,.94);color:#374151;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.18);transition:transform .2s}',
    '.zahnrad svg{width:26px;height:26px}',
    '.zahnrad:hover{transform:rotate(30deg)}',
    ':host(.pe-kontrast) .zahnrad{background:#fff;color:#000;border:2px solid #000}',
    '.zahnrad[hidden]{display:none}',
    '.schleier{position:fixed;inset:0;z-index:2147483001;background:rgba(15,23,42,.45);opacity:0;transition:opacity .2s}',
    '.schleier.an{opacity:1}',
    '.panel{position:fixed;z-index:2147483002;top:0;right:0;bottom:0;width:min(400px,100vw);background:var(--grund);display:flex;flex-direction:column;box-shadow:-8px 0 30px rgba(0,0,0,.2);transform:translateX(100%);transition:transform .25s ease;font-size:calc(16px * var(--f))}',
    '.panel.an{transform:none}',
    '@media (max-width:560px){.panel{top:auto;left:0;width:100vw;max-height:92vh;height:92vh;border-radius:20px 20px 0 0;transform:translateY(100%)}.panel.an{transform:none}}',
    ':host(.pe-wenig-bewegung) .panel,:host(.pe-wenig-bewegung) .schleier,:host(.pe-wenig-bewegung) .zahnrad{transition:none}',
    '@media (prefers-reduced-motion:reduce){.panel,.schleier,.zahnrad{transition:none}}',
    '[hidden]{display:none!important}',
    'header{display:flex;align-items:center;justify-content:space-between;padding:14px 14px 10px 20px;padding-top:calc(14px + env(safe-area-inset-top,0px))}',
    '@media (max-width:560px){header{padding-top:14px}}',
    'h2{margin:0;font-size:1.3em;font-weight:700}',
    '.zu{width:44px;height:44px;border-radius:50%;border:none;background:transparent;display:flex;align-items:center;justify-content:center;color:var(--text-leise)}',
    '.zu:hover{background:var(--linie)}',
    '.inhalt{flex:1;overflow-y:auto;padding:4px 16px 16px;-webkit-overflow-scrolling:touch}',
    '.karte{background:var(--flaeche);border-radius:16px;border:1px solid var(--linie);padding:14px 16px}',
    '.ich{display:flex;align-items:center;gap:14px}',
    '.avatar{width:52px;height:52px;border-radius:50%;background:var(--akzent);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.4em;flex:none}',
    '.ich-text{min-width:0;flex:1}',
    '.name{font-weight:700;font-size:1.15em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.code-zeile{display:flex;align-items:center;gap:6px;margin-top:2px;color:var(--text-leise);font-size:.95em}',
    '.code{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-weight:600;color:var(--text);letter-spacing:.06em}',
    '.auge{width:40px;height:40px;margin:-8px 0;border:none;background:transparent;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--text-leise)}',
    '.auge:hover{background:var(--grund)}',
    '.status{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:12px;font-size:.92em;line-height:1.3}',
    '.status.gut{background:var(--gut-hell);color:var(--gut)}',
    '.status.warten{background:var(--warn-hell);color:var(--warn)}',
    '.status.aus{background:var(--grund);color:var(--text-leise);border:1px solid var(--linie)}',
    ':host(.pe-kontrast) .status{border:2px solid currentColor}',
    '.status-text{flex:1}',
    '.mini{border:1px solid currentColor;background:#fff;border-radius:999px;padding:6px 12px;font-size:.9em;font-weight:600;white-space:nowrap;min-height:36px}',
    '.mini:disabled{opacity:.6;cursor:default}',
    '.haupt{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:12px;min-height:52px;border-radius:14px;border:none;background:var(--akzent);color:#fff;font-weight:700;font-size:1.05em;text-decoration:none}',
    '.haupt:hover{background:var(--akzent-dunkel)}',
    'h3{margin:22px 4px 8px;font-size:.8em;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--text-leise)}',
    '.liste{background:var(--flaeche);border-radius:16px;border:1px solid var(--linie);overflow:hidden}',
    '.zeile{display:flex;align-items:center;gap:12px;padding:12px 14px;min-height:56px}',
    '.zeile:not([hidden]) ~ .zeile:not([hidden]){border-top:1px solid var(--linie)}',
    '.zeile > svg{color:var(--akzent)}',
    '.zeile-text{flex:1;min-width:0}',
    '.zeile-titel{font-weight:600}',
    '.zeile-hinweis{font-size:.82em;color:var(--text-leise);margin-top:2px;display:flex;align-items:center;gap:4px}',
    '.zeile-hinweis svg{width:1em;height:1em}',
    '.schalter{position:relative;width:52px;height:32px;border-radius:999px;border:none;background:#cbd5e1;flex:none;transition:background .2s}',
    '.schalter::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}',
    '.schalter[aria-checked="true"]{background:var(--akzent)}',
    '.schalter[aria-checked="true"]::after{transform:translateX(20px)}',
    '.schalter:disabled{opacity:.55;cursor:not-allowed}',
    ':host(.pe-kontrast) .schalter{border:2px solid #000}',
    ':host(.pe-wenig-bewegung) .schalter,:host(.pe-wenig-bewegung) .schalter::after{transition:none}',
    '.wahl{display:flex;background:var(--grund);border-radius:10px;padding:3px;flex:none}',
    '.wahl button{border:none;background:transparent;border-radius:8px;padding:6px 12px;min-height:36px;font-weight:600;color:var(--text-leise)}',
    '.wahl button[aria-pressed="true"]{background:var(--flaeche);color:var(--text);box-shadow:0 1px 3px rgba(0,0,0,.15)}',
    ':host(.pe-kontrast) .wahl button[aria-pressed="true"]{outline:2px solid #000}',
    '.leise{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:22px;min-height:48px;border-radius:14px;border:1px solid var(--linie);background:var(--flaeche);color:var(--rot);font-weight:600}',
    '.leise:hover{background:var(--rot-hell)}',
    '.frage{margin-top:12px;padding:14px;border-radius:14px;background:var(--rot-hell);border:1px solid var(--rot);color:var(--text)}',
    '.frage p{margin:0 0 12px;line-height:1.4}',
    '.frage .warn{color:var(--rot);font-weight:600}',
    '.frage-knoepfe{display:flex;gap:8px}',
    '.frage-knoepfe button{flex:1;min-height:44px;border-radius:12px;font-weight:600;border:1px solid var(--linie);background:var(--flaeche)}',
    '.frage-knoepfe .ja{background:var(--rot);border-color:var(--rot);color:#fff}',
    'footer{padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--linie);font-size:.82em;color:var(--text-leise);text-align:center;line-height:1.8;background:var(--grund)}',
    '.fuss-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px}',
    '.textknopf{border:none;background:none;padding:4px 2px;color:var(--akzent);font-weight:600;display:inline-flex;align-items:center;gap:4px;text-decoration:none;font-size:inherit}',
    '.textknopf svg{width:1.1em;height:1.1em}',
    '.textknopf:hover{text-decoration:underline}',
    '.meldung{margin-top:4px;color:var(--warn)}',
    '::slotted(*){display:block}'
  ].join('\n');

  function geruest() {
    var spielName = esc(opt.spielName || 'dieses Spiel');
    return '' +
      '<button class="zahnrad" type="button" aria-label="Einstellungen öffnen" aria-haspopup="dialog" title="Einstellungen">' + I.zahnrad + '</button>' +
      '<div class="schleier" hidden></div>' +
      '<section class="panel" role="dialog" aria-modal="true" aria-labelledby="pe-titel" hidden>' +
        '<header><h2 id="pe-titel">Einstellungen</h2><button class="zu" type="button" aria-label="Einstellungen schließen">' + I.zu + '</button></header>' +
        '<div class="inhalt">' +

          /* 1. Wer bin ich + Speicherstatus */
          '<div class="karte">' +
            '<div class="ich">' +
              '<div class="avatar" aria-hidden="true"></div>' +
              '<div class="ich-text">' +
                '<div class="name"></div>' +
                '<div class="code-zeile"><span>Code:</span><span class="code"></span>' +
                  '<button class="auge" type="button" aria-pressed="false"></button></div>' +
              '</div>' +
            '</div>' +
            '<div class="status" role="status" aria-live="polite" hidden>' +
              '<span class="status-icon"></span><span class="status-text"></span>' +
              '<button class="mini jetzt" type="button" hidden>Jetzt speichern</button>' +
            '</div>' +
          '</div>' +

          /* 2. Zur Lernplattform */
          '<a class="haupt plattform" hidden>' + I.haus + '<span>Zur Lernplattform</span></a>' +

          /* 3. Ton und Bild */
          '<h3>Ton und Bild</h3>' +
          '<div class="liste">' +
            zeileSchalter('ton', I.ton, 'Töne') +
            zeileSchalter('musik', I.musik, 'Musik') +
            zeileSchalter('wenigBewegung', I.bewegung, 'Weniger Bewegung', 'Weniger Animationen und Effekte') +
            '<div class="zeile" data-zeile="schrift">' + I.schrift +
              '<div class="zeile-text"><div class="zeile-titel" id="pe-l-schrift">Schriftgröße</div><div class="zeile-hinweis" hidden></div></div>' +
              '<div class="wahl" role="group" aria-labelledby="pe-l-schrift">' +
                '<button type="button" data-schrift="normal">Normal</button>' +
                '<button type="button" data-schrift="gross">Groß</button>' +
              '</div>' +
            '</div>' +
            zeileSchalter('kontrast', I.kontrast, 'Starker Kontrast', 'Kräftigere Farben, leichter zu lesen') +
          '</div>' +

          /* 4. Spieleigene Einstellungen */
          '<div class="spielbereich" hidden>' +
            '<h3>' + spielName + '</h3>' +
            '<div class="liste" style="padding:12px 14px"><slot name="spiel"></slot></div>' +
          '</div>' +

          /* 5. Abmelden */
          '<button class="leise abmelden" type="button" hidden>' + I.raus + '<span>Abmelden / Kind wechseln</span></button>' +
          '<div class="frage" role="alertdialog" aria-labelledby="pe-frage-text" hidden>' +
            '<p id="pe-frage-text"></p>' +
            '<div class="frage-knoepfe"><button type="button" class="nein">Zurück</button><button type="button" class="ja">Abmelden</button></div>' +
          '</div>' +
        '</div>' +

        /* 6. Fußzeile */
        '<footer>' +
          '<div class="fuss-zeile"><span class="version"></span>' +
            '<button class="textknopf neuladen" type="button">' + I.neu + 'Neueste Version laden</button></div>' +
          '<div class="meldung" role="status" hidden></div>' +
          '<div class="fuss-zeile">' +
            '<a class="textknopf datenschutz" hidden>Was passiert mit meinen Daten?</a>' +
            '<a class="textknopf impressum" hidden>Impressum</a>' +
          '</div>' +
        '</footer>' +
      '</section>';
  }
  function zeileSchalter(k, icon, titel, hinweis) {
    return '<div class="zeile" data-zeile="' + k + '">' + icon +
      '<div class="zeile-text"><div class="zeile-titel" id="pe-l-' + k + '">' + titel + '</div>' +
      '<div class="zeile-hinweis" data-standard="' + esc(hinweis || '') + '"' + (hinweis ? '' : ' hidden') + '>' + esc(hinweis || '') + '</div></div>' +
      '<button class="schalter" type="button" role="switch" data-schalter="' + k + '" aria-labelledby="pe-l-' + k + '" aria-checked="false"></button>' +
      '</div>';
  }

  /* ---------- Darstellung aktualisieren ---------- */
  function renderKind() {
    var k = kind();
    el.name.textContent = k.name || 'Ohne Namen';
    el.avatar.textContent = (k.name || '?').charAt(0).toUpperCase();
    el.code.textContent = zeigeCode(k.code, codeSichtbar);
    el.auge.hidden = !k.code;
    el.auge.innerHTML = codeSichtbar ? I.augeZu : I.auge;
    el.auge.setAttribute('aria-pressed', codeSichtbar ? 'true' : 'false');
    el.auge.setAttribute('aria-label', codeSichtbar ? 'Code verstecken' : 'Code anzeigen');
  }
  function renderStatus(meldung) {
    if (typeof opt.speicherstatus !== 'function') { el.status.hidden = true; return; }
    var s = rufe(opt.speicherstatus, {}) || {};
    var n = Math.max(0, parseInt(s.offen, 10) || 0);
    var online = global.navigator.onLine !== false;
    var art, icon, text, knopf = false;
    if (meldung) { art = 'warten'; icon = I.wolkeWarten; text = meldung; knopf = online && n > 0; }
    else if (!online) {
      art = 'aus'; icon = I.wolkeAus;
      text = n ? 'Kein Internet. ' + runden(n) + ' warten auf diesem Gerät.' : 'Kein Internet. Bisher ist alles gespeichert.';
    } else if (n > 0) {
      art = 'warten'; icon = I.wolkeWarten;
      text = runden(n) + ' noch nicht gespeichert.'; knopf = true;
    } else { art = 'gut'; icon = I.wolkeOk; text = 'Alles gespeichert'; }
    el.status.hidden = false;
    el.status.className = 'status ' + art;
    el.statusIcon.innerHTML = icon;
    el.statusText.textContent = text;
    el.jetzt.hidden = !(knopf && typeof opt.jetztSpeichern === 'function');
    el.jetzt.disabled = speichertGerade;
    el.jetzt.textContent = speichertGerade ? 'Speichere …' : 'Jetzt speichern';
  }
  function renderSchalter() {
    var e = effektiv();
    ['ton', 'musik', 'wenigBewegung', 'kontrast'].forEach(function (k) {
      var zeile = root.querySelector('[data-zeile="' + k + '"]');
      zeile.hidden = !hat(k) || (k in gesperrt);
      zeile.querySelector('.schalter').setAttribute('aria-checked', e[k] ? 'true' : 'false');
    });
    var zs = root.querySelector('[data-zeile="schrift"]');
    zs.hidden = !hat('schrift') || ('schrift' in gesperrt);
    zs.querySelectorAll('[data-schrift]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-schrift') === e.schrift ? 'true' : 'false');
    });
    // Abschnitt ausblenden, wenn keine Zeile übrig ist
    var liste = zs.parentNode, sichtbar = liste.querySelectorAll('.zeile:not([hidden])').length;
    liste.hidden = !sichtbar; liste.previousElementSibling.hidden = !sichtbar;
  }
  function renderFest() {
    var url = opt.plattformUrl;
    el.plattform.hidden = !url || plattformFehlt;
    if (url) el.plattform.setAttribute('href', url);
    el.abmelden.hidden = typeof opt.abmelden !== 'function';
    var v = [];
    if (opt.spielName) v.push(opt.spielName);
    if (opt.version) v.push('Version ' + opt.version);
    el.version.textContent = v.join(' · ');
    link(el.datenschutz, opt.datenschutzUrl);
    link(el.impressum, opt.impressumUrl);
  }
  function link(a, url) {
    a.hidden = !url;
    if (url) { a.setAttribute('href', url); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  }
  function allesRendern() { renderKind(); renderStatus(); renderSchalter(); renderFest(); }

  /* ---------- Öffnen / Schließen ---------- */
  function oeffnen() {
    if (istOffen || !root) return;
    istOffen = true;
    vorgabenLesen(); anwenden(false); allesRendern();
    el.frage.hidden = true; el.meldung.hidden = true;
    letzterFokus = document.activeElement;
    el.schleier.hidden = false; el.panel.hidden = false;
    void el.panel.offsetWidth;
    el.schleier.classList.add('an'); el.panel.classList.add('an');
    el.zahnrad.setAttribute('aria-expanded', 'true');
    el.zahnrad.classList.add('offen');
    setTimeout(function () { el.zu.focus(); }, 30);
    if (typeof opt.beiOeffnen === 'function') { try { opt.beiOeffnen(); } catch (x) {} }
  }
  function schliessen() {
    if (!istOffen) return;
    istOffen = false;
    codeVerstecken();
    el.schleier.classList.remove('an'); el.panel.classList.remove('an');
    el.zahnrad.setAttribute('aria-expanded', 'false');
    el.zahnrad.classList.remove('offen');
    var dauer = effektiv().wenigBewegung ? 0 : 260;
    setTimeout(function () { if (!istOffen) { el.schleier.hidden = true; el.panel.hidden = true; } }, dauer);
    if (letzterFokus && letzterFokus.focus) { try { letzterFokus.focus(); } catch (x) {} }
    else el.zahnrad.focus();
    if (typeof opt.beiSchliessen === 'function') { try { opt.beiSchliessen(); } catch (x) {} }
  }
  function codeVerstecken() { codeSichtbar = false; clearTimeout(codeTimer); if (root) renderKind(); }

  function fokusFalle(ev) {
    if (!istOffen) return;
    if (ev.key === 'Escape') { ev.preventDefault(); schliessen(); return; }
    if (ev.key !== 'Tab') return;
    var f = Array.prototype.filter.call(
      el.panel.querySelectorAll('button,a[href],[tabindex]:not([tabindex="-1"])'),
      function (x) { return !x.disabled && x.offsetParent !== null; });
    var slot = host.querySelector('[slot="spiel"]');
    if (slot && !el.spielbereich.hidden) {
      var innen = Array.prototype.filter.call(slot.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'), function (x) { return !x.disabled; });
      var vor = f.indexOf(el.abmelden.hidden ? el.frage : el.abmelden);
      if (innen.length) { if (vor < 0) f = f.concat(innen); else f.splice.apply(f, [vor, 0].concat(innen)); }
    }
    if (!f.length) return;
    var aktiv = root.activeElement || document.activeElement;
    var i = f.indexOf(aktiv);
    if (ev.shiftKey && (i <= 0)) { ev.preventDefault(); f[f.length - 1].focus(); }
    else if (!ev.shiftKey && (i === f.length - 1 || i < 0)) { ev.preventDefault(); f[0].focus(); }
  }

  /* ---------- Aktionen ---------- */
  function jetztSpeichern() {
    if (speichertGerade || typeof opt.jetztSpeichern !== 'function') return;
    speichertGerade = true; renderStatus();
    Promise.resolve().then(function () { return opt.jetztSpeichern(); })
      .then(function () { speichertGerade = false; renderStatus(); })
      .catch(function () { speichertGerade = false; renderStatus('Hat nicht geklappt. Bitte später noch einmal versuchen.'); });
  }
  function abmeldenFragen() {
    var s = rufe(opt.speicherstatus, {}) || {};
    var n = Math.max(0, parseInt(s.offen, 10) || 0);
    el.frageText.innerHTML = n
      ? '<span class="warn">Achtung: ' + runden(n) + ' noch nicht gespeichert.</span><br>Verbinde das Gerät erst mit dem Internet und tippe oben auf „Jetzt speichern“.'
      : 'Möchtest du dich wirklich abmelden?';
    el.frageJa.textContent = n ? 'Trotzdem abmelden' : 'Abmelden';
    el.frage.hidden = false;
    el.nein.focus();
    el.frage.scrollIntoView({ block: 'nearest' });
  }
  function abmelden() {
    el.frage.hidden = true;
    schliessen();
    try { opt.abmelden(); } catch (x) { console.warn(x); }
  }
  function neuesteVersion() {
    if (global.navigator.onLine === false) {
      el.meldung.textContent = 'Kein Internet. Das geht erst, wenn das Gerät online ist.';
      el.meldung.hidden = false; return;
    }
    if (typeof opt.neuesteVersion === 'function') { opt.neuesteVersion(); return; }
    var sw = global.navigator.serviceWorker;
    var weiter = function () { global.location.reload(); };
    if (!sw || !sw.getRegistration) { weiter(); return; }
    sw.getRegistration().then(function (reg) {
      if (!reg) return;
      return reg.update().then(function () {
        if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      });
    }).catch(function () {}).then(weiter);
  }
  function plattformPruefen() {
    if (!opt.plattformUrl || opt.plattformPruefen === false || !global.fetch) return;
    var url = opt.plattformUrl.split('#')[0];
    if (!url) return;
    fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      if (!r.ok) { plattformFehlt = true; el.plattform.hidden = true; }
    }).catch(function () { /* offline: Knopf bleibt sichtbar */ });
  }

  /* ---------- Aufbau ---------- */
  function aufbauen() {
    host = document.createElement('plattform-einstellungen');
    host.style.cssText = 'position:static;display:contents;';
    if (opt.abstand) {
      if (opt.abstand.oben != null) host.style.setProperty('--oben', opt.abstand.oben + 'px');
      if (opt.abstand.rechts != null) host.style.setProperty('--rechts', opt.abstand.rechts + 'px');
    }
    root = host.attachShadow({ mode: 'open' });
    var farbe = opt.farbe ? ':host{--akzent:' + opt.farbe + ';--akzent-dunkel:' + (opt.farbeDunkel || opt.farbe) + '}' : '';
    root.innerHTML = '<style>' + CSS + farbe + '</style>' + geruest();

    var q = function (s) { return root.querySelector(s); };
    el = {
      zahnrad: q('.zahnrad'), schleier: q('.schleier'), panel: q('.panel'), zu: q('.zu'),
      avatar: q('.avatar'), name: q('.name'), code: q('.code'), auge: q('.auge'),
      status: q('.status'), statusIcon: q('.status-icon'), statusText: q('.status-text'), jetzt: q('.jetzt'),
      plattform: q('.plattform'),
      spielbereich: q('.spielbereich'), abmelden: q('.abmelden'),
      frage: q('.frage'), frageText: q('#pe-frage-text'), nein: q('.nein'), frageJa: q('.ja'),
      version: q('.version'), neuladen: q('.neuladen'), meldung: q('.meldung'),
      datenschutz: q('.datenschutz'), impressum: q('.impressum')
    };
    el.zahnrad.setAttribute('aria-expanded', 'false');
    if (opt.knopf === false) el.zahnrad.hidden = true;

    el.zahnrad.addEventListener('click', oeffnen);
    el.zu.addEventListener('click', schliessen);
    el.schleier.addEventListener('click', schliessen);
    el.auge.addEventListener('click', function () {
      codeSichtbar = !codeSichtbar; clearTimeout(codeTimer);
      if (codeSichtbar) codeTimer = setTimeout(codeVerstecken, 10000);
      renderKind();
    });
    el.jetzt.addEventListener('click', jetztSpeichern);
    root.querySelectorAll('[data-schalter]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-schalter');
        setze(k, !effektiv()[k]);
      });
    });
    root.querySelectorAll('[data-schrift]').forEach(function (b) {
      b.addEventListener('click', function () { setze('schrift', b.getAttribute('data-schrift')); });
    });
    el.abmelden.addEventListener('click', abmeldenFragen);
    el.nein.addEventListener('click', function () { el.frage.hidden = true; el.abmelden.focus(); });
    el.frageJa.addEventListener('click', abmelden);
    el.neuladen.addEventListener('click', neuesteVersion);
    root.addEventListener('keydown', fokusFalle);
    document.addEventListener('keydown', function (ev) { if (istOffen && ev.key === 'Escape') schliessen(); });
    global.addEventListener('online', function () { if (istOffen) renderStatus(); });
    global.addEventListener('offline', function () { if (istOffen) renderStatus(); });

    if (typeof opt.spielBereich === 'function') {
      var slot = document.createElement('div');
      slot.setAttribute('slot', 'spiel');
      host.appendChild(slot);
      try { opt.spielBereich(slot); } catch (x) { console.warn(x); }
      el.spielbereich.hidden = !slot.childNodes.length;
    }

    (document.body || document.documentElement).appendChild(host);
  }

  /* ---------- Öffentliche Schnittstelle ---------- */
  var API = {
    version: VERSION,

    init: function (optionen) {
      if (opt) { console.warn('[Einstellungen] init() wurde schon aufgerufen.'); return API; }
      opt = optionen || {};
      var start = function () {
        laden(); vorgabenLesen(); aufbauen(); anwenden(); allesRendern(); plattformPruefen();
      };
      if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
      return API;
    },

    /** Einstellungen, die gerade gelten (inkl. Vorgaben der Lehrkraft) */
    get: function () { return effektiv(); },

    /** Funktion aufrufen, sobald sich etwas ändert. Gibt eine Abmelde-Funktion zurück. */
    aufAenderung: function (fn) {
      hoerer.push(fn);
      return function () { hoerer = hoerer.filter(function (h) { return h !== fn; }); };
    },

    /** Nach Anmeldung/Kindwechsel oder neuen Lehrkraft-Vorgaben aufrufen */
    neuLesen: function () {
      if (!opt) return;
      codeSichtbar = false; laden(); vorgabenLesen(); anwenden();
      if (root) allesRendern();
    },

    /** Nach jeder gespeicherten oder neu gesammelten Runde aufrufen (aktualisiert die Anzeige) */
    statusGeaendert: function () { if (root && istOffen) renderStatus(); },

    oeffnen: oeffnen,
    schliessen: schliessen,
    istOffen: function () { return istOffen; },

    /** Zahnrad z. B. während einer Runde ausblenden */
    zeigeKnopf: function (an) { if (el.zahnrad) el.zahnrad.hidden = !an || opt.knopf === false; }
  };

  global.PlattformEinstellungen = API;
})(window);
