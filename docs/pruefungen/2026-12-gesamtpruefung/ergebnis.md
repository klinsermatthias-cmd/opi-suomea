# Z – Ergebnis der Gesamtprüfung Dezember 2026: Liste zum Ankreuzen

Stand 8.12.2026. Hier stehen alle Befunde aus A–N (Hauptchat), L (Opi-Inhalte) und M (Deutsch-Trainer) zusammengefasst.
Doppelte Befunde sind zu **einem Paket mit einem Code** zusammengeführt. Die Pakete sind nach Schwere und Nutzen
sortiert. Einzelheiten stehen in den Bereichsdateien (Spalte „Befunde“), Sicherheitsdetails nur im privaten Repo.

**So entscheiden:** Pro Code „OK“, „nein“ oder „später“. Ohne OK wird nichts umgesetzt und nichts auf `main` gepusht.
Jedes umgesetzte Paket folgt den Hausregeln: zuerst ein kurzer Plan, dann Quellen, Prüflisten, Funktionsverzeichnis
und `pruefen.mjs`.

Aufwand: S = bis 1 Std., M = halber Tag, L = mehrere Tage (Claude-Arbeitszeit, grob).
Opi = nur Opi suomea, DT = nur Deutsch-Trainer, beide = Engine.

## 1. ⚖ Grundsatzentscheidungen (vor allem anderen)

Diese Punkte widersprechen bisherigen Vorgaben oder ändern sie. Sie bestimmen, wie spätere Pakete aussehen.

| ☐ | Code | Frage | Befunde | Mein Rat |
|---|---|---|---|---|
| ☐ | **E-1207-26** | **Kosten.** Vorgabe 3 sagt „kostenlos (Gemini Free Tier)“. Tatsächlich läuft die KI seit 9.10. über OpenRouter für ca. 1–2 $/Monat. Soll die Vorgabe angepasst werden? | E-10, J-4, F-14, N §3 | Anpassen: „kostenlos, außer KI bis höchstens X $/Monat über Prepaid ohne automatische Aufladung“. Danach alle Dokumente und die Einrichtung („Google Gemini (kostenlos)“) auf einen Stand bringen. |
| ☐ | **E-1207-27** | **ä/ö in Endungen (Opi).** Heute gilt „talossa“ statt „talossä“ als „Fast perfekt“ = richtig, und zwar bei der Mehrheit der Tabellen, Übersetzungen und Lücken. Vokalharmonie wird so nie geübt. Soll ä/ö bei Endungen und Formen streng zählen, mit ä/ö-Tasten am Handy? | D-2, D-11, S-18 | Ja, streng bei Endungen und Formen; tolerant nur bei Wortkarten de→fi in den ersten Themen. Dazu ä/ö-Tasten unter dem Eingabefeld. |
| ☐ | **E-1207-28** | **KI-Urteil „Im Zweifel richtig“.** Die Nachsicht-Regel lässt nachweislich Fehler durch. Soll sie zu „Im Zweifel: richtig mit Hinweis, zählt halb“ (oder „unsicher → Selbstwertung“) werden? | E-1, E-2, R6 | Ja, aber zuerst mit dem KI-Testsatz (E-1207-50) messen, dann umstellen. |
| ☐ | **E-1207-29** | **KI-Übungen für schwache Themen.** Vorgabe 6 sagt „erst wenn es sitzt“. `genWeak` erzeugt sie aber gerade für schwache Themen und sortiert sie nach vorn. Was gilt? | E-9, Idee E-1007-8, S-19 | Vorgabe 6 behalten. Für schwache Themen statt KI-Übungen die geprüften Übungen des Themas erneut einreihen. |
| ☐ | **E-1207-30** | **Lesetexte früher (Opi).** Vorgabe 6 sagt „ab etwa Thema 10“. Die Recherche rät zu sehr kurzen Texten von Anfang an, mit ≥ 95 % bekannten Wörtern. | S-42, N-4, F-1207-6, früher E-1207-9 (Lesecke) | Ja, kurze Texte ab t03, und dazu die Abdeckung berechnen und unbekannte Wörter einfärben (N-4). |
| ☐ | **E-1207-31** | **Freischaltung mit verzögertem Nachweis.** Heute reicht eine einzige Runde ≥ 80 % direkt nach dem Lernen. Soll für die Freischaltung zusätzlich eine Wiederholung nach ≥ 1 Tag ≥ 80 % nötig sein? Und sollen lange `req`-Listen (t13 hat 25) auf direkte Vorgänger gekürzt werden? | C-4, C-9, Vorgabe 2 | Verzögerten Nachweis ja (ändert Vorgabe 2 leicht). `req` nicht kürzen, sondern nur die letzten 3–5 Themen streng prüfen, ältere über die Wiederholungen. Bestehende Freischaltungen bleiben. |
| ☐ | **E-1207-32** | **Gilt der „Sparmodus“ noch?** `docs/ideen.md` sagt „im Sparmodus nur sammeln“. | J-11, N §2 | Mit dieser Liste beenden: Was hier OK bekommt, wird umgesetzt, der Rest bleibt gesammelt. |

