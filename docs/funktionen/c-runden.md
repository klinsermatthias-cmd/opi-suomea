# C – Runden, Übungsauswahl, Formate und Bewertung

Teil des Funktionsverzeichnisses – Index und Regeln: `docs/funktionen.md`.

Code: `uebungen.js`, `formate.js`, `bewertung.js`, `sprache.js`. App-Unterschiede kommen hier nicht über `APP.features`, sondern über `SP = SPRACHEN[APP.target.code]` (Opi `fi`, DT `de`), `BASE_CODE` (Opi „de“ ohne `BASE_SAME`, DT „en“) und `APP.target.keys` (nur DT: ä ö ü ß).

### Lernrunde (erstes Lernen / Abschlussrunde) → a-lernpfad.md
Mode `learn`: alle nicht ausgeblendeten Lektionsübungen, über `LEARN_MAX` = 15 Punkte-Auswahl ohne Ruhe-Abzug, je les/sch/dlg eine Variante; gesperrte Themen starten nie (`startSession`, `startPicked`, `topicPool`). Beschreibung: a-lernpfad.md „Erstes Lernen / Abschlussrunde“.

### Lernschritte (Schritt-Runde) → a-lernpfad.md
Freie Runde (`step`) ohne Planwirkung: bis `STEP_MAX` = 8 Übungen des Schritts + `STEP_PREV` = 2 frühere; ab 80 % nächster Schritt. Volle Beschreibung: a-lernpfad.md „Lernschritte“.

### Ersatzübung nach zwei Fehlversuchen → a-lernpfad.md
Nur im Lernschritt (`stepSwap`): Ersatz an Position +4 (`a.rt` = 2, `isSwapAt`); Fehlerliste, exLog und Statistik wie ein erster Versuch, im Rundenergebnis zählt er wie ein Wiederholungsversuch nicht (`results[].retry`, E-1031-1). Beschreibung: a-lernpfad.md „Ersatzübung im Lernschritt“.

### Wiederholung
- **Was:** Fälliges Thema: bis zu 4 offene Fehler des Themas fest + Punkte-Auswahl aus Lektion und geprüften KI-Übungen bis 20 – sind heute mindestens 2 Themen fällig, bis 15 (`ROUND_MANY`, E-1202-2); bewertet über „Wie sicher fühlst du dich?“ (Plan, `last`). Offene Fehler zählen bei den Formatgrenzen mit (`pickRound` mit `pre`, E-1203-3).
- **Wo:** `uebungen.js`: `startSession` (mode „review“), `reviewList`, `topicErrors`, `pickRound`
- **Daten:** `S.errors`, `S.exLog`, `S.genReview`
- **Schalter:** `ROUND_N` = 20, `ROUND_MANY` = 15, `ERR_MIX_MAX` = 4
- **Hängt zusammen mit:** Fehlerliste (liest offene Fehler), Punkte-Auswahl, Schwächen-Kurzrunde (ersetzt die Liste), Tagesbudget (`dueTopics` zählt fällige Themen), Rundenergebnis → `rateTopic`
- **Test:** `durchlauf.mjs` („Wiederholung 20“); `befunde.mjs` (D-1014-50)
- **Codes:** S-1014-3, D-1014-50, E-1202-2

### Schwächen-Kurzrunde
- **Was:** Wiederholung eines wegen Schwächen vorgezogenen Themas (`weakPlan()[id].moved`) mit schwacher Teilregel: 8 Übungen dieses Lernschritts (offene Fehler zuerst) + 2 aus dem übrigen Thema; Titel „· Kurzrunde: …“; wird trotzdem voll bewertet (`rateTopic`).
- **Wo:** `uebungen.js`: `reviewList`, `weakStep`, `topicSteps`
- **Daten:** `S.weak`, `S.errors`, `S.exLog`
- **Schalter:** `STEP_SHORT_N` = 8, `STEP_SHORT_MIX` = 2, `S.settings.weakPlan` (über `weakPlan` in termine.js)
- **Hängt zusammen mit:** Schwächen-Vorzug (termine.js, entscheidet „vorgezogen“), Schwache Teilregel, Rundenergebnis (setzt `last` und damit Freischaltung)
- **Test:** `befunde.mjs` (D-1014-47/-48/-50)
- **Codes:** D-1014-47

### Extra üben
- **Was:** Thema außerhalb des Plans üben: gleiche Zusammenstellung wie Wiederholung (ohne Kurzrunde), freie Runde ohne Bewertung/Planänderung.
- **Wo:** `uebungen.js`: `startSession` (mode „extra“), `reviewList`, `isFree`, `finishTopic`
- **Daten:** wie Wiederholung; zählt `S.stats.sessions`, Serie
- **Schalter:** `ROUND_N`
- **Hängt zusammen mit:** Fehlerliste/exLog/exStats werden wie in jeder Runde geschrieben; Lückenhinweis auf Knopfdruck
- **Test:** `durchlauf.mjs` (Formate-Läufe mit mode „extra“)
- **Codes:** –

### Fertige Aufgaben → d-ki.md
Mode `extra` mit bis zu 4 les/sch/dlg (`startFixed`, `fixedPool` in ki-ueben.js). Beschreibung: d-ki.md „Aufgaben von Claude“.

### Freischalt-Runde („Zeigen, dass ich es kann“) → a-lernpfad.md
Mode `unlock`: bis `UNLOCK_MAX` = 25 Lektionsübungen (Punkte-Auswahl ohne Ruhe), ohne KI-Übungen, je les/sch/dlg eine Variante; bewertet wie Wiederholung. Beschreibung: a-lernpfad.md, Terminwirkung: b-termine.md.

### Gemischte Wiederholung
- **Was:** Ab 2 gelernten Themen 10 Übungen aus allen, höchstens 3 je Thema; Bonus für schwache (1 − last) × 2 und lange nicht geübte Themen; Thema mit ≥ 3 Übungen und ≤ 50 % → spätestens in 3 Tagen fällig; sonst kein Planeinfluss.
- **Wo:** `uebungen.js`: `startMix`, `learningTopics`, `lastPracticed`, `finishTopic`; `termine.js`: `pullTopics`
- **Daten:** `S.active.chk`, `S.mixDay`, `S.mixLog` (10), `S.topics[id].due`, `.ai.reason`
- **Schalter:** `MIX_N` = 10
- **Hängt zusammen mit:** Thementermin (zieht nur vor), Themenabstand (`topicPulled` hält den Abstand danach gleich)
- **Test:** `durchlauf.mjs` („gemischte Wiederholung“, „Gemischte Runde: schwaches Thema wird vorgezogen“)
- **Codes:** E-1007-16

### Langzeit-Check
- **Was:** Alle 28 Tage, wenn gelernte Grammatikthemen (ohne `wort`) ≥ 30 Tage keine Themenrunde hatten: aus bis zu 6 solchen Themen je **3** Übungen; Thema mit ≥ 2 Übungen und ≤ 69 % → morgen fällig.
- **Wo:** `uebungen.js`: `checkTopics`, `checkDue`, `startCheck`, `finishCheck`; `termine.js`: `pullTopics`
- **Daten:** `S.longCheck`, `S.checkLog` (6), `S.active.chk`, Verlauf `histAdd("check")`
- **Schalter:** `CHECK_DAYS` = 30, `CHECK_EVERY` = 28
- **Hängt zusammen mit:** Thementermin, Verlauf, „Heute“ (Als Nächstes vor Fehler-Training)
- **Test:** `durchlauf.mjs` („Langzeit-Check: zwei Themen seit 40 Tagen …“)
- **Codes:** E-1007-17, E-1007-61, S-1014-8

