# Funktionsverzeichnis der Lern-Engine (E-1202-8)

**Zweck:** Dieses Verzeichnis listet jede Funktion der App (im Sinne von Features) mit Ort im Code, Daten, Schaltern, Wechselwirkungen und Test. Es soll vor jeder Änderung zeigen, was sie berührt – vor allem die Knotenpunkte, an denen mehrere Features dieselbe Größe verändern, und die offenen Konflikte. Es gilt für beide Apps (Opi suomea und Deutsch-Trainer); Unterschiede stehen unten.

**Regel (verbindlich):** Jede neue oder geänderte Funktion ändert **im selben Commit** ihren Eintrag in `docs/funktionen/<bereich>.md`; neue Knotenpunkte und Konflikte (oder ein behobener Konflikt: „✔ behoben (Code)“, nie löschen) auch diesen Index. `tools/pruefen.mjs` (`statisch.mjs`) prüft, dass jeder Name in den **Wo:**-Zeilen im Code existiert, und warnt, wenn Engine-Code ohne Verzeichnis geändert wurde.

**So benutzt man es:** Feature- oder Funktionsnamen greppen (`grep -n "topicCap" docs/funktionen/*.md` bzw. Feature-Index unten), dann nur diesen Abschnitt der Bereichsdatei lesen (`offset/limit`). Vor Änderungen an Terminen, Runden, Sync oder KI zusätzlich die Knotenpunkte und Konflikte unten ansehen. Format je Feature: **Was / Wo / Daten / Schalter / Hängt zusammen mit / Test / Codes**; Abschnitte mit „→ datei“ verweisen auf den Bereich, der das Feature beschreibt.

## Bereiche

| Datei | Inhalt | Haupt-JS-Dateien |
|---|---|---|
| `docs/funktionen/a-lernpfad.md` | Themenliste, Lektionen laden, Freischaltung, Lernschritte, erstes Lernen, „Heute“, Themenseite, Zurücksetzen, Prüfmodus | `daten.js`, `abgleich.js`, `lernen.js`, `ansichten.js`, `uebungen.js` |
| `docs/funktionen/b-termine.md` | Wann ein Thema wiederkommt: SM-2, Regeln a–g, KI-Termin, Vorziehen, Tagesbudget | `termine.js`, `lernen.js` (`sm2Next`), `uebungen.js` (`rateTopic`) |
| `docs/funktionen/c-runden.md` | Rundenarten, Übungsauswahl, Formate, Bewertung, Fehlerliste, Übungsprotokoll | `uebungen.js`, `formate.js`, `bewertung.js`, `sprache.js` |
| `docs/funktionen/d-ki.md` | KI-Anbindung, KI-Prüfung, Protokoll, Schwächen, KI-Übungen, freies Üben, Einstufungstest | `ki.js`, `ki-pruefung.js`, `ki-auswertung.js`, `ki-ueben.js`, `einstufung.js` |
| `docs/funktionen/e-vokabeln.md` | Vokabelkarten, Tageslimits, Wörterbuch, eigene Wörter, Hörübungen, Sprachausgabe | `vokabeln.js`, `lernen.js`, `woerterbuch.js`, `wortschatz.js` |
| `docs/funktionen/f-daten.md` | Lernstand, Speichern, Cloud-Sync, Sicherungen, Bericht, Einstellungen, Oberfläche, Workflows, Werkzeuge | `daten.js`, `abgleich.js`, `sync.js`, `verwaltung.js`, `start.js`, `verlauf.js`, `sw.js`, `tools/` |

## Feature-Index
„b → f“ = in b nur Verweis, beschrieben in f.

#### a – Lernpfad, Themen und Tagesablauf (`docs/funktionen/a-lernpfad.md`)

| Feature | Bereich | Hauptfunktionen |
|---|---|---|
| Grundthemen im Code (BASE_TOPICS) | a | `BASE_TOPICS`, `rebuildTopics` |
| Lektionen aus dem Repository laden | a | `loadRepoLessons`, `loadRepoCache` |
| Lektionspaket von Hand einspielen | a | `importPack`, `packUpdateOk`, `trimRepoPacks` |
| Themenliste zusammenbauen | a | `rebuildTopics`, `packOk`, `packSize` |
| Ausgeblendete Übungen (`aus: true`, Platzhalter) | a | `slimPack`, `topicPool` |
| Unterthemen: Reihenfolge und Nummer | a | `subParent`, `orderTopics`, `topicNum` |
| Themenstatus und Neuanlage | a | `migrate`, `defaultState`, `refreshUnlocks` |
| Freischaltung (req) | a | `prereqMet`, `refreshUnlocks`, `rateTopic` |
| Voraussetzungen anzeigen | a | `reqInfo`, `reqOpenText`, `reqHint` |
| Freischalt-Runde „Zeigen, dass ich es kann“ | a | `startSession`, `unlock` |
| Freischalt-Runde auf „Heute“ | a | `blockingReq`, `renderToday`, `unlock` |
| Schwache Voraussetzung kommt bald wieder | a | `blockCap`, `topicBase`, `topicAiDays` |
| Wörter vorab lernen (gesperrtes Thema) | a | `renderTopic`, `prevocab` |
| Neues Thema: Themenseite und Schritt-Leiste | a | `renderTopic`, `genTopicCard` |
| Wörter zuerst („Wörter lernen“) | a | `vocabReady`, `topicVocabIds` |
| Ohne Themenwörter (noTopicWords) | a | `topicWords`, `vocabReady`, `addCards` |
| Lernschritte | a | `topicSteps`, `stepNow`, `stepTheory` |
| Ersatzübung im Lernschritt | a | `stepSwap`, `record`, `showFb` |
| Schritt nochmal üben | a | `finishTopic`, `stepFinish` |
| Erstes Lernen / Abschlussrunde | a | `startSession`, `startPicked`, `topicPool` |
| Regel ansehen („Open Book“) | a | `peekAllowed`, `peekOn`, `peekHTML` |
| Wortschatz-Pakete | a | `isWordPack`, `wordPackOpen`, `nextWordPack` |
| Grammatik zuerst (grammarFirst) | a | `renderToday`, `order`, `backlog` |
| Heute: „Als Nächstes“ | a | `renderToday`, `cand`, `order` |
| Tageslimit neue Themen und Rückstand-Sperre | a | `renderToday`, `capped`, `backlog`, `newTopicCapped` |
| Heute: Tagesplan | a | `renderToday`, `plan`, `must` |
| Heute: Mehr üben | a | `renderToday`, `dueTopicsToday`, `learningTopics` |
| Heute: Kopf, Hinweise, Lehrer-Notiz und Nebenwirkungen | a | `renderToday`, `greeting` |
| Pausierte Runde | a | `guardActive`, `endActive`, `openSession` |
| Themenliste | a | `renderTopics`, `topicBadge`, `reqOpenText` |
| Themenseite (gelerntes Thema) | a | `renderTopic`, `startSession`, `review` |
| Thema zurücksetzen (und rückgängig) | a | `doResetTopic`, `resetTopic` |
| Prüfmodus | a | `pruefOn`, `pruefPreviewHTML`, `renderTopic` |
| Grammatik-Übersicht | a | `renderGrammar`, `renderView`, `grammar` |
| Lernkalender und Vorschau | a | `logDay`, `capDays`, `seedDays` |

