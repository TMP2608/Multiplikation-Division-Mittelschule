# Zahlorama – Leitfaden für die Spiele (CLAUDE.md)

Stand: 24.12.2026 · Cache `sw.js`: `mudi-1.71.0`

Diese Datei liegt als `CLAUDE.md` im Hauptordner. Claude Code liest sie bei jeder Sitzung automatisch.

Sie fasst zusammen, was ein Spiel braucht, damit es in die Lernplattform passt. **Gemeinsam ist nur der Rahmen** (Kopfleiste, Speichern der Runden, Vorgaben, Sperre, Einstellungen, Endseite, Monster-Knopf, Münzen). Der Inhalt bleibt in jedem Spiel eigen: Welten, Aufgaben, Stufen, Pass oder Laden, Einführung. Die Spiele sind bewusst verschieden (z. B. Prozent-Laden, Bruch-Pizzeria, PluMiverse).

**Für ein neues Spiel: den Ordner `_vorlage/` kopieren** (Abschnitt 4f). Er enthält ein lauffähiges Spiel mit allen Bausteinen und eine Lehrkraft-Seite; alle Stellen mit „HIER ANPASSEN“ ändern. Weitere Beispiele: Übung Zehnerübergang und Kontospiel. **MuDiverse** und **PluMiverse** haben eigene Regeln, nutzen aber dieselbe Kopfleiste (Abschnitt 4).

**Namen:** Die Spiele heißen nur „MuDiverse“ und „PluMiverse“. Coins immer mit Namen: MuDi-Coins, PluMi-Coins, Pizza-Coins, Prozent-Coins, Monster-Coins.

---

## 1. Grundregeln

- **Texte für Kinder** sind kurz und einfach. Kinder wollen nicht viel lesen.
- **Vorzeichen** sind in allen Spielen farbig und gleich: **Plus blau, Minus rot**, wie im Kontospiel.
- **Nichts erfinden.** Auswertungen zeigen nur Daten, die das Spiel wirklich erhebt.
- **Ohne angemeldetes Kind** läuft das Spiel trotzdem. Dann wird nichts gespeichert, die Endseite hat keinen Namen, es gibt keinen Abmelde-Knopf.
- **Offline** muss das Spiel weiterlaufen. Ergebnisse warten in einem Postausgang auf dem Gerät (siehe Abschnitt 6).

## 2. Ordner und Dateien

```
/ (GitHub-Hauptordner = Mac: Documents/Mathe-App/Lernplattform Hülle/Lernplattform-Huelle/)
├─ plattform.html, index.html, config.js, sw.js
├─ plattform/   kern.js, katalog.js, rahmen.js, app.js, einstellungen.js, endseite.js,
│               spiele.css, sperre.js, fehler.js, lernstand.js, ds.css, style.css, icons.js …
├─ plattform/kopfleiste.js   gemeinsame Kopfleiste aller Spiele
├─ plattform/stufen.js, stufen-lehrkraft.js   Stufen freischalten (Kind / Lehrkraft)
├─ plattform/spielkern.js   Kind, Postausgang, Senden, Nachricht der Lehrkraft (alle normalen Spiele)
├─ plattform/vorgaben-lehrkraft.js   Gerüst der Seite „Vorgaben“ in den Lehrkraft-Seiten
├─ plattform/vorlesen.js   Vorlesen: ein Knopf, eine Stimme, Stopp beim zweiten Tipp (alle normalen Spiele, Endseite)
├─ plattform/meldung.js   Rückfragen („Runde beenden?“) und Einführungsfenster mit dem Monster
├─ plattform/auftrag.js   Pflicht-Aufträge: Zählen, Sperre, Abschnitt „Deine Aufgabe“ (Kind, Spiel, Lehrkraft)
├─ plattform/auswertung-lehrkraft.js   Rahmen der Lehrkraft-Auswertungen (Anmeldung, Kinderliste, Laden, Zeitraum …)
├─ _vorlage/     Spielvorlage: index.html, lehrkraft.html, auswertung.js (in keinem Katalog, nicht im Cache)
├─ kern/        Monster-Bausteine (muenzen.js, umkleiden-knopf.js, monster-profil.js …)
├─ mudi-monster/ (MuDiverse), plumi-monster/ (PluMiverse), umkleide/ (Monster-Heim)
├─ kontospiel/        index.html, lehrkraft.html, auswertung.js, icons/
└─ zehneruebergang/   index.html, lehrkraft.html, auswertung.js, icons/
```

- Jedes Spiel hat einen eigenen Ordner mit dem Unterordner `icons/` (mindestens `icon-192.png` und `apple-touch-icon-180.png`).
- Gemeinsame Dateien werden immer mit `../` geladen.
- Der Link zur Plattform lautet `../plattform.html#/kind`.
- Die Datenbankregeln liegen in `Firebase/database.rules.json`. Sie kommen **nicht** zu GitHub, der Betreiber veröffentlicht sie selbst in der Firebase-Konsole.

## 3. Grundgerüst eines Spiels

```html
<!DOCTYPE html>
<html lang="de" class="zr-spiel">          <!-- Klasse am html-Element, nicht am body -->
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Spielname</title>
  <style>/* eigenes CSS des Spiels – KEIN eigener Seitenhintergrund */</style>
  <link rel="stylesheet" href="../plattform/spiele.css"><script src="../plattform/kopfleiste.js"></script>
</head>
<body>
  …
  <script src="../config.js"></script>
  <script src="../plattform/kern.js"></script>
  <script src="../plattform/einstellungen.js"></script>
  <script src="../plattform/endseite.js"></script>
  <script src="../plattform/sperre.js"></script>
  <script>/* Spiel */</script>
</body>
</html>
```

