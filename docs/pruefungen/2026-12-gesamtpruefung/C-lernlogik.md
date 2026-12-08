# C – Lernlogik und Didaktik (Gesamtprüfung Dezember 2026)

Stand 8.12.2026, Prüf-Agent für Bereich C. **Fertig.** Code: Branch `pruefung/2026-12` (Stand d3a95c6).
Maßstab: `R-recherche.md` (S-1 … S-67), `R-recherche/R1-lernwissenschaft.md`, `R-recherche/R2-zweitspracherwerb.md`.
Simulation: eigene Skripte außerhalb des Repos (nicht eingecheckt); sie laden die echten Engine-Dateien (`js/*.js`, `lektionen/lektionen.json`) per `vm` mit steuerbarer Uhr.

## Kurzfassung
- Der Wiederholungsplan ist solide umgesetzt: SM-2 mit `late`-Bonus, kein Verlängern am selben Tag, Nochmal-Karten außerhalb des Limits, Höchstintervall 365 Tage, Leech-Markierung, 7-Tage-Vorschau.
- Schwächster Punkt ist die **Ease-Hölle bei schwachen Lernern** (S-5): In der Simulation liegen nach einem Jahr 54–69 % der Karten auf der Untergrenze 1,3, der Median-Abstand beträgt 3–5 Tage. Das Tempo bremst sich so selbst.
- **Themenwörter umgehen `newCardsPerDay`** und werden am selben Tag in beiden Richtungen gelernt. Die Engine verstößt damit gegen ihre eigene Regel „Gegenrichtung frühestens am Folgetag“. Pro Tag kommen bis 78 neue Karten.
- Die **Geschwisterregel** (pro Wort und Tag nur eine Richtung) erzeugt systematisch einen Tag Verspätung. Im Gegentest verschwinden die überfälligen Karten des fleißigen Lerners vollständig (2,1 % → 0,0 %).
- **Freischaltung** nach einer einzigen Runde mit 15 Aufgaben am Lerntag. Ein verzögerter Nachweis fehlt (S-30), und ein späterer Abfall unter 80 % sperrt nichts mehr.
- **Serie** bricht nach einem freien Tag (S-50). Für den Lerner mit 3 Tagen pro Woche bleibt sie immer bei 1.
- Es gibt **kein Wiederholungsprotokoll je Karte und keine Messung der Behaltensrate** (S-6/S-7). Damit fehlt die Grundlage für FSRS (S-4).

## Befunde

