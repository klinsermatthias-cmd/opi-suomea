# Chronik: Wie Opi suomea und der Deutsch-Trainer entstanden sind

Für künftige Claude-Chats: was wann gebaut, versucht, verworfen und warum. Details stehen in `docs/entscheidungen.md`, `docs/archiv/entscheidungen-*.md` und in den Commits. Keine Lernergebnisse hier – die liegen nur im privaten Repo.

## 1. Kurzüberblick (Stand 7.12.2026)

- **Opi suomea**: Finnisch-Lern-PWA für Matthias (Start von null), statisch auf GitHub Pages, Sync über Supabase, KI über OpenRouter/Gemini (kostenlos). **422 Commits** an 22 Arbeitstagen (5.10.–7.12.2026).
- **Deutsch-Trainer**: Schwesterprojekt für Aurora, seit 6.10. dieselbe Engine; Inhalte, Einstellungen, Fortschritt getrennt. **375 Commits** (davon viele „Engine übernommen“).
- **Inhalte Opi suomea**: 58 Themen (8 Grundthemen t01–t08 in `js/inhalte.js`, 50 in `lektionen/lektionen.json`), 854 Vokabeln = 1.708 Karten (beide Richtungen), 1.495 Übungen (inkl. ausgeblendete).
- **Code**: 25 Skripte in `js/` mit 14.792 Zeilen; 9 Werkzeuge in `tools/*.mjs`, 9 Prüfmodule in `tools/pruefen/`.
- **Prüfungen**: jeder Push läuft durch Lint + `tools/pruefen.mjs` (Inhalte, Engine, Abgleich, Playwright); Berichte in `docs/pruefungen/` (6 + 12 Deutsch-Trainer), `docs/simulationen/` (4 Läufe, u. a. 180 Tage).
- **Arbeitsweise**: erst erklären, dann fragen, dann ändern; jede Option mit eindeutigem Code (seit E-1007-1); Push nur mit OK.
- **Chats**: Hauptchat „App-Engine: Funktionen“ (Gen. 5), „Opi suomea (Lerninhalte)“, „Deutsch-Trainer (Lehrinhalte)“; zeitweise ein Simulations-Chat. Generationen und IDs: `docs/chats/sessions.md`.
- **Pause**: 27.–30.10. und 1.11.–1.12. keine Commits (Sparmodus, nur Ideen sammeln).

### Commits je Tag

| Tag | Opi suomea | Deutsch-Trainer |
|---|---|---|
| 05.10. | 34 | 1 |
| 06.10. | 62 | 36 |
| 07.10. | 53 | 14 |
| 08.10. | 45 | 17 |
| 09.10. | 29 | 9 |
| 10.10. | 14 | 10 |
| 11.10. | 8 | 4 |
| 12.10. | 24 | 12 |
| 13.10. | 55 | 51 |
| 14.10. | 33 | 29 |
| 15.10. | 10 | 20 |
| 19.10. | 3 | 32 |
| 20.10. | 4 | 52 |
| 21.10. | 2 | 12 |
| 22.10. | 2 | 13 |
| 25.10. | 13 | 22 |
| 26.10. | 6 | 8 |
| 31.10. | 1 | – |
| 02.12. | 1 | 2 |
| 03.12. | 6 | 15 |
| 04.12. | 3 | 2 |
| 07.12. | 14 | 14 |

Viele Deutsch-Trainer-Commits sind Engine-Übernahmen; ab 19.10. lag der Schwerpunkt dort auf Inhalten.

## 2. Etappen

### Etappe 1 – Start und Stabilität (5.10.2026)
Commits `96bf4f9`–`bdda075` (34).
- **Neu**: Einzeldatei-App (190 KB) aus dem Claude-Projekt „Matthi Finnisch“ hochgeladen und nach Claude Code umgezogen; Lektionen in `lektionen/lektionen.json`; Tab „Einstellungen“; `tools/pruefen.mjs` mit Action „nur grün veröffentlichen“.
- **Neu**: sicherer Sync (Vergleich-und-Tausch beim Hochladen, Zusammenführen statt Überschreiben), strenge Lektionsübernahme, Start ohne Cloud, Zeitlimits, Rettungsansicht, Löschschutz (Eintippen zur Bestätigung, Sicherung, Wiederherstellen).
- **Neu**: strenge Freischaltung (alle `req` ≥ 80 %), Voraussetzungen sichtbar, Freischaltversuch; KI-Protokoll und „KI lag falsch?“; Statusbegriffe neu/frisch/gefestigt/sicher; Lehrplan nach Alltagssituationen.
- **Geändert**: Vokabeln als **echte getrennte Karten je Richtung**. Vorher eine Karte mit wechselnder Richtung – die schwere Richtung kam zu selten.
- **Verworfen**: Sprechtraining (Wunsch von Matthias: keins).
- **Codes**: Arbeitsweise „erst fragen“ (noch ohne Codes).

