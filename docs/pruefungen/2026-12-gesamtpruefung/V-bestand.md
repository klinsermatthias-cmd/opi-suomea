# V – Bestandsaufnahme und Nachprüfung alter Befunde (Gesamtprüfung Dezember 2026)

Stand: 7.12.2026, Opi suomea `main` = `9f255cc`, Deutsch-Trainer `main` = `21109d7` (Engine-Stand `29a17e5`).
Nur gelesen, nichts geändert. Zählungen per Node-Skript (Skript nicht im Repo; Methode unten).

## 1. Bestand

### 1.1 Engine-Gleichheit beider Repos

| Prüfung | Ergebnis |
|---|---|
| Alle 64 Einträge aus `tools/engine-dateien.txt` mit `cmp` verglichen | **identisch**, keine Datei fehlt im Deutsch-Trainer |
| Letzte Engine-Änderung Opi | `29a17e5` (7.12.2026, E-1207-15/-18/-20); DT übernommen in `21109d7` (E-1207-19) |
| Nicht-Engine-Dateien nur in Opi | `docs/chats/*` (5), `docs/ideen.md`, `docs/pruefliste-engine.md`, `docs/pruefungen/**`, `docs/simulationen/**`, `lektionen/abdeckung.md`, `auswertung-auftrag.md`, `auswertung-starter.md`, `entwuerfe-bis-b1.md` |
| Nicht-Engine-Dateien nur im DT | `docs/ablauf-bericht.md`, `ablauf-thema.md`, `quellen.md`, `simulation-2026-10-20.md`, `theorie-entwuerfe.md` (926 Z.), `b1-woerter-fehlend.txt` (1405 Z.), `lektionen/pruefliste-beispiele.md`, Archiv mit Tiefenprüfungen 21./22./25.10. (40 Dateien) |
| App-eigene Code-Dateien | `js/app.js` (Opi 104 / DT 105 Z.), `js/inhalte.js` (1745 / 543), `js/glossar.js` (275 / 2263), `farben.css`, `manifest.webmanifest`, Icons |

### 1.2 Code (`js/*.js`, Ladereihenfolge laut `index.html`)

| Datei | Zeilen | Engine? | Zweck (aus dem Dateikopf) |
|---|---:|---|---|
| `js/app.js` | 104 | App | Einstellungen der App (`APP`: Texte, Sprache, Schalter `features`), wird zuerst geladen |
| `js/inhalte.js` | 1745 | App | Opi: Grundthemen t01–t08 (`BASE_TOPICS`); DT: `BASE_TOPICS = []`, Einstufungstest `PT`, `PT_READING` |
| `js/glossar.js` | 275 | App | Wörterbuch-Ergänzungen fürs Antippen (`GLOSS_EXTRA`), seit E-1207-19 App-Datei |
| `js/sprache.js` | 195 | Engine | Sprachmodul `SP` je Lernsprache (Ableitungen, Toleranzen, Wortarten) |
| `js/daten.js` | 754 | Engine | Zustand `S`, `defaultState`/`migrate`, Speichern/Laden, Sicherungsdatei am PC |
| `js/abgleich.js` | 433 | Engine | Zwei Stände zusammenführen, fremden Stand sicher übernehmen, Löschen/Zurücksetzen-Merkzeichen |
| `js/sync.js` | 508 | Engine | Cloud-Sync über Supabase-REST (Anmeldung, Hochladen, Holen, Start-Abgleich) |
| `js/lernen.js` | 425 | Engine | Sprachausgabe, SM-2, Vokabelkarten, Freischaltung |
| `js/termine.js` | 316 | Engine | Thementermine an einer Stelle (Regeln a–h, KI-Termin, Vorziehen, Tagesbudget; E-1202-9) |
| `js/ki.js` | 411 | Engine | KI-Anbieter (Gemini/OpenAI-kompatibel), gemeinsamer Kern `aiTryModels`, Fehlerbehandlung |
| `js/ki-pruefung.js` | 713 | Engine | Prompts, Prüfung freier Antworten (`aiJudge`), Schwächen, Fehlerarten |
| `js/ki-auswertung.js` | 510 | Engine | Prüfung der KI-Übungen durch Claude, Rundenauswertung, Gesamtanalyse |
| `js/verlauf.js` | 196 | Engine | Verlaufsprotokoll des Lernstands (S-1013-39) |
| `js/einstufung.js` | 829 | Engine | Einstufungstest (nur mit `APP.features.placement`, also DT) |
| `js/ansichten.js` | 786 | Engine | Ansichten Einrichtung, Heute, Themenliste, Themenseite, Freischaltung |
| `js/woerterbuch.js` | 395 | Engine | Wörter antippen (Wörterbuch, Tabellen, Endungen, KI), Vokabelhilfe |
| `js/bewertung.js` | 286 | Engine | Lokale Antwortprüfung ohne KI (`localCheck`, Tippfehler, Ähnlichkeit) |
| `js/uebungen.js` | 1536 | Engine | Übungs-Sitzung, Prüfung, Auswertung, Abschlussbildschirme (größte Datei) |
| `js/vokabeln.js` | 1023 | Engine | Vokabelkarten, Tab Vokabeln, Hörverstehen, Hörtraining |
| `js/formate.js` | 782 | Engine | Alle Übungsformate (`FMT`) |
| `js/wortschatz.js` | 458 | Engine | Eigene Wörter, Problemwörter, Paare zuordnen |
| `js/ueberblick.js` | 173 | Engine | Grammatik-Übersicht und Lernstatistik |
| `js/ki-ueben.js` | 503 | Engine | Freies Schreiben und Rollenspiel mit der KI |
| `js/verwaltung.js` | 668 | Engine | Sicherungen, Notfall-Version, Lektionspakete, Bericht, Einstellungen |
| `js/start.js` | 768 | Engine | Ereignisse, Rettungsansicht, Start; wird zuletzt geladen |
| **Summe `js/`** | **14 792** | | 22 Engine-Dateien (12 668 Z.) + 3 App-Dateien (Opi) |

