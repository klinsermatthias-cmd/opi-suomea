# Gesamtprüfung Dezember 2026 – Fortschritt (bei Unterbrechung hier weitermachen)

Plan: `plan.md` (freigegeben E-1207-21 bis -25). Branch: `pruefung/2026-12` (Repo opi-suomea). Während der Prüfung
**nichts an der App ändern**. Ergebnisse sofort in die Bereichsdatei schreiben und auf den Branch pushen
(`git push origin pruefung/2026-12`). Sicherheitsdetails nur ins private Repo `lernprotokoll-privat`
(`pruefung-2026-12/`). Wecker: stündlich in allen drei Chats bis Do 10.12. 23:59.

**Wecker-Regel:** Bei jedem Wecken diese Datei lesen (`git fetch origin pruefung/2026-12` und
`git show origin/pruefung/2026-12:docs/pruefungen/2026-12-gesamtpruefung/fortschritt.md`). Läuft dein Teil
gerade, nichts tun. Ist er stehen geblieben, beim ersten offenen Punkt deines Chats weitermachen. Ist alles erledigt,
nichts tun.

Legende: [ ] offen · [~] läuft/teilweise · [x] fertig (Datei hat Abschnitt „Gut gelöst“ und „Nicht geprüft“)

## Hauptchat „App-Engine: Funktionen“ (E)
- [x] R1 Lernwissenschaft – `R-recherche/R1-lernwissenschaft.md`
- [x] R2 Zweitspracherwerb – `R-recherche/R2-zweitspracherwerb.md`
- [x] R5 Vergleich mit Apps – `R-recherche/R5-apps.md`
- [x] R6 KI als Tutor – `R-recherche/R6-ki-tutor.md`
- [x] R7 Sicherheit von PWAs – `R-recherche/R7-sicherheit.md`
- [x] R Soll-Liste (Zusammenfassung R1–R7) – `R-recherche.md`
- [x] V Bestandsaufnahme – `V-bestand.md`; alte Befunde nachgeprüft
- [x] V Chronik – `docs/chronik.md` (E-1207-25)
- [x] A Fortschritt und Daten – `A-daten.md`
- [x] B Sicherheit (Kurzfassung) – `B-sicherheit.md`; Details privat
- [x] C Lernlogik – `C-lernlogik.md`
- [x] D Formate und Bewertung – `D-formate.md`
- [x] E KI – `E-ki.md`
- [x] F Bedienung – `F-bedienung.md`
- [x] G Stabilität, Leistung, Offline – `G-stabilitaet.md`
- [x] H Code – `H-code.md`
- [x] K Prüfungen auf GitHub und Werkzeuge – `K-pruefungen.md`
- [x] J Dokumente und Chats – `J-dokumente.md`
- [x] N Zukunft – `N-zukunft.md`
- [x] Z Abschluss – `ergebnis.md` (E-1207-26 bis -72)

## „Opi suomea (Lerninhalte)“ (F)
- [x] R4 Finnisch lernen – `R-recherche/R4-finnisch.md`
- [x] L Inhalte Opi suomea – `L-inhalte-opi.md` (F-Codes)
- [x] J-Teil: Dokumente des Inhalts-Chats – Abschnitt in `L-inhalte-opi.md`

## „Deutsch-Trainer (Lehrinhalte)“ (D)
- [x] R3 Deutsch lernen – `R-recherche/R3-deutsch.md` (hier im opi-suomea-Branch)
- [x] M Inhalte Deutsch-Trainer – im Repo deutsch-trainer, Branch `pruefung/2026-12`, `docs/pruefungen/2026-12-gesamtpruefung/M-inhalte-dt.md` (D-Codes)
- [x] J-Teil: Dokumente des DT-Repos – Abschnitt in `M-inhalte-dt.md`

