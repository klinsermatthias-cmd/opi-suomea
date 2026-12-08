# J – Dokumente und Chat-Organisation

Stand: 8.12.2026. Grundlage: Branch `pruefung/2026-12` (opi-suomea) und `deutsch-trainer` main (21109d7). Methode: Größen (Zeichen/4 ≈ Tokens), Linkprüfung aller Pfade in Backticks und Markdown-Links, eingehende Verweise je Dokument, Stichproben gegen Code und Workflows.
Die Dokumente des Inhalts-Chats (`docs/chats/inhalte.md`, `docs/lehrplan.md`, `lektionen/*.md`) sind in `L-inhalte-opi.md` (J-Teil, F-1207-8/-9/-10) geprüft und werden hier nicht wiederholt. `docs/pruefungen/` ist ausgenommen, Archive nur grob.

## Kurzfassung
- Die **Startkosten sind niedrig**: Hauptchat ≈ 4.300 Tokens (CLAUDE.md + `docs/chats/funktionen.md`), DT-Chat ≈ 1.750 Tokens. Teuer wird erst die Pflichtlektüre vor jedem Push im Hauptchat: `docs/pruefliste-engine.md` (≈ 9.000) + `docs/funktionen.md` (≈ 9.300).
- Die **Chat-Organisation ist in den Dokumenten nicht mehr widerspruchsfrei**: `sessions.md` nennt zwei verschiedene IDs für den DT-Chat und den Simulations-Chat noch als „vorläufig Hauptchat“; `engine.md` sagt „Ein Chat (19.10.)“, CLAUDE.md „drei Chats seit 31.10.“; die Startdatei des Hauptchats steht auf 4.12., obwohl es schon E-1207-20 gibt.
- **Ein toter Chat kostet weiter**: `docs/chats/simulation.md` (≈ 6.700 Tokens, 8+ tote Links) ist Startdatei eines Chats, den es nicht mehr gibt, und ist nicht archiviert.
- **Der DT-Chat hat keine feste Startdatei**; letzter Code, offene D-Codes und Routinen stehen in keiner Datei.
- **Stichproben gegen den Code sind gut**: alle in CLAUDE.md, `chats/funktionen.md` und `engine.md` genannten Funktions- und Dateinamen existieren; Ausnahmen sind zwei Stellen zu `GLOSS_EXTRA` im DT und die Workflow-Beschreibung in `engine.md`.
- Linkprüfung: 112 tote Pfade, davon 69 in Archiven (erwartbar), 43 in aktiven Dokumenten (Großteil in `simulation.md`, `regeln.md`, `pruefliste-engine.md` – geplante, nie angelegte Dateien).

## Dokumentenkarte

Tokens ≈ Zeichen / 4. „Start“ = wird zu Chatbeginn gelesen; „Push“ = vor jedem Push; „Bedarf“ = Nachschlagen.

### opi-suomea

