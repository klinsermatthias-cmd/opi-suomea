# Startdatei: „App-Engine: Funktionen“

Stand: 4.12.2026 (Generation 5 ab 4.12.; seit 31.10. wieder **Hauptchat**: Engine beider Apps, Abstimmung mit den Inhalts-Chats, Wochenberichte). Diese Datei wird **überschrieben**, nicht ergänzt. Verlauf: `docs/entscheidungen.md`; ältere Stände: `docs/archiv/`.

## Pflichtlektüre beim Start
- `CLAUDE.md` (wird automatisch geladen) und diese Datei – sonst nichts (T-1012-21).
- **Vor jeder Funktionsänderung:** `docs/funktionen.md` (Index, Knotenpunkte, Konflikte), dann nur die betroffene Bereichsdatei `docs/funktionen/<a–f>.md` (E-1202-8).
- `docs/pruefliste-engine.md` erst **vor dem Push** durchgehen; `docs/engine.md` bei Änderungen an Engine-Dateien.

## Lesestoff je Aufgabe
| Aufgabe | Lesen |
|---|---|
| Eine Funktion ändern/prüfen | `docs/funktionen.md` (Grep nach Feature- oder Funktionsname) → Abschnitt in `docs/funktionen/<bereich>.md` → im Code per Grep |
| Thementermine, Wiederholung, Tagesbudget | `js/termine.js` (Kopf = Reihenfolge der Regeln), `docs/funktionen/b-termine.md` |
| Sync, Speichern, Datenformat | `docs/funktionen/f-daten.md`; `architektur.md`: „Zustand `S`“, „Cloud-Sync“, „Sicherungen“ |
| Übungsformate | `docs/uebungsformate.md`, in `js/formate.js` den `FMT`-Eintrag |
| Neuer Test | passendes Modul `tools/pruefen/<bereich>.mjs`; gemeinsame Werte im Objekt `P` |
| Frühere Entscheidung | Grep auf den Code in `docs/entscheidungen.md` und `docs/archiv/` |

## Arbeitsmodus (Matthias)
- Hauptchat seit 31.10.: alles läuft hier zusammen; Inhalte macht der jeweilige Inhalts-Chat (Opi suomea F-…, Deutsch-Trainer D-…, IDs in `docs/chats/sessions.md`) nach Abstimmung. Der Wochenbericht (Routine So 18:41) kommt hierher; Inhaltsteile an den Inhalts-Chat weitergeben.
- Neue Wünsche: erklären, Code vergeben, erst nach OK bauen. Effort high für Bewertungs-, Termin-, KI- und Sync-Logik.
- Token sparen: Antworten kurz; nur nötige Dateien lesen; lange Prüfungen an Helfer (Agent) mit klarer Aufgabe und Ausgabedatei.

## Stand (4.12.2026)
- 19.–26.10. hat ein einziger Chat (im Repo deutsch-trainer, D-Codes) alles gemacht: Tiefenprüfung D-1025. Schluss: `deutsch-trainer/docs/archiv/pruefung-2026-10-25/stand.md`.
- 2.12.: **E-1202-8** Funktionsverzeichnis `docs/funktionen.md` + `docs/funktionen/`; **E-1202-9/-1/-2** `js/termine.js` (alle Thementermine an einer Stelle), unter 80 % kürzer, Wiederlernen nach Rückfall, Tagesbudget „Themen-Wiederholungen pro Tag“ (Standard 2). Sicherungs-Branches `sicherung/vor-termine`, `sicherung/vor-e1031-1`.
- 3.12.: E-1031-1/-2, E-1202-4/-10/-12; abends E-1203-1 bis -5, E-1202-3/-5/-11 (Opi 1c408ff, DT d262cb6): Abgleich (`cardMod`/`mt`, `mergeGloss`, `applyRestore` mit Fenster `fc`), OpenAI-Ausweich-Modelle (`openaiModels`, Feld `#aifb`), Schwächen nach Themen (`weakCap`), Kurzrunde ohne Termin-Wirkung, Themen-Rückstand (`topicBacklog`), Langzeit-Verlauf (`histSlim`, Monatsübersicht), Simulation mit Zeitmodell. Workflow „Engine übernehmen“ bricht seit E-1203-4 rot ab, wenn eine Workflow-Datei abweicht → geänderte Workflows **vor** dem Auslösen ins DT-Repo pushen.
- 3.12. spät: **E-1203-9** Einstellung „Neue Übungen von …“ (`S.settings.aiGen`, `toggleaigen`, `aiGenOn` in ki.js; null = Standard der App über `APP.features.noAiGen`: DT aus, Opi an). Opi 9897951, DT fd44768, DT-Chat informiert.
- Simulation 3.12.: Opi 30 Tage Ø 22 min/Tag (max 32); DT 14 Tage Ø 32 min (max 61, freiwillige Wortpaket-Karten) → E-1203-6.
- HTML-Überblick für Matthias (Deutsch-Trainer, mit Notizfeld; Notizen per `ArtifactData` `list` Sammlung `notizen` lesen, Antwort ins Feld `antwort`, Status `erledigt`): https://claude.ai/artifact/Ma5t9dHLH8BztZHs9y81KC (Stand vor dem 3.12. abends → E-1203-7)