#### b – Termine und Wiederholung der Themen (`docs/funktionen/b-termine.md`)

| Feature | Bereich | Hauptfunktionen |
|---|---|---|
| SM-2-Kern (Abstand, Ease, Wiederholungen, Rückfälle) | b | `sm2Next`, `MAX_IV` |
| Selbsteinschätzung nach der Runde | b | `rateTopic`, `finishTopic`, `topicRate` |
| Themenabstand nach Plan | b | `topicBase`, `topicRate`, `rateTopic` |
| Unter 80 %: kürzer statt länger | b | `topicBase`, `topicIvMax`, `LOW_MAX` |
| Wiederlernen nach Rückfall | b | `topicBase`, `topicRate`, `RELEARN_SHARE` |
| Vorgezogen ⇒ Abstand wächst nicht | b | `topicPulled`, `topicBase`, `topicIvMax` |
| Höchstabstand für Themen (60 / 30 Tage) | b | `topicCap`, `weakHits`, `weakPlanOn` |
| Altstände begrenzen (Höchstabstand beim Laden) | b | `capTopicIntervals`, `migrate` |
| Schwache Voraussetzung kommt bald wieder (7 Tage) | b | `blockCap`, `topicAiDays` |
| KI-Terminvorschlag der Rundenauswertung | b | `topicAiDays`, `topicIv`, `topicIvMax` |
| Gesamtanalyse zieht Themen vor | b | `applyReschedule`, `reschedOk`, `aiGlobal` |
| Schwächen vorziehen (Schwächen-Vorzug) | b | `weakPlan`, `weakPlanOn`, `topicDue` |
| Kurzrunde zur schwachen Teilregel | b | `reviewList`, `weakStep`, `STEP_SHORT_N` |
| Fällige Themen | b | `dueTopics`, `dueWordPacks`, `dueTopicsToday` |
| Tagesbudget für Themen-Wiederholungen | b | `topicBudget`, `topicUrgency` |
| Kürzere Wiederholung bei mehreren fälligen Themen | b | `reviewList`, `dueTopics` |
| Gemischte Wiederholung (Terminwirkung) | b | `startMix`, `finishTopic`, `pullTopics` |
| Langzeit-Check (Terminwirkung) | b | `checkTopics`, `checkDue`, `startCheck` |
| Freischalt-Runde (Terminwirkung) | b | `startSession`, `rateTopic`, `blockingReq` |
| Runden ohne Planwirkung (Extra, Lernschritt, Fehler-Training, KI-Übungen) | b | `isFree`, `stepFinish` |
| Erstes Lernen eines Themas | b | `startSession`, `rateTopic`, `topicBase` |
| Termin der Wortschatz-Pakete | b | `wordPackTake`, `dueWordPacks` |
| Thema zurücksetzen (Planteil) | b → a | `due`, `hist` |
| Fortschritt löschen (Planteil) | b → f | `doDeleteAll`, `applyWipe` |
| Abgleich der Thementermine (Sync) | b | `mergeStates`, `topicAct`, `applyResets` |
| Termin-Anzeige | b | `renderTopic`, `topicBadge`, `reqHint` |

#### c – Runden, Übungsauswahl, Formate und Bewertung (`docs/funktionen/c-runden.md`)

