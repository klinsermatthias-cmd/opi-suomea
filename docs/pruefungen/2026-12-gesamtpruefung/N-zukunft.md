# N – Zukunft: fehlende Funktionen, offene Ideen, Grenzen des Gratis-Betriebs

Stand 8.12.2026, Hauptchat. Grundlage: Soll-Liste `R-recherche.md` (S-Nummern), die Bereiche A–K,
`docs/ideen.md` und eine Stichprobe im Code (grep vom 8.12.). Das ist **keine Entscheidung**: Die Codes
dazu kommen in `ergebnis.md` (ab E-1207-26).

**Bewertung:** Nutzen hoch/mittel/niedrig (für das Lernen bzw. für die Sicherheit der Daten) ·
Aufwand S (bis 1 Chat-Sitzung) / M (2–3 Sitzungen) / L (mehr, mit Simulation und Datenmigration).

## Kurzfassung
1. Die App ist **funktional weit**. Was fehlt, liegt weniger bei neuen Übungsformen als bei
   **Messung** (echte Behaltensrate, Urteilsgenauigkeit der KI), **Lesen/Input** (früher, mit Abdeckung) und
   einer **fehlertoleranten Serie**.
2. Am meisten bringen pro Aufwand: Serie mit Pausentag (S-50), Behaltensrate zeigen (S-7), Lesetexte
   nach bekannten Wörtern einfärben bzw. Abdeckung berechnen (S-42/S-43), ein fester KI-Testsatz (S-63).
3. **FSRS** (S-4) erst, wenn genug Verlauf da ist. Zuerst eine Simulation mit den eigenen Daten, nur dann
   ein Schalter. Aufwand L, Nutzen zunächst mittel.
4. Der **Gratis-Betrieb** ist eigentlich schon verlassen: Die KI läuft seit 9.10. über OpenRouter für
   ca. 1–2 $/Monat (`docs/ki-qualitaet.md`). Das muss Matthias entscheiden (⚖, siehe unten).
5. **Architektur:** Die gemeinsame Engine funktioniert (in beiden Repos byte-gleich, H). Schwachstellen
   sind die Übernahme in den DT (K-2), der gemeinsame Browser-Ursprung (A) und die Größe der Dateien (H-7).
   Einen Umbau empfehle ich **nicht**, sondern gezielte Härtung.

## 1. Fehlende Funktionen laut Recherche

| Nr. | Funktion | Stand im Code (8.12.) | Nutzen | Aufwand | Empfehlung |
|---|---|---|---|---|---|
| N-1 | **Serie mit Pausentag / reparierbar** (S-50) | `streakNow` bricht nach einem ausgelassenen Tag | hoch | S | bald |
| N-2 | **Behaltensrate je Karte/Thema zeigen** (S-7, S-31) | kein Treffer für retention/Behaltens | hoch | S–M | bald; Grundlage für N-3 |
| N-3 | **FSRS als Alternative zu SM-2** (S-4) | nicht vorhanden | mittel (später hoch) | L | erst Simulation mit eigenem Verlauf, frühestens nach ~3 Monaten Daten |
| N-4 | **Lesetexte: Abdeckung bekannter Wörter berechnen, unbekannte einfärben** (S-42/43) | nicht vorhanden | hoch | M | mit ⚖ „Lesetexte früher“ entscheiden |
| N-5 | **Lesemodus für eigene Texte** (S-43) | nicht vorhanden; Antippen-Wörterbuch ist da | mittel | M | später |
| N-6 | **Vokabel im Lückensatz** zusätzlich zur Wortkarte (S-22) | nicht vorhanden | mittel | M | prüfen; braucht geprüfte Beispielsätze (Inhalts-Chats) |
| N-7 | **Kann-Sätze je Thema + Fortschritt je Fertigkeit** (S-32) | nicht vorhanden | mittel | S (Anzeige) + Inhalte | mit Inhalts-Chats |
| N-8 | **Wortfamilien / Stammformen auf der Karte** (S-41) | keine Wortfamilien; Verbformen-Feld (E-1013-4) existiert | mittel | M | Finnisch: Stammformen zuerst (Inhalt L) |
| N-9 | **Kostenlose Lernerinnerung als .ics** (S-51) | nicht vorhanden | mittel | S | einfach, ohne Server |
| N-10 | **Last-Vorschau der nächsten Tage + Rückstand verteilen** (S-3) | Vorschau `forecast()` vorhanden, Verteilen nach Pause fehlt | mittel | S–M | mit C abgleichen |
| N-11 | **Fester KI-Testsatz (40–60 Fälle), Urteilsgenauigkeit messen** (S-63) | nicht vorhanden | hoch | M | Ergebnisse privat; Voraussetzung für Modellwechsel |
| N-12 | **Hören: Langsam-Hören, Umgangssprache-Dialoge zum Verstehen** (S-44) | `speechSynthesis` + Diktat vorhanden | mittel | S–M | Inhalte zuerst |
| N-13 | **Liste kostenloser Hör-/Lesequellen** (S-45) | nicht vorhanden | mittel | S (nur Inhalt) | Inhalts-Chats |
| N-14 | **Gegenlesen durch Muttersprachlerin** (S-46, Idee E-1008-65/-66) | offen in `docs/ideen.md` | mittel | S | Teilen-Link genügt |

