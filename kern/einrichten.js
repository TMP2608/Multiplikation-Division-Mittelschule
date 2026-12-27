// Zahlorama – Einrichten: gemeinsamer Baustein für eigene Räume in Spielen (Prozent-Laden, später Bruch-Pizzeria).
// Ein Raum ist ein Bild in Schrägansicht (isometrisch, Boden etwa 23°) mit einem Raster aus gleich großen Bodenfliesen.
// Das Raster ergibt sich aus drei Ecken des Bodens im Bild: B (hinten), L (links vorn), R (rechts vorn).
//   u zählt von B nach L (linke Wand entlang), v von B nach R (rechte Wand entlang). 1 Fliese = 80 cm.
// Gegenstände belegen w × d Fliesen (w entlang v, d entlang u). Drehen tauscht w und d (Bilder werden dafür gespiegelt).
// Benutzung:
//   const raum = ZEinrichten.neu(element, {bild, bw, bh, B, L, R, nu, nv, hoehe, gesperrt, katalog, stand, beiAenderung, beiAuswahl})
//   hinten: (P, C) => Markup hinter dem Raumbild (Umgebung), unten/oben: (P) => Markup über dem Bild
//   katalog[id] = {n: Name, fp: [w, d], boden: true (liegt auf dem Boden, z. B. Teppich), fest: true (fest eingebaut, nicht antippbar), svg: z => Markup  |  bild: {src, x0, x1, yb, breite}}
//   aus = [[u, v], …]: Felder, die es im Raum (noch) nicht gibt (werden nicht gezeichnet, nichts kann dort stehen)
//   stand = [{k: eindeutige Kennung, id, u, v, r}]
//   raum.bearbeiten(true|false), raum.neu(id), raum.drehen(), raum.weg(), raum.abstellen(), raum.abbrechen(), raum.stand(), raum.setze(stand)
// Der Baustein zeichnet und prüft nur. Kaufen, Speichern und die Knöpfe macht das Spiel.
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  const r1 = x => Math.round(x * 10) / 10;
  const pts = l => l.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ');

  function stil() {
    if (document.getElementById('ze-css')) return;
    const st = document.createElement('style'); st.id = 'ze-css';
    st.textContent = '.ze-raum{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}'
      + '.ze-zelle{fill:rgba(255,255,255,.10);stroke:rgba(30,42,120,.28);stroke-width:1.6}.ze-zelle.zu{fill:rgba(148,163,184,.30);stroke:rgba(100,116,139,.35)}'
      + '.ze-ziel.ok{fill:rgba(34,197,94,.42);stroke:#15803d;stroke-width:2.5}.ze-ziel.nein{fill:rgba(239,68,68,.40);stroke:#b91c1c;stroke-width:2.5}'
      + '.ze-raum.bearbeiten .ze-it{cursor:pointer}.ze-it.geist{opacity:.88}.ze-it.geist.nein{opacity:.55}'
      + '.ze-it.gewaehlt{filter:drop-shadow(0 0 5px #3D5AFE) drop-shadow(0 0 2px #3D5AFE)}';
    (document.head || document.documentElement).appendChild(st);
  }
  function neu(el, cfg) {
    stil();
    const C = Object.assign({ nu: 8, nv: 8, hoehe: 108, gesperrt: [], katalog: {}, stand: [] }, cfg);
    const B = C.B, a = [(C.L[0] - B[0]) / C.nu, (C.L[1] - B[1]) / C.nu], b = [(C.R[0] - B[0]) / C.nv, (C.R[1] - B[1]) / C.nv];
    const det = a[0] * b[1] - a[1] * b[0];
    const P = (u, v, z) => [B[0] + u * a[0] + v * b[0], B[1] + u * a[1] + v * b[1] - (z || 0) * C.hoehe];
    const zelle = (x, y) => { const dx = x - B[0], dy = y - B[1]; return [(dx * b[1] - dy * b[0]) / det, (a[0] * dy - a[1] * dx) / det]; };
    const id = 'ze' + (++uid);
    let stand = (C.stand || []).map(x => Object.assign({}, x)), edit = false, wahl = null, geist = null, druck = false;
    const gesperrt = new Set((C.gesperrt || []).map(c => c[0] + ':' + c[1])), aus = new Set((C.aus || []).map(c => c[0] + ':' + c[1]));
    const groesse = (it) => { const k = C.katalog[it.id] || { fp: [1, 1] }, w = k.fp[0], d = k.fp[1]; return it.r ? { du: w, dv: d } : { du: d, dv: w }; };
    const zellenVon = it => { const g = groesse(it), l = []; for (let i = 0; i < g.du; i++) for (let j = 0; j < g.dv; j++) l.push([it.u + i, it.v + j]); return l; };
    function passt(it, ohne) {
      const k = C.katalog[it.id]; if (!k) return false;
      const boden = !!k.boden, belegt = new Set();
      stand.forEach(x => { if (x.k === ohne || !C.katalog[x.id] || !!C.katalog[x.id].boden !== boden) return; zellenVon(x).forEach(c => belegt.add(c[0] + ':' + c[1])); });
      return zellenVon(it).every(c => c[0] >= 0 && c[1] >= 0 && c[0] < C.nu && c[1] < C.nv && !aus.has(c[0] + ':' + c[1]) && (boden || !gesperrt.has(c[0] + ':' + c[1])) && !belegt.has(c[0] + ':' + c[1]));
    }
    function freierPlatz(it, mitte) {
      const l = []; for (let s = 0; s < C.nu + C.nv; s++) for (let u = 0; u < C.nu; u++) { const v = s - u; if (v >= 0 && v < C.nv) l.push([u, v]); }
      if (mitte) { const mu = C.nu / 2 - 1, mv = Math.min(C.nv, 8) / 2 - 1; l.sort((p, q) => Math.hypot(p[0] - mu, p[1] - mv) - Math.hypot(q[0] - mu, q[1] - mv)); }
      for (const r of [it.r || 0, it.r ? 0 : 1]) for (const c of l) { const t = Object.assign({}, it, { u: c[0], v: c[1], r }); if (passt(t, it.k)) return t; }
      return null;
    }
    /* Zeichnen eines Gegenstands. z = Werkzeug für die Zeichnung (Ecken im Bild, Quader, Fläche). */
    function zeichner(it) {
      const g = groesse(it), u0 = it.u, v0 = it.v, u1 = u0 + g.du, v1 = v0 + g.dv;
      const z = {
        it, r: it.r || 0, du: g.du, dv: g.dv, u0, v0, u1, v1, P, id: id + 'i' + it.k,
        /* Quader von (ua..ub) × (va..vb) × (za..zb) in Fliesen; f = {o: oben, l: linke Seite, r: rechte Seite, s: Strich} */
        quader(ua, ub, va, vb, za, zb, f) {
          const s = f.s || 'rgba(20,30,45,.55)', sw = f.sw == null ? 1.6 : f.sw;
          const o = [P(ua, va, zb), P(ua, vb, zb), P(ub, vb, zb), P(ub, va, zb)];
          const li = [P(ub, va, za), P(ub, vb, za), P(ub, vb, zb), P(ub, va, zb)];
          const re = [P(ua, vb, za), P(ub, vb, za), P(ub, vb, zb), P(ua, vb, zb)];
          return '<polygon points="' + pts(li) + '" fill="' + f.l + '" stroke="' + s + '" stroke-width="' + sw + '" stroke-linejoin="round"/>'
            + '<polygon points="' + pts(re) + '" fill="' + f.r + '" stroke="' + s + '" stroke-width="' + sw + '" stroke-linejoin="round"/>'
            + '<polygon points="' + pts(o) + '" fill="' + f.o + '" stroke="' + s + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        },
        /* Waagerechte Fläche in Höhe zz */
        flaeche(ua, ub, va, vb, zz, fill, extra) { return '<polygon points="' + pts([P(ua, va, zz), P(ua, vb, zz), P(ub, vb, zz), P(ub, va, zz)]) + '" fill="' + fill + '" ' + (extra || '') + '/>'; },
        /* Senkrechte Fläche an der Seite u = uu (zeigt nach links vorn) oder v = vv (zeigt nach rechts vorn) */
        seiteU(uu, va, vb, za, zb, fill, extra) { return '<polygon points="' + pts([P(uu, va, za), P(uu, vb, za), P(uu, vb, zb), P(uu, va, zb)]) + '" fill="' + fill + '" ' + (extra || '') + '/>'; },
        seiteV(vv, ua, ub, za, zb, fill, extra) { return '<polygon points="' + pts([P(ua, vv, za), P(ub, vv, za), P(ub, vv, zb), P(ua, vv, zb)]) + '" fill="' + fill + '" ' + (extra || '') + '/>'; },
        linie(p, q, farbe, breite) { return '<line x1="' + r1(p[0]) + '" y1="' + r1(p[1]) + '" x2="' + r1(q[0]) + '" y2="' + r1(q[1]) + '" stroke="' + farbe + '" stroke-width="' + (breite || 3) + '" stroke-linecap="round"/>'; },
        pts
      };
      return z;
    }
    function itemSVG(it, kl) {
      const k = C.katalog[it.id]; if (!k) return '';
      const z = zeichner(it);
      let inner = '';
      if (k.svg) inner = k.svg(z);
      else if (k.bild) {
        const bi = k.bild, L = P(z.u1, z.v0), R = P(z.u0, z.v1), F = P(z.u1, z.v1);
        const breite = (R[0] - L[0]) * (bi.breite || 0.96), s = breite / (bi.x1 - bi.x0), gw = (bi.w || 1024) * s, mitte = (L[0] + R[0]) / 2;
        const gx = mitte - ((bi.x0 + bi.x1) / 2) * s, gy = F[1] - bi.yb * s + (bi.dy || 0) * C.hoehe;
        const spiegeln = (it.r || 0) !== (bi.r0 || 0);
        inner = '<image href="' + bi.src + '" x="' + r1(gx) + '" y="' + r1(gy) + '" width="' + r1(gw) + '" height="' + r1(gw) + '"'
          + (spiegeln ? ' transform="translate(' + r1(2 * mitte) + ' 0) scale(-1 1)"' : '') + ' preserveAspectRatio="none"/>';
      }
      return '<g class="ze-it' + (k.fest ? ' fest' : '') + (kl || '') + '" data-k="' + it.k + '">' + inner + '</g>';
    }
    /* Figuren (z. B. Monster hinter der Kasse, Kunden): {u, v, svg, h} – Füße auf dem Bodenpunkt (u, v), Höhe h in Bildpunkten.
       Sie werden wie Möbel nach der Tiefe u + v einsortiert und nur außerhalb des Einrichtens gezeigt. */
    function figurSVG(f) {
      const p = P(f.u, f.v), m = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(f.svg) || [0, 0, 0, 100, 100];
      const h = f.h, w = h * (+m[3]) / (+m[4]), x = p[0] - w / 2, y = p[1] - h;
      return '<g class="ze-fig' + (f.kl ? ' ' + f.kl : '') + '">' + f.svg.replace(/^<svg /, '<svg x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" ') + '</g>';
    }
    const tiefe = it => { const g = groesse(it); return (it.u + g.du) + (it.v + g.dv) + (C.katalog[it.id] && C.katalog[it.id].boden ? -100 : 0); };
    function rasterSVG() {
      let s = '';
      for (let u = 0; u < C.nu; u++) for (let v = 0; v < C.nv; v++) {
        if (aus.has(u + ':' + v)) continue;
        const zu = gesperrt.has(u + ':' + v);
        s += '<polygon points="' + pts([P(u, v), P(u, v + 1), P(u + 1, v + 1), P(u + 1, v)]) + '" class="ze-zelle' + (zu ? ' zu' : '') + '"/>';
      }
      return s;
    }
    function geistSVG() {
      if (!geist) return '';
      const ok = passt(geist, geist.k), mark = zellenVon(geist).map(c => '<polygon points="' + pts([P(c[0], c[1]), P(c[0], c[1] + 1), P(c[0] + 1, c[1] + 1), P(c[0] + 1, c[1])]) + '" class="ze-ziel ' + (ok ? 'ok' : 'nein') + '"/>').join('');
      return mark;
    }
    /* Zeichnen in Ebenen (27.12.2026): Raumbild und Wände bleiben stehen, beim Schieben ändern sich nur Raster, Markierung und Gegenstände.
       Vorher wurde bei jeder Fingerbewegung alles neu gebaut: Das Bild flackerte und die Wände verschwanden kurz. */
    let ebenen = null, unterAlt = null, obenAlt = null, rasterAn = null;
    function render() {
      const liste = stand.filter(x => !(geist && x.k === geist.k)).concat(geist ? [geist] : []).sort((x, y) => tiefe(x) - tiefe(y));
      const figs = !edit && C.figuren ? (C.figuren(api.stand()) || []).map(f => ({ fig: f, t: f.u + f.v })) : [];
      const alles = liste.map(it => ({ it, t: tiefe(it) })).concat(figs).sort((x, y) => x.t - y.t);
      const items = alles.map(o => o.fig ? figurSVG(o.fig) : itemSVG(o.it, (geist && o.it.k === geist.k ? ' geist' + (passt(geist, geist.k) ? '' : ' nein') : '') + (wahl === o.it.k && !geist ? ' gewaehlt' : ''))).join('');
      if (!ebenen || !el.contains(ebenen.svg)) {
        el.innerHTML = '<svg class="ze-raum" viewBox="0 0 ' + C.bw + ' ' + C.bh + '" xmlns="' + NS + '" role="img" aria-label="' + (C.titel || 'Raum') + '">'
          + (C.hinten ? C.hinten(P, C) : '')   // Umgebung hinter dem Raumbild (z. B. Straße, Himmel)
          + (C.bild ? '<image href="' + C.bild + '" x="0" y="0" width="' + C.bw + '" height="' + C.bh + '"/>' : '')
          + '<g class="ze-unten"></g><g class="ze-raster"></g><g class="ze-marke"></g><g class="ze-items"></g><g class="ze-oben"></g></svg>';
        const svg = el.querySelector('svg');
        ebenen = { svg, unten: svg.querySelector('.ze-unten'), raster: svg.querySelector('.ze-raster'), marke: svg.querySelector('.ze-marke'), items: svg.querySelector('.ze-items'), oben: svg.querySelector('.ze-oben') };
        unterAlt = obenAlt = rasterAn = null;
      }
      ebenen.svg.classList.toggle('bearbeiten', edit);
      const u = C.unten ? C.unten(P) : '', o = C.oben ? C.oben(P) : '';
      if (u !== unterAlt) { ebenen.unten.innerHTML = u; unterAlt = u; }
      if (o !== obenAlt) { ebenen.oben.innerHTML = o; obenAlt = o; }
      if (rasterAn !== edit) { ebenen.raster.innerHTML = edit ? rasterSVG() : ''; rasterAn = edit; }
      ebenen.marke.innerHTML = edit ? geistSVG() : '';
      ebenen.items.innerHTML = items;
    }
    let gemeldet = '';
    function melden(immer) { if (!C.beiAuswahl) return; const i = info(), s = JSON.stringify(i); if (!immer && s === gemeldet) return; gemeldet = s; C.beiAuswahl(i); }
    function info() {
      if (geist) return { modus: geist.neu ? 'neu' : 'verschieben', id: geist.id, k: geist.k, passt: passt(geist, geist.k) };
      if (wahl) { const it = stand.find(x => x.k === wahl); return it ? { modus: 'gewaehlt', id: it.id, k: it.k } : { modus: 'nichts' }; }
      return { modus: 'nichts' };
    }
    function punkt(e) {
      const svg = el.querySelector('svg'); if (!svg) return null;
      const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * C.bw, (e.clientY - r.top) / r.height * C.bh];
    }
    function treffer(e) {   // Gegenstand unter dem Finger (der vorderste zuerst)
      const t = e.target && e.target.closest && e.target.closest('.ze-it:not(.fest)');
      return t ? t.getAttribute('data-k') : null;
    }
    function geistNach(e) {
      const p = punkt(e); if (!p || !geist) return;
      const c = zelle(p[0], p[1]), g = groesse(geist);
      const u = Math.max(0, Math.min(C.nu - g.du, Math.floor(c[0] - g.du / 2 + 0.5))), v = Math.max(0, Math.min(C.nv - g.dv, Math.floor(c[1] - g.dv / 2 + 0.5)));
      if (u !== geist.u || v !== geist.v) { geist.u = u; geist.v = v; render(); melden(); }   // melden() ruft das Spiel nur, wenn sich „passt“ ändert
    }
    el.addEventListener('pointerdown', e => {
      if (!edit) return;
      if (geist) { druck = true; try { el.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } geistNach(e); e.preventDefault(); return; }
      const k = treffer(e);
      if (k) { wahl = k; render(); melden(); return; }
      if (wahl) { wahl = null; render(); melden(); }
    });
    el.addEventListener('pointermove', e => { if (edit && geist && druck) geistNach(e); });
    el.addEventListener('pointerup', () => { druck = false; });
    el.addEventListener('pointercancel', () => { druck = false; });
    el.style.touchAction = 'none';

    const api = {
      P, zelle, render, info,
      stand: () => stand.map(x => Object.assign({}, x)),
      setze(l) { stand = (l || []).map(x => Object.assign({}, x)); geist = null; wahl = null; render(); },
      bearbeiten(an) { edit = !!an; if (!edit) { geist = null; wahl = null; } render(); melden(true); },
      /* Neuen Gegenstand setzen: erscheint auf dem ersten freien Platz, das Kind schiebt ihn hin */
      neu(kid) {
        const t = { k: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), id: kid, u: 0, v: 0, r: 0, neu: true };
        geist = freierPlatz(t, true) || t; geist.neu = true; wahl = null; edit = true; render(); melden(); return passt(geist, geist.k);
      },
      verschieben() { const it = stand.find(x => x.k === wahl); if (!it) return; geist = Object.assign({}, it); render(); melden(); },
      drehen() {
        const ziel = geist || stand.find(x => x.k === wahl); if (!ziel) return false;
        const t = Object.assign({}, ziel, { r: ziel.r ? 0 : 1 });
        if (geist) { geist = t; render(); melden(); return true; }
        if (!passt(t, t.k)) { const f = freierPlatz(t); if (!f) return false; geist = f; render(); melden(); return true; }
        stand = stand.map(x => x.k === t.k ? t : x); render(); if (C.beiAenderung) C.beiAenderung(api.stand()); melden(); return true;
      },
      abstellen() {
        if (!geist || !passt(geist, geist.k)) return false;
        const t = { k: geist.k, id: geist.id, u: geist.u, v: geist.v, r: geist.r || 0 }, war = geist.neu;
        stand = stand.filter(x => x.k !== t.k).concat([t]); geist = null; wahl = null; render();
        if (C.beiAenderung) C.beiAenderung(api.stand(), war ? { neu: t.id } : null); melden(); return true;
      },
      abbrechen() { geist = null; render(); melden(); },
      weg() {
        const k = geist ? geist.k : wahl; if (!k) return null; const it = stand.find(x => x.k === k);
        stand = stand.filter(x => x.k !== k); geist = null; wahl = null; render();
        if (it && C.beiAenderung) C.beiAenderung(api.stand(), { weg: it.id }); melden(); return it ? it.id : null;
      },
      passt, groesse
    };
    render();
    return api;
  }
  window.ZEinrichten = { neu };
})();