| Feature | Bereich | Hauptfunktionen |
|---|---|---|
| Lernrunde (erstes Lernen / Abschlussrunde) | c → a | `learn`, `LEARN_MAX` |
| Lernschritte (Schritt-Runde) | c → a | `step`, `STEP_MAX`, `STEP_PREV` |
| Ersatzübung nach zwei Fehlversuchen | c → a | `stepSwap` |
| Wiederholung | c | `startSession`, `reviewList`, `topicErrors` |
| Schwächen-Kurzrunde | c | `reviewList`, `weakStep`, `topicSteps` |
| Extra üben | c | `startSession`, `reviewList`, `isFree` |
| Fertige Aufgaben | c → d | `extra`, `startFixed`, `fixedPool` |
| Freischalt-Runde („Zeigen, dass ich es kann“) | c → a | `unlock`, `UNLOCK_MAX` |
| Gemischte Wiederholung | c | `startMix`, `learningTopics`, `lastPracticed` |
| Langzeit-Check | c | `checkTopics`, `checkDue`, `startCheck` |
| Fehler-Training | c | `startErrors`, `openErrors`, `errEx` |
| Runde „gen“ (Altlast) | c | `isFree`, `showFb`, `genAid` |
| Punkte-Auswahl (pickRound) | c | `exScore`, `pickRound`, `topicPool` |
| Ruhezeiten 14/30/60 | c | `exLogAdd`, `exResting`, `exScore` |
| Begrenzungen je Format | c | `pickRound` |
| Varianten-Rotation les/sch/dlg | c | `startSession` |
| Geprüfte KI-Übungen in der Auswahl | c | `approvedGen`, `topicPool`, `genBadge` |
| Schwache Teilregel (Vorzug in Wiederholungen) | c | `weakStep`, `topicPool` |
| Heute schon gelöst | c | `exDoneToday`, `record`, `exScore` |
| Pause und Fortsetzen | c | `guardActive`, `endActive`, `openSession` |
| Falsche Übungen wiederholen | c | `record`, `renderEx`, `showFb` |
| Weiß ich nicht | c | `dunno`, `BTN_DUNNO` |
| Lückenhinweis auf Knopfdruck | c | `gapHintHTML`, `hintHTML` |
| Regel ansehen („Open Book“) | c → a | `peekAllowed`, `peekOpen` |
| Vokabelhilfe in Übersetzungen | c | `trRender`, `vocabHint`, `showVocabHint` |
| Antwort ändern / ← Vorige | c | `inputVals`, `revStart`, `revertRec` |
| Rückmeldung nach dem Prüfen | c | `showFb`, `solAlts`, `diffMark` |
| Noch nicht gelernt? | c | `unlearnedOn`, `unlearnedToggle`, `unlearnedLink` |
| Fehler in der Übung melden | c | `exFlagOn`, `exFlagSet`, `exFlagLink` |
| Rundenergebnis | c | `finishTopic`, `isFree`, `record` |
| Multiple Choice (mc) | c | `mcRender`, `mcMark`, `answerMC` |
| Lücke (gap) mit Endungs-Lücke | c | `gapRender`, `gapParts`, `gapCut` |
| Übersetzung (tr) | c | `trRender`, `baseAnswer` |
| Satz ordnen (ord) | c | `ordSols`, `capsWords`, `ordChip` |
| Tabelle mit Lücken (tab) | c | `tabGap`, `tabGaps`, `tabRender` |
| Lückentext mit mehreren Lücken (luk) | c | `lukRows`, `lukRender`, `checkTable` |
| Zuordnen/Sortieren (zuo) | c | `zuoRender`, `zuoMark`, `zuoCheck` |
| Lesetext (les) mit Hörmodus | c | `fmtLine`, `lesRender`, `lesPick` |
| Schreibaufgabe (sch) | c | `writeBoxHTML`, `schRender`, `schJudge` |
| Dialog (dlg) | c | `dlgGaps`, `dlgRender`, `dlgMark` |
| Format-Schnittstelle (FMT) | c | `promptText`, `expectedText`, `solutionText` |
| Lokale Prüfung (localCheck) | c | `localCheck`, `baseAnswer`, `norm` |
| Sonderzeichen-Toleranz („Fast perfekt“) | c | `localCheck`, `slipWords`, `slipAdd` |
| Strenge Prüfung | c | `exStrict`, `textCheck` |
| Groß-/Kleinschreibung (nur Deutsch-Trainer) | c | `caseKey`, `caseFree`, `localCheck` |
| Nur vertippt? | c | `keyNeighbors`, `typoOf`, `showTypo` |
| Selbst als richtig werten | c | `editDist`, `nearHit`, `selfTypoAccept` |
| KI-Vorfilter bei Freitext | c | `textCheck` |
| Selbstbewertung ohne KI | c | `showOffline`, `selfJudge`, `dlgCheck` |
| Ausrutscher-Bericht | c | `slipAdd`, `slipWords`, `mergeSlips` |
| Fehlerliste | c | `record`, `errKey`, `errEx` |
| Übungsprotokoll (exLog) | c | `exKey`, `exLogAdd`, `mergeExLog` |
| Übungsstatistik (exStats) | c | `exStatAdd`, `exStatsTotal`, `mergeExStats` |
| Sprachregeln je App | c | `SPRACHEN`, `SP`, `BASE_SAME` |

#### d – KI, Schwächen und Einstufungstest (`docs/funktionen/d-ki.md`)

| Feature | Bereich | Hauptfunktionen |
|---|---|---|
| KI einrichten und ein-/ausschalten | d | `aiSave`, `aiReady`, `toggleai` |
| Gemini mit vorübergehender Modell-Ausweiche | d | `geminiCall`, `aiDownMark`, `fetchT` |
| OpenAI-kompatibler Anbieter (OpenRouter, Groq, …) | d | `openaiCall`, `openaiModels`, `aiProvName` |
| Strenge Aufgaben: kein Lite-Modell, kürzere Zeitgrenze | d | `aiCall`, `STRICT_KINDS`, `NO_LITE_KINDS` |
| Fehlermeldungen, Offline und Fehlerprotokoll | d | `aiErr`, `aiErrText`, `aiErrShort` |
| Verbindung prüfen | d | `aiDiagnose`, `aiLogHTML`, `aidiag` |
| Robuste JSON-Antworten | d | `aiJSON`, `parseJSON`, `aiBools` |
| KI-Prüfung von Lücke und Übersetzung | d | `aiJudge`, `textCheck`, `JUDGE_RULES` |
| KI-Prüfung von Schreibaufgabe und Dialog | d | `schJudge`, `dlgJudge`, `dlgCheck` |
| Lernschritt-Regel: nicht gewertete Fehler | d | `inStep`, `stepTitleNow`, `weakNote` |
| Ohne KI / KI ausgefallen: Selbstwertung | d | `textCheck`, `showOffline`, `selfJudge` |
| Frag Opettaja/Coach in Übung und Vokabelkarte | d | `askExercise`, `askVocab` |
| Frag Opettaja/Coach auf Themenseite und im Einstufungstest | d | `askTeacher`, `renderPlacement` |
| KI-Protokoll (Antworten mit Inhalt) | d | `aiAudit`, `auditCap`, `cut` |
| KI-Statistik je Funktion und Modell | d | `aiStat`, `aiModelStat`, `aiDev` |
| „KI lag falsch?“ | d | `flagLink`, `aiflag` |
| Schwächen nach Thema | d | `weakAsk`, `weakTags`, `weakNote`, `weakCap` |
| Fehlerarten (WIEDERKEHRENDE FEHLERARTEN) | d | `errKinds`, `kindAsk`, `weakKinds` |
| Schwächen ziehen Themen vor | d | `weakPlan`, `weakPlanOn`, `topicDue` |
| „Meine Schwächen“-Karte | d | `myWeakCardHTML`, `renderProgress` |
| Rundenauswertung durch die KI | d | `aiSessionReview`, `topicAiDays`, `topicIvMax` |
| Gesamtanalyse | d | `aiGlobal`, `progressSummary`, `runGlobal` |
| Freischaltung der KI-Übungen | d | `genUnlocked`, `genUnlockedFor`, `basicSolid` |
| Neue Übungen von Opettaja/Coach | d | `aiGenerate`, `theoryText`, `genWrongFor` |
| Automatischer Übungsvorrat | d | `genAutoStock`, `genStock`, `GEN_STOCK` |
| Prüfung der KI-Übungen durch Claude | d | `genReviewCap`, `genUnreviewed` |
| Frei üben (Karte auf der Themenseite) | d | `practiceCardHTML`, `practiceReady` |
| Aufgaben von Claude („Fertige Aufgaben“) | d | `fixedPool`, `startFixed` |
| Freies Schreiben | d | `startWrite`, `renderWrite`, `checkWrite` |
| Rollenspiel | d | `startChat`, `sendChat`, `endChat` |
| Ergebnisse von Schreiben und Rollenspiel | d | `practiceLog`, `practiceLine` |
| Einstufungstest: Ablauf und Ansicht (nur Deutsch-Trainer) | d | `ptOn`, `defaultPlacement` |
| Einstufungstest: Abschnitt prüfen (lokal + KI-Nachprüfung) | d | `ptCheckSection`, `localGrade` |
| Einstufungstest: Schreibtext | d | `ptAIWriting`, `ptWords` |
| Einstufungstest: Abschluss, Auswertung und Bericht | d | `ptFinish`, `ptReport` |
| Einstufungstest: Import vom Claude-Testblatt | d | `ptImport`, `isPlacementExport` |
| Einstufungstest: Zusammenführen zweier Geräte | d | `mergePlacement`, `placementCount` |