### Fehler-Training
- **Was:** Bis zu 10 offene Fehler, je zur Hälfte die 5 jüngsten und die 5 ältesten (K-RU-10; je Übung der jüngste Eintrag; ohne ausgeblendete und „Noch nicht gelernt“-Übungen; KI-Übungen über gespeichertes `gx`) in zufälliger Reihenfolge; richtig beim ersten Versuch = gelöst (in jeder Runde, nicht nur hier).
- **Wo:** `uebungen.js`: `startErrors`, `openErrors`, `errEx`, `errKey`, `errGroup`, `record`, `finishTopic`
- **Daten:** `S.errors`
- **Schalter:** –
- **Hängt zusammen mit:** Fehlerliste, Noch nicht gelernt? (blendet aus), KI-Prüfung durch Claude (`kiFalsch` setzt gelöst, ki-auswertung.js)
- **Test:** `durchlauf.mjs` („Fehler-Training“, „Freie Runden … Fehler aus KI-Übungen“); `befunde.mjs` (Mischung alt/neu, E-1207-3)
- **Codes:** E-1007-63, E-1207-3

### Runde „gen“ (Altlast)
- **Was:** Freie Runde mit KI-Übungen vor Claudes Prüfung; nichts startet sie mehr (KI-Übungen kommen nur noch geprüft über `approvedGen`), nur alte pausierte Stände/Test.
- **Wo:** `uebungen.js`: `isFree`, `showFb` (`genAid`), `finishTopic`
- **Daten:** `S.active.genAid`
- **Schalter:** –
- **Hängt zusammen mit:** –
- **Test:** `durchlauf.mjs` („Freie Runden (KI-Übungen …)“)
- **Codes:** E-1007-15

### Punkte-Auswahl (pickRound)
- **Was:** Punkte je Übung: Zufall 0–1,5 + Bonus; nie gesehen +3, sonst Tage seit zuletzt/7 (max. 3) + abklingende Fehlerneigung × 2; ruhend −20; heute schon gesehen/gelöst −5. Erst die beste je Übungsart, dann auffüllen, zuletzt ohne mc-Grenze; Ergebnis gemischt.
- **Wo:** `uebungen.js`: `exScore`, `pickRound`, `topicPool`, `exKey`
- **Daten:** `S.exLog`, `S.exToday`
- **Schalter:** `noRest` (Lernen, Freischalt-Runde, Lernschritt: ohne Ruhe-Abzug)
- **Hängt zusammen mit:** Ruhezeiten, Begrenzungen je Format, Schwache Teilregel (Bonus), Gemischte Runde (Bonus je Thema)
- **Test:** `durchlauf.mjs` („nie Gesehenes zuerst, … Vielfalt“); `befunde.mjs` (S-1013-41)
- **Codes:** E-1007-14

### Ruhezeiten 14/30/60
- **Was:** 3× in Folge beim ersten Versuch richtig → Übung ruht 14 Tage, danach je 1× richtig → 30, dann 60 Tage; mc schon nach 2× und doppelt so lange; ein Fehler hebt Ruhe und Zähler auf. Ruhende kommen nur als Auffüllung.
- **Wo:** `uebungen.js`: `exLogAdd`, `exResting`, `exScore`, `topicAvail`
- **Daten:** `S.exLog[k].c`, `.z`, `.p`
- **Schalter:** `REST_DAYS` = [14, 30, 60], `REST_STREAK` = 3, `MC_STREAK` = 2, `MC_REST_FACTOR` = 2
- **Hängt zusammen mit:** KI-Nachschub (`genAutoStock` bevorzugt Themen mit `topicAvail` < `ROUND_N`), Punkte-Auswahl
- **Test:** `befunde.mjs` (S-1013-41, S-1013-47)
- **Codes:** S-1013-41, S-1013-47

### Begrenzungen je Format
- **Was:** Je Runde höchstens 2 mc (mehr nur zum Auffüllen), je les/sch/dlg höchstens eine, höchstens 3 KI-Übungen, in der gemischten Runde höchstens 3 je Thema.
- **Wo:** `uebungen.js`: `pickRound`
- **Daten:** –
- **Schalter:** `MC_MAX` = 2, `FIXED_TYPES`, `GEN_MAX` = 3, Parameter `perTopic`
- **Hängt zusammen mit:** Wiederholung/Kurzrunde (offene Fehler umgehen die Grenzen, K-RU-2)
- **Test:** `befunde.mjs` (S-1013-47 „höchstens MC_MAX“)
- **Codes:** S-1013-47

### Varianten-Rotation les/sch/dlg
- **Was:** In Lern- und Freischalt-Runde nimmt jede Art (les, sch, dlg) nur eine Variante: Index = Anzahl der Themenrunden (`hist.length`) modulo Varianten – auf allen Geräten gleich.
- **Wo:** `uebungen.js`: `startSession`
- **Daten:** `S.topics[id].hist`
- **Schalter:** `FIXED_TYPES`
- **Hängt zusammen mit:** Rundenergebnis/rateTopic (verlängert `hist`, max. 30 → K-RU-3)
- **Test:** `durchlauf.mjs` (S-1014-3 „FIXED_TYPES: je les/sch/dlg nur eine Variante“)
- **Codes:** –

### Geprüfte KI-Übungen in der Auswahl
- **Was:** Von Claude mit ✓ geprüfte, noch nicht in die Lektion übernommene KI-Übungen kommen in Wiederholung, Extra, gemischte Runde und Langzeit-Check (Herkunft `ei` = −1, Schlüssel `g:<gid>`); Schild „✓ von Claude geprüft“.
- **Wo:** `uebungen.js`: `approvedGen`, `topicPool` (withGen), `genBadge`, `record` (`set.res`)
- **Daten:** `S.genReview[].v`, `.res`
- **Schalter:** `GEN_MAX`
- **Hängt zusammen mit:** KI-Übungen erzeugen/prüfen (ki-auswertung.js), Fehlerliste (`gx`)
- **Test:** `befunde.mjs` (S-1013-48)
- **Codes:** E-1007-15, S-1013-48

### Schwache Teilregel (Vorzug in Wiederholungen)
- **Was:** Lernschritt mit dem höchsten Schwächewert je Übung (offene Fehler + Schwächen-Treffer der letzten 14 Tage ohne `m` + Fehlerneigung, Mindestwert 0,05) bekommt in Runden mit KI-Übungen +0,5 Punkte je Übung.
- **Wo:** `uebungen.js`: `weakStep`, `topicPool`
- **Daten:** `S.errors`, `S.weak`, `S.exLog`
- **Schalter:** `STEP_WEAK_BONUS` = 0,5, `STEP_WEAK_MIN` = 0,05, `WEAK_PLAN_DAYS` (termine.js)
- **Hängt zusammen mit:** Schwächen-Kurzrunde, KI-Schwerpunkt für neue Übungen
- **Test:** `befunde.mjs` (D-1014-47)
- **Codes:** D-1014-47

