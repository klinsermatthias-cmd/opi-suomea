# E – Vokabeln, Wörterbuch, Wortschatz und Hören

Teil des Funktionsverzeichnisses – Index und Regeln: `docs/funktionen.md`.

App-Unterschiede vorab (aus beiden `js/app.js`): Opi suomea `features: {placement:false, grammarFirst:false}`, keine `target.keys`, kein `vocabName` (→ „Vokabeln“), kein `ownForms`; Deutsch-Trainer `features: {placement:true, grammarFirst:true, noTopicWords:true}`, `target.keys ["ä","ö","ü","ß"]`, `vocabName "Wörter"`, `ownRule`+`ownForms`, `tts "de-AT"`. Sprachmodul `SP` (`sprache.js`): nur `SPRACHEN.de` hat `wordClass`, `wordGroups`, `vocabForms`, `vocabRule`, `caseMatters`; nur `SPRACHEN.fi` hat `derive`, `number`, `place`, `neg`.

### Vokabelkarten (Karten-IDs, beide Richtungen)
- **Was:** Je Wort zwei unabhängige SM-2-Karten: `<themenId>-<i>` (Lernsprache → Basissprache) und `<themenId>-<i>-r` (umgekehrt); eigene Wörter `own-<n>`/`own-<n>-r`. Neue `-r`-Karte übernimmt den Stand einer schon gelernten Vorwärtskarte (Umstieg Okt. 2026).
- **Wo:** `lernen.js`: `newCard`, `ensureCardPair`, `addCards`, `wordBases`, `cardParse`, `cardWord`, `cardDir`, `sibling`, `DIRL`; `daten.js`: `DIR_FWD`, `DIR_REV`, `migrate` (legt Karten gelernter Themen an); `uebungen.js`: `rateTopic` (Karten nach der ersten Runde)
- **Daten:** `S.cards[id] = {ease, interval, reps, lapses, due, isNew, last, …}`
- **Schalter:** `APP.features.noTopicWords` (DT an: `addCards` legt für Grammatikthemen keine Karten an, nur Wortpakete) über `topicWords`
- **Hängt zusammen mit:** alle Kartenfunktionen; „＋ Merken“ legt Paare für DT-Themenwörter an; eigene Wörter
- **Test:** `tools/pruefen/durchlauf.mjs` („Vokabeln in zwei getrennten Richtungen“, „Umstieg“); `sprachen.mjs` (alter DT-Stand)
- **Codes:** D-1020-48

### Wiederholungsplan der Karten (SM-2 mit Lernschritten)
- **Was:** Nochmal/Schwer/Gut/Einfach = q 1/3/4/5. Vergessen → Abstand 0, Ease −0,2 (min. 1,3); Schritte 1/1/3 bzw. 2/4/7 Tage, danach × 1,2 / Ease / Ease × 1,3, Verspätung angerechnet (Gut halb, Einfach ganz), Gut hebt Ease +0,05 bis 2,5, max. 365 Tage. Lernschritt (neu, heute gelernt oder heute vergessen): weiteres „Nochmal“ zählt nicht erneut, „Schwer“ = gleich nochmal (Karte an Position 3, reps/Ease bleiben), ein zweites Gut am selben Tag verlängert nicht.
- **Wo:** `lernen.js`: `sm2Next`, `MAX_IV`, `lateDays`, `ivLabel`; `vokabeln.js`: `rateCard`, `learnStep`; `daten.js`: `RATINGS`, `RQ`
- **Daten:** `c.ease/interval/reps/lapses/due/last`, `c.learnDay`, `c.lapseDay`, `S.stats.reviews`
- **Schalter:** `MAX_IV`
- **Hängt zusammen mit:** Tageslimits (zählt `S.daily`), „Nochmal“ (`c.ag`), Problemwörter (`leechTick`), Zurück (Schnappschuss davor), Anzeige unter den Knöpfen (`flipCard` rechnet `sm2Next` vor)
- **Test:** `durchlauf.mjs` („Lernregeln dynamisch“, „Lernschritte: mehrfaches Nochmal“)
- **Codes:** E-1007-58, E-1007-74, E-1008-10

### Eine Richtung je Wort und Tag
- **Was:** Fällig ist eine Karte nur, wenn die Gegenrichtung heute noch nicht wiederholt wurde; jede Runde enthält je Wort höchstens eine Karte. Neue Gegenrichtung frühestens am Tag nach der ersten Richtung.
- **Wo:** `lernen.js`: `siblingSeenToday`, `onePerWord`, `newRevIds`, `dueCards`
- **Daten:** `c.last` der Gegenrichtung
- **Schalter:** –
- **Hängt zusammen mit:** „Nochmal“ (überstimmt die Regel), Wörterlernen eines Themas (ignoriert sie: beide Richtungen am selben Tag)
- **Test:** `durchlauf.mjs` („Geschwister: am selben Tag nur eine Richtung“)
- **Codes:** –

### Tageslimit neue Wörter
- **Was:** „Neue Wörter pro Tag“ (5–50, Standard 10) gilt für Vorwärtskarten; die Gegenrichtungen haben ein eigenes, gleich hohes Limit. Auch Themenwörter (Wörter lernen) und Extra-Neue zählen mit; „Kenne ich schon“ nicht. Wörter eines noch nicht begonnenen Themas mit Themenwörtern kommen nicht als neue Karten; die Gegenrichtung der Themenwörter kommt nach dem Wörterlernen ab dem Folgetag als normale neue Karte (E-1207-44). Ist das Limit erreicht, gibt es am selben Tag kein zweites neues Thema mit neuen Wörtern (`newTopicCapped`).
- **Wo:** `lernen.js`: `newCardsAvail`, `newFwdIds`, `newRevIds`, `topicVocabPending`; `vokabeln.js`: `rateCard`; `verwaltung.js`: Einstellung `newper`; `start.js`: change-Listener
- **Daten:** `S.daily.newCards`, `S.daily.newRev`, `S.settings.newCardsPerDay`; Tageswechsel in `daten.js` setzt `S.daily` zurück
- **Schalter:** `S.settings.newCardsPerDay`; `APP.features.noTopicWords` (gemerkte Themenwörter sofort in die normale Runde)
- **Hängt zusammen mit:** Wortpakete (Tempo = dieses Limit), Zusätzlich lernen (über das Limit hinaus), Wörterlernen eines Themas (verbraucht das Limit)
- **Test:** `durchlauf.mjs` (Tageslimit, `newCardsAvail`); `tools/simulation.mjs`
- **Codes:** E-1007-59, E-1008-10, E-1207-44