| Datei | Zeilen/Zeichen | ~Tokens | Zweck | wer liest | Zustand |
|---|---|---|---|---|---|
| `CLAUDE.md` | 44 / 7.149 | 1.800 | Regeln, Rollen, Chats | alle Opi-Chats (automatisch) | aktuell; Rolle „Opettaja“ passt nur zum Inhalts-Chat (J-13) |
| `docs/chats/funktionen.md` | 9.847 | 2.500 | Startdatei Hauptchat | Hauptchat, Start | veraltet (Stand 4.12., letzter Code E-1203-9) – J-3 |
| `docs/chats/inhalte.md` | 14.117 | 3.500 | Startdatei Inhalts-Chat | F-Chat, Start | siehe L |
| `docs/chats/regeln.md` | 3.837 | 960 | Chatlänge, Umsiedeln, Archiv | alle bei Bedarf | teils überholt – J-6 |
| `docs/chats/sessions.md` | 2.910 | 730 | Session-IDs | alle bei Bedarf | widersprüchlich – J-1 |
| `docs/chats/simulation.md` | 214 / 26.989 | 6.700 | Startdatei Simulations-Chat | niemand (Chat beendet) | überholt, 8+ tote Links – J-5 |
| `docs/engine.md` (auch in DT) | 11.351 | 2.800 | Engine-Regeln, Dateiliste | Hauptchat bei Engine-Arbeit | zwei Widersprüche – J-2 |
| `docs/funktionen.md` | 37.041 | 9.300 | Index Funktionsverzeichnis | Hauptchat vor jeder Funktionsänderung | aktuell, Namen per `pruefen.mjs` geprüft |
| `docs/funktionen/a–f-*.md` | ≈ 236.000 | 59.000 | Details je Bereich | gezielt je Bereich | aktuell (Stichproben) |
| `docs/architektur.md` | 34.363 | 8.600 | Aufbau, Datenformat, Sync, KI | bei Bedarf | aktuell (Dateitabelle = 25 js-Dateien); KI-Abschnitt ohne OpenRouter – J-4 |
| `docs/pruefliste-engine.md` | 167 / 36.001 | 9.000 | Fehlerarten Engine | Hauptchat vor jedem Push | 135 Zeilen, nie aufgeteilt – J-10 |
| `docs/entscheidungen.md` | 19.514 | 4.900 | Entscheidungsprotokoll | nur anhängen; selten gelesen | Monatsarchiv nicht angewandt – J-6 |
| `docs/chronik.md` | 29.023 | 7.300 | Gesamtgeschichte „für künftige Chats“ | niemand verweist darauf | inhaltlich gut, aber unverlinkt – J-9 |
| `docs/ideen.md` | 13.664 | 3.400 | Ideenliste | bei Bedarf | 21 von 30 erledigt – J-11 |
| `docs/uebungsformate.md` | 11.999 | 3.000 | Übungsformate | Inhalts-Chat bei Bedarf | siehe L |
| `docs/ki-qualitaet.md` | 6.100 | 1.500 | KI-Qualität | bei Bedarf | siehe L |
| `docs/lehrplan.md` | 7.267 | 1.800 | Lehrplan | Inhalts-Chat | veraltet, siehe L (F-1207-8/-9) |
| `lektionen/pruefliste.md`, `README.md` | ≈ 7.800 + … | ≈ 2.000 + … | Inhalts-Prüfliste | Inhalts-Chat vor Push | siehe L |
| `docs/simulationen/*.md` (4) | – | – | Simulationsergebnisse Oktober | 3 von 4 von niemandem | Archivkandidat – J-9 |
| `docs/archiv/**` | – | – | Archiv, README mit Pfadkarte | grob | README verweist noch auf `simulation.md` |

### deutsch-trainer

| Datei | Zeichen | ~Tokens | Zweck | wer liest | Zustand |
|---|---|---|---|---|---|
| `CLAUDE.md` | 7.002 | 1.750 | Regeln DT-Chat | DT-Chat (automatisch) | `GLOSS_EXTRA` in `js/inhalte.js` falsch – J-7 |
| `docs/ablauf-thema.md` | 6.259 | 1.560 | Ablauf neues Thema | DT-Chat je Thema | Schritt 3 `GLOSS_EXTRA` falsch – J-7 |
| `docs/ablauf-bericht.md` | 2.802 | 700 | Ablauf Bericht | DT-Chat je Bericht | aktuell |
| `docs/lehrplan.md` | 17.052 | 4.300 | Lehrplan Deutsch | DT-Chat | nicht im Detail geprüft |
| `docs/theorie-entwuerfe.md` | 62.724 | 15.700 | Theorietexte im Entwurf | DT-Chat gezielt | nicht im Detail geprüft; groß |
| `docs/quellen.md` | 4.147 | 1.000 | Quellenliste | DT-Chat | – |
| `docs/entscheidungen.md` | 18.016 | 4.500 | Entscheidungen DT | nur anhängen | – |
| `docs/engine.md` | = Opi | 2.800 | Kopie (Engine-Datei) | – | wie J-2, zusätzlich toter Link `docs/chats/simulation.md` |
| `docs/ki-qualitaet.md` | 767 | 190 | KI-Qualität DT | bei Bedarf | – |
| `docs/simulation-2026-10-20.md` | 1.926 | 480 | Simulation Oktober | niemand | Archivkandidat |
| `lektionen/pruefliste.md`, `pruefliste-beispiele.md` | 7.568 + 3.086 | 2.650 | Inhalts-Prüfliste | DT-Chat vor Push | – |
| `docs/archiv/grammatik-pruefung-2026-10.md` | 112.872 | 28.000 | Archiv | niemand | archiviert, in Ordnung |