### Heute schon gelöst
- **Was:** Richtig gelöste Lektionsübungen kommen in die Tagesliste und bekommen −5 Punkte; Fertige Aufgaben nehmen sie zuletzt.
- **Wo:** `uebungen.js`: `exDoneToday`, `record`, `exScore`; `ki-ueben.js`: `startFixed`
- **Daten:** `S.exToday` {d, k}
- **Schalter:** –
- **Hängt zusammen mit:** Antwort ändern (`revertRec` nimmt Eintrag zurück), Sync (Vereinigung je Tag, abgleich.js)
- **Test:** keiner (nur indirekt in `durchlauf.mjs` Auswahl)
- **Codes:** –

### Pause und Fortsetzen
- **Was:** Jede Runde steht in `S.active` (jede Antwort sofort gespeichert); „Pause“ verlässt sie, „Fortsetzen“ macht weiter (auch auf dem anderen Gerät); ein neuer Rundenstart fragt nach („Trotzdem neu starten“ verwirft). Fehlende Übungen werden beim Öffnen übersprungen.
- **Wo:** `uebungen.js`: `guardActive`, `PENDING_START`, `endActive`, `openSession`, `activeTitle`, `roundLabel`; `start.js`: Aktionen `abort`, `resume`, `discard`, `startanyway`
- **Daten:** `S.active`, `S.activeDone` (20)
- **Schalter:** –
- **Hängt zusammen mit:** Sync (`activeDone` verhindert Wiederbeleben, weiter fortgeschrittene gewinnt, abgleich.js), „Nur vertippt“ (Verlassen zählt wie „Weiter“)
- **Test:** `durchlauf.mjs` („Pause: Runde bleibt gespeichert …“, „beendete Runde wird nicht wiederbelebt“)
- **Codes:** D-1025-22, E-1007-73

### Falsche Übungen wiederholen
- **Was:** Falsch, „Weiß ich nicht“ oder nachgeschaut → dieselbe Übung kommt 4 Plätze später (Schild „Nochmal üben“, `rt`=1), so lange, bis sie richtig ist; Wiederholungen zählen nicht ins Ergebnis, nicht in exLog/Fehlerliste/Statistik.
- **Wo:** `uebungen.js`: `record`, `renderEx`, `showFb`
- **Daten:** `S.active.idxs`, `.rt`, `results[].retry`
- **Schalter:** –
- **Hängt zusammen mit:** Ersatzübung (ersetzt im Lernschritt), Selbst als richtig werten (entfernt die Wiederholung), Antwort ändern (entfernt sie)
- **Test:** `durchlauf.mjs` („richtige Antwort kommt nicht noch einmal“)
- **Codes:** –

### Weiß ich nicht
- **Was:** Zeigt die Lösung (Format-eigene Markierung) und die Erklärung `x`; zählt als falsch (Fehlerliste, exLog), aber nicht in der Übungsstatistik.
- **Wo:** `uebungen.js`: `dunno`; `formate.js`: `FMT[t].dunno`, `BTN_DUNNO`
- **Daten:** `S.errors`, `S.exLog`
- **Schalter:** –
- **Hängt zusammen mit:** Falsche Übungen wiederholen, Antwort ändern (`r: "d"`)
- **Test:** `durchlauf.mjs` (Formate „Weiß ich nicht“), `befunde.mjs` (D-1019-4)
- **Codes:** S-1013-8

### Lückenhinweis auf Knopfdruck
- **Was:** In Wiederholung, Extra, gemischter Runde und Langzeit-Check ist `h` einer Lücke (`gap`) erst über „💡 Hinweis zeigen“ sichtbar; sonst (und bei allen anderen Formaten) sofort.
- **Wo:** `formate.js`: `gapHintHTML`, `hintHTML`
- **Daten:** –
- **Schalter:** `HINT_ASK_MODES`
- **Hängt zusammen mit:** –
- **Test:** `befunde.mjs` (S-1014-11)
- **Codes:** S-1014-11

### Regel ansehen („Open Book“) → a-lernpfad.md
Nur im Lernschritt und in der Lernrunde eines neuen Themas; Übung zählt 0 Punkte (`results[].peek`). Beschreibung: a-lernpfad.md.

### Vokabelhilfe in Übersetzungen
- **Was:** Bei `tr` in die Lernsprache „💡 Vokabelhilfe“ (Grundformen aus dem Wortschatz); Übung zählt normal, Vermerk „Mit Vokabelhilfe gelöst“ im Ergebnis.
- **Wo:** `formate.js`: `trRender`; `woerterbuch.js`: `vocabHint`, `showVocabHint`; `uebungen.js`: `record` (`hint`), `finishTopic`
- **Daten:** `S.vhelp` (60), `results[].hint`
- **Schalter:** –
- **Hängt zusammen mit:** Vokabelkarten (Karte kommt früher, vokabeln-Bereich), Antwort ändern (`prefill` stellt Hinweis her)
- **Test:** `durchlauf.mjs` („Vokabelhilfe bei Übersetzungen“)
- **Codes:** –

### Antwort ändern / ← Vorige
- **Was:** Nach dem Prüfen „✎ Antwort ändern“ (auch bei „Nur vertippt?“ und KI offline, nicht bei Dialog im Offline-Fall), nach „Weiter“ genau eine Übung zurück; Wertung wird ganz zurückgenommen (Ergebnis, Wiederholung/Ersatz, Fehler, gelöste Fehler, Statistik, exLog, chk, KI-Übungs-Ergebnis, heute gelöst, `pk`, Schwächen-Einträge derselben Übung ab Beginn der Prüfung), alte Eingabe steht wieder im Feld; jede Änderung als `slips` k „edit“.
- **Wo:** `uebungen.js`: `inputVals`, `revStart`, `revertRec`, `swapUndo`, `prefill`, `editLog`, `ansEdit`, `prevEx`, `editOk`, `prevOk`, `prevHide`, `editReport`, `EDIT_LINK`
- **Daten:** `SESSION.rev` (mit `tid`, `ei`, `t0`), `S.slips` (k „edit“, r f/r/d/o, b, ok), `S.weak`
- **Schalter:** –
- **Hängt zusammen mit:** fast allen Rundenzählern (nimmt zurück, auch `S.weak`, E-1031-1); nicht zurückgenommen: KI-Protokoll
- **Test:** `befunde.mjs` (D-1019-4); `durchlauf.mjs` (E-1031-1)
- **Codes:** D-1019-4, E-1031-1

### Rückmeldung nach dem Prüfen
- **Was:** Richtig/falsch, Musterlösung auch bei richtiger Antwort plus bis zu 3 weitere Lösungen, Erklärung `x` immer, KI-Vorschlag nur zusätzlich; bei richtig, aber korrigiert „⚠ Kleine Korrektur“ bzw. im Lernschritt „⚠ Nicht gewertet – aber bitte merken“ mit markierten Änderungen; Vorlesen bei Lernsprachen-Lösung (`S.settings.autoplay`).
- **Wo:** `uebungen.js`: `showFb`, `solAlts`, `diffMark`, `genBadge`; `formate.js`: `FMT[t].target`, `.inline`, `.fbLabel`, `.fbExtra`, `.ownFix`
- **Daten:** –
- **Schalter:** `S.settings.autoplay`
- **Hängt zusammen mit:** KI-Urteil (correction), Wörter antippen (`glossWords`)
- **Test:** `befunde.mjs` (S-1013-42, S-1014-20); `sprachen.mjs` (S-1013-8)
- **Codes:** S-1013-42, S-1013-8, S-1014-20, E-1007-50

