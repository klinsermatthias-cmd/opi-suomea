# K – Prüfungen auf GitHub (CI) und Werkzeuge

Gesamtprüfung Dezember 2026, Bereich K. Stand: 7.12.2026 abends. Geprüft: `opi-suomea` main (29a17e5 ff.) und
`deutsch-trainer` main (21109d7), nur gelesen. Laufdaten über die GitHub-API (alle Läufe seit 5.10.2026:
Opi 452, DT 529). Die Repo-Einstellungen für Actions (Standard-Rechte des Tokens, Secrets-Liste) sind über den Proxy
**nicht lesbar** (HTTP 403) – Secrets-Namen stammen daher nur aus den Workflow-Dateien.

Frage von Matthias: *Sind die Prüfungen ausreichend und gut, soll man sie erweitern, sind sie effizient, verbrauchen
sie viele Tokens?* Kurzantwort steht am Ende unter „Fazit“.

## 1. Inventar

### 1.1 Workflows

Alle drei Workflow-Dateien sind in beiden Repos **byte-gleich** (Engine-Dateien). Lokal sind auch alle 65 Engine-Dateien
aus `tools/engine-dateien.txt` in DT identisch mit Opi.

| Workflow | Auslöser | Jobs | Rechte (`permissions`) | Secrets (Namen) | Actions (Version) |
|---|---|---|---|---|---|
| `pruefen-und-veroeffentlichen.yml` | push auf `main`, jeder `pull_request`, Knopf | `pruefen` (ubuntu-24.04, 30 min): checkout (volle Historie), Node 22, Lint (ESLint 9.15.0), Playwright 1.56.1 + Chromium (Browser-Cache), `node tools/pruefen.mjs`; `veroeffentlichen` (nur main, nicht bei PR): Seite zusammenstellen, Versionsnummer, Pages-Upload, Deploy mit 2. Versuch | `pruefen`: **keine Angabe** (Repo-Standard); `veroeffentlichen`: `pages: write`, `id-token: write` | keine (nur `github.token` implizit) | checkout@v4, setup-node@v4, cache@v4, configure-pages@v5, upload-pages-artifact@v3, deploy-pages@v4 |
| `engine-uebernehmen.yml` | täglich 03:17 UTC, Knopf | `uebernehmen` (nur außerhalb von opi-suomea): veröffentlichte Engine-Version aus `version.json` holen, Workflow-Dateien vergleichen (Abweichung → rot), Dateien kopieren, bei Änderung Playwright + `pruefen.mjs`, dann commit, push, `gh workflow run pruefen-und-veroeffentlichen.yml` | Workflow-weit `contents: write`, `actions: write` | `GH_TOKEN` = `github.token` | checkout@v4, setup-node@v4 |
| `supabase-wach-halten.yml` | alle 3 Tage 06:17 UTC (Tage 1, 4, 7 …), Knopf | `ping`: Lesen von `progress`, `snapshots`, `berichte` ohne Anmeldung muss leer sein; Schreiben ohne Anmeldung muss abgelehnt werden | **keine Angabe** (Repo-Standard) | `SUPABASE_URL`, `SUPABASE_ANON_KEY` | keine |

Gepinnte Versionen: alle Actions nur auf **Haupt-Tag** (`@v4` usw.), nicht auf Commit-SHA. npm-Pakete exakt
(`playwright@1.56.1`, `eslint@9.15.0`, `globals@15.12.0`), aber `--no-package-lock` → deren Unterabhängigkeiten sind
**nicht** festgelegt. Node: `22` (Minor schwimmt). Runner: `ubuntu-24.04` für Prüfen (bewusst, Playwright läuft nicht auf
26.04), `ubuntu-latest` für Veröffentlichen und Supabase.

Caching: nur der Playwright-Browser-Ordner (`~/.cache/ms-playwright`) im Prüf-Workflow. Kein npm-Cache; `--with-deps`
installiert die Systempakete (apt) bei **jedem** Lauf neu. `engine-uebernehmen.yml` hat gar keinen Cache.

Nebenläufigkeit: `pruefen-und-veroeffentlichen` hat `concurrency` je Branch ohne Abbruch (Läufe stauen sich, keiner
geht verloren). `engine-uebernehmen` hat **keine** `concurrency`-Gruppe.

### 1.2 Laufzeiten und Erfolgsquote (5.10.–7.12.2026)

Dauer = Wanduhr vom Start bis Ende des Laufs (ohne Warteschlange).

| Repo | Workflow / Auslöser | Läufe | Erfolg | Fehlschlag | abgebr./übersprungen | Median | 90 % | Max |
|---|---|---|---|---|---|---|---|---|
| Opi | Prüfen und veröffentlichen / push | 351 | 333 | 12 | 6 abgebr. | 1,4 min | 2,4 min | 64,5 min (12.10., vor der Zeitgrenze D-1025-1) |
| Opi | Engine übernehmen / Zeitplan | 61 | – | – | 61 übersprungen | 0 | 0 | 0 |
| Opi | Supabase wach halten | 24 | 24 | 0 | – | 0,1 min | 0,2 min | 0,3 min |
| Opi | pages build and deployment (alt) | 16 | 12 | 0 | 4 abgebr. | – | – | – (nur 5.10., danach aus) |
| DT | Prüfen und veröffentlichen / push | 167 | 160 | 0 | 7 abgebr. | 1,5 min | 2,6 min | 11,1 min |
| DT | Prüfen und veröffentlichen / Knopf (nach Engine-Übernahme) | 134 | 132 | 2 | – | 1,5 min | 2,6 min | 5,6 min |
| DT | Engine übernehmen / Knopf | 142 | 138 | 4 | – | 1,1 min | 1,4 min | 8,6 min |
| DT | Engine übernehmen / Zeitplan | 61 | 61 | 0 | – | 0,2 min | 0,3 min | 1,1 min |
| DT | **Supabase wach halten / Zeitplan** | 22 | 15 | **7** | – | 0,1 min | 0,2 min | 0,2 min |

