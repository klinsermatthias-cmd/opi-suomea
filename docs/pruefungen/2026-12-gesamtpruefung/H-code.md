# H – Code: Aufbau und Struktur (Gesamtprüfung Dezember 2026)

Stand 8.12.2026, Prüf-Agent für Bereich H. Code: Branch `pruefung/2026-12`
(Code identisch mit `main` 9f255cc). Deutsch-Trainer: Stand 21109d7 (Engine von 29a17e5 übernommen).
Werkzeuge (nicht im Repo): eigene Node-Skripte mit `acorn` (Funktionslängen, Top-Level-Namen, Datei-Abhängigkeiten,
ungenutzte Namen, Aktionen `A` gegen `data-act`).

## Kurzfassung

Der Code ist für eine App ohne Build ordentlich: Alle Namen sind eindeutig, und Lint verhindert toten Code. Die Engine
ist in beiden Apps byte-gleich, Fehler werden zentral abgefangen, und das Funktionsverzeichnis stimmt mit dem Code
überein (1.213 Angaben geprüft). Schwächen liegen in der Struktur und bei verschluckten Fehlern:
1. Sechs Funktionen haben über 100 Zeilen, und die Regel E-1207-20 prüft niemand automatisch (H-1).
2. Die Sicherungsdatei und das Laden der Lektionen verschlucken Fehler ohne Protokoll (H-2, H-3).
3. Die Dateien sind in beide Richtungen eng gekoppelt, die Ladereihenfolge ist keine Schichtung (H-5).
4. Große Dateien und Zeilen bis 1.311 Zeichen machen jede Änderung teuer an Tokens (H-7, H-12).
5. Ein Rest des Sommerzeit-Fehlers steckt in zwei Tageszählungen (H-4).

Einen schweren Fehler, der Daten verfälscht, fand ich nicht.

## Dateikarte

Ladereihenfolge = Reihenfolge in `index.html` (klassische `<script>`-Tags, ein gemeinsamer globaler Bereich, kein Build).
„Namen“ = Top-Level-Deklarationen (function/const/let). „Nutzt“ = Dateien, deren Top-Level-Namen im Code vorkommen
(Zahl = Anzahl verschiedener Namen; nur die wichtigsten).