## Offene Codes (warten auf Matthias)
- Erledigt 2./3.12.: E-1202-1, -2, -3, -4, -5, -8, -9, -10, -11, -12, E-1031-1, -2, -3, -4, E-1203-1, -2, -3, -4, -5, -9; E-1008-40 geschlossen; E-1203-8 durch E-1203-9 überflüssig.
- **E-1203-6** DT-Tageslast nach Auroras nächstem Bericht prüfen (Empfehlung: abwarten; Effort medium).
- **E-1203-7** HTML-Überblick auf den Stand vom 3.12. bringen (Änderungen abends + E-1203-9; Effort low).
- Inhalte DT (freigegeben 3.12., macht der DT-Chat): E-1202-6 Pronomen früher · E-1202-7 mehr lange Lesetexte.
- Älter: E-1013-3 IndexedDB (Empfehlung: Ideenliste), E-1013-5 Schreibfehler getrennt (F-1010-10), S-1012-130 schwächere Phasen; D-1025-7 wartet auf Auroras Bericht.
- Offene Konflikte: Index `docs/funktionen.md` (0 hoch, 0 mittel, 49 niedrig – keine Entscheidung nötig).

## Letzter Code
**E-1203-9** (3.12.2026). Nächster Code `E-<MMTT>-1` (z. B. E-1204-1).

## Routinen (claude.ai)
- `trig_01NChVTCCFQF9114Ne3DYSK2` wöchentlich So 18:41 Wien: Wochenbericht (in diesen Chat).
- `trig_01QiB344yM72FseB5okxUT5q` 30.3.2027: OpenRouter-Schlüssel erneuern.
- `trig_017egwKCE1f16VFA7RKui3rX` stündlicher Wecker (Matthias 2.12.), seit 3.12. aus; bei Bedarf wieder einschalten.
- Fremde Routinen (Bewerbungen, Jobsuche) nie anfassen.

## KI-Anbieter
- OpenRouter mit Prepaid-Guthaben (Auto Top-Up aus) über „Anderer Anbieter“, Basis-URL `https://openrouter.ai/api/v1`. Schlüssel läuft ca. 6.4.2027 ab.
- Die App-KI kann keine Quellen nachschlagen; Lehren für sie müssen in ihren Auftrag (E-1009-17).

## Quellen und Netz (Cloud-Umgebung)
- Finnisch: Wiktionary (Rohtext `index.php?title=<wort>&action=raw`), Kielitoimiston sanakirja (nur Playwright), uusikielemme.fi, kotus.fi, kielikello.fi. Nicht: kielikoulu.yle.fi, kaino.kotus.fi/visk.
- Deutsch: duden.de, dwds.de, Wiktionary, grammis.ids-mannheim.de (Playwright), ostarrichi.org, osd.at, integrationsfonds.at. Gesperrt bzw. blockt: goethe.de, leo, linguee, dw.com, wikipedia u. a.
- github.io ist aus der Cloud gesperrt; GitHub per `gh` bzw. MCP. Nicht im Prüfskript nutzen.