Summe Laufzeit (Wanduhr, ~9 Wochen): Opi ≈ 738 min, DT ≈ 700 min. Öffentliche Repos: Actions-Minuten kostenlos.

Fehlschläge im Detail:
- **Opi Prüfen:** 12 rote Läufe, alle zwischen 5.10. und 19.10. (Aufbauphase: 8 davon am 7.10. hintereinander). Seit
  20.10. **kein** roter Lauf mehr (≈ 230 Läufe grün). Die 6 Abbrüche sind Stau-Abbrüche vom 5.–12.10.
- **DT Supabase wach halten:** **seit 19.11. jeder Lauf rot** (19.11., 22.11., 25.11., 28.11., 2.12., 4.12., 7.12.).
  Log: Schritt „Anfrage an Supabase“ endet mit Exit-Code 6 (curl: Rechnername nicht auflösbar), noch bevor eine
  Meldung ausgegeben wird. Bis 16.11. grün. Bedeutet: Der hinterlegte Supabase-Zugang des Deutsch-Trainers zeigt auf eine
  Adresse, die es nicht (mehr) gibt – das Projekt wird seit ≥ 3 Wochen weder wach gehalten noch auf Zugriffsschutz
  geprüft. Ursache (Projekt gelöscht/umgezogen oder Secret veraltet) ist von hier aus nicht feststellbar. Siehe K-1.
- **DT Engine übernehmen (Knopf):** 4 rote Läufe. 7.12. 15:03: Workflow-Datei wich ab (gewollter Stopp, E-1203-4).
  7.12. 15:14: Prüfung grün, aber `git push` abgelehnt („fetch first“), weil gleichzeitig jemand auf DT-main gepusht hat
  → Engine-Stand verworfen, kein neuer Versuch. Siehe K-2.
- **DT Prüfen (Knopf):** 2 rote Läufe am 6.10. (Aufbauphase).

Häufigkeit: an normalen Tagen 1–2 Läufe je Repo (fast nur Zeitpläne); an Arbeitstagen bis 13 (Opi) bzw. 22 (DT).
In DT erzeugt jede Engine-Übernahme **zwei** volle Prüfläufe (einmal in „Engine übernehmen“, dann noch einmal in
„Prüfen und veröffentlichen“ per Knopf, weil ein Push mit dem Action-Token keinen Workflow auslöst).

## 2. Was `tools/pruefen.mjs` prüft

### 2.1 Module und Inhalt

`tools/pruefen.mjs` (34 Zeilen) ruft der Reihe nach 9 Module in `tools/pruefen/` auf. Alle laufen in **einem**
Chromium (Playwright) gegen die echte App; Supabase und Gemini sind nachgebaut, Testdaten in `tools/test-*`.

| Modul | Zeilen | Was es prüft (Auszug aus `--lang`) |
|---|---|---|
| `statisch.mjs` | 334 | JS-Syntax (25 Dateien), doppelte Namen, Aktionen (137), Skriptlisten in index.html/sw.js/engine-dateien.txt, lektionen.json (Schema, Hinweise `h`, ord, Lernschritte, „gesprochen“), ki-pruefung.json, **Nur-anhängen gegen origin/main**, Prüfvermerke, Vorgriff, Funktionsverzeichnis (1221 Namen) |
| `durchlauf.mjs` | 964 | 110 Übungen im Browser durchgespielt, Lernregeln (SM-2), Freischaltung t02/t03/t05, Freischaltversuch, Pause, Einstufung, Rundenauswahl |
| `sync.mjs` | 313 | 12 Sync-Fälle gegen nachgebautes Supabase |
| `sicherungen.mjs` | 92 | Speicher kaputt, Startfehler, Notfallversion (653 KB) |
| `ki.mjs` | 323 | 9 KI-Fälle gegen nachgebautes Gemini (Antwortformat, Fehler, Retry) |
| `sprachen.mjs` | 107 | Deutsch-Trainer-Regeln (Großschreibung, ß/ss, englische Antworten) |
| `befunde.mjs` | 1231 | Regressionstests zu früheren Meldungen; **Abgleich-Wächter** (mergeStates in beide Richtungen, 48 Felder) |
| `inhalte.mjs` | 88 | echte Inhalte: 58 Themen, 870 Übungen, Wortprüfung, „Antippen nur über KI“ |
| `hilfen.mjs` | 204 | gemeinsame Hilfen, Kurz-/Langmodus |

Lokal bestanden: **130 Prüfungen**. 39 davon sind aber nur Info-Zeilen („Antippen: nur über KI erklärt in tXX“,
`tools/pruefen/inhalte.mjs:63`). Sie zählen als ✓, sind aber keine Prüfung (→ K-9).