## Befunde

| Nr | Befund | Schwere | Aufwand | Beleg |
|---|---|---|---|---|
| J-1 | `sessions.md` widersprüchlich: DT-Chat mit zwei verschiedenen IDs (Generation 3 einmal `…F32PBwY7TGd3bnc76`, einmal `…SEJWh5rb7wU9fdPyGJgMD`; die erste beginnt wie die ID des Hauptchats und ist vermutlich falsch abgeschrieben). Simulations-Chat noch als „vorläufig Hauptchat … die anderen Chats pausieren“; Abschnitt Inhalte auf Stand 12.10.; Kind-Chats vom 14.10. überholt. Ein neuer Chat kann nicht sicher erkennen, welche Session aktuell ist. | mittel | klein | `docs/chats/sessions.md:8`, `:13`, `:9`, `:14`, `:21` |
| J-2 | `engine.md` widerspricht CLAUDE.md und dem Workflow: „Ein Chat (19.10.2026): Die getrennten Chats gibt es nicht mehr“ gegen „drei Chats seit 31.10.“ (E-1031-4); abweichende Workflow-Dateien würden „mit einer Warnung“ übersprungen – tatsächlich bricht „Engine übernehmen“ mit `::error`/`exit 1` ab (E-1203-4, so auch in `chats/funktionen.md`). Da `engine.md` Engine-Datei ist, steht der Fehler auch im DT; dort zusätzlich toter Link auf `docs/chats/simulation.md`. | mittel | klein | `docs/engine.md:29`, `:48`; `.github/workflows/` (Engine übernehmen) |
| J-3 | Startdatei Hauptchat veraltet: „Stand 4.12.2026“, „Letzter Code E-1203-9“, offene Codes (u. a. E-1203-7) nicht nachgeführt, obwohl `entscheidungen.md` E-1207-1 bis -20 enthält. Ein neuer Hauptchat würde Codes doppelt vergeben – gegen die Regel „nie wiederholte Codes“. | hoch | klein | `docs/chats/funktionen.md:3`, `:25`, `:36`, `:41` |
| J-4 | KI-Anbieter dreifach beschrieben: CLAUDE.md „Kostenlos (Gemini Free Tier)“; `chats/funktionen.md` „OpenRouter mit Prepaid-Guthaben“ (inkl. Erinnerung Schlüssel erneuern); `chronik.md` Wechsel auf OpenRouter (F-1009-2); `architektur.md` „Kostenlose Dienste“ nur Gemini/Groq. Lehrplan-Teil siehe F-1207-9. Die verbindliche Regel 3 in CLAUDE.md passt nicht mehr zur gelebten Praxis. | mittel | klein (Entscheidung Matthias) | `CLAUDE.md` Regel 3; `docs/chats/funktionen.md:46`, `:51`; `docs/chronik.md:90`; `docs/architektur.md` Abschnitt Kostenlose Dienste |
| J-5 | `docs/chats/simulation.md` (≈ 6.700 Tokens) ist Startdatei des beendeten Simulations-Chats, nicht archiviert, 8+ tote Links (u. a. `docs/token-analyse/`, `tools/ui-pruefung.mjs`, `ergebnisse/…`, `docs/uebergabe.md`); `docs/archiv/README.md` verweist darauf als aktiv. Risiko: ein Chat liest sie als gültig. | mittel | klein | `docs/chats/simulation.md`; `tote.txt` der Linkprüfung |
| J-6 | `regeln.md` teils überholt: Umsiedeln des „Simulations-Chats (zweites Konto)“; Link auf `docs/token-analyse/` (liegt nur auf Branch `claude/language-app-token-analysis-…`); Werkzeug `SendUserFile` steht nicht in allen Umgebungen zur Verfügung. Auto-Zusammenfassen 200.000 (Opi) gegen 150.000 (DT) – je Repo stimmig, zwischen den Apps uneinheitlich. Monatsarchiv (T-1012-22) nicht angewandt: `entscheidungen.md` reicht vom 21.10. bis 7.12.; Überschriften mischen „2026-12-07“ und „7.12.2026“. | niedrig | klein | `docs/chats/regeln.md:11`, `:16`; `docs/entscheidungen.md:16` ff. |
| J-7 | DT: `GLOSS_EXTRA` laut CLAUDE.md („Diesem Repo gehören: … `js/inhalte.js` (Einstufungstest, `GLOSS_EXTRA`)“) und `ablauf-thema.md` Schritt 3 in `js/inhalte.js` – seit E-1207-19 in `js/glossar.js` (Datei existiert im DT). `js/glossar.js` fehlt in der Liste der Repo-eigenen Dateien. Der DT-Chat würde neue Glossar-Einträge in die falsche Datei schreiben. | hoch | klein | DT `CLAUDE.md:39`; DT `docs/ablauf-thema.md:28` |
| J-8 | DT-Chat ohne feste Startdatei: nur temporär `docs/uebergabe.md`, nach der Übergabe gelöscht. Letzter D-Code, offene D-Codes, Routinen (Engine übernehmen prüfen, Berichte) stehen nirgends; das weicht von der Regel in `regeln.md` ab (Startdatei, beim Umsiedeln neu schreiben). | mittel | klein | DT `CLAUDE.md`; `docs/chats/regeln.md:19` |
| J-9 | Dokumente ohne Leser (0 eingehende Verweise aus aktiven Dokumenten): `docs/chronik.md` (ausdrücklich „für künftige Claude-Chats“ – der beste Einstieg für einen neuen Chat, aber nirgends verlinkt), 3 von 4 `docs/simulationen/*.md`, DT `docs/simulation-2026-10-20.md`, `lektionen/auswertung-*.md` (siehe L). | niedrig | klein | `inbound.txt` der Linkprüfung |
| J-10 | `pruefliste-engine.md` nie aufgeteilt, obwohl die eigene Regel „ab ca. 60 Zeilen“ verlangt (`docs/pruefliste/bewertung.md`, `sync.md`, `anzeige.md`); jetzt 135 Zeilen, ≈ 9.000 Tokens, vor jedem Push gelesen. Alle Zeilen ab Zeile 56 hängen unter „Tokens und Ausgaben“, unabhängig vom Thema; 12 Zeilen sind manuell. Die geplanten Dateien erscheinen als tote Links. | mittel | mittel | `docs/pruefliste-engine.md:7`, Zeilen 56–167 |
| J-11 | `ideen.md`: 21 von 30 Einträgen erledigt (`[x]`), dazu ein Abschnitt „Übergabe“ (Zeile 48), der in eine Startdatei gehört. | niedrig | klein | `docs/ideen.md` |
| J-12 | `version.json` wird in `engine.md`, `funktionen.md`, `funktionen/f-daten.md` genannt, liegt aber nicht im Repo (erzeugt CI). Kein Fehler; ein Satz „wird beim Deploy erzeugt“ verhindert Rückfragen. | niedrig | klein | Linkprüfung |
| J-13 | Opi-`CLAUDE.md` gilt für Hauptchat und Inhalts-Chat gleich; Rollenabschnitt („Opettaja“, Lernerklärungen) betrifft nur den Inhalts-Chat, der Hauptchat bekommt dafür nichts Engine-Spezifisches außer dem Verweis auf seine Startdatei. Vertretbar, aber jeder Chat zahlt den Teil des anderen. | niedrig | klein | `CLAUDE.md` Abschnitt Rolle |
| J-14 | Dokumente verweisen auf alte Branches (`pruefung/abschluss-2026-10-08` in `inhalte.md`, Token-Analyse-Branch in `regeln.md` und `simulation.md`). Beim geplanten Aufräumen der Branches (9 `pruefung/`, 66 `sicherung/`) müssen diese Verweise mitgeändert werden. | niedrig | klein | `docs/chats/regeln.md`, `docs/chats/simulation.md` |

