# F – Daten, Sync, Sicherungen, Bericht, Verwaltung, Oberfläche und Werkzeuge

Teil des Funktionsverzeichnisses – Index und Regeln: `docs/funktionen.md`.


App-Unterschiede (Tabelle im Index): `APP.features.placement` schaltet hier Einstufungs-Stand (`defaultState`, `hasProgress`, `mergePlacement`, `applyWipe`), Einstufungs-Import und Berichtsabschnitt frei; nur Opi hat `APP.ui` und `APP.exSeenBefore`.

### Lernstand S (Aufbau und Migration)
- **Was:** JSON je App unter `<APP.id>-v1`; `defaultState()` legt alle Felder an, `migrate()` ergänzt fehlende (Einstellungen/Statistik per Spread), legt Themenstände (`locked`) für neue Themen an, baut Karten gelernter Themen und eigener Wörter, setzt `daily` am neuen Tag zurück (`newCards/newTopics/revTopics` = 0), ruft `refreshUnlocks`.
- **Wo:** `daten.js`: `defaultState`, `migrate`, `hasProgress`, `KEY`
- **Daten:** alle `S.*` (Liste in `defaultState`), zusätzlich ohne Vorgabe: `settingsAt`, `resets`, `wiped`, `restoreWins`, `restored`, `wipeUndone`, `exToday`, `gloss`, `genUnlock`
- **Schalter:** `APP.features.placement` (`S.placement` über `defaultPlacement`)
- **Hängt zusammen mit:** läuft nach Laden, Abgleich, Import, Lektions-Update (`adoptState`, `replaceState`, `loadRepoLessons`, `importPack`)
- **Test:** `tools/pruefen/sprachen.mjs` (alter DT-Stand), `tools/pruefen/befunde.mjs` (E-1008-7)
- **Codes:** E-1007-66, E-1008-7

### Reparaturen beim Laden
- **Was:** Alte DT-Karten-IDs `-de`/`-en` → `<id>`/`<id>-r`; gesperrtes Thema mit Runden → `learning` (E-1008-1); Themenabstand höchstens `TOPIC_MAX_IV` Tage (`capTopicIntervals`); einmaliger exLog-Nachtrag aus `APP.exSeenBefore` (`seedExLog`, nur Opi).
- **Wo:** `daten.js`: `migrate`, `seedExLog`; `termine.js`: `capTopicIntervals`
- **Daten:** `S.cards`, `S.topics[].status/interval/due`, `S.exLog`, `S.exLogSeed`
- **Schalter:** `APP.exSeenBefore` (nur Opi gesetzt), `TOPIC_MAX_IV`
- **Hängt zusammen mit:** Lernstand S; überschreibt Thementermin (`due`) bei zu langem Abstand
- **Test:** `tools/pruefen/sprachen.mjs`, `tools/pruefen/befunde.mjs` (S-1014-17), `tools/pruefen/durchlauf.mjs` (E-1007-78)
- **Codes:** E-1008-1, S-1014-17, E-1007-78

### Lokales Speichern
- **Was:** `save()` setzt `S.updated`, merkt geänderte Einstellungen (`settingsAt`), schreibt sofort in localStorage (steht dort ein Stand eines anderen Tabs, den dieser Tab nicht kennt – `foreignLocal` vergleicht mit `LAST_TXT`, dem zuletzt selbst gelesenen/geschriebenen Text –, wird erst zusammengeführt und danach übernommen, E-1207-41), markiert `DIRTY`, stößt Sicherungsdatei und Cloud-Upload an (1,2 s, in einer Runde 30 s); `saveSoon` bündelt Tippen (400 ms), `flushSave` beim Verlassen; `navigator.storage.persist()` beim Laden.
- **Wo:** `daten.js`: `save`, `writeLocal`, `saveSoon`, `flushSave`, `readLocal`, `load`, `LAST_TXT`, `foreignLocal`
- **Daten:** `<APP.id>-v1`, `S.updated`, `S.settingsAt`, `SETTINGS_SNAP`, `DIRTY`
- **Schalter:** –
- **Hängt zusammen mit:** Cloud-Upload (`pushCloud`), Sicherungsdatei am PC (`autoFileBackup`), Speicher voll
- **Test:** `tools/pruefen/sync.mjs`, `tools/pruefen/durchlauf.mjs`
- **Codes:** E-1007-67, E-1007-82

### Speicher voll und Speicher-Warnung
- **Was:** Schlägt das Schreiben fehl (nicht bei `SecurityError`), löscht `freeRoom` schrittweise und versucht jedes Mal neu: 1. Lektions-Zwischenspeicher, 2. `-vor-*` außer `-vor-loeschen`, 3. `-defekt-`, 4. (nur Lernstand) die eigene `<KEY>-vor-loeschen` – nur Schlüssel mit eigenem `KEY`-Präfix, nie die der anderen App (E-1207-40, A-2); sonst Toast „Gerätespeicher voll“. Ab `STORE_WARN` = 3 Mio. Zeichen (ganzer Origin, auch die andere App) Warnung in Bericht und Einstellungen.
- **Wo:** `daten.js`: `writeLocal`, `saveCfg`, `freeRoom`, `storeChars`, `storeWarn`, `fmtMio`
- **Daten:** localStorage (alle Schlüssel)
- **Schalter:** `STORE_WARN`
- **Hängt zusammen mit:** opfert Lektions-Zwischenspeicher und Sicherheitskopien; Bericht-Kopfzeile, Einstellungen
- **Test:** `tools/pruefen/befunde.mjs` (Speicher-Warnung, Lektionen zuerst geopfert, fremde Lösch-Kopie bleibt), `tools/pruefen/sicherungen.mjs` (Löschen bei vollem Speicher)
- **Codes:** E-1007-68, E-1008-28, S-1012-125, E-1207-40 (A-2)

### Gerätekonfiguration CFG
- **Was:** Nur auf dem Gerät, nie synchronisiert, unter `<APP.id>-config`; ein anderer Tab lädt sie beim `storage`-Ereignis neu.
- **Wo:** `daten.js`: `loadCfg`, `saveCfg`, `CFG_KEY`; `ki.js`: `devId`
- **Daten:** `CFG.sbUrl/sbKey/session/lastMail/setupDone` (Cloud), `remoteAt/syncedAt/lastSnapDay` (Sync), `reportAt/reportHash/reportOk/reportErr/reportDelDay` (Bericht), `autoFile/autoFileName/lastFileWrite/lastDevBackup/backupSnooze` (Sicherung), `ai/aiCaps/aiDown/aiLog/aiModelFix` (KI), `voice/voiceWarnDay` (Stimme), `pruef` (Prüfmodus), `moreOpen` („Mehr üben“ offen), `devId`
- **Schalter:** –
- **Hängt zusammen mit:** Anmeldung, Sync, Bericht in die Cloud, Sicherungserinnerung, Nutzungsstatistik/Fehlerprotokoll (`devId`)
- **Test:** `tools/pruefen/sync.mjs` (zwei Tabs, Token)
- **Codes:** S-1012-125, E-1008-62, S-1013-37

### Lektions-Zwischenspeicher
- **Was:** Themen aus `lektionen.json` liegen getrennt unter `<APP.id>-lektionen` (`REPO_PACKS`), nie in S, Cloud, Kopien oder Sicherungsdatei; `S.packs` nur für von Hand eingespielte Pakete. Zusammenbau und Prüfung (`rebuildTopics`, `packOk`): a-lernpfad.md „Themenliste zusammenbauen“.
- **Wo:** `daten.js`: `REPO_KEY`, `loadRepoCache`, `saveRepoCache`, `trimRepoPacks`, `rebuildTopics`, `packOk`, `packSize`
- **Daten:** `<APP.id>-lektionen`, `S.packs`, `window.OFFLINE_LESSONS`
- **Schalter:** –
- **Hängt zusammen mit:** Speicher voll (wird zuerst geopfert), Notfall-Version (eingebettet), Lektionen laden
- **Test:** `tools/pruefen/befunde.mjs` (E-1008-7)
- **Codes:** E-1008-7, E-1008-12, E-1008-28

### Platzhalter für ausgeblendete Übungen → a-lernpfad.md
`AUS_STUB`/`slimPack` (daten.js) ersetzen `aus: true`-Übungen im Zwischenspeicher durch eine gültige mc-Hülle (Index bleibt). Beschreibung: a-lernpfad.md „Ausgeblendete Übungen“.