Das Kontospiel lädt die Bausteine stattdessen nacheinander mit einer kleinen Funktion `ladeSkript(pfade, ok)`, die bei einem Fehler den nächsten Pfad versucht. Beide Wege funktionieren. Wichtig ist nur: **Fehlt ein Baustein, muss das Spiel trotzdem laufen.** Deshalb immer `if (window.Kern)`, `if (window.ZEndseite)` usw. prüfen.

## 4. Aussehen: Hintergrund (`plattform/spiele.css`) und Kopfleiste (`plattform/kopfleiste.js`)

**Entscheidungen:** Hintergrund „Sanfter Verlauf“ (13.12.2026). Kopfleiste **Variante B „Schwebende Kapsel“** (23.12.2026) – für **alle** Spiele, auch MuDiverse und PluMiverse.

- **Hintergrund:** Pfirsich `#ffe9d2` → Hellblau `#e6f1ff` → Flieder `#efe3ff`, genau wie auf der Endseite. Aktivieren mit `class="zr-spiel"` am **`<html>`** (nicht am body).
- **Kopfleiste = gemeinsamer Baustein.** Aussehen und Verhalten stehen **nur** in `plattform/kopfleiste.js` (CSS wird von dort eingesetzt). Ändert sich dort etwas, ändert es sich in allen Spielen. In den Spielen **keine** eigenen Regeln für `.zr-kopf` schreiben.
- **Aufbau der Kapsel:** Monster (links, kommt von `kern/umkleiden-knopf.js`) · Beenden oder Zurück · Spielname (darunter optional eine kleine Zeile) · Knöpfe/Infokästchen des Spiels · Coins des Spiels · Zahnrad · Fortschritt als dünne Linie am unteren Rand.
- **Hell/dunkel:** von selbst nach Systemeinstellung bzw. `data-theme` am `<html>`. Klasse `hell` oder `dunkel` am Kopf erzwingt eine Fassung (Bruch-Pizzeria: immer hell, MuDiverse/PluMiverse: immer dunkel). Starker Kontrast und große Schrift sind eingebaut.
- **Handy:** unter 760 px nur Zeichen in Knöpfen mit Symbol, unter 640 px kein Spielname (bei `mit-infos`), unter 420 px kein Wort „Beenden“.
- Was **im Spiel** bleibt: Welten, Aufgaben, Stufen, Pass/Laden, Einführung, Bedeutungsfarben (Plus blau, Minus rot). Gemeinsam ist nur der Rahmen.

Einbinden direkt nach `spiele.css`:

```html
<link rel="stylesheet" href="../plattform/spiele.css"><script src="../plattform/kopfleiste.js"></script>
```

**Weg 1 – feste Leiste im HTML** (Kontospiel, Vorzeichen-Labor, Prozent-Laden, Bruch-Pizzeria, Zehnerübergang):

```html
<header class="zr-kopf mit-infos" data-coins="pizza">       <!-- data-coins nur, wenn das Spiel eine Geldbörse hat -->
  <button class="zr-knopf abort" id="abortBtn" aria-label="Runde beenden">(X-SVG)<span class="zr-weg">Beenden</span></button>
  <h1 class="zr-kopf-titel">Spielname</h1>
  <div class="zr-kopf-infos">
    <span class="zr-chip">Aufgabe 3/10</span>
    <button class="zr-chip">Lösungen</button>
  </div>
  <button class="zr-rund gear" id="gear" aria-label="Einstellungen">(Zahnrad-SVG)</button>
</header>
<div class="zr-balken" aria-hidden="true"><i id="hudBar"></i></div>   <!-- wird automatisch in die Kapsel geholt -->
```

**Weg 2 – Leiste als HTML-Text** (Pizzeria-Raum, Prozent-Welt, MuDiverse, PluMiverse):

```js
el.innerHTML = ZKopf.html({
  titel: 'Mias Pizzeria', unter: 'kleine Zeile',        // unter: optional
  zurueck: 'data-pz="zurueck"',                         // oder beenden: { attrs, text, warn }
  infos: ['Stufe 1'],                                   // einfache Infokästchen
  knoepfe: [{ icon: 'stern', text: 'Pass', zahl: 2, bereit: true, cls: 'passbtn', attrs: 'data-action="pass"', aria: 'Monster-Pass' }],
  coins: { k: 'pizza', wert: 120, attrs: 'data-action="shop"' },   // ohne attrs: nur Anzeige; ohne wert: aus dem Monster-Profil
  zahnrad: 'data-action="settings"', fortschritt: 0.4,  // 0 … 1, null = keine Linie
  hell: true | dunkel: true, klebt: true,              // klebt = bleibt beim Scrollen oben
  monster: false | '<button class="zr-mon">…</button>' // Standard: ZUmkleiden.monsterHTML()
});
```

Symbole für `icon`: `zurueck`, `x`, `zahnrad`, `stern`, `heft`, `karten`, `pokal`, `ziel`, `liste`, `laden`, `hilfe`. Klicks laufen über die Attribute (`data-…`) und die vorhandene Klick-Verteilung des Spiels. Weitere Befehle: `ZKopf.coinsAuffrischen()`, `ZKopf.icon(name)`, `ZKopf.einordnen(kopf)`.