### Tageslimit Wiederholungen und Rückstand
- **Was:** Höchstens `maxReviews` Wiederholungen pro Tag (50/100/150/200/300/0 = ohne, Standard 150); der Rückstand wird nach relativer Überfälligkeit sortiert (Verspätung / eigener Abstand) und verteilt. Ist mehr fällig als das Limit, startet „Heute“ kein neues Thema (nicht mit `grammarFirst`).
- **Wo:** `lernen.js`: `reviewLimitLeft`, `dueToday`, `dueCards`; `ansichten.js`: `backlog` in der Heute-Ansicht; `vokabeln.js`: `rateCard` (zählt je Runde einmal je Karte, `se.revSeen`)
- **Daten:** `S.daily.rev`, `S.settings.maxReviews`
- **Schalter:** `S.settings.maxReviews`; `APP.features.grammarFirst` (DT: Rückstand blockiert keine Themen)
- **Hängt zusammen mit:** „Nochmal“ (außerhalb des Limits), Heute/„Als Nächstes“, Themen-Freigabe pro Tag
- **Test:** `durchlauf.mjs` („Tageslimit für Wiederholungen: Rückstand wird verteilt“); `befunde.mjs` (grammarFirst)
- **Codes:** E-1007-59, D-1014-44

### „Nochmal“ (sofort wieder fällig)
- **Was:** „Nochmal“ setzt `c.ag` = heute; die Karte kommt in der Runde ans Ende und bei jedem neuen Start (Vokabeln oder „Zusätzlich“) zuerst – außerhalb des Tageslimits und trotz Gegenrichtungs-Regel –, bis sie mit Schwer/Gut/Einfach bewertet wird.
- **Wo:** `lernen.js`: `againToday`, `dueCards`, `dueToday`; `vokabeln.js`: `rateCard`, `startVocab`, `startExtraVocab`
- **Daten:** `c.ag`
- **Schalter:** –
- **Hängt zusammen mit:** Extra-Üben und Problemwörter setzen `ag` ebenfalls (Bewertung dort mit `practiceRate`), Tageslimit
- **Test:** `durchlauf.mjs` („Nochmal (D-1019-9)“)
- **Codes:** D-1019-9

### Vokabelrunde starten (Tab Vokabeln / Heute)
- **Was:** Runde = offene „Nochmal“-Karten, dann fällige (nach Limit), dann neue; je Wort eine Karte. Heute zeigt „Als Nächstes: Vokabeln“ (Opi an 2. Stelle, DT nach der Grammatik) und eine Zeile im Tagesplan (DT „freiwillig“, nicht Pflicht).
- **Wo:** `vokabeln.js`: `startVocab`, `renderVocab`, `finishVocab`; `ansichten.js`: Kandidat `vocab` und Tagesplan in der Heute-Ansicht
- **Daten:** `SESSION = {kind:"vocab", queue, done, again, shown, hist, revSeen}`
- **Schalter:** `APP.features.grammarFirst` (Reihenfolge, `opt` im Tagesplan); `APP.vocabName` (DT „Wörter“)
- **Hängt zusammen mit:** Tageslimits, Lernserie (`bumpStreak` am Rundenende, nur einmal je Runde: `se.counted`)
- **Test:** `durchlauf.mjs` (Vokabeln); `befunde.mjs` (D-1014-43/-44)
- **Codes:** D-1014-43, D-1025-21

### Vokabeltrainer-Ansicht (Karte, Eingabe, Aufdecken)
- **Was:** Vorderseite mit Frage, Wort (Rückwärtskarte ohne Lösungsverrat: Klammern/„: …“ mit Lösungsanfang → „(…)“), optionaler Eingabe; Aufdecken zeigt Lösung, Formen, Vergleich der Eingabe (falsche Buchstaben markiert) und „❓ Frag …“. Die Eingabe ist nur Rückmeldung – bewertet wird immer selbst (4 Knöpfe mit nächstem Termin bzw. „gleich nochmal“). Akzeptiert: ganze Angabe, Teile nach `, / ;`, „(auch: …)“, bei DT-Nomen auch Einzahl allein. Die Rückseite zeigt einen Beispielsatz aus den Übungen (`tr`/`ord`, sonst Lückensatz) des eigenen bzw. eines laufenden Themas, Wort fett und antippbar; Zuordnung nur sicher (Grundform, Wörterbuch-Eintrag mit `card`/`base`, nie geratene Endung oder KI-Glosse), Wendungen nur als ganze Folge, ein Satz nur aus der Wendung zählt nicht (E-1207-5).
- **Wo:** `vokabeln.js`: `renderCard`, `flipCard`, `exampleSentence`, `exampleHTML`, `EXSENT`, `charDiff`, `closest`, `targetAcc`; `lernen.js`: `promptNoSpoiler`; `einstufung.js`: `charKeys`; `bewertung.js`: `localCheck`
- **Daten:** `SESSION.dir`, `SESSION.typed`
- **Schalter:** `S.settings.autoplay` (Wort vorlesen); `APP.target.keys` (DT Sonderzeichen-Tasten bei Richtung → Lernsprache); `SP.charNote`, `SP.vocabForms`
- **Hängt zusammen mit:** KI-Vokabelbewertung, Wortkarten-Felder, Sprachausgabe
- **Test:** `durchlauf.mjs` („Rückwärts-Karte verrät die Lösung nicht“, „eigene Eingabe bleibt nach dem Aufdecken sichtbar“, `charDiff`); `befunde.mjs` (E-1207-5 Beispielsatz)
- **Codes:** E-1008-57, S-1013-9, E-1207-5

### KI-Vokabelbewertung und anerkannte Antworten (va:…)
- **Was:** Passt die Eingabe lokal nicht, prüft die KI die Bedeutung (DT: Nomen nur mit Artikel); Ergebnis im Speicher gecacht. Als richtig gewertete Alternativen merkt die App je Karte (max. 300) und erkennt sie künftig ohne KI („vorläufig“); Tippfehler-Treffer werden nicht gemerkt, sondern als Ausrutscher gezählt. Bericht listet ungeprüfte als `va:<Karte>:<Antwort>`; Claudes Urteil aus `lektionen/ki-pruefung.json` bestätigt oder verwirft (verworfene: genau diese Antwort ohne KI falsch, bis 5 weitere im KI-Auftrag). ⚑ verwirft eine gemerkte Antwort.
- **Wo:** `vokabeln.js`: `vocabJudge`, `VOC_AI`, `vocAltAdd`, `vocAltFor`, `vocAltValid`, `vocAltFlag`, `vocAltRejected`, `vocAltKey`, `mergeVocAlt`, `vocAltReportSection`, `VOCALT_MAX`; `ki-auswertung.js`: `loadGenVerdicts`; `start.js`: Aktion `aiflag`; `verwaltung.js`: Bericht
- **Daten:** `S.vocAlt[] = {d, id, a, aid, x?, xu?, v?}`; KI-Protokoll Art `vokabel`; `S.slips` (Tippfehler)
- **Schalter:** `SP.vocabRule` (nur DT), `aiReady()`
- **Hängt zusammen mit:** Abgleich (`mergeStates` → `mergeVocAlt`), Ausrutscher-Liste, Bericht
- **Test:** `tools/pruefen/befunde.mjs` (E-1008-59, E-1009-6, E-1009-21)
- **Codes:** E-1008-59, E-1009-6, E-1009-21, D-1025-17