| Weitere Datei | Zeilen | Zweck |
|---|---:|---|
| `index.html` | 66 | Gerüst, lädt 25 Skripte in fester Reihenfolge (kein Build) |
| `sw.js` | 127 | Service Worker: Netz zuerst, nach 6 s Cache; eigener Cache je App-Pfad |
| `app.css` | 369 | Gemeinsame Gestaltung (Engine) |
| `farben.css` | 35 | Farben je App |
| `manifest.webmanifest` | 15 | PWA-Manifest je App |
| `.prettierrc.json` | – | Formatierung (Engine-Datei) |

### 1.3 Inhalte (`lektionen/`)

| Datei | Opi suomea | Deutsch-Trainer | Zweck |
|---|---:|---:|---|
| `lektionen.json` | 648 KB | 1 625 KB | Alle Themen außer `BASE_TOPICS` |
| `ki-pruefung.json` | 1,1 KB | 3 B (leer) | Claudes Urteile über KI-Übungen |
| `pruefvermerke.json` | 7,5 KB | 6,4 KB | Prüfvermerke je Thema (Engine-Prüfung erkennt Änderungen ohne neue Prüfung) |
| `vorgriff.json` | 4,1 KB | 8,4 KB | Erlaubte Vorgriffe für `tools/vorgriff.mjs` |
| `pruef-ausnahmen.json` | 239 B | 60 B | Ausnahmen für `pruefen.mjs` |
| `README.md` | 3,9 KB | 6,1 KB | Format der Lektionen |
| `pruefliste.md` | 7,8 KB | 7,6 KB | Prüfliste Inhalte |
| nur Opi: `abdeckung.md`, `entwuerfe-bis-b1.md`, `auswertung-auftrag.md`, `auswertung-starter.md` | 9,7 / 19,9 / 4,5 / 1,6 KB | – | Abdeckung A1→B1, Themenentwürfe ab t20, Auswertungs-Sitzung |
| nur DT: `pruefliste-beispiele.md` | – | 3,1 KB | Beispiele/Herkunft zur Prüfliste |

### 1.4 Zählung Themen, Vokabeln, Übungen

Methode: `js/inhalte.js` per `vm` ausgewertet (`BASE_TOPICS`, `PT`), `lektionen.json` geladen; Übungen mit `aus: true` getrennt gezählt; Karten = 2 × Vokabeln (beide Richtungen); Regelfragen = `mc` mit `x`.

