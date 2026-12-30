/* =========================================================================
   Lernplattform – Lernstand eines Kindes je Spiel
   Trennt bewusst zwei Dinge:
     Spielfortschritt  = wie weit das Kind im Spiel gekommen ist (Inseln, Stufen, geübte Bereiche)
     Lernerfolg        = wie sicher es die Inhalte beherrscht (aus den beantworteten Aufgaben)
   Nur echte Daten: sync/<Code>/games/<Spiel> (vom Spiel gemeldet) und act/<Code> (Runden der Spiele).
   Keine Aussage ohne genug Daten:
     – Kontospiel/Zehnerübergang: Urteil über einen Bereich erst ab MIN = 10 Aufgaben.
     – MuDiverse: Einteilung je Aufgabe kommt vom Spiel (lsFact). „Stärke“ erst, wenn mindestens
       75 % ALLER Aufgaben der Reihe sicher sind und keine wackelt; „üben“ ab 2 Aufgaben mit Schwierigkeiten,
       die zugleich mindestens 30 % der bearbeiteten sind (jede Aufgabe gehört zu zwei Reihen); unter 3 bearbeiteten = offen.
     – Förderhinweise mit denselben Schwellen wie die Auswertungen der Spiele
       (Kontospiel: Aufgabentyp ab 2 Fehlern und 30 %, typische Fehler ab 2×;
        Zehnerübergang: Strategieschritt ab 2 Aufgaben und 20 %, typische Fehler ab 2×).
     – Verlauf: Trefferquote nur für Wochen mit mindestens 20 Antworten, Trend erst ab zwei solchen Wochen
       und nur, wenn sich die Quote um mindestens 10 Prozentpunkte ändert.
   ========================================================================= */