Nicht in `pruefen.mjs`:
- **ESLint** (`tools/lint.mjs`) läuft nur in CI und lokal von Hand (`docs/chats/funktionen.md:60`).
- **Simulation** (`tools/simulation.mjs`, 2029 Zeilen, viele Tage Lernen mit Abdeckungskontrolle) läuft **nie in
  CI**, nur von Hand.
- `tools/vorgriff.mjs`, `tools/verbformen.mjs`, `tools/quellen.mjs` sind Werkzeuge für die Inhalts-Chats; `pruefen.mjs`
  prüft nur, ob `quellen`, `ci-status` und `thema` starten.

### 2.2 Unit-Tests und Rauchtest

- Es gibt **keine reinen Unit-Tests**. SM-2 (`js/lernen.js:115–136`), Freischaltung (`prereqMet`,
  `js/lernen.js:138`) und `mergeStates` (`js/abgleich.js:80`) werden nur über Browser-Durchläufe geprüft. Das
  funktioniert (siehe Gegenproben 2.3), ist aber langsam und prüft Grenzwerte nur zufällig.
- Es gibt **keinen Rauchtest gegen die Live-Seite** nach dem Deploy (Seite lädt, Service Worker aktiv, `version.json`
  = Commit). Das Deploy endet grün, sobald GitHub Pages die Dateien angenommen hat.

### 2.3 Gegenproben (Fehler absichtlich eingebaut)

Fünf Kopien des Repos im Scratchpad, je ein Fehler, dann `node tools/pruefen.mjs` (je 42–44 s). **Im Repo wurde nichts
geändert.**

| # | Eingebauter Fehler | Erkannt? | Meldung |
|---|---|---|---|
| G1 | Freischaltgrenze 80 % → 70 % (`js/lernen.js:141`) | **nein** | nur „Funktionsverzeichnis nicht angepasst“ (Hinweis), Schluss „Alles in Ordnung“ |
| G2 | SM-2: Ease-Abzug bei „Nochmal“ 0,2 → 0,1 (`js/lernen.js:123`) | ja | 1 ✗ (Lernschritte) |
| G3 | `mergeStates`: Vergleich umgedreht (`js/abgleich.js:86`) | ja | 4 ✗ (Abgleich, Zurücksetzen) |
| G4 | zwei Vokabeln in t01b vertauscht | ja | 2 ✗ („Vokabel … verschoben“) |
| G5 | erfundener Schlüssel im Gemini-Format in einer `.md` | **nein** | „Alles in Ordnung“ |

Ergebnis: Sync, SM-2 und Nur-anhängen sind gut bewacht. Die **wichtigste Regel von Matthias (Freischaltung erst ab
80 %)** hat keinen Grenzwert-Test (→ K-3). Ein versehentlich eingefügter Schlüssel würde nicht bemerkt (→ K-5).

## 3. Prüflisten ↔ Automatik (Lücken)

### 3.1 Engine-Prüfliste (`docs/pruefliste-engine.md`, 136 Zeilen)

120 Zeilen nennen einen Test, **16 nicht**. Davon wären 8 mit wenig Aufwand automatisch prüfbar:

| Zeile | Regel (kurz) | Heute | Automatisch möglich? |
|---|---|---|---|
| 12 | Gegenprobe bei neuer Funktion | von Hand | nein (Arbeitsregel); Gegenproben-Skript wäre möglich (→ K-3) |
| 13 | DT lokal mit neuer Engine prüfen | – | teilweise: `engine-uebernehmen` prüft vor dem Push |
| 15 | Sprachregeln im Code nur mit Quelle | – | teilweise (Liste der Regeln vs. Quellenvermerk) |
| 63 | Werkzeug-Fehlerpfade einzeilig | Gegenprobe von Hand | **ja**: Werkzeuge mit falschen Argumenten starten, Zeilen zählen |
| 65 | KI-Nachprüfung Einstufung mit Titel/hint/Wortbank | – | ja (Auftragstext im nachgebauten Gemini prüfen) |
| 66 | ☆-Selbstbewertungen im Bericht gekennzeichnet | – | ja (Bericht erzeugen, Zeichen suchen) |
| 67 | Mehrlücken/Ausgelassene zählen | – | ja |
| 68 | Normalisierung ß/ss im Test wie in Übungen | – | **ja** |
| 69 | Schreibbewertung mit Raster, Retry bei kaputtem JSON | – | ja (nachgebautes Gemini liefert kaputtes JSON) |
| 70 | Einstufung ohne Verankerung | – | nein (Inhaltsfrage) |
| 73 | `aiBools`: nur echtes `true`, NFC | – | **ja**, reiner Funktionstest |
| 74 | Kalendertage über `setDate`, nicht ±24 h | – | **ja**: Test mit `TZ=Europe/Vienna` über 25.10. |
| 81 | Gerätekonfiguration bei vollem Speicher | – | ja (Quota im Browser simulieren, wie bei „Speicher kaputt“) |
| 83 | SW offline: zuerst „./“ | – | ja (statisch: Reihenfolge in `sw.js`) |
| 84 | SW-Seitenaufruf mit `cache:"no-cache"` | – | **ja** (statisch, eine Zeile) |
| 166 | Funktion > 100 Zeilen zerlegen | „manuell“ | **ja**: statische Längenmessung, nur geänderte Funktionen |

