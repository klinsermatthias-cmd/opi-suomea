# B – Termine und Wiederholung der Themen (Kürzel TE)

Teil des Funktionsverzeichnisses – Index und Regeln: `docs/funktionen.md`.

Alle Regeln, wann ein Grammatikthema wiederkommt, stehen seit E-1202-9 in `js/termine.js` (geladen direkt nach `lernen.js`); ihr Kopfkommentar nennt die Reihenfolge der Regeln (Knotenpunkt „Thementermin“ unten). App-Unterschiede nur über `APP.features.grammarFirst` (Reihenfolge auf „Heute“); die Terminregeln selbst sind in beiden Apps gleich.

### SM-2-Kern (Abstand, Ease, Wiederholungen, Rückfälle)
- **Was:** q < 3 → reps 0, Abstand 0, lapses + 1, Ease − 0,2 (min. 1,3). q ≥ 3: reps 0 → 1/1/3 Tage (q 3/4/5), reps 1 → 2/4/7, danach × 1,2 (Schwer) / × Ease (Gut) / × Ease × 1,3 (Einfach), mindestens + 1 Tag, höchstens 365. Ease (E-1207-43): Schwer − 0,05, Gut + 0,05 bis 2,5 und darüber + 0,02 bis 2,7, Einfach + 0,1; ab der dritten richtigen Antwort in Folge (reps ≥ 2 vor der Antwort) zusätzlich + ⅒ des Abstands zu 2,5 (Rückkehr zum Mittelwert gegen die „Ease-Hölle“); auf 3 Stellen gerundet. Wirkt auch auf Themen (`topicBase`). Verspätungsbonus `late` nur bei Vokabeln – `topicBase` ruft ohne `late` auf.
- **Wo:** `lernen.js`: `sm2Next`, `MAX_IV`
- **Daten:** `S.topics[id].ease/.interval/.reps/.lapses` (auch alle `S.cards`)
- **Schalter:** `MAX_IV` (365)
- **Hängt zusammen mit:** Themenabstand nach Plan (ruft es auf, danach Regeln a–g), Vokabeltrainer (gleiche Funktion, andere Nachbearbeitung)
- **Test:** `tools/pruefen/durchlauf.mjs` (Ease-Erholung, Verspätung, 365 Tage); `tools/pruefen/befunde.mjs` (Ease-Schritte, Erholung aus 1,3, Abstände, Freischaltung 79/80/81 %; E-1207-43/-61)
- **Codes:** –

### Selbsteinschätzung nach der Runde
- **Was:** Nach jeder gewerteten Runde (Lernen, Wiederholung inkl. Kurzrunde, Freischalt-Runde, Übungen eines Wortschatz-Pakets) vier Knöpfe Nochmal/Schwer/Gut/Einfach (q 1/3/4/5), unter jedem der Plan-Termin (Vorschau über `topicBase`). Das Ergebnis begrenzt die Stufe (< 60 % höchstens „Nochmal“, < 80 % höchstens „Schwer“). `rateTopic` setzt `unlockFails`, ruft `topicRate`, dann `last`, `best`, `hist` (max. 30), Status new → learning (+ Karten, `S.daily.newTopics++`) bzw. `S.daily.revTopics++`, `refreshUnlocks`.
- **Wo:** `uebungen.js`: `rateTopic`, `finishTopic` (Ratebox); `termine.js`: `topicRate`, `topicBase`; `daten.js`: `RATINGS`, `RQ`
- **Daten:** `S.topics[id].last/.best/.hist[{d,sc,r}]/.status/.unlockFails/.ai`, `S.daily.newTopics/.revTopics`, `S.stats.sessions`, `S.sinceGlobal`
- **Schalter:** – (Grenzen 0,6/0,8 fest im Code)
- **Hängt zusammen mit:** Themenabstand nach Plan (liefert q), KI-Termin (folgt danach), Tagesbudget (`revTopics`), Freischaltung (`refreshUnlocks` liest `last`), Gesamtanalyse (`sinceGlobal`)
- **Test:** `tools/pruefen/durchlauf.mjs` (`rateTopic("good")`), `tools/pruefen/ki.mjs` (keine KI bei 100 % + Gut)
- **Codes:** E-1007-57, E-1007-62, E-1007-77, E-1202-9

### Themenabstand nach Plan
- **Was:** Kommt die Runde vor Ablauf von `interval` (`early`), rechnet `sm2Next` mit der seit der letzten Runde vergangenen Zeit `gone`, sonst mit `interval`. Danach in fester Folge: a) erste Lernrunde < 60 % ohne Rückfall, b) Wachstumsbremse ≤ max(iv + 1, iv × 2,5) (q ≥ 3, iv > 0), c) unter 80 % kürzer, d) Wiederlernen nach Rückfall, e) vorgezogen ⇒ ≤ iv, f) `topicCap` (60/30), g) `blockCap` (7). Ergebnis: `s.interval = days`, `s.due = addDays(days)`, `aiIv` gelöscht, `ai.reason` „Plan nach Algorithmus“.
- **Wo:** `termine.js`: `topicBase`, `topicRate`, `TOPIC_GROW`; `uebungen.js`: `rateTopic`
- **Daten:** `S.topics[id].interval/.due/.hist/.aiIv/.lapseIv`
- **Schalter:** `TOPIC_GROW` (2,5)
- **Hängt zusammen mit:** SM-2-Kern (Basis), alle Regeln a–g (eigene Einträge), Selbsteinschätzung (Vorschau je Knopf)
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-7: vorgezogen rechnet mit Pause, × 2,5, 60/30 Tage; E-1202-1)
- **Codes:** S-1014-7, S-1014-17, E-1202-9