### Noch nicht gelernt?
- **Was:** Link unter jeder Lektionsübung meldet „fragt Ungelerntes ab“; gemeldete Übungen zählen nicht im Rundenergebnis (nur Gemeldetes = 0 %), nicht im Fehler-Training, nicht als Schwäche; umschaltbar; Bericht 30 Tage.
- **Wo:** `bewertung.js`: `unlearnedOn`, `unlearnedToggle`, `unlearnedLink`, `unlearnedLabel`, `mergeUnlearned`, `mergeTidEi`, `unlearnedReport`
- **Daten:** `S.unlearned` (100, je tid:ei gewinnt jüngstes `xu`)
- **Schalter:** `UNL_MAX` = 100
- **Hängt zusammen mit:** Rundenergebnis, Fehler-Training (`openErrors`), Schwächen (`weakCounts`, ki-pruefung.js)
- **Test:** `befunde.mjs` (E-1009-3, E-1012-1)
- **Codes:** E-1008-64, E-1009-3, E-1012-1

### Fehler in der Übung melden
- **Was:** „⚠ Fehler in der Übung?“ bzw. „… in der Theorie?“ mit kurzem Text; ändert nichts an der Wertung; Bericht FEHLERMELDUNGEN.
- **Wo:** `bewertung.js`: `exFlagOn`, `exFlagSet`, `exFlagLink`, `exFlagLinkFor`, `exFlagLabel`, `mergeExFlags`, `exFlagReport`
- **Daten:** `S.exFlags` (100)
- **Schalter:** `FLAG_MAX` = 100
- **Hängt zusammen mit:** –
- **Test:** `befunde.mjs` (E-1009-20)
- **Codes:** E-1009-20

### Rundenergebnis
- **Was:** Nur erste Versuche zählen (die Ersatzübung im Lernschritt nicht), ohne „Noch nicht gelernt“-Übungen; richtig = 1, sonst Teilpunkte `pt` (Anteil richtiger Felder bei tab, luk, zuo, les, dlg, ungerundet gespeichert), nachgeschaut = 0; Ergebnis aus der ungerundeten Summe, gerundet nur die Anzeige (Punkte auf 2 Stellen, Prozent abgerundet – 79,5 % zeigt nie 80 %, E-1031-1); keine Übung übrig: 0 % wenn nur Gemeldetes, sonst 100 %. Freie Runden (extra, errors, mix, check, step, gen) enden ohne Bewertung, sonst „Wie sicher fühlst du dich?“ (unter 60 % höchstens „Nochmal“, unter 80 % höchstens „Schwer“).
- **Wo:** `uebungen.js`: `finishTopic`, `isFree`, `record` (`pt`), `isRetryAt`, `isSwapAt`, `rateTopic`; `termine.js`: `topicRate`, `topicBase`
- **Daten:** `SESSION.results` / `S.active.results` {q, user, exp, fix, correct, pt?, retry (auch Ersatzübung), hint, tid, ei, peek?, self?}, `S.active.rt` (0 erster Versuch, 1 Wiederholung, 2 Ersatzübung), `SESSION.score`
- **Schalter:** –
- **Hängt zusammen mit:** Plan (rateTopic → `last`, `hist`, Freischaltung), Lernschritte (≥ 0,8), gemischte Runde/Langzeit-Check (eigene Zählung `chk`, ohne Teilpunkte)
- **Test:** `befunde.mjs` (E-1012-1, D-1025-18); `ki.mjs` (E-1007-77); `durchlauf.mjs` (E-1031-1)
- **Codes:** D-1025-18, E-1012-1, E-1007-77, E-1031-1

### Multiple Choice (mc)
- **Was:** Optionen gemischt, ausgewertet beim Antippen; Wörter in „…“ antippbar; kein Selbst-als-richtig; ruht schneller und ist je Runde begrenzt.
- **Wo:** `formate.js`: `mcRender`, `mcMark`, `answerMC`, `FMT.mc`
- **Daten:** `SESSION.cur.opts`
- **Schalter:** `MC_MAX`, `MC_STREAK`, `SELF_NO`
- **Hängt zusammen mit:** Ruhezeiten, Begrenzungen je Format
- **Test:** `durchlauf.mjs` (Musterlösungen), `inhalte.mjs`
- **Codes:** S-1013-47

### Lücke (gap) mit Endungs-Lücke
- **Was:** Genau ein `___`; lokal gegen Lösungen und ganze Sätze geprüft, sonst KI (`aiJudge`). Endungs-Lücke (`kirjasto___`): automatisch streng; ganzes Wort getippt → nur die Endung wird geprüft (falsch ohne KI). Ganz andere Eingabe (Bigramm-Ähnlichkeit < 0,25) ohne KI falsch.
- **Wo:** `formate.js`: `gapRender`, `gapParts`, `gapCut`, `FMT.gap`; `uebungen.js`: `textCheck`; `bewertung.js`: `bigramSim`
- **Daten:** `SESSION.gapFull`
- **Schalter:** `ex.s`, `ex.h`
- **Hängt zusammen mit:** Strenge Prüfung, Lückenhinweis, KI-Bewertung (ki-pruefung.js)
- **Test:** `befunde.mjs` (E-1009-12, E-1008-3); `inhalte.mjs`
- **Codes:** E-1009-12, E-1007-50

### Übersetzung (tr)
- **Was:** `dir` „de“ = in die Lernsprache (Vokabelhilfe, Sonderzeichen-Tasten), „fi“ = in die Ausgangssprache (Vorlesen der Aufgabe; Groß/klein-Regel und `SP.same` gelten nicht, im DT englische Kurzformen über `BASE_SAME.en`); lokal, sonst KI.
- **Wo:** `formate.js`: `trRender`, `FMT.tr`; `bewertung.js`: `baseAnswer`
- **Daten:** –
- **Schalter:** `ex.dir`, `ex.s`
- **Hängt zusammen mit:** Lokale Prüfung, Vokabelhilfe
- **Test:** `sprachen.mjs` (S-1012-122, S-1013-9)
- **Codes:** S-1012-122

### Satz ordnen (ord)
- **Was:** Wortkärtchen antippen; mehrere richtige Wortstellungen; erstes Wort klein angezeigt (außer im Wortschatz großgeschriebene); nie KI, kein „Nur vertippt?“.
- **Wo:** `formate.js`: `ordSols`, `capsWords`, `ordChip`, `ordFull`, `ordRender`, `renderOrd`, `FMT.ord`; `start.js`: `pick`, `unpick`
- **Daten:** `SESSION.cur` {chips, picked, low}
- **Schalter:** –
- **Hängt zusammen mit:** Lokale Prüfung (Satzanfang frei)
- **Test:** `befunde.mjs` (E-1008-6); `sprachen.mjs` (S-1012-125)
- **Codes:** E-1008-6, E-1007-76, S-1012-125