| Nr. | Befund | Schwere | Aufwand | Beleg | S-Bezug |
|---|---|---|---|---|---|
| C-1 | **Ease-Hölle nicht abgefedert.** „Schwer“ (q3) senkt die Ease um 0,14, „Gut“ (q4) hebt sie nur um 0,05 bis 2,5, Vergessen senkt um 0,2, Untergrenze 1,3. Mit q3 wächst der Abstand nur um den Faktor 1,2. Wer oft „Schwer“ drückt, bleibt dauerhaft bei kurzen Abständen. | hoch | klein (Erholung erhöhen, z. B. Ease-Rückkehr Richtung 2,5 bei q4/q5) bis mittel (FSRS) | `js/lernen.js:114–137`; Simulation „schwach“: 54–69 % der Karten auf 1,3, Median-Abstand 3–5 Tage nach 365 Tagen; „unregelmäßig“: Ease-Mittel 2,09 → 1,93, Anteil < 2,0 von 33 % auf 51 % | S-5, S-4 |
| C-2 | **Themenwörter ohne Tageslimit für neue Karten und beide Richtungen am selben Tag.** `startTopicVocab` reiht alle Wörter fi→de und de→fi ein. `newRevIds` verlangt sonst, dass die Vorwärtskarte vor heute gelernt wurde. Dazu kommt eine Rundenbegrenzung von bis zu 2 Themen pro Tag. | mittel | klein bis mittel | `js/vokabeln.js:32–39` gegen `js/lernen.js:304–312`; Simulation „fleißig“: im Mittel 29 neue Karten an Tagen mit neuem Thema, höchstens 78 (Einstellung `newCardsPerDay` = 10, `js/daten.js:275 ff.`) | S-3, S-12 |
| C-3 | **Geschwisterregel verschiebt die zweite Richtung.** Beide Richtungen starten am selben Tag mit denselben Abständen. `siblingSeenToday` blendet die zweite Karte aus, sie wird einen Tag zu spät wiederholt und bekommt danach einen `late`-Bonus. Die Kopplung bleibt über viele Runden bestehen. | mittel | klein (z. B. Gegenrichtung beim Lernen um einen Tag versetzt planen oder fällige Geschwister einen Tag früher einplanen) | `js/lernen.js:215–222`, `:288`; Gegentest „fleißig“, Tage 1–90: echt 2,1 % überfällige Karten-Tage und 40 Tage mit ≥ 10 überfälligen Karten, ohne Geschwisterregel 0,0 % und 0 Tage (nur Simulation) | S-1, S-3 |
| C-4 | **Freischaltung ohne verzögerten Nachweis.** Ein Thema wird frei, sobald jedes `req` beim letzten Ergebnis ≥ 80 % hat. Das gilt schon für die erste Lernrunde (15 Aufgaben), die am selben Tag direkt nach der Theorie stattfindet. `refreshUnlocks` öffnet nur und sperrt nie wieder: Fällt ein `req` später unter 80 %, bleibt das abhängige Thema offen. Die Mindestzahl von 15 Aufgaben erfüllt S-30, denn alle Themen haben ≥ 17 aktive Übungen. | mittel | mittel (z. B. „frei“ erst nach bestandener erster Wiederholung ≥ 1 Tag später, oder Hinweis bei Abfall) | `js/lernen.js:138–150`; `js/uebungen.js:119–123` (LEARN_MAX 15), `:445–472`; Simulation „fleißig“: 10 Themen am Tag 16, alle 58 am Tag 195 | S-30, S-12 |
| C-5 | **Serie nicht fehlertolerant.** `streakNow` gibt 0 zurück, wenn der letzte Lerntag nicht heute oder gestern war. Es gibt keinen Pausentag und keine Reparatur. | mittel | klein | `js/lernen.js:411–421`; Simulation „unregelmäßig“ (3×/Woche): höchste Serie 1, 50 Brüche im Jahr; „schwach“ (5×/Woche): höchste Serie 5, 54 Brüche | S-50 |
| C-6 | **Kein Wiederholungsprotokoll je Karte, keine Behaltensrate.** Gespeichert wird nur der Kartenzustand (ease/reps/interval/lapses/due/last), bei Themen `hist` mit höchstens 30 Einträgen. Die tatsächliche Trefferquote bei fälligen Karten wird weder berechnet noch angezeigt. | mittel | mittel (Protokoll über `defaultState`/`migrate` anhängen, Größe begrenzen; Anzeige) | Suche nach „behaltens“/„retention“ in `js/*.js` ohne Treffer; Kartenfelder in `js/lernen.js:114–137`, `:158` | S-6, S-7, S-4 |
| C-7 | **Belastung schwacher und unregelmäßiger Lerner wächst ohne Rückmeldung.** Die Simulation zeigt nach 15 Tagen Pause 256 bzw. 404 fällige Karten. Das Limit `maxReviews` (150) und die Sortierung nach Überfälligkeit verteilen den Rückstand zwar, er sinkt aber nur langsam (404 → 362 → 335 an den drei folgenden Lerntagen). Neue Themen stoppen in der Simulation vor allem wegen der Zeit, nicht wegen einer Regel. Ein Hinweis wie „mit deiner Trefferquote lieber weniger Neues“ fehlt (ohne Quelle, ob gewünscht). | niedrig | mittel | `js/lernen.js:261–283`; `js/ansichten.js:196–212`; Simulationswerte unten | S-3, S-7, S-52 |
| C-8 | **„Kenne ich schon“ setzt beide Richtungen auf 60 Tage.** Danach wächst der Abstand um den Faktor Ease. Wird das Wort danach vergessen, beginnt der normale Neustart. Ein kurzer Kontrolltermin (z. B. nach 3–7 Tagen) fehlt. Das Risiko ist gering, weil die Funktion bewusst genutzt wird. | niedrig | klein | `js/vokabeln.js:657–670` | S-12 |
| C-9 | **Lange `req`-Listen.** t13 hat 25 Voraussetzungen, t17 17, t19 16. Eine einzige Wiederholung unter 80 % in einem davon sperrt die Freischaltung. `blockCap` holt solche Themen nach spätestens 7 Tagen wieder; das mildert den Effekt. In der Simulation gab es keinen blockierten Tag (bei den Annahmen unten). | niedrig | klein (nur direkte Voraussetzungen in `req`, falls Vorgabe 2 das zulässt – Entscheidung Matthias) | `lektionen/lektionen.json` (`req`), `js/termine.js:135–142` | S-30 |
| C-10 | **Einstufung schaltet nichts frei.** Mit `APP.features.placement` ist sie nur Diagnose; in Opi suomea ist sie aus (`placement: false`). Für den Start bei null ist das passend. Bei Vorwissen muss alles Thema für Thema durchlaufen werden; die Freischalt-Runde (UNLOCK_MAX 25) deckt das teilweise ab. | niedrig | – | `js/einstufung.js:7`, `js/app.js:80`, `js/uebungen.js:119–123` | S-32 |