### Unter 80 %: kürzer statt länger
- **Was:** Ergebnis 60–79 % (Stufe höchstens „Schwer“, q = 3) bei bestehendem Abstand: neuer Abstand höchstens die Hälfte des bisherigen, mindestens 2, höchstens `LOW_MAX` = 7 Tage (früher × 1,2). Die KI darf dann nur verkürzen (Grenze = Plan).
- **Wo:** `termine.js`: `topicBase` (Regel c), `LOW_MAX`, `topicIvMax`
- **Daten:** `S.topics[id].interval/.due`
- **Schalter:** `LOW_MAX` (7)
- **Hängt zusammen mit:** KI-Terminvorschlag (Grenze ≤ Plan), Schwache Voraussetzung (zusätzlich ≤ 7 Tage), Tagesbudget (Themen unter 80 % zuerst)
- **Test:** `tools/pruefen/befunde.mjs` (E-1202-1)
- **Codes:** E-1202-1

### Wiederlernen nach Rückfall
- **Was:** Ein Rückfall (Stufe < 3, nicht die erste Lernrunde) merkt den alten Abstand in `s.lapseIv` (bei mehreren den größten). Die erste sichere Runde danach (≥ 80 % und Gut/Einfach) springt auf `RELEARN_SHARE` = 20 % davon (z. B. 60 → 12 Tage), setzt `reps` auf mindestens 2 und löscht `lapseIv`; unsichere Runden dazwischen springen nicht. Folge statt 1, 1, 3, 7, 16, 37, 60 jetzt 1 → 12 → 28 → 60.
- **Wo:** `termine.js`: `topicBase` (Regel d), `topicRate`, `RELEARN_SHARE`
- **Daten:** `S.topics[id].lapseIv` (neu, optional; Abgleich mit dem Themenstand des Gewinners)
- **Schalter:** `RELEARN_SHARE` (0,2)
- **Hängt zusammen mit:** SM-2-Kern (Rückfall), Vorgezogen-Bremse (wirkt danach, kann den Sprung auf iv kappen), Höchstabstand, KI-Übungen (`reps ≥ 2` zählt als „gefestigt“)
- **Test:** `tools/pruefen/befunde.mjs` (E-1202-1: Rückfall merkt 60, Sprung auf 12, unsichere Runde springt nicht)
- **Codes:** E-1202-1

### Vorgezogen ⇒ Abstand wächst nicht
- **Was:** Wurde die Runde vor dem Plan geholt (Schwächen-Vorzug `moved` oder `s.due` mehr als 1 Tag vor letzte Runde + min(`interval`, `aiIv`)), bleibt der neue Abstand ≤ alter Abstand, und die KI darf nur verkürzen. Erfasst Gesamtanalyse, gemischte Runde, Langzeit-Check und Schwächen-Vorzug, nicht eine verkürzte KI-Rundenauswertung (gilt als Plan) und nicht die Freischalt-Runde.
- **Wo:** `termine.js`: `topicPulled`, `topicBase` (Regel e), `topicIvMax`
- **Daten:** `S.topics[id].due/.aiIv/.hist`, abgeleitet `weakPlan()`
- **Schalter:** –
- **Hängt zusammen mit:** Schwächen vorziehen, Gesamtanalyse, gemischte Runde, Langzeit-Check (erkennt deren Vorziehen); KI-Termin
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-7 „Vorziehen wegen Schwächen verlängert den Abstand“)
- **Codes:** S-1014-7, E-1202-1

### Höchstabstand für Themen (60 / 30 Tage)
- **Was:** Grammatikthemen höchstens alle 60 Tage (`TOPIC_MAX_IV`); mit „Schwächen vorziehen“ an und ≥ 2 Schwächen-Treffern (`WEAK_PLAN_N`) in 30 Tagen höchstens 30 Tage. Gilt für Plan und KI-Termin; Vokabeln bleiben bei 365.
- **Wo:** `termine.js`: `topicCap`, `TOPIC_MAX_IV`, `WEAK_CAP_SPAN`, `WEAK_CAP_DAYS`, `weakHits`, `weakPlanOn`
- **Daten:** `S.weak`
- **Schalter:** `S.settings.weakPlan` (aus → nur 60 Tage, E-1202-9), Konstanten
- **Hängt zusammen mit:** Themenabstand nach Plan und KI-Termin (deckelt beide), Schwächen nach Thema (liefert Treffer)
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-17, S-1014-7 30 Tage)
- **Codes:** S-1014-7, S-1014-17, E-1202-9

### Altstände begrenzen (Höchstabstand beim Laden)
- **Was:** Bei jedem `migrate`: `interval` > 60 → 60 und `due` höchstens letzte Runde + 60 Tage. Greift nur bei `interval` > 60 (nicht bei weit entfernten alten KI-Terminen mit kleinem `interval`, K-TE-12).
- **Wo:** `termine.js`: `capTopicIntervals`; `daten.js`: `migrate`
- **Daten:** `S.topics[id].interval/.due/.hist`
- **Schalter:** `TOPIC_MAX_IV`
- **Hängt zusammen mit:** Höchstabstand; Laden/Sync (läuft nach jedem Einlesen)
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-17 „bestehender langer Themenabstand“)
- **Codes:** S-1014-17