| # | Datei | Zeilen | Namen | Zweck (Kopfkommentar) | Nutzt vor allem |
|---|---|---|---|---|---|
| 1 | `js/app.js` (App) | 104 | 1 | `APP`: Einstellungen der App | – |
| 2 | `js/inhalte.js` (App) | 1745 | 1 | `BASE_TOPICS` t01–t08 | – |
| 3 | `js/glossar.js` (App) | 275 | 1 | `GLOSS_EXTRA` | – |
| 4 | `js/sprache.js` | 195 | 3 | Sprachmodul `SP` je Lernsprache | app |
| 5 | `js/daten.js` | 754 | 98 | Grundlagen (`$`, `esc`, Datum), Zustand `S`, Speichern, Laden, Sicherungsdatei, Lektionen-Cache | app, inhalte, lernen, verwaltung, einstufung, sync … (11 Dateien) |
| 6 | `js/abgleich.js` | 433 | 16 | zwei Stände zusammenführen (`mergeStates`), Stand ersetzen, Löschen über Geräte | daten (10) + Merge-Helfer aus 14 Dateien |
| 7 | `js/sync.js` | 508 | 27 | Supabase: Anmeldung, `pushCloud`, `pullCloud`, Seitenereignisse | daten (21), abgleich |
| 8 | `js/lernen.js` | 425 | 58 | Sprachausgabe, SM-2, Vokabelkarten, Freischaltung, Serie | daten (17) |
| 9 | `js/termine.js` | 316 | 37 | Thementermine (SM-2-Abstand, Regeln a–g, Höchstabstand) | daten, lernen, ki-pruefung |
| 10 | `js/ki.js` | 411 | 33 | KI-Anbieter, `aiTryModels`, Fehler, Protokoll, Tokens | daten |
| 11 | `js/ki-pruefung.js` | 713 | 52 | Prompts, `aiJudge`, Schwächen, `aiGenerate`, Diagnose, Protokollansicht | ki (17), daten (14), formate (6), uebungen (6) |
| 12 | `js/ki-auswertung.js` | 510 | 20 | Claude-Prüfung der KI-Übungen, Rundenauswertung, Gesamtanalyse, `progressSummary` | daten, ki-pruefung (13), lernen (12), uebungen (11) |
| 13 | `js/verlauf.js` | 196 | 18 | Verlaufsprotokoll `S.history` | daten |
| 14 | `js/einstufung.js` | 829 | 56 | Einstufungstest (nur `features.placement`) | daten (12), ki, ansichten |
| 15 | `js/ansichten.js` | 786 | 33 | Ansichten Einrichtung, Heute, Themenliste, Themenseite, Zurücksetzen | daten (32), uebungen (15), lernen (10), vokabeln (7) … (18 Dateien) |
| 16 | `js/woerterbuch.js` | 395 | 19 | Wörter antippen, Wörterbuch, Vokabelhilfe | daten (13), wortschatz, ki |
| 17 | `js/bewertung.js` | 286 | 30 | lokale Antwortprüfung, Ausrutscher, „Noch nicht gelernt?“, Fehlermeldungen zu Übungen | daten, sprache |
| 18 | `js/uebungen.js` | 1536 | 111 | Übungs-Sitzung, Prüfung, `record`, `rateTopic`, `finishTopic`, Abschlussbildschirme | daten (26), bewertung (9), termine (7), formate |
| 19 | `js/vokabeln.js` | 1023 | 56 | Vokabelkarten, Tab Vokabeln, Hören, Diktat | lernen (27), daten (26) |
| 20 | `js/formate.js` | 782 | 55 | alle Übungsformate `FMT` | daten (13), ki-pruefung (13), uebungen (7) |
| 21 | `js/wortschatz.js` | 458 | 38 | eigene Wörter, Problemwörter, Paare | lernen (15), daten (14) |
| 22 | `js/ueberblick.js` | 173 | 10 | Grammatik-Übersicht, Lernkalender, Statistik | daten, lernen |
| 23 | `js/ki-ueben.js` | 503 | 32 | freies Schreiben, Rollenspiel | daten (16), ki-pruefung (12) |
| 24 | `js/verwaltung.js` | 668 | 34 | Sicherungen, Lektionspakete, Bericht, Einstellungen, Fortschritt | daten (30), lernen (10), ki-pruefung (9) … (22 Dateien) |
| 25 | `js/start.js` | 768 | 13 | Aktionen `A` (137), Ereignisse, `render`, Rettungsansicht, Start | 17 Dateien (uebungen 20, vokabeln 17 …) |
| – | `sw.js` | 127 | – | Service Worker: Netz zuerst, Cache je App | – |
| – | `index.html` | 66 | – | Gerüst, Tabs, 25 Skript-Tags | – |

Zusammen 14.985 Zeilen, 852 Top-Level-Namen, 2.070 Funktionen (einschließlich Pfeilfunktionen), keine doppelt
deklarierten Top-Level-Namen.

## Längste Funktionen (Regel E-1207-20: > 100 Zeilen beim Ändern zerlegen)

| # | Funktion | Ort | Zeilen |
|---|---|---|---|
| 1 | `renderToday` | js/ansichten.js:196 | 188 |
| 2 | `mergeStates` | js/abgleich.js:80 | 177 |
| 3 | `progressSummary` | js/ki-auswertung.js:269 | 156 |
| 4 | `pushCloud` | js/sync.js:116 | 153 |
| 5 | `record` | js/uebungen.js:932 | 134 |
| 6 | `aiDiagnose` | js/ki-pruefung.js:461 | 113 |
| 7 | `renderTopic` | js/ansichten.js:660 | 97 |
| 8 | `rateCard` | js/vokabeln.js:561 | 92 |
| 9 | `aiReport` | js/verwaltung.js:436 | 92 |
| 10 | `rateTopic` | js/uebungen.js:1438 | 91 |
| 11 | `buildDict` | js/woerterbuch.js:14 | 90 |
| 12 | `flipCard` | js/vokabeln.js:404 | 81 |
| 13 | `ptImport` | js/einstufung.js:668 | 79 |
| 14 | `selfTypoAccept` | js/uebungen.js:730 | 76 |
| 15 | Keydown-Handler (anonym) | js/start.js:544 | 75 |