| Klasse | Bedeutung |
|---|---|
| `zr-kopf` | die Kapsel |
| `mit-infos` | Spielname fällt unter 640 px weg |
| `hell` / `dunkel` | Fassung erzwingen |
| `voll` | volle Breite, auch wenn das Spiel in einem schmalen Rahmen steht |
| `zr-kopf-titel` | Spielname |
| `zr-kopf-infos` | Gruppe der Kästchen, rückt nach rechts |
| `zr-chip` | Infokästchen (`span` oder `button`) |
| `zr-knopf` / `abort` / `warn` | Knopf / Beenden (rot) / „Wirklich?“ |
| `zr-weg` | Text, der unter 420 px wegfällt |
| `zr-rund` | runder Knopf (Zahnrad, Zurück), 44 px |
| `zr-balken` + `<i>` | Fortschritt, Breite per `style.width` |

Coins heißen immer nach dem Spiel (MuDi-, PluMi-, Pizza-, Prozent-, Monster-Coins) und haben nur ihr eigenes Zeichen aus `kern/muenzen.js`. Gäste sehen in fest eingebauten Leisten keine Coins.

## 4a. Stufen und Bereiche freischalten (`plattform/stufen.js`, `plattform/stufen-lehrkraft.js`)

**Entscheidung 23.12.2026:** Kinder wählen Stufe und Bereich **nicht** selbst, sie schalten sie durchs Spielen frei. Gilt für alle Spiele mit Stufen oder Bereichen: Kontospiel, Zehnerübergang, Vorzeichen-Labor, Prozent-Laden, Bruch-Pizzeria (MuDiverse und PluMiverse bleiben bei Inseln und Sternen).

- **Lehrkraft** öffnet Bereiche (Standard ohne Vorgabe: erster Bereich offen, die weiteren öffnen sich der Reihe nach). In einem neuen Bereich ist nur **Stufe 1** spielbar.
- **Farben:** weiß = offen · **hellorange = geschafft** (1 gute Runde) · **hellgrün = sicher** (2 Runden fast ohne Fehler, egal wann) · grau mit Schloss = gesperrt.
- **Erst „sicher“ öffnet die nächste Stufe.** Was einmal offen ist, bleibt offen. Nach 2 schwachen Runden hintereinander wird „sicher“ wieder „geschafft“ (die Stufe bleibt offen).
- Runde: **sehr gut** = mindestens 90 % richtig, höchstens 10 % mit Hilfe · **gut** = mindestens 70 % richtig, höchstens 30 % mit Hilfe · sonst schwach.
- **Lehrkraft-Einstellungen** (Seite „Vorgaben“ jedes Spiels): Bereiche selbst festlegen, **freie Wahl** erlauben (dann alles offen, alte Auswahl), einzelne **Stufen freigeben** (bleiben offen). Spalte „Stand“ zeigt die Farben je Kind.
- Speicher: Gerät + Cloud `sync/<Code>/stufen/<Spiel-ID>` (Kind schreibt, Lehrkraft liest; keine Regeländerung nötig). Vorgabe in `cmds/<Code>/vorgaben/<Spiel-ID>` = `{ bereiche, freieWahl, freiBis, …, t }`.
- Einführung und „Fehler-Aufgaben üben“ zählen nicht. Die Endseite zeigt einen Hinweis (z. B. „Super! Stufe 2 ist jetzt offen.“, `ZEndseite.zeigen({ …, hinweis: { text, art } })`).

Einbau im Spiel:

```js
<script src="../plattform/stufen.js"></script>     // im <head>, nach kopfleiste.js
ZStufen.init({ spiel: SPIEL_ID, kind: kindJetzt, bereiche: [{ id: 'k', name: 'Kontospiel', stufen: ['…', '…'] }],
               beiAenderung: () => menuNeuZeichnen(), uebernahme: b => [{ stufe, st: 1, offen: true }] /* einmalig alte Bestwerte */ });
ZStufen.vorgabe(cmd.vorgaben[SPIEL_ID]); ZStufen.laden();          // nach dem Lesen der Nachricht der Lehrkraft
ZStufen.offen(b, s) · ZStufen.klasse(b, s) · ZStufen.markeHTML(b, s) · ZStufen.legendeHTML() · ZStufen.empfehlung()
const r = ZStufen.runde(b, s, { richtig, gesamt, mitHilfe });       // am Rundenende → r.text, r.neuOffen
```

Weitere Optionen: `bereicheStandard: 'alle'` (ohne Vorgabe alle Bereiche offen – Prozent-Laden), `stufeErlaubt: (b, s) => …` (z. B. „freie Stufen“ im Prozent-Laden; gesperrte zeigen „Deine Lehrkraft gibt frei“), Vorgabe `nacheinander: true` (gewählte Bereiche öffnen sich der Reihe nach – Bruch-Pizzeria ohne „sofort“), `ZStufen.uebernehmen()` (alte Spielstände nachträglich übernehmen, z. B. wenn sie aus der Cloud kommen).
Spielinterne Begriffe bleiben: Im Prozent-Laden zählt „geschafft“ (eine Runde ab 7 Punkten) weiter für den Laden und die Prozent-Coins, in der Bruch-Pizzeria „geschafft“ (2 Runden mit 9 Punkten) für Merkheft und Pizzeria-Pass.

