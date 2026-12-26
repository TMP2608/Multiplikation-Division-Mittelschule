/* =========================================================================
   Zahlorama – Spielkern (gemeinsamer Baustein der normalen Spiele)
   Datei: plattform/spielkern.js · Version 1.2.0 (25.12.2026: XP für das eigene Monster)

   Fasst zusammen, was jedes normale Spiel gleich braucht – der Spielinhalt bleibt im Spiel:
     – angemeldetes Kind (sessionStorage „pf_kind“ oder ?code=…&name=…), Name mit Kopie auf dem Gerät
     – Postausgang pro Kind (offline sicher) und Senden mit Kern.rundeMelden (act + sync, ohne Lernpunkte)
     – Nachricht der Lehrkraft (cmds/<Code>): Name, Vorgabe des Spiels mit Kopie auf dem Gerät, Lizenzsperre
     – Standard-Einträge für den Einstellungen-Baustein (Speicherstand, Jetzt speichern, Abmelden)
   Die bisherigen Speicherorte der Spiele bleiben (postausgangKey, nameKey, vorgabeKey), damit Runden,
   die noch auf einem Gerät warten, weiter gesendet werden.

   Einbau:
     <script src="../plattform/spielkern.js"></script>   (vor dem Spiel; plattform/kern.js darf auch später laden)
     const K = ZSpielkern.start({
       id: 'kontospiel', name: 'Kontospiel', version: '1.13.0',
       postausgangKey: c => 'kontospiel_out_v1:' + c,      // Format [{ key, runde }]
       nameKey: c => 'kontospiel_name:' + c,
       vorgabeKey: c => 'kontospiel_vg_v1:' + c,           // optional: Vorgabe mit Kopie auf dem Gerät
       beiVorgabe: (v, geaendert) => …,                    // nach dem Lesen der Nachricht (v = null: keine Vorgabe)
       beiNachricht: (cmd, code) => …,                     // Spieleigenes aus cmds/<Code> (nur wenn eine Antwort kam)
       beiName: name => …,                                 // Name ist neu bekannt
       altPostausgang: 'kontospiel_postausgang_v1',        // optional: alter gemeinsamer Postausgang [{code, key, daten}]
       nameAusSpielstand: true                             // optional: Name aus dem MuDiverse-Spielstand, wenn die Lehrkraft keinen vergeben hat
     });
     K.kind() → { code, name } · K.code() · K.vorgabe() · K.postausgang() · K.offen()
     K.rundeMerken(runde) → Runde { g, t, v, c, f, z } in den Postausgang und senden (ohne Kind: nichts)
     K.senden(mitFehler) → Promise · K.peOptionen({ … }) → Optionen für PlattformEinstellungen.init · K.bereit → Promise
     K.monsterXP(sofortRichtig) → Promise: XP für das Monster des Kindes (kern/monster-profil.js, 10 je sofort richtiger Aufgabe,
       höchstens 10 Aufgaben, Tagesgrenze) und Anzeige auf der Endseite (ZEndseite.xp). Ohne Kind oder ohne Monster-Bausteine: nichts.
       Nicht für die Einführung aufrufen.
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZSpielkern) return;
  const CODE = /^[A-HJ-NP-Z2-9]{8}$/;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* voll */ } } };
  const json = (s, d) => { try { const v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } };
  const pe = () => window.PlattformEinstellungen || null;
  const status = () => { const p = pe(); if (p && p.statusGeaendert) try { p.statusGeaendert(); } catch (e) { /* */ } };
  function kernBereit(max) {   // plattform/kern.js kann später nachgeladen werden (Kontospiel)
    return new Promise(res => { if (window.Kern) return res(window.Kern); const t0 = Date.now();
      const iv = setInterval(() => { if (window.Kern || Date.now() - t0 > (max || 15000)) { clearInterval(iv); res(window.Kern || null); } }, 150); });
  }

  function start(o) {
    o = Object.assign({ basis: '../' }, o || {});
    const PF = json(sessionStorage.getItem('pf_kind'), null), URLP = new URLSearchParams(location.search);
    const roh = String((PF && PF.code) || URLP.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const code = CODE.test(roh) ? roh : '';
    const nameKey = c => o.nameKey ? o.nameKey(c) : 'zs_name_' + o.id + ':' + c;
    function kind() {
      if (!code) return { code: '', name: '' };
      let name = (PF && PF.name) || URLP.get('name') || '';
      if (!name) name = ls.get(nameKey(code)) || '';
      return { code, name: String(name) };
    }
    /* ---------- Postausgang ---------- */
    const OUT = () => o.postausgangKey ? o.postausgangKey(code) : 'zs_out_' + o.id + ':' + code;
    const postausgang = () => { if (!code) return []; const v = json(ls.get(OUT()), []); return Array.isArray(v) ? v : []; };
    const postSpeichern = l => ls.set(OUT(), JSON.stringify(l));
    function altUebernehmen() {   // alter gemeinsamer Postausgang [{code, key, daten}] → je Kind [{key, runde}]
      if (!o.altPostausgang) return;
      const alt = json(ls.get(o.altPostausgang), null); if (!Array.isArray(alt) || !alt.length) { if (alt) ls.set(o.altPostausgang, null); return; }
      const nach = {};
      alt.forEach(e => { if (!e || !CODE.test(String(e.code || '')) || !e.key || !e.daten) return; const d = Object.assign({}, e.daten); delete d.lp; (nach[e.code] = nach[e.code] || []).push({ key: e.key, runde: d }); });
      Object.keys(nach).forEach(c => { const k = o.postausgangKey ? o.postausgangKey(c) : 'zs_out_' + o.id + ':' + c, l = json(ls.get(k), []);
        const da = new Set((Array.isArray(l) ? l : []).map(x => x.key)); ls.set(k, JSON.stringify((Array.isArray(l) ? l : []).concat(nach[c].filter(x => !da.has(x.key))))); });
      ls.set(o.altPostausgang, null);
    }
    let sendetGerade = null;
    function senden(mitFehler) {
      if (!code) return Promise.resolve();
      if (sendetGerade) return sendetGerade;
      sendetGerade = (async () => {
        const K = await kernBereit(mitFehler ? 4000 : 15000);
        if (!K || !K.rundeMelden) { if (mitFehler) throw new Error('Keine Verbindung zur Plattform'); return; }
        let l = postausgang();
        while (l.length) {
          const e = l[0];
          try { await K.rundeMelden(code, e.key, e.runde); } catch (err) { if (mitFehler) throw err; return; }
          l = postausgang().filter(x => x.key !== e.key); postSpeichern(l); status();
        }
      })().finally(() => { sendetGerade = null; status(); });
      return sendetGerade;
    }
    let nr = 0;
    function schluessel(t) {
      if (window.Kern && Kern.rundenSchluessel) return Kern.rundenSchluessel(t);
      let d = ls.get('pf_dev_v1') || '';
      if (!/^[a-z0-9]{6}$/.test(d)) { d = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join(''); ls.set('pf_dev_v1', d); }
      return Math.max(0, t || Date.now()).toString(36).padStart(9, '0') + d + (nr++ % 1296).toString(36).padStart(2, '0');
    }
    let zsBenutzt = null;
    function rundeMerken(runde) {
      if (!code || !runde) return false;
      const r = Object.assign({ g: o.id, v: o.version, t: Date.now() }, runde); delete r.lp;   // keine Lernpunkte (Wochen-Boss des MuDiverse)
      const key = schluessel(r.t), t0 = Date.now();
      const l = postausgang(); l.push({ key, runde: r }); postSpeichern(l); status();
      // Gleich nach dem Rundenende: Bereich und Stufe (plattform/stufen.js) anhängen, Pflicht-Auftrag zählen, dann senden
      setTimeout(() => {
        try {
          const zl = window.ZStufen && ZStufen.letzte;
          if (zl && zl !== zsBenutzt && Math.abs(zl.t - t0) < 5000) {
            zsBenutzt = zl; r.z = Object.assign({}, r.z, { zs: { b: zl.b, s: zl.s, d: zl.d ? 1 : 0 } });
            const l2 = postausgang(), e = l2.find(x => x.key === key); if (e) { e.runde = r; postSpeichern(l2); }
          }
          if (window.ZAuftrag) ZAuftrag.nachRunde(r);
        } catch (e) { console.error(e); }
        senden(false);
      }, 0);
      return true;
    }
    /* ---------- Vorgabe und Nachricht der Lehrkraft ---------- */
    const VG = () => o.vorgabeKey ? o.vorgabeKey(code) : null;
    const vorgabe = () => { if (!code || !VG()) return null; const v = json(ls.get(VG()), null); return v && typeof v === 'object' ? v : null; };
    async function nachrichtLesen() {
      if (!code) return;
      const K = await kernBereit(); if (!K || !K.readCmd) return;
      let cmd; try { cmd = await K.readCmd(code); } catch (e) { if (window.ZAuftrag) try { await ZAuftrag.nachricht(null); } catch (e2) { /* */ } return; }   // offline: Kopien auf dem Gerät gelten weiter
      // Name
      let name = cmd && cmd.name ? String(cmd.name) : '';
      if (!name && o.nameAusSpielstand && K.readSaveName) try { name = await K.readSaveName(code); } catch (e) { /* */ }
      if (name && !(PF && PF.name) && ls.get(nameKey(code)) !== name) { ls.set(nameKey(code), name); const p = pe(); if (p && p.neuLesen) try { p.neuLesen(); } catch (e) { /* */ } if (o.beiName) try { o.beiName(name); } catch (e) { console.error(e); } }
      // Vorgabe des Spiels
      if (VG()) {
        const v = cmd && cmd.vorgaben && cmd.vorgaben[o.id] || null, vorher = ls.get(VG()), neu = v ? JSON.stringify(v) : null;
        if (neu !== vorher) ls.set(VG(), neu);
        if (o.beiVorgabe) try { o.beiVorgabe(v, neu !== vorher); } catch (e) { console.error(e); }
      }
      if (o.beiNachricht) try { await o.beiNachricht(cmd, code); } catch (e) { console.error(e); }
      // Pflicht-Aufträge (plattform/auftrag.js): merken, „Erst deine Aufgaben“ prüfen
      if (window.ZAuftrag) try { await ZAuftrag.nachricht(cmd); } catch (e) { console.error(e); }
      // Lizenzsperre (plattform/sperre.js)
      try { if (window.ZSperre && await ZSperre.pruefen(cmd, p => K.cTry(p))) ZSperre.zeigen(kind().name); } catch (e) { /* */ }
    }
    function peOptionen(extra) {
      return Object.assign({
        spielName: o.name, version: o.version, plattformUrl: o.basis + 'plattform.html#/kind', knopf: false, funktionen: { ton: false, musik: false },
        kind,
        speicherstatus: code ? () => ({ offen: postausgang().length }) : undefined,
        jetztSpeichern: code ? () => senden(true) : undefined,
        abmelden: code ? () => { try { sessionStorage.removeItem('pf_kind'); } catch (e) { /* */ } location.href = o.basis + 'plattform.html'; } : undefined
      }, extra || {});
    }
    // Pflicht-Aufträge: plattform/auftrag.js nachladen, wenn das Spiel es nicht selbst einbindet
    if (code && !window.ZAuftrag) { const sc = document.createElement('script'); sc.src = o.basis + 'plattform/auftrag.js'; (document.head || document.documentElement).appendChild(sc); }
    const afBereit = new Promise(res => { if (!code || window.ZAuftrag) return res(); const t1 = Date.now(), iv = setInterval(() => { if (window.ZAuftrag || Date.now() - t1 > 8000) { clearInterval(iv); res(); } }, 50); })
      .then(() => { if (window.ZAuftrag) ZAuftrag.imSpiel({ spiel: o.id, code, basis: o.basis }); });
    altUebernehmen();
    addEventListener('online', () => senden(false));
    setTimeout(() => senden(false), 1500);
    const bereit = afBereit.then(nachrichtLesen);
    /* ---------- XP für das eigene Monster (Entscheidung 19.12.2026, für alle Spiele gleich) ---------- */
    let mpStart = null;
    function mpBereit() {
      const M = window.MonsterProfil; if (!code || !M || !M.start) return Promise.resolve(null);
      if (!mpStart) mpStart = (async () => { try { const s = M.stand && M.stand(); if (!s || s.code !== code) await M.start(code, o.id); } catch (e) { /* offline: Stand auf dem Gerät */ } return M; })();
      return mpStart;
    }
    if (code) setTimeout(mpBereit, 900);   // früh laden, damit es am Rundenende schnell geht
    async function monsterXP(sofort) {
      sofort = Math.max(0, Math.floor(+sofort || 0)); if (!code) return null;
      const M = await mpBereit(); if (!M || !M.xpRunde) return null;
      let x = null; try { x = M.xpRunde(o.id, sofort); } catch (e) { return null; }
      if (x && window.ZEndseite && ZEndseite.xp) try { ZEndseite.xp(x); } catch (e) { /* */ }
      return x;
    }
    return { kind, code: () => code, postausgang, offen: () => postausgang().length, rundeMerken, senden, vorgabe, peOptionen, bereit, schluessel, monsterXP };
  }
  window.ZSpielkern = { start, version: '1.0.0' };
})();