#### e – Vokabeln, Wörterbuch, Wortschatz und Hören (`docs/funktionen/e-vokabeln.md`)

| Feature | Bereich | Hauptfunktionen |
|---|---|---|
| Vokabelkarten (Karten-IDs, beide Richtungen) | e | `newCard`, `ensureCardPair` |
| Wiederholungsplan der Karten (SM-2 mit Lernschritten) | e | `sm2Next`, `lateDays` |
| Eine Richtung je Wort und Tag | e | `siblingSeenToday`, `onePerWord`, `newRevIds` |
| Tageslimit neue Wörter | e | `newCardsAvail`, `newFwdIds`, `newRevIds` |
| Tageslimit Wiederholungen und Rückstand | e | `reviewLimitLeft`, `dueToday`, `dueCards` |
| „Nochmal“ (sofort wieder fällig) | e | `againToday`, `dueCards`, `dueToday` |
| Vokabelrunde starten (Tab Vokabeln / Heute) | e | `startVocab`, `renderVocab` |
| Vokabeltrainer-Ansicht (Karte, Eingabe, Aufdecken) | e | `renderCard`, `flipCard` |
| KI-Vokabelbewertung und anerkannte Antworten (va:…) | e | `vocabJudge`, `vocAltAdd` |
| Tasten im Vokabeltrainer | e | `flipCard` |
| Zurück (letzte Bewertung ändern) | e | `rateCard`, `knownCard`, `undoCard` |
| „Kenne ich schon“ | e | `markKnown`, `knownCard`, `knownWord` |
| Neues Thema: erst die Wörter (nur Opi) | e | `topicVocabIds`, `topicWords` |
| Zusätzlich Vokabeln lernen / Extra-Üben | e | `startExtraVocab`, `extraNewCards` |
| Problemwörter (⚠) und „Problemwörter üben“ | e | `isLeech`, `leechTick` |
| Kartenstatus | e | `cardState`, `learnedWords`, `masteredTopics` |
| Tab Vokabeln und Wortliste „Alle Wörter“ | e | `renderVocab`, `vocabExtrasHTML` |
| Wortkarten-Felder (wa, k, s, g, f) und Verbformen unter dem Wort | e | `vocabClass`, `vocabFormsHTML` |
| Wortliste eines Themas nach Wortart | e | `vocabListHTML` |
| Wörter antippen (Wörterbuch) | e | `buildDict`, `gkey`, `glossPhrase` |
| KI-Nachschlagen beim Antippen | e | `showGloss`, `glossLocal`, `practiceNew` |
| ＋ Merken (angetipptes Wort übernehmen) | e | `glossMerkHTML`, `glossMerk` |
| Vokabelhilfe (💡 bei Übersetzungen in die Lernsprache) | e | `vocabIndex`, `vocabHint` |
| Eigene Wörter | e | `ownWord`, `ownKeys`, `addOwnCards` |
| Schnell hinzufügen (mehrere Wörter) | e | `ownSplit`, `ownBulk`, `ownBulkPrompt` |
| Eigene Wörter nachträglich prüfen (ownEnrich) und Prüfung im Bericht | e | `ownEnrich`, `ownReport` |
| Paare zuordnen | e | `pairWords`, `startPairs`, `renderPairs` |
| Wortpakete übernehmen | e | `isWordPack`, `wordPackOpen`, `nextWordPack` |
| Hörtraining: Wörter diktieren | e | `startListen`, `renderListen`, `checkListen` |
| Hörverstehen: Sätze verstehen | e | `listenSentences`, `startListenS`, `renderListenS` |
| Satzdiktat | e | `renderListenS`, `checkListenS` |
| Hörmodus bei Lesetexten | e | `lesHear`, `lesShow`, `lesMark` |
| Sprachausgabe (speechSynthesis) | e | `targetVoices`, `pickVoice`, `speak` |
| Vokabeln im Bericht | e | `progressSummary`, `roundsLine`, `knownSummary` |

#### f – Daten, Sync, Sicherungen, Bericht, Verwaltung, Oberfläche und Werkzeuge (`docs/funktionen/f-daten.md`)