### Tabelle mit Lücken (tab)
- **Was:** Zellen `[Lösung|Alternative]` Feld für Feld lokal (nie KI, kein Tippfehler-Dialog); richtig nur bei allen Feldern, sonst Teilpunkte; Musterlösung klein unter abweichender richtiger Zelle.
- **Wo:** `formate.js`: `tabGap`, `tabGaps`, `tabRender`, `tabMark`, `checkTable`, `FMT.tab`
- **Daten:** –
- **Schalter:** `ex.s`
- **Hängt zusammen mit:** Groß/klein (Zelle frei bei ganzem Satz oder Fragewort), Rundenergebnis (`pt`)
- **Test:** `sprachen.mjs` (S-1013-7); `befunde.mjs` (D-1025-18); `inhalte.mjs` (D-1025-12)
- **Codes:** S-1013-7, D-1025-18

### Lückentext mit mehreren Lücken (luk)
- **Was:** Mindestens 2 Lücken `[…]` im Text, geprüft wie eine Tabelle (lokal, Teilpunkte).
- **Wo:** `formate.js`: `lukRows`, `lukRender`, `checkTable`, `FMT.luk`
- **Daten:** –
- **Schalter:** `ex.s`
- **Hängt zusammen mit:** Tabelle (gemeinsame Prüfung)
- **Test:** `durchlauf.mjs` (S-1013-20)
- **Codes:** S-1013-20

### Zuordnen/Sortieren (zuo)
- **Was:** Zu jedem linken Teil Auswahl aus allen rechten (ohne Doppelte, bei Doppelten = Sortieren in Gruppen); alle Zeilen Pflicht; Teilpunkte; kein Selbst-als-richtig.
- **Wo:** `formate.js`: `zuoRender`, `zuoMark`, `zuoCheck`, `FMT.zuo`
- **Daten:** –
- **Schalter:** `SELF_NO`
- **Hängt zusammen mit:** Rundenergebnis (`pt`)
- **Test:** `durchlauf.mjs` (S-1013-20)
- **Codes:** S-1013-20

### Lesetext (les) mit Hörmodus
- **Was:** Text + Verständnisfragen (mc); richtig nur, wenn alle stimmen, sonst Teilpunkte; mit Stimme „🎧 Erst nur hören“ (Text versteckt, nach dem Prüfen sichtbar); höchstens einer je Runde.
- **Wo:** `formate.js`: `fmtLine`, `lesRender`, `lesPick`, `lesHear`, `lesShow`, `lesMark`, `lesCheck`, `FMT.les`
- **Daten:** `SESSION.cur` {qs, pick, all}
- **Schalter:** `HAS_TTS`/`FI_VOICE`, `SELF_NO`, `FIXED_TYPES`
- **Hängt zusammen mit:** Varianten-Rotation, Begrenzungen je Format
- **Test:** `durchlauf.mjs` (S-1013-19, „Lesetext, Schreibaufgabe, Dialog“)
- **Codes:** S-1013-19

### Schreibaufgabe (sch)
- **Was:** Freier Text; exakt wie eine Musterlösung → lokal richtig, sonst KI (Aufgabe erfüllt + korrekt) mit korrigierter Fassung; Wörter erst auf „💡 Wörter zeigen“; KI notiert Schwächen (`weakNote`), nicht beim Wiederholungsversuch derselben Übung (`exRetry`, E-1031-1).
- **Wo:** `formate.js`: `writeBoxHTML`, `schRender`, `schJudge`, `topicTitleNow`, `exTid`, `exEi`, `exRetry`, `FMT.sch`
- **Daten:** `S.weak`, `S.aiAudit`
- **Schalter:** `ex.s` (strenge KI-Regel), `FIXED_TYPES`
- **Hängt zusammen mit:** Schwächen-Vorzug (termine.js), Lernschritt (nicht gewertete Fehler), Selbstbewertung ohne KI
- **Test:** `durchlauf.mjs` („Lesetext, Schreibaufgabe, Dialog“, E-1031-1); `ki.mjs`; `befunde.mjs` (S-1014-20)
- **Codes:** E-1008-57, S-1014-20, E-1031-1

### Dialog (dlg)
- **Was:** Eigene Zeilen `[…]` mit Aufgabe in Spalte 3; lokal Zeile für Zeile, offene Zeilen in einer KI-Anfrage im Gesprächszusammenhang (Eingaben als JSON-Text, D-1025-17); ohne KI Selbstbewertung der rot markierten Zeilen; Teilpunkte; Schwächen nicht beim Wiederholungsversuch (`exRetry`, E-1031-1).
- **Wo:** `formate.js`: `dlgGaps`, `dlgRender`, `dlgMark`, `dlgJudge`, `dlgCheck`, `dlgFinish`, `exRetry`, `FMT.dlg`
- **Daten:** `S.weak`, `S.aiAudit`
- **Schalter:** `ex.s`, `FIXED_TYPES`
- **Hängt zusammen mit:** Selbstbewertung ohne KI (`selfJudge` mit `pending.dlg`), Schwächen-Vorzug
- **Test:** `durchlauf.mjs` (S-1012-123, E-1031-1); `befunde.mjs` (S-1013-42)
- **Codes:** S-1012-123, E-1007-50, E-1031-1

### Format-Schnittstelle (FMT)
- **Was:** Jedes Format liefert `valid`, `render`, `after?`, `check`, `dunno`, `prompt`, `expected`, `solution?`, `target?`, `inline?`, `describe`; ungültige Übungen machen das Thema ungültig.
- **Wo:** `formate.js`: `FMT`; `uebungen.js`: `promptText`, `expectedText`, `solutionText`; `verwaltung.js`: `validEx`
- **Daten:** –
- **Schalter:** –
- **Hängt zusammen mit:** Lektionen laden (`validTopic`), „Frag …“ (`describe`)
- **Test:** `inhalte.mjs` (jede Übung mit Musterlösung lösen); `durchlauf.mjs` („ungültige Daten“)
- **Codes:** –

### Lokale Prüfung (localCheck)
- **Was:** Vergleich nach `norm` (klein, ohne Satzzeichen/Apostroph/Gedankenstrich); vorher gleichwertige Schreibungen angleichen (Lernsprache `SP.same`, Ausgangssprache `BASE_SAME[BASE_CODE]`); dann Sonderzeichen-Toleranz, dann Groß/klein.
- **Wo:** `bewertung.js`: `localCheck`, `looseMatch`, `baseAnswer`; `daten.js`: `norm`; `sprache.js`: `BASE_SAME`
- **Daten:** –
- **Schalter:** `SP.same` (nur DT: „zu Hause“ = „zuhause“), `BASE_SAME.en` (nur DT, Opi hat keine Basisregel)
- **Hängt zusammen mit:** allen Freitext-Formaten, Vokabel-/Einstufungsprüfung nutzen dieselben Bausteine
- **Test:** `sprachen.mjs` (S-1013-9); `inhalte.mjs`
- **Codes:** S-1013-9