### Schwache Voraussetzung kommt bald wieder (7 Tage)
- **Was:** Ergebnis < 80 % und mindestens ein gesperrtes Thema hat dieses Thema in `req` → Plan und KI-Termin höchstens 7 Tage.
- **Wo:** `termine.js`: `blockCap`, `BLOCK_MAX`, `topicAiDays`
- **Daten:** `S.topics[*].status`, `TOPICS[].req`
- **Schalter:** `BLOCK_MAX` (7)
- **Hängt zusammen mit:** Themenabstand nach Plan (Regel g), KI-Termin (letzter Deckel); Freischaltung
- **Test:** `tools/pruefen/befunde.mjs` (E-1008-5)
- **Codes:** E-1008-5

### KI-Terminvorschlag der Rundenauswertung
- **Was:** Mit KI und außer bei 100 % + Gut/Einfach nennt die KI `intervalDays` (Prompt mit Plan `baseDays` und Höchstwert). Grenzen (`topicIvMax`): < 60 % ≤ 2 Tage; < 80 % oder vorgezogen ≤ min(Deckel, Plan) (nur verkürzen); sonst ≤ min(Deckel, max(7, 2 × Plan)), bei reps < 4 zusätzlich ≤ max(Plan, 45); dann `blockCap`. Nur `due` und `aiIv` folgen, `interval` bleibt der Plan; bei KI-Fehler gilt der Plan. Setzt den Termin im aktuellen `S` (falls der Abgleich `S` inzwischen ersetzt hat).
- **Wo:** `termine.js`: `topicAiDays`, `topicIv`, `topicIvMax`, `TOPIC_EARLY_MAX`; `ki-auswertung.js`: `aiSessionReview`; `uebungen.js`: `rateTopic`
- **Daten:** `S.topics[id].due/.aiIv/.ai{feedback,tips,reason,date}`, `S.aiAudit` (Art „auswertung“)
- **Schalter:** `aiReady()`; `TOPIC_EARLY_MAX` (45)
- **Hängt zusammen mit:** Themenabstand nach Plan (überschreibt dessen Termin), Höchstabstand/Schwache Voraussetzung (deckeln), Vorgezogen-Bremse und „unter 80 %“ (seit E-1202-1 beachtet)
- **Test:** `tools/pruefen/durchlauf.mjs` (`topicIv`-Grenzen), `tools/pruefen/befunde.mjs` (`topicIvMax` 30 Tage, E-1202-1), `tools/pruefen/ki.mjs` (E-1007-77)
- **Codes:** E-1007-57, E-1007-77, S-1014-7, E-1202-1

### Gesamtanalyse zieht Themen vor
- **Was:** Die KI-Analyse (automatisch höchstens alle 3 Tage nach 5 Runden, nach 7 Tagen schon nach 1 Runde, erst nach dem Start-Abgleich; oder per Knopf) darf bis zu 4 gelernte Themen auf 1–60 Tage ab heute **vorziehen**, nie nach hinten, ändert `interval` nicht. Ungültige Einträge im KI-Protokoll als „ungültig“.
- **Wo:** `termine.js`: `applyReschedule`, `reschedOk`; `ki-auswertung.js`: `aiGlobal`, `runGlobal`, `maybeAutoGlobal`
- **Daten:** `S.topics[id].due/.ai.reason`, `S.lastGlobal`, `S.sinceGlobal`, `S.reports`
- **Schalter:** `aiReady()`; feste Grenzen 4 Themen / 1–60 Tage / 3 bzw. 7 Tage
- **Hängt zusammen mit:** Vorgezogen-Bremse (nächste Runde wächst nicht), Sync (früherer Termin gewinnt bei Gleichstand), Selbsteinschätzung (`sinceGlobal`)
- **Test:** `tools/pruefen/durchlauf.mjs` („Gesamtanalyse: nur vorziehen, Abstand bleibt“)
- **Codes:** E-1007-56, E-1009-7, E-1008-13, S-1012-105

### Schwächen vorziehen (Schwächen-Vorzug)
- **Was:** Nennt die KI in freien Antworten (Schreibaufgabe, Dialog, freies Schreiben, Rollenspiel) oder seit E-1202-3 in Übersetzung/Lücke eines anderen Themas ein gelerntes Thema seit dessen letzter Runde ≥ 2× (Treffer der letzten 14 Tage), ist es 2 Tage nach dem entscheidenden Treffer fällig; höchstens 3 Themen zugleich (Warteschlange). Nichts gespeichert: wird bei jedem Aufruf aus `S.weak` und `hist` nachgespielt und wirkt nur, wenn früher als `s.due` (`moved`). Nach der nächsten Runde zählen alte Treffer nicht mehr.
- **Wo:** `termine.js`: `weakPlan`, `weakPlanOn`, `topicDue`, `weakPlanText`, `WEAK_PLAN_N`, `WEAK_PLAN_DAYS`, `WEAK_PLAN_GAP`, `WEAK_PLAN_MAX`; `ki-pruefung.js`: `weakReport`, `weakCounts`, `WEAK_TAGS`
- **Daten:** `S.weak[{d,k,tid,g,aid,f,m,ei}]`, `S.topics[id].hist`, `S.settings.weakPlan`
- **Schalter:** `S.settings.weakPlan` (Einstellungen „Schwächen vorziehen“, Standard an), `WEAK_TAGS` (Code)
- **Hängt zusammen mit:** Fällige Themen (über `topicDue`), Tagesbudget (Vorrang nach Themen unter 80 %), Vorgezogen-Bremse, Kurzrunde, Höchstabstand (eigene Zählung `weakHits`), Bericht, Anzeige
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-20 kein Vorziehen bei nicht gewertetem Fehler; D-1014-47)
- **Codes:** E-1008-22, S-1008-16, E-1007-6, S-1014-20