## Simulationsergebnisse

**Methode.** Die Simulation nutzt die echten Engine-Funktionen:
- Wiederholungsplan und Vokabeln: `startVocab`, `rateCard` (mit echtem `renderCard`/`finishVocab`), `startTopicVocab`
- Themen: `topicSteps`, `rateTopic` (Lernen und Wiederholung), `dueTopicsToday`, `topicBacklog`, `nextNewTopic`
- Langzeit-Check und Serie: `checkDue`/`finishCheck`, `streakNow`

**Nachgebaut:**
- Lernschritte: Runden bis ≥ 80 %.
- Ablauf eines Tages: Themen-Wiederholungen → Vokabeln → Langzeit-Check → höchstens 2 neue Themen, wenn mindestens 15 Minuten übrig sind und kein Rückstand besteht.
- Gestubbt: Speichern, Anzeige, KI (`aiReady = false`).
- Gemischte Runde und `weakPlan` sind nicht simuliert.

**Annahme (ohne Quelle):**
- Das Gedächtnis des Lerners folgt einem FSRS-artigen Modell mit Standardgewichten aus dem Gedächtnis: R = (1 + 19/81 · t/S)^−0,5.
- Noten folgen aus dem Abrufen, zusätzlich mit einer Neigung zu „Schwer“.
- Zeit: 8 s pro Karte, 30 s pro Übung, 5 min Theorie.
- Die Läufe sind nicht exakt reproduzierbar, weil `shuffle` in der Engine `Math.random` nutzt. Zwei Läufe des Typs „schwach“ ergaben z. B. 54 % bzw. 69 % Ease = 1,3.

**Lernertypen (365 Tage):**

| Typ | Lerntage | Zeit/Tag | Merkmale |
|---|---|---|---|
| fleißig | täglich | 40 min | Abruf gut, keine Schwer-Neigung |
| unregelmäßig | 3×/Woche, Pausen von 14 Tagen ab Tag 100 und Tag 230 | 45 min | Abruf mittel, Schwer-Neigung 5 % |
| schwach | 5×/Woche | 30 min | Treffer bei Wiederholungen ca. 56 %, Schwer-Neigung 20 % |

**Ergebnisse:**

| Kennzahl | fleißig | unregelmäßig | schwach |
|---|---|---|---|
| aktive Tage | 365 | 145 | 261 |
| Trefferquote Vokabel-Wiederholung | 83,8 % | 78,3 % | 56,0 % |
| Trefferquote Übungen | 92,8 % | 90,2 % | 82,2 % |
| Wiederholungen/Tag Q1 / Q2 / Q3 / Q4 (Mittel) | 67 / 86 / 66 / 44 | 76 / 94 / 107 / 109 | 65 / 81 / 79 / 90 |
| höchste Zahl Wiederholungen an einem Tag | 124 | 136 | 107 |
| Minuten/Tag Mittel (Maximum) Q1 | 38 (67) | 43 (72) | 31 (81) |
| Anteil überfälliger Karten-Tage Q1 → Q4 | 2,0 % → 0,0 % | 31,6 % → 10,9 % | 34,0 % → 33,8 % |
| fällige Karten am 1. Tag nach 15 Tagen Pause | – | 256 (Tag 114), 404 (Tag 245) | – |
| Abbau in den 3 Lerntagen danach (gemacht/fällig) | – | 118/256, 119/215, 120/174; 112/404, 125/362, 119/335 | – |
| neue Karten aus Themenwörtern an Tagen mit neuem Thema (Mittel / Maximum) | 29 / 78 | 28 / 54 | 27 / 34 |
| Ease-Mittel Tag 90 → 365 | 2,27 → 2,14 | 2,09 → 1,93 | 1,37 → 1,33 |
| Anteil Ease ≤ 1,5 am Tag 365 | 9,1 % | 24,0 % | 98,8 % |
| Anteil Ease = 1,3 am Tag 365 | 1,9 % | 7,3 % | 69,3 % (2. Lauf 54 %) |
| Abstand am Tag 365: Median / 90-%-Wert | 136 / 297 Tage | 49 / 198 Tage | 3 / 12 Tage |
| Themen gelernt (frei) | 58 (58) | 34 (37) | 9 (11) |
| Tag, an dem Thema 10 / 20 / 30 / 58 gelernt ist | 16 / 42 / 70 / 195 | 40 / 142 / 294 / – | – |
| Tage mit Sperre durch Voraussetzungen / Rückstand-Pause | 0 / 0 | 0 / 0 | 0 / 0 |
| höchste Serie / Serienbrüche | 365 / 0 | 1 / 50 | 5 / 54 |