### Lektionen aus dem Repository laden → a-lernpfad.md
`loadRepoLessons` (verwaltung.js) beim Start, danach `loadGenVerdicts`; `DICT = null`. Beschreibung: a-lernpfad.md.

### Lektionspaket als Text einspielen → a-lernpfad.md
`importPack` → `S.packs` (synchronisiert; im Abgleich gewinnt das längere Paket). Beschreibung: a-lernpfad.md „Lektionspaket von Hand einspielen“.

### Themenreihenfolge und Unterthemen-Nummern → a-lernpfad.md
`orderTopics`, `subParent`, `topicNum` (daten.js). Beschreibung: a-lernpfad.md „Unterthemen“.

### Cloud einrichten und anmelden
- **Was:** Einrichtung (einmal je Gerät): Supabase-URL, anon-Key, E-Mail/Passwort (≥ 6), Anmelden/Registrieren oder „Ohne Cloud starten“; erste Verbindung führt zusammen, wenn beide Seiten Fortschritt haben, sonst Cloud übernehmen bzw. hochladen; gehört die Cloud-Zeile der anderen App, bricht `firstLink` sofort mit klarer Meldung ab und `doAuth` meldet ab (K-DA-11); Abmelden mit zweitem Tippen.
- **Wo:** `ansichten.js`: `renderSetup`, `doAuth`, `authErr`; `sync.js`: `authCall`, `setSession`, `firstLink`; `start.js`: `A.setup`, `A.setupdone`, `A.login`, `A.signup`, `A.logout`
- **Daten:** `CFG.sbUrl/sbKey/session/lastMail/setupDone/remoteAt`
- **Schalter:** `CFG.setupDone` (ohne: jede Ansicht zeigt die Einrichtung)
- **Hängt zusammen mit:** Zusammenführen, Sicherheitskopie `-vor-sync`, `sameApp`
- **Test:** keiner in `pruefen.mjs` (Geräte starten mit fertiger Session); `tools/simulation.mjs` (login/signup)
- **Codes:** E-1007-76, D-1025-22 (F6), E-1207-2 (K-DA-11)

### Anmelde-Token und Cloud-Anfragen
- **Was:** Alle Supabase-Aufrufe per REST mit Zeitlimit `SB_TIMEOUT` (25 s); Token wird 60 s vor Ablauf erneuert, bei 401 einmal erzwungen; 4xx außer 408/429 meldet ab (vorher Token eines anderen Tabs übernehmen), Netzfehler nie.
- **Wo:** `sync.js`: `fetchSB`, `authCall`, `ensureToken`, `sbFetch`, `sbBase`; `daten.js`: `cloudOn`, `uid`
- **Daten:** `CFG.session`
- **Schalter:** `window.OPI_SB_TIMEOUT` (Tests)
- **Hängt zusammen mit:** alle Cloud-Features; Sync-Status „Bitte neu anmelden“
- **Test:** `tools/pruefen/sync.mjs` (hängende Cloud, Start ohne Warten)
- **Codes:** S-1012-125, E-1010-4

### Hochladen mit Vergleich (und Ausweichweg NO_CAS)
- **Was:** `pushCloud` schreibt per PATCH nur, wenn `updated_at` der Cloud auf die Millisekunde gleich `CFG.remoteAt` ist (gte/lt); sonst holen, zusammenführen (nicht während Runde, Einstufungstest oder Schließen), bis 3 Versuche; leere Cloud → POST. Upload 1,2 s nach Änderung, in einer Runde 30 s, nach Rundenende ~1 s; alle 60 s erneut; beim Verlassen `keepalive` (< 60 000 Zeichen), beim Zurückkehren Nachholen (F2). Lehnt die Cloud den Vergleich ab (HTTP 400) oder bleibt ein PATCH wirkungslos: für die Sitzung `NO_CAS` = holen → zusammenführen → POST-Upsert, Grund ins Fehlerprotokoll; danach nachlesen – hat ein anderes Gerät gleichzeitig gespeichert, nächster Durchgang führt zusammen; `CFG.noCas` merkt den Ausweichweg 30 Tage (K-DA-4). Cloud-Zeile der anderen App → nichts schreiben, `foreignCloud` (K-DA-11).
- **Wo:** `sync.js`: `pushCloud`, `pushDone`, `fetchRemote`, `pgMs`, `foreignCloud`, `NO_CAS`; `daten.js`: `save`, `PUSH_TIMER`, `PUSH_AT`
- **Daten:** Tabelle `progress(user_id, data, updated_at)`, `CFG.remoteAt`, `CFG.syncedAt`, `CFG.noCas` (Zeitpunkt), `CFG.mergedRemote` (`updated` des zuletzt eingearbeiteten Cloud-Stands), `DIRTY`
- **Schalter:** `SESSION`, `ptBusy()`, `NO_CAS` (je Seitenaufruf)
- **Hängt zusammen mit:** Zusammenführen, Cloud-Tagesstände und Bericht in die Cloud (nach `pushDone`), Sync-Status, App-Fehler-Protokoll
- **Test:** `tools/pruefen/sync.mjs` (zwei Geräte, Rundenende, Schließen, Mikrosekunden, Ausweichweg, K-DA-4 gleichzeitiger POST, K-DA-11 fremde App)
- **Codes:** E-1007-82, E-1010-3, E-1010-4, D-1025-22, E-1207-2

### Abgleich beim Start und beim Zurückkehren
- **Was:** App zeigt sofort den lokalen Stand; `startupPull` holt die Cloud im Hintergrund, erst danach automatische Gesamtanalyse und `ownEnrich`. Cloud-Zeile der anderen App → zuerst abbrechen, nichts merken (K-DA-11). Cloud neuer und lokal ungesendet (`DIRTY` oder `S.updated !== CFG.syncedAt` – Gleichheit, kein Uhrvergleich; Mikrosekunden auf ms gekürzt – oder Ausweichweg in den letzten 30 Tagen, `CFG.noCas`, K-DA-4) → zusammenführen (`CFG.mergedRemote` merken, damit der Upload beim Schließen nicht erneut wartet), sonst ersetzen; Cloud älter/anders → hochladen. Nicht während Runde/Einstufungstest. Auch bei `visibilitychange`, `online`; neuer Tag → neu zeichnen.
- **Wo:** `sync.js`: `pullCloud`, `startupPull`, `pgMs`, `STARTUP_SYNCED`, `SHOWN_DAY`
- **Daten:** `CFG.remoteAt/syncedAt`, `DIRTY`, `-vor-sync`
- **Schalter:** –
- **Hängt zusammen mit:** Gesamtanalyse (wartet auf `STARTUP_SYNCED`), Zusammenführen, Theme (`applyTheme`)
- **Test:** `tools/pruefen/sync.mjs` (Uhr geht vor, Mikrosekunden, K-DA-4, K-DA-11), `tools/pruefen/befunde.mjs` (Gesamtanalyse nach Start-Abgleich)
- **Codes:** S-1012-121, S-1008-15, E-1010-3, E-1207-2

### Zusammenführen zweier Stände
- **Was:** `mergeStates(L, R)`: Thema mit jüngster Runde gewinnt, Runden beider Seiten im `hist` (max. 30), `best` = Max, Lernschritt `st` der weitere, bei Gleichstand früherer Termin; Karte mit jüngerem `last`; Listen vereinigt und gekappt (gelöst bleibt gelöst); Zähler Max; `daily` gleicher Tag Max je Feld (auch `revTopics`, `newPacks`), sonst jüngerer Tag; Einstellungen: ganzes Objekt mit neuerem `settingsAt`; `sinceGlobal` vom Gerät mit jüngster Gesamtanalyse; je-Gerät-Objekte (`aiStats`, `exStats`, `usage`, `listen`) nach Umfang.
- **Wo:** `abgleich.js`: `mergeStates`, `topicAct`; `daten.js`: `mergeAppErr`, `mergeUsage`; `wortschatz.js`: `mergeOwn`; `ueberblick.js`: `mergeDays`; `ki-ueben.js`: `mergePractice`; `ki-pruefung.js`: `mergeWeak`; `bewertung.js`: `mergeSlips`, `mergeUnlearned`, `mergeExFlags`, `mergeTidEi`; `vokabeln.js`: `mergeVocAlt`; `verlauf.js`: `mergeHistory`; `uebungen.js`: `mergeExLog`, `capErrors`; `lernen.js`: `mergeExStats`; `einstufung.js`: `mergePlacement`; `ki-auswertung.js`: `genReviewCap`; `ki.js`: `auditCap`
- **Daten:** fast alle `S.*` (nicht: `S.app`, `S.v`)
- **Schalter:** –
- **Hängt zusammen mit:** Hochladen, Abgleich, zweiter Tab, erste Verbindung; am Ende überschreiben Zurücksetzen-/Lösch-Merkzeichen
- **Test:** `tools/pruefen/sync.mjs` (Abgleich-Wächter E-1207-13: jedes Feld aus `defaultState()` und jedes `S.<name>` im Code braucht ein Beispiel und bleibt in beiden Richtungen erhalten; Ausnahmen `v`, `app`, `updated`), `tools/pruefen/durchlauf.mjs` (Einstellungen, Pakete, Fehlerprotokoll/Nutzung/exLog), `tools/pruefen/befunde.mjs` (je Liste „Abgleich …“), `tools/pruefen/ki.mjs`
- **Codes:** S-1012-124, S-1014-1, E-1007-67, E-1007-63, E-1207-13