### Etappe 2 – Umbau und gemeinsame Engine (6.10.2026)
Commits `b88f7a6`–`87748ab` (62).
- **Umbau Stufe 1/2a/2b**: Einzeldatei in mehrere Skripte, Prettier, `aiCall` statt `claude`; Notfall-Version als Einzeldatei; Rückweg-Branch `sicherung/vor-umbau`.
- **Engine-Auslagerung**: `js/app.js` (APP, Texte), `farben.css`, `sprache.js`; Einstufungstest als Engine-Funktion; Action „Engine übernehmen“ in den Deutsch-Trainer; Service Worker mit eigenem Cache je App; `?v=<Commit>` an Skriptadressen.
- **Neu**: Vokabelhilfe, „Frag Opettaja“, Regelfragen, erzwungene Hinweistexte `h`, Wörter zuerst, Pause statt Abbrechen, neue Formate `les`/`sch`/`dlg`, Wortschatz (eigene Wörter, Problemwörter, Paare), Überblick, KI-Üben (Schreiben, Rollenspiel), `FMT`-Schnittstelle, `docs/ideen.md`; Themen t09/t10.
- **Neu**: KI-Übungen werden erst nach **Claudes Prüfung** geübt (`ki-pruefung.json`, Variante B).
- **Stabilität**: endlose KI-Runden, `S.activeDone`, `DIRTY`; Service Worker liefert für Skripte nie die Startseite, Auto-Neuladen; Merkzeichen `resets`/`wiped`, `restoreWins`; Pages-Retry; Workflows werden nicht mit übernommen.
- **Zurückgenommen**: „Aufgaben von Claude“ gebaut (`b4d2358`), am selben Tag entfernt (`87748ab`, als „nicht gewünscht“ verstanden), am 7.10. wieder eingebaut (E-1007-2). Das Missverständnis war der Anlass für die Code-Regel E-1007-1.
- **Verworfen**: „Vorlernen statt Zufall“ bei Vokabeln.
- Drei Code-Chats eingerichtet (`19289f1`).

### Etappe 3 – Codes, Lehrplan, Simulation (7.10.2026)
Commits `4832656`–`e808c8c` (53).
- **E-1007-1**: jede Option bekommt einen nie wiederholten Code; ohne OK zu einem Code kein Push.
- **Lehrplan** nach finnischen Lehrwerken; t11–t19 (A1 komplett, F-1007-22), Entwürfe t20–t27; Unterthemen x.2/x.3 (F-1007-31, E-1007-86); Abdeckungsliste; Übungen aufgestockt.
- **Neu**: Übungsauswahl über `S.exLog`, Gesamtcheck E-1007-13 bis -19; Problemwörter ⚠ erst nach 3 Tagen (E-1007-22); „Schwächen nach Thema“ als Beobachtung (E-1007-6); `tools/simulation.mjs` und Simulation über Knöpfe (E-1007-83).
- **Pakete A–E** (E-1007-50 bis -77): keine Fehler lernen, Wiederholungsplan ohne Aufschaukeln, Zuverlässigkeit, Bedienung/Tagesplan, Tokens sparen.
- **Fehler gefunden**: Ausweiche auf ein schwächeres Modell wurde dauerhaft gespeichert → jetzt nur 15 Minuten (E-1007-38 bis -41). Hochladen erst nach Rundenende (E-1007-82, durch Simulation gefunden).
- **Später zurückgestellt**: E-1007-8 (Themen nach Schwächen vorziehen) – Tippfehler landeten bei t01/t05 und verzerrten die Zuordnung (F-1013-A3).
- Regeln zur Chatlänge (E-1007-90, -92), erste Übergabe-Dateien.

### Etappe 4 – Gesamtprüfung, Lehrinhalte, Token-Sparen (8.10.2026)
Commits `1eb8060`–`f965f91` (45).
- **Gesamtprüfung** (E-1007-94/-95, höchster Aufwand): kein kritischer Befund; Paket E-1008-20.
- **CI rot** wegen anderer Schrift im Runner (DejaVu Sans, Tabelle t13b 416 px breit) → Tabellen schmaler (F-1008-1, E-1008-21).
- **Neu**: schwache Voraussetzung höchstens 7 Tage (E-1008-5); Lektionen getrennt vom Lernstand (E-1008-7); Deutsch: Großschreibung zählt (E-1008-9); Pakete E-1008-57/-58/-59/-62 (Autokorrektur aus, „Nur vertippt“, Ausrutscher, Stimme, `vocAlt`).
- **Simulation 180 Tage** (S-1008-12): kein Datenverlust. Simulations-Chat im zweiten Konto (E-1008-24).
- **Prüfung der Lehrinhalte** durch den Simulations-Chat (S-1008-24 bis -72), Wortprüfung (S-1008-73), Themenplan bis B1 (S-1008-88); keine doppelten Wortkarten (F-1008-3).
- **Token-Sparen Schritt 1** (S-1008-97 bis -107): Archiv, Startdateien `docs/chats/`, `tools/thema.mjs`, `pruefen` in Module.
- **Modellvergleich** über OpenRouter (E-1008-43): Gemini Flash gegen Claude Haiku.
- **Bewusst nicht umgesetzt**: S-1008-14; S-1008-32/-33 (Wörter stehen schon in Theorie-Tabellen), S-1008-45.