## Protokoll
- 7.12. 21:20 UTC: Freigabe, Branch angelegt, Wecker gestellt, Aufträge an die Inhalts-Chats.
- 2026-12-07 Hauptchat: Helfer gestartet für R1, R2, R5, R6, R7, V-Bestand, V-Chronik (laufen im Hintergrund; Ergebnisse prüft der Hauptchat).
- 2026-12-07 ~19–22 Uhr UTC: alle Helfer am 5-Stunden-Limit abgebrochen; 22:16 nach Reset fortgesetzt. Zwischenstände R2 und V-Bestand gesichert (ungeprüft).
- 2026-12-07 Hauptchat: Geheimnissuche im vollen Git-Verlauf beider Repos (Opi 422, DT 375 Commits): keine API-Schlüssel, Tokens oder Supabase-Projekt-URLs gefunden. Weitere Einzelheiten → privates Repo (Bereich B).
- 2026-12-07 22:30 Hauptchat: R5 fertig und geprüft (Gliederung, Code-Stichproben FSRS/Notification/importText stimmen). Chronik fertig und geprüft (keine privaten Daten; Zählung 25 Skripte/14.792 Zeilen/58 Themen bestätigt). Zwei Begründungen in der Chronik sind aus dem Zusammenhang abgeleitet und als solche zu lesen.
- 2026-12-07 22:30 Hauptchat: R1 (34 Soll-Punkte, 13 hoch) und R6 (14 Soll-Punkte) fertig und stichprobenartig am Code geprüft (JUDGE_RULES „Im Zweifel … richtig“, `opt.temp || 0.3`, roher Lernertext in einstufung.js bestätigt). R7 abgehakt; Sicherheitsdetails im privaten Repo abgelegt.
- 2026-12-07 22:40 Hauptchat: R2 fertig (41 Soll-Punkte); Lernzeit-Beispiel neutral formuliert (keine persönlichen Lernangaben öffentlich). FSI-Werte nur aus Sekundärquellen (state.gov gesperrt).
- 2026-12-07 22:50 Hauptchat: V-Bestand fertig; geprüft: `-vor-sync` nur eine Generation (sync.js:217/354), uebungen.js 1536 Zeilen, architektur.md nennt noch opi-suomea-v1, keine CSP. Wichtigste offene Altbefunde: E-1013-3 (Sicherungs-Generationen) und E-1008-18 (CSP), beide ohne Nachverfolgung.
- 2026-12-07 23:05 Hauptchat: Soll-Liste R-recherche.md (S-1…S-67) aus R1–R7 erstellt; 4 Widersprüche zu bisherigen Vorgaben markiert (⚖). Nächster Schritt: Bereiche B, C, D, E, F, G, H, J, N.
- 2026-12-07 ~23 Uhr UTC: L und J-Teil (F-Chat) fertig, Commit 42f1c47 (F-1207-1 bis -10).
- 2026-12-07 nachts: Helfer A, C, D, E, F+G, H, J, K erneut am 5-Stunden-Limit abgebrochen. 2026-12-08 03:20 UTC: Zwischenstände C und K gesichert; Helfer gestaffelt fortgesetzt (erst K, C, A, D; dann E, F+G, H, J). B macht der Hauptchat selbst.
- 2026-12-08 03:45 Hauptchat: B fertig. Verdacht auf gespeichertes XSS über Theorie-HTML ausgeräumt (packOk bereinigt jedes Paket vor der Anzeige). Neu: BP-9 bis BP-11; Repo-Einstellungen beider Repos abgefragt. Details privat (af96629).
- 2026-12-08 Hauptchat: A fertig (Simulation mit echter Engine in node, ohne Netz). Stichprobe geprüft: A-2 (freeRoom löscht ohne KEY-Präfix auch die -vor-loeschen-Kopie der anderen App) im Code bestätigt. Kein Befund hoch; 6 mittel.
- 2026-12-08 Hauptchat: J fertig. Geprüft: J-3 (Startdatei Hauptchat „Stand 4.12.“, letzter Code E-1203-9) und J-1 (zwei DT-Session-IDs in sessions.md; die aus dem Abschnitt des Inhalts-Chats ist veraltet, aktuell ist die, von der heute Nachrichten kamen) bestätigt; pruefliste-engine.md hat 148 Tabellenzeilen, aufteilen war ab ~60 vorgesehen.
- 2026-12-08 Hauptchat: E fertig. Geprüft: OpenRouter seit 9.10. (ki-qualitaet.md:9), 429-Erkennung über Text der Fehlermeldung (ki.js:260/305), genWeak gibt KI-Übungen auch für schwache Themen frei (ki-pruefung.js:333/347). Einzelheiten zu Prompt-Injection nur privat.
- 2026-12-08 Hauptchat: K fertig. Geprüft: K-1 bestätigt – im DT-Repo ist „Supabase wach halten“ bei allen Zeitplan-Läufen rot (zuletzt 2.12., 4.12., 7.12.); pruefen.mjs prüft die 80-%-Grenze nicht (K-3).
- 2026-12-08 Hauptchat: H fertig. Geprüft: leeres catch in writeAutoFile (daten.js:748) und Tagesschritte mit 24 h (Date.now() - i*DAY) in ueberblick.js:137 und ki-auswertung.js:214 bestätigt. Um die Sommerzeitumstellung fehlt dadurch ein Tag (gleiche Fehlerart wie S-1012-125).
- 2026-12-08 Hauptchat: N fertig (Funktionen N-1 bis N-14, Ideenliste bewertet, Grenzen des Gratis-Betriebs, Architektur). Code-Stichprobe: FSRS, Behaltensrate, .ics und Kann-Sätze gibt es noch nicht.
- 2026-12-08 Hauptchat: C fertig (Simulation 365 Tage mit echter Engine, 3 Lernertypen; Lernermodell ohne Quelle). Geprüft: sm2Next (lernen.js:114–137): „Schwer“ −0,14, „Gut“ nur +0,05 unter 2,5, Fehler −0,2 → C-1 bestätigt; startTopicVocab (vokabeln.js:32–39) stellt beide Richtungen in dieselbe Sitzung → C-2 bestätigt.
- 2026-12-08 Hauptchat: D fertig (echte Bewertungsfunktionen in Node, Auszählung beider lektionen.json, Playwright Pixel 7 + PC). Geprüft: caseKey (bewertung.js:235) setzt SP.loose auf Lösung und Eingabe gleich an → „talossä“ = „talossa“ (D-1 bestätigt); streng nur bei s:1, Lücke im Wort oder „Vokalharmonie“ im Hinweis (bewertung.js:21–22), t01 sagt „auf ä achten“ → D-11 bestätigt.
- 2026-12-08 Hauptchat: F und G fertig (Playwright, 2 Apps × 4 Profile × hell/dunkel; Offline- und Update-Pfad; Speicher-Simulation). Geprüft: index.html lang="de" ohne fi-Auszeichnung, Fokusring #7fb0ea (app.css:5), .inp:focus outline:none (app.css:107), kein scroll-padding, lektionen.json mit no-store (verwaltung.js:276). Speicherwert für 1 Jahr hochgerechnet, 365-Tage-Lauf noch offen.
- 2026-12-08 Hauptchat: Z fertig. ergebnis.md mit 47 Codes (E-1207-26 bis -72), doppelte Befunde zusammengeführt, ⚖-Fragen zuerst. Wartet auf Matthias' Entscheidungen.
