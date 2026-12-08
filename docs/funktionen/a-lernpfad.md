# A – Lernpfad, Themen und Tagesablauf

Teil des Funktionsverzeichnisses – Index und Regeln: `docs/funktionen.md`.

### Grundthemen im Code (BASE_TOPICS)
- **Was:** Themen, die fest in `js/inhalte.js` stehen: Opi suomea t01–t08 (alle mit `steps`, t01 `req: []`), Deutsch-Trainer `BASE_TOPICS = []` (alles aus Lektionen). Sie werden nicht über `packOk` geprüft oder bereinigt und nicht mit `slimPack` verkleinert.
- **Wo:** `inhalte.js` (je App): `BASE_TOPICS`; `daten.js`: `rebuildTopics` (Lektionen mit derselben ID werden verworfen); `verwaltung.js`: `loadRepoLessons`, `importPack` (überspringen BASE-IDs)
- **Daten:** `TOPICS` (global, kein Teil von `S`)
- **Schalter:** – (Inhalt je App)
- **Hängt zusammen mit:** Themenliste zusammenbauen (steht immer vorn); Grundlagen-Erkennung `basicIds` (KI-Bereich) nimmt BASE_TOPICS, im Deutsch-Trainer die ersten 6 Themen.
- **Test:** `tools/pruefen/durchlauf.mjs` (validTopic für alle BASE_TOPICS)
- **Codes:** –

### Lektionen aus dem Repository laden
- **Was:** Beim Start wird zuerst der Zwischenspeicher geladen (`<APP.id>-lektionen`, sonst `window.OFFLINE_LESSONS` der Notfall-Version), danach `lektionen/lektionen.json` (`no-store`). Ein Thema wird nur ganz übernommen: ungültig (`validTopic`) oder geschrumpft (`packUpdateOk`: weniger `v`/`ex`) → alte Fassung bleibt, Toast „Lektion … ist fehlerhaft“. Themen, die aus der Datei verschwinden, bleiben. Bei Änderung: `migrate()`, `save()`, `render()` (nicht während einer Runde), Toast „n neue Themen von Claude geladen“. Offline (Abruf scheitert) bleibt still; Fehler beim Verarbeiten landen im App-Fehler-Protokoll (`appErrLog`, E-1207-40/H-3).
- **Wo:** `daten.js`: `loadRepoCache`, `saveRepoCache`, `REPO_KEY`, `REPO_PACKS`, `trimRepoPacks`; `verwaltung.js`: `loadRepoLessons`, `validTopic`, `validEx`, `packUpdateOk`, `sanitizeHTML` (Theorie-Allowlist `SAFE_TAGS`); `start.js`: Aufruf `loadRepoLessons().then(loadGenVerdicts)`
- **Daten:** localStorage `<APP.id>-lektionen` (nie synchronisiert, nicht in Sicherungen); `window.OFFLINE_LESSONS`
- **Schalter:** –
- **Hängt zusammen mit:** Themenliste zusammenbauen (füttert `REPO_PACKS`); Themenstatus (`migrate` legt neue Themen als `locked` an und ruft `refreshUnlocks`); Wörterbuch (`DICT = null`).
- **Test:** `tools/pruefen/durchlauf.mjs` (loadRepoLessons, jede Lektion gültig und geladen), `tools/pruefen/statisch.mjs` (lektionen.json, Nur-anhängen gegen BASIS)
- **Codes:** E-1008-7, E-1008-12, E-1207-40 (H-3)