### Etappe 5 – OpenRouter, strenge Bewertung, Quellenpflicht (9.–11.10.2026)
Commits `1966828`–`5e657e3` (29) und `75be3ab`–`d50f247` (22).
- **Wechsel** von Gemini direkt auf OpenRouter (F-1009-2, vorbereitet in E-1008-42); Gemini bleibt als Anbieter.
- **Neu**: „Noch nicht gelernt?“ (E-1009-3 statt Variante -2); Endungslücken streng (E-1009-12, Anlass: „kirjastona“ wurde als richtig gewertet), E-1009-14; Fehler-Knopf in Übungen (E-1009-20), Prüfvermerk (E-1009-23), bestätigte Fehler gehen nicht erneut in neue KI-Übungen (E-1009-21).
- **Regeln**: Prüflisten für jede Meldung und Fehlerart (E-1009-15/-16, F-1009-10); Umsiedeln von Chats, höchstens 8 Generationen (E-1009-18); **Quellenpflicht** für jede finnische/deutsche Form (E-1009-26, `tools/quellen.mjs`).
- **Zurückgestellt**: Dialoge natürlicher machen (F-1008-15, Hinweis aus Muttersprachler-Sicht) – erst mit mehr Grammatik.
- **Sync-Fehler (10.10.)**: Die Cloud speichert Zeitstempel in Mikrosekunden, der Vergleich lief mit Millisekunden → **jeder Upload scheiterte** still (E-1010-3). Ein PATCH ohne Wirkung meldete Erfolg → Ausweichweg mit Nachlesen (E-1010-4).
- **Neu**: Import des Einstufungstests (E-1010-2), E-1010-5; Bericht automatisch in die Cloud (E-1010-6) + `tools/bericht-holen.mjs`; automatische Auswertung als Routine (F-1010-1/-3).
- **Geändert/zurückgenommen**: Effort `high` für alles (F-1011-1) → am 12.10. Standard `medium` (T-1012). Danach Sparflamme: nur Ideen sammeln.

### Etappe 6 – Ideen entschieden, Token-Sparpaket (12.10.2026)
Commits `876b150`–`6de8b50` (24).
- Hauptchat Generation 4. Alle offenen Ideen einzeln entschieden (E-1012-27): bleiben mit Codes auf der Ideenliste.
- **Verworfen**: Sprachausgabe in besserer Qualität (E-1012-12) – Cloud-Stimmen kosten oder brauchen Schlüssel; Gerätestimmen bleiben.
- **Token-Sparpaket** T-1012-9 bis -22: Kurzmodus von `pruefen`, `tools/ci-status.mjs`, `quellen.mjs`, CLAUDE.md von 15,9 auf 11,9 KB; Verwaltung ohne Rückfrage (T-1012-12).
- Prüfung der Deutsch-Inhalte (E-1012-28 bis -30); Deutsch-Trainer-Chat Generation 2.

### Etappe 7 – Großer Funktionstag (13.10.2026)
Commits `2875d27`–`0435781` (55).
- **Lehre aus Git**: Auswertungs-Branch mit Merge-Commit per `git merge origin/main` aktualisieren, nicht rebasen (alte Konflikte würden erneut abgespielt).
- **E-1013-1**: Sync ohne Uhrvergleich zwischen Geräten (S-1012-121), Unicode-Normalform NFC, Antwort 429 meldet nicht mehr ab, Sommerzeit, ehrliches Löschen. E-1013-2.
- **Neu**: Hörmodus (S-1013-19); Formate `luk` (Lückentext) und `zuo` (Zuordnen) (S-1013-20); Ausblenden mit `aus: true` statt Löschen (S-1013-33); Prüfmodus (S-1013-37); Verlauf `S.history` (S-1013-39); Zeitraster (S-1013-41); Musterlösung immer zeigen (S-1013-42); selbst werten (S-1013-43); `mc` seltener, KI-Übungen je Thema erst wenn es sitzt (S-1013-47/-48); schnelles Hinzufügen (S-1013-49).
- **Privates Repo** für Auswertungen (S-1013-40): Ergebnisse nie mehr ins öffentliche Repo.
- **Abgeschaltet**: automatische Auswertung (F-1013-12, Wunsch von Matthias) – Wecker gelöscht, Starter-Chat archiviert; Berichte wieder selbst im Inhalts-Chat hochladen.
- **Umorganisiert**: Der Simulations-Chat (zweites Konto) wird vorläufig Hauptchat (S-1013-25/-26), weil das Hauptkonto am Limit war; er arbeitet alle offenen Punkte ab, die anderen Chats pausieren.
- `ki.js` geteilt (1.524 Zeilen > Grenze 1.500). Deutsch-Trainer-Themen neu gegliedert (S-1013-34 bis -36).

