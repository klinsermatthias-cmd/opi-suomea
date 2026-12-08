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
  → Engine-Stand verworfen, kein neuer Versuch. Siehe K-4.
- **DT Prüfen (Knopf):** 2 rote Läufe am 6.10. (Aufbauphase).

Häufigkeit: an normalen Tagen 1–2 Läufe je Repo (fast nur Zeitpläne); an Arbeitstagen bis 13 (Opi) bzw. 22 (DT).
In DT erzeugt jede Engine-Übernahme **zwei** volle Prüfläufe (einmal in „Engine übernehmen“, dann noch einmal in
„Prüfen und veröffentlichen“ per Knopf, weil ein Push mit dem Action-Token keinen Workflow auslöst).