### Lektionspaket von Hand einspielen
- **Was:** Einstellungen → „Lektionspaket als Text einspielen“ (einklappbar): JSON-Liste oder `{topics}`, auch in ```-Blöcken; gültige Themen (nicht BASE) landen in `S.packs` (werden synchronisiert), Update nur ohne Schrumpfen. Pakete, die gleich groß oder kleiner in `lektionen.json` stehen, löscht `trimRepoPacks` wieder.
- **Wo:** `verwaltung.js`: `importPack`, `packUpdateOk`; `daten.js`: `trimRepoPacks`, `migrate`; `start.js`: Aktion `importpack`
- **Daten:** `S.packs`
- **Schalter:** –
- **Hängt zusammen mit:** Themenliste zusammenbauen (größere Fassung gewinnt gegen die Repo-Fassung); Lektionen laden (vergleicht gegen `TOPICS`, also auch gegen `S.packs`).
- **Test:** `tools/pruefen/durchlauf.mjs` (Abgleich: längeres Lektionspaket gewinnt)
- **Codes:** E-1008-7

### Themenliste zusammenbauen
- **Was:** `TOPICS = orderTopics(BASE_TOPICS + je ID die umfangreichere Fassung aus REPO_PACKS und S.packs)`; „umfangreicher“ = mehr `v`+`ex` (Gleichstand → Repo, weil zuerst). Jede Lektion muss `packOk` bestehen (Theorie über `sanitizeHTML`, `req` nur Strings, `fi`/`lvl` mit Vorgabe ""); ungültige werden ausgeblendet, nie gelöscht.
- **Wo:** `daten.js`: `rebuildTopics`, `packOk`, `PACK_OK`, `packSize`, `T` (Map, neu bei neuem Array)
- **Daten:** `TOPICS`, `REPO_PACKS`, `S.packs`
- **Schalter:** –
- **Hängt zusammen mit:** Aufgerufen von `migrate`, `adoptState`, `replaceState` (auch nach jedem Cloud-Abgleich); alles im Lernpfad liest `TOPICS`.
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** E-1008-12

### Ausgeblendete Übungen (`aus: true`, Platzhalter)
- **Was:** Ausgeblendete Übungen behalten ihren Index; beim Laden aus Repo/Zwischenspeicher werden sie durch `AUS_STUB` (gültige mc-Hülle „(ausgeblendet)“) ersetzt. Keine Runde nimmt sie (`topicPool`, `startStep`, `stepSwap` filtern `aus`); `steps` dürfen sie nicht enthalten.
- **Wo:** `daten.js`: `AUS_STUB`, `slimPack`; `uebungen.js`: `topicPool`, `startStep`, `stepSwap`; `ansichten.js`: `pruefPreviewHTML`
- **Daten:** `REPO_PACKS` (verkleinert); BASE_TOPICS und `S.packs` bleiben unverkleinert
- **Schalter:** –
- **Hängt zusammen mit:** Prüfmodus (listet sie nicht, zählt nur „+n ausgeblendet“); Freischalt-Runde-Text (zählt sie in `t.ex.length` mit, s. K-LP-8).
- **Test:** `tools/pruefen/durchlauf.mjs` („Ausgeblendete Übung …“), `tools/pruefen/statisch.mjs` (steps)
- **Codes:** D-1025-2, D-1025-23, S-1013-33

### Unterthemen: Reihenfolge und Nummer
- **Was:** ID = Hauptthema + Kleinbuchstabe (`t01b`, `d03b`); steht direkt hinter dem Hauptthema, nach Buchstabe sortiert; ohne vorhandenes Hauptthema bleibt es an seiner Stelle. Hauptthemen sonst in Dateireihenfolge (Deutsch-Trainer: `d35` hinter `d04b`). Anzeige „1“, „1.2“ (b = .2).
- **Wo:** `daten.js`: `subParent`, `orderTopics`, `topicNum`; `ansichten.js`: `renderTopics` (Klasse `sub`)
- **Daten:** –
- **Schalter:** –
- **Hängt zusammen mit:** Nächstes neues Thema (`nextNewTopic` folgt `TOPICS`), Freischalt-Runde auf Heute (`blockingReq` sucht in dieser Reihenfolge), Grammatik-Übersicht.
- **Test:** `tools/pruefen/durchlauf.mjs` (Unterthemen: Liste/Nummer)
- **Codes:** E-1007-86

### Themenstatus und Neuanlage
- **Was:** Je Thema `S.topics[id]` mit `status` `locked` → `new` → `learning`. `migrate` legt fehlende als `locked` an, repariert `locked` mit Runden (`hist`) zu `learning`, legt für `learning` die Karten an (`addCards`) und ruft `refreshUnlocks`. Ein freies Thema wird nie wieder gesperrt.
- **Wo:** `daten.js`: `migrate`, `defaultState`; `lernen.js`: `refreshUnlocks`, `addCards`; `uebungen.js`: `rateTopic` (`wasNew`); `lernen.js`: `wordPackTake`
- **Daten:** `S.topics[id].status`, `.hist`, `.last`
- **Schalter:** –
- **Hängt zusammen mit:** Freischaltung, Thema zurücksetzen (setzt auf `new`), Wortpakete (`new` → `learning` ohne Runde).
- **Test:** `tools/pruefen/befunde.mjs` (E-1008-1 Reparatur)
- **Codes:** E-1008-1

### Freischaltung (req)
- **Was:** Ein gesperrtes Thema wird `new`, wenn **jede** ID in `req` ein `S.topics[r].last ≥ 0,8` hat (letztes gewertetes Rundenergebnis, erster Versuch je Übung). Geprüft nur in `migrate` (Start, Abgleich, Lektionen, Import) und nach jeder bewerteten Themenrunde (`rateTopic`). Extra-, Schritt-, gemischte Runden und Langzeit-Check ändern `last` nicht.
- **Wo:** `lernen.js`: `prereqMet`, `refreshUnlocks`; `uebungen.js`: `rateTopic` (Karte „Neu freigeschaltet“), `startSession` (gesperrt → Toast, keine Runde)
- **Daten:** `S.topics[id].status`, `S.topics[r].last`, `t.req`
- **Schalter:** – (Grenze 0,8 fest im Code)
- **Hängt zusammen mit:** Voraussetzungen anzeigen, Freischalt-Runde, blockCap, Wörter vorab lernen; Thema zurücksetzen sperrt abhängige Themen nicht wieder.
- **Test:** `tools/pruefen/durchlauf.mjs`, `tools/pruefen/befunde.mjs`, `tools/pruefen/statisch.mjs` („Voraussetzung … gibt es nicht“), `tools/simulation.mjs` (W10)
- **Codes:** E-1008-1

### Voraussetzungen anzeigen
- **Was:** Themenliste: unter gesperrten Themen „🔒 Noch offen: X (n %)“ bzw. „Noch n Themen offen“; gesperrte Themenseite: jede Voraussetzung mit ✓/✗, letztem Ergebnis, Weg dorthin (`reqHint`) und Knopf „Zeigen, dass ich es kann“ (nur `learning` und nicht pausiert) bzw. „Öffnen“; freie Themen: „Baut auf: …“. Unbekannte `req`-IDs werden in der Anzeige stillschweigend weggelassen.
- **Wo:** `ansichten.js`: `reqInfo`, `reqOpenText`, `reqHint`, `renderTopics`, `renderTopic`
- **Daten:** `t.req`, `S.topics[r].last/.status`, `topicDue`
- **Schalter:** –
- **Hängt zusammen mit:** Freischaltung (dieselbe 0,8-Grenze; unbekannte IDs zählen wie in `prereqMet` als nicht erfüllt und erscheinen als „<id> (fehlt)“ ohne Knopf, K-LP-4 behoben).
- **Test:** `tools/pruefen/durchlauf.mjs` (Themenliste/gesperrte Themenseite, „Baut auf“); `befunde.mjs` (unbekannte Voraussetzung, K-LP-4)
- **Codes:** E-1207-1

### Freischalt-Runde „Zeigen, dass ich es kann“
- **Was:** Für gelernte Themen (nicht Wortpakete, nicht pausiert) mit `last < 0,8`: bis `UNLOCK_MAX` = 25 Übungen der Lektion (darüber Punkte-Auswahl ohne Ruhe-Abzug; ohne KI-Übungen, Lese-/Schreib-/Dialogaufgaben je eine Variante, rotierend nach Rundenzahl), gewertet wie eine Wiederholung (Selbsteinschätzung, Termin, `last`). Fehlversuche unter 80 % zählen `unlockFails` hoch, ≥ 80 % setzt ihn auf 0.
- **Wo:** `uebungen.js`: `startSession` (mode `unlock`), `UNLOCK_MAX`, `FIXED_TYPES`, `rateTopic`; `ansichten.js`: `renderTopic`; `start.js`: Aktion `unlock`
- **Daten:** `S.active` (mode `unlock`), `S.topics[id].unlockFails`, `.last`
- **Schalter:** –
- **Hängt zusammen mit:** Freischaltung (einziger direkter Weg, `last` zu heben, ohne auf den Termin zu warten); Wörter vorab lernen (ab 3 Fehlversuchen); Open Book (hier aus).
- **Test:** `tools/pruefen/durchlauf.mjs` (Knopf, unlockFails, „Freischalt-Runde 25“), `tools/simulation.mjs`
- **Codes:** S-1014-3, E-1007-62, E-1008-4

### Freischalt-Runde auf „Heute“
- **Was:** Ist kein neues Thema da, sucht `blockingReq` das erste gesperrte Thema, dessen Voraussetzungen alle erfüllt oder `learning` sind, und bietet die erste nicht erfüllte (nicht pausierte) Voraussetzung als „Als Nächstes: Freischalt-Runde“ an.
- **Wo:** `ansichten.js`: `blockingReq`, `renderToday` (Kandidat `unlock`)
- **Daten:** `S.topics`, `S.active`
- **Schalter:** `APP.features.grammarFirst` (Position in der Reihenfolge)
- **Hängt zusammen mit:** Als Nächstes (nur wenn `nextNewTopic()` leer ist – auch ein gedeckeltes neues Thema verhindert den Vorschlag); Freischaltung.
- **Test:** `tools/pruefen/befunde.mjs` („Heute bietet die Freischalt-Runde …“), `tools/simulation.mjs`
- **Codes:** E-1008-4

### Schwache Voraussetzung kommt bald wieder
- **Was:** Ein Thema unter 80 %, auf das ein gesperrtes Thema wartet, kommt spätestens nach `BLOCK_MAX` = 7 Tagen wieder (Plan und KI-Termin).
- **Wo:** `termine.js`: `blockCap`, `BLOCK_MAX`, `topicBase`, `topicAiDays`; `uebungen.js`: `rateTopic`
- **Daten:** `S.topics[id].due`
- **Schalter:** –
- **Hängt zusammen mit:** Deckelt den Thementermin aus SM-2/KI (Bereich B, Schritt g); Freischaltung.
- **Test:** `tools/pruefen/durchlauf.mjs`, `tools/pruefen/befunde.mjs` (E-1008-5)
- **Codes:** E-1008-5

### Wörter vorab lernen (gesperrtes Thema)
- **Was:** Hat eine Voraussetzung ≥ 3 Freischalt-Fehlversuche, zeigt die gesperrte Themenseite „Wörter vorab lernen“; legt die Karten an und startet das Wörterlernen. Danach kein Übungsknopf, Hinweis „sobald das Thema frei ist“. Nur mit Themenwörtern (nicht im Deutsch-Trainer).
- **Wo:** `ansichten.js`: `renderTopic`; `start.js`: Aktion `prevocab`; `vokabeln.js`: `startTopicVocab`, `finishVocab`
- **Daten:** `S.topics[r].unlockFails`, `S.cards`, `S.topics[id].vocabDone`
- **Schalter:** `APP.features.noTopicWords` (blendet aus)
- **Hängt zusammen mit:** Freischalt-Runde (Zähler), Freischaltung (Thema bleibt gesperrt), Wörter zuerst.
- **Test:** `tools/pruefen/durchlauf.mjs`, `tools/pruefen/befunde.mjs` (E-1008-1), `tools/simulation.mjs` (W19)
- **Codes:** E-1007-62, E-1008-1

### Neues Thema: Themenseite und Schritt-Leiste
- **Was:** Neues Thema zeigt oben die Schritt-Leiste „Theorie lesen → Wörter lernen → Übungen“ (ohne Themenwörter zweistufig), darunter die Aktion, Theorie (bei Lernschritten nur bis zum aktuellen Schritt), am Ende der Theorie den nächsten Schritt noch einmal, Wortliste (offen), KI-Übungen, Schreiben/Rollenspiel, „Frag Opettaja/Coach“.
- **Wo:** `ansichten.js`: `renderTopic`, `genTopicCard`; `ki-ueben.js`: `practiceCardHTML`; `vokabeln.js`: `vocabListHTML`
- **Daten:** `S.topics[id]`, `S.active`
- **Schalter:** `APP.features.noTopicWords`
- **Hängt zusammen mit:** Wörter zuerst, Lernschritte, Abschlussrunde.
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** E-1007-71

### Wörter zuerst („Wörter lernen“)
- **Was:** Bei neuen Themen mit Themenwörtern werden die Übungen erst frei, wenn jede Vorwärtskarte (Lernsprache → Basis) einmal mit Schwer/Gut/Einfach bewertet wurde (`c.tv`) → `vocabDone`; die Gegenrichtung wird wie jede andere frühestens am Tag danach neu (`newRevIds`, eigenes Tageslimit, E-1207-44). „Wörter kenne ich schon“ setzt `vocabDone: "skip"`. Diese Karten zählen zum Tageslimit neuer Wörter (E-1007-59) und kommen nicht zusätzlich in die normale Runde.
- **Wo:** `vokabeln.js`: `vocabReady`, `topicVocabIds` (alle Karten, für Zurücksetzen), `topicVocabFwd` (Vorwärtskarten), `topicVocabProgress`, `startTopicVocab`, `finishVocab`, `undoCard`; `lernen.js`: `topicVocabPending`; `start.js`: `tvocab`, `tvskip`
- **Daten:** `S.topics[id].vocabDone`, `S.cards[*].tv`, `S.daily.newCards/newRev`
- **Schalter:** `APP.features.noTopicWords` (Opi suomea: an = Schritt aktiv; Deutsch-Trainer: kein Schritt)
- **Hängt zusammen mit:** Lernschritte (danach; `finishVocab` führt zum nächsten Schritt, E-1202-10), Vokabel-Tageslimit (verbraucht es), Thema zurücksetzen (`vocabDone` = alter Wert/„reset“ oder gelöscht).
- **Test:** `tools/pruefen/durchlauf.mjs` („Wörter lernen“, E-1007-59; Gegenrichtung erst am Folgetag, E-1207-44)
- **Codes:** E-1008-10, E-1007-59, E-1207-44

### Ohne Themenwörter (noTopicWords)
- **Was:** Grammatikthemen bekommen keine Wortkarten, keinen Schritt „Wörter lernen“, keine Wortliste auf der Themenseite und kein „Wörter vorab lernen“; Wörter lernt man über Antippen/„Merken“. Wortpakete bleiben unverändert.
- **Wo:** `vokabeln.js`: `topicWords`, `vocabReady`; `lernen.js`: `addCards`, `topicVocabPending`; `ansichten.js`: `renderTopic`, `renderToday`
- **Daten:** –
- **Schalter:** `APP.features.noTopicWords` – Deutsch-Trainer `true`, Opi suomea nicht gesetzt (aus)
- **Hängt zusammen mit:** Wörter zuerst, Wortpakete, Rundenende-Text „n neue Wörter warten“ (nur mit Themenwörtern, mit `APP.vocabName`; K-LP-2 behoben).
- **Test:** `tools/pruefen/befunde.mjs` (D-1020-48)
- **Codes:** D-1020-48

### Lernschritte
- **Was:** Optional `steps: [{t, sec, ex}]` (≥ 2 Schritte, gültige Indizes; bei `wort` ignoriert). Solange das Thema `new` ist: Theorie nur bis zum aktuellen Schritt (spätere `<h3>` als 🔒), Runde = bis `STEP_MAX` = 8 Übungen des Schritts (darüber Punkte-Auswahl ohne Ruhe) + `STEP_PREV` = 2 aus früheren; ab 80 % nächster Schritt (`st`, `std`); freie Runde ohne Planwirkung. Bei Schreibaufgabe/Dialog zählen nur Fehler gegen die Themenregel (`STEP_RULE`, Bereich D). Nach dem letzten Schritt „Abschlussrunde starten“ (`learn`). Opi suomea: alle Themen haben Schritte; Deutsch-Trainer: alle Grammatikthemen.
- **Wo:** `uebungen.js`: `topicSteps`, `stepNow`, `stepTheory`, `startStep`, `stepFinish`, `STEP_MAX`, `STEP_PREV`, `roundLabel`; `ansichten.js`: `renderTopic`; `start.js`: `steplearn`
- **Daten:** `S.topics[id].st`, `.std`, `S.active.step`, `S.active.mode = "step"`
- **Schalter:** – (Inhalt: `steps`)
- **Hängt zusammen mit:** Open Book (Theorie bis Schritt), Ersatzübung, Schwache Teilregel `weakStep` (nutzt `steps` später in Wiederholungen), Grammatik-Übersicht/Prüfmodus (zeigen volle Theorie), Wörter zuerst.
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-1, „Rundengröße ≤ 10“), `tools/pruefen/statisch.mjs` (steps gültig, ≥ 8 Übungen in ≥ 3 Arten, „gesprochen“), `tools/simulation.mjs` (steplearn)
- **Codes:** S-1014-1, S-1014-10, S-1014-27

### Ersatzübung im Lernschritt
- **Was:** Nach zwei Fehlversuchen derselben Übung kommt statt ihr eine noch nicht verwendete, nicht ausgeblendete Übung desselben Schritts an Position +4 (`a.rt` = 2: zählt wie ein Wiederholungsversuch nicht ins Rundenergebnis, E-1031-1); ist keine mehr da, dieselbe Übung nochmal. Hinweis „andere Übung zur selben Regel“.
- **Wo:** `uebungen.js`: `stepSwap`, `record`, `showFb`
- **Daten:** `S.active.gen`, `S.active.gsrc`, `S.active.swaps`
- **Schalter:** –
- **Hängt zusammen mit:** Lernschritte; Falsche Übungen wiederholen (ersetzt deren Einreihen); Rundenergebnis; Antwort ändern (`revertRec` nimmt den Ersatz zurück), Selbst als richtig werten (räumt über `swapUndo` auf, E-1031-1).
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-10)
- **Codes:** S-1014-10

### Schritt nochmal üben
- **Was:** Schritt-Runde unter 80 %: am Rundenende direkt „Schritt k nochmal üben“ (neu gemischt) statt Umweg über die Themenseite.
- **Wo:** `uebungen.js`: `finishTopic`, `stepFinish`
- **Daten:** `S.topics[id].st`
- **Schalter:** –
- **Hängt zusammen mit:** Lernschritte.
- **Test:** `tools/pruefen/befunde.mjs` (D-1022-16)
- **Codes:** D-1022-16

### Erstes Lernen / Abschlussrunde
- **Was:** `learn`: Übungen der Lektion ohne KI-Übungen, bis `LEARN_MAX` = 15 (darüber Auswahl ohne Ruhe-Abzug), Lese-/Schreib-/Dialogaufgabe je eine Variante rotierend. Bewertet → Thema `learning`, Karten anlegen, `S.daily.newTopics++`, `refreshUnlocks`; unter 60 % kein Rückfall (Ease/Fehlschläge bleiben, Bereich B). Gestartet von Themenseite („Zu den Übungen“/„Abschlussrunde starten“) und vom Ende des Wörterlernens.
- **Wo:** `uebungen.js`: `startSession`, `startPicked`, `topicPool`, `LEARN_MAX`, `finishTopic`, `rateTopic`
- **Daten:** `S.active` {id, mode, gen, gsrc, idxs, rt, idx, results, d}, `S.topics[id]`, `S.daily.newTopics`
- **Schalter:** –
- **Hängt zusammen mit:** Freischaltung, Tageslimit neue Themen, Lernschritte (`startSession("learn")` leitet bei offenem Schritt zu `startStep` um, E-1202-10), Varianten-Rotation (Bereich C).
- **Test:** `tools/pruefen/durchlauf.mjs` („erstes Lernen 15“, Musterlösungen), `tools/pruefen/befunde.mjs` (E-1008-1 gesperrt), `tools/simulation.mjs`
- **Codes:** S-1014-3, E-1007-14, E-1008-1

### Regel ansehen („Open Book“)
- **Was:** In Schritt-Runden und in `learn` eines noch nicht gelernten Themas (nicht beim zweiten Versuch) blendet „📖 Regel ansehen“ die Theorie ein (im Schritt bis zu diesem Schritt). Die Übung zählt dann als Fehlversuch (0 Punkte, keine Teilpunkte) und kommt ohne Hilfe nochmal, ohne Eintrag in Fehlerliste/exLog/Statistik.
- **Wo:** `uebungen.js`: `peekAllowed`, `peekOn`, `peekHTML`, `peekOpen`, `record`; `start.js`: Aktion `peek`
- **Daten:** `S.active.pk`, `results[].peek`
- **Schalter:** –
- **Hängt zusammen mit:** Lernschritte (`stepTheory`), Rundenergebnis, Antwort ändern (stellt `pk` her), „Frag …“ vor dem Prüfen (ohne Folgen, K-KI-8).
- **Test:** `tools/pruefen/befunde.mjs` (peek, S-1014-54), `tools/simulation.mjs`
- **Codes:** S-1014-54

### Wortschatz-Pakete
- **Was:** Themen mit `wort: true` (Deutsch-Trainer w01–w06, `req: []`): kein „neues Thema“, keine Lernschritte, keine Freischalt-Runde, kein Langzeit-Check. „Wörter übernehmen“ → `learning`, alle Karten sofort im Vokabeltrainer, Termin = ⌈Wörter / Neue Wörter pro Tag⌉ + 2 Tage. „Heute“ bietet ein neues Paket nur an, wenn kein Paket mehr neue Karten hat und heute noch keins übernommen wurde; fällige Paket-Übungen nur unter „Mehr üben“.
- **Wo:** `lernen.js`: `isWordPack`, `wordPackOpen`, `nextWordPack`, `wordPackTake`; `termine.js`: `dueWordPacks`, `dueTopics`; `ansichten.js`: `renderToday`, `renderTopic`; `start.js`: `wordpack`
- **Daten:** `S.daily.newPacks`, `S.topics[w].due/.ai.reason`, `S.cards`
- **Schalter:** `S.settings.newCardsPerDay` (Tempo); Grenze 1 Paket/Tag fest
- **Hängt zusammen mit:** Vokabel-Tageslimit; Heute (Kandidat `wp`); Themenliste (Paket direkt öffnen umgeht Tagesgrenze, K-LP-6); Abgleich führt `newPacks` als Maximum zusammen (K-LP-3 behoben); bewertete Paket-Übungen zählen ins Themen-Tagesbudget (K-TE-16).
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-12, D-1014-44)
- **Codes:** S-1014-12, D-1014-24, D-1014-44

### Grammatik zuerst (grammarFirst)
- **Was:** Ändert „Heute“: Reihenfolge Wiederholung → neues Thema → Freischalt-Runde → Langzeit-Check → Vokabeln → Fehler → Wortpaket; ein Kartenrückstand pausiert keine neuen Themen; Vokabeln im Tagesplan „freiwillig“ (zählen nicht als Pflicht).
- **Wo:** `ansichten.js`: `renderToday` (`GF`, `order`, `backlog`, `plan[].opt`)
- **Daten:** –
- **Schalter:** `APP.features.grammarFirst` – Deutsch-Trainer `true`, Opi suomea `false`
- **Hängt zusammen mit:** Als Nächstes, Tagesplan, Rückstand-Sperre.
- **Test:** `tools/pruefen/befunde.mjs` (D-1014-43/-44 mit Gegenprobe), `tools/simulation.mjs`
- **Codes:** D-1014-43, D-1014-44

### Heute: „Als Nächstes“
- **Was:** Genau eine Hauptkarte. Vorrang: pausierte Runde → Einstufungstest (nur `ptOn()` und nicht fertig) → „Einstufungstest abgeschlossen“ (ohne Themen) → erster Kandidat in der Reihenfolge; ohne grammarFirst: fällige Wiederholung (nur innerhalb des Tagesbudgets, `dueTopicsToday`) → Vokabeln → Langzeit-Check → Fehler-Training → Wortpaket → neues Thema → Freischalt-Runde. Sonst „Heute erledigt“ mit Begründung (Rückstand / Tageslimit / alle Themen gelernt / allgemein).
- **Wo:** `ansichten.js`: `renderToday` (`cand`, `order`, `doneCard`); `termine.js`: `dueTopicsToday`, `dueTopics`, `weakPlanText`; `lernen.js`: `nextNewTopic`, `nextWordPack`, `dueToday`, `newCardsAvail`; `uebungen.js`: `checkDue`, `openErrors`
- **Daten:** `S.active`, `S.topics`, `S.cards`, `S.errors`, `S.daily`, `S.placement`
- **Schalter:** `APP.features.grammarFirst`, `APP.features.placement`, `S.settings.newTopicsPerDay`, `S.settings.maxReviews`, `S.settings.topicReviewsPerDay`
- **Hängt zusammen mit:** Thementermin (liest `topicDue` mit Schwächen-Vorzug), Tagesbudget für Themen (Bereich B), Tageslimits, Freischalt-Runde auf Heute, Wortpakete.
- **Test:** `tools/pruefen/befunde.mjs` (D-1014-43, Freischalt-Runde), `tools/simulation.mjs`
- **Codes:** E-1007-59, S-1014-8, D-1014-43, E-1202-2

### Tageslimit neue Themen und Rückstand-Sperre
- **Was:** Neues Thema auf „Heute“ nur, solange `S.daily.newTopics < newTopicsPerDay` (1–3, Standard 2), ein weiteres Thema mit neuen Themenwörtern nur, solange „Neue Wörter pro Tag“ nicht erreicht ist (`newTopicCapped`, das erste Thema des Tages geht immer, E-1207-44), und kein Rückstand: ohne grammarFirst mehr fällige Karten als `maxReviews` (wenn > 0), in beiden Apps mehr als 2 Tagesbudgets fällige Themen (`topicBacklog`, E-1202-11). Gezählt wird erst die bewertete Abschlussrunde (`rateTopic`), nicht Öffnen oder Lernschritte; Themenliste/Themenseite sind nicht gedeckelt.
- **Wo:** `lernen.js`: `newTopicCapped`; `ansichten.js`: `renderToday` (`capped`, `backlog`), `renderView` (Tageswechsel); `termine.js`: `topicBacklog`; `daten.js`: `migrate`; `abgleich.js`: `mergeStates` (Max je Tag); `uebungen.js`: `rateTopic`; `verwaltung.js`: `renderSettings` (`newtop`); `start.js` (Änderung)
- **Daten:** `S.daily.newTopics`, `S.daily.date`, `S.settings.newTopicsPerDay`, `S.settings.maxReviews`
- **Schalter:** `S.settings.newTopicsPerDay`, `S.settings.maxReviews`, `APP.features.grammarFirst`
- **Hängt zusammen mit:** Als Nächstes, Mehr üben (zeigt neues Thema nur ungedeckelt), Freischalt-Runde auf Heute (gedeckeltes neues Thema verhindert sie).
- **Test:** `tools/pruefen/durchlauf.mjs` (Rückstand verteilen; `newTopicCapped` erstes/zweites Thema, E-1207-44); `tools/simulation.mjs`
- **Codes:** E-1007-59, D-1014-44, E-1207-44

### Heute: Tagesplan
- **Was:** Karte „Tagesplan“ (sobald ein Thema gelernt ist oder Karten existieren): Themen wiederholen (Anzahl innerhalb des Tagesbudgets), Vokabeln (fällig + neu), Langzeit-Check (nur wenn fällig), Fehler-Training, je mit „Los“ und „x von y erledigt“.
- **Wo:** `ansichten.js`: `renderToday` (`plan`, `must`)
- **Daten:** wie Als Nächstes
- **Schalter:** `APP.features.grammarFirst` (Vokabeln `opt`)
- **Hängt zusammen mit:** Als Nächstes (gleiche Quellen, eigene Zählung).
- **Test:** `tools/pruefen/befunde.mjs` („von 2 erledigt“), `tools/simulation.mjs`
- **Codes:** E-1007-70, S-1014-8, D-1014-43

### Heute: Mehr üben
- **Was:** Eingeklappt, freiwillig: „Weitere Wiederholungen (n)“ (fällige Themen über dem Tagesbudget, E-1202-2), Gemischte Wiederholung (ab 2 gelernten Themen, ✓ wenn heute), Zusätzlich Vokabeln, fällige Wortpaket-Übungen, Wortpaket (wenn nicht Hauptkarte), neues Thema (ungedeckelt, wenn nicht Hauptkarte). Auf/zu wird je Gerät gemerkt.
- **Wo:** `ansichten.js`: `renderToday`; `termine.js`: `dueTopicsToday`; `uebungen.js`: `learningTopics`, `MIX_N`; `vokabeln.js`: `extraVocabText`
- **Daten:** `S.mixDay`, `CFG.moreOpen`
- **Schalter:** –
- **Hängt zusammen mit:** Wortpakete, Tageslimit neue Themen, Tagesbudget für Themen.
- **Test:** `tools/pruefen/befunde.mjs` (D-1014-44, E-1202-2)
- **Codes:** E-1007-16, D-1014-44, E-1202-2

### Heute: Kopf, Hinweise, Lehrer-Notiz und Nebenwirkungen
- **Was:** Begrüßung (`APP.greeting`), Fakten (Serie, gelernte Wörter, „Themen sicher x/Gesamt“), Link „Sicherung einspielen“ bei leerem Stand, Hinweis-Karte (KI-Übungen warten auf Claude, Dateifreigabe, nur lokal, Sicherung fällig), Notiz aus `S.reports[0]`. Öffnen von Heute stößt `maybeAutoGlobal`, `ownEnrich` und nach 5 s `genAutoStock` an.
- **Wo:** `ansichten.js`: `renderToday`, `greeting`; `lernen.js`: `streakNow`, `learnedWords`, `masteredTopics`
- **Daten:** `S.stats`, `S.reports`, `CFG.lastDevBackup`
- **Schalter:** –
- **Hängt zusammen mit:** KI-Gesamtanalyse, eigene Wörter, KI-Vorrat (werden durch bloßes Anzeigen ausgelöst).
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** E-1007-70

### Pausierte Runde
- **Was:** Höchstens eine Runde ist pausiert (`S.active`); sie steht auf Heute und der Themenseite ganz oben („Weitermachen“/„Runde verwerfen“). Jeder andere Rundenstart fragt vorher („Trotzdem neu starten“).
- **Wo:** `uebungen.js`: `guardActive`, `endActive`, `openSession`, `activeTitle`; `start.js`: `resume`, `discard`, `startanyway`
- **Daten:** `S.active`, `S.activeDone`
- **Schalter:** –
- **Hängt zusammen mit:** Als Nächstes (verdeckt alle Kandidaten), Freischalt-Runde (pausierte Voraussetzung wird nicht angeboten), Wörter zuerst (`vocabReady` bei pausierter Runde wahr).
- **Test:** `tools/pruefen/durchlauf.mjs`, `tools/simulation.mjs`
- **Codes:** –

### Themenliste
- **Was:** Tab Themen: Einstufungstest-Zeile (nur `ptOn()`), Prüfmodus-Hinweis, Knopf Grammatik-Übersicht, je Thema Nummer, Titel, `fi` · `lvl`, offene Voraussetzungen, Balken `last`, Abzeichen Gesperrt/Neu/Fällig/„in n Tagen“. Jedes Thema antippbar (auch gesperrte).
- **Wo:** `ansichten.js`: `renderTopics`, `topicBadge`, `reqOpenText`; `einstufung.js`: `placementTopicRow`
- **Daten:** `S.topics`, `topicDue`
- **Schalter:** `APP.features.placement`, `CFG.pruef`
- **Hängt zusammen mit:** Unterthemen, Freischaltung, Thementermin.
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** –

### Themenseite (gelerntes Thema)
- **Was:** Aktion je Lage: pausierte Runde fortsetzen; fällig → „Wiederholung starten“ (mit Schwächen-Grund); sonst nächster Termin + „Extra üben“ (ändert den Plan nicht); unter 80 % zusätzlich „Zeigen, dass ich es kann“ mit Liste der dadurch frei werdenden Themen; „Neue Übungen anfordern“ (wenn `genUnlockedFor` und KI bereit); letzte Notiz der KI; Theorie; Wortliste (nur mit Themenwörtern).
- **Wo:** `ansichten.js`: `renderTopic`; `uebungen.js`: `startSession` (`review`, `extra`)
- **Daten:** `S.topics[id]`, `S.active`
- **Schalter:** `APP.features.noTopicWords`
- **Hängt zusammen mit:** Freischalt-Runde, Thementermin, KI-Übungen.
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** –

### Thema zurücksetzen (und rückgängig)
- **Was:** Eingeklappt auf der Themenseite (erst wenn es etwas zu löschen gibt), Bestätigung „ZURÜCKSETZEN“ + Sicherungsdatei: Thema wird `new` (Plan geleert: `due` null, Ease 2,5, `hist` leer; Ergebnisse, `st`, exLog/exToday, laufende Runde gelöscht), optional auch seine Vokabeln; sonst bleibt „Wörter lernen“ erledigt. Kopien `-vor-reset` + `-vor-reset-info` erlauben „Zurücksetzen rückgängig machen“ (zweimal tippen, ersetzt den ganzen Stand über `replaceState`), solange das Thema seitdem nicht geübt wurde – nur auf diesem Gerät. Merkzeichen `S.resets[id]`: beim Abgleich kommen ältere Stände anderer Geräte nicht zurück (`applyResets`). Abhängige Themen bleiben frei.
- **Wo:** `ansichten.js`: `doResetTopic`, `resetTopic`, `resetUndoInfo`, `resetUndoHTML`, `undoReset`; `abgleich.js`: `applyResets`, `replaceState`; `start.js`: Aktionen `resettopic`, `topresetgo`, `topresetno`, `undoreset`
- **Daten:** `S.topics[id]`, `S.resets`, `S.restoreWins`, `S.exLog`, `S.exToday`, localStorage `<KEY>-vor-reset`, `<KEY>-vor-reset-info`
- **Schalter:** –
- **Hängt zusammen mit:** Freischaltung (kein Zurücksperren), Wörter zuerst (`vocabDone`), Abgleich (`S.resets`, Bereich F), Sicherheitskopien (`pruneCopies`), Höchstabstand (alte Schwächen-Treffer zählen weiter, K-TE-13).
- **Test:** `tools/pruefen/durchlauf.mjs` (`resetTopic`), `tools/pruefen/befunde.mjs` (S-1014-25), `tools/pruefen/sicherungen.mjs`
- **Codes:** S-1014-25

### Prüfmodus
- **Was:** Nur auf diesem Gerät: jedes Thema – auch gesperrte – zeigt volle Theorie, Wortliste und alle nicht ausgeblendeten Übungen mit Lösung, Hinweis und Erklärung. Ändert weder Lernstand noch Freischaltung; geübt wird nur in freien Themen.
- **Wo:** `ansichten.js`: `pruefOn`, `PRUEF_ART`, `pruefPreviewHTML`, `renderTopic`, `renderTopics`; `start.js`: `togglepruef`; `verwaltung.js`: `renderSettings`
- **Daten:** `CFG.pruef` (nie synchronisiert)
- **Schalter:** `CFG.pruef`
- **Hängt zusammen mit:** Lernschritte (zeigt alle Abschnitte), ausgeblendete Übungen.
- **Test:** `tools/pruefen/befunde.mjs` (Prüfmodus)
- **Codes:** S-1013-37

### Grammatik-Übersicht
- **Was:** Tab Themen → „📖 Grammatik-Übersicht“: volle Theorie aller nicht gesperrten Themen mit Theorie (auch neue und Wortpakete) zum Aufklappen; Vorlese-Knöpfe erst beim Aufklappen; „Zum Thema“.
- **Wo:** `ueberblick.js`: `renderGrammar`; `ansichten.js`: `renderView` (`CUR.view === "grammar"`); `start.js`: `grammar`, `back`; `lernen.js`: `decorateTheory`
- **Daten:** `CUR.view`
- **Schalter:** –
- **Hängt zusammen mit:** Lernschritte (zeigt gesperrte Abschnitte, K-LP-5).
- **Test:** `tools/pruefen/durchlauf.mjs` (Grammatik-Übersicht)
- **Codes:** –

### Lernkalender und Vorschau
- **Was:** Tab Fortschritt: 12 Wochen × 7 Tage, Stufen nach abgeschlossenen Runden je Tag (`dayLevel`), „x von 30 Tagen gelernt“, Serie; Vorschau fälliger Karten und Themen-Wiederholungen der nächsten 7 Tage (Überfälliges = heute). Leerer Stand → keine Karte. Jede Runde zählt über `bumpStreak` → `logDay`; einmalig aus `hist`/`c.last` ergänzt; max. 400 Tage, Abgleich: je Tag der höhere Wert.
- **Wo:** `ueberblick.js`: `logDay`, `capDays`, `seedDays`, `mergeDays`, `dayLevel`, `forecast`, `statsCardHTML`, `WEEKS`; `lernen.js`: `bumpStreak`, `streakNow`; `verwaltung.js`: `renderProgress`
- **Daten:** `S.days`, `S.stats.streak/.last`
- **Schalter:** –
- **Hängt zusammen mit:** Thementermin (`topicDue` mit Schwächen-Vorzug in der Vorschau), Abgleich.
- **Test:** `tools/pruefen/durchlauf.mjs` (Lernkalender, Vorschau)
- **Codes:** S-1012-125

## Knotenpunkte (A – Lernpfad)
- **Themenliste `TOPICS`:** BASE_TOPICS → Zwischenspeicher/OFFLINE_LESSONS (`loadRepoCache`) → `S.packs` (Lernstand/Abgleich/Import) → `loadRepoLessons` (ersetzt REPO_PACKS) → `rebuildTopics` (je ID die größere Fassung, Gleichstand: Repo) → `orderTopics`. Gewinnt: größte gültige Fassung; BASE_TOPICS immer.
- **Freischaltung (`status` locked → new):** `migrate` (Neuanlage `locked`, Reparatur `hist` → `learning`, `refreshUnlocks`) – ausgelöst von Start, Abgleich (`adoptState`/`replaceState`), Lektionen laden, Import → `rateTopic` (setzt `last`, dann `refreshUnlocks`). Eingabe ist allein `last` der Voraussetzungen (aus learn/review/unlock). Gewinnt: „frei“ ist endgültig; nur `resetTopic` setzt das eigene Thema auf `new`.
- **Thema `new` → `learning`:** `rateTopic` (erste bewertete Runde: learn, theoretisch auch review) → `wordPackTake` (Pakete) → `migrate`-Reparatur. Rückweg nur `resetTopic`. Danach gilt `stepNow = -1` unabhängig von `st`.
- **Lernschritt `S.topics[id].st`:** `stepFinish` (≥ 80 %, nur vorwärts) → Abgleich (der weitere gewinnt) → `resetTopic` (löscht). `learn` startet bei offenem Schritt den Schritt (E-1202-10).
- **„Als Nächstes“ (`nextKind`):** `S.active` > Einstufungstest > Kandidatenreihenfolge (`grammarFirst`) > `doneCard`. `capped` (Tageslimit/Rückstand) entfernt „neues Thema“; `blockingReq` nur ohne `nextNewTopic`. Gewinnt: erster Kandidat der Reihenfolge.
- **Tageszähler `S.daily`:** `renderView` und `migrate` (Tageswechsel: neues Objekt mit `newCards/newTopics/revTopics` = 0) → `rateTopic` (`newTopics` bzw. `revTopics`), `wordPackTake` (`newPacks`), Vokabelbewertung (`newCards/newRev/rev`) → `mergeStates` (gleicher Tag: Max je Feld, seit E-1202-2 auch `revTopics`/`newPacks`; anderer Tag: jüngerer Tag). Gewinnt: Maximum über Geräte.
- **`vocabDone`:** `startTopicVocab`/`finishVocab` (Zeitstempel) → `tvskip` („skip“) → `undoCard` (null) → `resetTopic` (alter Wert/„reset“ oder weg) → Abgleich (gesetzt gewinnt). Gelesen von `vocabReady`, `topicVocabPending`.
- **Theorie-Sichtbarkeit:** Themenseite und Open Book → `stepTheory` (gesperrte Abschnitte); Grammatik-Übersicht und Prüfmodus → volle `t.th`. Kein gemeinsamer Gewinner.
- **Thementermin (nur lesend hier, Regeln: b-termine.md):** `rateTopic`/KI → `blockCap` (≤ 7 Tage bei blockierten Abhängigen) → `topicDue` (Schwächen-Vorzug) → `dueTopicsToday` (Tagesbudget) – Heute liest das Budget, Themenliste und Vorschau `topicDue`.

## Konflikte und Lücken (A – Lernpfad)
- **K-LP-1 (hoch) ✔ behoben (E-1202-10: `startSession(…, "learn")` beginnt bei offenen Lernschritten mit dem Schritt, `finishVocab` bietet `steplearn`):** Lernschritte werden nach „Wörter lernen“ übersprungen. Opi suomea: alle Themen haben `steps` und Themenwörter; nach dem Wörterlernen bietet `finishVocab` als Hauptknopf „Weiter zu den Übungen“ = `data-act="learn"` → `startSession(id,"learn")` startet sofort die Abschlussrunde über das ganze Thema; nach der Bewertung ist das Thema `learning`, alle Schritte entfallen. Nur der Umweg „Zum Thema“ führt zu Schritt 1. `tools/pruefen/durchlauf.mjs` verlangt sogar `data-act="learn"` (Test-Grundthemen ohne `steps`), deshalb fällt es nicht auf. Datei: `vokabeln.js:finishVocab`, `uebungen.js:startSession`. Fix: in `finishVocab` wie bei `again` in `renderTopic` `steplearn` anbieten, solange `stepNow(id)` < Schrittzahl (zusätzlich `startSession("learn")` bei offenem Schritt auf `startStep` umleiten).
- **K-LP-2 (mittel) – ✔ behoben (E-1202-9):** Deutsch-Trainer (`noTopicWords`): nach der ersten bewerteten Runde eines Grammatikthemas meldet `rateTopic` „n neue Wörter warten im Bereich Vokabeln“, obwohl `addCards` keine Karten angelegt hat (außerdem fest „Vokabeln“ statt `APP.vocabName`). Datei: `uebungen.js:rateTopic` (`words`). Fix: nur bei `topicWords(t)` anzeigen und `APP.vocabName` nutzen.
- **K-LP-3 (niedrig) – ✔ behoben (E-1202-2):** `S.daily.newPacks` fehlt im Same-Day-Zweig von `mergeStates` (neues Objekt nur mit `newCards/newTopics/newRev/rev`) → nach einem Abgleich ist die Grenze „1 Wortpaket pro Tag“ zurückgesetzt; wirkt nur, wenn das vorige Paket schon ganz eingeführt ist (`wordPackOpen`). Datei: `daten.js:mergeStates`. Fix: `newPacks: Math.max(…)` ergänzen.
- **K-LP-4 (niedrig) ✔ behoben (E-1207-1: `reqInfo` behält unbekannte IDs als „fehlt“, `reqHint` erklärt, `renderTopic` sichert `S.topics[r]` ab):** Unbekannte `req`-ID (z. B. eine zur Laufzeit als ungültig übersprungene Lektion): `prereqMet` bleibt für immer falsch, aber `reqInfo` filtert die ID weg → Themenliste zeigt „Voraussetzungen erfüllt“ bei gesperrtem Thema, `blockingReq` findet nichts, und `renderTopic` wirft bei `S.topics[r].unlockFails` einen TypeError (Fehlerseite). Vor dem Push verhindert `statisch.mjs` den Fall nur für Dateien, nicht für zur Laufzeit verworfene Lektionen. Datei: `lernen.js:prereqMet`, `ansichten.js:reqInfo`/`renderTopic`. Fix: unbekannte IDs einheitlich behandeln (anzeigen als „fehlt“) und `S.topics[r]` absichern.
- **K-LP-5 (niedrig):** Grammatik-Übersicht (und Prüfmodus, dort gewollt) zeigt die volle Theorie neuer Themen mit Lernschritten, also auch die auf der Themenseite gesperrten Abschnitte späterer Schritte. Datei: `ueberblick.js:renderGrammar`. Fix: für `status === "new"` `stepTheory(t, stepNow(id))` verwenden.
- **K-LP-6 (niedrig):** Tageslimits wirken nur auf die Vorschläge von „Heute“: „Neue Themen pro Tag“ zählt erst die bewertete Abschlussrunde (Lernschritte nie), und über Themenliste/Themenseite lassen sich beliebig viele neue Themen bzw. Wortpakete (`wordPackTake` prüft weder `newPacks` noch `wordPackOpen`) am selben Tag beginnen. Datei: `ansichten.js:renderToday`, `lernen.js:wordPackTake`. Fix: bewusst so dokumentieren oder in `startStep`/`wordPackTake` dieselbe Grenze prüfen.
- **K-LP-7 (niedrig):** Deutsch-Trainer: Wortpakete stecken in `TOPICS` → „Du hast alle Themen gelernt … schick Claude deinen Bericht“ (`doneCard`) erscheint nie, solange ein Paket nicht übernommen ist, und „Themen sicher x/31“ (`masteredTopics`, `TOPICS.length`) zählt Pakete mit. Datei: `ansichten.js:renderToday`, `lernen.js:masteredTopics`. Fix: dort `!t.wort` filtern.
- **K-LP-8 (niedrig):** Text der Freischalt-Runde auf der Themenseite („alle n Übungen“ bzw. „25 aus n“) nimmt `t.ex.length` – zählt ausgeblendete Übungen mit und verschweigt, dass je Lese-/Schreib-/Dialogart nur eine Variante kommt. Datei: `ansichten.js:renderTopic`. Fix: Zahl aus `topicPool(id,false)` minus aussortierter Varianten berechnen.
- **K-LP-9 (niedrig):** `loadRepoLessons` vergleicht neue Repo-Fassungen mit `TOPICS` (enthält ggf. eine größere, von Hand eingespielte `S.packs`-Fassung): eine gültige Repo-Fassung, die kleiner als diese ist, gilt als „fehlerhaft“ (Toast), und die `S.packs`-Fassung wird in den Repo-Zwischenspeicher kopiert. Datei: `verwaltung.js:loadRepoLessons`. Fix: gegen `REPO_PACKS` statt `TOPICS` vergleichen.
- **K-LP-10 (niedrig, Design):** Deutsch-Trainer hat lange `req`-Listen (d16: 21 Voraussetzungen). Frei wird ein Thema nur, wenn alle gleichzeitig ≥ 80 % haben; jede Wiederholung unter 80 % in irgendeiner Voraussetzung blockiert erneut, `blockingReq` zeigt jeweils nur die erste. Entspricht der Regel von Matthias, kann aber den Fortschritt oft stocken lassen (gemildert durch `blockCap`). Datei: `lernen.js:prereqMet`, `ansichten.js:blockingReq`. Fix-Idee: nur direkte Voraussetzungen in `req` (transitiv ist schon abgedeckt) – inhaltliche Entscheidung.