### Sonderzeichen-Toleranz („Fast perfekt“)
- **Was:** Außer bei strenger Prüfung gilt eine Antwort mit vergessenen Sonderzeichen als richtig mit Hinweis `SP.charNote`; jedes betroffene Wort wird als Ausrutscher „loose“ gezählt. Opi: ä→a, ö→o, ü→u, ß→ss. DT: nur ß→ss und ä/ö/ü→ae/oe/ue (a statt ä bleibt falsch). Nur in eine Richtung (`looseMatch`, E-1207-45): Lösung „ä“, Eingabe „a“ ist fast richtig, Lösung „a“, Eingabe „ä“ ist falsch. Antworten in der Ausgangssprache nutzen deren Liste `SPRACHEN[BASE_CODE].loose` (Opi: Deutsch; DT: Englisch hat keine Liste, also keine Toleranz) und zählen nicht als Ausrutscher.
- **Wo:** `bewertung.js`: `localCheck`, `looseMatch`, `slipWords`, `slipAdd`; `sprache.js`: `SP.loose`, `SP.charNote`
- **Daten:** `S.slips` (k „loose“)
- **Schalter:** `SP.loose` je App
- **Hängt zusammen mit:** Strenge Prüfung (schaltet ab), Ausrutscher-Bericht
- **Test:** `befunde.mjs` (E-1008-3, E-1008-58, E-1207-45: jede Regel in beide Richtungen); `sprachen.mjs` (S-1013-9)
- **Codes:** E-1008-3, E-1008-58, S-1013-9, E-1207-45

### Strenge Prüfung
- **Was:** Keine Sonderzeichen-Toleranz und kein „Nur vertippt?“/Selbst-Fast-Treffer bei `s:1`, Lücke mitten im Wort oder Hinweis mit „Vokalharmonie“; KI bekommt `SP.strict`.
- **Wo:** `bewertung.js`: `exStrict`; `uebungen.js`: `textCheck`
- **Daten:** –
- **Schalter:** `ex.s`
- **Hängt zusammen mit:** Sonderzeichen-Toleranz, Nur vertippt?, KI-Prüfregeln (`JUDGE_RULES`, ki-pruefung.js)
- **Test:** `befunde.mjs` (E-1008-3)
- **Codes:** E-1008-3

### Groß-/Kleinschreibung (nur Deutsch-Trainer)
- **Was:** Mit `SP.caseMatters` muss die Schreibung stimmen; frei ist der erste Buchstabe bei Satzantworten (tr, ord, sch, dlg, les, Lücke am Satzanfang) und in tab/gap bei ganzem Satz oder Fragewort; nur Schreibung falsch → ohne KI falsch mit Hinweis; Antworten in der Ausgangssprache ausgenommen. Opi: Schreibung egal.
- **Wo:** `bewertung.js`: `caseKey`, `caseFree`, `localCheck`; `sprache.js`: `SP.caseMatters`, `SP.caseFreeWords`, `SP.caseRule`
- **Daten:** –
- **Schalter:** `SP.caseMatters` (nur `de`)
- **Hängt zusammen mit:** KI-Vorfilter (caseOnly → keine KI), Einstufungstest
- **Test:** `sprachen.mjs` (E-1008-9, S-1013-7, S-1012-122)
- **Codes:** E-1008-9, S-1013-7, S-1012-122, D-1025-12

### Nur vertippt?
- **Was:** Bei gap/tr/sch (nicht ord, nicht streng, nicht caseOnly): weicht die Antwort von einer Lösung nur um eine Nachbartaste (QWERTY/QWERTZ) oder zwei vertauschte Buchstaben ab – Wort ≥ 4 Buchstaben, nicht in den letzten 2 – fragt die App ohne KI; gezählt wird erst bei „Weiter“, Verlassen oder App im Hintergrund, bis dahin umschaltbar.
- **Wo:** `bewertung.js`: `KEY_ROWS`, `keyNeighbors`, `typoOf`; `uebungen.js`: `showTypo`, `selfJudge`, `typoToggle`, `typoMarkText`, `typoMarkHTML`, `typoCommit`; `start.js` (visibilitychange)
- **Daten:** `SESSION.typoPend`, `S.slips` (k „typo“)
- **Schalter:** –
- **Hängt zusammen mit:** Rundenergebnis (`record` erst beim Festschreiben), Antwort ändern (`r: "o"`)
- **Test:** `befunde.mjs` (E-1008-58, E-1010-5, E-1009-5)
- **Codes:** E-1008-58, E-1010-5

### Selbst als richtig werten
- **Was:** Unter jeder falschen Antwort (außer mc, les, zuo, „Weiß ich nicht“, KI offline, Tippfehler-Dialog) ein Umschalt-Link; nahe Lösung (Levenshtein 1–2) → „Nur vertippt – trotzdem als richtig werten“, sonst „Ich werte es als richtig“. Bei „Weiter“ wird die Fehlwertung zurückgenommen (Ergebnis, Wiederholung, exLog neu als richtig, Statistik, chk, Fehler gelöst) und für Claude protokolliert.
- **Wo:** `uebungen.js`: `editDist`, `nearHit`, `selfTypoAccept`, `swapUndo`, `typoToggle`, `typoCommit`, `record` (`se.undo`), `SELF_NO`
- **Daten:** `results[].self`, `S.errors[].self`, `S.slips` (k „self“/„selfok“), `S.aiAudit` (Modell „selbst gewertet“)
- **Schalter:** `SELF_NO`
- **Hängt zusammen mit:** Falsche Übungen wiederholen, Ersatzübung (nimmt sie ganz zurück wie `revertRec`, K-RU-4 ✔), Übungsstatistik (K-RU-5)
- **Test:** `befunde.mjs` (E-1009-10, E-1010-5, S-1013-43)
- **Codes:** E-1009-10, S-1013-43, E-1010-5

### KI-Vorfilter bei Freitext
- **Was:** Vor einer KI-Anfrage: lokal richtig → fertig; „Nur vertippt?“; nur Groß/klein falsch, Lücke ganz anders (< 0,25) oder Endungs-Lücke mit ganzem Wort → ohne KI falsch; KI aus/nicht eingerichtet → Selbstbewertung; ord nie KI.
- **Wo:** `uebungen.js`: `textCheck`
- **Daten:** –
- **Schalter:** `aiReady()` (`S.settings.ai`, `CFG.ai`)
- **Hängt zusammen mit:** KI-Bewertung `aiJudge`/`schJudge`/`dlgJudge`, Selbstbewertung ohne KI
- **Test:** `befunde.mjs` (E-1008-2, E-1009-12); `sprachen.mjs` („textCheck“)
- **Codes:** E-1008-9, E-1007-50, E-1009-12

### Selbstbewertung ohne KI
- **Was:** KI nicht erreichbar oder ausgeschaltet und Antwort passt nicht wörtlich → „Meine Antwort war richtig“ / „Falsch“; „richtig“ kommt ins KI-Protokoll (Modell „selbst gewertet“); Dialog: nur die rot markierten Zeilen.
- **Wo:** `uebungen.js`: `showOffline`, `selfJudge`; `formate.js`: `dlgCheck`, `dlgFinish`
- **Daten:** `SESSION.pending`, `S.aiAudit`
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** KI-Vorfilter, Antwort ändern (`r: "o"`)
- **Test:** `befunde.mjs` (E-1008-2); `durchlauf.mjs` (S-1012-123, `selfJudge`)
- **Codes:** E-1008-2, S-1012-123