### Tasten im Vokabeltrainer
- **Was:** Leertaste und Enter decken auf, 1–4 bewerten (Nochmal/Schwer/Gut/Einfach); nicht in Eingabefeldern, nicht mit Strg/Cmd/Alt. Ziffer sichtbar im Knopf nur bei Maus/Tastatur (`pointer: fine`). Enter im Hörtraining: prüfen bzw. weiter.
- **Wo:** `start.js`: keydown-Listener (anonym); `vokabeln.js`: `flipCard` (`kbd.rkey`)
- **Daten:** –
- **Schalter:** –
- **Hängt zusammen mit:** Vokabeltrainer-Ansicht, Hörtraining
- **Test:** `durchlauf.mjs` („Leertaste deckt auf, Taste 3 = Gut, nicht im Eingabefeld“)
- **Codes:** –

### Zurück (letzte Bewertung ändern)
- **Was:** Vor jeder Bewertung und jedem „Kenne ich schon“ ein Schnappschuss (Karte, ggf. Gegenrichtung, `S.daily.newCards/newRev/rev`, `revSeen`, `stats.reviews`, Warteschlange, Zähler, `seen`); „↶ Zurück“ stellt ihn her und zeigt die Karte aufgedeckt – mehrfach, auch nach Rundenende („Letzte Bewertung ändern“). Setzt `vocabDone` des Themas zurück.
- **Wo:** `vokabeln.js`: `rateCard`, `knownCard`, `undoCard`, `VOCAB_DONE`, `finishVocab`
- **Daten:** `SESSION.hist`; schreibt `S.cards`, `S.daily`, `S.stats.reviews`, `S.topics[id].vocabDone`
- **Schalter:** –
- **Hängt zusammen mit:** Tageslimits, Wörterlernen eines Themas, Lernserie (wird nicht doppelt gezählt)
- **Test:** `durchlauf.mjs` („Vokabeln ↶ Zurück“); `befunde.mjs` (S-1014-21)
- **Codes:** D-1025-21

### „Kenne ich schon“
- **Was:** Neues Wort (Knopf vor dem Aufdecken oder in der Wortliste): beide noch neuen Richtungen `reps 2`, Abstand 60 Tage, `tv`, `kn`; zählt nicht gegen das Tageslimit; Bericht nennt Anzahl und davon später vergessen.
- **Wo:** `vokabeln.js`: `markKnown`, `knownCard`, `knownWord`, `knownSummary`, `KNOWN_DAYS`; `ki-auswertung.js`: `progressSummary`
- **Daten:** `c.kn`, `c.tv`
- **Schalter:** `KNOWN_DAYS`
- **Hängt zusammen mit:** Wörterlernen eines Themas (gilt als gewusst), Zurück, Bericht
- **Test:** `befunde.mjs` (S-1014-21)
- **Codes:** S-1014-21

### Neues Thema: erst die Wörter (nur Opi)
- **Was:** Bei neuem Thema mit Themenwörtern sind die Übungen erst frei, wenn jede Vorwärtskarte (Lern→Basis, gemischt) einmal mit Schwer/Gut/Einfach bewertet wurde; die Gegenrichtung kommt ab dem Folgetag über `newRevIds` mit Tageslimit (E-1207-44); Pause/Weiterlernen möglich; „Wörter kenne ich schon“ überspringt (`vocabDone "skip"`). Gesperrte Themen mit ≥ 3 gescheiterten Freischaltversuchen einer Voraussetzung: „Wörter vorab lernen“.
- **Wo:** `vokabeln.js`: `topicVocabIds`, `topicVocabFwd`, `topicWords`, `vocabReady`, `topicVocabProgress`, `startTopicVocab`, `finishVocab`; `lernen.js`: `topicVocabPending`; `start.js`: Aktionen `tvocab`, `tvskip`, `prevocab`; `ansichten.js`: Themenseite (Schritt-Leiste)
- **Daten:** `c.tv`, `S.topics[id].vocabDone` (Zeit oder `"skip"`)
- **Schalter:** `APP.features.noTopicWords` (DT: Schritt entfällt, `vocabReady` immer wahr, keine Wortliste unter der Theorie)
- **Hängt zusammen mit:** Tageslimit neue Wörter (verbraucht es), Freischaltung, Abgleich (`mergeStates` behält `vocabDone`), Zurück
- **Test:** `befunde.mjs` (Themenwörter, D-1020-48); `durchlauf.mjs` (Abbrechen/Weiterlernen, Zurücksetzen); `simulation.mjs` (`vocabReady`)
- **Codes:** E-1007-71, E-1008-1, E-1008-10, D-1020-48, E-1207-44

### Zusätzlich Vokabeln lernen / Extra-Üben
- **Was:** Anzahl = `extraCards` (5–50, Standard 10). Reihenfolge: offene „Nochmal“-Karten (normale Bewertung) → neue Wörter über das Tageslimit (normale Bewertung) → gelernte Wörter extra üben (zuerst heute noch nicht extra geübte). Extra-Üben wirkt vorsichtig (`practiceRate`, nur erste Antwort je Karte): Nochmal = Vergessen, morgen fällig – wie in `rateCard` höchstens einmal am Tag (`c.lapseDay`, E-1031-1); Schwer = halbe Restzeit, Ease bleibt; Gut/Einfach = normale Wiederholung bei Fälligkeit ≤ 2 Tage, sonst Pause × Ease (Einfach × 1,3) nur wenn später; am selben Tag keine Verlängerung. Schild „heute schon N× geübt“.
- **Wo:** `vokabeln.js`: `startExtraVocab`, `extraNewCards`, `extraVocabText`, `allPracticedToday`, `learnedCardIds`, `practiceRate`, `practiceDue`, `rateCard` (Zweig `extra === "practice"`); `ansichten.js`: Zeile in „Mehr üben“
- **Daten:** `c.xp`, `c.xpd`, `c.xpn`, `c.ag`, `c.lapseDay`, `S.settings.extraCards`, `SESSION.extra`, `SESSION.seen`
- **Schalter:** `S.settings.extraCards`
- **Hängt zusammen mit:** „Nochmal“ (setzt `ag`), Problemwörter (gleiche Bewertung), Tageslimit neue Wörter (Extra-Neue zählen mit)
- **Test:** `durchlauf.mjs` („Zusätzliche Vokabeln“, „Extra-Üben wirkt auf den Plan“, „Keine Dauerschleife“, „Extra-Üben: heute schon wiederholt“); `befunde.mjs` (E-1031-1, `lapseDay`)
- **Codes:** E-1007-60, D-1019-9

