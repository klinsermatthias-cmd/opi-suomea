# R – Soll-Liste aus der Recherche (Zusammenfassung R1–R7)

Stand 7.12.2026, Hauptchat. Quellen und Begründungen stehen in den Einzeldateien unter `R-recherche/`:
R1 Lernwissenschaft (34 Punkte) · R2 Zweitspracherwerb (41) · R3 Deutsch (6 Folgerungen, DT-Inhalts-Chat) · R4 Finnisch (7 Folgerungen, Opi-Inhalts-Chat) · R5 App-Vergleich (9) · R6 KI als Tutor (14) · R7 Sicherheit (52 Prüfpunkte, abgearbeitet in Bereich B).

Diese Liste ist der **Maßstab** für die Bereiche A–N. Sie ist noch **keine Entscheidung**: Was umgesetzt wird, entscheidet Matthias am Ende mit eigenen E-Codes (ab E-1207-26).

**Stand-Spalte** (erste Einschätzung des Hauptchats, Stichproben im Code; genaue Prüfung im genannten Bereich):
✓ erfüllt · ◐ teilweise · ✗ fehlt · ⚖ widerspricht einer bisherigen Vorgabe von Matthias → Entscheidung nötig · ? noch nicht geprüft

## 1. Wiederholung und Planung (Spaced Repetition)

| Nr. | Soll | Herkunft | Prio | Stand | Bereich |
|---|---|---|---|---|---|
| S-1 | Wiederholungen über Tage verteilt; Wiederholungen am selben Tag verlängern das Intervall nicht | R1-1 | hoch | ✓ (E-1008-10: neue Karten nicht doppelt am selben Tag) | C |
| S-2 | Verspätete Wiederholung richtig werten (wer nach langer Pause noch weiß, bekommt längeres Intervall) | R1-2 | hoch | ✓ (`late` in `js/lernen.js:108`) | C |
| S-3 | Tageslimit für neue Karten und für Wiederholungen; Rückstand nach Pause verteilt nachholen | R1-21/22, R2-38 | hoch | ◐ Limits vorhanden (`newCardsPerDay`, `maxReviews`, E-1007-59); **fehlt:** Vorschau der Last der nächsten Tage und automatisches Drosseln von Neuem | C, F |
| S-4 | FSRS prüfen – erst als Simulation mit eigenen Verlaufsdaten, dann evtl. Schalter; Migration ohne Datenbruch | R1-3, R5-4 | mittel | ✗ (SM-2 mit Ease) | C, N |
| S-5 | Solange SM-2: „Ease-Hölle“ abfedern, Höchstintervall | R1-4 | mittel | ? | C |
| S-6 | Vollständiges, exportierbares Wiederholungsprotokoll je Karte (Voraussetzung für S-4 und S-7) | R1-5 | mittel | ? | A |
| S-7 | Tatsächliche Behaltensrate messen und zeigen (Ziel 85–92 %); Trefferquote im Bereich 80–90 % halten | R1-6/13 | mittel | ? | C |

## 2. Übungen, Grammatik, Feedback