| Größe | Opi: Grundthemen | Opi: lektionen.json | **Opi gesamt** | **Deutsch-Trainer** |
|---|---:|---:|---:|---:|
| Themen | 8 (t01–t08) | 50 | **58** (t01 … t19c) | **31** (25 Grammatik d…, 6 Wortpakete w01–w06) |
| Niveau | A1.1 | A1.1: 25, A1.2: 9, A1.3: 16 | A1.1–A1.3 | A1: 2, A1/A2: 1, A2: 15, A2+: 2, A2++: 1, A2–B1: 2, B1: 8 |
| Vokabeln (Wörter) | 93 | 761 | **854** | **583** |
| Vokabelkarten | 186 | 1 522 | **1 708** | **1 166** |
| Übungen aktiv | 291 | 1 203 | **1 494** | **1 690** |
| Übungen ausgeblendet (`aus`) | 1 | 0 | 1 | **1 150** (!) |
| Lernschritte | 16 | 103 | 119 | 118 |
| Regelfragen (mc mit `x`) | 55 | 171 | 226 | 155 |
| Einstufungstest | – | – | – | `PT`: 4 Teile, 26 Abschnitte, 169 Aufgaben; `PT_READING`: 4 Lesetexte |

Formate aktiv (Opi gesamt / DT): mc 423 / 155 · gap 313 / 367 · tr 304 / 382 · tab 82 / 91 · sch 87 / 127 · dlg 82 / 130 · les 68 / 182 · ord 64 / 121 · zuo 55 / 67 · luk 16 / 68.

Auffällig: Im Deutsch-Trainer sind 40 % aller Übungen ausgeblendet (1 150 von 2 840) – Folge der Umbauten (nur hinten anhängen). Kein Fehler, aber Ballast für `lektionen.json` (1,6 MB) und Ladezeit; an Bereich G (Leistung) weitergeben.

### 1.5 Werkzeuge (`tools/`, alle Engine-Dateien)

| Datei | Zeilen | Zweck |
|---|---:|---|
| `pruefen.mjs` | 34 | Einstieg der Gesamtprüfung vor jedem Livegang (Kurzmodus/`--lang`) |
| `pruefen/hilfen.mjs` | 204 | Meldungen, Wortprüfung im Browser, Testserver |
| `pruefen/statisch.mjs` | 334 | Teil 1–3 ohne Browser: Syntax, doppelte Namen, Aktionen↔Knöpfe, Lektionen, Funktionsverzeichnis |
| `pruefen/durchlauf.mjs` | 964 | Teil 4: App-Durchlauf mit Test-Inhalten (Playwright) |
| `pruefen/sync.mjs` | 313 | Teil 5: Sync mit zwei Geräten gegen nachgebaute Supabase |
| `pruefen/ki.mjs` | 323 | KI mit simuliertem Gemini |
| `pruefen/sicherungen.mjs` | 92 | Neue Version, Notfall-Version, Löschen/Wiederherstellen |
| `pruefen/sprachen.mjs` | 107 | Alter DT-Stand, Deutsch als Lernsprache |
| `pruefen/befunde.mjs` | 1231 | Regressionsprüfungen zu Befunden (E-1008-…, S-…) |
| `pruefen/inhalte.mjs` | 88 | Teil 6: echte Inhalte der App |
| `simulation.mjs` | 2029 | Langzeit-Simulation (Standard 90 Tage) mit nachgebautem Gemini/Supabase |
| `thema.mjs` | 147 | Themen kompakt lesen |
| `vorgriff.mjs` | 169 | Vorgriff-Prüfung (Formen aus späteren Themen) |
| `verbformen.mjs` | 213 | Verbtabellen-Prüfung (DT) |
| `quellen.mjs` | 107 | Formen in Wiktionary u. a. kompakt nachschlagen |
| `lint.mjs` | 65 | Lint aller Skripte im gemeinsamen globalen Bereich (E-1207-14) |
| `ci-status.mjs` | 72 | GitHub-Prüfläufe kurz anzeigen |
| `bericht-holen.mjs` | 85 | Bericht aus der Cloud holen (nur lesen) |
| `test-app.js`, `test-app-de.js`, `test-inhalte.js` (762), `test-glossar.js`, `test-lektionen.json` | 74/74/762/41/– | Feste Test-Einstellungen und -Inhalte für Engine-Tests |
| `engine-dateien.txt` | 64 Einträge | Liste der Engine-Dateien für „Engine übernehmen“ |