### Kurzrunde zur schwachen Teilregel
- **Was:** Ist ein Thema wegen Schwächen vorgezogen und hat es eine schwache Teilregel (`weakStep`), wird die Wiederholung eine Kurzrunde: 8 Übungen der Teilregel (offene Fehler zuerst) + 2 aus dem Rest. Seit E-1203-3 (K-TE-7) wirkt sie nur auf den Termin: kein Rückfall (q ≥ 3), Ease/reps bleiben, `last`/`best` unverändert, Verlaufseintrag mit `kz: 1` (`S.active.short`, `SESSION.short`).
- **Wo:** `uebungen.js`: `reviewList`, `weakStep`, `STEP_SHORT_N`, `STEP_SHORT_MIX`, `STEP_WEAK_MIN`
- **Daten:** `S.errors`, `S.weak`, `S.exLog`
- **Schalter:** nur mit `S.settings.weakPlan` (über `weakPlan().moved`); nur Themen mit Lernschritten
- **Hängt zusammen mit:** Schwächen vorziehen (Auslöser), Selbsteinschätzung (Ergebnis zählt voll, K-TE-7)
- **Test:** `tools/pruefen/befunde.mjs` (D-1014-47/-50)
- **Codes:** D-1014-47, D-1014-50

### Fällige Themen
- **Was:** Fällig = Status learning, kein Wortschatz-Paket, `topicDue` ≤ Tagesende; nach Termin sortiert. Pflicht auf „Heute“ ist nur der Teil innerhalb des Tagesbudgets (`dueTopicsToday`), der Rest steht unter „Mehr üben“. Neue Themen: Limit `newTopicsPerDay` (1–3, Standard 2); bei Karten-Rückstand > `maxReviews` keine neuen Themen – nur ohne `grammarFirst`; seit E-1202-11 pausiert auch ein Themen-Rückstand neue Themen (mehr als `TOPIC_BACKLOG_X` = 2 Tagesbudgets fällig, `topicBacklog`; in beiden Apps, nicht bei Budget „alle“). Reihenfolge: Opi suomea due → vocab → check → err → wp → new → unlock; Deutsch-Trainer (`grammarFirst`) due → new → unlock → check → vocab → err → wp.
- **Wo:** `termine.js`: `dueTopics`, `dueWordPacks`, `dueTopicsToday`, `topicBacklog`, `TOPIC_BACKLOG_X`; `lernen.js`: `nextNewTopic`; `ansichten.js`: `renderToday`
- **Daten:** `S.topics[id].due`, `S.daily.newTopics`, `S.settings.newTopicsPerDay`, `S.settings.maxReviews`
- **Schalter:** `APP.features.grammarFirst` (DT an, Opi aus), `S.settings.newTopicsPerDay`, `S.settings.maxReviews`
- **Hängt zusammen mit:** Tagesbudget, Schwächen vorziehen (Termin-Overlay), alle Termin-Setzer (lesen `due`), Wortschatz-Pakete (getrennt als freiwillig)
- **Test:** `tools/pruefen/befunde.mjs` (D-1014-44 Pakete nicht Pflicht), `tools/simulation.mjs` (Zeitbudget)
- **Codes:** D-1014-43, D-1014-44, E-1007-59, E-1007-70

### Tagesbudget für Themen-Wiederholungen
- **Was:** Pflicht sind höchstens `topicBudget()` Wiederholungen am Tag (Einstellung „Themen-Wiederholungen pro Tag“ 1/2/3/4/alle, Standard `TOPIC_DAY_DEFAULT` = 2). Gezählt werden gewertete Runden bereits gelernter Themen (`S.daily.revTopics`). Auswahl nach `topicUrgency`: zuerst Themen unter 80 % (+ 2000), dann vom Schwächen-Vorzug geholte (+ 1000), dann die im Verhältnis zu ihrem Abstand am stärksten überfälligen. Der Rest bleibt fällig, steht als „Weitere Wiederholungen (n)“ unter „Mehr üben“ und rückt an den Folgetagen vor.
- **Wo:** `termine.js`: `topicBudget`, `topicUrgency`, `dueTopicsToday`, `TOPIC_DAY_DEFAULT`; `ansichten.js`: `renderToday`, `renderView`; `uebungen.js`: `rateTopic`; `verwaltung.js`: `renderSettings`; `daten.js`: `defaultState`, `migrate`; `abgleich.js`: `mergeStates`
- **Daten:** `S.settings.topicReviewsPerDay` (0 = alle), `S.daily.revTopics` (Tageswechsel 0; Abgleich am selben Tag Maximum)
- **Schalter:** `S.settings.topicReviewsPerDay` (Auswahl id „revtop“ in `start.js`)
- **Hängt zusammen mit:** Fällige Themen, Als Nächstes/Tagesplan (Bereich A), Schwächen vorziehen, Unter 80 %, Neue Themen pro Tag (pausiert bei Themen-Rückstand, E-1202-11), Wortschatz-Pakete und Freischalt-Runden (zählen nicht, K-TE-16 behoben)
- **Test:** `tools/pruefen/befunde.mjs` (E-1202-2: Reihenfolge, ausgeschöpft, „alle“), `tools/simulation.mjs` (Tagesbudget)
- **Codes:** E-1202-2