| Nr. | Soll | Herkunft | Prio | Stand | Bereich |
|---|---|---|---|---|---|
| S-10 | Überwiegend Abruf/Produktion; MC nur für Regelfragen und frühe Schritte | R1-8, R2-7 | hoch | ◐ viele Formate produktiv; Anteil je Thema prüfen | D, L/M |
| S-11 | Vokabeln in beiden Richtungen als getrennte Karten, Deutsch → Ziel getippt | R1-9, R2-12 | hoch | ✓ (Vorgabe 1) | – |
| S-12 | Kein Überlernen in einer Sitzung; kurzes Kriterium, Festigung über Folgetage; „gefestigt“ erst nach verzögertem Erfolg | R1-10/12 | hoch | ◐ gefestigt-Begriff vorhanden (S-1013-48); Rundenende prüfen | C |
| S-13 | Grammatik erst erklären, dann üben; Theorie kurz mit Beispielen, während der Übung abrufbar | R1-28, R2-5 | hoch | ✓ Grundsatz (Vorgabe 1); Abrufbarkeit während Übung prüfen | D, F |
| S-14 | Ausblenden: vollständige Tabelle → Lücken → freie Bildung; Weg je Regel von kontrolliert zu frei | R1-29, R2-8 | hoch | ◐ Tabellen mit Lücken vorhanden; freie Bildung je Regel prüfen | D, L/M |
| S-15 | Nach Fehler sofort richtige Antwort + kurzer Regelhinweis; nie nur „falsch“ | R1-14, R2-23 | hoch | ? | D |
| S-16 | Erst Hinweis mit zweitem Versuch, dann Lösung | R2-24 | hoch | ? (Gegenstück zu S-15 – Reihenfolge klären) | D |
| S-17 | Fehler in derselben Sitzung mit Abstand erneut, plus kurzes Intervall; nach wiederholtem Fehler andere Übung derselben Regel | R1-15/16, R2-28 | hoch | ✓ (Vorgabe 4, S-1014-10) | – |
| S-18 | Länge (tuli/tuuli) und ä/ö/y nie als Tippfehler werten | R2-26 | hoch | ◐ KI-Regel enthält die Länge (`js/sprache.js:67`); **lokale Prüfung lässt fehlende Punkte auf ä/ö als „fast richtig“ durch** (E-1008-3, `js/sprache.js:70`) – bewusst für Tastaturen ohne ä/ö? | D, ⚖ |
| S-19 | Erfolg nicht nur mit Lückentests messen; schriftlicher Output (Übersetzen, freie Sätze, Dialoge) als Pflicht | R2-2/10 | hoch | ◐ KI-Übungen vorhanden, aber erst nach „sitzt“ (Vorgabe 6) | D, E |
| S-20 | Neue Regel erst blocken, später ähnliche mischen | R1-11 | mittel | ? | C |
| S-21 | MC-Ablenker = typische Fehler; Bewertung vor Selbstbewertung | R1-17/18 | mittel | ? | D, L/M |
| S-22 | Vokabel als Lückensatz im geprüften Beispielsatz (zusätzlich zur Wortkarte) | R5-1 | mittel | ✗ | D |

## 3. Freischaltung und Messung

| Nr. | Soll | Herkunft | Prio | Stand | Bereich |
|---|---|---|---|---|---|
| S-30 | 80-%-Schwelle beibehalten, aber nur mit genug Aufgaben (≥ 8–10) und mit verzögertem Nachweis | R1-30 | hoch | ◐ Schwelle ✓ (Vorgabe 2); Mindestzahl und Verzögerung prüfen | C |
| S-31 | Verzögerte Trefferquote je Thema zeigen (Selbsteinschätzung kalibrieren) | R1-19 | mittel | ? | F |
| S-32 | Can-do-Ziele je Thema, Fortschritt je Fertigkeit, gemischte Standprüfungen | R2-29…35 | mittel | ◐ Langzeit-Check/gemischte Runde vorhanden | C, L/M |

## 4. Wortschatz, Lesen, Hören

| Nr. | Soll | Herkunft | Prio | Stand | Bereich |
|---|---|---|---|---|---|
| S-40 | Wortschatz nach Häufigkeit; Ziel A1 ≈ 500–1.000, B2 ≈ 3.500–4.000 Wörter; Abgleich mit Häufigkeitsliste | R2-11, R4-6, R3-5 | hoch | ? → Inhalts-Chats (L, M) | L, M |
| S-41 | Finnisch: Stammformen (Genitiv, Partitiv, Verbstamm) auf der Karte | R2-16 | hoch | ? | L |
| S-42 | Viel verständlicher Input; Lesetexte **früh** (nicht erst ab Thema 10), mit ≥ 95 % bekannten Wörtern, App berechnet Abdeckung | R2-1/17/18 | hoch | ⚖ Vorgabe 6 sagt „ab etwa Thema 10“ | D, L, ⚖ |
| S-43 | Wörter in Lesetexten nach Lernstand einfärben; Lesemodus für eigene Texte | R5-5/6 | mittel | ✗ | D, N |
| S-44 | Hören ohne Sprechen: Diktat, Langsam-Hören, Umgangssprache-Dialoge zum Verstehen; offen sagen, dass Sprechen nicht trainiert wird | R2-19…22, R4-4/7 | mittel | ◐ (Vorgabe 4: kein Sprechtraining) | D, L |
| S-45 | Liste kostenloser Hör-/Lesequellen je Niveau | R5-7 | mittel | ✗ | L, M |
| S-46 | Muttersprachliche Audios prüfen; stichprobenartiges Gegenlesen durch Muttersprachlerin | R5-8/9 | mittel/hoch | ✗ (Idee in `docs/ideen.md`) | N |

## 5. Motivation und Gewohnheit