Über 100 Zeilen: 6 Funktionen; über 60 Zeilen: 24; über 40 Zeilen: 59.

## Befunde

Schwere: hoch = kann Daten oder Lernstand verfälschen; mittel = macht Änderungen fehleranfällig oder versteckt Fehler;
gering = Schönheitsfehler oder Randfall. Aufwand: S = unter 1 Stunde, M = halber Tag, L = mehr.

| Nr | Befund | Schwere | Aufwand | Beleg |
|---|---|---|---|---|
| H-1 | Sechs Funktionen sind länger als 100 Zeilen (Regel E-1207-20). Zwei davon fehlen in der „zuerst dran“-Liste der Regel: `progressSummary` (156) und `aiDiagnose` (113). Die Regel wird nur von Hand geprüft (`docs/pruefliste-engine.md:166` „manuell“); weder `tools/lint.mjs` noch `tools/pruefen/*.mjs` messen Funktionslängen. | mittel | S (Prüfung), L (Zerlegen) | ansichten.js:196, abgleich.js:80, ki-auswertung.js:269, sync.js:116, uebungen.js:932, ki-pruefung.js:461; docs/engine.md Punkt 9 |
| H-2 | `writeAutoFile` verschluckt jeden Fehler beim Schreiben der Sicherungsdatei (`catch (e) {}`). Ein Schreibfehler (Datei gesperrt, Datenträger voll, Handle ungültig) kommt weder ins Fehlerprotokoll (`appErrLog`) noch als Hinweis. Man sieht ihn nur daran, dass „zuletzt gespeichert“ alt bleibt. Bei einer Funktion, die Fail-safe ist, sollte ein Fehler sichtbar sein. | mittel | S | daten.js:731–749 (catch Z. 748); Anzeige verwaltung.js:604 |
| H-3 | `loadRepoLessons` steht ganz in try mit leerem catch: fetch, `validTopic`, `migrate`, `save`, `render`, `toast`. Offline ist das gewollt. Ein Programmfehler in `migrate` oder `render` verschwindet aber ebenso spurlos, und neue Lektionen fehlen ohne Hinweis. Dasselbe Muster gibt es kleiner bei `genMake` und `ownBulk`. | mittel | S | verwaltung.js:274–327; ki-auswertung.js:81, :171; wortschatz.js:257 |
| H-4 | Die Fehlerart aus S-1012-125 („jetzt − i·24 h“ statt Kalendertag, Sommerzeit) steckt noch an zwei Stellen. Nachgestellt mit `TZ=Europe/Helsinki`: um 00:30 Uhr am 29.3.2027 ergibt die Schleife 29.3., 27.3., 26.3. Der 28.3. fehlt also, dafür wird ein Tag zu weit hinten gezählt. Betroffen sind „Lerntage der letzten 30 Tage“ und die Aktivitätszeile im Bericht (14 Tage); das passiert eine Stunde im Jahr. `yesterdayKey` ist bereits richtig gelöst. | gering | S | ueberblick.js:137; ki-auswertung.js:214; korrekt: lernen.js:405 |
| H-5 | Die Dateien hängen stark voneinander ab, auch rückwärts: `daten.js` (Datei 5) ruft Namen aus 9 später geladenen Dateien auf (`pushCloud`, `addCards`, `validTopic`, `sanitizeHTML`, `capTopicIntervals` …). `abgleich.js` braucht Helfer aus 14 Dateien, `verwaltung.js` nutzt 22, `ansichten.js` 18. Das klappt nur, weil alles erst nach dem Laden in Funktionsrümpfen läuft. Dazu prüft `daten.js` mit `typeof validTopic !== "function"`, ob die Funktion schon da ist. Die Reihenfolge in `index.html` hält also keine Schichten ein: Wer eine Datei ändert, muss praktisch alle kennen. | mittel | L | daten.js:78 (`typeof validTopic`), abgleich.js, index.html Skript-Tags |
| H-6 | `lernen.js` mischt fünf Aufgaben: Sprachausgabe, SM-2, Vokabelkarten, Freischaltung und Lernserie. Die Termine der Themen stehen dagegen in `termine.js`, SM-2 für Karten aber in `lernen.js`. `uebungen.js` ist mit 1.536 Zeilen, 111 Namen und rund 18.000 Tokens die größte Engine-Datei (Sitzung, Prüfung, Auswertung, Abschluss). | gering | M | lernen.js Kopf Z. 1; uebungen.js |
| H-7 | Viele sehr lange Zeilen, obwohl Prettier auf 120 Zeichen eingestellt ist: Template-Strings werden nicht umbrochen. Die längste Zeile hat 1.311 Zeichen. Über 200 Zeichen: ansichten 50, verwaltung 32, vokabeln 30, uebungen 26, einstufung 25. Diffs werden dadurch unlesbar, denn eine Textänderung ersetzt die ganze Zeile, und ein `Edit` mit `old_string` kostet viele Tokens. | gering | M | ki-pruefung.js:60; z. B. uebungen.js:1518, ki-ueben.js:306 |
| H-8 | Mehr als zehnmal wird derselbe Filter „letzte 30 Tage“ von Hand geschrieben (`Date.now() - 30 * DAY`), ebenso Tagesreihen über `Date.now() - i * DAY` (H-4). Ein Helfer wie `sinceDays(n)` bzw. `lastDayKeys(n)` würde H-4 an einer Stelle lösen. | gering | S | bewertung.js:53, :128, :172; ki-pruefung.js:209, :258; verlauf.js:19, :31, :40; uebungen.js:1346; ueberblick.js:67 |
| H-9 | Etwa 21 Aufrufe von async-Funktionen laufen ohne `await` oder `.catch`, z. B. `pushCloud`/`pullCloud` und KI-Aufrufe. Abgefangen werden sie vom globalen `unhandledrejection`-Handler (→ `appErrLog("Hintergrund")`), Daten gehen also nicht verloren. Der Nutzer bekommt aber meist keinen Hinweis, und im Protokoll fehlt, woher der Fehler kam. | gering | S | sync.js:342, :383, :454, :474, :499–506; start.js:48, :58, :467, :581, :612, :622, :634, :761–764; ki-auswertung.js:466, :509; ansichten.js:381; Handler start.js:749 |
| H-10 | `packOk` verändert das übergebene Lektionsobjekt selbst: `t.th` wird gereinigt, `req`, `fi` und `lvl` werden normalisiert. Diese Objekte teilen sich `REPO_PACKS`, `S.packs` und `TOPICS`. Die Änderung ist gleichbleibend (idempotent) und gewollt, steht aber nicht im Kommentar. Gespeichert wird danach schon die gereinigte Fassung, der Unterschied zur Datei ist also nicht mehr zu sehen. Auf geteilten Daten fand sich kein `sort`, `reverse` oder `splice`. | gering | S (Kommentar) | daten.js:76–86; slimPack daten.js:33 |
| H-11 | Kopfkommentare: Bei `termine.js` fehlt der Standardkopf „Lern-Engine – termine.js: …“; die Datei beginnt mit einem Block „THEMENTERMINE (E-1202-9)“. Der Kopf von `ki.js` nennt die KI „Opettaja“, obwohl die Datei zur gemeinsamen Engine gehört; im Deutsch-Trainer heißt die Lehrkraft anders (`APP.teacher`). Kommentar und Code stimmen sonst in den Stichproben überein. | gering | S | termine.js:1; ki.js:1 |
| H-12 | Ein Chat muss viel lesen, das kostet Tokens: Die Engine umfasst rund 700 KB (ungefähr 175.000–200.000 Tokens), passt also nicht in ein Chat-Budget. Typische Änderungen brauchen mehrere große Dateien. Eine neue Übungsart braucht `formate.js` (≈ 8.600), `bewertung.js` und Teile von `uebungen.js` (≈ 18.000). Eine Sync-Änderung braucht `sync.js`, `abgleich.js` (mit `mergeStates` über 177 Zeilen) und `daten.js`. Gemildert wird das durch `docs/funktionen/*.md`: Dort steht je Funktion „Wo:“, und alle Angaben stimmen (siehe Gut gelöst). | mittel | – | Größen: uebungen 72 KB, vokabeln 50 KB, ansichten 48 KB, einstufung 39 KB, ki-pruefung 38 KB |