### Ausrutscher-Bericht
- **Was:** Ausrutscher der letzten 30 Tage je Wort (loose, typo, self, selfok) und separat geänderte Antworten (edit) im Bericht für Claude; ändert keine Wertung.
- **Wo:** `bewertung.js`: `slipAdd`, `slipWords`, `mergeSlips`, `slipReport`; `uebungen.js`: `editReport`
- **Daten:** `S.slips` (200, Sync per d|k|w)
- **Schalter:** `SLIP_MAX` = 200
- **Hängt zusammen mit:** Antwort ändern (entfernt eigene Ausrutscher), Nur vertippt?, Selbst als richtig werten
- **Test:** `befunde.mjs` (E-1008-58, D-1019-4)
- **Codes:** E-1008-58, E-1009-10

### Fehlerliste
- **Was:** Jeder falsche erste Versuch (nicht nachgeschaut) → Eintrag {d, topic, ei, q, user, exp, fix?, gx?}; richtiger erster Versuch irgendwo löst alle offenen Einträge derselben Übung (gleich = `errGroup`: gleiche `gid`, sonst `errKey` – eine fest übernommene KI-Übung ist dieselbe wie ihre KI-Fassung, K-RU-9); als richtig gilt immer die Musterlösung (KI-Korrektur nur als `fix`). Begrenzung: offene bis 200, gelöste füllen bis 80.
- **Wo:** `uebungen.js`: `record`, `errKey`, `errGroup`, `errEx`, `capErrors`, `openErrors`, `topicErrors`; Bericht: `ki-auswertung.js` (offen/gelöst über `errGroup`)
- **Daten:** `S.errors`
- **Schalter:** –
- **Hängt zusammen mit:** Fehler-Training, Wiederholung (bis 4 fest), Schwache Teilregel, Sync (gelöst gewinnt, abgleich.js), Claudes ✗ (`kiFalsch`)
- **Test:** `durchlauf.mjs` („Fehlerliste: offene Fehler gehen beim Kürzen nicht verloren“); `befunde.mjs` (übernommene KI-Übung, E-1207-3)
- **Codes:** E-1007-63, E-1007-50, E-1207-3

### Übungsprotokoll (exLog)
- **Was:** Je Übung (`tid:ei` bzw. `g:gid`) bei jedem ersten Versuch: zuletzt gesehen, Versuche, falsch, abklingende Fehlerneigung r (0,6 alt + 0,4 bei Fehler) und Ruhefelder.
- **Wo:** `uebungen.js`: `exKey`, `exLogAdd`, `mergeExLog`
- **Daten:** `S.exLog` {s, n, w, r, c?, z?, p?}
- **Schalter:** –
- **Hängt zusammen mit:** Punkte-Auswahl, Ruhezeiten, Schwache Teilregel, KI-Vorrat (`genStock`), Bericht ÜBUNGSSAMMLUNG; Sync: n/w Maximum, r/c/z/p vom neueren
- **Test:** `befunde.mjs` (S-1013-41); `durchlauf.mjs` (E-1007-78)
- **Codes:** E-1007-14, S-1013-41

### Übungsstatistik (exStats)
- **Was:** Erste Versuche je Übungsart pro Gerät {n, ok, ai, aiOk} – ohne „Weiß ich nicht“, Wiederholungen und Nachgeschautes; für Gesamtanalyse und KI-Qualität.
- **Wo:** `lernen.js`: `exStatAdd`, `exStatsTotal`, `mergeExStats`; `uebungen.js`: `record`, `selfTypoAccept`, `revertRec`
- **Daten:** `S.exStats[Gerät][Typ]`
- **Schalter:** –
- **Hängt zusammen mit:** Selbst als richtig werten (zählt ok/aiOk nach), Antwort ändern (stellt her)
- **Test:** keiner
- **Codes:** –

### Sprachregeln je App
- **Was:** `SPRACHEN.fi` (Opi) / `SPRACHEN.de` (DT): Toleranz `loose`, `charNote`, `same`, `caseMatters`, `caseFreeWords`, `caseRule`, KI-Regeln `judge`/`strict`/`tolerance`/`explainAvoid`, Antipp-Hilfen (`ends`, `derive`, `number`, `place`, `irregular`, `neg`, `wordClass`, `vocabForms`); unbekannte Sprache fällt auf `de` zurück.
- **Wo:** `sprache.js`: `SPRACHEN`, `SP`, `BASE_SAME`
- **Daten:** –
- **Schalter:** `APP.target.code`, `APP.base` (über `BASE_CODE`, daten.js)
- **Hängt zusammen mit:** Lokale Prüfung, KI-Prüfaufträge (ki-pruefung.js), Wörter antippen (woerterbuch.js)
- **Test:** `tools/pruefen/sprachen.mjs` (Test-App `tools/test-app-de.js`)
- **Codes:** E-1008-9, S-1013-9, E-1008-3

## Knotenpunkte (C – Runden, Übungsauswahl, Formate und Bewertung)

- **Wertung einer einzelnen Antwort:** `localCheck` (same/BASE_SAME → norm → loose außer streng → Groß/klein) → `typoOf` → KI-Vorfilter (`textCheck`) → KI-Urteil oder Selbstbewertung → Regel angesehen (immer falsch) → `record` → Selbst als richtig werten (gilt bei `typoCommit`) → Antwort ändern / ← Vorige (`revertRec`). **Gewinnt:** der Stand bei „Weiter“ (bzw. Verlassen); danach nur „← Vorige“. Freitext-Kette im Detail: d-ki.md.
- **Rundenergebnis (`SESSION.score`):** `record` (erster Versuch, `pt` ungerundet) → Ersatzübung (zählt nicht, E-1031-1) → Regel ansehen (0) → Selbst als richtig werten (`correct`) → Antwort ändern (kürzt `results`) → Noch nicht gelernt? (filtert) → `finishTopic`. Verbraucher: `rateTopic`/`topicRate` (deckelt die Selbsteinschätzung) → `s.last` → Freischaltung; `stepFinish` (≥ 0,8). Gemischte Runde/Langzeit-Check zählen getrennt in `chk` (ohne Teilpunkte). **Gewinnt:** `results` bei `finishTopic`.
- **Zusammensetzung der Runde (`S.active.idxs`/`gen`):** Start (`startSession` mit Varianten-Rotation → `reviewList`: offene Fehler + `pickRound` bzw. Kurzrunde; `startStep`, `startMix`, `startCheck`, `startErrors`, `startFixed`) → `record` (Wiederholung +4 oder `stepSwap`) → Selbst als richtig werten / `revertRec` (entfernen Wiederholung/Ersatz) → `openSession` (wirft Fehlendes raus) → Sync (weiter fortgeschrittene Runde gewinnt). **Gewinnt:** letzter Schreiber in `S.active`.
- **Übungsprotokoll (`S.exLog[k]`):** `exLogAdd` in `record` (nur erster Versuch, nicht nachgeschaut) → `selfTypoAccept` (alter Stand + neu als richtig) → `revertRec` (alter Stand) → `mergeExLog` beim Abgleich. Verbraucher: `exScore`, `exResting`, `topicAvail`, `weakStep`, `genStock`. **Gewinnt:** neuester `s` für r/c/z/p, Maximum für n/w.
- **Fehlerliste (`S.errors`):** `record` (neu / gelöst) → `selfTypoAccept` (ok, self) → `revertRec` (entfernt bzw. öffnet) → `capErrors` → `loadGenVerdicts` (✗ → ok + `kiFalsch`, ✓ → offen) → Sync (gelöst gewinnt je d|q) → `openErrors` (jüngster je Übung bzw. je `gid`, ohne `aus`/„Noch nicht gelernt“). Verbraucher: Fehler-Training, `topicErrors`, `weakStep`. **Gewinnt:** jüngster Eintrag je Übung; „gelöst“ gewinnt im Sync.
- **Pausierte Runde (`S.active`):** Start (über `guardActive` mit Rückfrage) → jede Antwort (`record`) → Pause (`abort`: bleibt) → `endActive` (fertig, verwerfen, „Trotzdem neu starten“) → Sync (`activeDone` sperrt Beendetes, sonst lokal vor Cloud bzw. die weiter fortgeschrittene). **Gewinnt:** `activeDone` vor allem anderen.
- **Ruhe einer Übung (`exLog.p`):** `exLogAdd` (Serie → Ruhe; Fehler hebt auf) → `exScore` (−20, außer `noRest`) → `pickRound` (Ruhende nur als Auffüllung). Lern-, Freischalt- und Schritt-Runde ignorieren die Ruhe, schreiben sie aber fort.