### Problemwörter (⚠) und „Problemwörter üben“
- **Was:** Karte mit ≥ 2× vergessen oder Ease < 2,0 ist Problemwort, bis sie seit dem letzten Vergessen an 3 verschiedenen Tagen richtig gewusst wurde (jede Antwort zählt, auch Extra-Üben; einmal pro Tag). „Problemwörter üben“: bis `extraCards` Karten, je Wort eine Richtung (heute noch nicht gezählte zuerst), Bewertung wie Extra-Üben.
- **Wo:** `lernen.js`: `isLeech`, `leechTick`, `leechProgress`, `weakCards`, `LEECH_OK`; `wortschatz.js`: `leechMark`, `startLeech`, `vocabExtrasHTML`; `ki-auswertung.js`: `progressSummary` („Schwierige Wörter“)
- **Daten:** `c.lk`, `c.lkd`, `c.lapses`, `c.ease`
- **Schalter:** `LEECH_OK`, `S.settings.extraCards`
- **Hängt zusammen mit:** SM-2 (lapses/Ease), Vokabelhilfe (senkt Ease), Extra-Üben, Bericht
- **Test:** `durchlauf.mjs` (E-1007-22, „Problemwörter üben und Paare zuordnen“)
- **Codes:** E-1007-22

### Kartenstatus
- **Was:** neu · frisch (Abstand < 4 Tage) · gefestigt (4–20) · sicher (ab 21); Anzeige je Richtung mit nächstem Termin; „Wörter gelernt“ zählt Wörter mit mindestens einer gelernten Karte.
- **Wo:** `lernen.js`: `cardState`, `STATE_L`, `STATE_LEGEND`, `learnedWords`, `masteredTopics`; `ki-auswertung.js`: `progressSummary`
- **Daten:** `c.interval`, `c.isNew`
- **Schalter:** –
- **Hängt zusammen mit:** Wortliste, eigene Wörter, Bericht (VOKABELN je Richtung)
- **Test:** keiner (indirekt `durchlauf.mjs` Ansichten)
- **Codes:** –

### Tab Vokabeln und Wortliste „Alle Wörter“
- **Was:** Kopf „N fällig, M neu“ mit Rückstand-Hinweis, Karten für Problemwörter, Paare, drei Hörübungen, eigene Wörter; die vollständige Liste der Themenwörter (Stand je Richtung, ⚠, „Kenne ich schon“) erst auf Knopfdruck.
- **Wo:** `vokabeln.js`: `renderVocab`; `wortschatz.js`: `vocabExtrasHTML`, `ownCardHTML`; `start.js`: Aktion `allwords`
- **Daten:** `CUR.allWords` (nicht gespeichert)
- **Schalter:** `APP.vocabName`
- **Hängt zusammen mit:** alle Vokabel-Features
- **Test:** `durchlauf.mjs` (Ansichten)
- **Codes:** E-1007-72

### Wortkarten-Felder (wa, k, s, g, f) und Verbformen unter dem Wort
- **Was:** Optionales 3. Element einer Vokabel `{wa, k, s, g, f}`: Chip „Wortart · k“ (rot bei „unregelmäßig“), Stammformen `s` (hat/ist fett), Gebrauch `g`, Formzeilen `f` – ≥ 2 Zeilen „Zeit: ich … · du …“ mit gleichen Personen werden eine Tabelle (nicht vorgelesen), sonst Zeilen. Auf der Karte Lern→Basis sofort, umgekehrt nach dem Aufdecken; zählt nie zur Antwort.
- **Wo:** `vokabeln.js`: `vocabClass`, `vocabFormsHTML`, `vocabFormsTable`; `sprache.js`: `SPRACHEN.de.wordClass`; `lernen.js`: `decorateTheory` (überspringt `.vforms`)
- **Daten:** `t.v[i][2]` in `lektionen.json`; eigene Wörter nur `{f}`
- **Schalter:** `SP.wordClass` (nur DT: Nomen am Artikel, Verb an `f`); Opi nur mit explizitem `wa`
- **Hängt zusammen mit:** Wörterbuch (Formzeilen/`s` werden antippbar), eigene Wörter (`APP.ownForms`), Wortliste
- **Test:** `sprachen.mjs` (`vocabFormsHTML`)
- **Codes:** E-1013-4, D-1020-29

### Wortliste eines Themas nach Wortart
- **Was:** Wortliste unter der Theorie, gegliedert nach `SP.wordGroups` (Nomen, Verben, Adjektive … „Weitere Wörter“), Kurzform ohne Formen; ohne Wortarten flache Tabelle.
- **Wo:** `vokabeln.js`: `vocabListHTML`; `ansichten.js`: Themenseite
- **Daten:** `t.v`
- **Schalter:** `SP.wordGroups`/`SP.wordGroupOther` (nur DT); `APP.features.noTopicWords` blendet die Liste auf der Themenseite aus (DT, außer Wortpakete)
- **Hängt zusammen mit:** Wortkarten-Felder
- **Test:** `befunde.mjs` (D-1020-48: keine Wortliste)
- **Codes:** D-1020-29, D-1020-48