Lehrkraft-Seite: `<script src="../plattform/stufen-lehrkraft.js"></script>` und `ZStufenLK.formHTML(DEF, werte, 'klasse'|'kind')`, `ZStufenLK.klick(e, werte, DEF)`, `ZStufenLK.standLaden(C, codes, SPIEL)`, `ZStufenLK.standHTML(DEF, daten)`, `ZStufenLK.text(DEF, v)`. `DEF` = dieselbe Bereichsliste wie im Spiel.

## 4b. Spielkern (`plattform/spielkern.js`) – Kind, Postausgang, Nachricht der Lehrkraft

Seit 23.12.2026 nutzen alle normalen Spiele den Spielkern statt eigener Kopien von Abschnitt 5, 6 und 9. Er übernimmt die bisherigen Speicherorte (Postausgang, Name, Vorgabe), damit nichts verloren geht.

```js
<script src="../plattform/spielkern.js"></script>   // im <head> nach stufen.js
const K = window.ZSpielkern ? ZSpielkern.start({
  id: SPIEL_ID, name: SPIEL_NAME, version: SPIEL_VERSION,
  postausgangKey: c => 'xy_out_v1:' + c, nameKey: c => 'xy_name:' + c, vorgabeKey: c => 'xy_vg_v1:' + c,
  beiVorgabe: (v, geaendert) => …, beiNachricht: (cmd, code) => …, beiName: name => …
}) : { kind: () => ({ code: '', name: '' }), … };      // Ersatz: Spiel läuft als Gast
const kindJetzt = () => K.kind();
PE.init(K.peOptionen({ spielBereich: … }));           // Speicherstand, Jetzt speichern, Abmelden kommen vom Spielkern
K.rundeMerken({ c, f, z: {…} });                      // g, t, v ergänzt der Spielkern; ohne Kind passiert nichts
```

Er liest einmal die Nachricht der Lehrkraft (Name, Vorgabe mit Kopie auf dem Gerät, Lizenzsperre) und sendet den Postausgang beim Start, bei „online“ und nach jeder Runde. Abschnitte 5, 6 und 9 beschreiben, was dahinter passiert.

**Lehrkraft-Seite „Vorgaben“:** Gerüst aus `plattform/vorgaben-lehrkraft.js` (`ZVorgabenLK.einrichten({ … ausVorgabe, zuVorgabe, text, felderHTML, klick, standDef })`, dann `VG.seite(code)` in `zeichne()`). Das Spiel liefert nur seine Felder.

## 4c. Pflicht-Aufträge (`plattform/auftrag.js`)

Seit 23.12.2026. Die Lehrkraft gibt unter **Aufträge** (eigener Punkt in der Seitenleiste, „Spiele“ heißt nur noch „Spiele“) Aufträge für die Klasse oder einzelne Kinder: Spiel, Teil („deine Stufe“, eine Stufe, ein Bereich, ein Ort), Runden oder Minuten oder „Nur Hinweis“, Mindestquote (aus, 50–80 %), Grenze (doppelt/dreimal so viel), Enddatum, Schalter „Andere Spiele erst danach“ (Standard an), Text. Gespeichert in `T.plattform.auftraege` mit `v: 2`; jedes Kind bekommt `cmds/<Code>/pf/auftraege`.

- **Kinder-Startseite:** „Deine Aufgaben“ mit Gesamtbalken, je Auftrag eine Karte mit Balken und „Los“. Erledigte Karten **hellgrün mit Haken**. Bei offenen Aufträgen mit Sperre sind die übrigen Spiele grau mit Schloss („Danach darfst du frei spielen“).
- **Im Spiel:** Der Spielkern lädt `auftrag.js` selbst nach, zählt nach jeder Runde mit (auch offline, Gerät + `act`), hängt Bereich und Stufe als `z.zs = { b, s, d }` an die Runde (aus `ZStufen.letzte`) und meldet der Endseite den Abschnitt „Deine Aufgabe“ (`ZEndseite.auftrag(info)`). Gesperrtes Spiel zeigt „Erst deine Aufgaben!“. **Ein Spiel mit Spielkern und Stufen braucht dafür keine eigene Zeile.**
- **Neues Spiel:** in `katalog.js` `auftragBereiche: [{ id, name, stufen }]` (gleiche Bereiche wie in `ZStufen.init`) und optional `auftragOrte: [{ k, t, kurz }]` (Runde mit `z.ort === k`). Ohne `auftragBereiche` gibt es nur „jede Runde zählt“ und keine Minuten.
- Fortschritt wird nur aus vorhandenen Runden berechnet, kein neuer Cloud-Pfad, keine Regeländerung. Ältere Aufträge (nur Text, `pf.auftrag`) laufen weiter wie bisher.
- **MuDiverse (1.49.0) und PluMiverse (2.6.0)** sind angeschlossen: `recordActivity` zählt die Runde mit (`ZAuftrag.nachRunde`), die Ergebnisseite zeigt einen kleinen Abschnitt mit Balken und bei geschafftem Auftrag den Knopf „Meine Aufgaben“, `checkCmds` prüft „Erst deine Aufgaben“. Für die Monster gibt es nur „jede Runde zählt“ und Runden (Variante A).

## 4d. Vorlesen (`plattform/vorlesen.js`)