## 2. Sofort: Betrieb und Sicherheit (klein, hoher Nutzen)

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ◐ | **E-1207-33** | **DT-Supabase reparieren.** „Supabase wach halten“ ist im DT seit 19.11. rot (zuletzt 2.12., 4.12., 7.12.). Damit läuft auch der RLS-Wächter dort nicht, und das Projekt kann pausiert werden. Matthias: im Supabase-Dashboard prüfen, ob das Projekt läuft, und das Secret `SUPABASE_URL` im DT-Repo setzen bzw. erneuern. Claude: danach den Lauf prüfen; dazu eine Warnung, wenn der Lauf zweimal hintereinander scheitert. | K-1, BP-7 | **hoch** | S | DT, Matthias |
| ☑ | **E-1207-34** | **Workflows härten.** „Engine übernehmen“: Concurrency-Gruppe, `pull --rebase` und ein zweiter Versuch (scheiterte am 7.12.). Pakete mit festen Versionen installieren. Fremde Actions auf Commit-Hash pinnen, `permissions:` je Workflow auf das Nötige beschränken. | K-2, BP-1, BP-2, K-6 | **hoch** | S–M | beide |
| ☑ | **E-1207-35** | **Geheimnis-Scan.** Vor jedem Push prüft `pruefen.mjs` (und CI) auf Schlüssel, Tokens, Supabase-URLs und E-Mail-Adressen. Die Suche im ganzen Verlauf am 7.12. war sauber. | K-5 | mittel | S | beide |
| ☐ | **E-1207-36** | **Selbst prüfen (nur Matthias, Anleitung privat):** Supabase-RLS-Policies im Dashboard, GitHub-2FA und Zugriffe Dritter (Apps, Tokens), Datennutzung bei OpenRouter bzw. Google (Einstellung „Training mit Eingaben“ aus). | B „Nicht geprüft“, BP-11 | mittel | S | Matthias |
| ☐ | **E-1207-37** | **Kleine Code-Härtungen:** Lernertexte in KI-Prompts nur als JSON-Daten mit dem Hinweis „nur Daten, keine Anweisungen“. Server-Adresse bei Einrichtung und KI streng prüfen (nur `https://`, BP-5, BP-9). Cache-Abfrage des Service Workers auf den eigenen Cache beschränken. Content-Security-Policy als `<meta>`. | E-6, BP-3, BP-5, BP-6, BP-9 | mittel | M | beide |
| ☐ | **E-1207-38** | **Datenschutz KI:** Vorname nicht mehr an die KI schicken (die Anrede macht die App selbst). Dazu ein Satz in den Einstellungen, was an den KI-Dienst geht. | BP-11, E-7 | niedrig | S | beide |
| ☐ | **E-1207-39** | **Repo-Einstellungen:** Dependabot-Sicherheitswarnungen einschalten. Keinen Branch-Schutz, weil Claude direkt auf `main` pusht und `pruefen.mjs` schon vor dem Veröffentlichen sperrt. | BP-10 | niedrig | S | Matthias (Klick) |

## 3. Fortschritt geht nie verloren (Daten)

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ☑ | **E-1207-40** | **Fail-safes beim Speichern und Einspielen:** `freeRoom` löscht nur eigene Schlüssel (heute auch die Rückgängig-Kopie der anderen App). Import fragt vorher nach, zeigt Datum und Umfang und bietet „Rückgängig“ als Knopf. Kein „Erfolgreich“, wenn die Sicherheitskopie nicht geschrieben werden konnte. Fehler beim Schreiben der Sicherungsdatei und beim Laden der Lektionen werden gemeldet statt verschluckt. | A-2, A-4, A-5, H-2, H-3, G-5 | mittel | M | beide |
| ☐ | **E-1207-41** | *(A-1, A-3 ☑ umgesetzt; A-6 bis A-9 im nächsten Block)* **Abgleich robuster:** Uhrzeit-Prüfung beim Löschen bzw. Zurücksetzen (falsch gehende Uhr). Ein zweiter, veralteter Tab darf nicht überschreiben (Tab-Abgleich über das `storage`-Ereignis). Ergebnis von `persist()` anzeigen, mit Hinweis für Safari. Kleinere Abgleichfälle. | A-1, A-3, A-6, A-7, A-8, A-9 | mittel | M | beide |
| ☐ | **E-1207-42** | **Gerätespeicher sparen:** Der Stand liegt heute dreimal im Speicher und wächst bis Tag 180 auf ca. 3 Mio. Zeichen; beide Apps teilen sich ca. 5 Mio. Doppelte Kopien zusammenlegen, alte Verlaufsdaten verdichten, Warnung ab 70 %. | G-4, G-5 | mittel | M | beide |