(function () {
  'use strict';
  const DAY = 86400000, WOCHE = 7 * DAY, WOCHEN = 8, MIN = 10, MIN_WOCHE = 20;
  const pct = x => Math.round(x * 100) + ' %';
  const summe = a => a.reduce((x, y) => x + (+y || 0), 0);

  /* ---------- Verlauf: Trefferquote je Woche (rückwärts ab heute, 7-Tage-Fenster) ---------- */
  function verlauf(runden, extra) {
    const jetzt = Date.now(), w = [];
    for (let i = WOCHEN - 1; i >= 0; i--) w.push({ bis: jetzt - i * WOCHE, runden: 0, c: 0, f: 0, neu: 0 });
    runden.forEach(r => {
      const k = Math.floor((jetzt - (r.t || 0)) / WOCHE); if (k < 0 || k >= WOCHEN) return;
      const x = w[WOCHEN - 1 - k]; x.runden++; x.c += +r.c || 0; x.f += +r.f || 0; x.neu += +r.n || 0;
    });
    w.forEach(x => { const a = x.c + x.f; x.quote = a >= MIN_WOCHE ? x.c / a : null; });
    const mit = w.filter(x => x.quote != null), saetze = [];
    if (mit.length >= 2) {
      const a = mit[0], b = mit[mit.length - 1], d = Math.round((b.quote - a.quote) * 100);
      saetze.push(Math.abs(d) >= 10 ? 'Trefferquote ' + (d > 0 ? 'gestiegen' : 'gesunken') + ': ' + pct(a.quote) + ' → ' + pct(b.quote) : 'Trefferquote stabil bei etwa ' + pct(b.quote));
    } else if (summe(w.map(x => x.runden))) saetze.push('Für einen Trend braucht es mindestens zwei Wochen mit je ' + MIN_WOCHE + ' Antworten.');
    if (extra) saetze.push(extra);
    return { wochen: w, satz: saetze.join(' · '), leer: !summe(w.map(x => x.runden)) };
  }

  /* ---------- MuDiverse: Daten und Einteilung kommen aus dem Spiel (sync…ls, sync…pos) ---------- */
  // Monster-Spiele: gleiche Auswertung, eigene Kennung und Namen (MuDi = Einmaleins-Reihen, PluMi = Aufgabentypen)
  const MUDI = { id: 'mudi-arena', reihe: (n, ls) => n + 'er-Reihe', kurzReihe: (n, ls) => n + 'er', sw: x => Math.max(x[0], x[1]) + ' · ' + Math.min(x[0], x[1]), name: 'MuDiverse', alt: true };
  const PLUMI = { id: 'plumi-arena', reihe: (n, ls) => (ls.rn && ls.rn[n]) || 'Aufgabentyp ' + n, kurzReihe: (n, ls) => (ls.rn && ls.rn[n]) || 'Typ ' + n, sw: x => String(x), name: 'PluMiverse', alt: false };
  const monsterRunden = (d, M) => d.acts.filter(r => M.alt ? (r.g || M.id) === M.id : r.g === M.id);
  function monster(d, M) {
    M = M || MUDI;
    const g = d.sync[M.id] || null, st = M.alt ? d.monster || null : null;
    const ls = (g && g.ls) || (st && st.ls) || null, pos = (g && g.pos) || (st && st.pos) || null;
    const runden = monsterRunden(d, M);
    const gespielt = (g && +g.rounds > 0) || runden.length || (st && st.latest && +st.latest.rounds > 0);
    if (!gespielt) return null;
    const neu4 = summe(runden.filter(r => Date.now() - r.t < 28 * DAY).map(r => r.n));
    const vl = verlauf(runden, neu4 ? neu4 + (neu4 === 1 ? ' Aufgabe' : ' Aufgaben') + ' in den letzten 4 Wochen neu sicher geworden' : '');
    if (!ls) return { ohne: 'Der genaue Lernstand erscheint, sobald das Kind mit der aktuellen Version des ' + (M.alt ? 'MuDiverse' : M.name) + ' spielt.', verlauf: vl };
    const quelle = !(g && g.ls) ? 'Stand aus der Klassenliste – wird genauer, sobald das Kind wieder spielt.' : '';
    // Spielfortschritt
    const wd = ls.wd || [], ok = summe(wd.map(x => x[0])), alle = summe(wd.map(x => x[2]));
    const fertig = wd.map((x, i) => x[2] && x[0] === x[2] ? i : -1).filter(i => i >= 0);
    const fortschritt = {
      wert: pos ? (pos.all ? 'Alle Welten geschafft' : 'Welt ' + pos.w + ' von ' + pos.wn) : ok + ' Inseln',
      anteil: alle ? ok / alle : null, text: alle ? ok + ' von ' + alle + ' Inseln geschafft' : '',
      aktuell: pos && !pos.all ? pos.wt + ' (' + pos.lt + '), Insel ' + pos.i + ' von ' + pos.n + ': ' + pos.il : '',
      abgeschlossen: fertig.map(i => ls.wt[i] + ' – ' + ls.lt[i] + (wd[i][1] === wd[i][2] ? ' (alle Inseln mit 3 Sternen)' : '')),
      offen: wd.map((x, i) => x[0] === 0 ? ls.wt[i] + ' – ' + ls.lt[i] : null).filter(Boolean)
    };
    // Lernerfolg (alle 4 Zustände je Aufgabe vom Spiel)
    const a = ls.a || [0, 0, 0, 0], tot = summe(a), bearb = a[1] + a[2] + a[3];
    const lernerfolg = {
      wert: a[3] + ' von ' + tot + ' Aufgaben sicher', anteil: tot ? a[3] / tot : null,
      text: bearb ? bearb + ' Aufgaben bearbeitet, davon ' + pct(a[3] / bearb) + ' sicher' + (a[1] ? ' und ' + a[1] + ' mit Schwierigkeiten' : '') : 'Noch keine Aufgabe bearbeitet.'
    };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    Object.keys(ls.r || {}).map(Number).sort((x, y) => x - y).forEach(n => {
      const c = ls.r[n], t = summe(c), p = c[1] + c[2] + c[3], name = M.reihe(n, ls);
      // Jede Aufgabe gehört zu zwei Reihen (7 · 8 auch zur 8er-Reihe). Deshalb erst ab 30 % wackeligen Aufgaben „üben“.
      if (p < 3) offen.push({ t: name, s: p ? 'erst ' + p + ' Aufgaben bearbeitet' : 'noch nicht bearbeitet' });
      else if (c[1] >= 2 && c[1] / p >= 0.3) ueben.push({ t: name, s: c[1] + ' von ' + t + ' Aufgaben mit Schwierigkeiten' });
      else if (!c[1] && t && c[3] / t >= 0.75) staerken.push({ t: name, s: c[3] + ' von ' + t + ' sicher' });
      else inArbeit.push({ t: name, s: c[3] + ' von ' + t + ' sicher' + (c[1] ? ', ' + c[1] + ' wackeln' : '') });
    });
    // Trefferquote nach Aufgabenart (Welt = Lernbereich) aus den Runden, erst ab 40 Antworten
    const arten = [];
    (ls.wid || []).forEach((wid, i) => { const rs = runden.filter(r => r.w === wid), c = summe(rs.map(r => r.c)), f = summe(rs.map(r => r.f));
      if (c + f >= 4 * MIN) arten.push({ t: ls.lt[i], q: c / (c + f), n: c + f }); });
    arten.forEach(x => { if (x.q < 0.7) ueben.push({ t: x.t, s: pct(x.q) + ' richtig (' + x.n + ' Antworten)' }); else if (x.q >= 0.9) staerken.push({ t: x.t, s: pct(x.q) + ' richtig (' + x.n + ' Antworten)' }); });
    if (Array.isArray(ls.sw) && ls.sw.length) ueben.unshift({ t: 'Schwierige Aufgaben', s: ls.sw.map(M.sw).join(', '), aufg: true });
    let hinweis = '';
    if (fortschritt.anteil != null && fortschritt.anteil >= 0.25 && bearb >= 20 && a[3] / bearb < 0.5)
      hinweis = 'Im Spiel schon weit (' + ok + ' Inseln), aber erst ' + pct(a[3] / bearb) + ' der bearbeiteten Aufgaben sind sicher. Inseln schafft man auch mit wackeligen Aufgaben.';
    const grund = (g && g.ta ? g.ta + ' Antworten insgesamt' : '') + (runden.length ? (g && g.ta ? ', ' : '') + runden.length + ' Runden im letzten Jahr' : '');
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: vl, hinweis, quelle,
      grundlage: grund, legende: '„Sicher“ heißt im ' + M.name + ': zuletzt mehrmals schnell und richtig gelöst.' };
  }

  /* ---------- Kontospiel (Partien aus act, Einteilung wie in kontospiel/lehrkraft.html) ---------- */
  const KS_STUFEN = ['', 'Mit Sicherheitsnetz', 'Karten allein legen', 'Rechnen und prüfen', 'Kopfrechnen'], KS_ZIEL = 7;
  const KS_FAELLE = [['++', 'Guthaben dazunehmen + (+)'], ['+-', 'Schulden dazunehmen + (−)'], ['-+', 'Guthaben abgeben − (+)'], ['--', 'Schulden abgeben − (−)']];
  const KS_FEHLER = { vz: 'Vorzeichen des Ergebnisses', richtung: 'Rechenrichtung verwechselt', betraege: 'Nur mit Beträgen gerechnet', zaehlen: 'Verzählt sich um 1', aktion: 'Nehmen und Abgeben verwechselt', farbe: 'Kartenfarbe verwechselt', nullpaar: 'Null-Paare zur falschen Zeit' };
  function kontospiel(d) {
    const ps = d.acts.filter(r => r.g === 'kontospiel').sort((a, b) => b.t - a.t);
    if (!ps.length) return null;
    const best = {}, gespielt = {}, bereit = {};
    // Punkte ab Kontospiel 1.8.0 (vorher Sterne); „bereit“ = ≥ 7 Punkte und ≤ 3 Runden mit Hilfe
    const pkt = z => +(z.punkte != null ? z.punkte : z.sterne) || 0, ok = z => z.bereit != null ? !!z.bereit : z.punkte != null ? z.punkte >= KS_ZIEL && (+z.hilfe || 0) <= 3 : (+z.sterne || 0) >= KS_ZIEL;
    ps.forEach(r => { const z = r.z || {}, s = +z.stufe || 0; if (!s) return; gespielt[s] = (gespielt[s] || 0) + 1; if (!z.abgebrochen) { best[s] = Math.max(best[s] || 0, pkt(z)); if (ok(z)) bereit[s] = true; } });
    const aktuell = +(ps[0].z || {}).stufe || 0, geschafft = [1, 2, 3, 4].filter(s => bereit[s]);
    const fortschritt = {
      wert: 'Stufe ' + aktuell + ' von 4', anteil: geschafft.length / 4, text: geschafft.length + ' von 4 Stufen geschafft (ab ' + KS_ZIEL + ' Punkten, höchstens 3 Runden mit Hilfe)',
      aktuell: 'Stufe ' + aktuell + ' „' + (KS_STUFEN[aktuell] || '') + '“' + (best[aktuell] != null ? ', Bestwert ' + best[aktuell] + ' Punkte' : ''),
      abgeschlossen: geschafft.map(s => 'Stufe ' + s + ' „' + KS_STUFEN[s] + '“ (' + best[s] + ' Punkte)'),
      offen: [1, 2, 3, 4].filter(s => !geschafft.includes(s)).map(s => 'Stufe ' + s + ' „' + KS_STUFEN[s] + '“' + (gespielt[s] ? ' – Bestwert ' + (best[s] || 0) + ' Punkte, Ziel ' + KS_ZIEL + ' Punkte mit wenig Hilfe' : ' – noch nicht gespielt'))
    };
    // Aufgaben: richtig = beim ersten Versuch richtig und ohne Hilfe
    let auf = 0, gut = 0; const fall = {}, fallF = {}, fallG = {}, rfA = {}, kf = {};
    ps.forEach(r => { const z = r.z || {}, s = +z.stufe || 0; (z.liste || []).forEach(t => {
      const fa = t.o + (t.n > 0 ? '+' : '-'), falsch = !t.ok || (t.v || 1) > 1, ok = !falsch && !t.h;
      auf++; if (ok) gut++;
      fall[fa] = (fall[fa] || 0) + 1; if (falsch) fallF[fa] = (fallF[fa] || 0) + 1;
      if (ok && s >= 2) fallG[fa] = (fallG[fa] || 0) + 1;   // Stärke nur aus eigenständigen Stufen (ab Stufe 2)
      fallG['n' + fa] = (fallG['n' + fa] || 0) + (s >= 2 ? 1 : 0);
      Array.from(new Set(t.d || [])).forEach(x => { rfA[x] = (rfA[x] || 0) + 1; });
      Object.entries(t.k || {}).forEach(([x, n]) => { kf[x] = (kf[x] || 0) + (+n || 0); });
    }); });
    const lernerfolg = { wert: auf ? pct(gut / auf) + ' ohne Fehler und Hilfe' : '–', anteil: auf ? gut / auf : null, text: auf + ' Aufgaben in ' + ps.length + ' Partien' };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    KS_FAELLE.forEach(([k, name]) => {
      const m = fall[k] || 0, n = fallF[k] || 0, mE = fallG['n' + k] || 0, g2 = fallG[k] || 0;
      if (n >= 2 && n / m >= 0.3) ueben.push({ t: name, s: n + ' von ' + m + ' falsch' });
      else if (mE >= MIN && g2 / mE >= 0.9) staerken.push({ t: name, s: g2 + ' von ' + mE + ' ohne Fehler (ab Stufe 2)' });
      else if (m < MIN) offen.push({ t: name, s: m ? 'erst ' + m + ' Aufgaben – zu wenig für eine Aussage' : 'noch nicht geübt' });
      else inArbeit.push({ t: name, s: (m - n) + ' von ' + m + ' richtig' });
    });
    ['vz', 'richtung', 'betraege', 'zaehlen'].forEach(x => { if ((rfA[x] || 0) >= 2) ueben.push({ t: KS_FEHLER[x], s: rfA[x] + '× aufgetreten', typ: true }); });
    ['aktion', 'farbe', 'nullpaar'].forEach(x => { if ((kf[x] || 0) >= 2) ueben.push({ t: KS_FEHLER[x], s: kf[x] + '× aufgetreten', typ: true }); });
    let hinweis = '';
    if (aktuell >= 3 && auf >= MIN && gut / auf < 0.6) hinweis = 'Spielt schon Stufe ' + aktuell + ', löst aber erst ' + pct(gut / auf) + ' der Aufgaben ohne Fehler und Hilfe.';
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: verlauf(ps), hinweis, grundlage: auf + ' Aufgaben aus ' + ps.length + ' Partien',
      legende: 'Ohne Fehler = beim ersten Versuch richtig und ohne Hilfe. Stufe 1 hilft stark und zählt deshalb nicht für Stärken.' };
  }

  /* ---------- Vorzeichen-Labor (Runden aus act, Einteilung wie in vorzeichen-labor/lehrkraft.html) ---------- */
  const RL_STUFEN = ['', 'Mit Sicherheitsnetz', 'Selbst einstellen', 'Rechnen und prüfen', 'Ohne Monster', 'Drei Zahlen'], RL_ZIEL = 7;
  const RL_FAELLE = [['pp', 'Plus mal Plus (+) · (+)'], ['np', 'Minus mal Plus (−) · (+)'], ['pn', 'Plus mal Minus (+) · (−)'], ['nn', 'Minus mal Minus (−) · (−)']];
  const RL_FEHLER = { vz: 'Vorzeichen des Ergebnisses', add: 'Plus statt mal gerechnet', eins: 'Einmaleins (Vorzeichen richtig, Zahl falsch)', beides: 'Vorzeichen und Zahl falsch', blick: 'Blickrichtung falsch eingestellt', lauf: 'Laufrichtung falsch eingestellt', zahl: 'Sprunglänge oder Anzahl falsch eingestellt' };
  function vorzeichenLabor(d) {
    const rs = d.acts.filter(r => r.g === 'vorzeichen-labor').sort((a, b) => b.t - a.t);
    if (!rs.length) return null;
    const best = {}, gespielt = {}, bereit = {};
    // „bereit“ = ≥ 7 Punkte und ≤ 3 Aufgaben mit Hilfe (wie im Spiel)
    const ok = z => z.bereit != null ? !!z.bereit : (+z.punkte || 0) >= RL_ZIEL && (+z.hilfe || 0) <= 3;
    rs.forEach(r => { const z = r.z || {}, s = +z.stufe || 0; if (!s) return; gespielt[s] = (gespielt[s] || 0) + 1; if (!z.abgebrochen) { best[s] = Math.max(best[s] || 0, +z.punkte || 0); if (ok(z)) bereit[s] = true; } });
    const aktuell = +(rs[0].z || {}).stufe || 0, geschafft = [1, 2, 3, 4, 5].filter(s => bereit[s]);
    const fortschritt = {
      wert: 'Stufe ' + aktuell + ' von 5', anteil: geschafft.length / 5, text: geschafft.length + ' von 5 Stufen geschafft (ab ' + RL_ZIEL + ' Punkten, höchstens 3 Aufgaben mit Hilfe)',
      aktuell: 'Stufe ' + aktuell + ' „' + (RL_STUFEN[aktuell] || '') + '“' + (best[aktuell] != null ? ', Bestwert ' + best[aktuell] + ' Punkte' : ''),
      abgeschlossen: geschafft.map(s => 'Stufe ' + s + ' „' + RL_STUFEN[s] + '“ (' + best[s] + ' Punkte)'),
      offen: [1, 2, 3, 4, 5].filter(s => !geschafft.includes(s)).map(s => 'Stufe ' + s + ' „' + RL_STUFEN[s] + '“' + (gespielt[s] ? ' – Bestwert ' + (best[s] || 0) + ' Punkte, Ziel ' + RL_ZIEL + ' Punkte mit wenig Hilfe' : ' – noch nicht gespielt'))
    };
    // Aufgaben: ohne Fehler = beim ersten Versuch richtig und ohne Hilfe
    let auf = 0, gut = 0; const fall = {}, fallF = {}, fallG = {}, fA = {};
    rs.forEach(r => { const z = r.z || {}, s = +z.stufe || 0; (z.liste || []).forEach(t => {
      const fa = (t.a < 0 ? 'n' : 'p') + (t.b < 0 ? 'n' : 'p'), falsch = !t.ok || (t.v || 1) > 1, ok = !falsch && !t.h;
      auf++; if (ok) gut++;
      if (t.c == null) {   // Stufe 5 (drei Zahlen, ab 3.5.0) nicht in die vier Aufgabentypen
      fall[fa] = (fall[fa] || 0) + 1; if (falsch) fallF[fa] = (fallF[fa] || 0) + 1;
      if (ok && s >= 2) fallG[fa] = (fallG[fa] || 0) + 1;   // Stärke nur aus eigenständigen Stufen (ab Stufe 2)
      fallG['n' + fa] = (fallG['n' + fa] || 0) + (s >= 2 ? 1 : 0);
      }
      Array.from(new Set((t.d || []).concat(Object.keys(t.k || {})))).forEach(x => { fA[x] = (fA[x] || 0) + 1; });
    }); });
    const lernerfolg = { wert: auf ? pct(gut / auf) + ' ohne Fehler und Hilfe' : '–', anteil: auf ? gut / auf : null, text: auf + ' Aufgaben in ' + rs.length + ' Runden' };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    RL_FAELLE.forEach(([k, name]) => {
      const m = fall[k] || 0, n = fallF[k] || 0, mE = fallG['n' + k] || 0, g2 = fallG[k] || 0;
      if (n >= 2 && n / m >= 0.3) ueben.push({ t: name, s: n + ' von ' + m + ' falsch' });
      else if (mE >= MIN && g2 / mE >= 0.9) staerken.push({ t: name, s: g2 + ' von ' + mE + ' ohne Fehler (ab Stufe 2)' });
      else if (m < MIN) offen.push({ t: name, s: m ? 'erst ' + m + ' Aufgaben – zu wenig für eine Aussage' : 'noch nicht geübt' });
      else inArbeit.push({ t: name, s: (m - n) + ' von ' + m + ' richtig' });
    });
    Object.keys(RL_FEHLER).forEach(x => { if ((fA[x] || 0) >= 2) ueben.push({ t: RL_FEHLER[x], s: 'bei ' + fA[x] + ' Aufgaben', typ: true }); });
    let hinweis = '';
    if (aktuell >= 3 && auf >= MIN && gut / auf < 0.6) hinweis = 'Spielt schon Stufe ' + aktuell + ', löst aber erst ' + pct(gut / auf) + ' der Aufgaben ohne Fehler und Hilfe.';
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: verlauf(rs), hinweis, grundlage: auf + ' Aufgaben aus ' + rs.length + ' Runden',
      legende: 'Ohne Fehler = beim ersten Versuch richtig und ohne Hilfe. Stufe 1 hilft stark und zählt deshalb nicht für Stärken.' };
  }

  /* ---------- Zehnerübergang (Runden aus act, Einteilung wie in zehneruebergang/lehrkraft.html) ---------- */
  const UZ_BEREICHE = [['+', 20], ['-', 20], ['+', 100], ['-', 100], ['+', 1000], ['-', 1000]];
  const uzName = (op, zr) => (op === '+' ? 'Plus' : 'Minus') + ' bis ' + zr;
  const UZ_SCHRITTE = { zehn: 'Nachbarzehner finden', blau: 'Ergänzen bis zum Zehner', orange: 'Zerlegen der zweiten Zahl', teilen: 'Passend teilen', schritt1: 'Bis zum Zehner rechnen', schritt2: 'Vom Zehner aus weiterrechnen', ergebnis: 'Rechnet direkt und liegt oft falsch', direkt: 'Aufgaben ohne Zehnerübergang' };
  const UZ_DIAG = { zeichen: 'Plus und Minus verwechselt', einer: 'Bei Minus die Einer vertauscht', zehner: 'Zehner beim Übergang nicht verändert', zaehlen: 'Verzählt sich um 1' };
  function zehner(d) {
    const rs = d.acts.filter(r => r.g === 'rechentrainer' && r.z).sort((a, b) => b.t - a.t);
    if (!rs.length) return null;
    const B = {}, frei = {}; let auf = 0, gut = 0; const sfA = {}, tf = {};
    rs.forEach(r => { const z = r.z, zr = +z.zahlenraum || 0;
      Object.entries(z.typischeFehler || {}).forEach(([k, n]) => { tf[k] = (tf[k] || 0) + (+n || 0); });
      (z.liste || []).forEach(t => {
        const key = (t.k === '+' ? '+' : '-') + zr, b = B[key] = B[key] || { m: 0, ok: 0 }, ok = !t.fehler && !t.hilfe;
        b.m++; if (ok) b.ok++; auf++; if (ok) gut++;
        if (z.version === 'frei') frei[key] = (frei[key] || 0) + 1;
        Object.entries(t.sf || {}).forEach(([k, n]) => { if (n > 0) sfA[k] = (sfA[k] || 0) + 1; });
      }); });
    const z0 = rs[0].z, geuebt = UZ_BEREICHE.filter(([o, zr]) => B[o + zr]);
    const fortschritt = {
      wert: geuebt.length + ' von ' + UZ_BEREICHE.length + ' Bereichen geübt', anteil: geuebt.length / UZ_BEREICHE.length,
      text: 'Version: ' + (z0.version === 'frei' ? 'frei rechnen' : 'geführt mit Strategie'),
      aktuell: ({ plus: 'Plus', minus: 'Minus', gemischt: 'Plus und Minus' }[z0.rechenart] || '–') + ' bis ' + z0.zahlenraum + ', ' + (z0.version === 'frei' ? 'frei' : 'geführt'),
      abgeschlossen: UZ_BEREICHE.filter(([o, zr]) => (frei[o + zr] || 0) >= MIN).map(([o, zr]) => uzName(o, zr) + ' – schon frei gerechnet'),
      offen: UZ_BEREICHE.filter(([o, zr]) => !B[o + zr]).map(([o, zr]) => uzName(o, zr) + ' – noch nicht geübt')
    };
    const lernerfolg = { wert: pct(gut / auf) + ' ohne Fehler und Hilfe', anteil: gut / auf, text: auf + ' Aufgaben in ' + rs.length + ' Runden' };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    UZ_BEREICHE.forEach(([o, zr]) => { const b = B[o + zr]; if (!b) return; const name = uzName(o, zr), q = b.ok / b.m;
      if (b.m < MIN) offen.push({ t: name, s: 'erst ' + b.m + ' Aufgaben – zu wenig für eine Aussage' });
      else if (q >= 0.9) staerken.push({ t: name, s: b.ok + ' von ' + b.m + ' ohne Fehler' });
      else if (q < 0.7) ueben.push({ t: name, s: 'nur ' + b.ok + ' von ' + b.m + ' ohne Fehler' });
      else inArbeit.push({ t: name, s: b.ok + ' von ' + b.m + ' ohne Fehler' }); });
    Object.keys(UZ_SCHRITTE).forEach(k => { const n = sfA[k] || 0; if (n >= 2 && n / auf >= 0.2) ueben.push({ t: UZ_SCHRITTE[k], s: 'bei ' + n + ' von ' + auf + ' Aufgaben', typ: true }); });
    Object.keys(UZ_DIAG).forEach(k => { if ((tf[k] || 0) >= 2) ueben.push({ t: UZ_DIAG[k], s: tf[k] + '× aufgetreten', typ: true }); });
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: verlauf(rs), hinweis: '', grundlage: auf + ' Aufgaben aus ' + rs.length + ' Runden',
      legende: 'Ohne Fehler = ohne falsche Eingabe und ohne Hilfe gelöst.' };
  }

  /* ---------- andere Spiele: nur Verlauf und Runden ---------- */
  function allgemein(d, id) {
    const rs = d.acts.filter(r => r.g === id); if (!rs.length) return null;
    const c = summe(rs.map(r => r.c)), f = summe(rs.map(r => r.f));
    return { fortschritt: null, lernerfolg: c + f ? { wert: pct(c / (c + f)) + ' richtig', anteil: c / (c + f), text: (c + f) + ' Antworten' } : null,
      staerken: [], ueben: [], offen: [], inArbeit: [], verlauf: verlauf(rs), grundlage: rs.length + ' Runden', legende: 'Für dieses Spiel gibt es noch keine genaue Lernstand-Auswertung.' };
  }

  /* ---------- Prozent-Laden (Runden aus act, Einteilung wie in prozent-laden/lehrkraft.html; auswertung.js mit FAELLE, istBereit, STUFEN) ---------- */
  function prozentLaden(d, id = 'prozent-laden', BA = window.PLAuswertung) {
    const rs = d.acts.filter(r => r.g === id && !['laden', 'werkstatt'].includes((r.z || {}).ort)).sort((a, b) => b.t - a.t);   // Stufen nur aus Abteilungen
    if (!rs.length || !BA) return rs.length ? allgemein(d, id) : null;
    const ST = BA.STUFEN, ZIEL = BA.BEREIT, best = {}, gespielt = {}, bereit = {};
    rs.forEach(r => { const z = r.z || {}, s = +z.stufe || 0; if (!s) return; gespielt[s] = (gespielt[s] || 0) + 1; if (!z.abgebrochen) { best[s] = Math.max(best[s] || 0, +z.punkte || 0); if (BA.istBereit(z)) bereit[s] = true; } });
    const aktuell = +(rs[0].z || {}).stufe || 0, geschafft = [1, 2, 3, 4].filter(s => bereit[s]);
    const fortschritt = {
      wert: 'Stufe ' + aktuell + ' von 4', anteil: geschafft.length / 4, text: geschafft.length + ' von 4 Stufen geschafft (ab ' + ZIEL + ' Punkten, höchstens 3 Aufgaben mit Hilfe)',
      aktuell: 'Stufe ' + aktuell + ' „' + (ST[aktuell] || '') + '“' + (best[aktuell] != null ? ', Bestwert ' + best[aktuell] + ' Punkte' : ''),
      abgeschlossen: geschafft.map(s => 'Stufe ' + s + ' „' + ST[s] + '“ (' + best[s] + ' Punkte)'),
      offen: [1, 2, 3, 4].filter(s => !geschafft.includes(s)).map(s => 'Stufe ' + s + ' „' + ST[s] + '“' + (gespielt[s] ? ' – Bestwert ' + (best[s] || 0) + ' Punkte, Ziel ' + ZIEL + ' Punkte mit wenig Hilfe' : ' – noch nicht gespielt'))
    };
    // Aufgaben: ohne Fehler = beim ersten Versuch richtig und ohne Hilfe; Stärken nur ab Stufe 2
    let auf = 0, gut = 0; const fall = {}, fallF = {}, fallG = {}, fA = {};
    rs.forEach(r => { const z = r.z || {}, s = +z.stufe || 0; (z.liste || []).forEach(t => {
      const fa = BA.fall(t), falsch = !t.ok || (t.v || 1) > 1, ok = !falsch && !t.h;
      auf++; if (ok) gut++;
      fall[fa] = (fall[fa] || 0) + 1; if (falsch) fallF[fa] = (fallF[fa] || 0) + 1;
      if (ok && s >= 2) fallG[fa] = (fallG[fa] || 0) + 1;
      fallG['n' + fa] = (fallG['n' + fa] || 0) + (s >= 2 ? 1 : 0);
      Array.from(new Set((t.d || []).concat(Object.keys(t.k || {})))).forEach(x => { fA[x] = (fA[x] || 0) + 1; });
    }); });
    const lernerfolg = { wert: auf ? pct(gut / auf) + ' ohne Fehler und Hilfe' : '–', anteil: auf ? gut / auf : null, text: auf + ' Aufgaben in ' + rs.length + ' Runden' };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    BA.FAELLE.forEach(([k, name]) => {
      const m = fall[k] || 0, n = fallF[k] || 0, mE = fallG['n' + k] || 0, g2 = fallG[k] || 0;
      if (n >= 2 && n / m >= 0.3) ueben.push({ t: name, s: n + ' von ' + m + ' falsch' });
      else if (mE >= MIN && g2 / mE >= 0.9) staerken.push({ t: name, s: g2 + ' von ' + mE + ' ohne Fehler (ab Stufe 2)' });
      else if (m < MIN) offen.push({ t: name, s: m ? 'erst ' + m + ' Aufgaben – zu wenig für eine Aussage' : 'noch nicht geübt' });
      else inArbeit.push({ t: name, s: (m - n) + ' von ' + m + ' richtig' });
    });
    const FEHLER = Object.assign({}, BA.RECHEN, BA.EINSTELLEN);
    Object.keys(FEHLER).forEach(x => { if ((fA[x] || 0) >= 2) ueben.push({ t: FEHLER[x], s: 'bei ' + fA[x] + ' Aufgaben', typ: true }); });
    let hinweis = '';
    if (aktuell >= 3 && auf >= MIN && gut / auf < 0.6) hinweis = 'Spielt schon Stufe ' + aktuell + ', löst aber erst ' + pct(gut / auf) + ' der Aufgaben ohne Fehler und Hilfe.';
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: verlauf(rs), hinweis, grundlage: auf + ' Aufgaben aus ' + rs.length + ' Runden',
      legende: 'Ohne Fehler = beim ersten Versuch richtig und ohne Hilfe. Stufe 1 hilft stark und zählt deshalb nicht für Stärken.' };
  }

  /* ---------- Bruch-Pizzeria (Runden aus act, Regeln wie bruch-pizzeria/auswertung.js: Bereiche mit Stufen, Aufgabentypen) ---------- */
  function bruchPizzeria(d, id = 'bruch-pizzeria', BA = window.BPAuswertung) {
    const rs = d.acts.filter(r => r.g === id).sort((a, b) => b.t - a.t);
    if (!rs.length || !BA) return rs.length ? allgemein(d, id) : null;
    const a = BA.auswerten(rs), ZIEL = BA.BEREIT, l = a.letzte || { b: 0, s: 0 }, alle = [];
    (BA.BEREICH_IDS || [1, 2, 3, 4, 5]).forEach(b => BA.STUFEN[b].forEach((n, i) => alle.push({ b, s: i + 1, n })));
    const geschafft = alle.filter(x => a.bereit[x.b + '-' + x.s]);
    const fortschritt = {
      wert: geschafft.length + ' von ' + alle.length + ' Stufen', anteil: geschafft.length / alle.length, text: 'geschafft ab ' + ZIEL + ' Punkten, höchstens ' + BA.MAXHILFE + ' Aufgaben mit Hilfe',
      aktuell: l.b === 0 ? 'Pizzeria-Dienst (alte Version)' : 'Bereich ' + l.b + ' „' + (BA.BEREICHE[l.b] || '') + '“, Stufe ' + l.s + ' „' + BA.stufeName(l.b, l.s) + '“' + (a.best[l.b + '-' + l.s] != null ? ', Bestwert ' + a.best[l.b + '-' + l.s] + ' Punkte' : ''),
      abgeschlossen: geschafft.map(x => x.b + '.' + x.s + ' „' + x.n + '“ (' + a.best[x.b + '-' + x.s] + ' Punkte)'),
      offen: alle.filter(x => !a.bereit[x.b + '-' + x.s] && a.stufen[x.b + '-' + x.s]).map(x => x.b + '.' + x.s + ' „' + x.n + '“ – Bestwert ' + (a.best[x.b + '-' + x.s] || 0) + ' Punkte, Ziel ' + ZIEL + ' Punkte mit wenig Hilfe')
    };
    const lernerfolg = { wert: a.aufgaben ? pct(a.ohne / a.aufgaben) + ' ohne Fehler und Hilfe' : '–', anteil: a.aufgaben ? a.ohne / a.aufgaben : null, text: a.aufgaben + ' Aufgaben in ' + rs.length + ' Runden' };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    BA.FAELLE.forEach(([k, name]) => {
      const m = a.fall[k] || 0, n = a.fallF[k] || 0;
      if (!m) return;
      if (n >= 2 && n / m >= 0.3) ueben.push({ t: name, s: n + ' von ' + m + ' falsch' });
      else if (m >= MIN && (m - n) / m >= 0.9) staerken.push({ t: name, s: (m - n) + ' von ' + m + ' im ersten Versuch richtig' });
      else if (m < MIN) offen.push({ t: name, s: 'erst ' + m + ' Aufgaben – zu wenig für eine Aussage' });
      else inArbeit.push({ t: name, s: (m - n) + ' von ' + m + ' richtig' });
    });
    Object.keys(BA.FEHLER).forEach(x => { if (x !== 'beides' && (a.rfA[x] || 0) >= 2) ueben.push({ t: BA.FEHLER[x], s: 'bei ' + a.rfA[x] + ' Aufgaben', typ: true }); });
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: verlauf(rs), hinweis: '', grundlage: a.aufgaben + ' Aufgaben aus ' + rs.length + ' Runden',
      legende: 'Ohne Fehler = beim ersten Versuch richtig und ohne Hilfe. Aufgabentypen fassen die Aufgabenarten der sechs Bereiche zusammen; Runden aus Version 2 sind umgerechnet.' };
  }

  /* ---------- Würfelnetz-Falter (Regeln wie wuerfelnetz-falter/auswertung.js) ---------- */
  function wuerfelnetz(d) {
    const rs = d.acts.filter(r => r.g === 'wuerfelnetz').sort((a, b) => b.t - a.t), WA = window.WNAuswertung;
    if (!rs.length || !WA) return rs.length ? allgemein(d, 'wuerfelnetz') : null;
    const a = WA.auswerten(rs), alle = [];
    WA.BEREICHE.forEach(b => b.stufen.forEach((n, i) => alle.push({ k: b.id + '-' + (i + 1), t: b.name + ' ' + (i + 1) + ' „' + n + '“' })));
    const geschafft = alle.filter(x => a.geschafft[x.k]);
    const fortschritt = { wert: geschafft.length + ' von ' + alle.length + ' Stufen', anteil: geschafft.length / alle.length, text: 'geschafft ab 7 von 10 Aufgaben, höchstens 3 mit Hilfe',
      aktuell: WA.ort(rs[0]), abgeschlossen: geschafft.map(x => x.t), offen: alle.filter(x => !a.geschafft[x.k] && a.stufen[x.k]).map(x => x.t + ' – geübt, noch nicht geschafft') };
    const lernerfolg = { wert: a.aufgaben ? pct(a.ohne / a.aufgaben) + ' ohne Fehler und Hilfe' : '–', anteil: a.aufgaben ? a.ohne / a.aufgaben : null, text: a.aufgaben + ' Aufgaben in ' + rs.length + ' Runden' };
    const staerken = [], ueben = [], offen = [], inArbeit = [];
    WA.BEREICHE.forEach(b => { const q = a.bereich[b.id]; if (!q) return;
      if (q.n < MIN) offen.push({ t: b.name, s: 'erst ' + q.n + ' Aufgaben – zu wenig für eine Aussage' });
      else if (q.ok / q.n >= 0.9) staerken.push({ t: b.name, s: q.ok + ' von ' + q.n + ' ohne Fehler' });
      else if (q.ok / q.n < 0.7) ueben.push({ t: b.name, s: 'nur ' + q.ok + ' von ' + q.n + ' ohne Fehler' });
      else inArbeit.push({ t: b.name, s: q.ok + ' von ' + q.n + ' ohne Fehler' }); });
    Object.keys(WA.FEHLER).forEach(x => { if ((a.fehler[x] || 0) >= 2) ueben.push({ t: WA.FEHLER[x], s: 'bei ' + a.fehler[x] + ' Aufgaben', typ: true }); });
    return { fortschritt, lernerfolg, staerken, ueben, offen, inArbeit, verlauf: verlauf(rs), hinweis: '', grundlage: a.aufgaben + ' Aufgaben aus ' + rs.length + ' Runden',
      legende: 'Ohne Fehler = beim ersten Versuch richtig und höchstens ein kleiner Hinweis.' };
  }

  const ANALYSE = { wuerfelnetz, 'mudi-arena': d => monster(d), 'plumi-arena': d => monster(d, PLUMI), kontospiel, rechentrainer: zehner, 'vorzeichen-labor': vorzeichenLabor, 'prozent-laden': d => prozentLaden(d), 'bruch-pizzeria': d => bruchPizzeria(d) };

  /* ---------- Kurzfassung je Kind und Spiel für die Übersicht der Lernplattform ----------
     d = {sync, acts} (wie im Kind-Fenster), von/bis = Zeitraum (ms).
     Liefert {imZeitraum, pos, sub, hinweis:{t, k}, richtig, aufgaben, runden} oder null (noch nie gespielt).
     Kontospiel und Zehnerübergang: dieselben Regeln wie ihre eigenen Übersichten (kontospiel/auswertung.js,
     zehneruebergang/auswertung.js). MuDiverse: Regeln der Monster-Übersicht, berechnet aus dem, was das
     Spiel an die Plattform meldet (Inselstand, Lernstand je Aufgabe, Runden). */
  const imZ = (r, von, bis) => r.t >= von && r.t <= bis;
  function kurzMonster(d, von, bis, M) {
    M = M || MUDI;
    const g = d.sync[M.id] || null, st = M.alt ? d.monster || null : null, pos = (g && g.pos) || (st && st.pos) || null, ls = (g && g.ls) || (st && st.ls) || null;
    const alle = monsterRunden(d, M), rs = alle.filter(r => imZ(r, von, bis));
    if (!((g && +g.rounds > 0) || alle.length || (st && st.latest && +st.latest.rounds > 0))) return null;
    const c = summe(rs.map(r => r.c)), f = summe(rs.map(r => r.f)), tasks = c + f, neu = summe(rs.map(r => r.n));
    const p = pos ? (pos.all ? 'Alle Welten geschafft' : 'Welt ' + pos.w + ' · Insel ' + pos.i + '/' + pos.n) : M.name;
    if (!rs.length) return { imZeitraum: false, pos: p, sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 };
    const a = (ls && ls.a) || [0, 0, 0, 0], bearb = a[1] + a[2] + a[3], wd = (ls && ls.wd) || [], ok = summe(wd.map(x => x[0])), allesI = summe(wd.map(x => x[2]));
    const weak = ls && ls.r ? Object.keys(ls.r).map(Number).filter(n => (ls.r[n][1] || 0) >= 2).sort((x, y) => x - y) : [];
    const wTxt = weak.length ? ': ' + weak.slice(0, 3).map(n => M.kurzReihe(n, ls)).join(', ') : '';
    let h = { t: '', k: '' };
    if (allesI && ok / allesI >= 0.25 && bearb >= 20 && a[3] / bearb < 0.5) h = { t: 'weit im Spiel, aber unsicher' + wTxt, k: 'warn' };
    else if (tasks >= 20 && c / tasks < 0.7) h = { t: 'viele Fehler' + (weak.length ? ' · unsicher' + wTxt : ''), k: 'warn' };
    else if (weak.length >= 2 || a[1] >= 5) h = { t: 'unsicher' + (wTxt || ' bei ' + a[1] + ' Aufgaben'), k: 'warn' };
    else if (neu > 0) h = { t: '+' + neu + (neu === 1 ? ' Aufgabe' : ' Aufgaben') + ' neu sicher', k: 'ok' };
    return { imZeitraum: true, pos: p, sub: tasks ? pct(c / tasks) + ' richtig' : rs.length + (rs.length === 1 ? ' Runde' : ' Runden'), hinweis: h, richtig: c, aufgaben: tasks, runden: rs.length };
  }
  function kurzKonto(d, von, bis) {
    const KA = window.KontoAuswertung, alle = d.acts.filter(r => r.g === 'kontospiel'); if (!alle.length || !KA) return alle.length ? { imZeitraum: true, pos: 'Kontospiel', sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: alle.length } : null;
    const u = KA.ueberblick(KA.auswerten(alle.filter(r => imZ(r, von, bis))));
    if (!u) { const z = (alle.sort((x, y) => y.t - x.t)[0].z || {}); return { imZeitraum: false, pos: 'Stufe ' + (+z.stufe || '–'), sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 }; }
    return { imZeitraum: true, pos: 'Stufe ' + u.stufe + ' · ' + (u.punkte != null ? u.punkte : u.sterne) + ' Punkte', sub: u.n + (u.n === 1 ? ' Partie' : ' Partien'), hinweis: u.hinweis, richtig: u.ohne, aufgaben: u.aufgaben, runden: u.n };
  }
  function kurzZehner(d, von, bis) {
    const ZA = window.ZehnerAuswertung, alle = d.acts.filter(r => r.g === 'rechentrainer' && r.z); if (!alle.length || !ZA) return alle.length ? { imZeitraum: true, pos: 'Zehnerübergang', sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: alle.length } : null;
    const u = ZA.ueberblick(ZA.auswerten(alle.filter(r => imZ(r, von, bis))));
    if (!u) { const z = alle.sort((x, y) => y.t - x.t)[0].z || {}; return { imZeitraum: false, pos: ZA.art(z) + ' bis ' + (z.zahlenraum || '–'), sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 }; }
    return { imZeitraum: true, pos: u.art + ' bis ' + (u.zahlenraum || '–') + ' · ' + (u.frei ? 'frei' : 'geführt'), sub: u.aufgaben ? pct(u.ohne / u.aufgaben) + ' ohne Fehler' : u.n + ' Runden', hinweis: u.hinweis, richtig: u.ohne, aufgaben: u.aufgaben, runden: u.n };
  }
  function kurzRL(d, von, bis) {
    const RA = window.RLAuswertung, alle = d.acts.filter(r => r.g === 'vorzeichen-labor'); if (!alle.length || !RA) return alle.length ? { imZeitraum: true, pos: 'Vorzeichen-Labor', sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: alle.length } : null;
    const u = RA.ueberblick(RA.auswerten(alle.filter(r => imZ(r, von, bis))));
    if (!u) { const z = (alle.sort((x, y) => y.t - x.t)[0].z || {}); return { imZeitraum: false, pos: 'Stufe ' + (+z.stufe || '–'), sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 }; }
    return { imZeitraum: true, pos: 'Stufe ' + u.stufe + ' · ' + u.punkte + ' Punkte', sub: u.n + (u.n === 1 ? ' Runde' : ' Runden'), hinweis: u.hinweis, richtig: u.ohne, aufgaben: u.aufgaben, runden: u.n };
  }
  function kurzAllgemein(d, id, von, bis) {
    const alle = d.acts.filter(r => r.g === id); if (!alle.length) return null;
    const rs = alle.filter(r => imZ(r, von, bis)), c = summe(rs.map(r => r.c)), f = summe(rs.map(r => r.f));
    return { imZeitraum: !!rs.length, pos: rs.length + (rs.length === 1 ? ' Runde' : ' Runden'), sub: c + f ? pct(c / (c + f)) + ' richtig' : '', hinweis: { t: '', k: '' }, richtig: c, aufgaben: c + f, runden: rs.length };
  }
  function kurzPL(d, von, bis) {
    const BA = window.PLAuswertung, alle = d.acts.filter(r => r.g === 'prozent-laden'); if (!alle.length || !BA) return alle.length ? { imZeitraum: true, pos: 'Prozent-Laden', sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: alle.length } : null;
    const u = BA.ueberblick(BA.auswerten(alle.filter(r => imZ(r, von, bis))));
    if (!u) { const z = (alle.sort((x, y) => y.t - x.t)[0].z || {}); return { imZeitraum: false, pos: 'Stufe ' + (+z.stufe || '–'), sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 }; }
    return { imZeitraum: true, pos: 'Stufe ' + u.stufe + ' · ' + u.punkte + ' Punkte', sub: u.n + (u.n === 1 ? ' Runde' : ' Runden'), hinweis: u.hinweis, richtig: u.ohne, aufgaben: u.aufgaben, runden: u.n };
  }
  function kurzBP(d, von, bis) {
    const BA = window.BPAuswertung, alle = d.acts.filter(r => r.g === 'bruch-pizzeria'); if (!alle.length || !BA) return alle.length ? { imZeitraum: true, pos: 'Bruch-Pizzeria', sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: alle.length } : null;
    const u = BA.ueberblick(BA.auswerten(alle.filter(r => imZ(r, von, bis))));
    if (!u) { const r = alle.sort((x, y) => y.t - x.t)[0], z = r.z || {}; const p = BA.posVon ? BA.posVon(r) : [+z.bereich, BA.stufeVon(r)]; return { imZeitraum: false, pos: p[0] === 0 ? 'Pizzeria-Dienst (alt)' : 'Bereich ' + (p[0] || '–') + ' · Stufe ' + (p[1] || '–'), sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 }; }
    return { imZeitraum: true, pos: u.pos + (!u.alt ? ' · ' + u.punkte + ' Punkte' : ''), sub: u.n + (u.n === 1 ? ' Runde' : ' Runden'), hinweis: u.hinweis, richtig: u.ohne, aufgaben: u.aufgaben, runden: u.n };
  }
  function kurzWN(d, von, bis) {
    const WA = window.WNAuswertung, alle = d.acts.filter(r => r.g === 'wuerfelnetz').sort((x, y) => y.t - x.t); if (!alle.length) return null;
    if (!WA) return kurzAllgemein(d, 'wuerfelnetz', von, bis);
    const rs = alle.filter(r => imZ(r, von, bis)), a = WA.auswerten(rs);
    if (!rs.length) return { imZeitraum: false, pos: WA.ort(alle[0]), sub: '', hinweis: { t: '', k: '' }, richtig: 0, aufgaben: 0, runden: 0 };
    const top = Object.entries(a.fehler).sort((x, y) => y[1] - x[1])[0];
    return { imZeitraum: true, pos: WA.ort(rs[0]), sub: rs.length + (rs.length === 1 ? ' Runde' : ' Runden'), hinweis: top && top[1] >= 3 ? { t: WA.FEHLER[top[0]], k: 'warn' } : { t: '', k: '' }, richtig: a.ohne, aufgaben: a.aufgaben, runden: rs.length };
  }
  const KURZ = { wuerfelnetz: kurzWN, 'mudi-arena': (d, von, bis) => kurzMonster(d, von, bis), 'plumi-arena': (d, von, bis) => kurzMonster(d, von, bis, PLUMI), kontospiel: kurzKonto, rechentrainer: kurzZehner, 'vorzeichen-labor': kurzRL, 'prozent-laden': kurzPL, 'bruch-pizzeria': kurzBP };
  window.Lernstand = { analyse: (id, d) => (ANALYSE[id] || (x => allgemein(x, id)))(d), kurz: (id, d, von, bis) => (KURZ[id] ? KURZ[id](d, von, bis) : kurzAllgemein(d, id, von, bis)), MIN, MIN_WOCHE };
})();
