/* =========================================================================
   Zahlorama – Stufen und Freischalten (gemeinsamer Baustein für alle Spiele mit Stufen/Bereichen)
   Datei: plattform/stufen.js · Version 1.2.0 (29.12.2026: Option sicherNach je Spiel, Standard 2)

   Entscheidung Betreiber 23.12.2026:
   – Kinder wählen Stufe und Bereich nicht selbst. Sie schalten Stufen durchs Spielen frei.
   – Die Lehrkraft öffnet Bereiche. In einem neuen Bereich ist nur Stufe 1 spielbar.
   – Farben: weiß = offen · hellorange = geschafft (noch nicht sicher) · hellgrün = sicher · grau mit Schloss = gesperrt.
   – Erst „sicher“ öffnet die nächste Stufe. Was einmal offen ist, bleibt offen.
   – „Sicher“ kann wieder „geschafft“ werden (nach 2 schwachen Runden in Folge); die Stufe bleibt trotzdem offen.
   – Die Lehrkraft kann einzelne Stufen freigeben und „freie Wahl“ erlauben (dann ist alles offen).

   Regeln je Runde (Anteile, damit sie für 5, 10 oder 20 Aufgaben gelten):
     sehr gut = mindestens 90 % richtig und höchstens 10 % mit Hilfe
     gut      = mindestens 70 % richtig und höchstens 30 % mit Hilfe   (wie bisher „bereit“: 7 von 10, höchstens 3 mit Hilfe)
     schwach  = alles andere
   geschafft = 1 gute oder sehr gute Runde · sicher = 2 sehr gute Runden (egal wann, auch hintereinander)
   zurück auf geschafft = 2 schwache Runden hintereinander auf einer sicheren Stufe (danach wieder 2 sehr gute nötig)

   Speicher: Gerät (localStorage) und Cloud sync/<Code>/stufen/<Spiel-ID> = { <Bereich>: { o, s1: {st, n, w, z, t}, … } }
     o = höchste offene Stufe (bleibt), st = 0 offen · 1 geschafft · 2 sicher, n = sehr gute Runden seit dem letzten Rückfall,
     w = schwache Runden in Folge, z = Runden insgesamt, t = letzte Runde. Die Lehrkraft liest dieselben Daten.
   Vorgabe der Lehrkraft (cmds/<Code>/vorgaben/<Spiel-ID>, Teil des Spiel-Objekts):
     bereiche: [Bereich-IDs] (fehlt = Standard: erster Bereich offen, weitere öffnen sich nacheinander)
     freieWahl: true (alle Stufen der offenen Bereiche wählbar) · freiBis: { <Bereich>: <Stufe> } (Lehrkraft gibt frei)
     nacheinander: true (die gewählten Bereiche öffnen sich der Reihe nach statt alle sofort; Bruch-Pizzeria)

   Einbau (Spiel):
     <script src="../plattform/stufen.js"></script>
     ZStufen.init({ spiel: 'kontospiel', kind: () => ({ code, name }),
                    bereiche: [{ id: 'k', name: 'Kontospiel', stufen: ['Mit Sicherheitsnetz', …] }],
                    beiAenderung: () => renderMenu(), uebernahme: (bereich) => [{ stufe, st, offen }] });   – uebernahme optional: alte Spielstände
     sicherNach: 1 (so viele sehr gute Runden bis „sicher“; Standard 2),
     weitere Optionen: bereicheStandard: 'alle' (ohne Vorgabe alle Bereiche offen; Standard: nacheinander),
                       stufeErlaubt: (b, s) => bool (z. B. „freie Stufen“ der Lehrkraft im Prozent-Laden)
     ZStufen.uebernehmen() – alte Spielstände erneut übernehmen (nur erhöhen, z. B. nachdem sie aus der Cloud kamen)
     ZStufen.vorgabe(cmd.vorgaben['kontospiel']); ZStufen.laden();
     ZStufen.offen(b, s) · ZStufen.zustand(b, s) ('zu'|'offen'|'geschafft'|'sicher') · ZStufen.bereichOffen(b) · ZStufen.offeneBereiche()
     ZStufen.empfehlung() → { bereich, stufe } · ZStufen.klasse(b, s) · ZStufen.markeHTML(b, s) · ZStufen.legendeHTML()
     const r = ZStufen.runde(b, s, { richtig, gesamt, mitHilfe }) → { bewertung, vorher, nachher, neuOffen: {bereich, stufe} | null, text }
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZStufen) return;
  const REGEL = { sehrGut: 0.9, sehrGutHilfe: 0.1, gut: 0.7, gutHilfe: 0.3, sicherNach: 2, rueckfall: 2 };
  const ZUSTAND = ['offen', 'geschafft', 'sicher'];
  let O = null, D = {}, V = null, geladen = false, schreibtGerade = false, nochmal = false;
  const nach = () => (O && +O.sicherNach) || REGEL.sicherNach;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const kind = () => { try { return (O && O.kind && O.kind()) || {}; } catch (e) { return {}; } };
  const code = () => { const c = String(kind().code || '').toUpperCase(); return /^[A-HJ-NP-Z2-9]{8}$/.test(c) ? c : ''; };
  const testkind = () => !!(window.ZTest && ZTest.jetzt && ZTest.jetzt());
  const KEY = () => 'zs_v1:' + O.spiel + ':' + (code() || 'gast');
  const VKEY = () => 'zs_vg_v1:' + O.spiel + ':' + code();
  const bereichDef = b => O.bereiche.find(x => x.id === b) || null;
  const anzahl = b => { const d = bereichDef(b); return d ? d.stufen.length : 0; };
  const erlaubt = (b, s) => { if (testkind() || !O.stufeErlaubt) return true; try { return O.stufeErlaubt(b, s) !== false; } catch (e) { return true; } };
  const ersteErlaubte = b => { for (let s = 1; s <= anzahl(b); s++) if (erlaubt(b, s)) return s; return 0; };
  const vorigeErlaubte = (b, s) => { for (let x = s - 1; x >= 1; x--) if (erlaubt(b, x)) return x; return 0; };
  const naechsteErlaubte = (b, s) => { for (let x = s + 1; x <= anzahl(b); x++) if (erlaubt(b, x)) return x; return 0; };

  /* ---------- Speicher ---------- */
  function lokalLesen() { try { const v = JSON.parse(localStorage.getItem(KEY()) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function lokalSchreiben() { try { localStorage.setItem(KEY(), JSON.stringify({ d: D, offen: !!D.__offen })); } catch (e) { /* voll */ } }
  function rec(b) { if (!D[b] || typeof D[b] !== 'object') D[b] = { o: 0 }; return D[b]; }
  function srec(b, s) { const r = rec(b), k = 's' + s; if (!r[k] || typeof r[k] !== 'object') r[k] = { st: 0, n: 0, w: 0, z: 0, t: 0 }; return r[k]; }
  function mischen(a, c) {   // a = Gerät, c = Cloud → je Stufe der Eintrag mit mehr Runden; o = Maximum
    const out = {};
    new Set([...Object.keys(a || {}), ...Object.keys(c || {})]).forEach(b => {
      if (b.startsWith('__')) return;
      const x = (a && a[b]) || {}, y = (c && c[b]) || {}, r = { o: Math.max(+x.o || 0, +y.o || 0) };
      new Set([...Object.keys(x), ...Object.keys(y)].filter(k => /^s\d+$/.test(k))).forEach(k => {
        const p = x[k], q = y[k]; r[k] = !p ? q : !q ? p : ((+q.z || 0) > (+p.z || 0) || ((+q.z || 0) === (+p.z || 0) && (+q.st || 0) > (+p.st || 0))) ? q : p;
      });
      out[b] = r;
    });
    return out;
  }
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  async function cloudSchreiben() {
    const c = code(); if (!c || testkind() || !window.Kern || !Kern.stufenSchreiben) return;
    if (schreibtGerade) { nochmal = true; return; }
    schreibtGerade = true;
    try { const sauber = {}; Object.keys(D).forEach(b => { if (!b.startsWith('__')) sauber[b] = D[b]; });
      await Kern.stufenSchreiben(c, O.spiel, sauber); D.__offen = false; lokalSchreiben(); }
    catch (e) { D.__offen = true; lokalSchreiben(); }
    finally { schreibtGerade = false; if (nochmal) { nochmal = false; cloudSchreiben(); } }
  }

  /* ---------- Vorgabe der Lehrkraft ---------- */
  function vorgabeLesen() { if (!code()) return null; try { const v = JSON.parse(localStorage.getItem(VKEY()) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function vorgabe(v) {   // v = Vorgabe-Objekt des Spiels aus cmds (oder null)
    V = v && typeof v === 'object' ? v : null;
    if (code()) try { if (V) localStorage.setItem(VKEY(), JSON.stringify(V)); else localStorage.removeItem(VKEY()); } catch (e) { /* */ }
    // Freigaben der Lehrkraft bleiben offen, auch wenn sie die Vorgabe später ändert
    let neu = false;
    if (V && V.freiBis && typeof V.freiBis === 'object') Object.keys(V.freiBis).forEach(b => {
      if (!bereichDef(b)) return; const bis = Math.min(anzahl(b), Math.max(0, Math.floor(+V.freiBis[b] || 0)));
      if (bis > (+rec(b).o || 0)) { rec(b).o = bis; neu = true; }
    });
    if (neu) { lokalSchreiben(); cloudSchreiben(); }
    melden();
  }
  const freieWahl = () => testkind() || !!(V && V.freieWahl);
  function erlaubteBereiche() {
    const alle = O.bereiche.map(b => b.id);
    if (testkind()) return alle;
    const l = V && Array.isArray(V.bereiche) ? V.bereiche.filter(b => alle.includes(b)) : null;
    return l && l.length ? alle.filter(b => l.includes(b)) : null;   // null = Standard
  }
  function bereichFertig(b) { const n = anzahl(b); for (let s = 1; s <= n; s++) if (zustandRoh(b, s) < 2) return false; return n > 0; }
  function bereichOffen(b) {
    if (!bereichDef(b)) return false;
    const erl = erlaubteBereiche();
    if (erl && !erl.includes(b)) return false;
    if (freieWahl() || (erl && !(V && V.nacheinander)) || (!erl && O.bereicheStandard === 'alle')) return true;
    const reihe = erl || O.bereiche.map(x => x.id), i = reihe.indexOf(b);   // der Reihe nach
    if (i <= 0 || (+rec(b).o || 0) >= 1) return true;
    return bereichFertig(reihe[i - 1]);
  }
  const offeneBereiche = () => O.bereiche.map(b => b.id).filter(bereichOffen);

  /* ---------- Zustand ---------- */
  let letzte = null;   // zuletzt ausgewertete Runde { b, s, d, t } – liest der Spielkern für die Pflicht-Aufträge
  function arbeitsStufe(b) { let hi = 1; for (let s = 1; s <= anzahl(b); s++) { if (!offen(b, s)) continue; if (zustandRoh(b, s) < 2) return s; hi = s; } return hi; }
  function zustandRoh(b, s) { const r = D[b] && D[b]['s' + s]; return r ? Math.max(0, Math.min(2, +r.st || 0)) : 0; }
  function offen(b, s) {
    if (!bereichOffen(b) || s < 1 || s > anzahl(b) || !erlaubt(b, s)) return false;
    if (freieWahl() || s === ersteErlaubte(b)) return true;
    const v = vorigeErlaubte(b, s);
    return s <= (+rec(b).o || 0) || (v > 0 && zustandRoh(b, v) >= 2);
  }
  function zustand(b, s) { return offen(b, s) ? ZUSTAND[zustandRoh(b, s)] : 'zu'; }
  function info(b, s) { const r = (D[b] && D[b]['s' + s]) || { st: 0, n: 0, w: 0, z: 0 }; return { zustand: zustand(b, s), runden: +r.z || 0, nochSehrGut: Math.max(0, nach() - (+r.n || 0)) }; }
  function empfehlung() {
    for (const b of offeneBereiche()) for (let s = 1; s <= anzahl(b); s++) if (offen(b, s) && zustandRoh(b, s) < 2) return { bereich: b, stufe: s };
    const ob = offeneBereiche(); if (!ob.length) return null;
    const b = ob[ob.length - 1]; let hi = 1; for (let s = 1; s <= anzahl(b); s++) if (offen(b, s)) hi = s; return { bereich: b, stufe: hi };
  }

  /* ---------- Runde auswerten ---------- */
  function bewertung(e) {
    const g = Math.max(1, +e.gesamt || 0), r = Math.max(0, +e.richtig || 0) / g, h = Math.max(0, +e.mitHilfe || 0) / g;
    return r >= REGEL.sehrGut - 1e-9 && h <= REGEL.sehrGutHilfe + 1e-9 ? 'sehrgut' : r >= REGEL.gut - 1e-9 && h <= REGEL.gutHilfe + 1e-9 ? 'gut' : 'schwach';
  }
  function runde(b, s, e) {
    if (!bereichDef(b) || s < 1 || s > anzahl(b)) return null;
    const dein = arbeitsStufe(b) === s;   // „deine Stufe“ (Pflicht-Aufträge): die Stufe, an der das Kind gerade arbeitet
    const bw = bewertung(e || {}), r = srec(b, s), vorher = zustand(b, s), nsV = naechsteErlaubte(b, s), offenVorherN = nsV ? offen(b, nsV) : true;
    const reihe = erlaubteBereiche() || O.bereiche.map(x => x.id), nbId = reihe[reihe.indexOf(b) + 1], naechsterB = nbId ? bereichDef(nbId) : null, bOffenVorher = naechsterB ? bereichOffen(naechsterB.id) : null;
    r.z = (+r.z || 0) + 1; r.t = Date.now();
    if (bw !== 'schwach' && r.st < 1) r.st = 1;
    if (bw === 'sehrgut') r.n = (+r.n || 0) + 1;
    r.w = bw === 'schwach' ? (+r.w || 0) + 1 : 0;
    if (r.st < 2 && r.n >= nach()) r.st = 2;
    else if (r.st === 2 && r.w >= REGEL.rueckfall) { r.st = 1; r.n = 0; r.w = 0; }
    if (r.st === 2 && s < anzahl(b)) rec(b).o = Math.max(+rec(b).o || 0, naechsteErlaubte(b, s) || s + 1);   // nächste Stufe bleibt offen
    if (r.st === 2 && s === anzahl(b) && naechsterB && (!erlaubteBereiche() || (V && V.nacheinander))) rec(naechsterB.id).o = Math.max(+rec(naechsterB.id).o || 0, 1);   // der Reihe nach: nächster Bereich bleibt offen
    lokalSchreiben(); cloudSchreiben();
    const nachher = zustand(b, s);
    let neuOffen = null; const ns = naechsteErlaubte(b, s);
    if (ns && !offenVorherN && offen(b, ns)) neuOffen = { bereich: b, stufe: ns };
    else if (naechsterB && !bOffenVorher && bereichOffen(naechsterB.id)) neuOffen = { bereich: naechsterB.id, stufe: 1 };
    const nd = neuOffen && bereichDef(neuOffen.bereich);
    const text = neuOffen ? (neuOffen.bereich === b ? 'Super! Stufe ' + neuOffen.stufe + ' ist jetzt offen.' : 'Super! ' + nd.name + ' ist jetzt offen.')
      : nachher === 'sicher' && vorher !== 'sicher' ? 'Stark! Diese Stufe kannst du jetzt sicher.'
      : nachher === 'geschafft' && vorher === 'sicher' ? 'Übe diese Stufe noch einmal.'
      : nachher === 'geschafft' && vorher === 'offen' ? 'Stufe geschafft! Noch ' + info(b, s).nochSehrGut + '× fast ohne Fehler, dann geht es weiter.'
      : nachher === 'geschafft' ? 'Noch ' + info(b, s).nochSehrGut + '× fast ohne Fehler, dann geht es weiter.' : '';
    letzte = { b, s, d: dein, t: Date.now() };
    melden();
    return { bewertung: bw, vorher, nachher, neuOffen, text };
  }

  /* ---------- Laden ---------- */
  async function laden() {
    const l = lokalLesen(); D = mischen(l && l.d, null); if (l && l.offen) D.__offen = true; if (l && l.d && l.d.__m) D.__m = 1;
    if (!geladen && O.uebernahme && !D.__m) altUebernehmen();
    V = V || vorgabeLesen();
    melden();
    const c = code(); if (!c || testkind() || !window.Kern || !Kern.stufenLesen) { geladen = true; return; }
    let wolke = null; try { wolke = await Kern.stufenLesen(c, O.spiel); } catch (e) { geladen = true; return; }
    const vorher = JSON.stringify(D), m = D.__m, of = D.__offen;
    D = mischen(D, wolke || {}); if (m) D.__m = m;
    lokalSchreiben(); geladen = true;
    const sauberD = {}; Object.keys(D).forEach(b => { if (!b.startsWith('__')) sauberD[b] = D[b]; });
    if (of || !gleich(sauberD, wolke || {})) cloudSchreiben();
    if (vorher !== JSON.stringify(D)) melden();
  }
  function altUebernehmen() {   // einmalig: alte Spielstände des Geräts (z. B. Bestwerte) übernehmen
    try {
      O.bereiche.forEach(bd => {
        const l = O.uebernahme(bd.id) || [];
        l.forEach(x => { const s = +x.stufe; if (!(s >= 1 && s <= bd.stufen.length)) return;
          const r = srec(bd.id, s), st = Math.min(2, +x.st || 0); if (st > r.st) { r.st = st; if (st === 2) r.n = Math.max(+r.n || 0, nach()); }
          if (x.offen) rec(bd.id).o = Math.max(+rec(bd.id).o || 0, s); });
      });
    } catch (e) { /* */ }
    D.__m = 1; lokalSchreiben();
  }
  function uebernehmen() { if (!O || !O.uebernahme) return; const vor = JSON.stringify(D); altUebernehmen(); if (vor !== JSON.stringify(D)) { cloudSchreiben(); melden(); } }
  function melden() { if (O && O.beiAenderung) try { O.beiAenderung(); } catch (e) { /* */ } }

  /* ---------- Aussehen ---------- */
  const SCHLOSS = '<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function stil() {
    if (document.getElementById('zs-css')) return;
    const st = document.createElement('style'); st.id = 'zs-css';
    const HELL = '--zs-geschafft:#fff1df;--zs-geschafft-rand:#f2b46b;--zs-geschafft-text:#8a4b00;--zs-sicher:#e3f5e8;--zs-sicher-rand:#79c48f;--zs-sicher-text:#1b6b36;--zs-zu:#eef0f3;--zs-zu-text:#5b6473;';
    const DUNKEL = '--zs-geschafft:#3a2a14;--zs-geschafft-rand:#b7792e;--zs-geschafft-text:#ffd29a;--zs-sicher:#173322;--zs-sicher-rand:#3f9a5d;--zs-sicher-text:#a8e6bb;--zs-zu:#242b36;--zs-zu-text:#a3adbb;';
    st.textContent = ':root{' + HELL + '}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){' + DUNKEL + '}}:root[data-theme="dark"]{' + DUNKEL + '}'
      + '.zs-geschafft{background:var(--zs-geschafft)!important;border-color:var(--zs-geschafft-rand)!important}'
      + '.zs-sicher{background:var(--zs-sicher)!important;border-color:var(--zs-sicher-rand)!important}'
      + '.zs-zu{background:var(--zs-zu)!important;color:var(--zs-zu-text)!important;cursor:not-allowed!important;box-shadow:none!important}'
      + '.zs-zu>*:not(.zs-marke){opacity:.6}'
      + '.zs-marke{display:inline-flex;align-self:flex-start;align-items:center;gap:5px;margin-top:6px;padding:3px 9px;border-radius:999px;font-size:13px;font-weight:800;line-height:1.2;background:rgba(127,127,127,.12);color:inherit;opacity:1}'
      + '.zs-marke svg{flex:none}'
      + '.zs-geschafft .zs-marke{background:var(--zs-geschafft-rand);color:#3d2200}'
      + '.zs-sicher .zs-marke{background:var(--zs-sicher-rand);color:#06301a}'
      + '.zs-zu .zs-marke{background:transparent;color:var(--zs-zu-text);padding-left:0}'
      + '.zs-legende{display:flex;flex-wrap:wrap;gap:8px 14px;margin:8px 0 0;padding:0;list-style:none;font-size:14px;font-weight:700;color:inherit}'
      + '.zs-legende li{display:inline-flex;align-items:center;gap:6px}.zs-legende i{width:16px;height:16px;border-radius:5px;border:2px solid;display:inline-block}'
      + '.zs-legende .l-offen i{background:transparent;border-color:currentColor;opacity:.5}.zs-legende .l-geschafft i{background:var(--zs-geschafft);border-color:var(--zs-geschafft-rand)}'
      + '.zs-legende .l-sicher i{background:var(--zs-sicher);border-color:var(--zs-sicher-rand)}'
      + ':root[data-pe-kontrast="hoch"] .zs-geschafft,:root[data-pe-kontrast="hoch"] .zs-sicher{border-width:3px!important;border-color:#000!important}'
      + ':root[data-pe-kontrast="hoch"] .zs-marke{background:#fff!important;color:#000!important;border:2px solid #000}';
    (document.head || document.documentElement).appendChild(st);
  }
  const klasse = (b, s) => 'zs-' + zustand(b, s);
  function markeHTML(b, s) {
    const z = zustand(b, s), i = info(b, s);
    if (z === 'zu') { const v = vorigeErlaubte(b, s); return '<span class="zs-marke">' + SCHLOSS + (!erlaubt(b, s) ? 'Deine Lehrkraft gibt frei' : !bereichOffen(b) ? 'Noch gesperrt' : v ? 'Erst Stufe ' + v + ' sicher können' : 'Noch gesperrt') + '</span>'; }
    if (z === 'sicher') return '<span class="zs-marke">' + HAKEN + 'Sicher</span>';
    if (z === 'geschafft') return '<span class="zs-marke">Geschafft · noch ' + i.nochSehrGut + '× fast ohne Fehler</span>';
    return '';
  }
  function legendeHTML() {
    return '<ul class="zs-legende" aria-label="Farben der Stufen"><li class="l-geschafft"><i></i>geschafft</li><li class="l-sicher"><i></i>sicher</li><li>' + SCHLOSS + 'gesperrt</li></ul>';
  }

  /* ---------- Start ---------- */
  function init(o) {
    O = Object.assign({ spiel: '', bereiche: [] }, o || {});
    stil(); V = vorgabeLesen();
    const l = lokalLesen(); D = mischen(l && l.d, null); if (l && l.d && l.d.__m) D.__m = 1; if (l && l.offen) D.__offen = true;
    if (O.uebernahme && !D.__m) altUebernehmen();
    addEventListener('online', () => { if (D.__offen) cloudSchreiben(); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', stil);
  }
  window.ZStufen = {
    get letzte() { return letzte; }, arbeitsStufe,
    REGEL, init, laden, vorgabe, runde, uebernehmen, erlaubt, bewertung, offen, zustand, info, bereichOffen, offeneBereiche, empfehlung, freieWahl,
    klasse, markeHTML, legendeHTML, mischen,
    bereich: bereichDef, anzahl, daten: () => { const d = {}; Object.keys(D).forEach(b => { if (!b.startsWith('__')) d[b] = D[b]; }); return d; }
  };
})();