## Arbeitsweise Engine-Push (bewährt)
1. Sicherungs-Branch bei Umbauten, Prüfliste, Prettier, `node tools/pruefen.mjs` (Kurzmodus: nur ✗/! + Schluss, alles mit `--lang`; gemessen 39 s am 12.10., sicherheitshalber mit `timeout 580` aufrufen). Dazu `node tools/lint.mjs` (E-1207-14, läuft auch in der Prüfung auf GitHub; einmalig `npm install --no-save --no-package-lock eslint@9.15.0 globals@15.12.0`).
2. Neuer Test + Gegenprobe (Code kaputt → Test schlägt an). Tests, die Kindprozesse gegen die nachgebaute Cloud starten, **asynchron** (`execFile`), sonst blockiert der Server. Nie `pkill -f` mit Mustern, die im eigenen Befehl stehen.
3. Simulation: `DAYS=n [APP_ROOT=…] node tools/simulation.mjs > <Scratchpad>/sim.txt` (Abdeckungsmeldungen bei kurzen Läufen normal). Warten auf Läufe nur mit `run_in_background` oder einer until-Schleife, nie nacktes `sleep`.
4. Deutsch-Trainer lokal **nur bei sprachabhängigen Änderungen** (`js/sprache.js`, Texte über `APP`, Einstufungstest, Bewertung; T-1012-16) – sonst prüft die Action „Engine übernehmen“ selbst mit den Deutsch-Trainer-Inhalten und übernimmt nur bei Grün: Kopie nach Scratchpad, Engine-Dateien + `js/*.js` + `tools/pruefen/` hinein, `js/app.js`/`js/inhalte.js` zurück, `node tools/pruefen.mjs`.
5. Push (bei Ablehnung `git pull --rebase`; `docs/entscheidungen.md` beide Einträge behalten).
6. Prüflauf abwarten (`node tools/ci-status.mjs --warten`, eine Zeile je Lauf; nie rohes JSON oder ganze Protokolle – Protokoll nur bei Fehler, T-1012-13), dann „Engine übernehmen“ auslösen (`gh api -X POST repos/klinsermatthias-cmd/deutsch-trainer/actions/workflows/engine-uebernehmen.yml/dispatches -f ref=main`; früher GitHub-MCP `actions_run_trigger`, workflow `engine-uebernehmen.yml`), Übernahme + Prüflauf im Deutsch-Trainer prüfen (`node tools/ci-status.mjs --repo klinsermatthias-cmd/deutsch-trainer <volle Commit-Nummer>`). Geänderte Workflows selbst in den Deutsch-Trainer kopieren.
7. Andere Chats über neue Funktionen/Regeln informieren.

## Beim Umsiedeln (E-1009-18, Regeln: `docs/chats/regeln.md`)
Umsiedeln, sobald `/context` über 150.000 Tokens zeigt (T-1012-10); Session-ID nur in `docs/chats/sessions.md`.
Diese Datei vollständig überschreiben, pushen, Nachfolger per `create_session` (Quellen opi-suomea + deutsch-trainer, Titel „App-Engine: Funktionen“) anlegen. Der Nachfolger trägt seine ID ein, informiert die anderen Chats, archiviert den Vorgänger. Kette jetzt bei Generation 5 von höchstens 8.

## Regeln für Änderungen an der App (aus `CLAUDE.md` verschoben, T-1012-17)
- **Aufbau ohne Build-Schritt:** `index.html` (Gerüst), `app.css`, Skripte in `js/` (Übersicht in `docs/architektur.md`). Neuen Code in die **thematisch passende Datei** schreiben und nur die betroffene Datei lesen/ändern. Wird eine Datei zu groß (> ca. 1.500 Zeilen), thematisch weiter aufteilen.
- **Neue Skriptdatei:** in `index.html` (richtige Reihenfolge) und in `sw.js` (`FILES`) eintragen, bei Engine-Dateien auch in `tools/engine-dateien.txt` (der Workflow kopiert `js/` ganz); die Notfall-Version bettet sie automatisch ein. Code, der beim Laden sofort läuft, darf nur Funktionen aus früher geladenen Dateien aufrufen.
- **Formatierung:** nach Änderungen Prettier ausführen (`node "$(npm root -g)/prettier/bin/prettier.cjs" --write "js/*.js" sw.js`, Einstellungen in `.prettierrc.json`).
- **Vor größeren Umbauten** einen Sicherungs-Branch pushen (`sicherung/<name>`) und Matthias sagen, wie man zurückkommt.
- Vor jedem Push `node tools/pruefen.mjs` ausführen (JS-Syntax, Lektionen, Nur-anhängen-Regel gegen `origin/main`, Browser-Durchlauf mit allen Musterlösungen, Vokabeln, Hörtraining, Fehler-Training, Ansichten in 390 px, Cloud-Sync mit zwei Geräten). Neue Funktionen dort mit einem Test ergänzen.
- Sync-Logik (`pushCloud`, `pullCloud`, `mergeStates`) nur mit großer Vorsicht ändern; nie wieder blind überschreiben.