Weitere Auffälligkeiten:
- **Gliederung:** 109 der 136 Zeilen stehen unter „Tokens und Ausgaben (T-1012)“ (`docs/pruefliste-engine.md:56`),
  auch Sync-, KI- und Anzeige-Regeln. Die eigene Regel „Aufteilen ab ca. 60 Zeilen“ (Z. 7) ist nicht umgesetzt; der
  Verweis auf `docs/pruefliste/bewertung.md` zeigt auf eine Datei, die es nicht gibt. Folge: Vor einem Push muss man
  die ganze Liste lesen (→ K-8).
- **Test-Verweise sind Freitext:** 32 Zeilen zitieren eine Testmeldung, 5 davon nicht wörtlich (Z. 37, 38, 39, 59,
  62). Die Tests gibt es, aber der Verweis wird nicht maschinell geprüft und kann still veralten.

### 3.2 Inhalts-Prüfliste Opi (`lektionen/pruefliste.md`, 17 Punkte)

- Automatisch (meist als Hinweis „!“): Punkte 4, 5, 6, 8, 9, 15, 16; teilweise 10 (Prüfvermerke).
- **Punkt 16 ist veraltet** (`lektionen/pruefliste.md:23`): steht als „von Hand (Skript-Idee …)“, die Prüfung
  „Übungen zur gesprochenen Sprache erst mit ihrem Abschnitt“ gibt es aber in `statisch.mjs`.
- **Punkt 12 (req-Kette) ist nur scheinbar abgedeckt:** die Wortprüfung nimmt alle Themen **in Dateireihenfolge**
  vor dem Thema (`tools/pruefen/hilfen.mjs:37`, `list.slice(0, n + 1)`), nicht die `req`-Kette. Ein Wort aus einem
  Thema, das zwar früher in der Datei steht, aber nicht in `req`, gilt als bekannt. Für Matthias' Regel 2
  (Freischaltung über `req`) wäre die Kette die richtige Grundlage (→ K-7).
- Nicht sinnvoll automatisierbar: 1, 3, 7, 13, 17 (Sprachgefühl, Quellen lesen). Teilweise: 2 (Muster „+ Endung“
  in `h` suchen), 11, 14.

### 3.3 Inhalts-Prüfliste DT (`deutsch-trainer/lektionen/pruefliste.md`, 32 Punkte)

Spalte „Test“: 8 × automatisch, 7 × teilweise, 1 × „App verdeckt“, 1 × „neu“, **15 × „Hand“**. Laut D-1020-6 soll
für jede Hand-Zeile, wo möglich, ein Test in der Engine entstehen. Leicht zählbar und trotzdem „Hand“:

| Punkt | Regel | Warum automatisierbar |
|---|---|---|
| 26 | Übungsmix: ≥ 40 % Satzbildung, ≤ 30 % `gap` | reine Zählung je Thema über `t` |
| 31 | Paket-/Überblicksthemen höchstens ~12 Übungen je Schritt | reine Zählung |
| 24 | `req`-Kette vollständig | gleiche Logik wie Opi Punkt 12 (Wörter aus Themen außerhalb der Kette) |
| 7 | Großschreibung in Musterlösungen | Satzanfang groß, Nomen aus Wortliste groß – als Hinweis |
| 8 | Umlaute exakt | Hinweis bei „ae/oe/ue“ in Lösungen, wenn die Umlautform in der Wortliste steht |
| 30 | Szenen-Vielfalt | teilweise: gleiche Namen/Szenen-Stichwörter über Themen zählen |
| 32 | „neu“ | Status unklar – Spalte nachtragen |

Die übrigen Hand-Punkte (1, 5, 10, 13, 14, 19, 21, 23, 25) brauchen Quellen oder Sprachgefühl und bleiben zu Recht
bei Claude.

## 4. Effizienz und Tokens

### 4.1 Messwerte (lokal, 7./8.12.2026)

| Werkzeug | Laufzeit | Ausgabe | ≈ Tokens |
|---|---|---|---|
| `node tools/pruefen.mjs` (Kurzmodus) | 42–56 s (CPU 17 s) | **73 Bytes, 2 Zeilen** | ~25 |
| `node tools/pruefen.mjs --lang` | 51 s | 11.581 Bytes, 132 Zeilen (35 % davon Antippen-Infos) | ~3.500 |
| `node tools/ci-status.mjs` | 0,6 s | 67 Bytes | ~20 |
| `node tools/thema.mjs t09` | <1 s | 12.582 Bytes | ~3.800 |
| `… --kurz` / `… --th` | <1 s | 8.566 / 2.029 Bytes | ~2.600 / ~600 |
| `node tools/quellen.mjs talo` | 0,3 s | 136 Bytes | ~40 |
| `DAYS=5 node tools/simulation.mjs` | 55 s | 6.983 Bytes | ~2.100 |
| CI „Prüfen und veröffentlichen“ | Median 1,4–1,5 min, p90 2,4 min | Log nur bei Bedarf | – |

**Antwort auf die Token-Frage:** Nein, die Prüfungen verbrauchen **nicht** viele Tokens. Der Normalfall (Kurzmodus +
ci-status) kostet unter 50 Tokens. Teuer wird es nur bei `--lang` (~3.500) und `thema.mjs` ohne `--th` (~3.800) –
beide sind bewusst Ausnahmen. In CI ist der Langmodus immer an (`tools/pruefen/hilfen.mjs:16`, `process.env.CI`);
das kostet keine Tokens, solange niemand das ganze Log liest.