| Feature | Bereich | Hauptfunktionen |
|---|---|---|
| Lernstand S (Aufbau und Migration) | f | `defaultState`, `migrate`, `hasProgress` |
| Reparaturen beim Laden | f | `migrate`, `seedExLog`, `capTopicIntervals` |
| Lokales Speichern | f | `save`, `writeLocal`, `saveSoon` |
| Speicher voll und Speicher-Warnung | f | `writeLocal`, `saveCfg`, `freeRoom` |
| Gerätekonfiguration CFG | f | `loadCfg`, `saveCfg`, `devId` |
| Lektions-Zwischenspeicher | f | `loadRepoCache`, `saveRepoCache`, `trimRepoPacks` |
| Platzhalter für ausgeblendete Übungen | f → a | `AUS_STUB`, `slimPack` |
| Lektionen aus dem Repository laden | f → a | `loadRepoLessons`, `loadGenVerdicts` |
| Lektionspaket als Text einspielen | f → a | `importPack` |
| Themenreihenfolge und Unterthemen-Nummern | f → a | `orderTopics`, `subParent` |
| Cloud einrichten und anmelden | f | `renderSetup`, `doAuth`, `authErr` |
| Anmelde-Token und Cloud-Anfragen | f | `fetchSB`, `authCall`, `ensureToken` |
| Hochladen mit Vergleich (und Ausweichweg NO_CAS) | f | `pushCloud`, `pushDone` |
| Abgleich beim Start und beim Zurückkehren | f | `pullCloud`, `startupPull`, `pgMs` |
| Zusammenführen zweier Stände | f | `mergeStates`, `mergeAppErr`, `mergeUsage` |
| Zurücksetzen- und Lösch-Merkzeichen im Abgleich | f | `applyResets`, `applyWipe` |
| Pausierte Runde | f → c | `activeDone`, `applyWipe` |
| Zweiter Tab | f | `storage`, `adoptState` |
| Sichere Übernahme fremder Stände | f | `adoptState`, `sameApp`, `replaceState`, `onStateReplaced` |
| Sync-Status und Hinweise | f | `setSync`, `syncHint`, `syncErrQuiet` |
| Supabase wach halten und Zugriffsschutz prüfen | f | `.github/workflows/supabase-wach-halten.yml` |
| Sicherheitskopien im Gerät | f | `safeCopy`, `pruneCopies`, `COPY_DAYS` |
| Unlesbarer Speicher und Rettungsansicht | f | `load`, `rescue`, `rescueId` |
| Sicherung herunterladen/teilen und Erinnerung | f | `downloadBackup`, `shareBackup` |
| Backup kopieren und Sicherung einspielen | f | `importText`, `showOut`, `copyOut` |
| Automatische Sicherungsdatei am PC | f | `setupAutoFile`, `stopAutoFile` |
| Cloud-Tagesstände und „Älteren Stand laden“ | f | `cloudSnapshot`, `listSnaps` |
| Fortschritt löschen und Rückgängig | f | `doDeleteAll`, `undoDelete`, `deletedCopy` |
| Thema zurücksetzen und Rückgängig | f → a | `resetTopic`, `applyResets` |
| Notfall-Version | f | `buildOfflineHTML`, `downloadOffline` |
| Bericht für Claude | f | `buildReport`, `report`, `reportnow` |
| Bericht in die Cloud | f | `reportUpload`, `reportHash`, `pushDone` |
| Verlauf (mit Monatsübersicht, E-1202-5) | f | `histAdd`, `histTick`, `histWeak`, `histMonths` |
| App-Fehler-Protokoll | f | `appErrLog`, `mergeAppErr`, `error` |
| Nutzungsstatistik | f | `usageAdd`, `mergeUsage`, `click` |
| Einstellungen-Seite und Lernplan-Einstellungen | f | `renderSettings`, `newper` |
| Nachtmodus | f | `applyTheme`, `DARK_MQ` |
| Start der App | f | `init`, `landscape`, `load` |
| Ereignisse und Tastatur | f | `click`, `input`, `change` |
| Navigation, Tabs und Kopf | f | `setTab`, `render`, `renderView` |
| Versionsprüfung | f | `checkVersion`, `showUpdate`, `APP_VERSION` |
| Service Worker und Offline | f | `syncVersion`, `install`, `activate` |
| Prüfen und veröffentlichen | f | `.github/workflows/pruefen-und-veroeffentlichen.yml` |
| Engine-Übernahme in den Deutsch-Trainer | f | `.github/workflows/engine-uebernehmen.yml` |
| Prüfskript tools/pruefen.mjs | f | `tools/pruefen.mjs` |
| Simulation | f | `tools/simulation.mjs` |
| Werkzeuge für Claude (thema, vorgriff, verbformen, quellen, ci-status, lint) | f | `tools/thema.mjs`, `tools/quellen.mjs` |

## Knotenpunkte
Größe (Bereich): beteiligte Features in Wirkreihenfolge → wer gewinnt.