## 2. Offene Ideen aus `docs/ideen.md` (Stand 8.12.)

| Idee | Bewertung |
|---|---|
| Mischbetrieb Gemini + Claude-API | durch OpenRouter überholt; in ⚖ „Kosten“ mitentscheiden, sonst streichen |
| Kleinstes Gemini-Modell bei Limits | überholt (OpenRouter); streichen oder in Modellliste S-66 aufgehen lassen |
| E-1007-8 gezielte KI-Übungen für schwache Themen | teilweise da (`genWeak`); widerspricht Vorgabe 6 laut E-9 → mit ⚖ entscheiden |
| Dialoge gegenlesen lassen | = N-14 |
| Einstufungstest verbessern (S-1011-19) | nur nötig vor einem zweiten Einstufungstest; liegen lassen |
| Alle Formen eines Themas gegen Wiktionary (`--thema`) | nützlich für die Quellenregel; Aufwand M; mittel |
| Tageslimit für Themen-Runden (E-1008-61) | passt zu R1-10/12 (kein Überlernen); mit C-Befunden entscheiden |
| Dauerhaft schwächere Phasen (S-1012-130) | betrifft vor allem den DT; mit M-Befunden entscheiden |
| Deutsch-Trainer auf Englisch | groß (Übersetzungsschicht für alle `APP`-Texte); nur auf Auroras Wunsch, Aufwand L |
| Dialogprüfung: unpassende Floskel | geht in E-1 / S-60 auf |
| Lange Lesetexte: Text fixieren | klein (S); zusammen mit N-4 |
| „Architektur überdenken“ (7.10.) | Abschnitt 4 unten |

Hinweis: Die Datei sagt noch „Sparmodus“. Ob er noch gilt, ist offen. Das sollte nach der Prüfung bestätigt oder gestrichen werden (vgl. J).

## 3. Grenzen des Gratis-Betriebs

| Dienst | Heute | Grenze / Risiko | Quelle |
|---|---|---|---|
| GitHub Pages + Actions | kostenlos (öffentliche Repos) | Die Seite ist nur gratis, solange die Repos öffentlich sind. Das ist auch der Grund für die strenge Regel „nichts Privates committen“. | GitHub-Bedingungen, in dieser Prüfung nicht neu nachgelesen (ohne Quelle) |
| Supabase (Sync) | Gratis-Projekt je App | Gratis-Projekte werden bei Inaktivität pausiert. Dagegen läuft der Workflow „Supabase wach halten“, im DT seit 19.11. rot (K-1). | Repo-Workflow + K-1; Pausierungsfrist ohne Quelle |
| KI | OpenRouter, `google/gemini-3-flash-preview`, ca. 1–2 $/Monat | widerspricht Vorgabe 3 „kostenlos“. Der Gemini-Free-Tier hat wechselnde Limits und Bedingungen (u. a. Nutzung der Eingaben zur Verbesserung), deshalb nur Notbehelf. | `docs/ki-qualitaet.md`; Gemini-Bedingungen ohne Quelle (ai.google.dev war gesperrt) |
| Sprachausgabe | Gerätestimmen (`speechSynthesis`) | Qualität je Gerät; Cloud-TTS meist nicht dauerhaft gratis | ohne Quelle |