### 4.2 Doppelte oder unnötige Arbeit

- **DT prüft jede Engine-Übernahme zweimal** (in „Engine übernehmen“ und danach im Knopf-Lauf von „Prüfen und
  veröffentlichen“): ~1,5 min doppelt je Übernahme, 142 Übernahmen seit Oktober. Kostenlos (öffentliches Repo), aber
  unnötig. Möglich: im zweiten Lauf nur veröffentlichen, wenn der erste Lauf denselben Commit schon geprüft hat –
  Gewinn klein, Aufwand mittel. **Empfehlung: so lassen**, die doppelte Prüfung ist zugleich ein Schutz.
- **Opi startet täglich „Engine übernehmen“, nur um es zu überspringen** (61 übersprungene Läufe) – nur Rauschen in
  der Liste, keine Kosten.
- **Playwright-Abhängigkeiten** (`--with-deps`, apt) werden bei jedem Lauf neu installiert; gecacht ist nur der
  Browser (`.github/workflows/pruefen-und-veroeffentlichen.yml:30–43`). Spart ~20–40 s je Lauf, wenn man ein
  Playwright-Container-Image nähme; lohnt sich derzeit nicht.
- **npm ohne Cache und ohne Lockfile** (`--no-package-lock`, Z. 28 und 37): Versionen sind auf Hauptpaket gepinnt,
  Unterabhängigkeiten nicht (→ K-6).
- **Lint fehlt im lokalen `pruefen.mjs`:** ein Lint-Fehler fällt erst in CI auf → ein zusätzlicher Push und
  CI-Lauf. Lint dauert lokal wenige Sekunden (→ K-10).

### 4.3 Häufigkeit

1–2 Läufe pro normalem Tag, an Arbeitstagen bis 13 (Opi) bzw. 22 (DT). Das ist angemessen: jeder Push wird geprüft,
nichts läuft im Minutentakt. `concurrency` ohne Abbruch sorgt dafür, dass jeder Commit geprüft wird.

## 5. Engine-Übernahme ins DT-Repo

Ablauf (`.github/workflows/engine-uebernehmen.yml`): täglich 3:17 UTC und per Knopf → veröffentlichte Version aus
`version.json` der Live-Seite holen (Z. 29) → die 65 Dateien aus `tools/engine-dateien.txt` von diesem Commit holen →
bei abweichenden Workflow-Dateien **rot stoppen** (Z. 39–49, gewollt, E-1203-4) → `pruefen.mjs` (Z. 59–68) → Commit,
Push, Knopf-Lauf von „Prüfen und veröffentlichen“ (Z. 69–79).

Stärken:
- Es wird nur der **veröffentlichte, also schon geprüfte** Stand übernommen, nicht der neueste Commit.
- DT wird **vor** dem Push mit den eigenen Inhalten geprüft; ein roter Lauf ändert nichts.
- Die Dateiliste wird in `pruefen.mjs` auf Vollständigkeit geprüft (E-1207-17); lokal ist DT mit Opi für alle 65
  Dateien gleich.
- 138 von 142 Knopf-Läufen und alle 61 Zeitplan-Läufe grün.

Schwächen:
- **Push-Wettlauf:** am 7.12. 15:14 war die Prüfung grün, `git push` wurde abgelehnt („fetch first“), weil
  gleichzeitig ein Inhalts-Commit kam. Kein `pull --rebase`, kein zweiter Versuch, keine `concurrency`-Gruppe
  (Z. 69–79). Folge: Übernahme fehlgeschlagen, ein Mensch muss es merken und neu starten (→ K-2).
- **Kein Hinweis bei Fehlschlag:** rote Zeitplan-Läufe sieht `ci-status.mjs` nicht (→ K-1).
- Abhängig von der Live-Seite (`curl` auf GitHub Pages); fällt Pages aus, endet der Lauf rot. Das ist richtig so.

## 6. Sicherheit (nur allgemein)

Details gehören ins private Repo. Allgemein:
- **Actions sind auf Versions-Tags gepinnt** (`@v4`, `@v5`, `@v3`), nicht auf Commit-SHA. Üblich, aber ein
  verschobener Tag würde fremden Code ausführen. Bei Workflows mit Schreibrechten empfiehlt GitHub SHA-Pinning.
- **Rechte:** „Prüfen“ und „Supabase wach halten“ haben **keinen `permissions`-Block** und erben die
  Repo-Voreinstellung (nicht lesbar, 403). „Engine übernehmen“ hat `contents: write` und `actions: write` für den
  ganzen Workflow, auch für die Schritte, die nur prüfen; der Checkout behält das Token (Standard). In diesem Lauf
  wird Code aus dem anderen Repo ausgeführt. Empfehlung: Rechte so eng wie möglich je Job und das Token erst für den
  Push-Schritt bereitstellen.
- **Kein Geheimnis-Scan:** ein versehentlich committeter Schlüssel würde nicht erkannt (Gegenprobe G5). Das Repo
  ist öffentlich, CLAUDE.md verbietet Schlüssel ausdrücklich – eine automatische Sperre fehlt (→ K-5).