## 4. Lernwirkung (Lernlogik und Formate)

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ☑ | **E-1207-43** | **Ease-Hölle abfedern:** Bei einem schwächeren Lerner landen in der Simulation 54–69 % der Karten auf der Untergrenze 1,3. „Schwer“ senkt weniger, „Gut“ hebt auch über 2,5 langsam wieder an; dazu eine leichte Erholung nach mehreren richtigen Antworten. Nur über `migrate()`, keine Karte geht verloren. | C-1 | **hoch** | S–M | beide |
| ☑ | **E-1207-44** | **Neue Karten begrenzen:** Themenwörter zählen zum Tageslimit für neue Karten (heute ca. 29, bis 78 am Tag trotz Limit 10). Die Gegenrichtung kommt frühestens am nächsten Tag. | C-2, C-3, C-8 | **hoch** | S–M | beide |
| ☑ | **E-1207-45** | **ä/ö-Toleranz nur in eine Richtung:** Heute zählen auch falsch gesetzte Punkte als „Fast perfekt“ („talossä“ = „talossa“). Toleriert werden nur fehlende Punkte. Deutsche Antworten werden mit deutscher Toleranz verglichen, `ß→ss` nur in eine Richtung. Das ist ein Fehler und unabhängig von E-1207-27. | D-1, D-8, D-9 | **hoch** | S | beide |
| ☐ | **E-1207-46** | **„Nur vertippt?“ genauer:** Den Link nicht bei jeder Abweichung ≤ 2 Zeichen anbieten. Vokale sind keine Nachbartasten (y/u, ä/ö). | D-3, D-4, D-7 | mittel | S | beide |
| ☐ | **E-1207-47** | **Serie mit Pausentag:** Ein freier Tag pro Woche bricht die Serie nicht. | C-5, N-1 | mittel | S | beide |
| ☐ | **E-1207-48** | **Wiederholungsprotokoll und Behaltensrate:** Je Karte die letzten Antworten speichern, kompakt, über `migrate()`. In „Edistys“ die tatsächliche Behaltensrate zeigen. Grundlage für FSRS (früher E-1207-11) und für Last-Prognosen. | C-6, N-2 | mittel | M | beide |
| ☐ | **E-1207-49** | **Rückstand nach Pausen verteilen** (statt 256–404 fälliger Karten auf einmal), mit Hinweis auf der Startseite. Dazu eine kostenlose Lernerinnerung als `.ics`-Datei. | C-7, N-10, N-9 | mittel | S–M | beide |
| ☐ | **E-1207-50** | **KI-Testsatz:** 40–60 feste Fälle mit erwarteter Wertung (richtig, falsch, Grenzfall), Urteilsgenauigkeit messen. Ergebnisse privat. Dann JSON-Antwortschema, Temperatur 0, Pflichtinhalte als Feld je Übung, Rollenspiel-Bewertung getrennt. | N-11, E-2, E-5, E-8, S-63 | **hoch** | M | beide |
| ◐ | **E-1207-51** | **KI-Fehler richtig erkennen:** Tageslimit nicht nur am Meldungstext erkennen. HTTP 404 bzw. abgeschaltetes Modell sperrt und meldet. Ungültiger Schlüssel heißt „Schlüssel prüfen“ statt „nicht erreichbar“. Ausweichmodell auch ohne Eintrag. | E-3, E-4, E-12, E-13 | mittel | S–M | beide |
| ☐ | **E-1207-52** | **Erklärung nach Fehler für alle Formate:** `x` auch bei gap, tab und tr anzeigen, wenn vorhanden. `pruefen.mjs` warnt bei „Warum“-mc ohne `x` (Wunsch des Inhalts-Chats). Inhalte füllen die Inhalts-Chats (F-1207-1, F-1207-7, D-1207-14). | D-6, F-1207-1 | mittel | S | beide |
| ☐ | **E-1207-53** | **DT: Großschreibung am Satzanfang** einheitlich behandeln (Lücke nach Satzzeichen). | D-5 | mittel | S | DT |
| ☐ | **E-1207-54** | **Fortschritt sichtbar:** Kann-Sätze je Lehrplan-Ziel plus ein kurzer Fortschrittstest alle 3 Monate (= früher E-1207-10, N-7). | N-7, S-32 | mittel | M + Inhalte | beide |