Entscheidung 23.12.2026 (Variante A): **ein** Vorlese-Knopf für alle Spiele. Runder Knopf, **44 px**, Lautsprecher-Symbol (kein Emoji). Während des Vorlesens ist er blau mit Stopp-Zeichen, ein zweiter Tipp stoppt. Überall dieselbe Stimme (die beste deutsche Stimme des Geräts), Tempo 0,9. Nur auf Knopfdruck, kein automatisches Vorlesen.

```js
<script src="../plattform/vorlesen.js"></script>          // im <head> direkt nach kopfleiste.js
const lautBtn = () => `<button class="laut" type="button" data-laut aria-label="Vorlesen">${window.ZVorlesen ? ZVorlesen.icon() : '🔊'}</button>`;
function vorlesen(t) { if (window.ZVorlesen) return ZVorlesen.sprechen(sprechText(t)); /* alter Weg als Ersatz */ }
```

- Was vorgelesen wird, bestimmt das Spiel (`sprechText` mit eigener Aussprache, z. B. „drei Viertel“, „(−3)“ → „minus 3“). Der Baustein ergänzt nur gemeinsame Zeichen: plus, minus, mal, geteilt durch, gleich, Prozent; Emojis werden nicht gelesen.
- Knöpfe mit `.laut`, `.pw-laut`, `#sp`, `[data-laut]` oder `.zv-knopf` erkennt der Baustein selbst (auch in der Endseite). Platz im Text: rechts mindestens 50 px freilassen.
- Eingebaut: Kontospiel 1.14.0, Zehnerübergang 1.9.0, Vorzeichen-Labor 2.5.0, Prozent-Laden 5.6.0 (mit Welt und Werkstatt), Bruch-Pizzeria 3.7.0, Endseite 1.3.0. MuDiverse und PluMiverse lesen nichts vor.

## 4e. Rückfragen und Einführung (`plattform/meldung.js`)

Entscheidungen 24.12.2026:
- **Rückfragen = Variante A „Fenster in der Mitte“:** Titel, ein Satz, großer Knopf „Weiterspielen“ (oben, Hauptknopf), darunter rot „Ja, beenden“. Esc oder Tippen daneben = Weiterspielen. `ZMeldung.frage({ titel, text, ja, nein }).then(ja => …)`. Die vorhandenen Fenster `#abortOv` (mit `#abortTitle`, `#abortText`, `#abortNo`, `#abortYes`) bekommen dasselbe Aussehen automatisch; der Zehnerübergang fragt jetzt auch mit Fenster statt „Wirklich?“ auf dem Knopf.
- **Einführung = Variante B „Das Monster erklärt“:** beim ersten Start das eigene Monster mit einem Satz (Vorlesen möglich), Knöpfe „Los geht's“ / „Kann ich schon“ (Esc = Kann ich schon). `ZMeldung.einfuehrung({ titel, satz }).then(w => w === 'los' ? … : …)`. Was die Einführung zeigt, bleibt im Spiel; „gesehen“ merkt sich das Spiel wie bisher (Einführung erneut: wie bisher im Spiel bzw. Zahnrad, wo das Spiel es anbietet).
- Eingebaut: Kontospiel 1.15.0, Vorzeichen-Labor 2.6.0, Prozent-Laden 5.7.0 (Startfenster ohne Prozent-Welt), Zehnerübergang 1.10.0 (Fenster vor der Übungsaufgabe, Rückfrage), Bruch-Pizzeria 3.8.0 (nur Aussehen der Rückfrage; die Übung vor jeder neuen Stufe bleibt, sie gehört zum Lernen).
- Einbinden im `<head>` nach `vorlesen.js`: `<script src="../plattform/meldung.js"></script>`.

## 4f. Spielvorlage (`_vorlage/`)

Ein leeres, lauffähiges Spiel mit allen Bausteinen (Stand 24.12.2026): Kopfleiste Weg 1 mit Monster, Hintergrund, Stufen freischalten (1 Bereich, 2 Stufen), Spielkern (Kind, Postausgang, Nachricht der Lehrkraft, Sperre, Pflicht-Aufträge), Einstellungen, Vorlesen, Rückfrage beim Beenden, Einführung mit Monster, Endseite mit Stufen-Hinweis. Dazu `lehrkraft.html` (Übersicht, Klasse, Kind, Vorgaben) mit `auswertung.js`. Musterinhalt: Plus-Aufgaben mit Ziffernknöpfen.

So geht's: Ordner kopieren und umbenennen → alle Stellen „HIER ANPASSEN“ ändern (Kennung, Name, Version, Bereiche/Stufen, Aufgaben, Einführungssatz, Auswertung) → Eintrag in `katalog.js` (mit `auftragBereiche` = dieselben Bereiche) → neue Dateien in `sw.js` → Checkliste Abschnitt 12. Inhalte und eigenes Aussehen gehören ins Spiel, den Rahmen nicht nachbauen.

## 4g. Lehrkraft-Bereich, Schul-Verwaltung und Rechte je Schule (24.12.2026)