- Positiv: keine Eingaben aus PR-Titeln o. ä. in `run`-Schritten, Pages-Deploy mit minimalen Rechten, Secrets nur
  in einem Workflow (`SUPABASE_URL`, `SUPABASE_ANON_KEY`), Werte nie ausgegeben. Die RLS-Prüfung im
  Supabase-Workflow ist eine gute Idee – sie läuft in DT aber seit 19.11. nicht mehr (→ K-1).

## 7. Befunde

### K-1 – DT: „Supabase wach halten“ seit 19.11. rot, unbemerkt (hoch)
- **Befund:** Alle 7 Zeitplan-Läufe in `deutsch-trainer` seit 19.11.2026 sind rot (Exit-Code 6: Host nicht
  auflösbar); bis 16.11. grün. Seit fast drei Wochen wird das DT-Supabase-Projekt weder wach gehalten noch auf
  Row Level Security geprüft. Niemand hat es bemerkt, weil `tools/ci-status.mjs:38` nur Läufe **eines Commits**
  abfragt – Zeitplan-Läufe sieht es nie.
- **Ursache:** von hier nicht feststellbar (Secret veraltet, Projekt umgezogen, gelöscht oder pausiert). Ob die
  App selbst betroffen ist, ist ebenfalls nicht prüfbar: die Projekt-Adresse gibt man auf dem Gerät ein
  (`js/ansichten.js:24`), sie steht nicht im Repo. Wenn Auroras Sync dieselbe Adresse nutzt, wäre auch ihr Abgleich
  gestört – das betrifft Matthias' Regel „Fortschritt geht nie verloren“.
- **Nebenbefund:** `code=$(curl -s …)` (`.github/workflows/supabase-wach-halten.yml:22`) bricht bei einem
  Netzwerkfehler unter `bash -e` ohne eigene Meldung ab; im Log steht nur „exit code 6“.
- **Empfehlung:** (1) Matthias prüft sofort im Supabase-Dashboard das DT-Projekt und die beiden Secrets in DT
  (Werte nicht in den Chat). (2) `ci-status.mjs` um eine Übersicht „letzter Lauf je Zeitplan-Workflow, beide Repos“
  erweitern und in den Wochenbericht aufnehmen. (3) `curl` mit klarer `::error::`-Meldung bei Netzwerkfehler.
- **Aufwand:** (1) 10 min für Matthias; (2) klein; (3) klein.

### K-2 – Engine-Übernahme scheitert bei gleichzeitigem Push (mittel)
- **Befund:** 7.12. 15:14: Prüfung grün, `git push` abgelehnt („fetch first“). Kein Rebase, kein zweiter Versuch,
  keine `concurrency` (`.github/workflows/engine-uebernehmen.yml:69–79`).
- **Empfehlung:** `concurrency`-Gruppe für den Workflow; vor dem Push `git pull --rebase` und bei Ablehnung ein
  zweiter Versuch. Nach Rebase nur dann neu prüfen, wenn der fremde Commit Engine-Dateien berührt (sonst reicht
  der folgende Knopf-Lauf von „Prüfen und veröffentlichen“).
- **Aufwand:** klein. Workflow-Änderung muss in DT selbst eingetragen werden (Regel aus CLAUDE.md).

### K-3 – Freischaltgrenze 80 % ohne Grenzwert-Test (mittel)
- **Befund:** Gegenprobe G1: `>= 0.8` → `>= 0.7` in `prereqMet` (`js/lernen.js:141`) – `pruefen.mjs` meldet
  „Alles in Ordnung“. Die Durchläufe prüfen Freischaltung nur mit eindeutigen Werten (z. B. 100 %).
- **Empfehlung:** Test mit `last` = 0,79 / 0,80 / fehlend und mehreren `req` (eins unter 80 % → gesperrt). Gleiches
  für die anderen 0,8-Stellen (`js/ki-ueben.js:71`, `js/ki-pruefung.js:316`), am besten eine gemeinsame Konstante.
- **Aufwand:** klein.

### K-4 – Keine Unit-Tests, kein Rauchtest nach dem Deploy (mittel)
- **Befund:** SM-2, Freischaltung, `mergeStates`, `aiBools`, Kalendertage werden nur über Browser-Durchläufe
  getestet (Abschnitt 2.2). Grenzfälle wie Sommerzeit (Prüfliste Z. 74) oder `"correct": "false"` (Z. 73) sind
  ungeprüft. Nach dem Deploy prüft niemand, ob die Live-Seite die neue Version ausliefert.
- **Empfehlung:** ein Modul `tools/pruefen/einheiten.mjs` in Node ohne Browser (Sekunden): SM-2-Tabelle für q = 0…5,
  `prereqMet`-Grenzen, Eigenschaften von `mergeStates` (`merge(A,A) = A`; kein Fortschritt geht verloren, egal in
  welcher Richtung), `aiBools`, Kalendertage mit `TZ=Europe/Vienna` über den 25.10. Dazu ein Schritt nach dem
  Deploy: `version.json` der Live-Seite = Commit (mit Wartezeit), sonst rot.
- **Aufwand:** mittel (Engine-Dateien sind Browser-Skripte ohne Module; Laden per `vm` nötig).