**Gegentests (nur Simulation, App unverändert):**

| Gegentest | Ergebnis |
|---|---|
| Geschwisterregel aus, fleißig, Tage 1–90 | überfällige Karten-Tage 2,1 % → 0,0 %; Tage mit ≥ 10 überfälligen Karten 40 → 0; Wiederholungen pro Tag gleich (67 → 66) |
| schwach ohne Schwer-Neigung | Ease = 1,3: 54 % → 39 %; Median-Abstand 4 → 5 Tage; 8 → 11 Themen |
| schwach ohne Schwer-Neigung, 60 statt 30 min/Tag | 27 Themen; 124 Wiederholungen pro Tag; 51 min pro Tag |

**Deutung:**
- Für den fleißigen Lerner ist die Last gut verträglich: höchstens 75 Minuten, im letzten Quartal 17 Minuten im Mittel.
- Beim schwachen Lerner bleibt die Ease fast vollständig am Boden. Die Wiederholungslast frisst die Zeit für neue Themen; die Begrenzung kommt dann über die Zeit, nicht über eine Regel der App.
- Die Höhe dieser Zahlen hängt stark vom angenommenen Lernermodell ab. Die Richtung, also dass die Ease nur nach unten driftet, folgt dagegen direkt aus `sm2Next` (C-1).

**FSRS im Vergleich (qualitativ, Aufwand geschätzt):**
- *Was sich ändern würde:*
  - Statt Ease gibt es Stabilität und Schwierigkeit je Karte. Der Abstand ergibt sich aus der Ziel-Behaltensrate (z. B. 90 %).
  - „Schwer“ senkt die Stabilität nicht dauerhaft, deshalb gibt es keine Ease-Hölle. Verspätete Wiederholungen werden über die tatsächliche Abrufwahrscheinlichkeit gewertet; `late` wäre damit eingebaut.
  - Für den schwachen Lerner würden die Abstände nicht endgültig gedeckelt. Sie blieben aber kurz, solange die Treffer niedrig sind.
  - Die Last wäre über die Ziel-Behaltensrate einstellbar (S-3/S-7).
- *Aufwand:*
  - Planer austauschen (`sm2Next`, `practiceRate`, `cardState`, `isLeech`, `markKnown`): mittel.
  - Migration ohne Datenbruch: Stabilität aus `interval`, Schwierigkeit aus `ease` schätzen, über `migrate()`.
  - Eigene Optimierung der Gewichte erst mit Wiederholungsprotokoll (C-6). Bis dahin Standardgewichte.
  - Sync und Export müssen die neuen Felder tragen.
  - Insgesamt mittel bis groß. Vorher sinnvoll: Protokoll (C-6) einführen und einige Monate Daten sammeln, dann den Vergleich mit echten Daten simulieren (S-4).

## Gut gelöst
- **S-1:** Gleicher Tag verlängert nicht. Ein zweites „Gut“ am selben Tag zählt nicht (E-1008-10). Ein Nochmal am Lerntag wird nicht doppelt gewertet (`js/vokabeln.js:561 ff.`). Freie Modi (extra, errors, gen, mix, check, step) ändern `last` nicht (`js/uebungen.js:560`).
- **S-2:** Verspätete Wiederholung wird belohnt. Bei q4 wird `late/2` addiert, bei q5 `late` (`js/lernen.js:130–131`, `lateDays` `:366`).
- **S-3 teilweise:**
  - Limits `newCardsPerDay` 10 und `maxReviews` 150. Nochmal-Karten laufen außerhalb des Limits. Rückstand wird nach relativer Überfälligkeit sortiert (`js/lernen.js:261–283`).
  - Rückstand pausiert neue Themen (`js/ansichten.js:196–212`).
  - Themen-Tagesbudget und `topicBacklog` (`js/termine.js:278–290`).
  - 7-Tage-Vorschau der fälligen Karten und Themen (`js/ueberblick.js:43–60`).