### Kürzere Wiederholung bei mehreren fälligen Themen
- **Was:** Eine Wiederholung hat 20 Übungen (`ROUND_N`); sind heute mindestens 2 Themen fällig, nur 15 (`ROUND_MANY`) – zusammen mit dem Tagesbudget gegen zu lange Lerntage (Simulation: Ø 41 statt 20 Minuten).
- **Wo:** `uebungen.js`: `reviewList`, `ROUND_N`, `ROUND_MANY`; `termine.js`: `dueTopics`
- **Daten:** –
- **Schalter:** `ROUND_MANY` (15)
- **Hängt zusammen mit:** Tagesbudget, Wiederholung (Bereich C)
- **Test:** keiner gezielt (Simulation)
- **Codes:** E-1202-2

### Gemischte Wiederholung (Terminwirkung)
- **Was:** 10 Übungen aus allen gelernten Themen (ab 2), max. 3 je Thema. Keine Selbsteinschätzung, kein `last`/`hist`. Thema mit ≥ 3 Übungen und ≤ 50 % → Termin spätestens in 3 Tagen; Rest unverändert. `S.mixDay` markiert „heute gemacht“. Ablauf: Bereich C.
- **Wo:** `uebungen.js`: `startMix`, `finishTopic`, `MIX_N`; `termine.js`: `pullTopics`
- **Daten:** `S.active.chk`, `S.topics[id].due/.ai.reason`, `S.mixDay`, `S.mixLog`
- **Schalter:** –
- **Hängt zusammen mit:** Vorgezogen-Bremse (nächste Runde wächst nicht), Langzeit-Check (zählt nicht als „geübt“), Sync (Vorziehen gewinnt bei Gleichstand)
- **Test:** `tools/pruefen/durchlauf.mjs` („Gemischte Runde: schwaches Thema wird vorgezogen“)
- **Codes:** E-1007-16, E-1007-61

### Langzeit-Check (Terminwirkung)
- **Was:** Fällig alle 28 Tage, wenn Themen (ohne Pakete) seit ≥ 30 Tagen keine Themenrunde hatten; bis zu 6 solche Themen, je 3 Übungen. Thema mit ≥ 2 Übungen und ≤ 69 % → spätestens morgen fällig; sonst keine Wirkung (auch kein Hinausschieben).
- **Wo:** `uebungen.js`: `checkTopics`, `checkDue`, `startCheck`, `finishCheck`, `lastPracticed`, `CHECK_DAYS`, `CHECK_EVERY`; `termine.js`: `pullTopics`
- **Daten:** `S.longCheck`, `S.checkLog`, `S.topics[id].due/.ai.reason`
- **Schalter:** `CHECK_DAYS` (30), `CHECK_EVERY` (28)
- **Hängt zusammen mit:** Vorgezogen-Bremse, Fällige Themen, Tagesplan
- **Test:** `tools/pruefen/durchlauf.mjs` („Langzeit-Check: Termine falsch“)
- **Codes:** E-1007-17, S-1014-8, E-1007-61

### Freischalt-Runde (Terminwirkung)
- **Was:** Für gelernte Themen mit `last` < 80 % jederzeit: gewertet wie eine Wiederholung (voll planwirksam, auch vor dem Termin; nicht als „vorgezogen“ erkannt, rechnet mit `gone`). < 80 % zählt `unlockFails` hoch (ab 3 „STOCKT“). Zählt ins Tagesbudget. Ablauf: Bereich A.
- **Wo:** `uebungen.js`: `startSession` (mode „unlock“), `rateTopic`, `UNLOCK_MAX`; `ansichten.js`: `blockingReq`, `renderTopic`
- **Daten:** `S.topics[id].unlockFails`, alles aus Selbsteinschätzung
- **Schalter:** `UNLOCK_MAX` (25)
- **Hängt zusammen mit:** Themenabstand nach Plan, Freischaltung, SM-2 (jeder Fehlversuch < 60 % = Rückfall, K-TE-4)
- **Test:** `tools/pruefen/durchlauf.mjs` (STOCKT)
- **Codes:** E-1007-62, E-1008-4