### K-5 – Kein Geheimnis-Scan im öffentlichen Repo (mittel)
- **Befund:** Gegenprobe G5: ein erfundener Schlüssel im Gemini-Format in einer `.md` wird nicht erkannt. Das Repo
  ist öffentlich; CLAUDE.md verbietet Schlüssel und E-Mail-Adressen, aber nur als Regel.
- **Empfehlung:** Musterprüfung in `statisch.mjs` über alle versionierten Dateien (bekannte Schlüssel-Formate,
  JWT-ähnliche Zeichenketten, E-Mail-Adressen außer einer Erlaubt-Liste) – als ✗. Optional ein fertiger Scanner als
  CI-Schritt.
- **Aufwand:** klein.

### K-6 – Pinning und Rechte der Workflows (niedrig)
- **Befund:** Actions nur auf Tag gepinnt; npm-Unterabhängigkeiten ohne Lockfile; zwei Workflows ohne
  `permissions`-Block; „Engine übernehmen“ mit Schreibrechten für alle Schritte (Abschnitt 6).
- **Empfehlung:** `permissions: contents: read` als Voreinstellung in jedem Workflow, Schreibrechte nur im Job bzw.
  Schritt, der pusht; Actions auf SHA mit Tag-Kommentar; Checkout ohne gespeichertes Token, wo nicht gepusht wird.
- **Aufwand:** klein (in beiden Repos, DT von Hand).

### K-7 – Wortprüfung folgt der Dateireihenfolge, nicht der `req`-Kette (mittel)
- **Befund:** `tools/pruefen/hilfen.mjs:37` nimmt alle Themen vor dem aktuellen in `lektionen.json`. Opi-Prüfliste
  Punkt 12 und DT Punkt 24 („req-Kette“) wirken dadurch abgedeckt, sind es aber nicht: ein Wort aus einem
  Thema, das früher in der Datei, aber nicht in `req` steht, gilt als gelernt.
- **Empfehlung:** zusätzlich (als Hinweis) gegen die transitive `req`-Hülle prüfen; Abweichungen zeigen, wo `req`
  unvollständig ist.
- **Aufwand:** klein bis mittel (erst Hinweis, viele Treffer möglich).

### K-8 – Engine-Prüfliste: Gliederung und lose Test-Verweise (niedrig)
- **Befund:** 109 von 136 Zeilen unter „Tokens und Ausgaben“; Aufteilungsregel (Z. 7) nicht umgesetzt; 16 Zeilen
  ohne Test, davon 8 leicht automatisierbar (Tabelle 3.1); 5 Test-Zitate nicht wörtlich.
- **Empfehlung:** Zeilen in ihre Bereiche verschieben bzw. in Dateien je Bereich aufteilen; in `statisch.mjs`
  prüfen, dass jedes zitierte Test-Stichwort in `tools/pruefen/` vorkommt; die 8 Zeilen nach und nach
  automatisieren (zuerst 84, 83, 73, 74, 166).
- **Aufwand:** mittel.

### K-9 – 39 Info-Zeilen zählen als Prüfungen (niedrig)
- **Befund:** „Antippen: nur über KI erklärt in tXX“ (`tools/pruefen/inhalte.mjs:63`) ergibt 39 ✓-Zeilen und 35 %
  der `--lang`-Ausgabe. Die Zahl „130 Prüfungen“ ist dadurch zu hoch.
- **Empfehlung:** eine zusammengefasste Info-Zeile („Antippen nur über KI: 39 Themen“), nicht mitzählen.
- **Aufwand:** klein.

### K-10 – Lint nicht im lokalen `pruefen.mjs` (niedrig)
- **Befund:** `tools/lint.mjs` läuft nur in CI; ein Lint-Fehler kostet einen zusätzlichen Push und CI-Lauf.
- **Empfehlung:** Lint in `pruefen.mjs` aufrufen, wenn ESLint installiert ist, sonst eine Hinweiszeile.
- **Aufwand:** klein.

### K-11 – Simulation läuft nie automatisch (niedrig)
- **Befund:** `tools/simulation.mjs` (lange Lernverläufe, Abdeckung) ist das stärkste Werkzeug für Langzeitfehler,
  läuft aber nur von Hand.
- **Empfehlung:** wöchentlicher Zeitplan-Lauf in Opi (z. B. 30 Tage), rot nur bei echten Fehlern, Ergebnis als
  Artefakt; mit K-1 (Überwachung der Zeitplan-Läufe) koppeln.
- **Aufwand:** klein bis mittel.

### K-12 – Inhalts-Prüflisten teilweise veraltet oder unnötig „Hand“ (niedrig)
- **Befund:** Opi Punkt 16 steht als „von Hand“, ist aber automatisch (`lektionen/pruefliste.md:23`). DT Punkte 26
  und 31 sind reine Zählungen und trotzdem „Hand“; Punkt 32 hat Status „neu“.
- **Empfehlung:** Opi 16 auf „automatisch“ setzen; Zählprüfungen für DT 26 und 31 als Hinweis (über `APP.features`
  bzw. Prüf-Einstellungen nur für DT).
- **Aufwand:** klein.

### K-13 – Tote Verweise in der Doku (niedrig)
- **Befund:** Von 902 Verweisen in `.md`-Dateien (Links und Pfade in Backticks) zeigen 21 ins Leere, die meisten in
  `docs/archiv/` (gewollt historisch). Außerhalb des Archivs: `docs/chats/simulation.md` (2 Pfade),
  `docs/pruefliste-engine.md` (geplante Datei), `docs/entscheidungen.md` (1 alter Pfad).