- **S-5 teilweise:** Höchstintervall `MAX_IV` 365 (`js/lernen.js:113`) und `TOPIC_MAX_IV` 60. Die Ease erholt sich bei „Gut“ um +0,05 (zu schwach, siehe C-1). Problemwörter werden erkannt und gezielt geübt (`js/lernen.js:340–364`, `LEECH_OK` 3).
- **S-12:** Kartenzustände frisch / gefestigt / sicher (`js/lernen.js:322`). KI-Übungen erst bei gefestigtem Thema. Die Selbsteinschätzung bei Themen wird durch das Ergebnis begrenzt (< 60 % → q2, < 80 % → q3, `js/termine.js` `topicBase`).
- **S-17:** Eine falsche Übung kommt in der Runde an Position idx+4 wieder. Im Lernschritt kommt nach zwei Fehlversuchen eine andere Übung derselben Regel (`stepSwap`, `js/uebungen.js:414`, record ca. `:1027–1046`).
- **S-20:** Neue Regeln werden in Lernschritten geblockt geübt (`STEP_MAX` 8, `js/uebungen.js:280 ff.`, ab 80 % weiter). Danach folgt gemischte Wiederholung über Themen (`startMix`, höchstens 3 je Thema, `:474–490`).
- **S-30 teilweise:**
  - Die Schwelle 80 % wird ungerundet geprüft (E-1031-1).
  - Die Lernrunde hat 15 Aufgaben, alle Themen haben ≥ 17 aktive Übungen.
  - Schritt-Runden mit 8 + 2 Aufgaben zählen nicht für `last`.
  - `blockCap` holt Themen unter 80 %, auf die andere warten, nach spätestens 7 Tagen wieder.
- **S-32 teilweise:** Der Langzeit-Check (alle 28 Tage, Themen ≥ 30 Tage alt, höchstens 6) zieht schwache Themen vor (`js/uebungen.js:495–530`). Gemischte Runden ergänzen das.
- **Beide Richtungen als eigene Karten** (Vorgabe 1). Bei bereits gelernter Vorwärtskarte übernimmt die Gegenrichtung deren Stand (`ensureCardPair`, `js/lernen.js:160`). Pro Wort und Tag wird nur eine Richtung abgefragt, damit sich die Richtungen nicht gegenseitig verraten.
- **Serie:** Sie wird über das Kalenderdatum berechnet und ist sicher gegen Sommerzeit (`yesterdayKey`, `js/lernen.js:406`).

## Nicht geprüft
- **KI:** KI-Termine (`topicAiDays`) und KI-Übungen; die Simulation läuft mit `aiReady = false`.
- **Schwächen:** `weakPlan` und `S.weak`; die Simulation erzeugt keine Fehlerarten.
- **Gemischte Runde** (`startMix`): nur gelesen, nicht simuliert.
- **Freischalt-Runde** (`mode: "unlock"`): nicht simuliert.
- **Sync:** Wirkung des Abgleichs zwischen Geräten auf Termine und Serie (Bereich A/G).
- **Deutsch-Trainer:** nicht gesondert simuliert, z. B. `grammarFirst` und andere Einstellungen.
- **Bedienung:** keine Playwright-Simulation im Browser; die Bedienwege wurden nur über die Funktionen nachgestellt.
- **Echte Nutzerdaten:** Die Lernermodelle sind Annahmen (ohne Quelle). Eine Kalibrierung mit echten Verläufen war nicht möglich, weil das Protokoll je Karte fehlt (C-6).
- **Quellen:** R1/R2 wurden nur über die Zusammenfassung in `R-recherche.md` genutzt, nicht einzeln gegen die Originalquellen geprüft.
- **Didaktik der Inhalte:** Reihenfolge des Lehrplans und Inhalte der Lernschritte gehören zu Bereich L.