## 5. Bedienung und Barrierefreiheit

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ☐ | **E-1207-55** | **Barrierefreiheit Grundlagen:** `lang="fi"` an finnischen Inhalten (bzw. `lang="de"` im DT). Live-Regionen für Meldungen und Ergebnis. Sichtbarer Fokusrahmen (≥ 3 : 1, kein `outline:none`). `scroll-padding` gegen die Tab-Leiste. Antippbare Wörter und Aussprache auch per Tastatur. Beschriftungen statt nur Platzhalter. Fokus auf neue Karte. | F-1, F-2, F-3, F-4, F-5, F-6, F-8, F-15 | mittel | M | beide |
| ☐ | **E-1207-56** | **Kleine Bedienung:** Bedienziele ≥ 44 px (Selbstwertungs-Links, Klappelemente). Schriftgrößen in `rem`, damit die Systemschrift wirkt. Kontraste (Sync-Badge dunkel, DT-Untertitel, gedimmte Diktat-Karten). Kopf am Handy schmaler. | D-12, F-7, F-9, F-10, F-16, F-17, F-18, G-7 | gering | M | beide |
| ☐ | **E-1207-57** | **Sicherung und Sync leichter finden:** „Sicherung herunterladen“ weiter oben bzw. Erinnerung auf „Heute“. Knopf „Jetzt abgleichen“ am Sync-Status. Status „Offline“ statt „Lokal gespeichert“, wenn kein Netz da ist. Einrichtung ohne Fachbegriffe (Schritt-für-Schritt). | F-11, F-12, F-13, G-10 | mittel | S–M | beide |

## 6. Stabilität und Ladezeit

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ☐ | **E-1207-58** | **Schneller Start bei schlechtem Netz:** Versionierte Dateien (`?v=`) zuerst aus dem Cache (heute 3,5 s statt 0,77 s über Slow 4G). Kurze Netz-Zeitgrenze statt 6 s. `lektionen.json` nur neu laden, wenn sich die Version ändert (heute bei jedem Start 123 kB). Alte Dateien ohne `?v=` aus der Installationsliste entfernen. | G-1, G-2, G-3, G-8, G-9 | mittel | M | beide |
| ☐ | **E-1207-59** | **Hinweis für zu alte Browser** statt Hängen bei „Lädt …“ (Minimum iOS 13.4 / Chrome 80). | G-6 | gering | S | beide |

## 7. Code und Prüfungen

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ☐ | **E-1207-60** | **Sommerzeit-Rest beheben:** zwei Stellen rechnen „jetzt − i·24 h“ statt in Kalendertagen. Dazu die Helfer `dayKeysBack`/`sinceDays` für alle 30-Tage-Filter. | H-4, H-8, V-4 | mittel | S | beide |
| ☐ | **E-1207-61** | **Tests:** kleine Unit-Tests für SM-2, Freischaltgrenze 80 % (genau 79/80/81), Sommerzeit und Abgleich. Rauchtest der Live-Seite nach jedem Deploy. Simulation einmal pro Woche automatisch. | K-3, K-4, K-11 | mittel | M | beide |
| ☐ | **E-1207-62** | **Code schrittweise ordnen** (nur beim nächsten Anfassen, Regel E-1207-20): sechs Funktionen über 100 Zeilen, `progressSummary` und `aiDiagnose` kommen in die Liste. `uebungen.js`/`lernen.js` teilen. Lange HTML-Zeilen in Bausteine. Hintergrund-Aufrufe über einen Helfer `bg()`. Schichten in `architektur.md`. Längenprüfung als Warnung. | H-1, H-5, H-6, H-7, H-9, H-10, H-11, H-12, V-1–V-8 | niedrig | L (verteilt) | beide |
| ☐ | **E-1207-63** | **Prüfwerkzeuge verbessern:** Wortprüfung folgt der `req`-Kette statt der Dateireihenfolge. Info-Zeilen nicht als Prüfung zählen. Lint auch lokal. Falscher Alarm bei `glossar.js` (Inhalts-Chat). Einfache HTML- bzw. Barrierefreiheitsprüfung. Wort- und Doppeltitel-Werkzeug für die Inhalts-Chats (= früher E-1207-6). | K-7, K-9, K-10, K-14, früher E-1207-6 | niedrig | M | beide |

## 8. Dokumente und Chats