### Etappe 8 – Lernschritte und Simulationsbefunde (14.–15.10.2026)
Commits `c06d244`–`6d6d6ed` (43).
- **Lernschritte** (S-1014-1): ein Thema wird in Schritten gelernt; alle 58 Themen in 9 Etappen aufgeteilt (S-1014-6). Im Lernschritt nach zwei Fehlversuchen eine andere Übung derselben Regel (S-1014-10).
- **Rundengröße** (S-1014-3): Matthias schlug 30 vor; Kompromiss: Wiederholung/Extra-Üben 20 (vorher 8), Freischalt-Runde 25 (vorher 15), erstes Lernen 15.
- **Fehlerarten** (S-1014-4); Simulationsbefunde S-1014-7 bis -14 (u. a. Themenabstand höchstens 60 Tage); „Kenne ich schon“ 60 Tage (S-1014-21).
- **Zurücksetzen rückgängig** (S-1014-25): Anlass war ein versehentlich zurückgesetztes Thema; gerettet über den Tagesstand.
- **Deutsch-Trainer**: Grammatik zuerst (`grammarFirst`, D-1014-43/-44), D-1014-47 bis -50; Sicherheitskopien aufräumen (D-1014-81); lange Läufe als Datei (D-1014-78/-79).
- **Neu**: eigene Wörter wie Kurskarten (S-1014-50/-51), Vorgriff-Prüfung `tools/vorgriff.mjs` (S-1014-52/-53), Open Book (S-1014-54).
- Kind-Chats für Deutsch-Trainer und Lernschritte; Hauptchat und Simulations-Chat je Generation 4.

### Etappe 9 – Deutsch-Trainer im Vordergrund, Tiefenprüfung (19.–26.10.2026)
Commits Opi `9d6db6d`–`43fbe70` (30); Berichte der Tiefenprüfung im Deutsch-Trainer `docs/archiv/pruefung-2026-10-25/`.
- **Organisation**: „ein Chat für alles“ und Prüfregel – günstige Prüfungen immer, teure kritisch hinterfragen (D-1019-11). Antwort nachträglich ändern (D-1019-4).
- **CI**: Runner auf `ubuntu-24.04` festgelegt (die neue Version hatte kein Playwright-Chromium); Zeitgrenze 30 Minuten statt bis zu 6 h Hängen, Browser im Actions-Cache (D-1025-1).
- **Neu**: Unicode-Prüfung (D-1020-7); Wortkarten mit Wortart im Deutsch-Trainer (D-1020-29); `noTopicWords` (D-1020-48); Vorgriff „bekannt“ und `tools/verbformen.mjs` gegen DWDS (D-1021-7/-12); Antipp-Prüfung für alle Textfelder (D-1022-5); Lernschritt sofort wiederholen (D-1022-16).
- **Supabase**: Rechte-Umstellung des Anbieters ab 30.10. vorbereitet (D-1019-84).
- **Tiefenprüfung 25.10.**: KI-Antworten vereinheitlicht (ein Text statt Liste ließ „Fortschritt“ abstürzen, D-1025-21); Service Worker lädt index.html mit `no-cache` (D-1025-24); pausierte Runde auf zwei Geräten – die weiter fortgeschrittene gewinnt (D-1025-22, erst Branch, dann gemergt); Massentest Antwortbewertung: 16.489 richtige und 26.615 falsche Varianten, keine falsche als richtig (D-1025-12); KI-Aufträge geschärft, Lerner-Texte nur als Daten (D-1025-17).
- **Stiller Prüfausfall gefunden** (D-1025-27): `git show` mit 1-MB-Puffer scheiterte an der großen `lektionen.json` des Deutsch-Trainers → die Nur-hinten-anhängen-Prüfung lief tagelang nicht.
- **Neu**: Teilpunkte bei mehreren Feldern (D-1025-18); „Meine Schwächen“ (D-1025-19); ausgeblendete Übungen als kleiner Platzhalter im Gerät (D-1025-2, rund 26 % weniger Speicher im Deutsch-Trainer).
- **Aufgeräumt**: `js/bewertung.js` aus `uebungen.js` (D-1025-3); CLAUDE.md 11,4 → 7 KB (D-1025-4); Entscheidungen 7.–20.10. ins Archiv (D-1025-28); Handy-Ansichten bei 390 px geprüft (D-1025-25); Schlüsselsuche sauber (D-1025-26).
- **Offen gelassen** (selten, ohne Datenverlust): Zähler bei parallelem Offline-Lernen, zwei Tabs, Ersatzpfad ohne Vergleich (D-1025-22 F3–F5; F3 später in E-1207-2 gelöst).