### Was ein neuer Chat vermissen würde
- **Hauptchat:** den aktuellen Stand nach 4.12. und den letzten Code (J-3); eine eindeutige Liste der aktiven Sessions (J-1); den Hinweis auf `chronik.md` als Überblick (J-9).
- **DT-Chat:** letzten D-Code und offene Punkte (J-8); den richtigen Ort für `GLOSS_EXTRA` (J-7).
- **Alle:** welcher KI-Anbieter gilt (J-4).

## Aufräumvorschlag

| Schritt | Wirkung | Ersparnis |
|---|---|---|
| `docs/chats/simulation.md`, 3 `docs/simulationen/*.md`, DT `simulation-2026-10-20.md` nach `docs/archiv/` (Archiv-README anpassen) | keine Verwechslung mit aktiven Startdateien | ≈ 6.700 Tokens, wenn ein Chat sie bisher „zur Sicherheit“ las; bei Volltextsuche weniger Treffer |
| `pruefliste-engine.md` nach eigener Regel aufteilen (Kern + bewertung/sync/anzeige/tokens), vor dem Push nur die berührten Bereiche lesen | gezieltes Lesen | ≈ 6.000–7.000 Tokens je Push im Hauptchat |
| `sessions.md` neu schreiben: je aktivem Chat eine Zeile (aktuelle ID, Generation, Datum), alte IDs in einen Abschnitt „früher“ | J-1 behoben | ≈ 400 Tokens |
| `chats/funktionen.md` auf 7.12. bringen (Stand, letzter Code, offene Codes), Generation-5-Notizen kürzen | J-3 behoben | ≈ 500 Tokens je Start |
| `engine.md` zwei Sätze korrigieren (Chats, Workflow-Abbruch), DT-Link entfernen; per „Engine übernehmen“ ins DT | J-2 behoben | – |
| DT-CLAUDE.md und `ablauf-thema.md`: `js/glossar.js` eintragen | J-7 behoben | – |
| DT eine feste Startdatei (`docs/chats/lehrinhalte.md` o. ä., ≤ 2.000 Tokens) | J-8 behoben | kostet ≈ 500 Tokens je Start, spart Rückfragen |
| `chronik.md` in CLAUDE.md unter „Nachschlagen“ aufnehmen | J-9 | – |
| `entscheidungen.md` Monatsarchiv (Okt./Nov.) und `ideen.md` erledigte Einträge archivieren | Regeln T-1012-22 eingehalten | ≈ 3.000 bzw. 2.000 Tokens, wenn gelesen |
| KI-Anbieter einmal festlegen (Matthias) und CLAUDE.md, architektur.md, funktionen.md angleichen | J-4 | – |

