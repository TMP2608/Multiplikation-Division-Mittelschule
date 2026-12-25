/* =========================================================================
   Zahlorama – gemeinsame Seitenleiste des Lehrkraft-Bereichs
   Eine Navigation für Lernplattform, MuDiverse, Kontospiel und
   Zehnerübergang: oben die Klasse (Übersicht, Kinder, Spiele, Aufträge,
   Klasse und Team), darunter jedes Spiel mit seinen Unterseiten (aus
   katalog.js, Feld „seiten“), für die Schul-Verwaltung zusätzlich „Schule“.
   Jede Seite behält Kopfzeile, Fußbereich und Daten; nur die Einträge sind gleich.
   Ein neues Spiel erscheint hier, sobald es in katalog.js „seiten“ hat.
   Oben steht das Feld „Klasse · Schule“ (24.12.2026): Ein Tipp öffnet auf der Lernplattform die Liste aller
   Klassen (nach Schulen) mit „Neue Klasse“ und „Schul-Verwaltung“; in den Spielen führt es zur Startseite.
   ========================================================================= */
(function () {
  'use strict';
  const PLATTFORM = 'plattform.html';
  // Seiten der Lernplattform: [Kennung, Titel, Symbol]
  const KLASSE = [['uebersicht', 'Übersicht', 'home'], ['kinder', 'Kinder', 'people'], ['spiele', 'Spiele', 'unlock'], ['auftraege', 'Aufträge', 'megaphone'], ['klasse', 'Klasse und Team', 'gear']];
  const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* Welche Spiele für eine Klasse eine Rolle spielen (Seitenleiste, Übersicht):
     für die ganze Klasse freigeschaltet (Vorgabe: frei) oder für mindestens ein einzelnes Kind.
     T = Klassendaten; Freigaben in T.plattform.spiele[<Spiel>] und T.plattform.kindSpiele[<Code>][<Spiel>]. */
  function spieleDerKlasse(T) {
    const P = (T && T.plattform) || {}, sp = P.spiele || {}, ab = P.kindSpiele && typeof P.kindSpiele === 'object' ? P.kindSpiele : {};
    return (window.KATALOG || []).filter(s => s.bereit && (sp[s.id] === undefined ? true : sp[s.id] === true
      || Object.values(ab).some(a => a && a[s.id] === true))).map(s => s.id);
  }

  // Stil für die Unterseiten der Spiele (einmal einfügen; gilt in allen Seiten mit body.ds)
  function stil() {
    if (document.getElementById('zr-rahmen-css')) return;
    const st = document.createElement('style'); st.id = 'zr-rahmen-css';
    st.textContent = 'body.ds .ds-ni.zr-sub{min-height:32px;padding-left:38px;font-size:13.5px;font-weight:500}'
      + 'body.ds .ds-ni.zr-sub .ic{width:15px;height:15px}'
      + 'body.ds .ds-ni.zr-spiel.offen{color:var(--ink)}'
      + 'body.ds a.ds-ni{text-decoration:none}'
      + 'body.ds .ds-ni .zr-ico{width:20px;height:20px;border-radius:5px;flex:none;margin:0 -1px;object-fit:cover}'
      + '.ds-app.rail .ds-ni.zr-sub{padding:0}'
      + '@media (max-width:1100px) and (min-width:761px){.ds-app .ds-ni.zr-sub{padding:0}}'
      + 'body.ds .zr-wechsel{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;margin:2px 0 8px;padding:8px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer}'
      + 'body.ds .zr-wechsel:hover{border-color:var(--acc);background:var(--hover)}'
      + 'body.ds .zr-wechsel:focus-visible{outline:none;box-shadow:var(--ring)}'
      + 'body.ds .zr-wechsel .zr-w-t{display:flex;flex-direction:column;min-width:0;flex:1}'
      + 'body.ds .zr-wechsel small{font-size:11.5px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + 'body.ds .zr-wechsel b{font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + 'body.ds .zr-wechsel .ic{width:18px;height:18px;color:var(--ink2);flex:none}'
      + '.ds-app.rail .zr-wechsel .zr-w-t{display:none}.ds-app.rail .zr-wechsel{justify-content:center;padding:8px 0}'
      + '@media (max-width:1100px) and (min-width:761px){.ds-app .zr-wechsel .zr-w-t{display:none}.ds-app .zr-wechsel{justify-content:center;padding:8px 0}}'
      + 'body.ds-nav-open .ds-side .zr-wechsel .zr-w-t{display:flex}body.ds-nav-open .ds-side .zr-wechsel{justify-content:flex-start;padding:8px 12px}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* o = {
       ic:     Symbol-Funktion der Seite (Name → SVG),
       basis:  Weg zur Wurzel ('' auf plattform.html, '../' in den Spielordnern),
       wo:     'plattform' oder die Spiel-Kennung (z. B. 'kontospiel'),
       seite:  aktive Unterseite (z. B. 'kinder', 'fehler'),
       klasse: Klassenname (Überschrift der ersten Gruppe),
       sv:     true, wenn das Konto an der Schule der Klasse Schul-Verwaltung ist; svOffen: Anzahl offener Anfragen,
       sid:    Schule der Klasse (Feld „Schul-Verwaltung“ führt dorthin), schule: Name der Schule (im Feld oben),
       wechsel:false = ohne Feld „Klasse · Schule“,
       eigen:  (wo, kennung) => Attribute für Einträge der eigenen Seite (statt href) oder '',
       T:      Klassendaten (zeigt nur die Spiele der Klasse, siehe spieleDerKlasse); ohne T alle Spiele.
               Das gerade geöffnete Spiel steht immer da.
     } */
  // Schulen mit Schul-Verwaltung (von der Lernplattform beim Anmelden gemerkt), für Seiten ohne eigene Prüfung
  function svAusSpeicher(sid) { try { const l = JSON.parse(sessionStorage.getItem('zr_sv') || '[]'); return sid ? l.includes(sid) : l.length > 0; } catch (e) { return false; } }
  /* Feld „Klasse · Schule“: w = { oben, titel, unten, basis } */
  function wechselKnopf(w, ic) {
    stil(); ic = ic || (() => '');
    return '<button type="button" class="zr-wechsel" data-zr-wechsel data-href="' + escH((w.basis || '') + PLATTFORM + '#/lehrkraft/start') + '" title="Klasse oder Schule wechseln" aria-haspopup="menu">'
      + '<span class="zr-w-t"><small>' + escH(w.oben || 'Klasse') + '</small><b>' + escH(w.titel || 'Alle Klassen') + '</b>' + (w.unten ? '<small>' + escH(w.unten) + '</small>' : '') + '</span>' + ic('arrow-switch') + '</button>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-zr-wechsel]'); if (!b) return;
    e.preventDefault();
    if (typeof window.ZRahmen.onWechsel === 'function') window.ZRahmen.onWechsel(b); else location.href = b.dataset.href;
  });
  function seitenleiste(o) {
    stil();
    const ic = o.ic || (() => ''), basis = o.basis || '', derKlasse = o.T ? spieleDerKlasse(o.T) : null;
    const spiele = (window.KATALOG || []).filter(s => s.bereit && Array.isArray(s.seiten) && s.seiten.length && (!derKlasse || derKlasse.includes(s.id) || s.id === o.wo));
    // symbol: Name eines Symbols oder {bild: Adresse} für ein App-Icon
    const eintrag = (href, wo, kennung, titel, symbol, an, cls, badge) => {
      const eig = o.eigen && wo === o.wo ? o.eigen(wo, kennung) : '';
      const kopf = (eig ? '<button type="button" ' + eig : '<a href="' + escH(href) + '"') + ' class="ttab ds-ni' + (an ? ' on' : '') + (cls ? ' ' + cls : '') + '"' + (an ? ' aria-current="page"' : '') + ' title="' + escH(titel) + '">';
      return kopf + (symbol && symbol.bild ? '<img class="zr-ico" src="' + escH(symbol.bild) + '" alt="" aria-hidden="true">' : ic(symbol)) + '<span class="ds-nl">' + escH(titel) + '</span>' + (badge ? '<em class="ds-nb" aria-label="' + badge + ' offen">' + badge + '</em>' : '') + (eig ? '</button>' : '</a>');
    };
    const sv = !!(o.sv || svAusSpeicher(o.sid));
    let h = (o.wechsel === false ? '' : wechselKnopf({ oben: 'Klasse', titel: o.klasse || '', unten: o.schule || '', basis }, ic))
      + '<div class="ds-ng"><div class="ds-ngt">Klasse</div>'
      + KLASSE.map(([k, t, i]) => eintrag(basis + PLATTFORM + '#/lehrkraft/' + k, 'plattform', k, t, i, o.wo === 'plattform' && o.seite === k)).join('') + '</div>';
    if (spiele.length) h += '<div class="ds-ng"><div class="ds-ngt">Spiele</div>' + spiele.map(s => {
      const offen = o.wo === s.id, start = s.seiten[0];
      return eintrag(basis + start[3], s.id, start[0], s.kurz || s.titel, s.icon ? { bild: basis + s.icon } : 'play', false, 'zr-spiel' + (offen ? ' offen' : ''))
        + (offen ? s.seiten.map(([k, t, i, url]) => eintrag(basis + url, s.id, k, t, i, o.seite === k, 'zr-sub')).join('') : '');
    }).join('') + '</div>';
    if (sv) h += '<div class="ds-ng"><div class="ds-ngt">Schule</div>' + eintrag(basis + PLATTFORM + '#/schule/uebersicht' + (o.sid ? '/' + encodeURIComponent(o.sid) : ''), 'schule', 'schule', 'Schul-Verwaltung', 'organization', o.wo === 'schule', '', o.svOffen || 0) + '</div>';
    // Hilfe und Mein Konto: auf allen Lehrkraft-Seiten (Seiten der Plattform)
    h += '<div class="ds-ng zr-konto">' + eintrag(basis + PLATTFORM + '#/lehrkraft/hilfe' + (o.wo === 'mudi-arena' ? '/mathemonster' : o.wo && o.wo !== 'plattform' && o.wo !== 'schule' ? '/auswertung' : ''), 'plattform', 'hilfe', 'Hilfe', 'question', o.wo === 'plattform' && o.seite === 'hilfe')
      + eintrag(basis + PLATTFORM + '#/lehrkraft/konto', 'plattform', 'konto', 'Mein Konto', 'person', o.wo === 'plattform' && o.seite === 'konto') + '</div>';
    return '<nav class="ttabs ds-nav" aria-label="Lehrkraft-Bereich">' + h + '</nav>';
  }
  // Kopf der Seitenleiste: immer „Zahlorama · Lehrkraft-Bereich“
  // Zahlorama-Logo (dasselbe wie in plattform/app.js)
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#1d2b5c"/><path d="M4.6 17.4A11.6 3.6 0 0 1 27.4 14.6" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M16 16V7.4A8.6 8.6 0 0 1 24.6 16Z" fill="#3d8bff"/><path d="M16 16H24.6A8.6 8.6 0 0 1 16 24.6Z" fill="#ff9f1c"/><path d="M16 16V24.6A8.6 8.6 0 0 1 7.4 16Z" fill="#8b6cff"/><path d="M16 16H7.4A8.6 8.6 0 0 1 16 7.4Z" fill="#22c3a6"/><path d="M4.6 17.4A11.6 3.6 0 0 0 27.4 14.6" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="16" cy="16" r="3.9" fill="#fff"/><path d="M14.32 14.05 L17.68 14.05 L17.68 15.06 L15.69 16.94 L17.68 16.94 L17.68 17.95 L14.32 17.95 L14.32 16.94 L16.31 15.06 L14.32 15.06Z" fill="#1d2b5c"/><circle cx="26.5" cy="6.2" r="1.7" fill="#ff5c8a"/><circle cx="5.6" cy="26" r="1.2" fill="#fff"/></svg>';
  const marke = () => '<span class="ds-bt"><b>Zahlorama</b><small>Lehrkraft-Bereich</small></span>';
  /* Klassenverlauf über Wochen (V18) – gemeinsam für die Fehleranalysen der Spiele.
     wochen: [{von, aufgaben, gut, kinder}] (älteste zuerst); gut = richtig bzw. ohne Fehler gelöst.
     Erst ab 20 Aufgaben in einer Woche wird ein Anteil gezeigt; sonst „wenig Daten“. Nichts wird geschätzt. */
  const MIN_WOCHE = 20;
  function wochenStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  function wochen(n) { const w0 = wochenStart(Date.now()), out = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(w0); d.setDate(d.getDate() - 7 * i); const von = d.getTime(), b = new Date(von); b.setDate(b.getDate() + 7); out.push({ von, bis: b.getTime() - 1 }); } return out; }
  function wochenBalken(W, o) {
    o = o || {}; const was = o.was || 'richtig gelöst';
    const kurz = t => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' });
    const mit = W.filter(w => w.aufgaben >= MIN_WOCHE);
    const spalten = W.map((w, i) => {
      const q = w.aufgaben >= MIN_WOCHE ? Math.round(w.gut / w.aufgaben * 100) : null, jetzt = i === W.length - 1;
      const tip = (jetzt ? 'Diese Woche' : 'Woche ab ' + kurz(w.von)) + ': ' + (q == null ? (w.aufgaben ? 'nur ' + w.aufgaben + ' Aufgaben – zu wenig für einen Anteil' : 'keine Aufgaben') : q + ' % ' + was + ' (' + w.gut + ' von ' + w.aufgaben + ' Aufgaben, ' + w.kinder + (w.kinder === 1 ? ' Kind)' : ' Kinder)'));
      return '<div class="kv-col" title="' + escH(tip) + '"><b>' + (q == null ? '–' : q + ' %') + '</b><span class="kv-track"><span class="kv-bar' + (q == null ? ' wenig' : '') + '" style="height:' + (q == null ? 4 : Math.max(4, q)) + '%"></span></span><em>' + (jetzt ? 'jetzt' : kurz(w.von)) + '</em></div>';
    }).join('');
    return '<div class="kv" role="img" aria-label="Anteil ' + escH(was) + ' je Woche"><div class="kv-bars" style="--n:' + W.length + '">' + spalten + '</div></div>'
      + '<p class="kv-note">' + (mit.length ? 'Anteil der Aufgaben, die die Klasse ' + escH(was) + ' hat, je Woche (Montag bis Sonntag). Erst ab ' + MIN_WOCHE + ' Aufgaben in einer Woche steht ein Wert.' : 'Noch zu wenige Aufgaben für einen Verlauf – ab ' + MIN_WOCHE + ' Aufgaben in einer Woche erscheint ein Wert.') + '</p>';
  }
  window.ZRahmen = { seitenleiste, wechselKnopf, svAusSpeicher, marke, LOGO, KLASSE, spieleDerKlasse, wochen, wochenStart, wochenBalken, onWechsel: null };
})();