### Zurücksetzen- und Lösch-Merkzeichen im Abgleich
- **Was:** `applyResets`: ein Thema, dessen letzte Runde vor `resets[id].at` liegt, bekommt den zurückgesetzten Stand (mit `voc` auch Karten), ältere Fehler/exLog fallen weg (max. 50 Merkzeichen). `applyWipe`: alles vor `wiped` (Themen, Karten, Fehler, Berichte, Listen, Verlauf `history` (E-1031-1), eigene Wörter, Lerntage, exLog, Zähler, pausierte Runde, Einstufung) fällt weg. Beides gilt nicht, wenn der Zeitpunkt in einem Wiederherstellungsfenster `restoreWins` (from, at] liegt. `applyRestore` (E-1203-2, K-DA-2): was ein anderes Gerät im Fenster (from, at] einer eingespielten Sicherung gelernt hat, fällt weg. `fixMarks` (E-1207-41, A-1) läuft zuerst: eine Marke (`wiped`, `resets[id].at`) mehr als `MARK_SKEW` = 5 min nach der Uhr dieses Geräts (Uhr des löschenden Geräts ging vor) wird auf jetzt gekappt; `S.clockFix` {alt: neu} merkt die Kappung und wird mitsynchronisiert, damit alle Geräte dieselbe Marke nutzen und sie nicht wandert (bei zwei Kappungen gilt die frühere). Marken bleiben in Gerätezeit (kein Uhr-Ausgleich), weil sie mit den Zeitstempeln desselben Geräts verglichen werden. Restrisiko: Daten eines dritten Geräts mit ebenfalls vorgehender Uhr, die vor dem Löschen entstanden, können bleiben.
- **Wo:** `abgleich.js`: `fixMarks`, `MARK_SKEW`, `applyResets`, `applyWipe`, `applyRestore`, `stateLatest`, `RESTORE_LISTS`, `restoreWins`, `inWins`, `dropOld`, `wdKey`, `cardMod`
- **Daten:** `S.resets`, `S.wiped`, `S.restoreWins` (max. 10), `S.restored`, `S.wipeUndone`, `S.clockFix` (max. 30)
- **Schalter:** –
- **Hängt zusammen mit:** Thema zurücksetzen, Fortschritt löschen, Sicherung einspielen/älteren Stand laden (setzen Fenster); läuft als Letztes in `mergeStates` und gewinnt
- **Test:** `tools/pruefen/sync.mjs` (Löschen/Wiederherstellen über die Cloud), `tools/pruefen/befunde.mjs` (S-1014-25, S-1014-1, E-1031-1, E-1207-41 Y6/Y6b/Y7)
- **Codes:** E-1007-69, S-1014-25, E-1031-1, E-1207-41

### Pausierte Runde → c-runden.md
`S.active` wird synchronisiert; Abgleich: lokale vor Cloud-Runde, nie eine in `activeDone` (max. 20), gleiche Runde → die mit mehr Ergebnissen; `applyWipe` verwirft alte Runden. Beschreibung: c-runden.md „Pause und Fortsetzen“.

### Zweiter Tab
- **Was:** `storage`-Ereignis: neuerer Lernstand eines anderen Tabs derselben App wird zusammengeführt (`takeLocal`; nicht während einer Runde neu gezeichnet), Konfiguration neu geladen. Hat ein Tab das Ereignis verpasst (im Hintergrund eingefroren), führt `writeLocal` vor dem Schreiben zusammen, und `checkLocal` holt den Stand bei `visibilitychange` (sichtbar) und `pageshow` (aus dem Zwischenspeicher des Browsers) nach (E-1207-41, A-3).
- **Wo:** `sync.js`: Listener `storage`, `pageshow`, `visibilitychange`; `daten.js`: `takeLocal`, `checkLocal`, `foreignLocal`; `abgleich.js`: `adoptState`; `start.js`: `onStateReplaced`
- **Daten:** `<APP.id>-v1`, `<APP.id>-config`
- **Schalter:** –
- **Hängt zusammen mit:** Zusammenführen, Token-Übernahme
- **Test:** `tools/pruefen/sync.mjs` (zwei Tabs, S6b veralteter Tab)
- **Codes:** E-1007-64, E-1207-41

### Sichere Übernahme fremder Stände
- **Was:** `adoptState` baut den neuen Stand, migriert und rollt bei Fehler zurück (Eintrag im Fehlerprotokoll); `sameApp` lehnt Daten mit fremdem `app` ab; `replaceState` (ganzen Stand ersetzen) prüft, übernimmt `wiped`/`resets`, legt Wiederherstellungsfenster an, legt die Kopie des alten Stands vor dem Ersetzen an (`mustCopy`: ohne Kopie abbrechen, E-1207-40). Nach jeder Übernahme (Abgleich, erste Verbindung, Wiederherstellen, zweiter Tab, Start, Rückkehr, neuer Tag) meldet `daten.js` sich nur über `onStateReplaced(reason, show)` (`start.js`): verwirft `DICT`/`EXSENT`, setzt das Farbschema, zeichnet mit `show` neu (nicht während einer Runde) und zeigt einen Meldungstext. `daten.js` ruft `render`/`applyTheme` nie direkt auf (E-1207-16).
- **Wo:** `abgleich.js`: `adoptState`, `sameApp`, `replaceState`; `start.js`: `onStateReplaced`
- **Daten:** `S.restoreWins`, `SETTINGS_SNAP`
- **Schalter:** –
- **Hängt zusammen mit:** Abgleich, zweiter Tab, Import, älterer Stand, Rückgängig, Nachtmodus, Wörterbuch, Beispielsatz
- **Test:** `tools/pruefen/durchlauf.mjs` (Paket C); `statisch.mjs` (kein `render`/`applyTheme` in `daten.js`, `abgleich.js`, `sync.js`); `befunde.mjs` (zweiter Tab über `onStateReplaced`, E-1207-16)
- **Codes:** E-1007-64, E-1007-66, E-1207-16

### Sync-Status und Hinweise
- **Was:** Anzeige oben rechts (Synchronisiert ✓, Speichert …, Offline, Lokal gespeichert, Sync-Fehler, Bitte neu anmelden, Lädt …, „Cloud gehört zur anderen App · lokal gesichert“ mit einmaligem Hinweis, `foreignCloud`, K-DA-11); einmaliger Hinweis auf pausiertes Supabase-Projekt; Abbrüche im Hintergrund/≤ 5 s nach Rückkehr nicht ins Fehlerprotokoll.
- **Wo:** `daten.js`: `setSync`; `sync.js`: `syncHint`, `syncErrQuiet`, `foreignCloud`, `VIS_AT`
- **Daten:** –
- **Schalter:** –
- **Hängt zusammen mit:** Hochladen, Abgleich, App-Fehler-Protokoll
- **Test:** `tools/pruefen/befunde.mjs` (Hintergrund-Abbruch)
- **Codes:** E-1009-8, E-1207-2