- **Thementermin `due`** (b; a, d): `topicRate` (Regeln a–g) → KI `topicAiDays` → Vorziehen (Gesamtanalyse, gemischte Runde, Langzeit-Check, Schwächen-Vorzug via `topicDue`) → Tagesbudget `dueTopicsToday` (wählt nur aus) → Abgleich, `capTopicIntervals`, Zurücksetzen. Gewinnt: letzte Bewertung, danach der früheste Vorzieh-Termin.
- **Abstand/Ease `interval`, `ease`, `reps`, `lapses`, `lapseIv`** (b): nur `topicRate`; jedes Vorziehen verkleinert den nächsten Abstand über `gone`.
- **Rundenergebnis** (c → b, a): `record` → Ersatzübung, Regel ansehen, Selbst als richtig, Antwort ändern, „Noch nicht gelernt?“ → `finishTopic` → `rateTopic` (`last`, `hist`) → Freischaltung, `blockCap`, `topicUrgency`, `weakPlan`. Gewinnt: letzte gewertete Runde.
- **Freischaltung `status`** (a): `migrate`/`refreshUnlocks`, Eingabe nur `last` der Voraussetzungen. „Frei“ ist endgültig (außer `resetTopic`).
- **„Als Nächstes“/Tagesplan** (a): pausierte Runde > Einstufungstest > Kandidaten nach `grammarFirst`, gefiltert durch `dueTopicsToday`, `capped`, `blockingReq`. Gewinnt: erster Kandidat.
- **Tageszähler `S.daily`** (a, b, e): Tageswechsel → `rateTopic` (`newTopics`/`revTopics`), `wordPackTake`, Vokabelbewertung, `undoCard` → Abgleich. Gewinnt: Maximum über Geräte.
- **Lernschritt `st`, `vocabDone`/`c.tv`** (a, e): `stepFinish` bzw. Wörterlernen, `tvskip`, `undoCard`, `resetTopic` → Abgleich (weiterer gewinnt); `noTopicWords` überstimmt; Umgehung K-LP-1.
- **Wertung einer Antwort** (c, d): `localCheck` → „Nur vertippt?“ → `textCheck` → KI (+ `STEP_RULE`) oder Selbstbewertung → `record` → Selbst als richtig → Antwort ändern. Gewinnt: Stand bei „Weiter“; bei KI-Übungen Claudes ✗.
- **Runde `S.active`** (c, f): `guardActive` → `record` → `revertRec` → Pause/`endActive` → Abgleich. Gewinnt: `activeDone`, sonst die weitere Runde.
- **Übungsprotokoll `S.exLog`** (c): `exLogAdd` → `selfTypoAccept`/`revertRec` → `mergeExLog`; Leser `pickRound`, `weakStep`, `genStock`.
- **Fehlerliste `S.errors`** (c, d): `record` → `revertRec` → `capErrors` → `loadGenVerdicts` → Abgleich (gelöst gewinnt) → `openErrors`.
- **Schwächenliste `S.weak`** (d): KI-Prüfungen schreiben (`weakNote`, einmal je Übung und Tag) → `mergeWeak` → `weakCap` (35 Tage, mind. 100) → `weakCounts`; Leser `weakPlan`, `topicCap`, `weakStep`, Bericht.
- **KI-Übungen frei** (d): `genUnlock` ODER `basicSolid` ODER `genWeak` → `genUnlockedFor` → `genAutoStock` → `loadGenVerdicts` → `approvedGen`.
- **KI-Modell und Kontingent** (d): `aiSave` → `aiModelFix` → `aiDiagnose` (letzter gewinnt); Vorder- und Hintergrundaufrufe teilen `CFG.aiDown`.
- **Einstufungsstand `S.placement`** (d, DT): Eingabe → `ptCheckSection` → `ptAIGrade` → `ptImport` → `mergePlacement` (geprüft vor ungeprüft).
- **Kartenplan `S.cards`** (e): `rateCard` → `practiceRate` → `markKnown` → `vhintPenalty` → `undoCard` → Abgleich (jüngste Änderung `cardMod` = max(`last`, `xp`, `mt`), E-1203-2).
- **„Nochmal“ `c.ag`, Problemwort** (e): `rateCard`/`practiceRate`, `leechTick`. Gewinnt: letzte lokale Bewertung.
- **Wörterbuch `DICT`** (e): `GLOSS_EXTRA` > Kurs > Formen > eigene Wörter > Ableitungen; dann `S.gloss` > Heuristiken. Erster Treffer gewinnt.
- **Eigene Wörter `S.own`** (e): Speichern, Merken, `ownEnrich`, Löschen → `mergeOwn`. Gewinnt: höheres `u`.
- **Lernstand und Cloud** (f): `save` → zweiter Tab → `pullCloud` → `pushCloud` → `replaceState`. Jede Übernahme meldet sich bei der Anzeige nur über `onStateReplaced` (E-1207-16). Dateien (E-1207-17): Speichern/Laden `daten.js`, Cloud und Seitenereignisse `sync.js`, Zusammenführen `abgleich.js`. Inhaltlich `mergeStates`, zuletzt `applyResets`/`applyWipe` (außer im `restoreWins`-Fenster).
- **Einstellungen `S.settings`** (f): ganzes Objekt, jüngstes `settingsAt` gewinnt (K-DA-13).
- **Themenliste `TOPICS`** (a, f): `BASE_TOPICS` + `REPO_PACKS` + `S.packs` → `rebuildTopics`. Gewinnt: größte gültige Fassung.
- **Kopien und Sicherungserinnerung** (f): `safeCopy` → `freeRoom` → `pruneCopies`; `autoFile` schaltet die Erinnerung ab.

## Konflikte
Beschreibung und Fix-Idee in der Bereichsdatei. Offen: 0 hoch, 0 mittel, 43 niedrig; behoben 36.