### Etappe 10 – Drei Chats und Pause (31.10.–1.12.2026)
Commit `a9836f1`.
- **E-1031-4**: wieder drei Chats – Hauptchat „App-Engine: Funktionen“ (E-Codes) und je ein Inhalts-Chat (F, D). Engine-Wünsche der Inhalts-Chats gehen an den Hauptchat.
- Danach einen Monat keine Commits; Befunde und Wünsche wurden gesammelt (E-1031-1 bis -3).

### Etappe 11 – Funktionsverzeichnis und Thementermine (2.–4.12.2026)
Commits `764c146`–`f15010f` (10).
- **E-1202-8**: `docs/funktionen.md` (Index mit 233 Funktionen, Knotenpunkte, Konflikte) + `docs/funktionen/<bereich>.md`; `pruefen` prüft, dass die Namen im Code existieren, und verlangt jede Einstellung und jeden Schalter im Verzeichnis (E-1202-12).
- **E-1202-9/-1/-2**: alle Termin-Regeln in `js/termine.js`; unter 80 % halber Abstand, Wiederlernen nach Rückfall mit 20 % des alten Abstands; Tagesbudget „Themen-Wiederholungen pro Tag“. Rückweg `sicherung/vor-termine`.
- **Fehlerpaket** (E-1031-1): Ersatzübung zählt nicht, Teilpunkte ungerundet (79,5 % bleibt unter 80), keine doppelten Schwächen. Lernschritte wurden nach dem Wörterlernen übersprungen → behoben (E-1202-10).
- **Offline** (E-1031-2): nach Netzfehler 2 Minuten „KI offline“, freie Antworten sofort selbst bewerten.
- **Datenschutz** (E-1031-3): Lernergebnisse aus öffentlichen Dokumenten entfernt.
- **Zurückgenommen nach einem Tag**: fester Schalter `noAiGen` „Übungen nur von Claude“ (E-1202-4) → Einstellung „Neue Übungen von …“ in beiden Apps (E-1203-9); der Schalter setzt nur noch den Standard.
- **E-1203-1 bis -5**: OpenRouter mit Ausweich-Modellen; Abgleich verliert keine Kartenänderung ohne Bewertung, eingespielte Sicherung wird nicht von einem zweiten Gerät überschrieben (`applyRestore`); Themen-Rückstand pausiert neue Themen (E-1202-11); Verlauf mit Fehlerarten und Monatsübersicht (E-1202-5).
- **Falscher Alarm**: „Notfall-Version ohne Lektionen“ im Deutsch-Trainer kam aus der Simulation selbst (E-1203-5). Engine-Übernahme endet rot bei abweichenden Workflows (E-1203-4).
- **Deutsch-Trainer**: Lernpfad (D-1203-1), lange Lesetexte in 7 Paketen (D-1203-3/-4). Hauptchat Generation 5, Deutsch-Trainer-Chat Generation 3.

### Etappe 12 – Wächter, Aufteilung, Gesamtprüfung Dezember (7.12.2026)
Commits `c4c4041`–`9f255cc` (14) und Branch `pruefung/2026-12`.
- **Abgleich-Wächter** (E-1207-13): jedes Feld aus `defaultState()` und jedes `S.<name>` muss beim Zusammenführen in beide Richtungen erhalten bleiben; ein Feld ohne Testbeispiel lässt die Prüfung scheitern.
- **Lint** (E-1207-14): ESLint über alle Skripte vor `pruefen.mjs`, auch im Deutsch-Trainer.
- **Datensicherheit** (E-1207-2): Cloud-Zeile der anderen App wird nie übernommen; unlesbarer Stand bleibt als `-defekt-`-Kopie; Ausweichweg liest nach. Unbekannte Voraussetzung lässt die Themenseite nicht mehr abstürzen (E-1207-1). Fehler-Training mischt alte und neue Fehler (E-1207-3).
- **Inhalte**: neue `zuo`/`ord`-Übungen t01–t19c, Doppel t04#35 ausgeblendet (E-1207-12); Beispielsatz auf der Vokabelkarte (E-1207-5).
- **Aufteilung**: eine Stelle für Übernahmen `onStateReplaced` (E-1207-16); `daten.js` → `daten.js`/`abgleich.js`/`sync.js` (E-1207-17, Rückweg `sicherung/vor-datenteilung`); `GLOSS_EXTRA` in `js/glossar.js` (E-1207-19); gemeinsamer KI-Kern `aiTryModels`, `ki-pruefung.js` (E-1207-15/-18).
- **Neue Regel** E-1207-20: Funktionen über 100 Zeilen beim Ändern in benannte Teilschritte zerlegen.
- Gesamtprüfung Dezember mit Chronik (E-1207-25).