### Supabase wach halten und Zugriffsschutz prüfen
- **Was:** Workflow alle 3 Tage: Anfrage an `progress`; ohne Anmeldung dürfen `progress`, `snapshots`, `berichte` weder lesbar noch beschreibbar sein (sonst rot). Prüft die Form von `SUPABASE_URL`, meldet curl-Fehler verständlich (Adresse nicht gefunden / nicht erreichbar / pausiert) und legt bei zwei roten Läufen hintereinander ein Issue an, wenn keins offen ist (E-1207-33). Rechte: nur lesen + Issues (E-1207-34).
- **Wo:** `.github/workflows/supabase-wach-halten.yml`
- **Daten:** Secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY` (je Repo)
- **Schalter:** ohne Secrets übersprungen
- **Hängt zusammen mit:** Cloud-Sync, Tagesstände, Bericht in die Cloud
- **Test:** keiner
- **Codes:** E-1008-12, E-1010-6, E-1207-33, E-1207-34

### Sicherheitskopien im Gerät
- **Was:** `safeCopy` legt `<KEY>-vor-sync|-vor-import|-vor-wiederherstellung|-vor-reset|-vor-reset-info|-vor-loeschen` an (Fehler nie werfend, Rückgabe true/false). Den Zeitpunkt jeder `-vor-`-Kopie merkt sie in `<KEY>-kopien-zeit` (`COPY_TIMES`, `copyTimes`; die Kopie selbst bleibt unverändert einspielbar, E-1031-1). `pruneCopies` beim Start: Alter = Kopierzeitpunkt (ohne Angabe: `updated` des kopierten Stands), neueste allgemeine Kopie bleibt, ältere nach `COPY_DAYS` = 7 Tagen weg, Zeitpunkte entfernter Kopien werden vergessen; Reset-Kopie bis Rückgängig oder 7 Tage; `-defekt-` bleibt, bis sie nach Bestätigung gelöscht wird (K-DA-9); `-vor-loeschen` bleibt. `freeRoom` opfert `-defekt-` erst nach allen anderen Kopien.
- **Wo:** `daten.js`: `safeCopy`, `pruneCopies`, `freeRoom`, `brokenCopies`, `COPY_DAYS`, `COPY_TIMES`, `copyTimes`
- **Daten:** localStorage `<APP.id>-v1-vor-*`, `-defekt-<ms>`, `-kopien-zeit` ({Name: Zeitpunkt})
- **Schalter:** `COPY_DAYS`
- **Hängt zusammen mit:** Speicher voll (opfert sie), Löschen/Zurücksetzen rückgängig, Rettungsansicht (lädt sie mit herunter)
- **Test:** `tools/pruefen/befunde.mjs` (D-1014-81, E-1031-1)
- **Codes:** D-1014-81, S-1012-126, E-1031-1, E-1207-2 (K-DA-9)

### Unlesbarer Speicher und Rettungsansicht
- **Was:** Unlesbarer Lernstand → `-defekt-<Zeit>`, App startet leer; „Heute“ zeigt dann „Unlesbarer Lernstand aufgehoben“ mit „Rohdaten sichern“ und „Löschen“ (Rückfrage), bis die Kopie gelöscht ist (K-DA-9); gesperrter Speicher → Hinweis. Startfehler → Rettungsansicht mit „Rohdaten sichern“ (alle `<id>-v1*` + S, nie CFG) und „Neu laden“; bei Mischversions-Fehlern einmal automatisch neu laden (≤ alle 10 min). Ansichtsfehler → Hinweiskarte.
- **Wo:** `daten.js`: `load`, `brokenCopies`; `start.js`: `rescue`, `rescueId`, `rescueKey`, `showViewError`, `A.rescuedl`, `A.dropbroken`, `A.reload`, Listener `error`; `ansichten.js`: `render`, `renderToday`
- **Daten:** `<APP.id>-v1-defekt-*`, `sessionStorage <id>-neustart`
- **Schalter:** –
- **Hängt zusammen mit:** Sicherung einspielen (versteht Rohdaten-Datei über `rawPick`: bester lesbarer Stand statt leerem `aktuell`), App-Fehler-Protokoll
- **Test:** `tools/pruefen/sync.mjs` (kaputte Daten, K-DA-9, Startfehler), `tools/pruefen/befunde.mjs` (alte `-defekt-`-Kopie bleibt)
- **Codes:** E-1007-69, E-1207-2 (K-DA-9)

### Sicherung herunterladen/teilen und Erinnerung
- **Was:** Datei `<id>-sicherung-<Datum>.json` per Teilen-Menü (Handy) oder Download; Erinnerung auf „Heute“ täglich ohne Cloud, wöchentlich mit Cloud, nie mit Sicherungsdatei am PC; „Später“ = 1 Tag. Nach gescheitertem Teilen wird heruntergeladen, die Erinnerung bleibt.
- **Wo:** `verwaltung.js`: `downloadBackup`, `shareBackup`, `markBackup`, `backupDue`, `backupName`, `CAN_SHARE_FILE`, `dl`; `start.js`: `A.download`, `A.sharebackup`, `A.backuplater`; `ansichten.js`: `renderToday`
- **Daten:** `CFG.lastDevBackup`, `CFG.backupSnooze`, `S.lastBackup`
- **Schalter:** –
- **Hängt zusammen mit:** Sicherungsdatei am PC (schaltet Erinnerung ab), `cloudOn` (Takt)
- **Test:** `tools/pruefen/statisch.mjs` (Knopf vorhanden), `tools/simulation.mjs`
- **Codes:** –

### Backup kopieren und Sicherung einspielen
- **Was:** „Backup kopieren“ zeigt S als Text; „Sicherung einspielen“ nimmt Datei oder Text, auch Rohdaten-Datei und (DT) Einstufungs-Export; vor jedem Einspielen Rückfrage (`importAsk`: Datum, Karten und Runden beider Stände via `stateSummary`, Warnung bei Datei ohne Fortschritt, Hinweis bei älterer Sicherung, F7); ersetzt den Stand (`replaceState(d, "-vor-import", true)`: Kopie zuerst – scheitert sie, wird abgebrochen, A-5). Einstellungen zeigen `COPY_DAYS` lang „Stand vor dem Einspielen zurückholen“ (`importCopy`, `importUndoHTML`, `undoImport`, A-4).
- **Wo:** `verwaltung.js`: `importText`, `importAsk`, `stateSummary`, `rawPick`, `showOut`, `copyOut`; `ansichten.js`: `importCopy`, `importUndoHTML`, `undoImport`; `abgleich.js`: `replaceState`; `start.js`: `A.undoimport`, `A.export`, `A.importopen`, `A.importdo`, `A.pasteimport`, `A.copy`, change `impfile`
- **Daten:** `S.lastBackup`, `-vor-import`, `S.restoreWins`
- **Schalter:** `APP.features.placement` (`ptImport`)
- **Hängt zusammen mit:** Zurücksetzen-/Lösch-Merkzeichen (neutralisiert sie im Fenster), Hochladen
- **Test:** `tools/pruefen/durchlauf.mjs` (Rohdaten, F7), `tools/pruefen/sicherungen.mjs` (Sicherungsdatei einspielen), `tools/pruefen/befunde.mjs` (Rückfrage, Abbruch ohne Kopie, Rückgängig)
- **Codes:** D-1025-22 (F7), E-1007-69, E-1207-2 (K-DA-9: Rohdaten → bester Stand), E-1207-40 (A-4, A-5)

### Automatische Sicherungsdatei am PC
- **Was:** Nur Chrome/Edge (`showSaveFilePicker`): Datei wählen, wird 3 s nach jeder Änderung überschrieben; Dateizugriff in IndexedDB; nach Neustart ggf. „Sicherungsdatei freigeben“; Ändern/Aus (zweimal tippen). `setupAutoFile` meldet Erfolg zurück, neu gezeichnet wird in den Aktionen (E-1207-16).
- **Wo:** `daten.js`: `setupAutoFile`, `stopAutoFile`, `writeAutoFile`, `autoFileBackup`, `idb`, `idbGet`, `idbSet`, `HAS_FSA`, `NEED_FILE_PERM`; `start.js`: `A.autofile`, `A.autofilechange`, `A.autofileoff`, `A.fileperm`
- **Daten:** IndexedDB `<APP.id>`/`kv`/`fileHandle`, `CFG.autoFile/autoFileName/lastFileWrite`
- **Schalter:** `HAS_FSA`
- **Hängt zusammen mit:** Sicherungserinnerung (aus), Lokales Speichern, App-Fehler-Protokoll (Schreibfehler über `appErrLog`, E-1207-40/H-2)
- **Test:** keiner in `pruefen.mjs`; `tools/simulation.mjs`
- **Codes:** E-1207-40 (H-2)

### Cloud-Tagesstände und „Älteren Stand laden“
- **Was:** Nach dem ersten erfolgreichen Upload des Tages je Gerät Upsert in `snapshots(user_id, day)`; älter als 30 Tage gelöscht. Einstellungen listen die Tage; Laden mit zweitem Tippen ersetzt den Stand (Kopie `-vor-wiederherstellung`); Daten der anderen App werden mit klarer Meldung abgelehnt (K-DA-11). Tagesstände entstehen nur nach eigenem Schreiben – bei fremder `progress`-Zeile also nie.
- **Wo:** `sync.js`: `cloudSnapshot`; `ansichten.js`: `listSnaps`, `loadSnap`; `start.js`: `A.snaps`, `A.loadsnap`
- **Daten:** Tabelle `snapshots`, `CFG.lastSnapDay`
- **Schalter:** –
- **Hängt zusammen mit:** Hochladen (`pushDone`), `replaceState`/Wiederherstellungsfenster
- **Test:** keiner in `pruefen.mjs`; `tools/simulation.mjs` (loadsnap)
- **Codes:** –

### Fortschritt löschen und Rückgängig
- **Was:** „LÖSCHEN“ eintippen (OE/UE erlaubt), vorher Sicherungsdatei (Abbruch = nichts gelöscht), Kopie `-vor-loeschen` (bei vollem Speicher erst nach zweitem Tippen ohne Kopie), dann `defaultState` + `wiped`; „Gelöschten Stand wiederherstellen“, solange kein neuer Fortschritt da ist.
- **Wo:** `ansichten.js`: `doDeleteAll`, `undoDelete`, `deletedCopy`, `backupBefore`, `confirmOk`, `DEL_NOCOPY`; `start.js`: `A.reset`, `A.resetgo`, `A.resetno`, `A.undodelete`
- **Daten:** `S.wiped`, `-vor-loeschen`
- **Schalter:** –
- **Hängt zusammen mit:** `applyWipe` (verteilt das Löschen), `replaceState` (Rückgängig über `restoreWins`)
- **Test:** `tools/pruefen/sicherungen.mjs`, `tools/pruefen/sync.mjs`
- **Codes:** E-1007-69, S-1012-126

### Thema zurücksetzen und Rückgängig → a-lernpfad.md
Datenseite: Kopien `-vor-reset`/`-vor-reset-info`, Merkzeichen `S.resets` (siehe „Zurücksetzen- und Lösch-Merkzeichen“). Beschreibung: a-lernpfad.md.

### Notfall-Version
- **Was:** App als eine HTML-Datei (CSS, alle Skripte und `lektionen.json` als `OFFLINE_LESSONS` eingebettet), läuft ohne Internet; eigener Speicherort (file://), daher dort Sicherung einspielen.
- **Wo:** `verwaltung.js`: `buildOfflineHTML`, `downloadOffline`; `start.js`: `A.offline`
- **Daten:** `window.OFFLINE_LESSONS`
- **Schalter:** –
- **Hängt zusammen mit:** Lektions-Zwischenspeicher (Fallback), Platzhalter
- **Test:** `tools/pruefen/sicherungen.mjs`
- **Codes:** E-1008-7

### Bericht für Claude
- **Was:** Text aus Kopf (Version, KI, Geräte, Gerätespeicher) und Abschnitten der Fach-Dateien: Lernstand bis WEITERE RUNDEN (`progressSummary`, `activityLine`), Einstufung (`ptReport`, nur DT), EIGENE WÖRTER (`ownReport`), FREIES SCHREIBEN (`practiceReport`), SCHWÄCHEN/FEHLERARTEN (`weakReport`, `kindReport`), AUSRUTSCHER/NOCH NICHT GELERNT?/FEHLERMELDUNGEN (`slipReport`, `unlearnedReport`, `exFlagReport`), ANTWORT GEÄNDERT (`editReport`), VERLAUF (`histReport`), ÜBUNGSSAMMLUNG/KI-PROTOKOLL/APP-FEHLER/NUTZUNG (`poolReport`, `aiReport`, `appErrReport`, `usageReport`), KI-ÜBUNGEN und VOKABEL-ANTWORTEN ZUR PRÜFUNG (`genReportSection`, `vocAltReportSection`). KI-Antworten als Stichprobe (alle ⚑, 8 falsch, 6 übrige je Art).
- **Wo:** `verwaltung.js`: `buildReport`, `AUDIT_BAD`, `AUDIT_OK`; `start.js`: Aktionen `report`, `reportnow`, `ptreport`
- **Daten:** liest fast alle `S.*`, `CFG.ai`, `APP_VERSION`
- **Schalter:** `APP.features.placement` (Abschnitt Einstufung)
- **Hängt zusammen mit:** Bericht in die Cloud, Verlauf, App-Fehler-Protokoll, Nutzung
- **Test:** `tools/pruefen/durchlauf.mjs` (Bericht-Ergänzungen), `tools/pruefen/befunde.mjs` (je Abschnitt), `tools/pruefen/ki.mjs`
- **Codes:** S-1014-13, E-1008-43, E-1007-28

### Bericht in die Cloud
- **Was:** Mit Schalter: nach erfolgreichem Upload höchstens alle 30 min und nur bei geändertem Inhalt (Hash ohne „Stand:“) Upsert in `berichte(user_id, tag)`; > 30 Tage alte Einträge täglich gelöscht. Claude liest mit eigenem Lese-Konto (`tools/bericht-holen.mjs --liste|--tag|--app DT`).
- **Wo:** `verwaltung.js`: `reportUpload`, `reportHash`, `REPORT_EVERY`; `sync.js`: `pushDone`; `start.js`: `A.togglereport`; `tools/bericht-holen.mjs`
- **Daten:** Tabelle `berichte`, `S.settings.cloudReport`, `CFG.report*`; Umgebung `OPI_*`/`DT_*` (URL, Key, Lese-Konto) für das Leseskript
- **Schalter:** `S.settings.cloudReport` (Vorgabe aus, nur mit Cloud sichtbar)
- **Hängt zusammen mit:** Hochladen, Bericht für Claude
- **Test:** `tools/pruefen/sync.mjs` (E-1010-6, Leseskript)
- **Codes:** E-1010-6

### Verlauf
- **Was:** Kurzer Eintrag `{d, k, lvl?, t, w, ok, weak, sl, f?, fq?, vr}` nach jeder Gesamtanalyse, jedem Langzeit-Check und sonst höchstens wöchentlich nach einer Themenrunde; max. `HIST_MAX` = 400; Karte „Verlauf“ (8 Einträge, Trend gegen Stand ≥ 14 Tage älter, ±5 %, neue Schwächen ≥ 2) und Bericht VERLAUF (`HIST_REP` = 15 Einträge). Seit E-1202-5 (Langzeit-Verlauf): `f` = Fehlerarten der letzten 30 Tage (`histKinds`, höchstens 8), `fq` = Übungsarten bisher `{Typ: [Versuche, richtig]}`, `vr` = gelernte Karten je Richtung; der Trend nennt die Quoten je Übungsart seit dem Vergleichsstand (`histQuota`); ältere Einträge als MONATSÜBERSICHT (`histMonths`: je Monat letzter Stand, Ø %, Schwächen, Fehlerarten, Quoten); älter als `HIST_SLIM` = 180 Tage behalten nur die Monats-letzten Einträge `f`/`fq` (`histSlim`).
- **Wo:** `verlauf.js`: `histAdd`, `histTick`, `histWeak`, `histKinds`, `histSlim`, `histQuota`, `histTop`, `histMonths`, `histMonth`, `histTrend`, `histCardHTML`, `histReport`, `mergeHistory`, `HIST_KIND`, `HIST_REP`, `HIST_SLIM`
- **Daten:** `S.history`
- **Schalter:** –
- **Hängt zusammen mit:** Gesamtanalyse (`ki-auswertung.js`), Langzeit-Check/Rundenende (`uebungen.js`), Schwächenliste (`S.weak`), Ausrutscher (`S.slips`), Fortschritt-Ansicht
- **Test:** `tools/pruefen/befunde.mjs` (Verlauf, E-1202-5)
- **Codes:** S-1013-39, E-1202-5

### App-Fehler-Protokoll
- **Was:** Skriptfehler, unbehandelte Promises, Ansichts- und Aktionsfehler, Sync-/Lade-/Speicherprobleme als `{d, dev, w, m}` (Meldung ≤ 160 Zeichen, gleiche Meldung am selben Ort ≤ 1×/Stunde), max. 40; Bericht APP-FEHLER (30 Tage, 20 Zeilen).
- **Wo:** `daten.js`: `appErrLog`, `mergeAppErr`; `start.js`: Listener `error`/`unhandledrejection`, `showViewError`; `verwaltung.js`: `appErrReport`
- **Daten:** `S.appErr`
- **Schalter:** –
- **Hängt zusammen mit:** löst `saveSoon` aus (macht den Stand „ungesendet“), Sync-Status (`syncErrQuiet` unterdrückt)
- **Test:** `tools/pruefen/durchlauf.mjs` (Fehlerprotokoll), `tools/pruefen/sync.mjs`
- **Codes:** E-1007-13, E-1010-3

### Nutzungsstatistik
- **Was:** Jedes Antippen eines `data-act`-Knopfs zählt je Gerät und Aktion; Bericht NUTZUNG summiert über Geräte; Abgleich je Gerät Maximum.
- **Wo:** `daten.js`: `usageAdd`, `mergeUsage`; `start.js`: Listener `click`; `verwaltung.js`: `usageReport`
- **Daten:** `S.usage`, `CFG.devId`
- **Schalter:** –
- **Hängt zusammen mit:** Bericht (auch „Geräte mit Daten“ = Zahl der usage-Geräte)
- **Test:** `tools/pruefen/durchlauf.mjs` (Nutzung)
- **Codes:** E-1007-19

### Einstellungen-Seite und Lernplan-Einstellungen
- **Was:** Zahnrad oben rechts. Lernplan: Neue Wörter/Tag (5–50, Vorgabe 10), Zusätzliche Vokabeln/Runde (5–50, 10), Wiederholungen/Tag (50–300, 0 = ohne Limit, 150), Themen-Wiederholungen/Tag (1–4, 0 = alle, Vorgabe 2; E-1202-2), Neue Themen/Tag (1–3, 2); dazu KI, Schwächen vorziehen, Nachtmodus, Prüfmodus, Bericht (auch in die Cloud), Vorlesen, Stimme, Sicherungen, Lektionspaket, Rückgängig, Löschen.
- **Wo:** `verwaltung.js`: `renderSettings`; `start.js`: `A.toggleai`, `A.toggleweak`, `A.toggleauto`, `A.toggleslow`, `A.togglepruef`, `A.togglereport`, change `newper`/`extranum`/`maxrev`/`revtop`/`newtop`/`voicesel`
- **Daten:** `S.settings.newCardsPerDay/extraCards/maxReviews/topicReviewsPerDay/newTopicsPerDay/ai/slow/autoplay/cloudReport/theme/weakPlan` (synchronisiert, `settingsAt`), `CFG.pruef`, `CFG.voice`
- **Schalter:** `WEAK_TAGS` (Zeile „Schwächen vorziehen“), `APP.features.grammarFirst` (DT: `maxReviews` nur Tagesdeckel)
- **Hängt zusammen mit:** Kartenplan/Heute (lesen die Werte), Zusammenführen (ganzes Objekt, neueres gewinnt), Fortschritt löschen (setzt zurück)
- **Test:** `tools/pruefen/durchlauf.mjs` (Ansichten, Einstellungen-Abgleich), `tools/pruefen/befunde.mjs` (Schalter vorhanden), `tools/simulation.mjs` (jede change-Einstellung)
- **Codes:** E-1007-72, E-1007-67, E-1008-62, S-1013-37

### Nachtmodus
- **Was:** Auto/Hell/Dunkel; Auto folgt `prefers-color-scheme` live; setzt `data-theme` auf `<html>`; Teil der synchronisierten Einstellungen.
- **Wo:** `start.js`: `applyTheme`, `DARK_MQ`, `A.theme`
- **Daten:** `S.settings.theme`
- **Schalter:** –
- **Hängt zusammen mit:** Abgleich (nach Übernahme über `onStateReplaced`, E-1207-16), `farben.css`/`app.css`
- **Test:** `tools/simulation.mjs`
- **Codes:** –

### Start der App
- **Was:** `init`: Kopf/Tabs aus `APP` (`landscape`), `load`, Theme, `render`; danach `startupPull`, `checkVersion` (+ alle 15 min), Sicherungsdatei schreiben, `loadRepoLessons` → `loadGenVerdicts`, Service Worker (nur https). Fehler → Rettungsansicht.
- **Wo:** `start.js`: `init` (IIFE), `landscape`; `daten.js`: `load`
- **Daten:** –
- **Schalter:** –
- **Hängt zusammen mit:** alle Daten-Features; Reihenfolge der Skripte in `index.html`
- **Test:** `tools/pruefen/sync.mjs` (Start bei hängender Cloud, Startfehler), `tools/pruefen/statisch.mjs` (Syntax, doppelte Namen)
- **Codes:** S-1008-15

### Ereignisse und Tastatur
- **Was:** Ein Klick-Listener für alle `data-act` (Tabelle `A`, zählt Nutzung, Fehler → Hinweis) und `data-ch`; `input` aktiviert Lösch-/Zurücksetz-Knopf erst beim richtigen Wort; `change` für Auswahlfelder/Import; Tastatur: Enter prüft/weiter, Vokabeln 1–4 und Leertaste (Bereich E). Verlassen der Runde zählt offenes „Nur vertippt“ (`typoCommit`).
- **Wo:** `start.js`: `A`, Listener `click`/`input`/`change`/`keydown`; `daten.js`: `toast`, `showBtns`, `CHECK_BTNS`
- **Daten:** `SESSION`, `CUR`
- **Schalter:** –
- **Hängt zusammen mit:** Nutzungsstatistik, App-Fehler-Protokoll
- **Test:** `tools/pruefen/statisch.mjs` (Aktionen ↔ Knöpfe), `tools/simulation.mjs` (Abdeckung jeder Aktion)
- **Codes:** E-1010-5, S-1012-117

### Navigation, Tabs und Kopf
- **Was:** Vier Tabs (Heute, Themen, Vokabeln/Wörter, Fortschritt) + Zahnrad; Beschriftung, Logo, Landschaft usw. aus `APP`; `renderView` zeigt ohne `CFG.setupDone` die Einrichtung und setzt `daily` am neuen Tag zurück; Unteransichten Thema, Grammatik-Übersicht, Einstufungstest.
- **Wo:** `ansichten.js`: `setTab`, `render`, `renderView`; `start.js`: `landscape`, `A.tab`, `A.topic`, `A.grammar`, `A.back`, `A.pt`
- **Daten:** `CUR`, `CFG.setupDone`
- **Schalter:** `APP.tabs`, `APP.features.placement` (`CUR.arg === "pt"`)
- **Hängt zusammen mit:** Start, Einrichtung
- **Test:** `tools/pruefen/durchlauf.mjs` (alle Ansichten 390 px)
- **Codes:** E-1007-72

### Versionsprüfung
- **Was:** Veröffentlichung legt `version.json` `{v: Commit}` ab; erster Abruf merkt die Version, weicht eine spätere ab (alle 15 min, beim Zurückkehren), erscheint „Neue Version verfügbar – Jetzt neu laden“ (Runde bleibt in `S.active`). `version.json` geht am Service Worker vorbei (K-DA-15). Nebenbei prüft `clockCheck` die Geräteuhr gegen die `Date`-Kopfzeile der Antwort (vorsichtig: Spanne aus Anfragedauer und `Age`; ob GitHub Pages die Kopfzeile verlässlich setzt, ohne Quelle): Abweichung > 1 min → `CFG.clockOff`, > 5 min → Hinweis (Toast, Fehlerprotokoll, Bericht, Einstellungen, `clockWarn`) (E-1207-41).
- **Wo:** `start.js`: `checkVersion`, `showUpdate`, `APP_VERSION`, `clockCheck`, `clockWarn`, `CLOCK_WARN`; `sw.js`
- **Daten:** `version.json`, `CFG.clockOff`
- **Schalter:** –
- **Hängt zusammen mit:** Bericht-Kopf (App-Version), Engine-Übernahme (liest Opi-`version.json`), Service Worker
- **Test:** `tools/pruefen/sicherungen.mjs` (Neue Version), `tools/pruefen/befunde.mjs` (Uhr-Prüfung, E-1207-41)
- **Codes:** E-1207-41

### Service Worker und Offline
- **Was:** Eigener Cache je App-Pfad; Netz zuerst (Seite mit `no-cache`), nach 6 s oder bei Netzfehler/404/5xx die gespeicherte Kopie; zur aktuellen Startseite werden alle `?v=`-Dateien geholt und ältere `?v=`-Fassungen entfernt; Skripte nie durch HTML ersetzt.
- **Wo:** `sw.js`: `CACHE`, `FILES`, `syncVersion`, Listener `install`/`activate`/`fetch`
- **Daten:** Cache Storage `lern-<Pfad>`
- **Schalter:** –
- **Hängt zusammen mit:** Veröffentlichen (`?v=` im `index.html`), Versionsprüfung, Lektionen laden (auch offline aus Cache)
- **Test:** `tools/pruefen/hilfen.mjs` (Service-Worker-Test)
- **Codes:** D-1025-24, S-1012-125, E-1007-69

### Prüfen und veröffentlichen
- **Was:** Workflow bei Push/PR/Knopf: Playwright 1.56.1 (Cache, 3 Versuche, 270 s), `node tools/pruefen.mjs` mit `BASIS` = Vorgänger-Commit; nur auf `main` bei Erfolg: `_site` aus Engine-Dateien + `lektionen.json` + `ki-pruefung.json`, `version.json`, `?v=<sha7>` an Skripten/CSS, Pages-Deploy mit zweitem Versuch.
- **Wo:** `.github/workflows/pruefen-und-veroeffentlichen.yml`
- **Daten:** `version.json`
- **Schalter:** –
- **Hängt zusammen mit:** Versionsprüfung, Service Worker, Engine-Übernahme
- **Test:** –
- **Codes:** D-1025-1, D-1025-27

### Engine-Übernahme in den Deutsch-Trainer
- **Was:** Workflow (nur außerhalb opi-suomea) täglich 03:17 UTC und auf Knopf: holt den in Opi veröffentlichten Commit aus `version.json`, kopiert alle Dateien aus `tools/engine-dateien.txt` (weicht eine Workflow-Datei ab, übernimmt der Lauf nichts und endet rot, E-1203-4; früher nur Warnung, nicht kopiert), prüft mit DT-Inhalten, committet, pusht und startet „Prüfen und veröffentlichen“. Nie zwei Läufe gleichzeitig (`concurrency`); scheitert der Push, erst `pull --rebase`, dann ein zweiter Versuch (E-1207-34). Alle Workflows: fremde Actions auf Commit-Hash gepinnt, npm-Pakete mit fester Version, minimale `permissions:`.
- **Wo:** `.github/workflows/engine-uebernehmen.yml`, `tools/engine-dateien.txt`
- **Daten:** –
- **Schalter:** –
- **Hängt zusammen mit:** Prüfen und veröffentlichen, Versionsprüfung
- **Test:** keiner (Lauf im DT-Repo)
- **Codes:** E-1008-8, D-1025-1, D-1025-27, E-1203-4, E-1207-34

### Prüfskript tools/pruefen.mjs
- **Was:** Ruft die Module der Reihe nach auf; Kurzmodus nur ✗/! + Schlusszeile (`--lang` alles). `statisch` (Syntax, doppelte Namen, Aktionen ↔ Knöpfe, lektionen.json, ki-pruefung.json, Prüfliste, Lernschritte, Prüfvermerke, Vorgriff, Nur-anhängen gegen BASIS, Funktionsverzeichnis, Geheimnis-Scan aller Git-Dateien auf Schlüssel/Tokens/Supabase-Adressen/E-Mail-Adressen – meldet nur Datei:Zeile, E-1207-35), `hilfen` (Server, nachgebaute Supabase, Service Worker), `durchlauf` (App mit Test-Inhalten, Formate, Abgleich, Bericht), `sync` (zwei Geräte/Tabs, Löschen, hängende Cloud, Startfehler), `ki` (nachgebautes Gemini), `sicherungen`, `sprachen` (Deutsch als Lernsprache), `befunde` (Einzelbefunde), `inhalte` (echte Inhalte der App).
- **Wo:** `tools/pruefen.mjs`, `tools/pruefen/*.mjs`, `tools/test-app.js`, `tools/test-app-de.js`, `tools/test-inhalte.js`, `tools/test-lektionen.json`
- **Daten:** –
- **Schalter:** `--lang`, Umgebung `BASIS`, `WORTCHECK`
- **Hängt zusammen mit:** Prüfen und veröffentlichen, Engine-Übernahme
- **Test:** –
- **Codes:** S-1008-102, E-1008-9, D-1014-78, E-1202-8, E-1207-35

### Simulation
- **Was:** Langzeit-Simulation (Standard 90 Tage) mit verschobener Uhr, zwei Geräten, nachgebauter Supabase/Gemini/Claude, Bedienung über Knöpfe; Abdeckungskontrolle (jede Aktion, Ansicht, Übungsart, KI-Art, Einstellung, sonst Problem; Ausnahmen `EXEMPT`); Optionen per Umgebung (`DAYS`, `APP_ROOT`, `WEAK_TOPIC`, `GAP` …, Lernmodell-Modus).
- **Wo:** `tools/simulation.mjs`
- **Daten:** –
- **Schalter:** Umgebungsvariablen
- **Hängt zusammen mit:** einzige Prüfung für Anmeldung, Tagesstände, Sicherungsdatei am PC
- **Test:** –
- **Codes:** E-1007-83, S-1014-14

### Werkzeuge für Claude (thema, vorgriff, verbformen, quellen, ci-status, lint)
- **Was:** `thema.mjs`: Themen kompakt ausgeben (`--th`, `--ex`, `--schritt k` …), `--vermerk` schreibt Prüfvermerke. `vorgriff.mjs`: Formen späterer Themen/Schritte in selbst zu bildenden Antworten (Marker `lektionen/vorgriff.json`). `verbformen.mjs`: Verbkarten mit Formzeilen gegen DWDS-Flexionstabellen (nur Deutsch, Netz, auf Abruf). `quellen.mjs`: Wiktionary-Kurzauszug je Wort (`--sprache fi|de`, `--quelle`, `--datei`). `ci-status.mjs`: eine Zeile je GitHub-Prüflauf (`--warten`, `--repo`; Exit 1 bei Fehlschlag). `lint.mjs` (E-1207-14): alle Skripte in der Reihenfolge von `index.html` als ein gemeinsamer Bereich durch ESLint (nur Fehlerregeln: unbekannte Namen, doppelte Deklarationen und Schlüssel, Unbenutztes, Unerreichbares); Meldung als `datei:zeile`; läuft im Workflow vor der Prüfung.
- **Wo:** `tools/thema.mjs`, `tools/vorgriff.mjs`, `tools/verbformen.mjs`, `tools/quellen.mjs`, `tools/ci-status.mjs`, `tools/lint.mjs`
- **Daten:** `lektionen/pruefvermerke.json`, `lektionen/vorgriff.json`, Cache `<tmp>/dwds`
- **Schalter:** Kommandozeilen-Optionen; `GH_TOKEN`/`GITHUB_TOKEN` (ci-status, nur bei Ablehnung)
- **Hängt zusammen mit:** `statisch.mjs` (Prüfvermerke, Vorgriff als Hinweis, Aufruf-Tests), Quellenpflicht (CLAUDE.md)
- **Test:** `tools/pruefen/statisch.mjs`; `verbformen.mjs` keiner
- **Codes:** S-1008-103, D-1014-62, D-1021-12, T-1012-20, T-1012-13

## Knotenpunkte (F)
- **Gespeicherter Lernstand (`<id>-v1`):** `save`/`saveSoon` → `loadRepoLessons`/`importPack` (`migrate` + `save`) → `storage`-Ereignis (zweiter Tab, Merge) → `pullCloud` (ersetzen oder Merge) → `pushCloud` (Merge bei Konflikt) → `firstLink` → `replaceState` (Import, älterer Stand, Rückgängig) → `doDeleteAll`/`resetTopic`. Gewinnt: der letzte Schreiber; inhaltlich `mergeStates`, darin zuletzt `applyResets` und `applyWipe` (außer im `restoreWins`-Fenster).
- **Cloud-Zeile `progress`:** `pushCloud` (PATCH mit Vergleich, bei Konflikt Merge und neuer Versuch), `firstLink`/leere Cloud (POST), NO_CAS (Upsert). Gewinnt: mit Vergleich nie ein Überschreiben; im NO_CAS-Pfad der letzte POST.
- **Ungesendet-Merker (`DIRTY`, `CFG.syncedAt`):** `save`/`saveSoon`/`appErrLog` setzen → `pushDone`, `pullCloud`, `firstLink` löschen; entscheidet in `pullCloud` zwischen Ersetzen und Zusammenführen.
- **Einstellungen `S.settings`:** Auswahl/Schalter (`save` setzt `settingsAt`) → `migrate` (fehlende Felder) → `mergeStates` (ganzes Objekt, neueres `settingsAt`) → `replaceState` (`settingsAt` der Sicherung) → `doDeleteAll` (Vorgaben). Gewinnt: jüngstes `settingsAt`.
- **Pausierte Runde `S.active`:** Start (`guardActive`) → Pause → `endActive` → `mergeStates` (lokal vor Cloud, `activeDone` sperrt, mehr Ergebnisse gewinnen) → `applyWipe`. Gewinnt: `activeDone`.
- **Stand nach Zurücksetzen/Löschen:** `resetTopic`/`doDeleteAll` setzen Merkzeichen → anderes Gerät führt zusammen → `applyResets`/`applyWipe` ersetzen Älteres → `replaceState` legt Fenster an, in dem sie nicht gelten. Gewinnt: Merkzeichen, außer ein späteres Einspielen.
- **Sicherheitskopien:** `safeCopy` → `freeRoom` (bei vollem Speicher, feste Reihenfolge) → `pruneCopies` (Start) → `undoReset`. Gewinnt: der aktuelle Stand vor jeder Kopie.
- **Themenliste `TOPICS`:** siehe a-lernpfad.md (größte gültige Fassung je ID).
- **Sicherungserinnerung:** `CFG.lastDevBackup` → `CFG.backupSnooze` → `CFG.autoFile` (schaltet ab) → `cloudOn` (1 bzw. 7 Tage). Gewinnt: `autoFile`.

## Konflikte und Lücken (F)
- **K-DA-1 (mittel) – ✔ behoben (E-1031-1):** `applyWipe` filtert jetzt auch `history` (Feld `d`); offen bleiben `aiAudit`, `aiStats`, `created`. Test `befunde.mjs`. Früher: „Fortschritt löschen“ verspricht, auch den Verlauf auf allen Geräten zu löschen, aber `applyWipe` filtert `S.history` nicht (ebenso bleiben `aiAudit`, `aiStats`, `S.created` per Minimum). `daten.js:applyWipe`. Fix: `history` (und `aiAudit`) in die Filterliste aufnehmen, `created` vom löschenden Gerät.
- **K-DA-2 (mittel) – ✔ behoben (E-1203-2):** `applyRestore` (nach `applyWipe` in `mergeStates`) verwirft alles aus den Fenstern (max(`from`, `fc`), at] eingespielter Sicherungen mit bekanntem Stand (`from` > 0 und `fc` = jüngster Inhalt der Sicherung, `stateLatest`, weil `updated` nach einem Abgleich älter sein kann als enthaltene Runden; Fenster älterer Versionen ohne `fc` wirken nur auf Merkzeichen): Themen mit Runde im Fenster nimmt es von der anderen Seite (Runden im Fenster aus `hist`, `best` neu), Karten mit `cardMod` im Fenster ebenso (sonst neu), Listen mit `d`, eigene Wörter (`u`), `exLog` (`s`), pausierte Runde. Lerntage und Zähler bleiben.
- **K-DA-3 (mittel) – ✔ behoben (E-1203-4):** Weicht eine Workflow-Datei ab, übernimmt „Engine übernehmen“ nichts und endet rot (`::error::` je Datei), bis der Hauptchat den Workflow im anderen Repo eingetragen hat.
- **K-DA-4 (niedrig) ✔ behoben (E-1207-2: nach dem POST nachlesen, `CFG.noCas` → Holen führt 30 Tage lang zusammen; Test `sync.mjs`):** NO_CAS ist nicht atomar (holen → mergen → POST): bei zwei Geräten gewinnt der letzte POST; der Verlierer hat `syncedAt = S.updated` gesetzt und übernimmt später den Cloud-Stand ohne Merge. `daten.js:pushCloud/pullCloud`. Fix: nach dem POST erneut lesen bzw. `syncedAt` erst danach setzen.
- **K-DA-5 (niedrig):** „Fortschritt löschen“ setzt auch alle Einstellungen zurück und verteilt sie mit neuem `settingsAt`; der Dialog sagt es nicht. `ansichten.js:doDeleteAll`. Fix: `S.settings`/`settingsAt` übernehmen.
- **K-DA-6 (niedrig):** Nach geopfertem Lektions-Zwischenspeicher (`freeRoom`) meldet `loadRepoLessons` alle Lektionen als „neu“; offline ohne SW-Kopie fehlen sie ganz. `verwaltung.js:loadRepoLessons`. Fix: Themen mit Eintrag in `S.topics` als bekannt zählen.
- **K-DA-7 (niedrig):** `S.lastBackup` wird geschrieben und synchronisiert, aber nie gelesen; „Backup kopieren“ beendet die Erinnerung nicht. `start.js` Aktion `export`, `verwaltung.js:backupDue`. Fix: Feld entfernen oder nutzen.
- **K-DA-8 (niedrig) – ✔ behoben (E-1031-1):** `safeCopy` merkt den Kopierzeitpunkt in `-kopien-zeit`, `pruneCopies` misst daran (Rückfall `updated`) und liest Kopien nur noch ohne Zeitangabe. Test `befunde.mjs`. Früher: `pruneCopies` altert allgemeine Kopien nach `updated` des gesicherten Stands statt nach Kopierzeit → eine frische `-vor-sync`-Kopie eines lange unbenutzten Geräts verschwindet beim nächsten Start. `daten.js:pruneCopies`. Fix: Kopierzeitpunkt mitspeichern.
- **K-DA-9 (niedrig) ✔ behoben (E-1207-2: Hinweis auf „Heute“, Löschen nur nach Bestätigung, `freeRoom` opfert sie zuletzt, `rawPick`; Tests `sync.mjs`, `befunde.mjs`):** Unlesbarer Lernstand: ohne Cloud startet die App leer ohne Hinweis, die `-defekt-`-Kopie verschwindet nach 7 Tagen; Einspielen einer Rohdaten-Datei nimmt `aktuell` (leer). `daten.js:load/pruneCopies`, `verwaltung.js:importText`. Fix: Hinweis + Löschen nur nach Bestätigung.
- **K-DA-10 (niedrig):** `replaceState` ignoriert das Ergebnis von `safeCopy`, obwohl die Rückfrage eine Kopie verspricht (S-1012-126). Fix: bei fehlgeschlagener Kopie warnen wie `doDeleteAll`.
- **K-DA-11 (niedrig) ✔ behoben (E-1207-2: `pullCloud`/`pushCloud` brechen bei fremder Zeile vor allem anderen ab – vorher merkte `pullCloud` deren Zeitstempel und der nächste Upload überschrieb sie –, `firstLink` bricht ab, Hinweis `foreignCloud`; Test `sync.mjs`):** Teilen beide Apps ein Supabase-Konto, überschreiben sich die Tagesstände und `progress` bleibt „Sync-Fehler“; nur ein Hinweistext schützt. `daten.js:cloudSnapshot`, `ansichten.js:loadSnap`. Fix: `firstLink` bricht bei fremdem `app` klar ab; Tagesstand nur bei eigener `progress`-Zeile.
- **K-DA-12 (niedrig):** `stats.sessions`/`reviews` werden beim Abgleich als Maximum statt Summe geführt – offline auf zwei Geräten Geübtes zählt zu niedrig. `abgleich.js:mergeStates`. Fix: Zähler je Gerät (wie `usage`).
- **K-DA-13 (niedrig):** Einstellungen werden als ganzes Objekt nach `settingsAt` übernommen: Theme auf Gerät A und Wörter/Tag offline auf Gerät B → eine Änderung geht verloren. Fix: Zeitstempel je Einstellung.
- **K-DA-14 (niedrig, unsicher):** `backupBefore` meldet Erfolg, sobald `dl()` nicht wirft; scheitert der Download still, wird ohne Datei gelöscht/zurückgesetzt (Rückgängig-Kopie und Cloud bleiben). `ansichten.js:backupBefore`.
- **K-DA-15 (niedrig, unsicher) ✔ behoben (E-1207-41: `sw.js` lässt `version.json` durch):** `version.json` läuft durch den Service Worker; bei > 6 s Netz kommt die alte Kopie → später unnötiger Hinweis „Neue Version“. `sw.js`, `start.js:checkVersion`. Fix: `version.json` vom Cache-Fallback ausnehmen.
- **Lücke:** Kein Test in `pruefen.mjs` für `firstLink`, `loadSnap`, Sicherungsdatei am PC (nur Simulation) und die Engine-Übernahme.