**Sicherheit: siehe Bereich B.** Diese Stellen geben HTML aus Lektionen bzw. Cloud-Paketen (`t.th`) ungefiltert über
`innerHTML` aus. Gereinigt wird es vorher durch `sanitizeHTML` (Allowlist):
ansichten.js:746, ansichten.js:776, ueberblick.js:158, uebungen.js:635 (über `peekHTML`, angezeigt in uebungen.js:643);
Filter verwaltung.js:200–221, Aufruf daten.js:79. Alle anderen 127 `innerHTML`/`insertAdjacentHTML`/`outerHTML`-Stellen
habe ich auf `esc(...)` bzw. escapende Helfer geprüft. Geprüft wurden `mdLite`, `glossWords`, `spk`, `flagLink`,
`practiceBar`, `writeBoxHTML` und `aiLogHTML`. Dabei fand ich keine Ausgabe von KI- oder Cloud-Text ohne Escaping.

## Vorschläge zur Aufteilung und Vereinfachung

| Nr | Vorschlag | Nutzen | Aufwand |
|---|---|---|---|
| V-1 | Längenprüfung automatisch machen: `tools/lint.mjs` um ESLint `max-lines-per-function` (100, nur Warnung) ergänzen oder eine eigene Prüfung in `pruefen/statisch.mjs` einbauen, mit Liste der Ausnahmen (heutige sechs). Neue Funktionen über 100 Zeilen fallen dann sofort auf. Die Liste der Regel in docs/engine.md um `progressSummary` und `aiDiagnose` ergänzen. | H-1 | S |
| V-2 | Die sechs langen Funktionen beim nächsten Anfassen in benannte Teilschritte zerlegen. Mögliche Schnitte: `renderToday` nach Kartenblöcken (Hinweise, fällige Themen, Vokabeln, KI); `mergeStates` nach Datenbereichen, die Helfer gibt es schon in den Fachdateien; `pushCloud` in Vorbereiten, Senden, Konflikt, Nacharbeit; `record` in Fehler buchen, Statistik, Termin; `progressSummary` je Berichtsabschnitt; `aiDiagnose` je Prüfschritt. | H-1, H-12 | L (je M) |
| V-3 | Fehler nicht mehr verschlucken: In `writeAutoFile` und `loadRepoLessons` den catch-Block mit `appErrLog("Sicherungsdatei", e)` bzw. `appErrLog("Lektionen", e)` füllen. Bei `loadRepoLessons` nur Netzfehler still lassen, also fetch einzeln abfangen. | H-2, H-3 | S |
| V-4 | Helfer `dayKeysBack(n)` (Kalendertage über `addDays`) und `sinceDays(n)` in `daten.js`; die zwei Sommerzeit-Stellen und die 30-Tage-Filter umstellen. | H-4, H-8 | S |
| V-5 | `uebungen.js` teilen, z. B. in `runde.js` (Sitzung, Ablauf), `auswertung.js` (`record`, `rateTopic`, `finishTopic`, Abschluss) und den Rest. `lernen.js` teilen in `sprachausgabe.js` und den Plan. Neue Dateien bedeuten: `index.html`, `sw.js`-Cacheliste, `tools/engine-dateien.txt` und Deutsch-Trainer anpassen. | H-6, H-12 | M |
| V-6 | Lange HTML-Templates in kleine benannte Bausteine zerlegen (wie es `practiceBar` und `flagLink` schon tun), statt einzeiliger 500- bis 1.300-Zeichen-Strings. Damit wirkt Prettier wieder. | H-7, H-12 | M |
| V-7 | Fire-and-forget-Aufrufe einheitlich über einen kleinen Helfer `bg(promise, "Ort")` laufen lassen. Er protokolliert mit Ortsangabe und zeigt bei Bedarf einen Hinweis. | H-9 | S |
| V-8 | Kurzer Abschnitt „Schichten“ in docs/architektur.md: welche Datei welche anderen aufrufen darf. Rückwärtsaufrufe aus `daten.js` als bekannte Ausnahme aufführen. Langfristig `daten.js` von Fachlogik befreien (`addCards`, `capTopicIntervals`, Lektionsprüfung). | H-5 | S (Doku), L (Umbau) |

