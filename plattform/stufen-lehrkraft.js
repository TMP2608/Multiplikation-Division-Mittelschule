/* =========================================================================
   Zahlorama – Stufen in den Lehrkraft-Seiten der Spiele (gemeinsamer Baustein)
   Datei: plattform/stufen-lehrkraft.js · Version 1.0.0 (23.12.2026)
   Gehört zu plattform/stufen.js (Kinderseite). Liefert:
     ZStufenLK.formHTML(def, w, wer)   – Einstellungen: Bereiche öffnen, freie Wahl, Stufen freigeben
     ZStufenLK.klick(e, w, def)       – Klicks/Änderungen im Formular übernehmen (true = erledigt)
     ZStufenLK.text(def, w)           – kurze Zusammenfassung für Tabellen
     ZStufenLK.standHTML(def, daten)  – Stand eines Kindes: farbige Kästchen je Bereich und Stufe
     ZStufenLK.standLaden(C, codes, spiel) → Promise<{<Code>: daten}> (liest sync/<Code>/stufen/<Spiel>)
     ZStufenLK.legendeHTML()
   def = { bereiche: [{ id, name, stufen: [Namen] }], spalten } – dieselbe Liste wie im Spiel; spalten = Raster der Bereiche (optional).
   w   = Teil der Vorgabe: { bereiche: [IDs] | null, freieWahl: bool, freiBis: { <Bereich>: <Stufe> } }
   ========================================================================= */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function stil() {
    if (document.getElementById('zslk-css')) return;
    const st = document.createElement('style'); st.id = 'zslk-css';
    st.textContent = ''
      + '.zslk-b{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:0 0 14px}'
      + '.zslk-b.sp{grid-template-columns:repeat(var(--zslk-sp),minmax(0,1fr))}@media (max-width:640px){.zslk-b.sp{grid-template-columns:1fr 1fr}}'
      + '.zslk-b label{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid var(--db-line,#d6dbe3);border-radius:10px;background:var(--surface,#fff);cursor:pointer;font-weight:600;font-size:14px}'
      + '.zslk-tab{width:100%;border-collapse:collapse;margin:0 0 14px;font-size:14px}'
      + '.zslk-tab td{padding:6px 4px;border-top:1px solid var(--db-line,#e3e7ee);vertical-align:middle}.zslk-tab td:first-child{font-weight:650;white-space:nowrap;padding-right:12px}'
      + '.zslk-tab .dbrange{display:inline-flex;flex-wrap:wrap}'
      + '.zslk-hinweis{font-size:13px;color:var(--db-ink2,#5b6473);margin:-6px 0 12px}'
      + '.zslk-stand{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}'
      + '.zslk-bs{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;white-space:nowrap}'
      + '.zslk-bs>span{color:var(--db-ink2,#5b6473);margin-right:2px}'
      + '.zslk-k{display:inline-grid;place-items:center;min-width:24px;height:22px;padding:0 4px;border-radius:6px;border:2px solid #cfd5de;background:#fff;color:#334;font-weight:800;font-size:12px;box-sizing:border-box}'
      + '.zslk-k.g{background:#fff1df;border-color:#f2b46b;color:#7a3f00}.zslk-k.s{background:#e3f5e8;border-color:#79c48f;color:#14532d}'
      + '.zslk-k.z{background:#eef0f3;border-color:#eef0f3;color:#9aa3b2}'
      + '[data-theme="dark"] .zslk-k{background:#1f2633;color:#dfe6f0;border-color:#3b4556}[data-theme="dark"] .zslk-k.g{background:#3a2a14;border-color:#b7792e;color:#ffd29a}'
      + '[data-theme="dark"] .zslk-k.s{background:#173322;border-color:#3f9a5d;color:#a8e6bb}[data-theme="dark"] .zslk-k.z{background:#242b36;border-color:#242b36;color:#6b7686}'
      + '.zslk-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--db-ink2,#5b6473);margin:8px 0 0}.zslk-leg span{display:inline-flex;align-items:center;gap:6px}';
    (document.head || document.documentElement).appendChild(st);
  }
  const mehrere = def => def.bereiche.length > 1;
  function normal(w) { w = w || {}; return { bereiche: Array.isArray(w.bereiche) && w.bereiche.length ? w.bereiche.slice() : null, freieWahl: !!w.freieWahl, freiBis: Object.assign({}, w.freiBis || {}) }; }

  function formHTML(def, w0, wer) {
    stil(); const w = normal(w0), kind = wer === 'kind';
    let h = '';
    if (mehrere(def)) {
      h += '<label class="uz-check"><input type="checkbox" data-zslk="eigen"' + (w.bereiche ? ' checked' : '') + '><div><b>Bereiche selbst festlegen</b><span>Aus: '
        + (kind ? 'Das Kind arbeitet' : 'Die Kinder arbeiten') + ' die Bereiche der Reihe nach durch. Der nächste öffnet sich, wenn der vorige sicher ist.</span></div></label>';
      if (w.bereiche) h += '<div class="zslk-b' + (def.spalten ? ' sp' : '') + '" role="group" aria-label="Offene Bereiche"' + (def.spalten ? ' style="--zslk-sp:' + def.spalten + '"' : '') + '>' + def.bereiche.map(b => '<label><input type="checkbox" data-zslkb="' + esc(b.id) + '"' + (w.bereiche.includes(b.id) ? ' checked' : '') + '>' + esc(b.name) + '</label>').join('') + '</div>'
        + '<p class="zslk-hinweis">In jedem offenen Bereich ist zuerst nur Stufe 1 spielbar.</p>';
    }
    h += '<label class="uz-check"><input type="checkbox" data-zslk="frei"' + (w.freieWahl ? ' checked' : '') + '><div><b>' + (kind ? 'Das Kind darf' : 'Die Kinder dürfen') + ' frei wählen</b><span>An: alle Stufen' + (mehrere(def) ? ' und Bereiche' : '') + ' sind offen. Aus: Die nächste Stufe öffnet sich erst, wenn die vorige sicher ist.</span></div></label>';
    if (!w.freieWahl) {
      const liste = def.bereiche.filter(b => b.stufen.length > 1 && (!w.bereiche || w.bereiche.includes(b.id)));
      if (liste.length) h += '<div class="uz-feld"><span>Stufen freigeben (z. B. für ein starkes Kind) – was einmal offen ist, bleibt offen</span><table class="zslk-tab"><tbody>'
        + liste.map(b => { const bis = Math.max(1, Math.min(b.stufen.length, +w.freiBis[b.id] || 1));
          return '<tr>' + (mehrere(def) ? '<td>' + esc(b.name) + '</td>' : '') + '<td><div class="dbrange" role="group" aria-label="Freigeben bis">'
            + b.stufen.map((n, i) => '<button type="button" class="dbchip' + (bis === i + 1 ? ' on' : '') + '" data-zslkbis="' + esc(b.id) + ':' + (i + 1) + '" aria-pressed="' + (bis === i + 1) + '">' + (i === 0 ? 'nur Stufe 1' : 'bis ' + esc(n)) + '</button>').join('')
            + '</div></td></tr>'; }).join('') + '</tbody></table></div>';
    }
    return h;
  }
  function klick(e, w, def) {   // w wird verändert
    const t = e.target; if (!t || !t.closest) return false;
    const c = t.closest('[data-zslk]');
    if (c && e.type === 'change') { if (c.dataset.zslk === 'eigen') w.bereiche = c.checked ? [def.bereiche[0].id] : null; else w.freieWahl = c.checked; return true; }
    const b = t.closest('[data-zslkb]');
    if (b && e.type === 'change') { const l = Array.isArray(w.bereiche) ? w.bereiche.slice() : []; const i = l.indexOf(b.dataset.zslkb);
      if (b.checked && i < 0) l.push(b.dataset.zslkb); if (!b.checked && i >= 0 && l.length > 1) l.splice(i, 1); w.bereiche = l; return true; }
    const s = t.closest('[data-zslkbis]');
    if (s && e.type === 'click') { const [id, n] = s.dataset.zslkbis.split(':'); w.freiBis = Object.assign({}, w.freiBis || {}); if (+n > 1) w.freiBis[id] = +n; else delete w.freiBis[id]; return true; }
    return false;
  }
  function text(def, w0) {
    const w = normal(w0), t = [];
    if (w.freieWahl) t.push('freie Wahl');
    else t.push('Stufen nacheinander');
    if (mehrere(def)) t.push(w.bereiche ? w.bereiche.map(id => (def.bereiche.find(b => b.id === id) || { name: id }).name).join(', ') : 'Bereiche der Reihe nach');
    const fb = Object.keys(w.freiBis).filter(id => +w.freiBis[id] > 1 && def.bereiche.some(b => b.id === id));
    if (fb.length && !w.freieWahl) t.push('freigegeben: ' + fb.map(id => { const b = def.bereiche.find(x => x.id === id); return (mehrere(def) ? b.name + ' ' : '') + 'bis Stufe ' + w.freiBis[id]; }).join(', '));
    return t.join(' · ');
  }
  function standHTML(def, d) {
    stil(); d = d && typeof d === 'object' ? d : {};
    const teile = def.bereiche.map(b => {
      const r = d[b.id] || {}, hat = Object.keys(r).some(k => /^s\d+$/.test(k) && (+r[k].z || 0) > 0);
      if (mehrere(def) && !hat && !(+r.o > 0)) return '';
      const k = b.stufen.map((n, i) => { const x = r['s' + (i + 1)], st = x ? +x.st || 0 : 0, offen = i === 0 || (+r.o || 0) >= i + 1 || (r['s' + i] && +r['s' + i].st === 2);
        const cls = st === 2 ? 's' : st === 1 ? 'g' : offen ? '' : 'z', wort = st === 2 ? 'sicher' : st === 1 ? 'geschafft' : offen ? (x && x.z ? 'geübt, noch nicht geschafft' : 'offen') : 'gesperrt';
        return '<span class="zslk-k ' + cls + '" title="Stufe ' + (i + 1) + ' (' + esc(n) + '): ' + wort + (x && x.z ? ', ' + x.z + (x.z === 1 ? ' Runde' : ' Runden') : '') + '">' + (i + 1) + '</span>'; }).join('');
      return '<span class="zslk-bs">' + (mehrere(def) ? '<span>' + esc(b.name) + '</span>' : '') + k + '</span>';
    }).filter(Boolean);
    return teile.length ? '<span class="zslk-stand">' + teile.join('') + '</span>' : '<span class="dbmuted">noch nicht gespielt</span>';
  }
  function legendeHTML() {
    stil();
    return '<p class="zslk-leg"><span><i class="zslk-k">1</i>offen</span><span><i class="zslk-k g">1</i>geschafft (1 gute Runde)</span><span><i class="zslk-k s">1</i>sicher (2 Runden fast ohne Fehler)</span><span><i class="zslk-k z">1</i>gesperrt</span></p>';
  }
  async function standLaden(C, codes, spiel) {
    const out = {}; let i = 0;
    const arbeiter = async () => { while (i < codes.length) { const c = codes[i++]; try { out[c] = await C.cTry('sync/' + c + '/stufen/' + spiel); } catch (e) { out[c] = null; } } };
    await Promise.all(Array.from({ length: Math.min(6, codes.length) }, arbeiter));
    return out;
  }
  window.ZStufenLK = { formHTML, klick, text, standHTML, standLaden, legendeHTML, normal };
})();
