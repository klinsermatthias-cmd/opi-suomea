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