## Konflikte und Lücken (C – Runden, Übungsauswahl, Formate und Bewertung)

- **K-RU-1 (mittel) – ✔ behoben (E-1031-1, Rest E-1202-3):** Wiederholungsversuch (`exRetry` in `aiJudge`/`schJudge`/`dlgJudge`), Antwort ändern/← Vorige (`revertRec` entfernt `S.weak`-Einträge gleicher Übung mit `d ≥ rv.t0`) und seit E-1202-3 `weakNote`: dieselbe Übung (k, tid, ei) zählt höchstens einmal am Tag – auch nach einer Pause während des KI-Wartens.
- **K-RU-2 (mittel) – ✔ behoben (E-1203-3):** `pickRound(pool, n, perTopic, noRest, pre)`: vorgegebene Einträge (offene Fehler; in der Kurzrunde `e1` bzw. `e1`+`a`) zählen für `MC_MAX`, `FIXED_TYPES` und `GEN_MAX` mit, stehen aber nicht in der Rückgabe.
- **K-RU-3 (niedrig):** Varianten-Rotation bleibt stehen. `uebungen.js:startSession` nimmt `rot = hist.length`, `rateTopic` kürzt `hist` auf 30 → ab der 30. bewerteten Runde zeigt jede Freischalt-Runde immer dieselbe les/sch/dlg-Variante. Fix: eigenen Zähler oder `hist.at(-1).d`-basierten Index verwenden.
- **K-RU-4 (niedrig) – ✔ behoben (E-1031-1):** `selfTypoAccept` nimmt die Ersatzübung über `swapUndo` zurück wie `revertRec`. Ursprünglich: „Selbst als richtig werten“ nach einer Ersatzübung räumt nicht auf: `uebungen.js:selfTypoAccept` entfernt die Position, nicht aber `a.gen`/`a.gsrc`/`a.swaps` (anders als `revertRec`) → Ersatz gilt als verbraucht, Abschluss zeigt nicht „alles richtig ✓“. Fix: Rücknahme wie in `revertRec` (`rv.swap`).
- **K-RU-5 (niedrig):** Übungsstatistik verfälscht KI-Qualität. `uebungen.js:selfTypoAccept` erhöht bei KI-geprüften Antworten `aiOk`, obwohl die KI „falsch“ geurteilt hat; `exStats` soll laut `lernen.js:exStatAdd` „von der KI als richtig gewertet“ zählen. Fix: nur `ok` erhöhen.
- **K-RU-6 (niedrig):** Teilpunkte fehlen in `chk`. `uebungen.js:record` zählt für gemischte Runde und Langzeit-Check nur `res.correct` → eine halb richtige Tabelle ist dort 0, im Rundenergebnis 0,5; im Langzeit-Check (3 Übungen, Grenze 0,69) zieht schon eine fast richtige Tabelle das Thema auf morgen. Fix: `c[0] += res.correct ? 1 : res.pt || 0`.
- **K-RU-7 (niedrig):** Langzeit-Check nimmt 3 Übungen je Thema (`startCheck`: `pickRound(…, 3)`), der Kommentar über `CHECK_DAYS` sagt „je 2“ (Doku korrigiert); der Test akzeptiert 2–6. Mit 3 Übungen genügt ein Fehler (67 % ≤ 69 %) zum Vorziehen. Fix: Zahl als Konstante festlegen, Kommentar angleichen.
- **K-RU-8 (niedrig):** Ansage der Freischalt-Runde zu groß. `ansichten.js` zeigt „alle ${t.ex.length} Übungen“ bzw. „25 aus N“ inklusive ausgeblendeter Übungen und der weggelassenen les/sch/dlg-Varianten, `startSession` nimmt weniger. Fix: Anzahl aus derselben Filterung wie `startSession` berechnen.
- **K-RU-9 (niedrig) ✔ behoben (E-1207-3: `errGroup` fasst gleiche `gid` zusammen, in `record`, `openErrors` und im Bericht):** Fehler aus einer KI-Übung, die Claude später in die Lektion übernommen hat (gleiche `gid`), wird in normalen Runden nie gelöst: `uebungen.js:record` vergleicht `errKey` (`tid:ei` gegen `q:tid:q` mit `gx`), nur das Fehler-Training löst ihn. Fix: in `record` zusätzlich über `gx.gid === ex.gid` lösen.
- **K-RU-10 (niedrig) ✔ behoben (E-1207-3: 5 jüngste + 5 älteste offene Fehler):** Fehler-Training kann verhungern: `uebungen.js:startErrors` nimmt immer die 10 jüngsten offenen Fehler; ein erneuter Fehler erzeugt einen neuen jüngsten Eintrag → ältere offene (bis 200) kommen erst, wenn diese gelöst sind. Fix: Auswahl mit Punkten (`exScore`) oder Mischung alt/neu.
- **K-RU-11 (niedrig):** `luk` ist bei Groß/klein strenger als `gap`: `bewertung.js:caseFree` kennt `luk` nicht → im DT ist `[Ich] bin …` am Satzanfang nicht frei, `___` in `gap` schon; `FMT.luk` hat kein `solution` (KI/„Frag …“ sehen nur die erste Alternative). Fix: `luk` in `caseFree` wie Lücke am Zeilenanfang behandeln, `solution` ergänzen.
- **K-RU-12 (niedrig):** Runde „gen“ ist tot: nur `tools/pruefen/durchlauf.mjs` startet mode „gen“; Zweige in `isFree`, `showFb` (`genAid`), `finishTopic` bleiben für alte pausierte Stände. Fix: entfernen, wenn kein alter Stand mehr betroffen ist.
- **K-RU-13 (niedrig, unsicher):** „Weiß ich nicht“ fehlt in `exStats` (`record`: `!res.dunno`), zählt aber in exLog und Ergebnis als falsch → Erfolgsquote je Format in der Gesamtanalyse zu hoch, falls Absicht unklar. Fix: Entscheidung festhalten oder `dunno` als Versuch zählen.