| Nr. | Soll | Herkunft | Prio | Stand | Bereich |
|---|---|---|---|---|---|
| S-50 | Serie fehlertolerant: Pausentag, reparierbar, ohne Verlustdruck; Wiedereinstieg ohne Schuldmeldung | R1-22/23, R5-3, R2-39 | hoch | ✗ Serie bricht nach einem ausgelassenen Tag (`streakNow`, `js/lernen.js:411`) | C, F |
| S-51 | Kostenlose Lernerinnerung (zuerst .ics-Kalendereintrag) | R5-2 | mittel | ✗ | N |
| S-52 | Fortschritt informativ zeigen; keine Ranglisten; Tagesziel einstellbar; ehrliche Prognose „Zeit bis Niveau“ | R1-24/25, R2-36/37 | mittel | ? | F |

## 6. KI als Tutor

| Nr. | Soll | Herkunft | Prio | Stand | Bereich |
|---|---|---|---|---|---|
| S-60 | „Im Zweifel … richtig“ ersetzen: unsichere KI → Selbstbewertung mit Musterlösung | R6-1 | hoch | ✗ (`js/ki-pruefung.js:59`, geprüft) | E |
| S-61 | Pflichtinhalt getrennt prüfen (`taskDone` → `formOk` → `correct`) | R6-2 | hoch | ◐ Satz im Prompt (D-1025-17), kein eigenes Feld | E |
| S-62 | Alle Lernereingaben als Daten einbetten; automatische Prüfung in `pruefen.mjs` | R6-3, R6-14 | hoch | ◐ (K-KI-13 deckt nicht alle Stellen; `js/einstufung.js:361` geprüft) | E, B |
| S-63 | Urteilsgenauigkeit mit festem Testsatz messen (40–60 Fälle; Ergebnisse privat) | R6-4 | hoch | ✗ | E, K |
| S-64 | KI-Feedback immer: Fehler, Korrektur, Regel – Regel aus der Lektion | R2-27, R6-8 | hoch/mittel | ◐ (EXPLAIN_RULE) | E |
| S-65 | Strukturierte Ausgabe (Schema), Temperatur je Modell (Gemini 3: Standard 1.0), Rollenspiel-Urteil getrennt | R6-5/6/7 | mittel | ✗ (`temp \|\| 0.3`, `js/ki.js:205` geprüft) | E |
| S-66 | Modellliste pflegen (abgeschaltete Modelle, 404 überspringen) | R6-9; V-Bestand | mittel | ✗ (`GEMINI_MODELS`, `js/ki.js:16`) | E |
| S-67 | Datenschutz KI: Lernername nicht senden; Hinweis, wohin Antworten gehen | R6-10 | mittel | ✗ (`js/app.js:15`) | B, E |

## 7. Sicherheit

Die 52 Prüfpunkte aus R7 werden in Bereich B abgearbeitet (öffentliche Kurzfassung `B-sicherheit.md`, Einzelheiten nur im privaten Repo). Bereits bekannte Soll-Punkte ohne Details: Content-Security-Policy (offen seit E-1008-18), Rechte der Workflows auf das Nötige begrenzen, Supabase-Adresse strenger prüfen, Datenschutzhinweis zur KI (S-67).

## 8. Widersprüche zu bisherigen Vorgaben (⚖ – Matthias entscheidet)

1. **Lesetexte früher** (S-42) gegen Vorgabe 6 „ab etwa Thema 10“.
2. **ä/ö-Toleranz der lokalen Prüfung** (S-18) gegen die Forschung zur finnischen Lautlänge und Vokalharmonie.
3. **Kostenlos** (Vorgabe 3): Laut `docs/ki-qualitaet.md` läuft die KI seit 9.10. über OpenRouter mit `google/gemini-3-flash-preview` – kein `:free`-Modell, also vermutlich kostenpflichtig (Betrag ohne Quelle, von Matthias zu bestätigen); R6 nennt den Gemini-Free-Tier nur noch als Notbehelf. Klären, ob die Vorgabe angepasst wird.
4. **KI-Übungen erst nach „sitzt“** (Vorgabe 6) gegen R2-2/R2-10 (freie Produktion früh als Pflicht) – möglich wäre eine kleine, nicht-KI-gestützte Produktion früher.

## 9. Grenzen der Recherche
- Gesperrt in der Sitzung: ai.google.dev, arxiv.org, aclanthology.org, docs.ankiweb.net, expertium.github.io, state.gov. Betroffene Aussagen sind in den Einzeldateien als Sekundärangabe markiert (u. a. FSI-Stunden, Gemini-Kontingente und -Bedingungen).
- Einzelne Effektgrößen stammen aus Zusammenfassungen bzw. eigenem Wissen (markiert).
- Die Stand-Spalte ist eine erste Einschätzung; „?“ wird in den Bereichen C, D, E, F geprüft.