### Nebenlinie – Deutsch-Trainer (5.10.–7.12.2026)
Eigenes Repo `deutsch-trainer`; Engine kommt nur über „Engine übernehmen“, Inhalte entstehen dort.
- **5.–6.10.**: eigene Einzeldatei-App hochgeladen, am 6.10. auf die gemeinsame Engine umgestellt (deutsche Oberfläche, Einstufungstest bleibt, Fortschritt übernommen); Service Worker mit eigenem Cache.
- **7.–12.10.**: Code-Regel und Chat-Namen übernommen; Einstufungstest erweitert (D-1010-1/-2); mindestens 30 Übungen je Thema (D-1011-5); Themenentwürfe aus dem Simulations-Chat (D-1012-19).
- **13.10.**: Themen geteilt und Theorie neu gegliedert (d01/d01b, d04/d04b, d06/d06b, d08/d08b; S-1013-34/-35).
- **14.–15.10.**: Lernschritte, Fehlerarten, Wortschatz-Pakete w01–w06 (S-1014-12), Vorgriffe in Lernschritten behoben (D-1014-57 bis -59), Übungen „Fehler finden“ und „Satz umformen“ (S-1014-15).
- **19.–22.10.**: große Grammatik-Prüfung (D-1019) mit Theorie-Neufassungen auf Branches, Reihenfolge und `req` vereinheitlicht (D-1019-57 bis -59), Übersichtsthema d34 „Wer? Wen? Wem?“, Fälle-Paket d35/d36 (D-1022-10 bis -14); Ziel bleibt B2 (D-1020-22).
- **25.10.**: Tiefenprüfung (Schlüssel, Sync, Bewertung, Theorien, Simulation) – Ergebnisse flossen in die Engine (Etappe 9).
- **3.–7.12.**: Lernpfad (D-1203-1), lange Lesetexte (D-1203-3/-4), D-1207-1 bis -4; neue Übungen standardmäßig nur von Claude (E-1203-9).

### Querschnitt – Datenverlust-Risiken und Lösungen
Fortschritt darf nie verloren gehen; diese Fälle wurden gefunden und geschlossen (in zeitlicher Reihenfolge):
- **5.10.** Ein Gerät überschreibt den Cloud-Stand des anderen → Hochladen mit Vergleich (CAS), Zusammenführen statt Überschreiben, Start ohne Cloud möglich, Rettungsansicht.
- **5.10.** Versehentliches Löschen → Eintippen zur Bestätigung, automatische Sicherung, Wiederherstellen.
- **6.10.** Gelöschter oder wiederhergestellter Stand kommt über ein anderes Gerät zurück → Merkzeichen `S.resets`, `S.wiped`, `restoreWins`.
- **6.10.** Service Worker lieferte für ein Skript die Startseite (App startete kaputt) → nie mehr; `?v=<Commit>` erzwingt frische Skripte.
- **7.10.** Hochladen mitten in der Runde erzeugte Konflikte → erst nach Rundenende (E-1007-82).
- **8.10.** Lektionen und Lernstand vermischt → getrennt gespeichert (E-1008-7); Simulation über 180 Tage ohne Verlust.
- **10.10.** Jeder Upload scheiterte still (Mikrosekunden) → E-1010-3; PATCH ohne Wirkung → Nachlesen (E-1010-4).
- **13.10.** Abhängigkeit von Geräteuhren, voller Speicher, Abmelden bei 429 → E-1013-1.
- **14.10.** Thema versehentlich zurückgesetzt → „Zurücksetzen rückgängig“ (S-1014-25); Sicherheitskopien aufräumen ohne Verlust (D-1014-81).
- **25./26.10.** Pausierte Runde auf zwei Geräten doppelt → weiter fortgeschrittene gewinnt (D-1025-22); Rückkehr in die App lädt sofort hoch (F2); Rückfrage vor sehr alter Sicherung (F7).
- **3.12.** Kartenänderung ohne Bewertung ging beim Abgleich verloren; eingespielte Sicherung wurde von einem zweiten Gerät überschrieben → E-1203-2 (`mt`, `applyRestore`).
- **7.12.** Cloud-Zeile der anderen App, unlesbarer Stand, Ausweichweg ohne Vergleich → E-1207-2; jedes Feld durch den Abgleich-Wächter abgesichert (E-1207-13).