### 1.6 GitHub-Workflows (`.github/workflows/`, Engine)

| Datei | Zeilen | Auslöser | Zweck |
|---|---:|---|---|
| `pruefen-und-veroeffentlichen.yml` | 88 | push, manuell | `pruefen.mjs`, bei Erfolg GitHub Pages (ubuntu-24.04 wegen Playwright 1.56.1) |
| `engine-uebernehmen.yml` | 79 | täglich 03:17 UTC, manuell | DT kopiert Engine-Dateien aus Opi, prüft, veröffentlicht; endet rot bei abweichenden Workflows (E-1203-4) |
| `supabase-wach-halten.yml` | 52 | alle 3 Tage 06:17 UTC | Supabase-Projekt wach halten, Zugriffsschutz prüfen |

### 1.7 Dokumente (Opi suomea, `docs/**`)

| Datei | Zeilen | Zweck |
|---|---:|---|
| `docs/funktionen.md` | 418 | Funktionsverzeichnis: 233 Features, Knotenpunkte, 79 Konflikte, App-Unterschiede (E-1202-8) |
| `docs/funktionen/a-lernpfad.md` … `f-daten.md` | 341/263/481/370/334/422 | Je Bereich: Was/Wo/Daten/Schalter/Zusammenhang/Test/Codes |
| `docs/architektur.md` | 152 | Aufbau, Datenformat, Sync, KI |
| `docs/engine.md` | 50 | Regeln der gemeinsamen Engine, Dateiliste |
| `docs/uebungsformate.md` | 65 | Beschreibung der 10 Übungsformate |
| `docs/entscheidungen.md` | 160 | Laufendes Entscheidungsprotokoll (ab 21.10.; älteres im Archiv) |
| `docs/ideen.md` | 51 | Ideensammlung für später |
| `docs/ki-qualitaet.md` | 18 | Regeln zur Qualität der KI-Lehrkraft |
| `docs/lehrplan.md` | 50 | Lehrplan Opi suomea |
| `docs/pruefliste-engine.md` | 167 | Prüfliste des Engine-Chats (E-1009-16) |
| `docs/chats/funktionen.md`, `inhalte.md`, `simulation.md` | 78/90/214 | Startdateien der Chats |
| `docs/chats/regeln.md`, `sessions.md` | 23/21 | Chat-Regeln (Länge, Umsiedeln), Session-IDs |
| `docs/archiv/README.md` | 18 | Inhalt des Archivs |
| `docs/archiv/entscheidungen-2026-10-05-bis-07.md`, `-07-bis-20.md` | 129/462 | Ältere Entscheidungen (wörtlich) |
| `docs/archiv/gesamtpruefung.md` + `gesamtpruefung/A–H` | 58 + 457 | Gesamtprüfung 7./8.10.2026 (E-1008-…) |
| `docs/archiv/lehrplan-verlauf.md`, `entwuerfe-abdeckungstabelle.md` | 56/43 | Alte Lehrplanstände |
| `docs/archiv/uebergabe-*.md`, `simulation-verweis-*.md`, `simulationen/*` | 29/40/3/218 | Alte Übergaben und Simulation 8.10. |
| `docs/pruefungen/2026-10-08-lehrinhalte.md` | 362 | Prüfung der finnischen Lehrinhalte |
| `docs/pruefungen/2026-10-08-themenplan-bis-b1.md` | 424 | Kontrollplan A1.1–A2.2 |
| `docs/pruefungen/2026-10-08-token-effizienz.md` | 456 | Token-Effizienz beim Programmieren (S-1008-93) |
| `docs/pruefungen/2026-10-12-engine-review.md` | 66 | Code-Prüfung der Engine (S-1012-114, Befunde S-1012-121…125) |
| `docs/pruefungen/2026-10-12-inhalte-opi-suomea.md` | 70 | Inhaltsprüfung Opi (S-1012-113) |
| `docs/pruefungen/2026-10-13-morgenbericht.md` | 77 | Nachtarbeit des Simulations-Chats |
| `docs/pruefungen/ui-2026-10-12/` | README 36 + 10 PNG + Skript | Handy-Oberfläche mit Screenshots (S-1012-117) |
| `docs/pruefungen/deutsch/**` | ~3 400 | Inhaltsprüfung DT S-1011 (Funde, Schiedsrunden, Werkzeuge, Texte) |
| `docs/simulationen/*.md`, `hilfsskripte/`, `rohdaten/*.tar.gz` | 127 + 2 JS + 1 Archiv | Simulationen 12.–14.10. |