### Runden ohne Planwirkung (Extra, Lernschritt, Fehler-Training, KI-Übungen)
- **Was:** `isFree`-Modi (extra, errors, gen, mix, check, step) zeigen keine Selbsteinschätzung und ändern `due/interval/last` nicht; der Lernschritt setzt nur `st/std`. Indirekt wirken sie über `S.weak` (Schwächen-Vorzug, 30-Tage-Deckel) und (mix/check) über `pullTopics`.
- **Wo:** `uebungen.js`: `isFree`, `stepFinish`, `startSession`
- **Daten:** `S.topics[id].st/.std`
- **Schalter:** –
- **Hängt zusammen mit:** Schwächen vorziehen (freie Antworten in Extra-Runden erzeugen Treffer), gemischte Runde/Langzeit-Check
- **Test:** `tools/pruefen/durchlauf.mjs` (Extra-Üben, Lernschritte)
- **Codes:** S-1014-1, D-1022-16

### Erstes Lernen eines Themas
- **Was:** Die Abschlussrunde (mode „learn“) macht das Thema zu „learning“; erster Abstand 1 Tag (Gut/Schwer/Nochmal) bzw. 3 Tage (Einfach). Eine erste Runde unter 60 % ist kein Rückfall: Ease und Fehlschläge bleiben (Regel a, wie `learnDay` bei Vokabeln), `lapseIv` wird nicht gesetzt.
- **Wo:** `uebungen.js`: `startSession`, `rateTopic`, `LEARN_MAX`; `termine.js`: `topicBase`
- **Daten:** `S.topics[id].status/.ease/.lapses`, `S.daily.newTopics`
- **Schalter:** `S.settings.newTopicsPerDay`
- **Hängt zusammen mit:** Selbsteinschätzung, Fällige Themen (Tageslimit neue Themen)
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** E-1008-1, E-1202-9

### Termin der Wortschatz-Pakete
- **Was:** „Wörter übernehmen“ setzt Status learning und den ersten Übungstermin auf ⌈Wörter / neue Wörter pro Tag⌉ + 2 Tage; danach wie ein Thema bewertet, aber nur freiwillig unter „Mehr üben“ (nicht in `dueTopics`).
- **Wo:** `lernen.js`: `wordPackTake`; `termine.js`: `dueWordPacks`
- **Daten:** `S.topics[id].due/.ai.reason`, `S.daily.newPacks`
- **Schalter:** `S.settings.newCardsPerDay`
- **Hängt zusammen mit:** Fällige Themen und Langzeit-Check (ausgenommen), Tagesbudget (Paket-Runden zählen nicht)
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-12, D-1014-44)
- **Codes:** S-1014-12, D-1014-44

### Thema zurücksetzen (Planteil) → a-lernpfad.md
Plan geleert (`due` null, Ease 2,5, `hist` leer, Status new); `S.resets[id]` hält ältere Stände anderer Geräte fern. Alte `S.weak`-Treffer zählen weiter (K-TE-13). Beschreibung: a-lernpfad.md „Thema zurücksetzen“.

### Fortschritt löschen (Planteil) → f-daten.md
Alles auf Standard, `S.wiped` verwirft beim Abgleich ältere Stände. Beschreibung: f-daten.md „Fortschritt löschen und Rückgängig“.

### Abgleich der Thementermine (Sync)
- **Was:** Je Thema gewinnt der Stand mit der jüngeren Runde (`topicAct` = neuestes `hist.d`) bzw. ein entsperrter; Verläufe werden vereinigt, `best` = Maximum, Lernschritt = weiterer. Bei gleicher letzter Runde und gleichem Status gilt der **frühere** Termin (samt `ai`), damit Vorziehen nie verloren geht. `aiIv`, `interval`, Ease, `lapseIv` kommen vom Gewinner.
- **Wo:** `abgleich.js`: `mergeStates`, `topicAct`, `applyResets`, `applyWipe`
- **Daten:** `S.topics`
- **Schalter:** –
- **Hängt zusammen mit:** alle Termin-Setzer; KI-Termin (Verlängerung kann bei Gleichstand verloren gehen, K-TE-11)
- **Test:** `tools/pruefen/durchlauf.mjs` („Abgleich: vorgezogener Termin geht verloren“), `tools/pruefen/sync.mjs`
- **Codes:** S-1012-124

### Termin-Anzeige
- **Was:** Termine werden überall über `topicDue` (mit Schwächen-Overlay) angezeigt: Vorschau unter den Bewertungsknöpfen (`topicBase(...).days`), Themenseite, Themenliste, Fortschritt, 7-Tage-Vorschau, Bericht/Lernstand für die KI.
- **Wo:** `ansichten.js`: `renderTopic`, `topicBadge`, `reqHint`; `ueberblick.js`: `forecast`; `verwaltung.js`: `renderProgress`; `ki-auswertung.js`: `progressSummary`, `activityLine`
- **Daten:** `S.topics[id].due`, abgeleitet `weakPlan()`
- **Schalter:** –
- **Hängt zusammen mit:** Schwächen vorziehen
- **Test:** keiner (nur indirekt über Durchlauf)
- **Codes:** –

## Knotenpunkte (B – Termine)