### Querschnitt – Chats und Generationen
Genaue Zuordnung und IDs nur in `docs/chats/sessions.md`; Regeln in `docs/chats/regeln.md`.
- **5.–6.10.**: Arbeit aus dem Claude-Projekt nach Claude Code umgezogen; drei Code-Chats (Funktionen, Inhalte, Deutsch-Trainer).
- **8.10.**: Simulations-Chat (S-Codes) im zweiten Konto (E-1008-24); prüft Inhalte, simuliert, macht Vorschläge.
- **9.–12.10.**: Umsiedeln-Regel (E-1009-18, höchstens 8 Generationen); Inhalts-Chat Gen. 2 und 3, Hauptchat bis Gen. 3, dann Gen. 4 (12.10.); Deutsch-Trainer-Chat Gen. 2.
- **13.10.**: Auswertungs-Starter archiviert (F-1013-12); Simulations-Chat übernimmt vorläufig (S-1013-25/-26).
- **14.10.**: Kind-Chats für Deutsch-Trainer und Lernschritte; Simulations-Chat Gen. 4.
- **19.10.**: „ein Chat für alles“ (D-1019-11), vor allem im Deutsch-Trainer; Deutsch-Trainer-Chat Gen. 3 (22.10.).
- **31.10.**: wieder drei Chats mit E-/F-/D-Codes (E-1031-4).
- **4.12.**: Hauptchat Gen. 5, neuer Deutsch-Trainer-Chat.

### Querschnitt – Werkzeuge (erstes Erscheinen)
- **5.10.** `tools/pruefen.mjs` (seit 8.10. in Module `tools/pruefen/*.mjs` geteilt: befunde, durchlauf, hilfen, inhalte, ki, sicherungen, sprachen, statisch, sync).
- **7.10.** `simulation.mjs` · **8.10.** `thema.mjs` · **10.10.** `bericht-holen.mjs` · **12.10.** `ci-status.mjs`, `quellen.mjs` · **14.10.** `vorgriff.mjs` · **21.10.** `verbformen.mjs` · **7.12.** `lint.mjs`.
- Skripte in `js/`: 17 beim Umbau am 6.10.; dazu `ki-auswertung.js`, `verlauf.js` (13.10.), `bewertung.js` (26.10.), `termine.js` (2.12.), `abgleich.js`, `sync.js`, `glossar.js`, `ki-pruefung.js` (7.12.).

## 3. Was schon versucht wurde

| Idee / Versuch | Ergebnis | Warum | Code / Datum |
|---|---|---|---|
| Eine Vokabelkarte mit wechselnder Richtung | ersetzt durch zwei Karten (`-r`) | schwere Richtung kam zu selten | 5.10. |
| Sprechtraining | nicht gebaut | ausdrücklich nicht gewünscht | 5.10. |
| Alles in einer HTML-Datei | aufgeteilt in Skripte; Einzeldatei nur als Notfall-Version | zu groß für Pflege und Tokens | Umbau 6.10. |
| „Aufgaben von Claude“ | gebaut, entfernt, wieder eingebaut | Missverständnis über eine Rückfrage | E-1007-2, Anlass E-1007-1 |
| Vokabeln „Vorlernen statt Zufall“ | verworfen | kein Nutzen gegenüber Wörter-zuerst | 6.10. |
| KI-Übungen direkt üben | nur nach Claudes Prüfung | KI-Übungen enthielten Fehler | Variante B, 6.10.; S-1013-48 |
| Ausweich-Modell dauerhaft speichern | nur noch 15 Minuten | App blieb auf schwächerem Modell hängen | E-1007-38 bis -41 |
| Themen nach „Schwächen nach Thema“ vorziehen | zurückgestellt | Tippfehler verzerren die Zuordnung | E-1007-8, F-1013-A3 |
| Gemini direkt als einziger Anbieter | OpenRouter mit Ausweich-Modellen | Kontingent, Qualität je Modell | F-1009-2, E-1203-1 |
| Claude-API als KI | nicht umgesetzt | kostet und bräuchte eine Zwischenstelle für den Schlüssel | Grundsatz |
| Hochwertige Sprachausgabe (Cloud-TTS) | verworfen | Kosten/Schlüssel, Gerätestimmen reichen | E-1012-12 |
| Dialoge natürlicher (Muttersprachler-Hinweis) | zurückgestellt | braucht Grammatik späterer Themen | F-1008-15 |
| Endungslücken tolerant bewerten | streng | falsche Endung wurde als richtig gewertet | E-1009-12 |
| Hochladen während der Runde | erst nach Rundenende | Simulation zeigte Konflikte | E-1007-82 |
| Zeitvergleich in Millisekunden | an die Cloud angepasst | Mikrosekunden → jeder Upload scheiterte | E-1010-3 |
| PATCH ohne Nachlesen | Ausweichweg liest nach | PATCH meldete Erfolg ohne Wirkung | E-1010-4, E-1207-2 |
| Sync mit Uhrvergleich zwischen Geräten | ohne Uhrvergleich | Geräteuhren gehen unterschiedlich | S-1012-121, E-1013-1 |
| Automatische Auswertung per Routine (Wecker) | abgeschaltet | Wunsch von Matthias; Berichte wieder selbst im Inhalts-Chat hochladen | F-1010-1, F-1013-12 |
| Eigener Simulations-Chat im zweiten Konto | übernahm am 13.10. vorläufig die Rolle des Hauptchats | Hauptkonto am Limit; andere Chats pausierten | E-1008-24, S-1013-25 |
| Effort `high` für alles | Standard `medium` | Tokens | F-1011-1 → T-1012 |
| Rebase von Auswertungs-Branches | Merge von `origin/main` | alte Konflikte wurden erneut abgespielt | 13.10. |
| Übungen löschen oder umsortieren | nur hinten anhängen, `aus: true` | Karten-IDs und Fehler hängen am Index | S-1013-33 |
| Runden mit 30 Übungen | 15/20/25 | Kompromiss | S-1014-3 |
| Ein Chat für alles | wieder drei Chats mit E-/F-/D-Codes | Engine und Inhalte je App getrennt führen | D-1019-11 → E-1031-4 |
| Fester Code-Schalter „Übungen nur von Claude“ | Einstellung „Neue Übungen von …“ | umschaltbar ohne Code-Änderung, wird synchronisiert | E-1202-4 → E-1203-9 |
| Lernergebnisse in öffentlichen Dokumenten | entfernt, nur privat | Repo ist öffentlich | S-1013-40, E-1031-3 |
| Runner `ubuntu-latest` | fest `ubuntu-24.04` | neue Version ohne Playwright-Chromium | D-1019-8 |
| Workflows per Engine-Übernahme pushen | nicht erlaubt; abweichende Workflows stoppen | Rechte und Sicherheit | 6.10., E-1203-4 |
| Gerundete Teilpunkte | ungerundet | 79,5 % hätte als 80 % freigeschaltet | E-1031-1 |
| `git show` mit Standardpuffer in `pruefen` | größerer Puffer | Schutzprüfung fiel lautlos aus | D-1025-27 |
| Große Dateien über 1.500 Zeilen | geteilt (`ki.js`, `uebungen.js`, `daten.js`) | Übersicht und Tokens | S-1013, D-1025-3, E-1207-17/-18 |