### Wörter antippen (Wörterbuch)
- **Was:** Jedes Wort in Übungen/Feedback ist antippbar; Nachschlagen ohne KI in dieser Reihenfolge (erster Eintrag gewinnt): `GLOSS_EXTRA` → Kurswörter → DT-Einzelwort/Plural aus Nomenkarten (mit `card` = Kurskarte, für Merken, E-1031-1) → Formzeilen/Stammformen → eigene Wörter → Verneinungsformen (fi) → Tabellenformen; danach KI-Cache, Zahlen (fi), Endungs-Heuristik („vermutlich von“), Ortsnamen (fi), Teil einer Wendung. Wendungen aus mehreren Wörtern werden nur im passenden Satz gezeigt. Fenster mit Vorlesen.
- **Wo:** `woerterbuch.js`: `buildDict`, `gkey`, `glossPhrase`, `glossLocal`, `glossWords`, `glossQuoted`, `showGloss`, `closeGloss`; `sprache.js`: `SP.ends`, `SP.derive`, `SP.number`, `SP.place`, `SP.vocabForms`; `glossar.js` (beide Apps, gehört der App, E-1207-19): `GLOSS_EXTRA` (`{wort: {de, base?, note?}}`)
- **Daten:** `DICT`, `DICT_N`, `PHRASES` (im Speicher)
- **Schalter:** Sprachmodul je `APP.target.code`
- **Hängt zusammen mit:** KI-Nachschlagen, Merken, Vokabelhilfe, Inhaltsprüfung „jedes Wort ohne KI erklärbar“
- **Test:** `durchlauf.mjs` („Wörter antippen“); `sprachen.mjs`, `hilfen.mjs`, `inhalte.mjs`, `ki.mjs` (`glossLocal`/`buildDict`)
- **Codes:** S-1012-102, E-1013-4, D-1020-29, E-1031-1

### KI-Nachschlagen beim Antippen
- **Was:** Ohne lokalen Treffer fragt die KI Bedeutung, Grundform, Form im Satz (max. 200 Zeichen Kontext) und speichert sie dauerhaft; KI-Übungen legen „neue Wörter“ ebenfalls dort ab. Anzeige „Erklärt von …“ mit ⚑.
- **Wo:** `woerterbuch.js`: `showGloss`, `glossLocal`, `glossFlag`; `abgleich.js`: `mergeGloss`; `ki-ueben.js`: `practiceNew`
- **Daten:** `S.gloss[gkey] = {de, base, bf, note, aid, x, xt}`; ⚑ setzt `x` (wird nicht mehr gezeigt, nächstes Antippen fragt neu) über `glossFlag`; Abgleich `mergeGloss`: lokal gewinnt, bei gleicher `aid` die jüngere Markierung `xt` (E-1203-2); KI-Protokoll Art `wort`
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** Merken (`bf` als Grundform), Wörterbuch (Kurs hat Vorrang)
- **Test:** keiner (nur indirekt `glossLocal`)
- **Codes:** –

### ＋ Merken (angetipptes Wort übernehmen)
- **Was:** Wort, das weder im Kurs noch unter den eigenen Wörtern steht → eigenes Wort (Grundform `bf`) mit zwei Karten, später von `ownEnrich` geprüft. DT: Wort aus der Wortliste eines Themas ohne Wortkarten → genau diese Kurskarte (mit Formen) wird angelegt und kommt in die normale Runde; auch für angetippte Einzelwörter/Plurale von Nomenkarten („Markt“ → „der Markt, die Märkte“ über `card` aus `buildDict`, E-1031-1).
- **Wo:** `woerterbuch.js`: `glossMerkHTML`, `glossMerk`, `GLOSS_MERK`; `wortschatz.js`: `ownInCourse`, `ownHave`; `start.js`: Aktion `glossmerk`
- **Daten:** `S.own`, `S.cards`
- **Schalter:** `APP.features.noTopicWords` (Kurskarte statt eigenes Wort)
- **Hängt zusammen mit:** eigene Wörter, `ownEnrich`, Tageslimit neue Wörter, Wörterbuch (`DICT` neu)
- **Test:** `befunde.mjs` (D-1014-45, D-1020-48); `sprachen.mjs` (K-VO-1, angetipptes Nomen)
- **Codes:** D-1014-45, D-1020-48, E-1031-1

### Vokabelhilfe (💡 bei Übersetzungen in die Lernsprache)
- **Was:** Zeigt alphabetisch die Grundformen der Wörter der Musterlösung aus dem Kurswortschatz (aktuelles Thema hat Vorrang; mehrwortige Wendungen zuerst; fi: Verneinung als „ei (Verb)“, unregelmäßige Formen → Grundform); nicht angeboten, wenn sie die Lösung verraten würde. Übung zählt normal, Vermerk „Mit Vokabelhilfe gelöst“; je Wort einmal am Tag: Basis→Lern-Karte halbe Restzeit, Abstand halbiert, Ease −0,15.
- **Wo:** `woerterbuch.js`: `vocabIndex`, `vocabHint`, `vhintPenalty`, `showVocabHint`; `formate.js`: Link in der Übersetzungsübung; `uebungen.js`: Auswertung „Mit Vokabelhilfe gelöst“; `ki-auswertung.js`: `progressSummary`
- **Daten:** `S.vhelp[]` (max. 60), `c.hintd`, `SESSION.hint`
- **Schalter:** `SP.neg`, `SP.irregular`, `SP.sort`
- **Hängt zusammen mit:** Kartenplan (Termin/Ease), Problemwörter (Ease < 2,0), Bericht
- **Test:** `durchlauf.mjs` („Vokabelhilfe bei Übersetzungen ins Finnische“)
- **Codes:** –

### Eigene Wörter
- **Was:** Wörter von Hand anlegen/ändern/löschen (Pflicht: beide Felder, keine Dublette), optional „✨ … fragen“ (KI ergänzt/prüft, liefert bei DT Formzeilen); je Wort zwei Karten `own-<n>`, Löschen nur als `del` (Karten entfernt). Liste mit Stand je Richtung und ⚠.
- **Wo:** `wortschatz.js`: `ownWord`, `ownKeys`, `addOwnCards`, `mergeOwn`, `ownSave`, `ownDelete`, `ownForm`, `ownAsk`, `ownF`, `ownRuleText`, `ownFormsJSON`, `ownCardHTML`, `OWN`; `start.js`: Aktionen `ownsave`, `owndel`, `ownedit`, `ownai`
- **Daten:** `S.own[n] = {fi, de, f?, c?, d, u, del?}`; Abgleich: je Wort höheres `u`
- **Schalter:** `APP.ownRule` (beide, verschieden), `APP.ownForms` (nur DT)
- **Hängt zusammen mit:** Karten/Tageslimit (neue Karten am Ende von `wordBases`), Wörterbuch, Merken, `ownEnrich`, Bericht
- **Test:** `durchlauf.mjs` („Eigene Wörter: anlegen, ändern, löschen, Karten, Antippen, Zusammenführen, Bericht“); `sync.mjs`
- **Codes:** S-1014-50