Gilt für alle Lehrkraft-Seiten (Plattform, Auswertungen der Spiele, Verwaltung). Prüfbericht und Entscheidungen: Projekt-Notiz „Pruefung_Bedienung_Verwaltungsbereiche“.
- **Startseite** `plattform.html#/lehrkraft/start` im normalen Rahmen: Begrüßung, „Erste Schritte“ (ausblendbar), Kasten „Deine Schule“ für Schul-Verwaltungen, Klassen-Kacheln je Schule mit „Neue Klasse“. `#/lehrkraft/oeffnen/<Klasse>` öffnet eine Klasse.
- **Feld „Klasse · Schule“** oben in der Seitenleiste (`ZRahmen.wechselKnopf`, in `ZRahmen.seitenleiste` automatisch). Auf der Plattform öffnet es die Liste aller Klassen nach Schulen mit „Neue Klasse“, „Schul-Verwaltung“ und „Startseite“ (`ZRahmen.onWechsel`); in den Spielen führt es zur Startseite. Spiele geben `schule: C.K.schoolName` und `sid: C.K.sid` mit – das macht `auswertung-lehrkraft.js` schon.
- **Schul-Verwaltung** `#/schule/<reiter>/<Schule>`: Übersicht (Kennzahlen, Zu erledigen, Schule einrichten) · Lehrkräfte (Rolle an dieser Schule, Zugang an dieser Schule beenden) · Klassen und Schuljahr · Einladen. Keine fremden Lernstände.
- **Rechte je Schule:** Ob jemand Schul-Verwaltung ist, steht im Kollegium der Schule: `schoolTeachers/<Schule>/<Konto>/role` = `teacher` | `schoolAdmin` (mit `status` = `active`). Im Code nur `C.svSchulen()` und `C.istSchulVerwaltung(sid)` benutzen, **nie** `access/role === 'schoolAdmin'` (alte Kontorolle; gilt nur in der Übergangszeit, bis der Betreiber in der Verwaltung „Umstellen“ drückt). Zugang beenden nimmt die Schule aus dem Konto (`members/<Konto>/schools/<Schule>`); Klassenrechte gelten nur, solange die Schule der Klasse im Konto steht (Datenbankregel). `betrieb: true` im Kollegium kennzeichnet Plattformadministratoren.
- **Verwaltung:** Konto-Dialog mit Plattform-Rolle und Tabelle „Schulen und Rollen“; Übersicht mit Kasten „Testen“ (Testschule, „Mich hier eintragen“, Testklasse, Testkinder) und Seitenleiste „Ansicht wechseln“. Der Testmodus nimmt nur Kinder aus Testschulen.
- **Knöpfe:** `tbtn` mindestens 44 px; `tbtn ghost` hat einen Rahmen; Gefährliches (Entfernen, Sperren, Zugang beenden) ist `tbtn danger`; Symbole immer mit Wort. Textlinks (`dblink`) nur für Wege, nicht für Aktionen.
- **Kinderansicht** öffnet sich in einem eigenen Fenster („Kinderansicht öffnen“ im Fuß der Seitenleiste).

## 5. Kind und Anmeldung

Die Plattform legt das angemeldete Kind im selben Tab ab:

```js
const PF = (() => { try { const v = JSON.parse(sessionStorage.getItem('pf_kind') || 'null'); return v && v.code ? v : null } catch (e) { return null } })();
const URLP = new URLSearchParams(location.search);
const kindJetzt = () => ({ code: (PF && PF.code) || URLP.get('code') || '', name: (PF && PF.name) || URLP.get('name') || '' });
```

Codes sind 8-stellig (`A–H J–N P–Z 2–9`). Prüfen mit `Kern.normCode(code)` und `Kern.validCode(code)`.

## 6. Ergebnisse speichern (`plattform/kern.js`)

Eine gemeinsame Schnittstelle für alle Spiele:

```js
Kern.rundenSchluessel(t)                 // eindeutiger, sortierbarer Schlüssel (Zeit + Gerät + Nr.)
await Kern.rundeMelden(code, schluessel, runde)
```

- Die Runde landet in `act/<Code>/<Schlüssel>`, die Summen in `sync/<Code>/games/<Spiel-ID>` (`runden`, `richtig`, `falsch`, `lastRound`, `v`).
- Doppeltes Senden mit demselben Schlüssel schadet nicht, die Summe zählt nur einmal.
- Pflichtfelder der Runde: `g` (Spiel-ID, `a–z 0–9 -`, 2–40 Zeichen), `t` (Zeit), `v` (Version), `c` (richtig), `f` (falsch). Spieleigene Details kommen nach `z` (Beispiel Zehnerübergang: Version, Rechenart, Zahlenraum, Anzahl, abgebrochen, Dauer, Schrittfehler, typische Fehler, Aufgabenliste).
- Keine Lernpunkte (`lp`) senden. Sie würden den Wochen-Boss des Monsters verändern.
- Die Einführung zählt nicht als Runde.

**Postausgang, damit das Spiel offline funktioniert** (Vorlage Zehnerübergang):

```js
const OUT_KEY = () => '<kürzel>_out_v1:' + kindJetzt().code;      // pro Kind
// Runde merken: in den Postausgang, dann senden
l.push({ key: Kern.rundenSchluessel(t), runde }); speichern(l); PE && PE.statusGeaendert(); senden(false);
// senden(): Einträge der Reihe nach mit Kern.rundeMelden übertragen, erfolgreiche entfernen
addEventListener('online', () => senden(false));
setTimeout(() => senden(false), 1500);                              // beim Start Liegengebliebenes senden
```

## 7. Einstellungen-Baustein (`plattform/einstellungen.js`)