**Thementermin (`S.topics[id].due`, wirksam: `topicDue`)** – Reihenfolge laut Kopf von `termine.js`, wer später kommt, gewinnt:
1. **Bewertung** nach einer gewerteten Runde (`rateTopic` → `topicRate` → `topicBase`): Ergebnis begrenzt q (< 60 % → ≤ 2, < 80 % → ≤ 3); Ausgangsabstand `gone` (vorzeitig) bzw. `interval`; `sm2Next`; dann a) erste Lernrunde < 60 % kein Rückfall, b) Wachstumsbremse × `TOPIC_GROW`, c) unter 80 % kürzer (`LOW_MAX`), d) Wiederlernen (`RELEARN_SHARE`), e) vorgezogen → ≤ iv, f) `topicCap` 60/30, g) `blockCap` 7, h) zweite Runde am selben Tag bzw. Kurzrunde: Ease/reps/lapses/`lapseIv` bleiben, am selben Tag bleibt der Abstand (schlechter → kürzer; E-1203-3) → `s.interval`, `s.due`, `aiIv` gelöscht.
2. **KI-Rundenauswertung** (`topicAiDays`): innerhalb `topicIvMax` (unter 80 % und vorgezogen nur verkürzen) und `blockCap`; setzt nur `due` und `aiIv`, der Abstand des Plans bleibt.
3. **Vorziehen ohne Bewertung** (früherer Termin gewinnt, Abstand bleibt): Gesamtanalyse `applyReschedule` (1–60 Tage, ≤ 4 Themen), gemischte Runde `pullTopics` (≤ 50 %, ≥ 3 Übungen → ≤ 3 Tage), Langzeit-Check `pullTopics` (≤ 69 %, ≥ 2 Übungen → ≤ 1 Tag), Schwächen-Vorzug `weakPlan` (nicht gespeichert, wirkt beim Lesen über `topicDue`).
4. **Tagesbudget** (`dueTopicsToday`): verändert keinen Termin, wählt nur, welche fälligen Themen heute Pflicht sind (dringendste zuerst); der Rest bleibt fällig.
5. **Außerhalb von termine.js:** Abgleich `mergeStates` (jüngere Runde gewinnt ganz, bei Gleichstand der frühere Termin), beim Laden `capTopicIntervals` (nur `interval` > 60), Zurücksetzen/Rückgängig/Löschen ersetzen alles.
**Wer gewinnt:** die letzte Bewertung setzt den Termin neu (KI nach Plan, innerhalb der Grenzen); bis zur nächsten Bewertung gewinnt der früheste Vorzieh-Termin; die nächste Bewertung bremst das Wachstum, wenn sie vorgezogen war (außer KI-Verkürzung, Freischalt-Runde).

**Abstand und Ease (`interval`, `ease`, `reps`, `lapses`, `lapseIv`)** – nur `topicRate` über `topicBase`/`sm2Next`; daneben `capTopicIntervals` (nur `interval`), Zurücksetzen, Sync (Gewinner-Stand). KI, Gesamtanalyse, mix, check, Schwächen-Vorzug ändern ihn nie direkt – aber ein früherer Termin macht die nächste Runde „early“ und verkleinert den nächsten Abstand über `gone`.

**Rundenergebnis des Themas (`last`, `best`, `hist`)** – gesetzt von allen gewerteten Runden (Lernen, Wiederholung inkl. Kurzrunde, Freischalt-Runde, Paket-Übungen), nicht von mix/check/extra/step/errors/gen. Gelesen von Freischaltung (`prereqMet`, `refreshUnlocks`), `blockCap`, `topicUrgency` (unter 80 % zuerst), Freischalt-Knopf, `genWeak`/`genUnlockedFor`, `weakPlan` (jede Runde setzt die Treffer zurück), Langzeit-Check (`lastPracticed`), Sync (`topicAct`). Gewinner: die letzte gewertete Runde.

**Tageszähler der Themen** – `S.daily.newTopics` (erste Runde) gegen `newTopicsPerDay`, `S.daily.revTopics` (jede weitere gewertete Runde) gegen `topicBudget()`; beide am Tageswechsel 0, im Abgleich Maximum. Ein Themen-Rückstand bremst neue Themen nicht.

## Konflikte und Lücken (B – Termine)