- **Empfehlung:** Verweis-Prüfung als Hinweis in `statisch.mjs`, `docs/archiv/` und `docs/entscheidungen.md`
  ausgenommen.
- **Aufwand:** klein.

### K-14 – Keine HTML- oder Barrierefreiheitsprüfung (niedrig)
- **Befund:** Es gibt keine Prüfung auf gültiges HTML, fehlende Beschriftungen oder Kontraste. Bei zwei Nutzern
  (Matthias, Aurora) geringe Priorität.
- **Empfehlung:** falls gewünscht, `axe-core` im bestehenden Playwright-Lauf auf 3–4 Seiten, nur als Hinweis.
- **Aufwand:** klein bis mittel.

## 8. Gut gelöst

- **Sehr sparsamer Kurzmodus:** `pruefen.mjs` meldet im Normalfall 2 Zeilen (73 Bytes), `ci-status.mjs` eine Zeile.
  Die Token-Kosten der Prüfungen sind vernachlässigbar.
- **Echte Ende-zu-Ende-Prüfung:** die App läuft im Browser mit nachgebautem Supabase und Gemini; Sync, KI-Fehler,
  kaputter Speicher und Startfehler werden durchgespielt.
- **Starke Wächter für das Wichtigste:** Gegenproben G2–G4 zeigen, dass SM-2-, Abgleich- und Nur-anhängen-Fehler
  sofort rot werden (G3 sogar mit 4 Meldungen). Der Abgleich-Wächter prüft 48 Felder in beide Richtungen.
- **Nur-anhängen gegen `origin/main`** und Prüfvermerke schützen den Fortschritt bei Inhaltsänderungen.
- **Funktionsverzeichnis und Skriptlisten werden maschinell geprüft** (1221 Namen; index.html, sw.js,
  engine-dateien.txt); schon ein Hinweis, wenn Code ohne Verzeichnis-Eintrag geändert wird.
- **Robuste CI:** feste Runner-Version, Zeitgrenzen, drei Versuche bei der Playwright-Installation, zweiter Versuch
  beim Deploy, `concurrency` ohne Abbruch, Pages-Deploy mit minimalen Rechten. Seit 20.10. kein roter Prüflauf in Opi.
- **Engine-Übernahme mit Sicherheitsnetz:** nur veröffentlichter Stand, Prüfung vor dem Push, Stopp bei
  abweichenden Workflow-Dateien.
- **RLS-Prüfung per Zeitplan** (Lesen und Schreiben ohne Anmeldung) – gute Idee, muss nur wieder laufen (K-1).
- **Prüflisten mit Herkunft:** jede Zeile hat Anlass und Code; viele zitieren den Test, der sie bewacht.

## 9. Nicht geprüft

- **Repo-Einstellungen für Actions** (Standard-Rechte des Tokens, erlaubte Actions, Branch-Schutz) und die
  **Secrets-Liste**: über den Proxy nicht lesbar (HTTP 403). Secrets-Namen nur aus den Workflow-Dateien.
- **Ursache von K-1** und ob Auroras Sync betroffen ist (Adresse nur auf dem Gerät).
- **`pruefen.mjs` im DT-Repo lokal** nicht ausgeführt; DT-CI ist aber grün, und die Engine-Dateien sind gleich.
- **Längere Simulation** (nur 5 Tage gemessen); Gegenproben nur 5 Stück, keine für KI- und Sicherungs-Module.
- **Inhaltliche Richtigkeit der Prüfungen** (ob jede Prüfmeldung fachlich stimmt) – Bereich der Inhalts-Prüfungen.
- **Barrierefreiheit und HTML-Gültigkeit** nicht gemessen, nur festgestellt, dass es keine Prüfung gibt.

## 10. Fazit

**Ausreichend und gut?** Ja, für die Kernrisiken: Fortschritt (Abgleich, Nur-anhängen, Sicherungen) und Lernlogik
(SM-2) sind gut bewacht, die CI ist stabil. **Lücken:** (1) Zeitplan-Läufe werden nicht überwacht – dadurch ist der
DT-Supabase-Lauf seit 19.11. unbemerkt rot (K-1, hoch, sofort ansehen); (2) die 80-%-Freischaltung hat keinen
Grenzwert-Test (K-3); (3) kein Geheimnis-Scan im öffentlichen Repo (K-5); (4) die Engine-Übernahme verträgt keinen
gleichzeitigen Push (K-2).

**Erweitern?** Gezielt, nicht breit: zuerst K-1, K-3, K-5, K-2 (je klein), dann ein schnelles Unit-Test-Modul
und ein Rauchtest nach dem Deploy (K-4), danach die 8 leicht automatisierbaren Prüflisten-Zeilen (K-8).
Barrierefreiheit und HTML-Gültigkeit haben niedrige Priorität.

**Effizient, Tokens?** Ja. Kurzmodus ~25 Tokens, CI ~1,5 min, kostenlos. Teuer sind nur `--lang` und `thema.mjs`
ohne `--th` (je ~3.500 Tokens) – beide bewusst für Ausnahmefälle. Kleine Verbesserungen: Antippen-Infos
zusammenfassen (K-9), Lint lokal mitlaufen lassen (K-10). Die doppelte Prüfung in DT kann bleiben.