| ID | Schwere | Status | Kurz |
|---|---|---|---|
| K-LP-5 | niedrig | offen | Grammatik-Übersicht zeigt gesperrte Abschnitte späterer Lernschritte. |
| K-LP-6 | niedrig | offen | Tageslimits gelten nur für „Heute“, nicht über die Themenliste. |
| K-LP-7 | niedrig | offen | DT: Wortpakete verhindern „alle Themen gelernt“ und zählen in „Themen sicher“ mit. |
| K-LP-8 | niedrig | offen | Ansage der Freischalt-Runde zählt ausgeblendete Übungen mit (= K-RU-8). |
| K-LP-9 | niedrig | offen | `loadRepoLessons` vergleicht mit `TOPICS` statt `REPO_PACKS` → falsche „fehlerhaft“-Meldung. |
| K-LP-10 | niedrig | offen | Lange `req`-Listen (DT) blockieren oft; Design-Frage nur direkte Voraussetzungen. |
| K-TE-8 | niedrig | offen | KI-Verkürzung wird über `gone` dauerhaft, Verlängerung nie übernommen. |
| K-TE-10 | niedrig | offen | Gespeichert und an die KI gemeldet wird der angeklickte, nicht der gedeckelte Knopf. |
| K-TE-11 | niedrig | offen | Abgleich „früherer Termin“ kann eine KI-Verlängerung zurücksetzen (unsicher). |
| K-TE-12 | niedrig | offen | `capTopicIntervals` kappt alte KI-Termine mit kleinem `interval` nicht. |
| K-TE-13 | niedrig | offen | Nach Zurücksetzen zählen alte Schwächen-Treffer weiter für den 30-Tage-Deckel. |
| K-TE-14 | niedrig | offen (Text ✔) | Gemischte Runde zieht fast nie vor (`minN` 3 bei höchstens 3 Übungen je Thema). |
| K-TE-15 | niedrig | offen | Überfällige Themen bekommen keine Verspätung angerechnet (unsicher, ob gewollt). |
| K-RU-3 | niedrig | offen | Varianten-Rotation bleibt ab 30 Runden stehen (`hist` gekappt). |
| K-RU-5 | niedrig | offen | „Selbst als richtig“ erhöht `aiOk`, obwohl die KI „falsch“ sagte. |
| K-RU-6 | niedrig | offen | Gemischte Runde/Langzeit-Check zählen keine Teilpunkte. |
| K-RU-7 | niedrig | offen | Langzeit-Check nimmt 3 Übungen je Thema, Kommentar sagt 2. |
| K-RU-8 | niedrig | offen | = K-LP-8. |
| K-RU-11 | niedrig | offen | `luk` bei Groß/klein strenger als `gap`; kein `solution`. |
| K-RU-12 | niedrig | offen | Runde „gen“ ist tot (Altlast). |
| K-RU-13 | niedrig | offen | „Weiß ich nicht“ fehlt in `exStats` (unsicher, ob gewollt). |
| K-KI-6 | niedrig | teilweise (E-1207-51) | Gesamtfrist je KI-Aufruf (Prüfung 40 s, sonst 60 s); offen: `aiJSON` wiederholt bei ungültigem JSON den ganzen Aufruf. |
| K-KI-7 | niedrig | offen | Zurückgenommenes „KI lag falsch?“ kommt über den Abgleich zurück. |
| K-KI-8 | niedrig | offen | „Frag …“ vor dem Prüfen ohne Folgen, „Regel ansehen“ wertet als falsch. |
| K-KI-9 | niedrig | offen | `genAutoStock` verbraucht den Tag auch bei Fehlschlag. |
| K-KI-10 | niedrig | offen | Einstufungstest: kein „KI lag falsch?“, keine Wiederholung der Gesamtauswertung. |
| K-KI-11 | niedrig | offen | Modell-Statistik mischt Selbstwertungen und andere `ok`-Bedeutungen. |
| K-KI-12 | niedrig | offen | `aiJudge` ohne `STEP_RULE` (unsicher, ob gewollt). |
| K-KI-13 | niedrig | teilweise behoben (E-1031-1; offen: ptAIWriting, askExercise) | Eingaben nicht überall als Daten (`JSON.stringify`) im Prompt. |
| K-KI-15 | niedrig | offen | Wortpakete könnten KI-Grammatikübungen bekommen (unsicher). |
| K-KI-16 | niedrig | offen | Claudes Urteile wirken nur beim Start, nicht nach späterem Abgleich. |
| K-VO-5 | niedrig | offen | Pausiertes Wörterlernen: in der normalen Runde gewusste Karten zählen nicht für die Freigabe. |
| K-VO-6 | niedrig | offen | `S.daily.rev` zählt „Nochmal“-Karten in jeder Runde erneut. |
| K-VO-7 | niedrig | offen | Vokabelhilfe macht eine nie vergessene Karte nach 4 Tagen zum Problemwort. |
| K-VO-8 | niedrig | offen | Eigene Wörter im Wörterbuch nur mit ganzem Text → Dubletten über „Merken“. |
| K-DA-5 | niedrig | offen | „Fortschritt löschen“ setzt auch alle Einstellungen geräteübergreifend zurück. |
| K-DA-6 | niedrig | offen | Nach geopfertem Zwischenspeicher gelten alle Lektionen als „neu“. |
| K-DA-7 | niedrig | offen | `S.lastBackup` wird nie gelesen. |
| K-DA-10 | niedrig | offen | `replaceState` prüft das Ergebnis von `safeCopy` nicht. |
| K-DA-12 | niedrig | offen | `stats.sessions/reviews` im Abgleich Maximum statt Summe. |
| K-DA-13 | niedrig | offen | Einstellungen als ganzes Objekt abgeglichen – parallele Änderungen gehen verloren. |
| K-DA-14 | niedrig | offen | `backupBefore` meldet Erfolg, auch wenn der Download still scheitert (unsicher). |
| K-DA-15 | niedrig | offen | `version.json` aus dem SW-Cache → unnötiger Hinweis „Neue Version“ (unsicher). |
| K-TE-1 | hoch | behoben (E-1202-2) | Keine Tagesbremse für fällige Themen → Tagesbudget `dueTopicsToday`, `ROUND_MANY`. |
| K-TE-2 | hoch | behoben (E-1202-1) | 60–79 % ließ den Abstand wachsen → Regel c, KI ≤ Plan. |
| K-TE-3 | mittel | behoben (E-1202-1) | Nach Rückfall 6 Runden bis zum alten Abstand → `lapseIv`, `RELEARN_SHARE`. |
| K-TE-5 | mittel | behoben (E-1202-1) | KI hebelte die Vorgezogen-Bremse aus → `topicIvMax(…, pulled)`. |
| K-TE-6 | mittel | behoben (E-1202-9) | 30-Tage-Deckel ignorierte „Schwächen vorziehen: Aus“ → `topicCap` mit `weakPlanOn`. |
| K-KI-4 | mittel | behoben (E-1202-9) | wie K-TE-6; offen nur noch der Satz auf der Karte „Meine Schwächen“ (niedrig). |
| K-LP-2 | mittel | behoben (E-1202-9) | DT meldete „n neue Wörter warten“ ohne Wortkarten → nur mit `topicWords`, `APP.vocabName`. |
| K-TE-9 | niedrig | behoben (E-1202-9) | Erste Lernrunde < 60 % zählte als Rückfall → Regel a. |
| K-LP-3 | niedrig | behoben (E-1202-2) | Abgleich verlor `S.daily.newPacks` → Maximum. |
| K-TE-16 | niedrig | behoben (E-1202-2) | Nur Pflicht-Wiederholungen (Modus review, kein Wortpaket) zählen fürs Tagesbudget. |
| K-LP-1 | hoch | behoben (E-1202-10) | Nach „Wörter lernen“ startet `finishVocab` die Abschlussrunde – Lernschritte entfallen (Opi). |
| K-VO-1 | hoch | behoben (E-1031-1) | DT: „＋ Merken“ eines Nomens legt ein eigenes Wort ohne Artikel an statt der Kurskarte. |
| K-VO-2 | mittel | behoben (E-1031-1) | „Nochmal“ beim Extra-Üben kann am selben Tag doppelt als Vergessen zählen (`lapseDay` fehlt). |
| K-DA-1 | mittel | behoben (E-1031-1) | „Fortschritt löschen“ löscht `S.history` nicht; der Abgleich bringt den alten Verlauf zurück. |
| K-RU-4 | niedrig | behoben (E-1031-1) | „Selbst als richtig“ nach Ersatzübung räumt `gen`/`swaps` nicht auf. |
| K-KI-14 | niedrig | behoben (E-1031-1) | „Meine Schwächen“ zählt nicht gewertete Fehler (`m: 1`) mit. |
| K-DA-8 | niedrig | behoben (E-1031-1) | `pruneCopies` altert Kopien nach Stand- statt Kopierzeit. |
| K-VO-3 | mittel | behoben (E-1203-2) | Kartenänderungen ohne `c.last` gingen beim Abgleich verloren → `c.mt`, `cardMod`. |
| K-VO-4 | mittel | behoben (E-1203-2) | ⚑ auf einer Wort-Erklärung wirkte nicht → `g.x`/`g.xt`, `glossFlag`, `mergeGloss`. |
| K-DA-2 | mittel | behoben (E-1203-2) | Eingespielte Sicherung wurde von einem zweiten Gerät wieder überschrieben → `applyRestore`. |
| K-KI-1 | mittel | behoben (E-1203-1) | OpenAI-kompatibler Weg ohne Ausweiche/Sperre/Zeitgrenze → `openaiModels`, `CFG.ai.fallback`. |
| K-KI-2 | mittel | behoben (E-1203-1) | Einstufung und Vokabelprüfung auf lite → `NO_LITE_KINDS`. |
| K-KI-3 | mittel | behoben (E-1203-1) | „Verbindung prüfen“ speicherte lite als Vorgabe → nur nicht-lite. |
| K-RU-1 | mittel | behoben (E-1031-1, E-1202-3) | Schwächen-Treffer mehrfach gezählt → `exRetry`, `revertRec`, einmal je Übung und Tag in `weakNote`. |
| K-KI-5 | mittel | behoben (E-1202-3) | `S.weak` auf 100 gekappt → `weakCap` (35 Tage, mind. 100). |
| K-DA-3 | mittel | behoben (E-1203-4) | Engine-Übernahme veröffentlichte trotz abweichender Workflows → Lauf endet rot. |
| K-TE-4 | mittel | behoben (E-1203-3) | Jede Runde am selben Tag wirkte voll → Regel h in `topicBase`. |
| K-TE-7 | mittel | behoben (E-1203-3) | Kurzrunde wie volle Wiederholung gewertet → nur Termin (`short`). |
| K-RU-2 | mittel | behoben (E-1203-3) | Offene Fehler umgingen die Formatgrenzen → `pickRound(…, pre)`. |
| K-TE-17 | mittel | behoben (E-1202-11) | Themen-Rückstand bremste neue Themen nicht → `topicBacklog`; Zeitmodell in der Simulation. |
| K-LP-4 | niedrig | behoben (E-1207-1) | Unbekannte `req`-ID: jetzt „fehlt“, gesperrt, kein Absturz. |
| K-RU-9 | niedrig | behoben (E-1207-3) | Übernommene KI-Übung löst den Fehler ihrer KI-Fassung (`errGroup`). |
| K-RU-10 | niedrig | behoben (E-1207-3) | Fehler-Training: 5 jüngste + 5 älteste offene Fehler. |
| K-DA-4 | niedrig | behoben (E-1207-2) | Ausweichweg: nachlesen nach POST, danach Holen zusammenführen. |
| K-DA-9 | niedrig | behoben (E-1207-2) | Unlesbarer Stand: Hinweis, Löschen nur nach Bestätigung, Rohdaten → bester Stand. |
| K-DA-11 | niedrig | behoben (E-1207-2) | Cloud der anderen App: nichts übernehmen oder überschreiben, klarer Hinweis. |