Deutsch-Trainer zusätzlich: `docs/entscheidungen.md` (147, eigenes Protokoll), `lehrplan.md` (118), `ki-qualitaet.md` (10), `ablauf-bericht.md` (15), `ablauf-thema.md` (36), `quellen.md` (24), `simulation-2026-10-20.md` (19), `theorie-entwuerfe.md` (926), `b1-woerter-fehlend.txt` (1405 Wörter), Archiv (Entscheidungen bis 20.10., Grammatikprüfung D-1019, Tiefenprüfungen 21./22./25.–27.10. mit Code-Review, Sync/Speicher/SW, Schlüssel-Prüfung).

### 1.8 Funktionsbereiche (`docs/funktionen.md`)

| Bereich | Features | Hauptfunktionen (Auswahl) |
|---|---:|---|
| a – Lernpfad, Themen, Tagesablauf | 35 | `rebuildTopics`, `loadRepoLessons`, `prereqMet`/`refreshUnlocks`, `topicSteps`/`stepNow`/`stepSwap`, `startSession`, `renderToday` (Tagesplan, Grammatik zuerst, Rückstand-Sperre), `renderTopic`, `doResetTopic`, Prüfmodus `pruefOn` |
| b – Termine (TE) | 26 | `sm2Next`, `topicRate` (Regeln a–h), `topicAiDays`, `topicDue`, `capTopicIntervals`, `dueTopicsToday` (Tagesbudget), `topicBacklog`, `weakPlan`, `topicCap` |
| c – Runden, Formate, Bewertung | 54 | `pickRound` (Ruhezeiten, Formatgrenzen, Varianten-Rotation), `record`/`revertRec`, `finishTopic`/`rateTopic`, 10 Formate über `FMT`, `localCheck`, `textCheck`, Fehlerliste `S.errors`, `exLog`/`exStats` |
| d – KI, Schwächen, Einstufung | 37 | `aiTryModels`, `aiModelFix`/`aiDiagnose`, `aiJudge` (+`STEP_RULE`), KI-Protokoll, „KI lag falsch?“, `weakNote`/`weakCap`, Rundenauswertung, Gesamtanalyse, `genUnlockedFor`/`genAutoStock`/`loadGenVerdicts`, freies Schreiben/Rollenspiel, Einstufungstest `ptCheckSection`/`ptAIGrade`/`mergePlacement` |
| e – Vokabeln, Wörterbuch, Hören | 34 | `rateCard`/`practiceRate`, Tageslimits, `undoCard`, `markKnown`, `leechTick` (Problemwörter), Wörterbuch `DICT` (`GLOSS_EXTRA` > Kurs > Formen …), Vokabelhilfe, eigene Wörter `ownEnrich`, Hörtraining/Diktat, `speechSynthesis` |
| f – Daten, Sync, Verwaltung, Werkzeuge | 47 | `defaultState`/`migrate`, `save`, `safeCopy`/`pruneCopies`, `pushCloud` (CAS, `NO_CAS`), `pullCloud`, `mergeStates`, `applyResets`/`applyWipe`/`applyRestore`, `replaceState`, Rettungsansicht, Notfall-Version, Bericht, Verlauf, SW/Versionsprüfung, Workflows, `pruefen.mjs`, Simulation |
| **Summe** | **233** | 23 Knotenpunkte; Konflikte: 79 (43 offen niedrig, 36 behoben) |


## 2. Alte Befunde – Nachprüfung

(folgt unten, Abschnitt 2 wird nachgetragen)

## 3. Offene Punkte

### 3.1 `docs/ideen.md` – offen (`[ ]`) und nicht abgehakte Notizen

