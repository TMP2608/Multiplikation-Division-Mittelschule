// Zahlorama – Umkleidezimmer (Bauplan Monster-Profil, Schritt 2, 19.12.2026)
// Ein Raum für das gemeinsame Monster eines Kindes: Schublade (nur Besitz), Monster-Laden (Formen), Wechselstube und Sammelalbum.
// Aufruf: umkleide/index.html?zurueck=<Seite>  – „Zurück“ führt dorthin (z. B. ins Spiel), sonst zur Startseite der Plattform.
// Das Kind kommt aus der Plattform-Sitzung (sessionStorage „pf_kind“).
(function () {
  'use strict';
  const MP = window.MonsterProfil, ZM = window.ZMuenzen, MH = window.MonsterHerkunft;
  const $ = s => document.querySelector(s), app = $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const muenze = (k, g) => ZM.muenze(k, g, ZM.name(k));
  const fmt = ZM.fmt;

  /* ---------- Rückweg ---------- */
  const ZURUECK = (() => {
    const z = new URLSearchParams(location.search).get('zurueck') || '';
    return /^(\.\.\/)?[A-Za-z0-9_\-][A-Za-z0-9_\-\/.]*(\?[A-Za-z0-9_=&\-]*)?(#[A-Za-z0-9_\-\/]*)?$/.test(z) && z.indexOf('//') < 0 ? z : '';
  })();
  const zurueckZiel = ZURUECK || '../plattform.html#/kind';

  /* ---------- Kind und freigeschaltete Spiele ---------- */
  const kind = (() => { try { return JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); } catch (e) { return null; } })();
  const CFG = window.MUDI_CONFIG || {};
  const DB = (u => /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/.test(u) ? u : 'https://mudi-monster-default-rtdb.europe-west1.firebasedatabase.app')(String(CFG.databaseURL || '').trim().replace(/\/+$/, ''));
  const lies = p => fetch(DB + '/' + p + '.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
  const MUENZ_SPIELE = Object.keys(ZM.WAEHRUNG).filter(k => ZM.WAEHRUNG[k].spiel);   // mudi, plumi, pizza
  let SPIELE = [];   // freigeschaltete Spiel-Kennungen
  async function spieleLaden(code) {
    const key = 'zr_uk_spiele:' + code;
    const [pf, games] = await Promise.all([lies('cmds/' + code + '/pf'), lies('platform/games')]);
    let liste = pf && Array.isArray(pf.spiele) ? pf.spiele : null;
    if (!liste && (pf || games)) liste = MUENZ_SPIELE.map(k => ZM.WAEHRUNG[k].spiel).filter(id => !(games && games[id] && games[id].active === false));
    if (liste) { try { localStorage.setItem(key, JSON.stringify(liste)); } catch (e) { /* */ } return liste; }
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { return []; }   // offline: zuletzt bekannte Liste
  }
  const monsterSpiele = () => SPIELE.filter(s => MH.SPIELE[s]);
  const boersenFrei = () => MUENZ_SPIELE.filter(k => SPIELE.includes(ZM.WAEHRUNG[k].spiel));

  /* ---------- Zustand der Ansicht ---------- */
  const ui = { slot: 'head', fenster: '', ladenTab: 'laden', boerse: '', menge: 0, seite: 'start', aSlot: '', frage: null };
  let S = null;

  /* ---------- Raum (neutral) ---------- */
  /* Raum: neutral (helle Wand, Holzboden). Trägt das Monster eine der Szenen mit Tiefe (kern/monster-szenen.js),
     wird das ganze Zimmer zu dieser Szene; Spiegel, Kleiderschrank und Teppich stehen darin. */
  const MS = window.MonsterSzenen;
  function szeneVon() { const bg = S ? COS[S.look.bg] : null; return bg && bg.szene && MS && MS.hatBreit(bg.k) ? bg.k : ''; }
  function wandCSS() { return 'background:#ebe7e1'; }
  function raumSVG() {
    const sz = szeneVon(), K = 2400 / 1800, oy = 1000 - 760 * K;   // breite Szene auf die Raumbreite
    const dy = sz ? Math.round(MS.boden(sz) * K + oy - 612) : 0;   // Möbel stehen auf dem Boden der Szene
    let s = '<svg viewBox="-400 0 2400 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>'
      + '<pattern id="wand" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="64" height="64" fill="#ebe7e1"/><rect x="0" width="32" height="64" fill="#e6e1da"/></pattern>'
      + '<linearGradient id="boden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9bf9b"/><stop offset="1" stop-color="#c4a47c"/></linearGradient>'
      + '<linearGradient id="spiegel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f5f7"/><stop offset=".55" stop-color="#d7e1e6"/><stop offset="1" stop-color="#c3d0d7"/></linearGradient>'
      + '<radialGradient id="licht" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".7"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>'
      + '</defs>';
    if (sz) s += '<g transform="translate(-400 ' + oy.toFixed(1) + ') scale(' + K.toFixed(4) + ')">' + MS.breit(sz) + '</g>';
    else {
      s += '<rect x="-400" width="2400" height="1000" fill="url(#wand)"/><rect x="-400" y="0" width="2400" height="22" fill="#ddd7ce"/>'
        + '<rect x="-400" y="470" width="2400" height="150" fill="#dcd6cc"/><rect x="-400" y="462" width="2400" height="14" fill="#f8f6f2" stroke="#cfc8bd" stroke-width="2"/>'
        + '<rect x="-400" y="620" width="2400" height="380" fill="url(#boden)"/>';
      for (let x = -400; x <= 2000; x += 160) s += '<line x1="' + x + '" y1="620" x2="' + (x + (x - 800) * .3) + '" y2="1000" stroke="#a8875f" stroke-width="3" opacity=".45"/>';
      for (let y = 680; y < 1000; y += 70) s += '<line x1="-400" y1="' + y + '" x2="2000" y2="' + y + '" stroke="#a8875f" stroke-width="2" opacity=".3"/>';
      s += '<rect x="-400" y="606" width="2400" height="18" fill="#faf8f4" stroke="#cfc8bd" stroke-width="2"/>';
    }
    // Spiegel links (nur in der Grundkulisse, 01.01.2027)
    if (!sz) s += '<g transform="translate(110 ' + (190 + dy) + ') scale(.9)"><rect x="-18" y="-12" width="296" height="466" rx="140" fill="#f6f3ee" stroke="#bdb5a8" stroke-width="6"/><rect x="0" y="6" width="260" height="430" rx="125" fill="url(#spiegel)"/>'
      + '<path d="M60 70l50-30M60 120l90-55M190 330l40-25" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>'
      + '<rect x="50" y="452" width="160" height="16" rx="8" fill="#bdb5a8"/></g>';
    // Kleiderschrank rechts, offen und bunt (nur in der Grundkulisse)
    if (!sz) s += '<g transform="translate(1210 ' + (160 + dy) + ') scale(.92)"><rect x="0" y="0" width="330" height="490" rx="16" fill="#2bb3a3" stroke="#17786d" stroke-width="6"/>'
      + '<rect x="0" y="0" width="330" height="26" rx="12" fill="#f6c945" stroke="#c99a12" stroke-width="4"/><rect x="18" y="34" width="294" height="440" rx="8" fill="#22406a"/>'
      + '<line x1="30" y1="74" x2="300" y2="74" stroke="#f6c945" stroke-width="7" stroke-linecap="round"/>'
      + [['#e63946', 34], ['#ffb703', 88], ['#3a86ff', 142], ['#8ac926', 196], ['#9b5de5', 250]].map(([c, x]) => '<path d="M' + (x + 20) + ' 74v10l-24 28v112h48v-112l-24-28" fill="' + c + '" stroke="rgba(0,0,0,.25)" stroke-width="3"/>').join('')
      + '<rect x="18" y="316" width="294" height="10" fill="#17786d"/>'
      + [['#ff8fab', 0], ['#ffd166', 1], ['#06d6a0', 2]].map(([c, i]) => '<rect x="' + (36 + i * 92) + '" y="340" width="74" height="118" rx="10" fill="' + c + '" stroke="rgba(0,0,0,.2)" stroke-width="3"/><circle cx="' + (73 + i * 92) + '" cy="398" r="7" fill="#fff"/>').join('')
      + '<path d="M0 0l-70 30v460l70-30z" fill="#3cc8b6" stroke="#17786d" stroke-width="6"/><circle cx="-18" cy="260" r="8" fill="#f6c945"/></g>';
    if (!sz) s += '<path d="M640 0L960 0L1180 1000L420 1000Z" fill="url(#licht)" opacity=".5"/>';
    // Teleporter: moderne, leicht mystische Plattform (Licht pulsiert sanft, im ruhigen Modus nicht)
    s += '<defs><radialGradient id="tpKern" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7df9ff" stop-opacity=".75"/><stop offset=".6" stop-color="#7c5cff" stop-opacity=".25"/><stop offset="1" stop-color="#7c5cff" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="tpPlatte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4257"/><stop offset="1" stop-color="#1b2030"/></linearGradient>'
      + '<linearGradient id="tpSaeule" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7df9ff" stop-opacity=".35"/><stop offset="1" stop-color="#7df9ff" stop-opacity="0"/></linearGradient>'
      + '<filter id="tpGlow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>'
      + '<ellipse cx="800" cy="912" rx="340" ry="62" fill="rgba(0,0,0,.22)"/>'
      + '<ellipse cx="800" cy="882" rx="315" ry="70" fill="#151926"/><ellipse cx="800" cy="884" rx="315" ry="70" fill="url(#tpPlatte)" stroke="#5b6680" stroke-width="3"/>'
      + Array.from({ length: 24 }, (v, k) => { const w = k / 24 * Math.PI * 2, x = 800 + Math.cos(w) * 286, y = 884 + Math.sin(w) * 62; return '<rect x="' + (x - 7).toFixed(1) + '" y="' + (y - 2.5).toFixed(1) + '" width="14" height="5" rx="2.5" fill="' + (k % 3 ? '#8a96b2' : '#7df9ff') + '" transform="rotate(' + (Math.atan2(Math.sin(w) * 62, Math.cos(w) * 286) * 180 / Math.PI + 90).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>'; }).join('')
      + '<g class="tp-puls"><ellipse cx="800" cy="882" rx="240" ry="50" fill="none" stroke="#7df9ff" stroke-width="10" filter="url(#tpGlow)" opacity=".8"/>'
      + '<ellipse cx="800" cy="882" rx="240" ry="50" fill="none" stroke="#c9fdff" stroke-width="4"/>'
      + '<ellipse cx="800" cy="882" rx="170" ry="34" fill="none" stroke="#b39bff" stroke-width="4" stroke-dasharray="22 14"/>'
      + '<ellipse cx="800" cy="882" rx="200" ry="44" fill="url(#tpKern)"/>'
      + '<path d="M600 882 L640 400 L960 400 L1000 882Z" fill="url(#tpSaeule)"/></g>'
      + [[690, 760, 4], [910, 700, 3], [760, 620, 3.5], [860, 540, 2.5], [720, 500, 2], [890, 820, 3]].map(([x, y, r], k) => '<circle class="tp-funke" style="animation-delay:' + (k * .6) + 's" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#c9fdff"/>').join('');
    return s + '</svg>';
  }

  /* ---------- Bildchen der Gegenstände ---------- */
  function bild(i, look) {
    const c = COS[i];
    switch (c.s) {
      case 'color': return '<span class="swatch" style="background:' + swatchBg(c) + '"></span>';
      case 'pet': if (c.art) return petArtSVG(c.art);   // sonst wie Hand
      // falls through
      case 'hand': return c.e ? '<span class="emo">' + esc(c.e) + '</span>' : '<span class="emo klein">✖️</span>';
      case 'fx': return '<span class="emo klein">' + esc((c.e || ['✨']).slice(0, 2).join(' ')) + '</span>';
      case 'bg': if (c.k === 'welt') return '<span class="bgk" style="background:linear-gradient(#ebe7e1 0 60%,#d9bf9b 60%)"></span>';
        return '<span class="bgk" style="' + kulisseCSS(c) + '">' + (c.d || []).slice(0, 3).map(d => '<i style="font-style:normal">' + esc(d) + '</i>').join('') + '</span>';
      case 'title': return '<span class="titelk">' + esc(c.n) + '</span>';
      default: { const l = { color: (look || {}).color != null ? look.color : DEFAULT_EQ.color }; l[c.s] = i; return monsterSVG({ look: l, level: 1 }); }
    }
  }

  /* ---------- Hauptansicht ---------- */
  const SLOT_TABS = SLOTS.map(x => ({ k: x.k, n: x.k === 'fx' ? 'Effekt' : x.n, i: x.i }));
  const EXTRA_TABS = [{ k: 'form', n: 'Form', i: '🧬' }, { k: 'merk', n: 'Merkmale', i: '🌟' }, { k: 'anim', n: 'Bewegung', i: '💃' }];
  const besitzIm = slot => S.own.map(MP.indexVon).filter(i => i >= 0 && COS[i].s === slot && !COS[i].off).sort((a, b) => (COS[a].r - COS[b].r) || a - b);

  /* Treffer-Effekt sichtbar machen (01.01.2027): die Zeichen des getragenen Effekts steigen rund ums Monster auf */
  function fxWolke() {
    const c = COS[S.look.fx]; if (!c || !c.e || !c.e.length) return '';
    const n = 14, pos = [8, 20, 33, 46, 58, 70, 82, 92, 14, 27, 40, 52, 65, 78];
    let h = '<div class="fxwolke" aria-hidden="true">';
    for (let i = 0; i < n; i++) h += '<span style="left:' + pos[i] + '%;animation-delay:' + ((i * 0.37) % 3.2).toFixed(2) + 's;animation-duration:' + (2.8 + (i % 4) * 0.5).toFixed(1) + 's;font-size:' + (26 + (i % 3) * 10) + 'px">' + esc(c.e[i % c.e.length]) + '</span>';
    return h + '</div>';
  }
  function zeichne() {
    S = MP.stand();
    const st = S.stufe, name = STAGE_NAMES[st] || '', bis = S.max ? 'noch ' + fmt(S.need - S.inLevel) + ' XP bis zum nächsten Meisterstern' : 'noch ' + fmt(S.need - S.inLevel) + ' XP bis Level ' + (S.level + 1);
    const breite = 'min(' + (30 * S.groesse).toFixed(1) + 'vh,' + Math.round(380 * S.groesse) + 'px)';
    const neuSet = new Set(S.neu);
    const tabs = SLOT_TABS.map(t => { const own = besitzIm(t.k), nw = own.some(i => neuSet.has(MP.idVon(i)));
      return '<button class="tab' + (ui.slot === t.k ? ' on' : '') + '" data-slot="' + t.k + '">' + (nw ? '<i class="dot"></i>' : '') + '<span>' + t.i + '</span>' + esc(t.n) + '<small>' + own.length + '</small></button>'; }).join('')
      + EXTRA_TABS.map((t, j) => '<button class="tab' + (j === 0 ? ' sep' : '') + (ui.slot === t.k ? ' on' : '') + '" data-slot="' + t.k + '"><span>' + t.i + '</span>' + t.n + '</button>').join('');
    const titel = COS[S.look.title];
    app.innerHTML = '<div class="raum" style="' + wandCSS() + '">' + raumSVG() + '</div>'
      + '<div class="mon" style="width:' + breite + '"><div class="m" style="width:100%">' + monsterSVG({ look: S.look, level: S.level, stage: st, form: S.form, merk: S.merk, blink: true, cls: S.anim ? 'manim-' + S.anim : '' }) + '</div>'
      + fxWolke() + (titel && titel.k !== 'keiner' && titel.n ? '<div class="titelschild">' + esc(titel.n) + '</div>' : '') + '</div>'
      + '<div class="top"><button class="pill rund" data-a="zurueck" aria-label="' + (ZURUECK ? 'Zurück zum Spiel' : 'Zurück') + '" title="Zurück"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M9 14 4 9l5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
      + '<div class="pill lv"><b>Level ' + S.level + (S.ms ? ' · ⭐ ' + S.ms : '') + ' · ' + esc(name) + '</b><div class="bar"><i style="width:' + Math.round(S.inLevel / S.need * 100) + '%"></i></div><small>' + bis + '</small></div>'
      + '<div class="titel"><span>Umkleidezimmer</span></div>'
      + '<div class="pill">' + muenze('monster', 32) + fmt(S.geld.monster) + '<span class="wort" style="font-weight:700;color:var(--leise);font-size:13px">Monster-Coins</span></div>'
      + '<button class="pill" data-a="album">📖 <span class="wort">Album</span></button><button class="pill laden" data-a="laden">🛍️ <span class="wort">Laden</span></button></div>'
      + '<div class="schub"><div class="tabs">' + tabs + '</div><div class="items" id="items">' + schubladeHTML(neuSet) + '</div></div>'
      + (ui.fenster === 'laden' ? ladenHTML() : ui.fenster === 'album' ? albumHTML() : '') + (ui.frage ? frageHTML() : '');
    const tb = document.querySelector('.tab.on'); if (tb && tb.scrollIntoView) tb.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }
  /* „Neu“ abhaken, wenn das Kind den Platz verlässt (solange es hinsieht, bleibt die Markierung stehen) */
  function abhaken() { if (!S || !SLOTS.some(x => x.k === ui.slot)) return; const neu = new Set(S.neu), ids = besitzIm(ui.slot).map(MP.idVon).filter(id => neu.has(id)); if (ids.length) MP.gesehen(ids); }
  addEventListener('pagehide', abhaken);

  function schubladeHTML(neuSet) {
    if (ui.slot === 'form') return S.formen.filter(f => FORM_BODY[f]).map(f => '<button class="it' + (S.form === f ? ' on' : '') + '" data-form="' + f + '"><span class="bild">' + monsterSVG({ look: S.look, level: 1, form: f }) + '</span><b>' + esc(FORM_BODY[f].n) + '</b></button>').join('');
    if (ui.slot === 'anim') return ANIMS.filter(a => S.anims.includes(a.k)).map(a => '<button class="it' + (S.anim === a.k ? ' on' : '') + '" data-anim="' + a.k + '"><span class="bild">' + monsterSVG({ look: S.look, level: 1, form: S.form, cls: a.k ? 'manim-' + a.k : '' }) + '</span><b>' + esc(a.n) + '</b></button>').join('')
      + (S.anims.length < ANIMS.length ? '<span class="leer">Neue Bewegungen gibt es mit höheren Leveln.</span>' : '');
    if (ui.slot === 'merk') {
      return MH.MERK_GRUPPEN.map(G => {
        const werte = [''].concat(S.merkmale.filter(m => m.indexOf(G.k + ':') === 0).map(m => m.split(':')[1]));
        const sicht = S.stufe >= G.stufe;
        return '<span class="gruppe">' + esc(G.n) + '</span>' + werte.map(v => { const mk = Object.assign({}, S.merk); if (v) mk[G.k] = v; else delete mk[G.k];
          return '<button class="it' + ((S.merk[G.k] || '') === v ? ' on' : '') + '" data-mk="' + G.k + '" data-mv="' + v + '"><span class="bild">' + monsterSVG({ look: S.look, level: 1, form: S.form, merk: mk, stage: Math.max(S.stufe, G.stufe) }) + '</span><b>' + esc(v ? MH.merkName(G.k, v, monsterSpiele()) : G.std) + '</b>'
            + (sicht ? '' : '<small>sichtbar ab ' + esc(STAGE_NAMES[G.stufe]) + '</small>') + '</button>'; }).join('');
      }).join('');
    }
    const own = besitzIm(ui.slot);
    if (!own.length) return '<span class="leer">Hier hast du noch nichts.</span>';
    return own.map(i => { const c = COS[i], id = MP.idVon(i);
      return '<button class="it r' + c.r + (S.look[c.s] === i ? ' on' : '') + '" data-item="' + esc(id) + '">' + (neuSet.has(id) ? '<span class="neu">neu</span>' : '') + '<span class="bild">' + bild(i, S.look) + '</span><b>' + esc(c.n) + '</b></button>'; }).join('');
  }

  /* ---------- Laden: Monster-Laden und Wechselstube ---------- */
  function ladenHTML() {
    const tab = ui.ladenTab;
    let inhalt = '';
    if (tab === 'laden') {
      const P = MP.REGEL.FORM_PREIS, formen = FORM_ORDER.filter(f => f !== 'rund' && FORM_BODY[f] && !FORM_BODY[f].special);
      inhalt = '<div class="kasse">' + muenze('monster', 40) + '<span>Deine Monster-Coins:</span><b>' + fmt(S.geld.monster) + '</b></div>'
        + '<h3 class="lh">🧬 Formen</h3><div class="raster">' + formen.map(f => { const hat = S.formen.includes(f);
          return '<div class="ware"><span class="bild">' + monsterSVG({ look: S.look, level: S.level, stage: S.stufe, form: f, merk: S.merk }) + '</span><b>' + esc(FORM_BODY[f].n) + '</b>'
            + (hat ? (S.form === f ? '<span class="hat">✓ trägt dein Monster</span>' : '<span class="hat">✓ gehört dir</span><button class="knopf zweit" data-form="' + f + '">Anziehen</button>')
              : '<span class="preis">' + muenze('monster', 38) + fmt(P) + '</span><button class="knopf" data-kauf="' + f + '"' + (S.geld.monster < P ? ' disabled' : '') + '>Kaufen</button>') + '</div>'; }).join('') + '</div>';
      const PK = MS ? MS.PREIS : 500, own = new Set(S.own), szenen = COS.map((c, i) => i).filter(i => COS[i].s === 'bg' && COS[i].szene && !COS[i].off);
      inhalt += '<h3 class="lh">🖼️ Kulissen</h3><div class="raster">' + szenen.map(i => { const c = COS[i], id = MP.idVon(i), hat = own.has(id);
        return '<div class="ware">' + (hat ? '<span class="szb" style="' + kulisseCSS(c) + '"></span>' : '<button class="szb szb-k" type="button" data-sehk="' + esc(id) + '" aria-label="' + esc(c.n) + ' ansehen" style="' + kulisseCSS(c) + '"><span>👀 Ansehen</span></button>') + '<b>' + esc(c.n) + '</b>'
          + (hat ? (S.look.bg === i ? '<span class="hat">✓ ist dein Zimmer</span>' : '<span class="hat">✓ gehört dir</span><button class="knopf zweit" data-item="' + esc(id) + '">Anziehen</button>')
            : '<span class="preis">' + muenze('monster', 38) + fmt(PK) + '</span><button class="knopf" data-kaufk="' + esc(id) + '"' + (S.geld.monster < PK ? ' disabled' : '') + '>Kaufen</button>') + '</div>'; }).join('') + '</div>';
    } else {
      const frei = boersenFrei();
      if (!frei.length) inhalt = '<p class="hinw">Hier kannst du die Coins deiner Spiele (zum Beispiel MuDi-Coins oder Pizza-Coins) in Monster-Coins tauschen. Deine Lehrkraft hat noch kein Spiel freigeschaltet, in dem man solche Coins verdient.</p>';
      else {
        if (!frei.includes(ui.boerse)) { ui.boerse = frei.find(k => (S.geld[k] || 0) >= 2) || frei[0]; ui.menge = 0; }
        const b = ui.boerse, hat = S.geld[b] || 0, K = MP.REGEL.TAUSCH_KURS;
        ui.menge = Math.max(0, Math.min(ui.menge, hat - hat % K));
        inhalt = '<div class="boersen">' + frei.map(k => '<button class="boerse' + (k === b ? ' on' : '') + '" data-boerse="' + k + '"><span class="n">' + esc(ZM.name(k)) + '</span><span class="b">' + muenze(k, 40) + fmt(S.geld[k] || 0) + '</span></button>').join('')
          + '<div class="boerse" style="background:#f6f5f1"><span class="n">Monster-Coins</span><span class="b">' + muenze('monster', 40) + fmt(S.geld.monster) + '</span></div></div>'
          + '<div class="tausch"><div class="feld"><small>Du gibst</small><b>' + muenze(b, 40) + fmt(ui.menge) + '</b>'
          + '<div class="step"><button data-m="-100">−100</button><button data-m="-10">−10</button><button data-m="10">+10</button><button data-m="100">+100</button><button data-m="alles">Alles</button></div></div>'
          + '<div class="pfeil">→</div><div class="feld"><small>Du bekommst</small><b>' + muenze('monster', 40) + fmt(ui.menge / K) + '</b><div class="hinw" style="margin-top:8px">' + K + ' ' + esc(ZM.name(b)) + ' = 1 Monster-Coin</div></div>'
          + '<div class="unten"><span class="hinw">Monster-Coins kann man nicht zurücktauschen.</span><button class="knopf" data-a="tauschen"' + (ui.menge >= K ? '' : ' disabled') + '>Tauschen</button></div></div>';
      }
    }
    return '<div class="dunkel" data-a="schliessen"><div class="fenster" role="dialog" aria-label="Laden"><div class="fk"><h2>🛍️ Laden</h2><button class="x" data-a="schliessen" aria-label="Schließen">✕</button></div>'
      + '<div class="ltabs"><button class="ltab' + (tab === 'laden' ? ' on' : '') + '" data-ltab="laden">🧬 Monster-Laden</button><button class="ltab' + (tab === 'tausch' ? ' on' : '') + '" data-ltab="tausch">💱 Wechselstube</button></div>'
      + '<div class="inhalt">' + inhalt + '</div></div></div>';
  }

  /* ---------- Sammelalbum ---------- */
  const SEITEN = [{ k: 'start', n: 'Start und Level', e: '📈' }, { k: 'laden', n: 'Monster-Laden', e: () => muenze('monster', 30) }, { k: 'kisten', n: 'Kisten', e: '🎁' }, { k: 'mudi-arena', n: 'MuDiverse', e: () => muenze('mudi', 30) }, { k: 'plumi-arena', n: 'PluMiverse', e: () => muenze('plumi', 30) }, { k: 'bruch-pizzeria', n: 'Bruch-Pizzeria', e: () => muenze('pizza', 30) }, { k: 'wuerfelnetz', n: 'Würfelnetz-Falter', e: () => muenze('wuerfel', 30) }];
  function albumDaten() {
    const sp = monsterSpiele(), own = new Set(S.own), seiten = {};
    COS.forEach((c, i) => {
      if (c.k === 'none' || c.off) return;   // „Ohne“ zählt nicht als Sammelstück
      const h = MH.herkunft(i, sp); if (!h) return;
      const g = h.gruppe === 'level' ? 'start' : h.gruppe;
      (seiten[g] = seiten[g] || []).push({ i, h: h.text, hat: own.has(MP.idVon(i)) });
    });
    return seiten;
  }
  function albumHTML() {
    const D = albumDaten(), seiten = SEITEN.filter(x => D[x.k] && D[x.k].length);
    if (!seiten.find(x => x.k === ui.seite)) ui.seite = seiten.length ? seiten[0].k : '';
    const alle = Object.values(D).reduce((a, l) => a.concat(l), []), ges = alle.filter(x => x.hat).length;
    const liste = D[ui.seite] || [], slots = SLOTS.filter(x => liste.some(e => COS[e.i].s === x.k));
    if (ui.aSlot && !slots.find(x => x.k === ui.aSlot)) ui.aSlot = '';
    const zeigen = liste.filter(e => !ui.aSlot || COS[e.i].s === ui.aSlot).sort((a, b) => (b.hat - a.hat) || (SLOTS.findIndex(x => x.k === COS[a.i].s) - SLOTS.findIndex(x => x.k === COS[b.i].s)) || a.i - b.i);
    return '<div class="dunkel" data-a="schliessen"><div class="fenster" role="dialog" aria-label="Sammelalbum" style="height:94vh"><div class="fk"><h2>📖 Sammelalbum</h2><span class="pill" style="box-shadow:none">' + ges + ' von ' + alle.length + ' gesammelt</span><button class="x" data-a="schliessen" aria-label="Schließen">✕</button></div>'
      + '<div class="album" style="flex:1"><div class="seiten">' + seiten.map(x => { const l = D[x.k]; return '<button class="seite' + (x.k === ui.seite ? ' on' : '') + '" data-seite="' + x.k + '"><span>' + (typeof x.e === 'function' ? x.e() : x.e) + '</span><div><b>' + esc(x.n) + '</b><small>' + l.filter(e => e.hat).length + ' von ' + l.length + '</small></div></button>'; }).join('') + '</div>'
      + '<div style="display:flex;flex-direction:column;min-height:0"><div class="chips"><button class="chip' + (ui.aSlot ? '' : ' on') + '" data-aslot="">Alle</button>' + slots.map(x => '<button class="chip' + (ui.aSlot === x.k ? ' on' : '') + '" data-aslot="' + x.k + '">' + x.i + ' ' + esc(x.k === 'fx' ? 'Effekt' : x.n) + '</button>').join('') + '</div>'
      + '<div class="agrid">' + zeigen.map(e => { const c = COS[e.i]; return '<div class="it r' + c.r + (e.hat ? '' : ' fehlt') + '"><span class="bild">' + bild(e.i, S.look) + '</span><b>' + esc(c.n) + '</b><small>' + (e.hat ? '✓ gesammelt' : esc(e.h)) + '</small></div>'; }).join('') + '</div></div></div></div></div>';
  }

  /* ---------- Rückfrage ---------- */
  function frageHTML() {
    const f = ui.frage;
    return '<div class="dunkel" style="z-index:15"><div class="frage' + (f.bild ? ' breit' : '') + '" role="alertdialog"><h3>' + f.titel + '</h3>' + (f.bild ? '<div class="vorschau" aria-hidden="true">' + f.bild + '</div>' : '') + '<p>' + f.text + '</p><div class="reihe"><button class="knopf zweit" data-a="nein">' + (f.nein || 'Lieber nicht') + '</button>' + (f.tun ? '<button class="knopf" data-a="ja">' + (f.ja || 'Ja') + '</button>' : '') + '</div></div></div>';
  }
  let toastT = 0;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('an'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('an'), 2600); }

  /* ---------- Bedienung ---------- */
  app.addEventListener('click', e => {
    const el = e.target.closest('button,[data-a]'); if (!el) return;
    const d = el.dataset;
    if (d.a === 'schliessen' && el.classList.contains('dunkel') && e.target !== el) return;   // Klick ins Fenster
    if (d.a === 'zurueck') { abhaken(); location.href = zurueckZiel; return; }
    if (d.a === 'laden') { ui.fenster = 'laden'; return zeichne(); }
    if (d.a === 'album') { ui.fenster = 'album'; return zeichne(); }
    if (d.a === 'schliessen') { ui.fenster = ''; return zeichne(); }
    if (d.a === 'nein') { ui.frage = null; return zeichne(); }
    if (d.a === 'ja') { const f = ui.frage; ui.frage = null; f.tun(); return zeichne(); }
    if (d.slot) { if (d.slot !== ui.slot) abhaken(); ui.slot = d.slot; return zeichne(); }
    if (d.item) { MP.anziehen({ eq: { [COS[MP.indexVon(d.item)].s]: d.item } }); if (ui.fenster) { ui.fenster = ''; toast('Angezogen!'); } return zeichne(); }
    if (d.form) { MP.anziehen({ form: d.form }); if (ui.fenster) { ui.fenster = ''; toast('Neue Form angezogen!'); } return zeichne(); }
    if (d.anim != null && el.hasAttribute('data-anim')) { MP.anziehen({ anim: d.anim }); return zeichne(); }
    if (d.mk) { MP.anziehen({ merk: { [d.mk]: d.mv } }); return zeichne(); }
    if (d.ltab) { ui.ladenTab = d.ltab; return zeichne(); }
    if (d.kauf) {
      const f = d.kauf, P = MP.REGEL.FORM_PREIS;
      if (S.geld.monster < P) { toast('Dafür fehlen dir noch ' + fmt(P - S.geld.monster) + ' Monster-Coins.'); return; }
      ui.frage = { titel: esc(FORM_BODY[f].n) + ' kaufen?', text: 'Das kostet ' + fmt(P) + ' Monster-Coins. Danach hast du noch ' + fmt(S.geld.monster - P) + '.', ja: 'Ja, kaufen!',
        tun: () => { if (MP.kaufeForm(f)) { MP.anziehen({ form: f }); ui.fenster = ''; toast('Neue Form: ' + FORM_BODY[f].n + '!'); } } };
      return zeichne();
    }
    if (d.sehk) {   // Kulisse vor dem Kauf ansehen: das eigene Monster steht schon darin (27.12.2026)
      const id = d.sehk, i = MP.indexVon(id), c = COS[i], P = MS ? MS.PREIS : 500, genug = S.geld.monster >= P;
      let bild = ''; try { bild = monsterStage(MP.zeichenDaten({ look: Object.assign({}, S.look, { bg: i }), blink: true, deko: 0, expr: 'freude' })); } catch (e) { /* ohne Bild */ }
      ui.frage = { titel: esc(c.n), bild, nein: 'Schließen',
        text: genug ? 'So sieht dein Monster darin aus! Die Kulisse kostet ' + fmt(P) + ' Monster-Coins. Danach hast du noch ' + fmt(S.geld.monster - P) + '.'
          : 'So sieht dein Monster darin aus! Die Kulisse kostet ' + fmt(P) + ' Monster-Coins. Dir fehlen noch ' + fmt(P - S.geld.monster) + '. Spiel weiter und spar dafür!',
        ja: 'Kaufen!', tun: genug ? () => { if (MP.kaufeKulisse(id)) { MP.anziehen({ eq: { bg: id } }); toast('Neue Kulisse: ' + c.n + '!'); } } : null };
      return zeichne();
    }
    if (d.kaufk) {
      const id = d.kaufk, c = COS[MP.indexVon(id)], P = MS ? MS.PREIS : 500;
      if (S.geld.monster < P) { toast('Dafür fehlen dir noch ' + fmt(P - S.geld.monster) + ' Monster-Coins.'); return; }
      ui.frage = { titel: esc(c.n) + ' kaufen?', text: 'Das kostet ' + fmt(P) + ' Monster-Coins. Danach hast du noch ' + fmt(S.geld.monster - P) + '.', ja: 'Ja, kaufen!',
        tun: () => { if (MP.kaufeKulisse(id)) { MP.anziehen({ eq: { bg: id } }); toast('Neue Kulisse: ' + c.n + '!'); } } };
      return zeichne();
    }
    if (d.boerse) { ui.boerse = d.boerse; ui.menge = 0; return zeichne(); }
    if (d.m) { const hat = S.geld[ui.boerse] || 0, K = MP.REGEL.TAUSCH_KURS; ui.menge = d.m === 'alles' ? hat - hat % K : Math.max(0, Math.min(hat - hat % K, ui.menge + (+d.m))); return zeichne(); }
    if (d.a === 'tauschen') {
      const b = ui.boerse, n = ui.menge, K = MP.REGEL.TAUSCH_KURS; if (n < K) return;
      ui.frage = { titel: 'Wirklich tauschen?', text: 'Du gibst ' + fmt(n) + ' ' + esc(ZM.name(b)) + ' und bekommst ' + fmt(n / K) + ' Monster-Coins.<br><b>Zurücktauschen geht nicht.</b>', ja: 'Ja, tauschen',
        tun: () => { const mc = MP.tauschen(b, n); ui.menge = 0; if (mc) toast('+' + fmt(mc) + ' Monster-Coins'); } };
      return zeichne();
    }
    if (d.seite) { ui.seite = d.seite; ui.aSlot = ''; return zeichne(); }
    if (d.aslot != null && el.hasAttribute('data-aslot')) { ui.aSlot = d.aslot; return zeichne(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && (ui.frage || ui.fenster)) { if (ui.frage) ui.frage = null; else ui.fenster = ''; zeichne(); } });

  /* ---------- Start ---------- */
  async function start() {
    if (!kind || !kind.code) {
      app.innerHTML = '<div class="gast"><div><div style="font-size:3rem">👕</div><h1>Umkleidezimmer</h1><p>Melde dich zuerst mit deinem Code an.</p><a class="knopf" href="../plattform.html" style="text-decoration:none;display:inline-block">Zur Anmeldung</a></div></div>';
      return;
    }
    app.innerHTML = '<div class="gast"><p>⏳ Lade dein Monster …</p></div>';
    const h = (location.hash || '').replace('#', '');
    if (h === 'laden' || h === 'album') ui.fenster = h;
    if (h === 'wechselstube') { ui.fenster = 'laden'; ui.ladenTab = 'tausch'; }
    const [sp] = await Promise.all([spieleLaden(kind.code), MP.start(kind.code, 'plattform')]);
    SPIELE = sp || [];
    MP.beiAenderung(() => { if (!ui.frage) zeichne(); });
    zeichne();
  }
  start();
})();