### Schnell hinzufügen (mehrere Wörter)
- **Was:** Bis 20 Wörter (Komma/Zeile, beliebige Sprache) → KI liefert Paare (+ Formen in DT) → Liste zum Abhaken/Ändern, Hinweis „kommt schon im Kurs vor“ bzw. „hast du schon“ (nicht anhakbar). „Geprüft“ und Formen nur, wenn das Wort unverändert blieb.
- **Wo:** `wortschatz.js`: `ownSplit`, `ownBulk`, `ownBulkPrompt`, `ownBulkWords`, `ownBulkRows`, `ownBulkHTML`, `ownBulkList`, `ownBulkSave`, `ownBulkClear`, `OWN_BULK_MAX`
- **Daten:** `OWN_BULK` (im Speicher) → `S.own`
- **Schalter:** `aiReady()` (ohne KI ausgeblendet), `APP.ownRule`/`APP.ownForms`
- **Hängt zusammen mit:** eigene Wörter, `ownEnrich`
- **Test:** `befunde.mjs` (`ownSplit`, S-1014-50/-51)
- **Codes:** S-1013-49, S-1014-50

### Eigene Wörter nachträglich prüfen (ownEnrich) und Prüfung im Bericht
- **Was:** Beim Start (nach dem ersten Abgleich) und beim Rendern prüft die KI bis 20 ungeprüfte eigene Wörter (aus Merken, von Hand ohne KI, Altbestand) und schreibt `fi/de/f` (fi nur ohne Dublette), `c: 1`; nur wenn das Wort seither unverändert ist, die KI genauso viele Zeilen liefert und die Zeile zum Wort passt (`ownRowFits`: Eingabe-Echo bzw. Grundform enthält das Wort, norm-Vergleich; sonst bleibt es ungeprüft, E-1031-1); frühestens alle 30 min. Bericht „EIGENE WÖRTER“ mit „(ungeprüft)“ für Claude.
- **Wo:** `wortschatz.js`: `ownEnrich`, `ownRowFits`, `OWN_ENRICH_AT`, `ownReport`; `sync.js` (`startupPull`)/`ansichten.js`: Aufrufe; `verwaltung.js`: Bericht
- **Daten:** `S.own[n].c`, `S.own[n].u`
- **Schalter:** `STARTUP_SYNCED`, `aiReady()`
- **Hängt zusammen mit:** Merken, eigene Wörter (überschreibt Felder), Abgleich (`u` = jetzt gewinnt)
- **Test:** `befunde.mjs` (S-1014-50/-51, E-1031-1)
- **Codes:** S-1014-50, S-1014-51, E-1031-1

### Paare zuordnen
- **Was:** Spiel mit 5 gelernten Wörtern (eindeutiges Wort und Bedeutung, mind. 3), ändert den Lernplan nicht; Zeit und Fehlgriffe am Ende; zählt für die Lernserie.
- **Wo:** `wortschatz.js`: `pairWords`, `startPairs`, `renderPairs`, `pickPair`, `vocabExtrasHTML`
- **Daten:** `SESSION = {kind:"pairs", …}`
- **Schalter:** `S.settings.autoplay` (Lernwort vorlesen)
- **Hängt zusammen mit:** Lernserie (`bumpStreak`)
- **Test:** `durchlauf.mjs` („Problemwörter üben und Paare zuordnen“)
- **Codes:** –

### Wortpakete übernehmen
- **Was:** Thema mit `wort: true`: „Wörter übernehmen“ setzt es auf `learning`, legt alle Karten an (Tempo = Tageslimit neue Wörter), erster Termin = ⌈Wörter/Tageslimit⌉ + 2 Tage; nächstes Paket erst, wenn alle Wörter des vorigen eingeführt sind, höchstens eines pro Tag; fällige Paket-Übungen freiwillig unter „Mehr üben“.
- **Wo:** `lernen.js`: `isWordPack`, `wordPackOpen`, `nextWordPack`, `wordPackTake`; `termine.js`: `dueWordPacks`, `dueTopics`; `start.js`: Aktion `wordpack`
- **Daten:** `S.topics[id].status/due/ai`, `S.daily.newPacks`
- **Schalter:** `t.wort` (Inhalt); Pakete gibt es derzeit nur im DT (w01–w06)
- **Hängt zusammen mit:** Tageslimit neue Wörter, Karten (`topicWords` immer wahr für Pakete), Themen-Tagesbudget (bewertete Paket-Übungen zählen mit, K-TE-16)
- **Test:** `befunde.mjs` (S-1014-12); `simulation.mjs`
- **Codes:** S-1014-12, D-1014-24, D-1014-44

### Hörtraining: Wörter diktieren
- **Was:** 10 gelernte Wörter (je Wort eine Karte) vorlesen, Schreibweise in der Lernsprache lokal prüfen (`targetAcc`), „Weiß ich nicht“; ändert den Lernplan nicht. Ab 3 gelernten Wörtern.
- **Wo:** `vokabeln.js`: `startListen`, `renderListen`, `checkListen`, `listenAdd`
- **Daten:** `S.listen[devId] = {w:[Versuche, richtig], s, d?}`
- **Schalter:** ohne Stimme ausgegraut (`HAS_TTS`, `FI_VOICE`)
- **Hängt zusammen mit:** Sprachausgabe, Bericht (`roundsLine`), Lernserie
- **Test:** `durchlauf.mjs` (Hörtraining)
- **Codes:** E-1007-31, E-1007-75

### Hörverstehen: Sätze verstehen
- **Was:** 8 Sätze aus Übungen (`tr`, `ord`, ohne `aus`) laufender Themen (mind. 2 Wörter, ab 3 Sätzen) hören, Bedeutung in der Basissprache schreiben; lokal, sonst KI prüft die Bedeutung (Eingabe als Daten, `JSON.stringify`). KI nicht erreichbar: Hinweis und Selbstbewertung „Ich werte es als richtig“ (wie `showOffline`, E-1031-1).
- **Wo:** `vokabeln.js`: `listenSentences`, `startListenS`, `renderListenS`, `checkListenS`, `listenSelfOk`
- **Daten:** `S.listen[devId].s`; KI-Protokoll Art `hoeren`
- **Schalter:** wie Hörtraining; `aiReady()`
- **Hängt zusammen mit:** Wörter antippen (Lösung antippbar), Sprachausgabe
- **Test:** `durchlauf.mjs` (`startListenS`/`checkListenS`); `befunde.mjs` (E-1031-1, KI-Ausfall)
- **Codes:** E-1031-1

### Satzdiktat
- **Was:** Gleiche Sätze, aber in der Lernsprache aufschreiben; nur lokal geprüft (Satzzeichen/Groß egal, Tippfehler tolerant), keine KI; „Text zeigen“.
- **Wo:** `vokabeln.js`: `startListenS(true)`, `renderListenS`, `checkListenS`
- **Daten:** `S.listen[devId].d`
- **Schalter:** `APP.target.keys` (DT Sonderzeichen)
- **Hängt zusammen mit:** Hörverstehen, Bericht
- **Test:** `durchlauf.mjs` (`startListenS`)
- **Codes:** S-1013-19