| Idee (Code) | Stand laut Code/Git (7.12.) | Bewertung |
|---|---|---|
| Mischbetrieb Gemini + Claude-API | kein Code | offen, Entscheidung Matthias |
| Kleinstes Gemini-Modell nur bei Limits | `NO_LITE_KINDS` (E-1203-1) regelt lite schon je Aufgabe | teilweise überholt |
| E-1007-8 gezielte KI-Übungen zu schwachen Themen | Kern E-1008-22 in `js/termine.js` (Schwächen-Vorzug), Kurzrunde zur schwachen Teilregel (E-1203-3) | offen nur der KI-Übungs-Teil |
| Dialoge gegenlesen lassen (E-1008-65/-66) | kein Code (`git log --grep` leer) | offen |
| Einstufungstest verbessern (S-1011-19 Nr. 1–6, E-1012-30) | kein Commit mit den Codes in Opi oder DT | **offen**, vor zweitem Einstufungstest nötig |
| Alle Formen eines Themas gegen Wiktionary (`quellen.mjs --thema`, E-1009-22 Rest) | `tools/quellen.mjs` ohne `--thema` | offen |
| Tageslimit für Themen-Runden (E-1008-61) | nur Regel h (`js/termine.js:10, 98`): 2. Runde am Tag ändert Ease/Wdh. nicht; Freischaltung zählt weiter jede Runde | teilweise |
| Dauerhaft schwächere Phasen (S-1012-130) | Kurzrunde zur schwachen Teilregel vorhanden (Bereich b/c); Bericht-Hinweis nicht gefunden | teilweise, Entscheidung offen |
| Deutsch-Trainer komplett auf Englisch (S-1014-22/-23) | keine Übersetzungsschicht | offen (bewusst „später“) |
| Dialogprüfung: unpassende Floskel (S-1013-46, Abschnitt „Übergabe“, ohne Haken) | Regel „passt die Antwort nicht zur Situation, ist sie falsch (D-1025-17)“ in `js/ki-pruefung.js:60` | **umgesetzt durch D-1025-17** – in `ideen.md` abhaken |
| Lange Lesetexte einklappbar/fixiert (D-1014-45, ohne Haken) | kein `sticky`/Einklappen für `les` gefunden; Code D-1014-45 im Code meint „Merken“ (`js/woerterbuch.js:225`) | offen; **Code doppelt belegt** (Ideenliste vs. Merken) |
| Vorgemerkt: Architektur überdenken (App-Vorlage, getrennte Clouds …) | Aufgabe dieser Prüfung (Bereich H/N) | offen → H/N |

Erledigt laut Liste und bestätigt: Dateien teilen (E-1207-15/-17/-19, Dateien jetzt alle < 1 600 Z.), Teilpunkte (D-1025-18), „Noch nicht gelernt?“ (E-1012-1), Tastenkürzel, Nomen mit Artikel (S-1012-102), Fehler-melden-Knopf, Prüfvermerk (`lektionen/pruefvermerke.json`), KI-Fehlermeldungen, Handy-Oberfläche, Verbformen. Anmerkung: `ideen.md` führt einige erledigte Punkte noch unter „Offen“ (mit `[x]`) – Aufräumen an J (Dokumente).

### 3.2 Konflikte aus `docs/funktionen.md` (offen: 43, alle „niedrig“; behoben: 36)