```js
const PE = window.PlattformEinstellungen || null;
if (PE) PE.init({
  spielName: 'Spielname', version: SPIEL_VERSION,
  plattformUrl: '../plattform.html#/kind',
  knopf: false,                                   // Zahnrad sitzt in der eigenen Kopfleiste (.zr-rund)
  funktionen: { ton: false, musik: false },       // Zeilen ausblenden, die das Spiel nicht braucht
  kind: kindJetzt,
  speicherstatus: kindJetzt().code && window.Kern ? () => ({ offen: postausgang().length }) : undefined,
  jetztSpeichern: kindJetzt().code && window.Kern ? () => senden(true) : undefined,
  abmelden: kindJetzt().code ? () => { try { sessionStorage.removeItem('pf_kind') } catch (e) {} location.href = '../plattform.html' } : undefined
});
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#gear') && PE) { e.preventDefault(); PE.oeffnen() } });
```

Weitere Optionen: `spielBereich(platz)` für eigene Einstellungen, `lehrkraft()` für feste Werte der Lehrkraft, `beiAenderung`, `beiOeffnen`, `beiSchliessen`, `abstand`, `farbe`.

Befehle: `get()` liefert `{ton, musik, wenigBewegung, schrift, kontrast}`. Dazu kommen `aufAenderung(fn)`, `neuLesen()`, `statusGeaendert()`, `zeigeKnopf(bool)`, `oeffnen()`, `schliessen()` und `istOffen()`.

Die Einstellungen stehen als Merkmale am `<html>` und lassen sich direkt im CSS nutzen:

```css
[data-pe-bewegung="wenig"] .effekt { animation: none; transition: none; }
[data-pe-kontrast="hoch"] .karte  { background: #fff; color: #000; border: 2px solid #000; }
body { font-size: calc(18px * var(--pe-schrift-faktor, 1)); }
```

Außerdem gibt es `data-pe-ton` und `data-pe-musik` (`an`/`aus`). Töne schaltet das Spiel selbst stumm.

Vorgaben der Lehrkraft sind für Kinder **nicht sichtbar**. Sie werden still angewendet, die betroffenen Zeilen fehlen im Fenster des Kindes.

## 8. Endseite (`plattform/endseite.js`)

**Entscheidung:** Auf der Endseite stehen nur die Zahl der richtig gelösten Aufgaben und ein Lob mit dem Namen des Kindes. Es gibt keine Aufgabenliste, keine Fehlerarten und keine Sterne.

```js
if (window.ZEndseite) ZEndseite.zeigen({
  richtig: 8, gesamt: 10, name: kindJetzt().name,           // ohne Name: „Super!“
  knoepfe: [ { text: 'Nochmal üben', aktion: () => … },      // 1. Knopf = Hauptknopf, höchstens 3
             { text: 'Zur Startseite', aktion: () => … } ]
});
else /* einfache Ersatzseite mit Zahl und Knöpfen */;
ZEndseite.schliessen(); ZEndseite.offen();
```

- Die Seite liegt ganzseitig über dem Spiel, im Shadow DOM (`zahlorama-endseite`), mit demselben Hintergrund wie `spiele.css`.
- Aufbau: Lob-Überschrift mit Namen, Ring mit „x von y richtig“, ein Lob-Satz mit 🔊 zum Vorlesen, dann die Knöpfe.
- Es gibt vier Lob-Stufen (100 %, ab 80 %, ab 50 %, darunter). Konfetti erscheint ab 80 %.
- Weniger Bewegung, große Schrift, Kontrast und die dunkle Ansicht sind schon eingebaut.
- Jedes Spiel legt selbst fest, was „richtig“ heißt, und schreibt das in seine Auswertung (Zehnerübergang: ohne jeden Fehler gelöst; Kontospiel: erste Eingabe stimmt).
- Übliche Knöpfe: „Nochmal üben“ · ein spieleigener Knopf (z. B. „Fehler-Aufgaben üben“ oder „Nächste Stufe“) · „Zur Startseite“.

## 9. Lizenzsperre (`plattform/sperre.js`)

Läuft beim Laden der Nachricht der Lehrkraft:

```js
let cmd; try { cmd = await Kern.readCmd(code) } catch (e) { return }
if (window.ZSperre && await ZSperre.pruefen(cmd, p => Kern.cTry(p))) ZSperre.zeigen(kindJetzt().name);
```

- Gesperrt wird, wenn `schoolIndex/<sid>/sperrAb` erreicht ist. Die Schule kommt aus `cmds/<Code>.pf.sid`.
- Ohne Verbindung oder ohne Schule wird nie gesperrt. Der Spielstand bleibt erhalten.

## 10. Vorgaben der Lehrkraft (optional)

Wie im Zehnerübergang:
- Die Vorgaben stehen in `cmds/<Code>/vorgaben/<Spiel-ID> = {…, frei, t}`. Auf dem Gerät liegt eine Kopie, damit sie auch offline gelten.
- `frei: false`: Die Einstellungen sind fest, das Menü zeigt nur „Starten“.
- `frei: true`: Die Vorgabe ist nur die Startauswahl. Sie wird nur übernommen, wenn `t` neuer ist als beim letzten Mal.
- Die Lehrkraft setzt sie auf der Seite „Vorgaben“ in `lehrkraft.html` mit `Kern.sendVorgabe`.

## 11. Auswertung für Lehrkräfte (`<spiel>/lehrkraft.html` + `auswertung.js`)

Lädt `../plattform/ds.css`, `../plattform/style.css`, `../config.js`, `../plattform/fehler.js`, `../plattform/icons.js`, `../plattform/katalog.js`, `../plattform/kern.js`, `../plattform/rahmen.js` und `../plattform/auswertung-lehrkraft.js`.