## Gut gelöst

- **Keine doppelten und keine ungenutzten globalen Namen.** 852 Top-Level-Namen in 25 Dateien, keiner doppelt, keiner
  ungenutzt. `tools/lint.mjs` prüft alle Skripte als einen gemeinsamen Bereich (no-undef, no-unused-vars), toter Code
  auf oberster Ebene kann also gar nicht entstehen.
- **Engine-Gleichheit:** Alle Dateien aus `tools/engine-dateien.txt` sind in Opi suomea und im Deutsch-Trainer
  byte-gleich, die Listen der js-Dateien stimmen überein. Was nur eine App betrifft, steht ausschließlich in
  `app.js`, `inhalte.js` und `glossar.js`.
- **Aktionen:** Ein zentraler Klick-Dispatcher (`data-act` → Objekt `A`) fängt Fehler ab: synchrone in einem try/catch
  mit Fehleransicht, asynchrone über `.catch` mit Protokoll und Hinweis. Alle 137 Aktionen werden genutzt, kein
  `data-act` ist ohne Handler, kein Schlüssel ist doppelt.
- **Globales Sicherheitsnetz:** `error` und `unhandledrejection` landen im Fehlerprotokoll; es gibt eine
  Rettungsansicht, wenn der Start scheitert (start.js:730–760).