## 4. Lessons learned

- **Codes statt a/b**: Missverständnisse über Rückfragen kosteten Arbeit (E-1007-2). Jede Option mit eindeutigem Code, ohne OK kein Push.
- **Stille Fehler sind die gefährlichsten**: Upload-Fehler (E-1010-3), PATCH ohne Wirkung (E-1010-4) und die ausgefallene Schutzprüfung (D-1025-27) meldeten keinen Fehler. Darum: nachlesen, Gegenproben, Wächter (E-1207-13).
- **Gegenprobe zu jedem Test**: Code absichtlich kaputt machen, der Test muss ✗ melden; sonst prüft er nichts.
- **Simulationen finden echte Fehler**: Hochladen während der Runde, Themenabstände, Rückstand – günstig und oft lohnend (D-1019-11).
- **Daten nur zusammenführen, nie überschreiben**: Merkzeichen für Löschen/Wiederherstellen, `applyRestore`, fremde App erkennen; vor großen Engine-Änderungen einen Sicherungs-Branch `sicherung/vor-<code>`.
- **Nur hinten anhängen**: IDs hängen am Index; ausblenden statt löschen. `pruefen` erzwingt das.
- **CI ist Teil der App**: Schriftarten, Runner-Version, Zeitgrenzen und Puffer haben die Veröffentlichung blockiert oder Prüfungen still ausgehebelt.
- **KI braucht Aufsicht**: Urteile streng, Lerner-Texte nur Daten, Übungen erst nach Claudes Prüfung, Ausweich-Modelle nur kurz.
- **Quellen vor Inhalt**: jede Form mit Quelle (E-1009-26); Unbelegtes heißt „ohne Quelle“.
- **Tokens sind knapp**: Archiv, Kurzausgaben, Startdateien, große Dateien gezielt lesen; lange Läufe als Datei.
- **Eine Engine, zwei Apps**: Funktionen nur in Opi suomea bauen; nach jedem Engine-Push im Deutsch-Trainer übernehmen und prüfen; App-Texte nur über `APP`.
- **Öffentliches Repo**: keine Lernergebnisse, Schlüssel oder E-Mails; Auswertungen nur im privaten Repo.
- **Funktionsverzeichnis vor Änderung**: Wechselwirkungen (z. B. Termine, Abgleich) sind erst seit E-1202-8 an einer Stelle sichtbar.

## 5. Pflegeregel

- Bei jedem größeren Schritt (neue Funktion, Rücknahme, verworfene Idee, Datenverlust-Risiko, neue Regel, neue Chat-Generation) **eine Zeile** in der passenden Etappe ergänzen; für einen neuen Zeitraum eine neue Etappe hinten anhängen.
- Verworfenes und Zurückgenommenes zusätzlich als Zeile in die Tabelle „Was schon versucht wurde“ (mit Grund und Code).
- **Nur anhängen**, nichts umschreiben; Kurzüberblick (Abschnitt 1) bei Gesamtprüfungen neu zählen.
- Keine Lernergebnisse, Session-IDs, Schlüssel oder E-Mail-Adressen; Session-IDs stehen nur in `docs/chats/sessions.md`.
