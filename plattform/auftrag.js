/* =========================================================================
   Zahlorama – Pflicht-Aufträge (gemeinsamer Baustein, ZAuftrag)
   Datei: plattform/auftrag.js · Version 1.0.0 (23.12.2026)

   Die Lehrkraft gibt Aufträge (Lehrkraft-Bereich → Aufträge). Gespeichert in den Klassendaten
   T.plattform.auftraege (gleiche Liste wie die bisherigen Aufträge, neue haben v: 2):
     { v: 2, id, spiel, text, at, kinder (null = Klasse, sonst Codes), teil, einheit: 'runden'|'minuten'|'hinweis',
       anzahl, quote (0 = aus, sonst 50–80 %), grenze (2 oder 3 = „erledigt spätestens nach dem 2-/3-fachen“),
       bis (Zeitpunkt, 0 = ohne Ende), sperre (andere Spiele erst danach), erledigt: { <Code>: Zeit } (von Hand) }
   Jedes Kind bekommt seine Aufträge in cmds/<Code>/pf/auftraege (ohne Liste der Kinder, mit „hand“).

   Fortschritt = Runden aus act/<Code> (und auf dem Gerät gemerkte Runden, damit es offline stimmt),
   gespielt nach dem Start des Auftrags. Es wird nichts Neues in die Cloud geschrieben.
   Teil: ''            jede Runde des Spiels
         'b:<id>'      ein Bereich (plattform/stufen.js), jede Stufe
         'b:<id>:d'    ein Bereich, „deine Stufe“ (die Stufe, an der das Kind gerade arbeitet)
         'b:<id>:<n>'  ein Bereich, Stufe n
         'ort:<x>'     ein Ort des Spiels (z. B. Prozent-Laden: 'laden')
   Bereich und Stufe einer Runde stehen in z.zs = { b, s, d } (setzt der Spielkern nach plattform/stufen.js).
   ========================================================================= */
