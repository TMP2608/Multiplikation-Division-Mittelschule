/* =========================================================================
   Zahlorama – Vorgaben-Rahmen für die Lehrkraft-Seiten der Spiele (gemeinsamer Baustein)
   Datei: plattform/vorgaben-lehrkraft.js · Version 1.0.0 (23.12.2026)

   Liefert das Gerüst der Seite „Vorgaben“, das in allen Spielen gleich ist:
     ganze Klasse oder einzelnes Kind · „Vorgaben für die Klasse verwenden“ · Speichern und an die Kinder senden ·
     eigene Vorgabe entfernen · Tabelle der Kinder mit Spalte „Stand“ (Stufen, plattform/stufen-lehrkraft.js) · Meldungen.
   Die Felder in der Mitte liefert das Spiel (felderHTML, klick). Gespeichert wird wie bisher:
     Klassendaten plattform.vorgaben[<Spiel>] = {klasse, kinder: {<Code>: v}} und je Kind cmds/<Code>/vorgaben/<Spiel>.

   Einbau (lehrkraft.html, nach plattform/kern.js und stufen-lehrkraft.js):
     const VG = ZVorgabenLK.einrichten({
       C, spiel: SPIEL, kinder, shell, panel, tag, ic, esc, zeichne,
       ausVorgabe: v => werte,                  // Entwurf aus gespeicherter Vorgabe (v = null: Standard)
       zuVorgabe: werte => v,                   // Vorgabe zum Speichern (ohne t)
       text: v => 'kurze Zusammenfassung',      // für Tabelle und Kopfzeile (v = null: Standard)
       felderHTML: (werte, E) => '…',           // Felder des Spiels
       klick: (e, werte, E) => true|false,      // Klicks/Änderungen in den Feldern (true = neu zeichnen)
       standDef: DEF,                           // optional: Bereichsliste für die Spalte „Stand“ (ZStufenLK)
       untertitel, aktivAus, standardKurz,      // Texte
       oben: () => '…'                          // optional: zusätzliche Kästen über den Vorgaben (z. B. Schreibweise)
     });
     in zeichne():  teil === 'vorgaben' ? VG.seite(code) : …
     VG.fuer(code) → gültige Vorgabe des Kindes · VG.daten() → {klasse, kinder}
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZVorgabenLK) return;
  function einrichten(o) {
    const C = o.C, SPIEL = o.spiel;
    let ENTWURF = null, STAND = null, STAND_LAEDT = false;
    const daten = () => { const P = C.plat(C.K.T), V = P.vorgaben && typeof P.vorgaben === 'object' ? P.vorgaben : {}, r = V[SPIEL] || {}; return { klasse: r.klasse || null, kinder: r.kinder || {} }; };
    const fuer = code => { const d = daten(); return d.kinder[code] || d.klasse || null; };
    const text = v => o.text(v || null);
    function entwurf(ziel) {
      if (ENTWURF && ENTWURF.ziel === ziel) return ENTWURF;
      const d = daten(), v = ziel === 'klasse' ? d.klasse : d.kinder[ziel] || null;
      ENTWURF = { ziel, aktiv: ziel === 'klasse' ? !!v : true, werte: o.ausVorgabe(ziel === 'klasse' ? v : (v || d.klasse)), msg: '' };
      return ENTWURF;
    }
    function formHTML(E) {
      const ic = o.ic, esc = o.esc;
      return (E.ziel === 'klasse' ? '<label class="uz-check"><input type="checkbox" data-vgr="aktiv"' + (E.aktiv ? ' checked' : '') + '><div><b>Vorgaben für die Klasse verwenden</b><span>' + esc(o.aktivAus || 'Aus: Es gilt der Standard.') + '</span></div></label>' : '')
        + '<div class="' + (E.aktiv ? '' : 'uz-aus') + '">' + o.felderHTML(E.werte, E) + '</div>'
        + '<div class="tbtnrow"><button class="tbtn primary" data-vgr="speichern">' + ic('megaphone') + '<span>Speichern und senden</span></button>'
        + (E.ziel !== 'klasse' && daten().kinder[E.ziel] ? '<button class="tbtn ghost" data-vgr="weg">' + ic('undo') + '<span>Eigene Vorgabe entfernen</span></button>' : '')
        + (E.ziel !== 'klasse' ? '<button class="tbtn ghost" data-go="#/vorgaben">Abbrechen</button>' : '') + '</div>'
        + (E.msg ? '<p class="uz-msg ' + (E.ok ? 'ok' : 'bad') + '">' + esc(E.msg) + '</p>' : '');
    }
    function standHolen() {
      if (!o.standDef || !window.ZStufenLK || STAND || STAND_LAEDT) return; STAND_LAEDT = true;
      ZStufenLK.standLaden(C, o.kinder().map(k => k.code), SPIEL).then(d => { STAND = d; STAND_LAEDT = false; if (/^#\/vorgaben/.test(location.hash)) o.zeichne(); }).catch(() => { STAND_LAEDT = false; });
    }
    function seite(code) {
      if (ENTWURF && ENTWURF.ziel !== (code || 'klasse')) ENTWURF = null;
      const { shell, panel, tag, ic, esc } = o, ks = o.kinder(), d = daten();
      if (code) {
        const k = ks.find(x => x.code === code); if (!k) { location.hash = '#/vorgaben'; return ''; }
        const body = '<div class="dash"><div class="dbhead"><div><h2>Vorgabe für ' + esc(k.name) + '</h2><p class="dbsub">Gilt nur für ' + esc(k.name) + ' und ersetzt die Vorgabe der Klasse.</p></div></div>'
          + panel(ic('person') + ' ' + esc(k.name), d.kinder[code] ? 'Eigene Vorgabe' : d.klasse ? 'Bisher: Vorgabe der Klasse' : 'Bisher: Standard', formHTML(entwurf(code))) + '</div>';
        return shell({ active: 'vorgaben', title: 'Vorgaben', body });
      }
      standHolen();
      const mitStand = !!(o.standDef && window.ZStufenLK);
      const zeilen = ks.map(k => { const eig = d.kinder[k.code], v = eig || d.klasse;
        return '<tr><td><b>' + esc(k.name) + '</b></td><td>' + (eig ? tag('warn', 'eigene Vorgabe') : d.klasse ? tag('ok', 'Klasse') : tag('off', 'Standard')) + '</td><td>' + esc(text(v)) + '</td>'
          + (mitStand ? '<td>' + (STAND ? ZStufenLK.standHTML(typeof o.standDef === 'function' ? o.standDef() : o.standDef, STAND[k.code]) : '<span class="dbmuted">wird geladen …</span>') + '</td>' : '')
          + '<td style="text-align:right"><button class="tbtn" data-go="#/vorgaben/' + esc(k.code) + '">' + ic('pencil') + '<span>' + (eig ? 'Ändern' : 'Festlegen') + '</span></button></td></tr>'; }).join('');
      const body = '<div class="dash"><div class="dbhead"><div><h2>Vorgaben</h2><p class="dbsub">' + esc(o.untertitel || 'Lege fest, was die Kinder üben.') + ' Die Kinder sehen die Vorgabe beim nächsten Öffnen des Spiels.</p></div></div>'
        + (o.oben ? o.oben() : '')
        + '<div class="dbgrid">'
        + panel(ic('people') + ' Ganze Klasse', d.klasse ? 'Aktuell: ' + esc(text(d.klasse)) : 'Aktuell: Standard (' + esc(o.standardKurz || text(null)) + ')', formHTML(entwurf('klasse')))
        + panel(ic('person') + ' Einzelne Kinder', 'Eine eigene Vorgabe ersetzt die der Klasse, z. B. zum Fördern oder Fordern.' + (mitStand ? ' „Stand“ zeigt die Stufen je Kind.' : ''),
          ks.length ? '<div class="tablewrap"><table class="ttable"><thead><tr><th>Kind</th><th>Gilt</th><th>Einstellungen</th>' + (mitStand ? '<th>Stand</th>' : '') + '<th></th></tr></thead><tbody>' + zeilen + '</tbody></table></div>' + (mitStand ? ZStufenLK.legendeHTML() : '') : '<p class="dbmuted">Noch keine Kinder in der Klasse.</p>')
        + '</div><p class="dbmuted small">' + ic('info') + ' Kinder, die du später neu anlegst, erhalten die Vorgabe, sobald du hier noch einmal auf „Speichern und senden“ tippst.</p></div>';
      return shell({ active: 'vorgaben', title: 'Vorgaben', body });
    }
    async function speichern(entfernen) {
      const E = ENTWURF; if (!E) return;
      const btn = document.querySelector('[data-vgr="speichern"]'); if (btn) { btn.disabled = true; btn.innerHTML = o.ic('hourglass') + '<span>Bitte warten …</span>'; }
      let v = entfernen || !E.aktiv ? null : Object.assign({}, o.zuVorgabe(E.werte, E), { t: Date.now() });
      if (v) Object.keys(v).forEach(k => { if (v[k] === undefined) delete v[k]; });
      try {
        await C.updateClass(T => {
          const P = C.plat(T); P.vorgaben = P.vorgaben && typeof P.vorgaben === 'object' ? P.vorgaben : {};
          const r = P.vorgaben[SPIEL] = P.vorgaben[SPIEL] || {}; r.kinder = r.kinder || {};
          if (E.ziel === 'klasse') r.klasse = v; else if (v) r.kinder[E.ziel] = v; else delete r.kinder[E.ziel];
        });
      } catch (e) {
        E.ok = false; E.msg = e.denied ? 'Speichern nicht erlaubt: Dir fehlt das Recht, diese Klasse zu ändern.' : (window.ZFehler ? ZFehler.text(e) : 'Speichern hat nicht geklappt. Bitte Internet prüfen.');
        return o.zeichne();
      }
      const ziele = E.ziel === 'klasse' ? o.kinder().map(k => k.code) : [E.ziel]; let fehler = 0;
      for (const c of ziele) { try { await C.sendVorgabe(c, SPIEL, fuer(c)); } catch (e) { fehler++; } }
      const name = E.ziel === 'klasse' ? '' : (o.kinder().find(k => k.code === E.ziel) || {}).name;
      ENTWURF = null;
      if (E.ziel !== 'klasse') history.replaceState(null, '', '#/vorgaben');
      const N = entwurf('klasse');
      N.ok = !fehler; N.msg = fehler ? 'Gespeichert, aber ' + fehler + ' Kinder wurden nicht erreicht. Bitte später noch einmal senden.'
        : E.ziel === 'klasse' ? (v ? '✔ Gespeichert und an ' + ziele.length + ' Kinder gesendet.' : '✔ Vorgabe aufgehoben. Es gilt wieder der Standard.')
        : '✔ ' + (v ? 'Vorgabe für ' : 'Eigene Vorgabe entfernt für ') + name + (v ? ' gespeichert und gesendet.' : '.');
      if (o.nachSpeichern) try { o.nachSpeichern(v, E); } catch (e) { /* */ }
      o.zeichne();
    }
    ['click', 'change'].forEach(art => document.addEventListener(art, e => {
      if (!ENTWURF || !/^#\/vorgaben/.test(location.hash)) return;
      const r = e.target.closest && e.target.closest('[data-vgr]');
      if (r) {
        if (art === 'change' && r.dataset.vgr === 'aktiv') { ENTWURF.aktiv = r.checked; ENTWURF.msg = ''; o.zeichne(); return; }
        if (art === 'click' && r.dataset.vgr === 'speichern') { e.preventDefault(); speichern(false); return; }
        if (art === 'click' && r.dataset.vgr === 'weg') { e.preventDefault(); if (window.confirm('Eigene Vorgabe wirklich entfernen? Dann gilt wieder die Vorgabe der Klasse.')) speichern(true); return; }
        return;
      }
      if (o.klick && o.klick(e, ENTWURF.werte, ENTWURF)) { ENTWURF.msg = ''; o.zeichne(); }
    }));
    return { seite, fuer, daten, text, entwurf: () => ENTWURF, standNeu: () => { STAND = null; } };
  }
  window.ZVorgabenLK = { einrichten, version: '1.0.0' };
})();
