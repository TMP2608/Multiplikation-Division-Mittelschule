/* =========================================================================
   Übung Zehnerübergang – Auswertung der Runden (gemeinsam für
   zehneruebergang/lehrkraft.html und die Übersicht der Lernplattform).
   Eine Runde = Eintrag in act/<Code> mit g: 'rechentrainer' und z: {version, rechenart, zahlenraum, liste, …}.
   ========================================================================= */
(function () {
  'use strict';
  /* ---------- Fachliche Bezeichnungen ---------- */
  // Reihenfolge = Reihenfolge der Strategie
  const SCHRITTE = [
    ['entscheiden', 'Über den Zehner? (Ja/Nein)', 'geführt, gemischt'],
    ['zehn', 'Nächsten Zehner finden', 'geführt'],
    ['blau', 'Bis zum Zehner ergänzen', 'blaues Feld'],
    ['orange', 'Rest bestimmen', 'oranges Feld'],
    ['teilen', 'Zweite Zahl teilen', 'frei'],
    ['schritt1', 'Schritt 1: bis zum Zehner', 'z. B. 8 + 2'],
    ['schritt2', 'Schritt 2: vom Zehner weiter', 'z. B. 10 + 3'],
    ['ergebnis', 'Ergebnis direkt eingegeben', 'ohne Teilen'],
    ['direkt', 'Aufgabe ohne Zehnerübergang', '']
  ];
  const SNAME = Object.fromEntries(SCHRITTE.map(s => [s[0], s[1]]));
  const SKURZ = { entscheiden: 'Ja/Nein', zehn: 'Zehner', blau: 'blau', orange: 'orange', teilen: 'geteilt', schritt1: 'Schritt 1', schritt2: 'Schritt 2', ergebnis: 'Ergebnis', direkt: 'Ergebnis' };
  const DIAG = { zeichen: 'Plus und Minus verwechselt', einer: 'Bei Minus die Einer vertauscht (z. B. 7 − 3 statt 3 − 7)', zehner: 'Zehner beim Übergang nicht verändert', zaehlen: 'Um 1 daneben (verzählt)' };
  const FOERDER = {
    entscheiden: ['Erkennen, ob ein Übergang nötig ist', 'Schätzt falsch ein, ob die Aufgabe über den Zehner geht. Üben: Wie viel fehlt bis zum nächsten Zehner? Ist die zweite Zahl größer?'],
    zehn: ['Nachbarzehner finden', 'Zu einer Zahl den nächsten Zehner bestimmen (Zahlenstrahl, Zwanzigerfeld). Bei Minus: den Zehner darunter.'],
    blau: ['Ergänzen bis zum Zehner', 'Zahlzerlegungen bis 10 festigen („verliebte Zahlen“): 8 + ? = 10. Erst dann wieder mit Zehnerübergang üben.'],
    orange: ['Zerlegen der zweiten Zahl', 'Zahlzerlegungen üben (Zahlenhaus, Schüttelbox): 5 = 2 + 3. Fragen: „Wie viel bleibt übrig?“'],
    teilen: ['Passend teilen', 'Teilt die zweite Zahl noch nicht so, dass ein Teil den Zehner voll macht. Die geführte Version zeigt das Schritt für Schritt.'],
    schritt1: ['Bis zum Zehner rechnen', 'Rechnet den Schritt bis zum Zehner falsch. Ergänzen und Abziehen bis zum Zehner wiederholen.'],
    schritt2: ['Vom Zehner aus weiterrechnen', 'Aufgaben wie 10 + 3 oder 20 − 4 sind noch nicht sicher. Zehner-Einer-Aufgaben gezielt üben.'],
    ergebnis: ['Rechnet direkt und liegt oft falsch', 'Den Rechenweg mit Teilen nutzen lassen: In der Version „Geführt“ üben oder die zweite Zahl antippen.'],
    direkt: ['Aufgaben ohne Zehnerübergang', 'Fehler auch ohne Zehnerübergang: Grundaufgaben im Zahlenraum wiederholen.'],
    zeichen: ['Rechenzeichen beachten', 'Plus und Minus werden verwechselt. Rechenzeichen vor dem Rechnen benennen oder farbig markieren lassen.'],
    einer: ['Minus mit Zehnerübergang', 'Rechnet bei Minus „größere minus kleinere Einer“ (z. B. 13 − 7 → 7 − 3). Abziehen über den Zehner am Zahlenstrahl zeigen.'],
    zehner: ['Zehner wechselt nicht mit', 'Vergisst, dass sich der Zehner beim Übergang ändert. Am Zwanzigerfeld zeigen, wie ein neuer Zehner voll wird.'],
    zaehlen: ['Verzählt sich um 1', 'Hinweis auf zählendes Rechnen. Zerlegen statt Weiterzählen fördern.']
  };
  const art = z => ({ plus: 'Plus', minus: 'Minus', gemischt: 'Plus und Minus' })[z.rechenart] || '–';

  function leer() { return { runden: [], aufgaben: 0, ohne: 0, hilfe: 0, sf: {}, sfA: {}, tf: {}, wege: {}, fehlerAufg: [], zuletzt: 0, dauer: 0 }; }
  function auswerten(rundenListe) {
    const a = leer();
    rundenListe.sort((x, y) => y.t - x.t).forEach(r => {
      const z = r.z || {}; a.runden.push(r); a.zuletzt = Math.max(a.zuletzt, r.t || 0); a.dauer += +z.dauer || 0;
      Object.entries(z.typischeFehler || {}).forEach(([k, n]) => { a.tf[k] = (a.tf[k] || 0) + (+n || 0); });
      (z.liste || []).forEach(t => {
        a.aufgaben++; if (!t.fehler) a.ohne++; if (t.hilfe) a.hilfe++;
        a.wege[t.weg] = (a.wege[t.weg] || 0) + 1;
        Object.entries(t.sf || {}).forEach(([k, n]) => { a.sf[k] = (a.sf[k] || 0) + (+n || 0); if (n > 0) a.sfA[k] = (a.sfA[k] || 0) + 1; });
        if (t.fehler) a.fehlerAufg.push(Object.assign({ t: r.t, version: z.version }, t));
      });
    });
    return a;
  }

  // Förderhinweise: Schritte/Fehler, die bei mindestens 2 Aufgaben und mindestens 20 % der Aufgaben auftreten
  function hinweise(a) {
    const h = [];
    if (!a || !a.aufgaben) return h;
    SCHRITTE.forEach(([k]) => { const n = a.sfA[k] || 0; if (n >= 2 && n / a.aufgaben >= 0.2) h.push({ k, n, w: n / a.aufgaben }); });
    Object.keys(DIAG).forEach(k => { const n = a.tf[k] || 0; if (n >= 2) h.push({ k, n, w: n / a.aufgaben + 0.05, diag: true }); });
    h.sort((x, y) => y.w - x.w);
    return h.slice(0, 3);
  }

  /* Kurzfassung je Kind für Übersichten (Zeile mit Stand und genau einem Hinweis).
     a = auswerten(Runden im Zeitraum). Liefert null, wenn im Zeitraum nicht geübt. */
  function ueberblick(a) {
    if (!a || !a.runden.length) return null;
    const z = a.runden[0].z || {}, h = hinweise(a)[0], sicher = a.aufgaben >= 10 && a.ohne / a.aufgaben >= 0.9;
    return { n: a.runden.length, art: art(z), zahlenraum: z.zahlenraum, frei: z.version === 'frei', aufgaben: a.aufgaben, ohne: a.ohne, zuletzt: a.zuletzt,
      hinweis: h ? { t: FOERDER[h.k][0] + ' · ' + h.n + (h.diag ? '×' : ' von ' + a.aufgaben), k: 'warn' } : sicher ? { t: 'rechnet sicher', k: 'ok' } : { t: '', k: '' } };
  }
  window.ZehnerAuswertung = { SCHRITTE, SNAME, SKURZ, DIAG, FOERDER, art, leer, auswerten, hinweise, ueberblick };
})();