| ☐ | Code | Was | Befunde | Schwere | Aufwand | Wo |
|---|---|---|---|---|---|---|
| ☐ | **E-1207-64** | **Dokumente aufräumen:** `sessions.md` (zwei DT-IDs), `engine.md` („ein Chat“), Startdatei Hauptchat, KI-Anbieter einheitlich (nach E-1207-26). `simulation.md` und überholte Teile von `regeln.md` archivieren, tote Links, alte Branch-Verweise, `ideen.md` (erledigte Einträge archivieren). `version.json` erklären. Hinweis „`tr` Richtung“ in `uebungsformate.md`. Chronik in Startdateien verlinken. | J-1–J-9, J-11, J-12, J-14, K-13 | mittel | M | beide |
| ☐ | **E-1207-65** | **Prüflisten:** `pruefliste-engine.md` (148 Zeilen) in `docs/pruefliste/bewertung.md`, `sync.md`, `anzeige.md` usw. aufteilen. Lose Test-Verweise festmachen. Veraltete „Hand“-Zeilen der Inhaltslisten automatisieren oder streichen. | J-10, K-8, K-12 | niedrig | M | beide |
| ☐ | **E-1207-66** | **CLAUDE.md teilen:** Der Rollenabschnitt „Opettaja“ gilt nur für den Inhalts-Chat. Hauptchat-Teil kürzer, spart Tokens in jedem Chat. DT-Chat bekommt eine feste Startdatei. | J-13, J-8 | niedrig | S | beide |

## 9. Später (nur vormerken)

| ☐ | Code | Was | Befunde | Rat |
|---|---|---|---|---|
| ☐ | **E-1207-67** | **FSRS** statt SM-2 (= früher E-1207-11). | N-3, S-4 | erst nach ~3 Monaten Protokoll (E-1207-48) und Simulation |
| ☐ | **E-1207-68** | **Eigener Browser-Ursprung je App** (z. B. eigene Domain). Heute teilen alle Pages-Seiten des Kontos einen Speicherbereich. | BP-4, A-2, N §4 | nur dokumentieren, solange kein weiteres Pages-Projekt dazukommt; ein Umzug braucht einen Datenumzug |
| ☐ | **E-1207-69** | **Lesemodus für eigene Texte, Vokabel im Lückensatz, Wortfamilien/Stammformen, Langsam-Hören, Liste freier Hör-/Lesequellen, Gegenlesen durch Muttersprachler.** | N-5, N-6, N-8, N-12, N-13, N-14, S-41–S-46 | einzeln nach E-1207-30, zusammen mit den Inhalts-Chats |
| ☐ | **E-1207-70** | **`ord` ohne KI:** andere zulässige Wortstellungen nur über `a`. | D-10 | Inhalts-Chats ergänzen `a`; KI nicht nötig |

Nicht empfohlen: Einstufung zum Freischalten (C-10, Opi startet bei null). Mischbetrieb Gemini + Claude und „kleinstes
Gemini-Modell“ aus `ideen.md` sind durch OpenRouter überholt und können gestrichen werden. Englische Oberfläche für
den DT nur auf Auroras Wunsch.

## 10. Inhalte (Codes der Inhalts-Chats, dort entscheiden)

- **Opi suomea (F-Chat), `L-inhalte-opi.md`:** F-1207-1 bis F-1207-10. Wichtig sind F-1207-1 (`x` fehlt bei „Warum“-mc),
  F-1207-3 (Wortschatz-Lücken bei den häufigsten Wörtern), F-1207-4 (*tykätä* als umgangssprachlich kennzeichnen),
  F-1207-5 (finnische Arbeitsanweisungen) und F-1207-8/-9 (Startdatei und Lehrplan veraltet).
  Korrektur zu R4: Der t-Plural ist schon in t11 enthalten.
- **Deutsch-Trainer (D-Chat), `M-inhalte-dt.md` im DT-Repo:** D-1207-7 bis D-1207-15. Wichtig sind D-1207-7
  (Reihenfolge der B1-Grammatik), D-1207-8 (Medien- und Forumstexte) und **D-1207-9: `b1-woerter-fehlend.txt` aus dem
  öffentlichen Repo nehmen** (urheberrechtlich geschützte Liste; widerspricht der eigenen Lehrplan-Regel).
- **Frage:** D-1207-1 bis D-1207-4 sind schon live. Hattest du dazu ein OK gegeben? Sonst prüfe ich sie nachträglich.

## 11. Verwaltung

| ☐ | Code | Was |
|---|---|---|
| ☑ | **E-1207-71** | Prüfungsordner von `pruefung/2026-12` nach `main` übernehmen (nur Dokumente, keine App-Änderung). Eintrag in `entscheidungen.md`. Dasselbe im DT-Repo. |
| ☐ | **E-1207-72** | Alte Branches löschen: 9 alte `pruefung/*` und 66 `sicherung/*` (beide Repos, vorher Liste zeigen). Sicherungs-Branches der letzten 30 Tage bleiben. |

## Empfohlene Reihenfolge