## App-Unterschiede
Alle Engine-Dateien sind gleich; Unterschiede nur über `js/app.js`, `js/inhalte.js`, `js/glossar.js`, `lektionen/` und das Sprachmodul je `APP.target.code`.

| Schalter / Einstellung | Opi suomea | Deutsch-Trainer |
|---|---|---|
| `APP.features.placement` (Einstufungstest) | aus | an (`PT`, `PT_READING`, `APP.placement`) |
| `APP.features.grammarFirst` (Reihenfolge „Heute“, Kartenrückstand bremst keine Themen, Vokabeln freiwillig) | aus | an |
| `APP.features.noTopicWords` (keine Themenwörter, kein „Wörter lernen“) | aus (nicht gesetzt) | an |
| `APP.features.noAiGen` (Standard der Einstellung `S.settings.aiGen` „Neue Übungen von …“: aus, neue Übungen nur von Claude; E-1202-4, E-1203-9) | aus (nicht gesetzt) → Einstellung an | an → Einstellung aus |
| Lernsprache / Basis (`target`, `base`, `BASE_CODE`) | Finnisch `fi-FI` / Deutsch | Deutsch `de-AT` / Englisch (`BASE_SAME.en`) |
| `APP.target.keys` (Sonderzeichen-Tasten) | keine | ä ö ü ß |
| Sprachmodul `SP` | `fi`: `derive`, `number`, `place`, `neg`; Toleranz ä→a, ö→o, ü→u, ß→ss | `de`: `caseMatters`, `wordClass`, `wordGroups`, `vocabForms`, `vocabRule`, `same`; Toleranz nur ß→ss, ae/oe/ue |
| Lehrkraft (`teacher`, `explain`, `persona`) | Opettaja, Erklärungen Deutsch | Coach, Erklärungen Englisch |
| `APP.wordRule` (KI-Wortschatz) | – (nur WORTLISTE) | Grundwortschatz bis B1 erlaubt |
| `APP.ownRule` / `APP.ownForms` | minä-Form bei Verben / – | Artikel + Plural, Österreich-Hinweis / Formzeilen für Verben |
| `APP.vocabName`, `APP.pruefVarianten` | – („Vokabeln“), – | „Wörter“, 3 |
| `APP.ui`, `APP.exSeenBefore` | finnische Rückmeldungen, exLog-Nachtrag | –, – |
| `APP.errorKinds` | 10 Arten (u. a. Vokallänge, Partitiv, Stufenwechsel) | 11 Arten (u. a. Verbstellung, Artikel/Genus) |
| `BASE_TOPICS` / Grundlagen für KI-Übungen | t01–t08 | leer → erste 6 Themen |
| Wortschatz-Pakete (`wort: true`) | keine | w01–w06 |
| `S.settings` (Vorgaben) | gleich: neue Wörter 10, Extra 10, Wiederholungen 150, Themen-Wiederholungen 2, neue Themen 2, KI an, Schwächen vorziehen an | gleich |