- **K-TE-1 (hoch) – ✔ behoben (E-1202-2):** Keine Tages-/Zeitbremse für fällige Themen (alle fälligen Pflicht, je 20 Übungen; Simulation Ø 41 statt 20 Minuten). Jetzt: Tagesbudget `dueTopicsToday` (Standard 2, dringendste zuerst, Rest an Folgetagen) und 15 Übungen bei ≥ 2 fälligen Themen. Offen bleibt nur, dass ein Themen-Rückstand neue Themen nicht pausiert (K-TE-17).
- **K-TE-2 (hoch) – ✔ behoben (E-1202-1):** 60–79 % ließ den Abstand wachsen (× 1,2, KI bis 2 × Plan). Jetzt Regel c (halber Abstand, 2–7 Tage) und KI-Grenze ≤ Plan.
- **K-TE-3 (mittel) – ✔ behoben (E-1202-1):** Nach einem Rückfall brauchte ein Thema rund 6 Runden bis zum alten Abstand (1, 1, 3, 7, 16, 37, 60). Jetzt merkt `lapseIv` den alten Abstand, die erste sichere Runde springt auf 20 % davon.
- **K-TE-4 (mittel) – ✔ behoben (E-1203-3):** Zweite (und weitere) Runde am selben Tag: `topicBase` Regel h – Ease, reps, lapses, `lapseIv` bleiben, der Abstand bleibt (ein schlechteres Ergebnis verkürzt ihn). Das Tagesbudget zählt ohnehin nur Pflicht-Wiederholungen (K-TE-16).
- **K-TE-5 (mittel) – ✔ behoben (E-1202-1):** Die KI-Rundenauswertung hebelte „vorgezogen ⇒ höchstens gleich“ aus (bis 2 × Plan). Jetzt bekommt `topicIvMax` `pulled` und begrenzt auf den Plan.
- **K-TE-6 (mittel) – ✔ behoben (E-1202-9):** „Schwächen vorziehen“ aus wirkte nicht auf den 30-Tage-Deckel. Jetzt prüft `topicCap` `weakPlanOn()`.
- **K-TE-7 (mittel) – ✔ behoben (E-1203-3):** Die Kurzrunde wirkt nur auf den Termin (`topicBase` mit `short`: q ≥ 3, Ease/reps bleiben; `rateTopic` setzt `last`/`best` nicht, `hist` mit `kz`).
- **K-TE-8 (niedrig):** Asymmetrie KI-Termin: verkürzt die KI, ist die nächste Runde „early, nicht vorgezogen“ und `sm2Next` rechnet mit `gone` ≈ `aiIv` weiter – die Kürzung wird dauerhaft; eine Verlängerung wird nicht übernommen (`interval` bleibt). Widerspricht „Abstand des Plans bleibt“. `termine.js:topicBase/topicPulled`. Fix: entscheiden; ggf. bei `aiIv < interval` mit `interval` statt `gone` rechnen.
- **K-TE-9 (niedrig) – ✔ behoben (E-1202-9):** Erste Lernrunde < 60 % zählte als Rückfall (lapses 1, Ease 2,3). Jetzt Regel a in `topicBase`.
- **K-TE-10 (niedrig):** Die Selbsteinschätzung wird gedeckelt, gespeichert (`hist.r`) und der KI gemeldet wird aber der angeklickte Knopf („Einfach“ bei 70 %). `uebungen.js:rateTopic`, `ki-auswertung.js:aiSessionReview`. Fix: wirksame Stufe speichern und senden.
- **K-TE-11 (niedrig, unsicher):** Sync „früherer Termin gilt“ bei gleicher letzter Runde unterscheidet nicht zwischen Vorziehen und veraltetem Zwischenstand: wird der Stand vor dem KI-Termin hochgeladen und verlängert die KI, setzt der Abgleich den kürzeren Plan-Termin zurück; `aiIv` wird nicht mitgenommen. `daten.js:mergeStates`. Fix: Zeitpunkt der Terminsetzung speichern; bei Gleichstand gewinnt der jüngere, außer er ist ein reines Vorziehen.
- **K-TE-12 (niedrig):** `capTopicIntervals` kappt nur bei `interval` > 60; alte KI-Termine (früher bis 180 Tage) mit `interval` ≤ 60 bleiben weiter entfernt. `termine.js:capTopicIntervals`. Fix: zusätzlich `due` > letzte Runde + `topicCap` kappen.
- **K-TE-13 (niedrig):** Nach „Thema zurücksetzen“ zählen alte `S.weak`-Treffer weiter für `topicCap` (30 statt 60 Tage); `weakHits` kennt `S.resets` nicht. `termine.js:weakHits`. Fix: Treffer vor `S.resets[id].at` nicht zählen.
- **K-TE-14 (niedrig) – Text ✔ behoben (E-1202-9), Rest offen:** Der Abschlusstext der gemischten Runde sagte „Ändert deine Themenpläne nicht“ (jetzt korrigiert; der Kommentar über `MIX_N` sagt es noch). Offen: das Vorziehen greift fast nie – `minN` 3 bei höchstens 3 Übungen je Thema → nur wenn ein Thema genau 3 Übungen bekam und höchstens 1 richtig war. `uebungen.js:finishTopic`, `termine.js:pullTopics`. Fix: `minN` 2 oder Grenze relativ.
- **K-TE-15 (niedrig, unsicher ob gewollt):** Überfällige Themen bekommen keine Verspätung angerechnet (`topicBase` ruft `sm2Next` ohne `late`), vorgezogene dagegen die kürzere Pause. `termine.js:topicBase`. Fix: bei q ≥ 4 `late` wie bei Vokabeln (durch Wachstumsbremse gedeckelt).
- **K-TE-16 (niedrig) ✔ behoben (E-1202-2, nur `review`-Runden ohne Wortpaket zählen):** `S.daily.revTopics` zählt jede gewertete Runde eines gelernten Themas – auch freiwillige Übungen eines Wortschatz-Pakets (die `dueTopics` gar nicht als Pflicht führt) und Freischalt-Runden. Szenario DT: Aurora übt morgens ein Paket und macht eine Freischalt-Runde → „Heute“ zeigt keine fällige Wiederholung mehr. `uebungen.js:rateTopic`. Fix: nur Runden mit mode „review“ von Nicht-Paket-Themen zählen.
- **K-TE-17 (mittel) – ✔ behoben (E-1202-11):** `topicBacklog`: warten mehr als 2 Tagesbudgets an fälligen Themen, bietet „Heute“ kein neues Thema an („Erst den Rückstand abbauen“). Die Simulation schätzt mit einem Zeitmodell (`TIME_MODEL`: 30 s je Übung, 8 s je Karte, 5 min Theorie) die Pflicht-Minuten je Morgen und meldet einen 7 Tage wachsenden Rückstand.