| ID | Kurz | Hinweis aus Stichprobe |
|---|---|---|
| K-LP-5 | Grammatik-Übersicht zeigt gesperrte Abschnitte späterer Lernschritte | |
| K-LP-6 | Tageslimits nur für „Heute“, nicht über die Themenliste | |
| K-LP-7 | DT: Wortpakete verhindern „alle Themen gelernt“, zählen in „Themen sicher“ | |
| K-LP-8 = K-RU-8 | Ansage der Freischalt-Runde zählt ausgeblendete Übungen mit | im DT mit 1 150 `aus`-Übungen spürbar |
| K-LP-9 | `loadRepoLessons` vergleicht mit `TOPICS` statt `REPO_PACKS` → falsche „fehlerhaft“-Meldung | |
| K-LP-10 | Lange `req`-Listen (DT) blockieren oft | Design-Frage |
| K-TE-8 | KI-Verkürzung über `gone` dauerhaft, Verlängerung nie | |
| K-TE-10 | Gespeichert/gemeldet wird angeklickter statt gedeckelter Knopf | |
| K-TE-11 | Abgleich „früherer Termin“ kann KI-Verlängerung zurücksetzen | unsicher |
| K-TE-12 | `capTopicIntervals` kappt alte KI-Termine mit kleinem `interval` nicht | |
| K-TE-13 | Nach Zurücksetzen zählen alte Schwächen-Treffer für 30-Tage-Deckel | |
| K-TE-14 | Gemischte Runde zieht fast nie vor (`minN` 3) | Text ✔ |
| K-TE-15 | Überfällige Themen ohne angerechnete Verspätung | unsicher, ob gewollt |
| K-RU-3 | Varianten-Rotation bleibt ab 30 Runden stehen (`hist` gekappt) | |
| K-RU-5 | „Selbst als richtig“ erhöht `aiOk` trotz KI-„falsch“ | verfälscht KI-Statistik (vgl. K-KI-11) |
| K-RU-6 | Gemischte Runde/Langzeit-Check ohne Teilpunkte | Rest zu D-1025-18 |
| K-RU-7 | Langzeit-Check: 3 Übungen je Thema, Kommentar sagt 2 | Kommentar `js/uebungen.js:493` sagt jetzt „je 3“, Aufruf `pullTopics(a.chk, 2, …)` Z. 519 – Eintrag prüfen, evtl. erledigt |
| K-RU-11 | `luk` bei Groß/klein strenger als `gap`; kein `solution` | |
| K-RU-12 | Runde „gen“ tot (Altlast) | |
| K-RU-13 | „Weiß ich nicht“ fehlt in `exStats` | unsicher |
| K-KI-6 | Prüfungen dauern teils länger als „ca. 40 s“ (keine Gesamtfrist) | |
| K-KI-7 | Zurückgenommenes „KI lag falsch?“ kommt über Abgleich zurück | Sync-Lücke (Bereich A) |
| K-KI-8 | „Frag …“ vor dem Prüfen folgenlos, „Regel ansehen“ wertet falsch | |
| K-KI-9 | `genAutoStock` verbraucht den Tag auch bei Fehlschlag | |
| K-KI-10 | Einstufungstest: kein „KI lag falsch?“, keine Wiederholung der Gesamtauswertung | hängt an S-1011-19 |
| K-KI-11 | Modell-Statistik mischt Selbstwertungen und andere `ok` | |
| K-KI-12 | `aiJudge` ohne `STEP_RULE` | unsicher |
| K-KI-13 | Eingaben nicht überall als Daten (`JSON.stringify`) im Prompt | teilweise behoben (E-1031-1); offen `ptAIWriting` (`js/einstufung.js:352`), `askExercise` (`js/ki-pruefung.js:591`) → an B (Prompt-Injektion) |
| K-KI-15 | Wortpakete könnten KI-Grammatikübungen bekommen | unsicher |
| K-KI-16 | Claudes Urteile wirken nur beim Start, nicht nach späterem Abgleich | |
| K-VO-5 | Pausiertes Wörterlernen: in normaler Runde gewusste Karten zählen nicht | |
| K-VO-6 | `S.daily.rev` zählt „Nochmal“-Karten mehrfach | |
| K-VO-7 | Vokabelhilfe macht nie vergessene Karte nach 4 Tagen zum Problemwort | |
| K-VO-8 | Eigene Wörter im Wörterbuch nur mit ganzem Text → Dubletten | |
| K-DA-5 | „Fortschritt löschen“ setzt auch alle Einstellungen geräteübergreifend zurück | Bereich A |
| K-DA-6 | Nach geopfertem Zwischenspeicher gelten alle Lektionen als „neu“ | |
| K-DA-7 | `S.lastBackup` wird nie gelesen | bestätigt: nur geschrieben (`js/verwaltung.js:18`, `js/start.js:351`) und abgeglichen (`js/abgleich.js:247`) |
| K-DA-10 | `replaceState` prüft Ergebnis von `safeCopy` nicht | Bereich A („geht nie verloren“) |
| K-DA-12 | `stats.sessions/reviews` im Abgleich Maximum statt Summe | |
| K-DA-13 | Einstellungen als ganzes Objekt abgeglichen | |
| K-DA-14 | `backupBefore` meldet Erfolg trotz still gescheitertem Download | unsicher; Bereich A |
| K-DA-15 | `version.json` aus SW-Cache → unnötiger Hinweis „Neue Version“ | unsicher; Bereich G |

Restpunkt bei behobenem K-KI-4: Satz auf der Karte „Meine Schwächen“ (niedrig) noch offen.