**Rahmen (seit 23.12.2026): `plattform/auswertung-lehrkraft.js`.** Er übernimmt alles, was in allen Auswertungen gleich ist: Design (hell/dunkel, Seitenleiste einklappen, Menü am Handy), Seitengerüst mit Seitenleiste, Anmeldung bzw. Anmeldeseite, Kinderliste, Laden der Runden (4 Kinder gleichzeitig, Fehler je Kind gezählt), Zeitraum 7 Tage / 30 Tage / Alles, Stand, Übersicht „eine Zeile je Kind“, Klassenverlauf über 8 Wochen, Drucken und Aktualisieren. **Im Spiel bleibt der Inhalt:** Kennzahlen, Fehleranalyse, Kinderseite, Förderhinweise, „So wird gerechnet“, Vorgaben-Felder.

```js
const R = ZAuswertungLK.einrichten({ C, spiel: SPIEL, name: 'Kontospiel', eintrag: 'Kontospiel', tageKey: 'ks_lk_tage',
  chip: '<img src="icons/icon-192.png" …> Kontospiel', auswerten: rs => auswerten(rs), zeichne: () => zeichne() });
const { ic, shell, kpi, panel, tag, pct, fmtD, fmtDT, fmtDauer, S, kinder, laden, datenVon, zeitraum, zeitText, stand, ovSeite, verlaufHTML } = R;
function zeichne() { if (!C.K) return; /* Seite wählen */ R.anzeigen(html); }
R.start();
```

Optionen: `filter` (welche Runden zählen, Standard `r.g === spiel`), `verlaufFilter`, `verlaufWert: a => ({ aufgaben, gut })`, `verlaufWas`. `R.ovSeite({ posKopf, nKopf, zeile: (kind, a) => ({ n, pos, h: { t, k } }) })` baut die Übersicht. Drucken: Knopf mit `id="drucken"` (oder `R.druckKnopf()`).

- **Anmeldung:** dieselbe Klassen-Anmeldung wie die Plattform (`mm_tcred` im sessionStorage).
- **Kinderliste:** `Kern.kinderListe(T)`. Sie ist die eine Liste für alle Spiele.
- **Daten:** Runden kommen aus `act/<Code>` (gefiltert nach `g`), Summen aus `sync/<Code>/games/<id>`.
- **Seitenleiste:** kommt von `rahmen.js` aus `katalog.js` (`seiten`).
- **Fehlermeldungen:** über `ZFehler` (`fehler.js`), also verständlich und höchstens drei Sätze.
- **Adressen:** Klasse `#/`, Kind `#/kind/<Code>`, Fehler `#/fehler`.
- **Inhalt:** Kennzahlen, Förderbedarf und typische Fehler. Dazu ein aufklappbarer Block „So wird gerechnet“ (`.fa-how`), der nur die tatsächlich verwendeten Regeln nennt. Keine technischen Angaben.
- **Lernstand in der Plattform:** `plattform/lernstand.js` bewertet einen Bereich erst ab 10 Aufgaben. Ein neues Spiel braucht dort eigene Regeln, sonst erscheint es nicht im Lernstand.

## 12. Neues Spiel anmelden – Checkliste

1. Ordner `_vorlage/` kopieren und umbenennen (`index.html`, `lehrkraft.html`, `auswertung.js`), dazu `icons/` anlegen.
2. **`plattform/katalog.js`:** Eintrag ergänzen mit `id` (dieselbe Kennung wie im Spielekatalog der Verwaltung, Cloud `platform/games/<id>`; dort kommen aktiv/inaktiv und Titel her), `icon`, `titel`, `kurz`, `symbol`, `bereich`, `zweck`, `beschreibung`, `start`, `auswertung`, `auswertungKind` und `seiten` (`[Kennung, Titel, Symbol, Adresse]`). Mit `bereit: true` wird das Spiel sichtbar.
3. **`sw.js`:** alle neuen Dateien in `CORE` eintragen und die Nummer in `CACHE` erhöhen. Das gilt auch für jede Änderung an bestehenden Dateien, damit die Geräte die neue Fassung laden.
4. Grundgerüst (Abschnitt 3), Kopfleiste und Hintergrund (4), Stufen freischalten (4a, falls das Spiel Stufen hat), Kind (5), Ergebnisse mit Postausgang (6), Einstellungen (7), Endseite (8) und Sperre (9) einbauen.
5. **Datenbankregeln:** `act` und `sync` erlauben jede Spiel-ID. Für ein normales Spiel ist keine Regeländerung nötig.
6. Testen: Tablet hoch und quer, Handy 390 px und 320 px, Handy quer, dunkel, große Schrift, starker Kontrast, offline. Es darf keinen waagerechten Überlauf geben.

## 13. Arbeitsweise

- Nur in der Arbeitsfassung auf dem Mac arbeiten (`Lernplattform-Huelle/`). Der Ordner `Archiv (alte Fassungen)/` wird nicht mehr bearbeitet.
- Mehrere Sitzungen arbeiten parallel. Vor dem Überschreiben einer Datei prüfen, ob sie sich inzwischen geändert hat.
- Der Betreiber lädt geänderte Dateien selbst auf GitHub hoch.
- Kinderspiel-Code nur ändern, wenn es nötig ist. Bei jeder Änderung die Versionsnummer des Spiels erhöhen (`SPIEL_VERSION`).