- **Typische JS-Fehler fehlen:** `parseInt` immer mit Basis 10; `==`/`!=` nur als bewusstes `== null`; kein
  In-Place-Sortieren geteilter Daten.
- **Datumshelfer** `todayKey`, `startOfDay`, `addDays` (über `setDate`) und `yesterdayKey` rechnen in Kalendertagen und
  vertragen die Sommerzeit. Der Kalender rechnet mit 12:00 Uhr (ueberblick.js:118).
- **Speicher-Fail-safes:** `safeCopy` meldet Erfolg korrekt zurück. `freeRoom` gibt in sinnvoller Reihenfolge Platz
  frei, zuerst Cache, die Kopie vor dem Löschen zuletzt.
- **Funktionsverzeichnis stimmt:** Ich habe alle 1.213 Namen aus den „Wo:“-Zeilen von `docs/funktionen/*.md` gegen die
  genannte Datei geprüft. Jeder Name steht in der angegebenen Datei, Funktionen und Konstanten an der richtigen Stelle.
  Die 26 Treffer ohne Deklaration sind gewollt: Aktions- und Ereignisnamen sowie Element-IDs, die in der Datei
  vorkommen. `pruefen.mjs` prüft nur, ob die Namen existieren; die Dateizuordnung stimmt trotzdem.
- **Kopfkommentare** mit Zweck und Entscheidungscodes in jeder Datei (außer H-11). Ausgelagerte Teile nennen ihre
  Herkunft (z. B. bewertung.js „aus uebungen.js ausgelagert, D-1025-3“).
- **Escaping:** Fremde Texte (KI, Cloud, eigene Wörter) laufen fast überall durch `esc` oder escapende Helfer (`mdLite`
  escapt zuerst). Theorie-HTML läuft durch eine Allowlist.
- **Prüfwerkzeuge** sind in Module gegliedert (`tools/pruefen/*.mjs` mit Kopfkommentar je Datei), `pruefen.mjs`
  selbst hat nur 34 Zeilen.

## Nicht geprüft

- `tools/*.mjs` nur grob (Aufbau, Größe): `simulation.mjs` (2.029 Zeilen), `pruefen/befunde.mjs` (1.231) und
  `pruefen/durchlauf.mjs` (964) nicht im Einzelnen.
- Keine Laufzeittests und keine Simulation. Die Befunde stammen aus dem Lesen des Codes und aus statischer Analyse
  (acorn). H-4 habe ich mit einem kleinen Node-Nachbau bestätigt.
- Nicht jede Funktion Zeile für Zeile gelesen. Angesehen habe ich die langen Funktionen, alle leeren catch-Blöcke,
  alle `innerHTML`-Stellen, Datums- und Zahlenumwandlung sowie die Stichproben der Kopfkommentare.
- Sicherheit im Detail (Allowlist von `sanitizeHTML`, Schlüsselablage, CSP): Bereich B.
- Fachliche Richtigkeit der Bewertungs-, SM-2- und Sync-Logik: andere Bereiche. Hier ging es nur um die Struktur.
- CSS (`css/`), Inhalte (`inhalte.js`, `lektionen.json`) und `sw.js` nur auf Aufbau geprüft.
- Deutsch-Trainer: nur die Engine-Gleichheit, nicht seine App-Dateien.