### Hörmodus bei Lesetexten
- **Was:** Bei `les`-Übungen mit Stimme „🎧 Erst nur hören“: Text ausblenden und vorlesen, „Nochmal hören“/„Text zeigen“; nach dem Prüfen immer sichtbar.
- **Wo:** `formate.js`: `lesHear`, `lesShow`, `lesMark`; `start.js`: Aktionen `leshear`, `lesshow`
- **Daten:** –
- **Schalter:** nur mit `FI_VOICE`
- **Hängt zusammen mit:** Sprachausgabe
- **Test:** keiner (unsicher; nicht gefunden)
- **Codes:** –

### Sprachausgabe (speechSynthesis)
- **Was:** Vorlesen in `APP.target.tts` (Opi fi-FI, DT de-AT); Stimme: gewählte (gerätelokal) → exakte Sprache → Hauptvariante (de-DE/fi-FI) → erste der Lernsprache. Entfernt `(Pl|Sg|ugs|auch: …)`, `→`, `/`, `___`; Tempo 0,9 bzw. 0,65 (langsam). Fehlt die Stimme: Hinweis höchstens einmal am Tag; Theorie-Tabellen bekommen Vorlese-Knöpfe (erste Spalte, `sayall`, `nosay`), `<i>` antippbar.
- **Wo:** `lernen.js`: `HAS_TTS`, `FI_VOICE`, `targetVoices`, `pickVoice`, `speak`, `spk`, `sayClean`, `decorateTheory`, `voiceStatus`; `verwaltung.js`: Stimmen-Auswahl `voicesel`, Schalter; `start.js`: `say`, `toggleauto`, `toggleslow`
- **Daten:** `CFG.voice`, `CFG.voiceWarnDay` (localStorage `<APP.id>-config`); `S.settings.autoplay` (Standard an), `S.settings.slow`
- **Schalter:** `APP.target.tts`, `APP.target.sample`
- **Hängt zusammen mit:** Vokabelkarten (autoplay), Hörübungen, Paare, Hörmodus, Wörterbuch-Fenster
- **Test:** `befunde.mjs` (E-1008-62 Stimme wählen); `durchlauf.mjs` (Vorlese-Knöpfe E-1008-51); `sprachen.mjs` (`sayClean`, `decorateTheory`)
- **Codes:** E-1007-75, E-1008-51, E-1008-62, S-1013-22

### Vokabeln im Bericht
- **Was:** VOKABELN (Wörter, gelernt, „Kenne ich schon“, je Richtung frisch/gefestigt/sicher/Problemwörter), „Schwierige Wörter“ (15), VOKABELHILFE (Wörter nach Häufigkeit), Hörtraining je Art, EIGENE WÖRTER, VOKABEL-ANTWORTEN ZUR PRÜFUNG; Einstellungen (neue Wörter/Tag, Extra-Karten).
- **Wo:** `ki-auswertung.js`: `progressSummary`, `roundsLine`; `vokabeln.js`: `knownSummary`, `vocAltReportSection`; `wortschatz.js`: `ownReport`; `verwaltung.js`: Berichtsaufbau
- **Daten:** `S.cards`, `S.vhelp`, `S.listen`, `S.own`, `S.vocAlt`
- **Schalter:** –
- **Hängt zusammen mit:** alle obigen
- **Test:** `befunde.mjs` (vocAlt-Abschnitt, Eigene Wörter)
- **Codes:** E-1007-31, E-1008-59, S-1014-51

## Knotenpunkte (E – Vokabeln)

- **Kartenplan `c.due/interval/ease/reps/lapses`:** `ensureCardPair` (Anlage, `-r` übernimmt Vorwärtsstand) → `rateCard` mit `sm2Next` + Lernschritt-Korrekturen → `practiceRate` (Extra-Üben, Problemwörter) → `markKnown` (60 Tage) → `vhintPenalty` (halbe Restzeit, Ease −0,15) → `undoCard` (stellt Schnappschuss her) → `mergeStates` (Karte mit größerem `c.last` gewinnt komplett). Gewinner: der letzte lokale Schreiber; beim Abgleich die Fassung mit der jüngeren Änderung `cardMod` (`last`, `xp`, `mt`; E-1203-2).
- **Tageszähler `S.daily.newCards/newRev/rev/newPacks`:** `rateCard` (neu → newCards bzw. newRev, auch Themenwörter und Extra-Neue; Wiederholung → rev einmal je Runde) → `knownCard` (zählt nicht) → `wordPackTake` (newPacks) → `undoCard` (setzt zurück) → Tageswechsel in `daten.js` (Neuanlage). Gelesen von `newCardsAvail`, `reviewLimitLeft`, `nextWordPack`.
- **„Nochmal“-Merker `c.ag`:** `rateCard` normal (setzt bei q<3, löscht bei q≥3) und Zweig Extra/Problemwörter (setzt/löscht ohne `last`) → `dueCards`/`dueToday`/`startVocab`/`startExtraVocab` (zuerst, außerhalb Limit, trotz Geschwisterregel) → `undoCard` → `mergeStates`. Gewinner: letzte Bewertung lokal.
- **Problemwort-Status `isLeech`:** `sm2Next` (lapses, Ease) → `practiceRate` (q<3 = Vergessen) → `vhintPenalty` (Ease) → `leechTick` (`lk`, jede Antwort, einmal pro Tag) → `markKnown`. Gelesen von `weakCards` → `startLeech`, `leechMark`, Bericht. Gewinner: `lk ≥ 3` hebt ⚠ auf, bis zum nächsten Vergessen.
- **Übungsfreigabe eines neuen Themas `vocabDone`/`c.tv`:** `startTopicVocab` (leere Liste → sofort fertig) → `rateCard` (tv nur in dieser Runde) → `knownCard` (tv) → `finishVocab` (setzt `vocabDone`) → `tvskip` („skip“) → `undoCard` (null) → `mergeStates` (übernimmt vorhandenes `vocabDone`). `noTopicWords` überstimmt alles (`vocabReady` immer wahr). Gewinner: gesetztes `vocabDone`.
- **Neue Karten in der normalen Runde:** `addCards` (erste Runde, Laden), `wordPackTake`, `glossMerk`, `addOwnCards` → `topicVocabPending` filtert Themenwörter mit offenem Wörterlernen → `newFwdIds`/`newRevIds` → `newCardsAvail` (Limit) bzw. `extraNewCards` (ohne Limit).
- **Wörterbuch `DICT` (glossLocal):** `GLOSS_EXTRA` > Kurswörter (`t.v`) > `SP.vocabForms` > Formzeilen `f`/`s` > eigene Wörter (nur `fi`) > `SP.derive` > Tabellenformen; dann `S.gloss` > `SP.number` > `SP.ends` > `SP.place` > Wendung. Erster Eintrag gewinnt; `S.gloss` kann den Kurs nie überstimmen.
- **Eigene Wörter `S.own`:** `ownSave`/`ownAsk`, `ownBulkSave`, `glossMerk`, `ownEnrich` (überschreibt fi/de/f, `c:1`, `u`=jetzt), `ownDelete` (`del`) → `addOwnCards` (Karten an/weg) → `mergeOwn` (höheres `u` gewinnt, auch Löschung).
- **Stimme `FI_VOICE`:** `CFG.voice` > exakt `APP.target.tts` > Hauptvariante > erste Stimme; `pickVoice` bei Start, `onvoiceschanged` und Auswahl.