## Gut gelöst
- Alle in CLAUDE.md, `docs/chats/funktionen.md` und `docs/engine.md` genannten Funktionen, Variablen und Dateien existieren im Code (Stichproben, u. a. `P` in `tools/pruefen/hilfen.mjs`, `#aifb` in `ansichten.js`).
- `architektur.md`: Dateitabelle deckt alle 25 js-Dateien ab; Speicherschlüssel stimmt mit `APP.id` überein.
- Funktionsverzeichnis (E-1202-8) mit klarem Konzept (Index + Bereiche), Namen werden von `pruefen.mjs` geprüft – das verhindert stilles Veralten.
- CLAUDE.md beider Repos klein (≈ 1.800 Tokens), mit klarer Trennung „immer“ / „nur bei Bedarf“.
- Tabellen „Lesestoff je Aufgabe“ in den Startdateien; DT-Aufteilung in `ablauf-thema.md` / `ablauf-bericht.md`.
- Archiv-README mit Karte alter Pfade; großes DT-Archiv (≈ 28.000 Tokens) liegt korrekt im Archiv.
- Session-IDs grundsätzlich an einem Ort.

## Nicht geprüft
- `docs/pruefungen/` (ausgenommen), Archive nur grob (Linkprüfung, keine Inhaltsprüfung).
- Inhalts-Chat-Dokumente (siehe L-inhalte-opi.md).
- DT `docs/lehrplan.md`, `docs/theorie-entwuerfe.md`, `docs/quellen.md` nur nach Größe und Verweisen, nicht inhaltlich.
- `docs/funktionen/a–f` nur stichprobenartig; jeder Eintrag gegen den Code wäre eine eigene Prüfung.
- Ob der Simulations-Chat (zweites Konto) wirklich beendet ist – aus den Dokumenten abgeleitet.
- Private Repo `lernprotokoll-privat` (nicht Teil des Auftrags).