**⚖ Entscheidung Kosten:** Vorgabe 3 an die Wirklichkeit anpassen (z. B. „kostenlos oder höchstens wenige $/Monat
für die KI“), oder zurück zum Free Tier mit schlechteren Urteilen und Limits. Mein Rat: anpassen und eine
Kostengrenze festschreiben (Prepaid-Guthaben bei OpenRouter, keine automatische Aufladung). Das ist eine
Empfehlung, Matthias entscheidet.

## 4. Architektur: Wie weiter mit der gemeinsamen Engine?

| Frage | Befund | Vorschlag | Nutzen | Aufwand |
|---|---|---|---|---|
| Ist die Trennung Engine ↔ App-Dateien gut? | ja; Engine byte-gleich, `APP`-Schalter genutzt (H) | beibehalten | – | – |
| „Engine übernehmen“ stabil? | am 7.12. am gleichzeitigen Push gescheitert (K-2) | Concurrency-Gruppe + `pull --rebase` + zweiter Versuch | hoch | S |
| Gemeinsamer Browser-Ursprung beider Apps | Pages des Kontos teilen einen Ursprung (A, B) | eigener Ursprung je App wäre sauberer (z. B. eigene Domain), sonst nur dokumentieren | mittel | M (Datenumzug nötig!) |
| Getrennte Clouds | schon getrennt (je App ein Supabase-Projekt) | beibehalten | – | – |
| Dateigröße / Tokens | Engine ~700 KB, sechs Funktionen > 100 Zeilen (H-1, H-7) | schrittweise teilen nach E-1207-20, `progressSummary`/`aiDiagnose` in die Liste | mittel | M |
| Tests | keine Unit-Tests, kein Rauchtest nach Deploy (K-4) | kleine Unit-Tests für SM-2, Freischaltung, Sommerzeit; Rauchtest der Live-Seite | hoch | M |
| App-Vorlage für weitere Sprachen | kein Bedarf bekannt | erst bei konkretem Wunsch | niedrig | L |

## 5. Empfohlene Reihenfolge (nach Bereichen A–K, vorbehaltlich Matthias)
1. Sofort, klein: K-1 (DT-Supabase prüfen), K-2 (Übernahme robust), Geheimnis-Scan (K-5), Sommerzeit-Rest (H-4).
2. Lernwirkung, klein: N-1 Serie, N-2 Behaltensrate, N-9 Erinnerung.
3. Mittel: N-4 Lesetext-Abdeckung (nach ⚖), N-11 KI-Testsatz, Unit-Tests (K-4).
4. Später: N-3 FSRS (nach Simulation), N-5/N-6/N-8, Ursprungstrennung.

## Gut gelöst
- Viele Punkte der Recherche sind schon umgesetzt: beide Richtungen, Fehler in der Runde wiederholen, andere Übung derselben Regel, Diktat, Antippen, Last-Vorschau, Export.
- Die Ideenliste ist gepflegt, und erledigte Punkte sind abgehakt.

## Nicht geprüft
- Wirkung der einzelnen Vorschläge: Das sind Schätzungen aus der Recherche, keine Messung an Matthias' Daten.
- Aktuelle Bedingungen und Limits von Gemini, Supabase und GitHub: ohne Quelle (Seiten teils gesperrt).
- Aufwandsschätzungen sind grob; vor Umsetzung je Punkt `docs/funktionen.md` prüfen (E-1202-8).