## Konflikte und Lücken (E – Vokabeln)

- **K-VO-1 (hoch, nur DT) – ✔ behoben (E-1031-1):** `buildDict` gibt den `SP.vocabForms`-Einträgen `card` (die Kurskarte) mit, `glossMerkHTML` nimmt sie zuerst; Test `sprachen.mjs`. Früher: „＋ Merken“ übernimmt bei angetippten Nomen nicht die Kurskarte, sondern legt ein eigenes Wort ohne Artikel an. Szenario: DT-Übung enthält „Markt“, Karte heißt „der Markt, die Märkte“; `buildDict` legt „markt“ über `SP.vocabForms` ohne `base` an → `glossMerkHTML` nimmt `fi = "Markt"` → `ownInCourse` vergleicht `gkey` der ganzen Karte („der markt, die märkte“) und findet nichts → `S.own` bekommt „Markt = market“ (später von `ownEnrich` zu „der Markt, die Märkte“ – Dublette der Kurskarte), die Kurskarte selbst ist per Merken nie erreichbar. Gilt für fast alle DT-Nomen (Kernweg von D-1020-48). Der Test in `befunde.mjs` übergibt den ganzen Kartentext und sieht das nicht. `woerterbuch.js:glossMerkHTML`, `buildDict`; `wortschatz.js:ownInCourse`. Fix: `vocabForms`-Einträgen `base: w[0]` mitgeben bzw. `ownInCourse` auch über `SP.vocabForms` vergleichen.
- **K-VO-2 (mittel) – ✔ behoben (E-1031-1):** `practiceRate` setzt bei q<3 `c.lapseDay` und zählt wie `rateCard` höchstens ein Vergessen am Tag; Test `befunde.mjs`. Früher: „Nochmal“ beim Extra-Üben/Problemwörter-Üben kann am selben Tag doppelt als Vergessen zählen. `practiceRate` (q<3) zählt `lapses+1`, Ease −0,2, setzt aber kein `c.lapseDay`; der Extra-Zweig in `rateCard` setzt `c.ag`. Bricht man die Runde ab, bevor die Karte gewusst wurde, kommt sie als fällig in die normale Runde bzw. in „Zusätzlich“ (normale Bewertung) – ein weiteres „Nochmal“ dort zählt erneut (`lapses+1`, Ease −0,2), entgegen E-1007-58; außerdem zählt sie gegen `maxReviews`. `vokabeln.js:practiceRate`, `rateCard`. Fix: in `practiceRate` bei q<3 `c.lapseDay = todayKey()` setzen.
- **K-VO-3 (mittel) – ✔ behoben (E-1203-2):** Kartenänderungen ohne `c.last` (Vokabelhilfe `vhintPenalty`, Folgeantworten beim Extra-Üben, „↶ Zurück“ `undoCard`) setzen jetzt `c.mt`; `mergeStates` vergleicht `cardMod` = max(`last`, `xp`, `mt`).
- **K-VO-4 (mittel) – ✔ behoben (E-1203-2):** ⚑ (`aiflag`) markiert auch die Wort-Erklärung mit derselben `aid` (`glossFlag`: `x`, `xt`); `glossLocal` zeigt sie nicht mehr, das nächste Antippen fragt neu; `mergeGloss` behält die jüngere Markierung. Offen: kein eigener Berichtsabschnitt (das KI-Protokoll mit ⚑ steht schon im Bericht).
- **K-VO-5 (niedrig):** Pausiertes Wörterlernen eines Themas: Karten mit „Nochmal“ (`ag`, nicht mehr `isNew`) erscheinen in der normalen Runde (`dueCards`); dort richtig beantwortet setzt `rateCard` kein `c.tv` (nur bei `se.topicVocab`), sie zählen also nicht für die Freigabe und kommen im Wörterlernen erneut. `vokabeln.js:rateCard`; `lernen.js:dueCards`. Fix: `tv` setzen, wenn das Thema noch Wörterlernen hat und q ≥ 3.
- **K-VO-6 (niedrig):** `S.daily.rev` zählt „Nochmal“-Karten in jeder neuen Runde erneut (`se.revSeen` gilt nur je Runde), obwohl sie laut D-1019-9 „schon mitgezählt“ sind → das Wiederholungslimit ist nach mehreren kurzen Runden früher erschöpft. `vokabeln.js:rateCard`. Fix: gezählte Karten-IDs je Tag in `S.daily` merken.
- **K-VO-7 (niedrig, unsicher ob gewollt):** Vokabelhilfe senkt die Ease der Basis→Lern-Karte je Tag um 0,15; nach 4 Tagen (2,5 → 1,9) gilt die Karte als Problemwort (⚠, Ease < 2,0), ohne je vergessen worden zu sein; „Gut“ erholt nur +0,05. `woerterbuch.js:vhintPenalty`; `lernen.js:isLeech`. Fix: Ease-Abzug kleiner oder Untergrenze 2,0 für die Hilfe.
- **K-VO-8 (niedrig):** Eigene Wörter sind im Wörterbuch nur mit dem ganzen `fi` eingetragen: keine DT-Nomen-Einzelformen (`SP.vocabForms`) und keine Formzeilen `f` (DT `ownForms`). Angetipptes „Markt“ bei eigenem „der Markt, die Märkte“ wird nicht gefunden, und `ownHave` (Vergleich ganzer `fi`) lässt „Merken“ eine Dublette anlegen. `woerterbuch.js:buildDict`; `wortschatz.js:ownHave`. Fix: eigene Wörter in `buildDict` wie Kurskarten behandeln.
