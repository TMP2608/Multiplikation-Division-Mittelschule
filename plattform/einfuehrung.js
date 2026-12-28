/* =========================================================================
   Zahlorama – Einführung mit dem eigenen Monster (gemeinsamer Baustein, ZEinfuehrung)
   Datei: plattform/einfuehrung.js · Version 1.2.0 (28.12.2026: platz – eigener freier Platz für die Blase; 1.1.0, 27.12.2026: nur beim ersten Mal – laden/gesehen/merken/erstesMal, satz(), Hilfe nach 3 Fehlern – antwort(); 1.0.1: Monster mit ganzer Kulisse)

   Entscheidung 26.12.2026 (Tobias, Variante A): Alle Spiele führen so ein wie das Kontospiel 1.21.
   Herausgelöst aus kontospiel/index.html (guideZeigen, guideLage …).
   - Das eigene Monster geht zu der Stelle, um die es geht; der Rest ist abgedunkelt.
   - Der Satz erscheint Buchstabe für Buchstabe (Antippen zeigt ihn ganz; „weniger Bewegung“: sofort).
   - ▼ zum Weitertippen, am Ende „Zum Spiel ▶“; Vorlesen und „Einführung überspringen“ in der Blase.
   - Die Blase sucht sich einen freien Platz, der Ziel, Kopfleiste und gemiedene Stellen nicht verdeckt.
   - Feste Farben (weiße Blase, dunkle Schrift), damit der Text in jedem Spiel lesbar ist.
   Was erklärt wird und wann es weitergeht, bestimmt weiter jedes Spiel selbst:
     ZEinfuehrung.zeigen({
       id,                 // Schritt-Kennung; wechselt sie, wird neu getippt
       text,               // Erklärung (HTML erlaubt; getippt wird der reine Text)
       tun,                // was das Kind tun soll (blau, erscheint nach dem Tippen) – optional
       ziel,               // Element, CSS-Auswahl oder Funktion → Element (wird hell) – optional
       weiter,             // Beschriftung, wenn es mit ▼ weitergeht (sonst wartet der Schritt auf das Kind)
       ende,               // letzter Schritt: Knopf „<weiter> ▶“, kein Überspringen
       beiWeiter, beiSkip, // Rückrufe
       meiden,             // [[Element|Auswahl|Funktion, Gewicht]] – Stellen, die die Blase nicht verdecken soll
       auch,               // [Element|Auswahl|Funktion] – weitere Stellen, die hell bleiben (optional)
       platz,              // Element|Auswahl: freigehaltene Fläche im Spiel. Die Blase sitzt nur dort und verdeckt nichts (optional)
       sprechen            // eigene Vorlese-Aufbereitung (text, element → gesprochener Text) – optional
     })
     ZEinfuehrung.fehler(text[, 'hinweis'])   // rote Zeile in der Blase (leer = weg); 'hinweis' = dunkelgrau statt rot
     ZEinfuehrung.aus()          // Einführung schließen
     ZEinfuehrung.aktiv()        // läuft gerade eine Einführung?
     ZEinfuehrung.lage()         // Platz neu suchen (z. B. nach eigenem Umbau)
   Ab 1.1.0 (Regel „nur beim ersten Mal“, claude/Einfuehrungen_Regel.md):
     ZEinfuehrung.laden(spiel)                     // Merker aus der Cloud holen (Promise)
     ZEinfuehrung.erstesMal(spiel, key, schonGespielt) / gesehen(spiel, key) / merken(spiel, key)
     ZEinfuehrung.satz(text[, weiter])             // ein Satz vom Monster, dann „Los geht's“
     ZEinfuehrung.antwort(richtig, zeigeNochmal)   // nach 3 Fehlern hintereinander: „Soll ich's dir nochmal zeigen?“
   Während der Einführung trägt <html> die Klasse „ze-an“ (Spiele können damit eigene Hinweise ausblenden).
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZEinfuehrung) return;

  const CSS = ''
    + '#ze-guide{position:fixed;inset:0;z-index:2147482000;pointer-events:none}#ze-guide[hidden]{display:none!important}'
    + '#ze-guide .ze-dim{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;overflow:visible}'
    + '#ze-guide .ze-spot{position:fixed;left:50%;top:50%;width:0;height:0;visibility:hidden;pointer-events:none}'
    + '#ze-guide .ze-wrap{position:fixed;left:12px;top:12px;display:flex;align-items:flex-end;gap:6px;width:min(420px,calc(100vw - 24px));transition:left .6s cubic-bezier(.4,1.3,.5,1),top .6s cubic-bezier(.4,1.3,.5,1);pointer-events:auto;text-align:left}'
    + '#ze-guide .ze-mon{flex:none;width:76px;height:76px;display:grid;place-items:center;border-radius:50%;overflow:hidden;background:#eef3ff;border:3px solid #fff;box-shadow:0 4px 12px rgba(10,20,40,.3)}'
    + '#ze-guide .ze-mon svg{width:100%;height:100%;display:block}'
    + '#ze-guide .ze-mon.hop{animation:ze-hop .6s ease-out}@keyframes ze-hop{35%{transform:translateY(-16px) rotate(-4deg)}70%{transform:translateY(0) scale(1.04,.96)}}'
    + '#ze-guide .ze-bub{position:relative;flex:1;min-width:0;background:#fff!important;color:#16213a!important;border:3px solid #1f2a44;border-radius:20px;padding:12px 14px 44px;font:700 calc(17px*var(--pe-schrift-faktor,1))/1.38 Nunito,system-ui,sans-serif;min-height:72px;cursor:pointer;box-shadow:0 6px 18px rgba(10,20,40,.25);letter-spacing:normal;text-transform:none;text-shadow:none}'
    + '#ze-guide .ze-bub::before{content:"";position:absolute;left:-13px;bottom:16px;border:10px solid transparent;border-right:13px solid #1f2a44;border-left:0}'
    + '#ze-guide .ze-bub::after{content:"";position:absolute;left:-8px;bottom:18px;border:8px solid transparent;border-right:10px solid #fff;border-left:0}'
    + '#ze-guide .ze-txt{color:#16213a}'
    + '#ze-guide .ze-txt .p,#ze-guide .ze-txt .plus{color:#1d4ed8}#ze-guide .ze-txt .n,#ze-guide .ze-txt .minus{color:#dc2626}'
    + '#ze-guide .ze-txt b,#ze-guide .ze-txt strong{font-weight:900}'
    + '#ze-guide .ze-do{color:#1d4ed8!important;margin-top:4px}#ze-guide .ze-do *{color:inherit}#ze-guide .ze-do:empty{display:none}'
    + '#ze-guide .ze-err{color:#b91c1c!important;font-size:.9em;margin-top:6px}#ze-guide .ze-err:empty{display:none}#ze-guide .ze-err.hinweis{color:#334155!important}'
    + '#ze-guide .ze-fuss{position:absolute;left:10px;right:10px;bottom:6px;display:flex;align-items:center;gap:8px}'
    + '#ze-guide .ze-fuss .ze-laut{width:34px;height:34px;min-height:34px;padding:0;border-radius:50%;display:inline-grid;place-items:center;flex:none;background:#fff;border:2px solid #cbd5e1;color:#16213a;cursor:pointer;box-shadow:none}'
    + '#ze-guide .ze-fuss .ze-laut svg{width:18px;height:18px}'
    + '#ze-guide .ze-skip{margin-left:auto;background:none!important;border:0;min-height:0;padding:4px 6px;font:700 13px Nunito,system-ui,sans-serif;color:#475569!important;text-decoration:underline;box-shadow:none;cursor:pointer;width:auto}'
    + '#ze-guide .ze-weiter{background:none!important;border:0;min-height:0;padding:0 4px;font-size:22px;line-height:1;color:#1d4ed8!important;box-shadow:none;cursor:pointer;width:auto;animation:ze-bo .8s ease-in-out infinite}'
    + '#ze-guide .ze-weiter.ende{font:800 16px Nunito,system-ui,sans-serif;background:#1d4ed8!important;color:#fff!important;border-radius:12px;padding:8px 14px;animation:none;margin-left:auto}'
    + '@keyframes ze-bo{50%{transform:translateY(4px)}}'
    + '#ze-guide button:focus-visible{outline:3px solid #1f63c9;outline-offset:2px}'
    + '[data-pe-bewegung="wenig"] #ze-guide .ze-wrap{transition:none}'
    + '[data-pe-bewegung="wenig"] #ze-guide .ze-mon.hop,[data-pe-bewegung="wenig"] #ze-guide .ze-weiter{animation:none}'
    + '@media (prefers-reduced-motion:reduce){#ze-guide .ze-wrap{transition:none}#ze-guide .ze-mon.hop,#ze-guide .ze-weiter{animation:none}}'
    + '@media (max-width:480px){#ze-guide .ze-mon{width:60px;height:60px}#ze-guide .ze-bub{font-size:calc(16px*var(--pe-schrift-faktor,1))}}';

  let G = null, O = null, uhr = 0, tw = 0, fertig = true, lageAlt = '', idAlt = null, textAlt = '';

  const ruhig = () => document.documentElement.getAttribute('data-pe-bewegung') === 'wenig' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fx = x => typeof x === 'function' ? x() : x;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reinText = html => { const d = document.createElement('div'); d.innerHTML = String(html || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
  function element(z) {
    z = fx(z); if (!z) return null;
    if (typeof z === 'string') { try { return document.querySelector(z); } catch (e) { return null; } }
    return z.nodeType === 1 ? z : null;
  }
  const sichtbar = e => !!(e && e.isConnected && (e.offsetParent !== null || getComputedStyle(e).position === 'fixed') && e.getClientRects().length);

  function stil() {
    if (document.querySelector('style[data-ze]')) return;
    const st = document.createElement('style'); st.setAttribute('data-ze', ''); st.textContent = CSS; (document.head || document.documentElement).appendChild(st);
  }
  function monster() {
    try { const M = window.MonsterProfil; if (M && typeof monsterStage === 'function') return monsterStage(Object.assign({}, M.zeichenDaten({}), { blink: true, size: 76, deko: 0, mini: true })); } catch (e) { /* Ersatz unten */ }
    return '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="34" rx="24" ry="22" fill="#5cc95a"/><circle cx="21" cy="29" r="6" fill="#fff"/><circle cx="39" cy="29" r="6" fill="#fff"/><circle cx="22" cy="30" r="3" fill="#1f2937"/><circle cx="38" cy="30" r="3" fill="#1f2937"/><circle cx="14" cy="38" r="3" fill="#f7a1a1"/><circle cx="46" cy="38" r="3" fill="#f7a1a1"/><path d="M24 42 Q30 47 36 42" stroke="#1f2937" stroke-width="2" fill="none"/></svg>';
  }
  function bauen() {
    if (G && G.isConnected) return G;
    stil();
    G = document.createElement('div'); G.id = 'ze-guide'; G.hidden = true;
    G.innerHTML = '<svg class="ze-dim" aria-hidden="true"><path fill="rgba(18,24,40,.42)" fill-rule="evenodd"/></svg><div class="ze-spot"></div><div class="ze-wrap"><div class="ze-mon" aria-hidden="true"></div>'
      + '<div class="ze-bub" role="status" aria-live="polite"><div class="ze-txt"><div class="ze-why"></div><div class="ze-do"></div></div><div class="ze-err"></div><div class="ze-fuss"></div></div></div>';
    document.body.appendChild(G);
    G.addEventListener('click', klick);
    // Monster aktualisieren, sobald das Profil geladen ist
    try { if (window.MonsterProfil && MonsterProfil.beiAenderung) MonsterProfil.beiAenderung(() => { const m = G && G.querySelector('.ze-mon'); if (m) m.innerHTML = monster(); }); } catch (e) { /* */ }
    return G;
  }
  const lautBtn = () => (window.ZVorlesen && ZVorlesen.kann()) ? '<button type="button" class="zv-knopf ze-laut" aria-label="Vorlesen" title="Vorlesen">' + ZVorlesen.icon() + '</button>' : '';

  function fuss() {
    const f = G.querySelector('.ze-fuss'), w = fx(O.weiter);
    let h = lautBtn();
    if (w && fertig) h += '<button type="button" class="ze-weiter' + (O.ende ? ' ende' : '') + '" data-ze="weiter" aria-label="' + esc(O.ende ? w : 'Weiter') + '">' + (O.ende ? esc(w) + ' ▶' : '▼') + '</button>';
    if (!O.ende && O.skip !== false) h += '<button type="button" class="ze-skip" data-ze="skip">Einführung überspringen</button>';
    f.innerHTML = h;
  }
  function textSetzen(ganz) {
    const why = G.querySelector('.ze-why'), d = G.querySelector('.ze-do');
    why.innerHTML = fx(O.text) || '';
    d.innerHTML = ganz ? (fx(O.tun) || '') : '';
    if (window.ZSymbole && ZSymbole.ersetzen) try { ZSymbole.ersetzen(G.querySelector('.ze-txt')); } catch (e) { /* */ }
  }
  function fertigMachen() {
    if (fertig || !O) return;
    clearInterval(tw); tw = 0; fertig = true; textSetzen(true); fuss(); lage();
  }

  function zeigen(o) {
    bauen(); O = Object.assign({}, o || {});
    const neu = O.id === undefined ? true : O.id !== idAlt;
    G.hidden = false; document.documentElement.classList.add('ze-an');
    const mon = G.querySelector('.ze-mon'); if (!mon.innerHTML) mon.innerHTML = monster();
    if (neu) {
      idAlt = O.id === undefined ? Symbol('ze') : O.id;
      G.querySelector('.ze-err').textContent = '';
      const ziel = element(O.ziel);
      if (ziel && sichtbar(ziel)) { const q = ziel.getBoundingClientRect(); if (q.top < 70 || q.bottom > innerHeight - 10) try { ziel.scrollIntoView({ block: 'center', behavior: ruhig() ? 'auto' : 'smooth' }); } catch (e) { /* */ } }
      clearInterval(tw); tw = 0;
      const plain = reinText(fx(O.text)), gleich = plain === textAlt; textAlt = plain;
      if (ruhig() || !plain || gleich) { fertig = true; textSetzen(true); }   // gleicher Satz wie eben: nicht noch einmal tippen
      else {
        fertig = false; let k = 0; const why = G.querySelector('.ze-why'); G.querySelector('.ze-do').innerHTML = ''; why.textContent = '';
        tw = setInterval(() => { k += 1; why.textContent = plain.slice(0, k); if (k >= plain.length) { clearInterval(tw); tw = 0; fertig = true; textSetzen(true); fuss(); lage(); } }, 28);
      }
    } else if (fertig) textSetzen(true);
    fuss(); requestAnimationFrame(lage);
    if (!uhr) uhr = setInterval(() => { if (O) lage(); }, 350);
  }
  function aus() {
    clearInterval(uhr); uhr = 0; clearInterval(tw); tw = 0; cancelAnimationFrame(spotAnim); spotAnim = 0; spotJetzt = null; spotZiel = null; O = null; idAlt = null; lageAlt = ''; textAlt = '';
    if (G) G.hidden = true; document.documentElement.classList.remove('ze-an');
    try { if (window.ZVorlesen) ZVorlesen.stopp(); } catch (e) { /* */ }
  }
  function fehler(t, art) { bauen(); const e = G.querySelector('.ze-err'); e.textContent = t ? reinText(t) : ''; e.classList.toggle('hinweis', art === 'hinweis'); lage(); }

  /* Abdunkeln mit Löchern (SVG, gerade/ungerade): das Ziel gleitet weich zur neuen Stelle, weitere Stellen springen */
  let spotJetzt = null, spotZiel = null, spotAnim = 0, auchJetzt = [], hellJetzt = false;
  const rund = (q, rr) => { if (!q || q.w <= 0 || q.h <= 0) return ''; const k = Math.min(rr, q.w / 2, q.h / 2), x = q.x, y = q.y, w = q.w, h = q.h;
    return 'M' + (x + k) + ' ' + y + 'H' + (x + w - k) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + k) + 'V' + (y + h - k) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - k) + ' ' + (y + h)
      + 'H' + (x + k) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - k) + 'V' + (y + k) + 'Q' + x + ' ' + y + ' ' + (x + k) + ' ' + y + 'Z'; };
  function malen() {
    const p = G && G.querySelector('.ze-dim path'); if (!p) return;
    const W = Math.max(innerWidth, document.documentElement.clientWidth) + 40, H = Math.max(innerHeight, document.documentElement.clientHeight) + 40;
    p.setAttribute('d', 'M-20 -20H' + W + 'V' + H + 'H-20Z' + rund(spotJetzt, 16) + auchJetzt.map(q => rund(q, 12)).join(''));
    p.setAttribute('fill', hellJetzt || auchJetzt.length ? 'rgba(18,24,40,.42)' : 'rgba(18,24,40,.28)');
  }
  function abdunkeln(ziel, auch, hell) {
    auchJetzt = auch; hellJetzt = hell;
    const gleich = (a, b) => a && b && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1;
    if (!spotJetzt || ruhig()) { spotJetzt = ziel; spotZiel = ziel; cancelAnimationFrame(spotAnim); malen(); return; }
    if (gleich(ziel, spotZiel)) { if (!spotAnim) malen(); return; }
    const von = Object.assign({}, spotJetzt), t0 = performance.now(); spotZiel = ziel; cancelAnimationFrame(spotAnim);
    const ease = t => 1 - Math.pow(1 - t, 3);
    const schritt = now => { const t = Math.min(1, (now - t0) / 450), e = ease(t);
      spotJetzt = { x: von.x + (ziel.x - von.x) * e, y: von.y + (ziel.y - von.y) * e, w: von.w + (ziel.w - von.w) * e, h: von.h + (ziel.h - von.h) * e }; malen();
      spotAnim = t < 1 ? requestAnimationFrame(schritt) : 0; };
    spotAnim = requestAnimationFrame(schritt);
  }

  function lage() {
    if (!G || G.hidden || !O) return;
    const el = element(O.ziel), vw = innerWidth, vh = innerHeight, spot = G.querySelector('.ze-spot'), wrap = G.querySelector('.ze-wrap');
    const r = el && sichtbar(el) ? el.getBoundingClientRect() : null, P = 8;
    const ziel = r ? { x: r.left - P, y: r.top - P, w: r.width + 2 * P, h: r.height + 2 * P } : { x: vw / 2, y: vh / 2, w: 0, h: 0 };
    Object.assign(spot.style, { left: ziel.x + 'px', top: ziel.y + 'px', width: ziel.w + 'px', height: ziel.h + 'px' });
    const auch = [];   // weitere Stellen, die hell bleiben (z. B. das gelbe Feld, in das das Ergebnis kommt)
    (fx(O.auch) || []).forEach(a => { let e = fx(a); if (typeof e === 'string') { try { e = document.querySelectorAll(e); } catch (x) { e = null; } }
      if (e) (e.nodeType === 1 ? [e] : [...e]).forEach(x => { if (x !== el && sichtbar(x)) { const q = x.getBoundingClientRect(); if (q.width && q.height) auch.push({ x: q.left - P, y: q.top - P, w: q.width + 2 * P, h: q.height + 2 * P }); } }); });
    abdunkeln(ziel, auch, !!r);
    const pe = O.platz ? element(O.platz) : null, pq = pe && pe.getClientRects().length ? pe.getBoundingClientRect() : null;
    wrap.style.width = pq ? Math.min(pq.width, 660) + 'px' : '';
    if (pq) {   // fester Platz: nicht suchen
      const x = Math.round(pq.left + (pq.width - wrap.offsetWidth) / 2), y = Math.round(pq.top + Math.max(0, (pq.height - wrap.offsetHeight) / 2)), neu = x + ',' + y;
      if (neu !== lageAlt) { lageAlt = neu; wrap.style.left = x + 'px'; wrap.style.top = y + 'px'; }
      return;
    }
    const ww = wrap.offsetWidth, wh = wrap.offsetHeight, M = 12;
    const av = [];
    const rect = e => { if (!e || !sichtbar(e)) return null; const q = e.getBoundingClientRect(); return q.width && q.height ? q : null; };
    const add = (q, w) => { if (q) av.push([q.left, q.top, q.right, q.bottom, w]); };
    if (r) add({ left: r.left - P, top: r.top - P, right: r.right + P, bottom: r.bottom + P }, 100);
    add(rect(document.querySelector('header.zr-kopf,.zr-kopf')), 40);
    (fx(O.meiden) || []).forEach(m => { const z = Array.isArray(m) ? m : [m, 40]; let e = fx(z[0]); if (typeof e === 'string') { try { e = document.querySelectorAll(e); } catch (x) { e = null; } }
      if (!e) return; (e.nodeType === 1 ? [e] : [...e]).forEach(x => { if (x !== el) add(rect(x), z[1] || 40); }); });
    auch.forEach(q => add({ left: q.x, top: q.y, right: q.x + q.w, bottom: q.y + q.h }, 60));
    const tx = r ? r.left + r.width / 2 : vw / 2, ty = r ? r.top + r.height / 2 : vh / 2;
    const wert = (a, b) => { let v = 0; for (const [l, t, rr, bb, w] of av) { const ox = Math.min(a + ww, rr) - Math.max(a, l), oy = Math.min(b + wh, bb) - Math.max(b, t); if (ox > 0 && oy > 0) v += ox * oy * w; }
      return v + Math.hypot(a + ww / 2 - tx, b + wh / 2 - ty) * 25; };
    let best = [M, M], bv = 1e18;
    const pr = (a, b) => { a = Math.min(Math.max(a, M), Math.max(M, vw - ww - M)); b = Math.min(Math.max(b, M), Math.max(M, vh - wh - M)); const v = wert(a, b); if (v < bv) { bv = v; best = [a, b]; } };
    for (let a = M; a <= vw - ww - M; a += 24) for (let b = M; b <= vh - wh - M; b += 24) pr(a, b);
    pr(M, M);
    if (r) { pr(r.left + r.width / 2 - ww / 2, r.bottom + P + 14); pr(r.left + r.width / 2 - ww / 2, r.top - P - 14 - wh); pr(r.right + P + 14, r.top + r.height / 2 - wh / 2); pr(r.left - P - 14 - ww, r.top + r.height / 2 - wh / 2); }
    if (lageAlt) { const [ax, ay] = lageAlt.split(',').map(Number); if (ax + ww <= vw && ay + wh <= vh + 1 && wert(ax, ay) <= bv * 1.08 + 50) best = [ax, ay]; }   // nicht hin und her springen
    const x = Math.round(best[0]), y = Math.round(best[1]), neu = x + ',' + y;
    if (neu !== lageAlt) {
      const alt = lageAlt; lageAlt = neu; wrap.style.left = x + 'px'; wrap.style.top = y + 'px';
      if (alt) { const m = wrap.querySelector('.ze-mon'); m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); }
    }
  }

  function klick(e) {
    if (!O) return;
    const b = e.target.closest('[data-ze],.ze-laut,.ze-bub'); if (!b) return;
    if (b.classList.contains('ze-laut')) {
      e.stopPropagation();
      const t = reinText(fx(O.text)) + ' ' + reinText(fx(O.tun) || '');
      try { if (window.ZVorlesen) ZVorlesen.sprechen(O.sprechen ? O.sprechen(t.trim(), G.querySelector('.ze-txt')) : ZVorlesen.text(t.trim())); } catch (x) { /* */ }
      return;
    }
    if (b.dataset.ze === 'skip') { const f = O.beiSkip; aus(); if (f) f(); return; }
    if (!fertig) { fertigMachen(); return; }
    if (fx(O.weiter) && (b.dataset.ze === 'weiter' || b.classList.contains('ze-bub'))) { const f = O.beiWeiter; if (f) f(); }
  }
  addEventListener('resize', () => { lageAlt = ''; lage(); });

  /* ---------- Nur beim ersten Mal (1.1.0, Entscheidung Tobias 27.12.2026) ----------
     Merkt sich je Kind und Spiel, welche Einführungen, Übungen und Sätze schon kamen: im Gerät und in der Cloud
     (sync/<Code>/stufen/einf-<spiel>, gleicher Weg wie plattform/stufen.js). Testkind: nur im Gerät. */
  const MERK = {}, GELADEN = {};
  function kindCode() { try { const k = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); const c = k && String(k.code || ''); return /^[A-HJ-NP-Z2-9]{8}$/.test(c) ? c : ''; } catch (e) { return ''; } }
  const lk = sp => 'ze_ges:' + sp + ':' + (kindCode() || 'gast');
  function lokal(sp) { const k = lk(sp); if (!MERK[k]) { try { MERK[k] = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { MERK[k] = {}; } } return MERK[k]; }
  function lokalSchreiben(sp) { try { localStorage.setItem(lk(sp), JSON.stringify(lokal(sp))); } catch (e) { /* voll */ } }
  function laden(sp) {   // einmal je Spiel aus der Cloud holen; gibt ein Promise zurück
    const k = lk(sp); if (GELADEN[k]) return GELADEN[k];
    const c = kindCode(); lokal(sp);
    GELADEN[k] = (!c || !window.Kern || !Kern.stufenLesen) ? Promise.resolve(lokal(sp))
      : Kern.stufenLesen(c, 'einf-' + sp).then(w => { if (w && typeof w === 'object') { Object.assign(lokal(sp), w); lokalSchreiben(sp); } return lokal(sp); }).catch(() => lokal(sp));
    return GELADEN[k];
  }
  const gesehen = (sp, key) => !!lokal(sp)[key];
  function merken(sp, key) {
    const m = lokal(sp); if (m[key]) return; m[key] = 1; lokalSchreiben(sp);
    const c = kindCode(); if (c && window.Kern && Kern.stufenSchreiben) Kern.stufenSchreiben(c, 'einf-' + sp, m).catch(() => {});
  }
  /* erstesMal(spiel, key, schonGespielt): true nur, wenn das Kind das noch nie gesehen und die Stufe noch nie gespielt hat.
     Hat es die Stufe schon gespielt, wird sie still als gesehen gemerkt (keine neue Übung für alte Hasen). */
  function erstesMal(sp, key, schonGespielt) { if (gesehen(sp, key)) return false; if (schonGespielt) { merken(sp, key); return false; } return true; }

  /* Satz: das Monster sagt kurz, was neu ist; danach „Los geht's“ */
  function satz(text, weiter) {
    return new Promise(res => zeigen({ id: 'satz:' + text, text: esc(text), weiter: "Los geht's", ende: true, skip: false,
      beiWeiter: () => { aus(); if (weiter) weiter(); res(); } }));
  }

  /* Hilfe nach Fehlern: nach 3 Fehlern hintereinander fragt das Monster „Soll ich's dir nochmal zeigen?“ */
  let serie = 0, fragtGerade = false;
  function antwort(richtig, zeigen2) {
    if (richtig) { serie = 0; return; }
    serie += 1;
    if (serie < 3 || fragtGerade || !zeigen2 || !window.ZMeldung || (window.ZMeldung.offen && ZMeldung.offen()) || O) return;
    serie = 0; fragtGerade = true;
    ZMeldung.einfuehrung({ satz: 'Das ist gerade schwer. Soll ich\'s dir nochmal zeigen?', los: 'Ja, zeig\'s mir', schon: 'Nein, ich probier weiter' })
      .then(w => { fragtGerade = false; if (w === 'los') zeigen2(); });
  }
  const serieZuruecksetzen = () => { serie = 0; };

  window.ZEinfuehrung = { version: '1.2.0', zeigen, aus, fehler, lage, aktiv: () => !!O, fertig: () => fertig,
    laden, gesehen, merken, erstesMal, satz, antwort, serieZuruecksetzen, NOCHMAL: "Zeig's mir nochmal" };
})();