(function () {
  'use strict';
  if (window.ZAuftrag) return;
  const json = (s, d) => { try { const v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* voll */ } } };
  const PF = c => 'zauf_pf:' + c, LOG = c => 'zauf_log:' + c;

  /* ---------- Regeln (gleich für Kind, Spiel und Lehrkraft) ---------- */
  const istNeu = a => !!(a && a.v === 2 && a.spiel);
  function normal(r) {
    const z = (r && r.z) || {};
    return { g: r.g || 'mudi-arena', t: +r.t || 0, c: +r.c || 0, f: +r.f || 0, dauer: +z.dauer || 0, zs: z.zs || null, ort: z.ort || '', ab: !!(z.abgebrochen || (r && r.ab)) };
  }
  function teilPasst(teil, x) {
    if (!teil) return (x.c + x.f > 0 || x.dauer > 0) && x.ort !== 'werkstatt';
    const p = String(teil).split(':');
    if (p[0] === 'ort') return x.ort === p[1];
    if (p[0] !== 'b' || !x.zs || String(x.zs.b) !== p[1]) return false;
    if (p[2] === 'd') return !!x.zs.d;
    if (p[2]) return +x.zs.s === +p[2];
    return true;
  }
  const passt = (a, x) => x.g === a.spiel && !x.ab && /* abgebrochene Runden zählen nie (30.12.2026) */ x.t >= (a.at || 0) && (!a.bis || x.t <= a.bis) && teilPasst(a.teil || '', x);
  /* Stand eines Auftrags für ein Kind. liste = normalisierte Runden (normal), hand = von Hand erledigt. */
  function stand(a, liste, hand) {
    if (a.einheit === 'hinweis') return { a, hinweis: true, offen: false, fertig: false };
    const rs = (liste || []).filter(x => passt(a, x)), min = a.einheit === 'minuten';
    const n = min ? Math.floor(rs.reduce((s, x) => s + x.dauer, 0) / 60) : rs.length, soll = Math.max(1, +a.anzahl || 1);
    const c = rs.reduce((s, x) => s + x.c, 0), f = rs.reduce((s, x) => s + x.f, 0), q = c + f ? Math.round(c / (c + f) * 100) : null;
    const quoteOk = !a.quote || (q != null && q >= a.quote), grenzeN = soll * (+a.grenze >= 2 ? +a.grenze : 2);
    const grund = hand ? 'hand' : n >= soll && quoteOk ? 'ziel' : n >= grenzeN ? 'grenze' : '';
    const fertig = !!grund, abgelaufen = !fertig && !!a.bis && Date.now() > a.bis;
    const anteil = fertig ? 1 : Math.min(n >= soll ? 0.95 : 1, n / soll);
    return { a, n, soll, q, quoteOk, grund, fertig, abgelaufen, offen: !fertig && !abgelaufen, anteil, rest: Math.max(0, soll - n), runden: rs.length, zuletzt: rs.reduce((m, x) => Math.max(m, x.t), 0) };
  }
  const menge = (n, einheit) => einheit === 'minuten' ? n + (n === 1 ? ' Minute' : ' Minuten') : n + (n === 1 ? ' Runde' : ' Runden');
  /* Kurzer Text für Kinder: „Noch 2 Runden“ */
  function restText(s) {
    if (s.hinweis) return '';
    if (s.fertig) return 'Geschafft!';
    if (s.abgelaufen) return 'Vorbei';
    if (s.n >= s.soll && !s.quoteOk) return 'Rechne noch genauer!';
    return 'Noch ' + menge(s.rest, s.a.einheit);
  }
  function teilText(teil, spielDef) {
    if (!teil) return '';
    const p = String(teil).split(':');
    if (p[0] === 'ort') { const o = ((spielDef && spielDef.auftragOrte) || []).find(x => x.k === p[1]); return o ? o.kurz || o.t : p[1]; }
    const B = ((spielDef && spielDef.auftragBereiche) || []).find(x => String(x.id) === p[1]), ein = ((spielDef && spielDef.auftragBereiche) || []).length === 1;
    const bn = B && !ein ? B.name : '';
    if (p[2] === 'd') return (bn ? bn + ' · ' : '') + 'deine Stufe';
    if (p[2]) return (bn ? bn + ' · ' : '') + 'Stufe ' + p[2] + (B && B.stufen && B.stufen[+p[2] - 1] ? ' (' + B.stufen[+p[2] - 1] + ')' : '');
    return bn || 'jede Stufe';
  }
  /* Auswahl „Was genau?“ für das Formular der Lehrkraft */
  function teile(spielDef) {
    const l = [{ k: '', t: 'Egal, jede Runde zählt' }], B = (spielDef && spielDef.auftragBereiche) || [];
    B.forEach(b => {
      const vor = B.length > 1 ? b.name + ' · ' : '';
      l.push({ k: 'b:' + b.id + ':d', t: vor + 'deine Stufe' });
      if (B.length > 1) l.push({ k: 'b:' + b.id, t: vor + 'jede Stufe' });
      else (b.stufen || []).forEach((n, i) => l.push({ k: 'b:' + b.id + ':' + (i + 1), t: 'Stufe ' + (i + 1) + ' · ' + n }));
    });
    ((spielDef && spielDef.auftragOrte) || []).forEach(o => l.push({ k: 'ort:' + o.k, t: o.t }));
    return l;
  }
  /* Welche Aufträge ein Kind hat (Lehrkraft-Seite): Klasse oder Gruppe mit dem Kind, Spiel freigeschaltet */
  const fuerKind = (liste, code, spiele) => (liste || []).filter(a => istNeu(a) && (!Array.isArray(a.kinder) || a.kinder.includes(code)) && (!spiele || spiele.includes(a.spiel)));
  /* Was das Kind in cmds/<Code>/pf/auftraege bekommt */
  const fuerPf = (a, code) => ({ id: a.id, spiel: a.spiel, text: a.text || '', at: a.at || 0, teil: a.teil || '', einheit: a.einheit || 'runden', anzahl: +a.anzahl || 0,
    quote: +a.quote || 0, grenze: +a.grenze || 2, bis: +a.bis || 0, sperre: a.sperre !== false, hand: !!(a.erledigt && a.erledigt[code]) });

  /* ---------- Gerät des Kindes ---------- */
  const pfLesen = code => { const v = json(ls.get(PF(code)), null); return Array.isArray(v) ? v : null; };
  const pfMerken = (code, l) => { if (code && Array.isArray(l)) ls.set(PF(code), JSON.stringify(l)); };
  const logLesen = code => { const v = json(ls.get(LOG(code)), []); return Array.isArray(v) ? v : []; };
  function logMerken(code, r) {
    const x = normal(r); if (!code || !x.t) return;
    const l = logLesen(code).filter(y => !(y.g === x.g && y.t === x.t)); l.push(x);
    const seit = Date.now() - 120 * 86400000; ls.set(LOG(code), JSON.stringify(l.filter(y => y.t >= seit).slice(-400)));
  }
  /* Runden aus act (Cloud) und vom Gerät zusammen, je (Spiel, Zeit) einmal */
  function zusammen(code, act) {
    const m = new Map();
    Object.values(act || {}).forEach(r => { if (r && r.t) { const x = normal(r); m.set(x.g + '|' + x.t, x); } });
    logLesen(code).forEach(x => { const k = x.g + '|' + x.t; if (!m.has(k)) m.set(k, x); });
    return Array.from(m.values());
  }
  async function actLesen(code, liste) {
    const K = window.Kern; if (!K || !K.readActs || !liste || !liste.some(istOffenMoeglich)) return null;
    const seit = Math.min.apply(null, liste.map(a => +a.at || 0));
    try { return await K.readActs(code, seit); } catch (e) { return null; }
  }
  const istOffenMoeglich = a => a && a.einheit !== 'hinweis' && !a.hand && !(a.bis && Date.now() > a.bis);
  const staende = (pfListe, runden) => (pfListe || []).map(a => stand(a, runden, a.hand));
  /* Andere Spiele gesperrt? (offener Auftrag mit „Andere Spiele erst danach“, aber keiner für dieses Spiel) */
  function gesperrt(spiel, S) {
    const offen = (S || []).filter(s => s.offen);
    return offen.some(s => s.a.sperre) && !offen.some(s => s.a.spiel === spiel);
  }

  /* ---------- Im Spiel (vom Spielkern aufgerufen) ---------- */
  const SP = { spiel: '', code: '', act: null, basis: '../', name: '' };
  function imSpiel(o) { Object.assign(SP, o || {}); }
  async function nachricht(cmd) {   // nach dem Lesen von cmds/<Code>
    if (!SP.code) return;
    const l = cmd && cmd.pf && Array.isArray(cmd.pf.auftraege) ? cmd.pf.auftraege : cmd && cmd.pf ? [] : null;
    if (l) pfMerken(SP.code, l);
    const pf = pfLesen(SP.code); if (!pf || !pf.length) return;
    SP.act = await actLesen(SP.code, pf);
    if (window.ZTest && ZTest.an && ZTest.an(SP.code)) return;
    if (gesperrt(SP.spiel, staende(pf, zusammen(SP.code, SP.act)))) sperreZeigen();
  }
  /* Nach einer Runde: zählen und der Endseite melden. r = Runde { g, t, c, f, z } */
  function nachRunde(r) {
    if (!SP.code || !r) return null;
    const pf = (pfLesen(SP.code) || []).filter(a => a.spiel === SP.spiel && a.einheit !== 'hinweis');
    const vorher = staende(pf, zusammen(SP.code, SP.act));
    logMerken(SP.code, r);
    if (!pf.length) return null;
    const alle = pfLesen(SP.code) || [], runden = zusammen(SP.code, SP.act), nachher = staende(pf, runden), x = normal(r);
    let info = null;
    nachher.forEach((s, i) => {
      if (info || !vorher[i].offen || !passt(s.a, x)) return;
      const restOffen = staende(alle, runden).filter(t => t.offen).length;
      info = { zaehlt: true, text: s.a.text, n: s.n, soll: s.soll, einheit: s.a.einheit, anteil: s.anteil, fertigJetzt: s.fertig, alleFertig: s.fertig && !restOffen, rest: restText(s), basis: SP.basis };
    });
    if (!info && vorher.some(s => s.offen)) info = { zaehlt: false };
    if (info && window.ZEndseite && ZEndseite.auftrag) ZEndseite.auftrag(info);
    return info;
  }
  function sperreZeigen() {
    if (document.getElementById('zauf-sperre')) return;
    const d = document.createElement('div'); d.id = 'zauf-sperre';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'zauf-t');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(155deg,#ffe9d2,#e6f1ff 52%,#efe3ff);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    d.innerHTML = '<div style="max-width:420px;width:100%;background:#fff;border-radius:28px;padding:28px 22px;text-align:center;box-shadow:0 18px 50px rgba(30,40,80,.18);color:#1f2937">'
      + '<div style="font-size:48px" aria-hidden="true">📋</div><h1 id="zauf-t" style="margin:6px 0 8px;font-size:26px">Erst deine Aufgaben!</h1>'
      + '<p style="margin:0 0 20px;font-size:18px;line-height:1.4">Danach darfst du hier spielen.</p>'
      + '<a href="' + SP.basis + 'plattform.html#/kind" style="display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:16px;background:linear-gradient(90deg,#2563eb,#7c3aed);color:#fff;font-size:19px;font-weight:750;text-decoration:none">Zu meinen Aufgaben</a></div>';
    document.body.appendChild(d);
  }

  window.ZAuftrag = { version: '1.0.0', istNeu, normal, passt, stand, staende, menge, restText, teilText, teile, fuerKind, fuerPf, gesperrt,
    pfLesen, pfMerken, logLesen, logMerken, zusammen, actLesen, imSpiel, nachricht, nachRunde };
})();