1. **Diese Woche:** E-1207-26 bis -32 entscheiden. Dann E-1207-33 (DT-Supabase), -34, -35, -45, -60.
   Alles klein, ohne Datenformat-Änderung.
2. **Danach:** E-1207-43, -44 (Lernlogik, über `migrate()`, vorher Simulation), -40, -41, -50, -51.
3. **Dann:** E-1207-55, -57, -58, -61, -47, -48, -49, -52.
4. **Laufend:** E-1207-62 bis -66, Inhalte nach den F- und D-Codes.
5. **Später:** E-1207-67 bis -70.

## Umsetzung

Matthias, 8.12.2026: „Setze alles um, was du als kritisch empfindest“ – Block 1 = E-1207-71, -33, -34, -35, -45, -40,
-41 (A-1, A-3), -43, -44, -51 (E-4), Testteil von -61, D-1207-9. Je Paket: Datum, Commit, was geprüft wurde.
Ein Häkchen oben ☑ heißt „umgesetzt“, ◐ „Claudes Teil erledigt, Matthias' Teil offen“.

| Code | Datum | Commit | Was umgesetzt wurde | Geprüft mit |
|---|---|---|---|---|
| E-1207-71 | 8.12. | 584d98a (Opi), 31c0eef + 2f7997e (DT) | Prüfungsordner und `docs/chronik.md` von `pruefung/2026-12` nach `main` übernommen (nur Dokumente). | Diff nur unter `docs/`; Suche nach Schlüsseln, E-Mail-Adressen, Supabase-URLs ohne Treffer; `pruefen.mjs` |
| E-1207-34 | 8.12. | e95cf0d (Opi), 00d2f27 (DT) | Alle Actions auf Commit-Hash gepinnt, `permissions:` je Workflow knapp, „Engine übernehmen“ mit Concurrency und zweitem Push-Versuch (`pull --rebase`). Workflows im DT selbst eingetragen. | YAML-Prüfung und `bash -n` der Skripte; CI-Lauf 48018556112 grün; DT „Engine übernehmen“ 48018869560 grün |
| E-1207-33 | 8.12. | e95cf0d (Opi), 00d2f27 (DT) | Wachhalter meldet curl-Fehler verständlich (DNS, nicht erreichbar, pausiert) und legt nach zwei Fehlschlägen hintereinander ein Issue an. **Offen (Matthias):** im DT-Repo das Secret `SUPABASE_URL` (und `SUPABASE_ANON_KEY`) neu eintragen, Anleitung im privaten Repo. | Lokaler Test der Fehlerzweige; DT-Lauf 48018872816: Meldung „Adresse nicht gefunden (DNS)“, Issue #1 angelegt |
| E-1207-35 | 8.12. | 9854dd1 | Geheimnis-Scan in `tools/pruefen/statisch.mjs` über alle Dateien im Repo: Schlüssel, Tokens, Supabase-Projektadressen, private Schlüssel, E-Mail-Adressen; meldet nur Datei:Zeile. Läuft in CI und im DT mit. | Test mit eingepflanztem Schlüssel (✗ gemeldet), danach 131 Prüfungen ok; DT-Repo mit denselben Mustern sauber |
| E-1207-45 | 8.12. | 514f1a5 | Toleranz nur in eine Richtung (`looseMatch`): Lösung „ä“, Eingabe „a“ ist fast richtig, umgekehrt falsch; `ß→ss` nur so herum. Antworten in der Ausgangssprache nutzen deren Liste (Opi: Deutsch, also „Bar“ für „Bär“ falsch, „Baer“ fast richtig) und zählen nicht als Ausrutscher. Ungenutztes `loose()` entfernt. | Neue Prüfung in `befunde.mjs`: jedes Paar in beide Richtungen, Lern- und Ausgangssprache; Gegenprobe mit absichtlich beidseitiger Toleranz → ✗; `pruefen.mjs` 131 ok. Sprachregel: ohne neue Quelle (Regel E-1008-3 unverändert, nur die Richtung korrigiert) |
| E-1207-40 | 8.12. | 7035933 | A-2: `freeRoom` gibt im Notfall nur die eigene `<KEY>-vor-loeschen` frei, nie die der anderen App. A-4: Jeder Import fragt vorher (Datum, Karten, Runden beider Stände; Warnung bei Datei ohne Fortschritt; Hinweis, wenn die Sicherung älter ist); in den Einstellungen 7 Tage lang „Stand vor dem Einspielen zurückholen“. A-5: Kopie `-vor-import` wird vor dem Ersetzen geschrieben; scheitert sie, bricht der Import mit Hinweis ab. H-2/H-3: Fehler der Sicherungsdatei und beim Verarbeiten der Lektionen gehen ins App-Fehler-Protokoll (offline bleibt still). G-5 ist nur eine Beobachtung (Wachstum von `-v1`) und bleibt für die 365-Tage-Simulation offen. | Neue Prüfungen in `befunde.mjs`: fremde Lösch-Kopie bleibt, eigene wird frei; Import ohne Zustimmung → Stand unverändert; Kopie scheitert → Abbruch mit Meldung, Stand unverändert; mit Zustimmung → eingespielt, Kopie da, Knopf sichtbar, Rückgängig holt alten Stand; bestehende Import-Tests (`durchlauf.mjs`, `sicherungen.mjs`) bestätigen die Rückfrage; `pruefen.mjs` 131 ok |
| E-1207-41 (A-1, A-3) | 8.12. | deb5098 | A-1: Eine Lösch- oder Zurücksetz-Marke, die mehr als 5 min nach der Uhr des abgleichenden Geräts liegt (Uhr des löschenden Geräts ging vor), wird auf „jetzt“ gekappt; die Kappung steht in `S.clockFix` und wird mitsynchronisiert, sodass alle Geräte dieselbe Marke nutzen und sie nicht weiterwandert. Marken bleiben in Gerätezeit (eine „korrigierte“ Marke hätte das Löschen auf dem vorgehenden Gerät selbst ausgehebelt). Zusätzlich vergleicht die App ihre Uhr mit der `Date`-Kopfzeile von `version.json` und zeigt ab 5 min Abweichung einen Hinweis (Toast, Bericht, Einstellungen) – dass GitHub Pages diese Kopfzeile verlässlich liefert, ist ohne Quelle, daher eine vorsichtige Spanne aus Anfragedauer und `Age`. Restrisiko: Daten eines dritten Geräts mit ebenfalls vorgehender Uhr, die vor dem Löschen entstanden, können bleiben. A-3: Ein Tab, der das `storage`-Ereignis verpasst hat (eingefroren im Hintergrund), führt vor dem Schreiben mit dem fremden Stand zusammen und übernimmt ihn danach; beim Zurückkehren (`visibilitychange`, `pageshow`) holt er ihn nach. Nebenbei K-DA-15: `version.json` geht am Service Worker vorbei. | Neue Prüfungen: `befunde.mjs` Y6 (Löschen mit 2 h vorgehender Uhr: Altes fällt weg, danach Gelerntes bleibt auch auf dem Gerät mit falscher Uhr, Marke wandert nicht), Y6b (4 min bleiben unverändert), Y7 (Zurücksetzen ebenso), Uhr-Prüfung (2 h vor/3 h nach erkannt, Antwort aus dem Zwischenspeicher nicht); `sync.mjs` S6b (veralteter Tab) und Abgleich-Wächter mit `clockFix`. **Vorher:** S6b ✗ (fremde Karte überschrieben), Y6 ✗ (nach dem Löschen gelernte Karte auf dem Gerät mit vorgehender Uhr verloren). **Nachher:** alle ✓, `pruefen.mjs` 133 ok |
| E-1207-43 | 8.12. | 3985293 | `sm2Next`: Schwer −0,05 (vorher −0,14), Gut +0,05 bis 2,5 und darüber +0,02 bis 2,7, Einfach +0,1, Vergessen −0,2 (unverändert). Neu: ab der dritten richtigen Antwort in Folge rückt die Ease um ⅒ des Abstands Richtung 2,5. Kein neues Feld, keine Migration: hängende Karten erholen sich beim nächsten Üben. **Simulation** (365 Tage, Startwerte 7 und 11, vorher → nachher): *schwach* Ease = 1,3: 57–67 % → 9–22 %; Karten mit drei Treffern in Folge noch auf 1,3: 43 % → 0 %; Trefferquote 55 % → 55 %. *unregelmäßig* 1,3: 5–6 % → 0 %; Treffer 78 % → 77 %; Wiederholungen/Tag 97 → 93; Themen 34–35 → 36. *fleißig* 1,3: 1–2 % → 0 %; Treffer 84 % → 83 %; Wiederholungen/Tag 65 → 60. Ziel „deutlich unter 20 %“ beim schwachen Lerner nur bei einem Startwert erreicht (9 %); die übrigen Karten auf 1,3 sind gerade vergessene, keine hängenden. Preis: etwa 1 Prozentpunkt weniger Treffer bei fleißig/unregelmäßig. Geprüft: neue Regel-Tests in `befunde.mjs`, alter Test in `durchlauf.mjs` an die neue Regel angepasst, `pruefen.mjs` 134 Prüfungen „Alles in Ordnung“. |
| E-1207-61 (Testteil) | 8.12. | 3985293 | Unit-Tests: Ease-Schritte, Erholung aus 1,3, Abstände 1/4/×Ease/×1,2, Höchstabstand 365; Freischaltung 79 % gesperrt, 80/81 % frei, eine Voraussetzung mit 79 % sperrt, nie geübte sperrt. |
| E-1207-44 | 8.12. | a32fed3 | „Wörter lernen“ fragt nur noch Lernsprache → Basissprache ab; sobald jedes Wort einmal gewusst ist, sind die Übungen frei. Die Gegenrichtung wird wie jede andere frühestens am Folgetag neu (`newRevIds`, eigenes Tageslimit „Neue Wörter pro Tag“). Ein zweites neues Thema am selben Tag nur, solange das Wortlimit nicht erreicht ist (`newTopicCapped`; das erste Thema geht immer). Texte auf der Themenseite angepasst („X von Y Wörtern“, „Gegenrichtung ab morgen“). Kein neues Feld; ein halb gelerntes Thema mit schon bewerteten Rückkarten zählt einfach weiter. **Simulation** (365 Tage, Startwerte 7 und 11, vorher → nachher), neue Karten an Tagen mit neuem Thema: *fleißig* Ø 29 → 19, höchstens 78 → 39–47, Tage mit > 20 neuen Karten 38 → 24–25; *unregelmäßig* Ø 28 → 17, höchstens 54–66 → 28–34; *schwach* Ø 27 → 16, höchstens 34 → 23–24. Themen nach einem Jahr, Trefferquote und Wiederholungen/Tag praktisch gleich (fleißig 58 Themen, 83–84 %). Das Maximum bleibt über 10, weil ein einzelnes Thema mehr Wörter haben kann; die Simulation lernt nie zwei Themen am Tag, die neue Themengrenze greift dort also nicht (nur im Test geprüft). C-3 ist für Themenwörter entschärft (die Richtungen starten versetzt), nicht eigens gemessen; C-8 („Kenne ich schon“) ist nicht Teil dieser Umsetzung. | `durchlauf.mjs`: Wörter lernen nur N Karten ohne Gegenrichtung, Gegenrichtung heute nicht neu und am Folgetag in `newRevIds`, erstes Thema trotz Wortlimit frei, zweites gesperrt; `tools/simulation.mjs` nutzt `newTopicCapped`; `pruefen.mjs` 134 Prüfungen „Alles in Ordnung“ |
| E-1207-51 (nur E-4) | 8.12. | 22cbd35 | HTTP 404 („Modell nicht gefunden“) sperrt das Modell 24 h (Gemini und OpenAI-kompatibel) und heißt „Modell … ist bei … nicht (mehr) verfügbar“; scheitern alle Modelle, nennt die Meldung jedes versuchte Modell mit Grund. Gesamtfrist über alle Versuche (Prüfungen 40 s, sonst 60 s, je Versuch höchstens die Restzeit; unter 3 s Rest kein weiterer Versuch) statt bis zu 120 s. `GEMINI_MODELS` nur noch `gemini-flash-latest`, `gemini-flash-lite-latest`: gemini-2.5-flash/-lite sind seit 1.12.2026 abgeschaltet bzw. umgeleitet (Quelle: Suchauszug von Googles Seite „Gemini deprecations“; wohin „-latest“ gerade zeigt: ohne Quelle). Folge: Prüfungen haben ohne eigenes Modell nur ein Nicht-lite-Modell; fällt es aus, gilt Musterlösung bzw. Selbstbewertung (E-1007-54). **Offen:** E-3, E-12, E-13. | `tools/pruefen/ki.mjs`: 404 sperrt 24 h und wird nicht wiederholt, Meldung nennt m7 (model) und m8 (quota-min), Gesamtfrist 4,5 s mit langsamem Modell (nur 2 Versuche, Restzeit je Versuch, < 3 s), keine 2.5-Modelle; Ausweiche-Tests auf ein eigenes Testmodell umgestellt; `pruefen.mjs`: Alles in Ordnung (136) |
| D-1207-9 | 8.12. | 1abd43b (DT), 7c98581 (privat) | `docs/b1-woerter-fehlend.txt` (urheberrechtlich geschützte Liste) aus dem öffentlichen DT-Repo entfernt und ins private Repo verschoben (`deutsch-trainer/b1-woerter-fehlend.txt`); Verweis in `docs/ablauf-thema.md` angepasst; Verlauf und Berichte unverändert, Git-Historie nicht umgeschrieben (Matthias' Entscheidung). Ausgeführt vom DT-Inhalts-Chat. | Datei im DT-Repo nicht mehr abrufbar (404), im privaten Repo vorhanden (14 802 Bytes); DT `pruefen.mjs` Alles in Ordnung (128), CI grün |
