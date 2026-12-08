# Bereich A – Fortschritt und Daten (Gesamtprüfung Dezember 2026)

Stand: 8.12.2026. Prüfung ohne Änderung an der App. Prüfmaßstab ist die Forderung von Matthias: „Fortschritt geht nie
verloren, PC und Handy synchron, Fail-safes Pflicht, jederzeit alle Daten exportierbar.“

## Methode

- Code gelesen: `js/daten.js` (Datenmodell, Speichern, Sicherheitskopien), `js/abgleich.js` (Zusammenführen),
  `js/sync.js` (Cloud), `js/verwaltung.js` (Sicherung, Import), `js/ansichten.js` (Wiederherstellen, Löschen,
  Zurücksetzen), `js/start.js` (Rettungsansicht), `js/einstufung.js` (`mergePlacement`).
- Tests mit node: Die echte Engine (alle `js/*.js` in der Reihenfolge von `index.html`) läuft in einer vm-Sandbox mit
  nachgebautem `localStorage` (mit Speichergrenze und künstlichen Fehlern), DOM-Attrappe, abgeschaltetem Netz und
  verstellbarer Uhr. **Es gab keine Anfragen an Supabase.** Skripte und Rohergebnisse liegen im Scratch-Ordner
  (`env.mjs`, `t-migrate.mjs`, `t-speicher.mjs`, `t-merge.mjs`, `t-import.mjs`). Sie gehören nicht ins Repo.
- Zeilenangaben beziehen sich auf den Stand von `main` am 7.12.2026.

## Befunde

Schwere bedeutet: **hoch** = Fortschritt kann im normalen Gebrauch verloren gehen; **mittel** = Verlust ist in
seltenen, aber realistischen Fällen möglich, oder ein Fail-safe fehlt; **niedrig** = es geht um Anzeige oder
Komfort, oder um Daten, die man auf anderem Weg zurückbekommt.

### A-1 Eine falsch gehende Uhr beim Löschen oder Zurücksetzen löscht später Gelerntes auf anderen Geräten – mittel

- **Befund:** „Fortschritt löschen“ (`S.wiped`) und „Thema zurücksetzen“ (`S.resets[id].at`) verwenden die
  Geräteuhr. Beim Abgleich gilt alles mit einem Zeitstempel vor dieser Marke als „alt“ und fällt weg. Geht die Uhr
  des löschenden Geräts vor, verschwinden auch Runden und Karten, die ein anderes Gerät **nach** dem Löschen bzw.
  Zurücksetzen gelernt hat. Das gilt, bis die echte Zeit die falsche Marke eingeholt hat. Schon wenige Minuten
  Abweichung reichen.
- **Beleg:**
  - `ansichten.js:518` (`S.wiped = Date.now()`)
  - `abgleich.js:391` (`old = d => d < W`)
  - `abgleich.js:278` (Zurücksetzen: `a < r.at`)
  - `abgleich.js:94` (Grenze für den Verlauf)
  - `abgleich.js:306` (`dropOld`) für Karten
- **Testfälle:**
  - Y6: Die Uhr geht 2 h vor. Die Runde und die Karte, die 1 h nach dem echten Löschen entstanden sind, gehen
    verloren.
  - Y6b: Die Uhr geht 5 min vor. Eine Runde 2 min nach dem Löschen geht verloren.
  - Y7: Zurücksetzen mit einer Uhr, die 2 h vorgeht. Die Runde und die Karte danach gehen verloren.
- **Empfehlung:** Die Abweichung der Geräteuhr beim Sync messen, zum Beispiel über den `Date`-Header der
  Supabase-Antwort, und in `CFG` speichern. Die Marken `wiped` und `resets` damit korrigiert setzen. Zusätzlich eine
  Toleranz einbauen: Was ein Gerät gelernt hat, nachdem es die Marke bekommen hat, bleibt immer erhalten.
- **Aufwand:** mittel (Sync-Logik, Simulation nötig).

### A-2 Speicher voll: Opi löscht die Rückgängig-Kopie des Deutsch-Trainers – mittel

- **Befund:**
  - Beide Apps liegen unter derselben Adresse (`klinsermatthias-cmd.github.io`) und teilen sich deshalb den
    `localStorage`.
  - Ist der Speicher voll, opfert `freeRoom` als letzten Schritt die Kopie `-vor-loeschen`. Der Filter prüft dabei
    nur das Ende des Schlüssels, nicht das Präfix der App.
  - Dadurch löscht Opi auch `deutsch-trainer-v1-vor-loeschen` und umgekehrt. Damit ist die einzige lokale Kopie weg,
    mit der man „Fortschritt löschen“ der anderen App rückgängig machen kann.
  - Die anderen Filter sind richtig mit `KEY` versehen.
- **Beleg:** `daten.js:472` (`k => k.endsWith("-vor-loeschen")`) im Vergleich zu `daten.js:469` und `daten.js:471`.
- **Testfall:** S3. Der Opi-Speicher ist voll und es gibt eine DT-Kopie `-vor-loeschen`. Ergebnis: Die DT-Kopie
  wurde gelöscht, der DT-Lernstand selbst blieb erhalten.
- **Empfehlung:** `k === KEY + "-vor-loeschen"`. Dazu eine Zeile in der Prüfliste: „Kein `localStorage`-Filter ohne
  `KEY`-Präfix“ (automatisch in `pruefen.mjs` prüfbar).
- **Aufwand:** klein.

### A-3 Ein veralteter zweiter Tab überschreibt den Gerätespeicher – mittel

- **Befund:**
  - `writeLocal` schreibt den Stand des eigenen Tabs, ohne vorher nachzusehen, ob ein anderer Tab inzwischen Neueres
    gespeichert hat.
  - Gegen Überschreiben schützt nur das `storage`-Ereignis.
  - Ein Tab, der das Ereignis verpasst hat, bekommt den neueren Stand nicht. Das passiert zum Beispiel bei einem
    eingefrorenen Hintergrund-Tab auf dem Handy oder bei einer Seite aus dem Back-Forward-Cache.
  - Beim Zurückkehren (`visibilitychange`) wird nur die Cloud gefragt, nicht der Gerätespeicher. Einen
    `pageshow`-Handler gibt es nicht.
  - Ohne Cloud ist das im anderen Tab Gelernte danach nur zurückzuholen, wenn dieser Tab noch offen ist (S6c).
  - Mit Cloud holt der CAS-Abgleich es meist zurück.
- **Beleg:**
  - `daten.js:449–461` (`writeLocal`)
  - `sync.js:479–497` (`storage`)
  - `sync.js:448–469` (`visibilitychange` ohne Lesen des Gerätespeichers)
- **Testfälle:**
  - S6a: Der zweite Tab bekommt das Ereignis und übernimmt die Änderung. OK.
  - S6b: Ein Tab hat das Ereignis verpasst und speichert. Die Karte des anderen Tabs ist im Gerätespeicher
    überschrieben.
  - S6c: Ist der andere Tab noch offen, führt er wieder zusammen. OK.
- **Empfehlung:**
  - In `writeLocal`, oder beim Sichtbarwerden und bei `pageshow`, den gespeicherten Stand lesen.
  - Ist er neuer als der zuletzt gelesene oder geschriebene, zuerst mit `mergeStates` zusammenführen.
- **Aufwand:** klein bis mittel (das Lesen kostet bei großen Ständen Zeit, also nur beim Sichtbarwerden und vor dem
  ersten Speichern danach).

### A-4 Einspielen einer falschen Datei ersetzt alles ohne Rückfrage; die Kopie ist ohne Knopf nicht erreichbar – mittel

- **Befund:**
  - `importText` akzeptiert jedes JSON mit den Objekten `topics` und `cards`. Fehlt das Feld `app`, gilt es als
    eigene App.
  - Hat die Datei kein `updated`, kommt keine Rückfrage. So ersetzt z. B. die Datei `{"topics":{},"cards":{}}` den
    ganzen Fortschritt, und die Meldung lautet „Sicherung eingespielt ✓“.
  - Die Kopie `-vor-import` wird zwar angelegt. Es gibt aber **keinen Knopf**, um sie zurückzuholen: Sie ist nur
    über „Rohdaten sichern“ in der Rettungs- bzw. Fehleransicht und anschließendes Einspielen erreichbar, oder über
    einen Cloud-Tagesstand (dann fehlt das am selben Tag Gelernte).
  - Dasselbe gilt für `-vor-sync` und `-vor-wiederherstellung`.
- **Beleg:**
  - `verwaltung.js:139–167` (Rückfrage nur bei `d.updated`)
  - `abgleich.js:33` (Prüfung)
  - `abgleich.js:11–13` (`sameApp`)
  - `ansichten.js:530–545` (Rückgängig nur für Löschen und Zurücksetzen)
- **Testfälle:**
  - B4: leere Datei ohne `app`. Der Stand wird ersetzt, ohne Rückfrage.
  - B7: Codesuche. Es gibt keinen Knopf.
- **Empfehlung:**
  - Vor dem Einspielen immer eine Zusammenfassung zeigen („Sicherung vom …, X Themen, Y Karten – dein Stand: …“)
    und bestätigen lassen.
  - Eine Datei ohne Fortschritt (`!hasProgress(d)`) nur nach ausdrücklicher Warnung annehmen.
  - Im Bereich Daten „Letzte Sicherheitskopien“ mit Zeit und Knopf „Zurückholen“ anbieten.
- **Aufwand:** klein bis mittel.

### A-5 Import bei vollem Speicher: keine Kopie, aber Erfolgsmeldung (K-DA-10 bestätigt) – mittel

- **Befund:** `replaceState` beachtet das Ergebnis von `safeCopy` nicht. Ist der Speicher voll, fehlt die
  versprochene Kopie, und die App meldet trotzdem „Sicherung eingespielt ✓“. Die Rückfrage in `importText`
  verspricht aber: „eine Kopie bleibt einige Tage erhalten“.
- **Beleg:** `abgleich.js:59`, `verwaltung.js:148–161`.
- **Testfall:** S5. Die Kopie `-vor-import` fehlt, die Meldung ist eine Erfolgsmeldung, der alte Stand wurde ersetzt.
- **Empfehlung:** Die Kopie **vor** dem Ersetzen anlegen. Scheitert sie, abbrechen oder wie bei `doDeleteAll` vorher
  zur Sicherungsdatei zwingen. Die Schwere von K-DA-10 auf mittel anheben.
- **Aufwand:** klein.

### A-6 Dauerhafter Speicher wird angefragt, das Ergebnis aber nicht genutzt; kein Hinweis zu Safari – mittel

- **Befund:**
  - `navigator.storage.persist()` wird aufgerufen, das Ergebnis aber verworfen.
  - Die App zeigt nirgends an, ob der Speicher dauerhaft ist.
  - Safari löscht den Speicher von Websites nach 7 Tagen ohne Besuch, wenn die App nicht zum Home-Bildschirm
    hinzugefügt ist.
  - Ohne Cloud bleibt dann nur die Sicherungsdatei. Die Erinnerung daran kommt täglich (`backupDue`), was gut ist.
- **Beleg:** `sync.js:508`, `verwaltung.js:24–28`.
- **Testfall:** nur Analyse (im Browser nicht geprüft).
- **Empfehlung:**
  - Im Bereich Daten anzeigen: „Speicher dauerhaft: ja/nein“ (`navigator.storage.persisted()`).
  - Auf iOS ohne Home-Bildschirm-Modus (`navigator.standalone`) einmalig empfehlen: „Zum Home-Bildschirm hinzufügen
    oder Cloud einschalten“.
- **Aufwand:** klein.

### A-7 Kaputte Stände: `topics` als Liste wird angenommen, `cards: null` führt zur Rettungsansicht – niedrig

- **Befund:**
  - `topics: []` besteht die Prüfung, denn eine Liste ist auch ein Objekt. Das gilt beim Laden und beim Import.
    Danach speichert die App den Fortschritt je Thema nie wieder, weil `JSON.stringify` Eigenschaften einer Liste
    weglässt.
  - Mit `cards: null` oder `daily: null` wirft `load()`, und die App zeigt die Rettungsansicht. Die Daten bleiben
    erhalten und lassen sich als Rohdaten sichern.
  - Solche Stände entstehen nur durch fremde oder kaputte Dateien.
- **Beleg:** `daten.js:624–646` (`load`), `abgleich.js:33` (`replaceState`).
- **Testfälle:**
  - M4: `cards:null` wirft.
  - M5: `topics:[]` lädt, aber der Fortschritt bleibt nicht gespeichert.
  - B4b: Import mit `topics:[]` wird angenommen.
- **Empfehlung:** Eine gemeinsame Prüffunktion `validState(o)`, die echte Objekte verlangt (`!Array.isArray`). Danach
  `migrate` Felder mit `null` reparieren lassen statt nur `undefined`.
- **Aufwand:** klein.

### A-8 Deutsch-Trainer: Bei alten Karten-IDs geht die neuere Karte verloren – niedrig

- **Befund:** `migrate` benennt alte DT-Karten `…-de` und `…-en` um. Gibt es die neue ID schon, wird die alte Karte
  gelöscht, auch wenn sie neuer ist.
- **Beleg:** `daten.js:344–350`.
- **Testfall:** M11. Ein Stand hat beide IDs, die `-de`-Karte ist neuer. Sie geht verloren.
- **Empfehlung:** Die Karte mit dem größeren `cardMod` behalten.
- **Aufwand:** klein. Betrifft nur sehr alte DT-Stände.

### A-9 Kleinere Abgleich-Ungenauigkeiten – niedrig

- **Zähler (K-DA-12, Y9):**
  - Sitzungen und Bewertungen werden beim Abgleich als Maximum geführt.
  - Lernt man offline auf zwei Geräten, ist der Zähler zu niedrig. Im Test: 15 statt 18.
  - Das betrifft nur die Anzeige.
- **Einstellungen (K-DA-13, Y10):**
  - Einstellungen werden als ganzes Objekt übernommen.
  - Ändert man auf zwei Geräten verschiedene Einstellungen, geht eine Änderung verloren. Im Test: Wörter/Tag 20 → 10.
- **Gleichstand (Y2b):**
  - Bei exakt gleichem Zeitstempel entscheidet die Reihenfolge der Argumente.
  - Das ist praktisch nur bei kopierten Ständen möglich.
- **Einstufungstest (Y1):** `mergePlacement` setzt `placement.started` auf die aktuelle Zeit, obwohl kein Test
  begonnen wurde (`einstufung.js:768`). Der Abgleich ist dadurch nicht ganz idempotent, und `applyWipe` wertet
  `started` aus (`abgleich.js:432`). Das hat kaum Folgen; Empfehlung: `0` beibehalten, wenn beide Seiten `0` haben.
- **Verlauf nach Zurücksetzen (Y7b):**
  - Lernt ein Gerät nach dem Zurücksetzen weiter, ohne davon zu wissen, bleibt eine Runde von vor dem Zurücksetzen
    im Verlauf.
  - Sie fließt auch in `best` ein. Die Freischaltung nutzt das letzte Ergebnis, ist also nicht betroffen.
- **K-DA-7 (offen):** `S.lastBackup` wird geschrieben und synchronisiert, aber nicht gelesen.

## Testfälle und Ergebnisse

| Nr | Prüfung | Ergebnis |
|---|---|---|
| M1–M3, M6–M8, M10 | Alte Stände: leer, ohne neue Felder, sehr alter Stand, mit unbekannten Feldern, `null` in Nebenfeldern | OK – laden, Felder ergänzt |
| M4 | `cards:null` / `daily:null` | wirft → Rettungsansicht, Daten bleiben (A-7) |
| M5 | `topics:[]` | lädt, Fortschritt je Thema wird nie gespeichert (A-7) |
| M9 | unlesbares JSON | OK – Kopie `-defekt-<Zeit>` und frischer Stand |
| M11 | DT: alte und neue Karten-ID gleichzeitig | neuere Karte verloren (A-8) |
| S1 | Speicher voll → Kopien und Lektions-Zwischenspeicher opfern | OK – Stand geschrieben |
| S2 | Schreiben unmöglich | OK – alter Stand bleibt, Meldung „Gerätespeicher voll …“ |
| S3 | Speicher voll, Kopie `-vor-loeschen` des DT vorhanden | FEHLER – DT-Kopie gelöscht (A-2) |
| S4 | `setItem` wirft SecurityError | keine Meldung (beim Start gibt es schon einen Hinweis auf gesperrten Speicher; niedrig) |
| S5 | Import bei vollem Speicher | FEHLER – keine Kopie, Erfolgsmeldung (A-5) |
| S6a | Zweiter Tab, Ereignis kommt an | OK – zusammengeführt |
| S6b | Zweiter Tab hat Ereignis verpasst | FEHLER – überschreibt (A-3) |
| S6c | Erster Tab danach noch offen | OK – führt zurück |
| Y1 | `merge(A,A) = A` | fast: nur Ergänzungen (`daily`, `gloss`, `resets`) und `placement.started` (A-9) |
| Y2a | `merge(A,B)` und `merge(B,A)`, Zeiten verschieden | OK – gleich |
| Y2b | Gleichstand der Zeitstempel | Reihenfolge entscheidet (A-9) |
| Y3 | Ein Thema auf zwei Geräten offline | OK – Verlauf vereinigt, `best` Maximum, Lernschritt Maximum |
| Y4 | Eine Karte auf zwei Geräten bewertet | jüngere Bewertung gilt (ganze Karte) – vertretbar |
| Y5 | Löschen, Gelerntes davor und danach | OK |
| Y6, Y6b | Löschen mit Uhr +2 h / +5 min | FEHLER – Späteres geht verloren (A-1) |
| Y7 | Zurücksetzen mit Uhr +2 h | FEHLER – Späteres geht verloren (A-1) |
| Y7b | Zurücksetzen ohne Uhrfehler | OK für Runde und Lernschritt; alte Runde bleibt im Verlauf (A-9) |
| Y8 | Sicherung eingespielt, anderes Gerät lernte im Fenster | wie geplant: im Fenster weg, danach bleibt |
| Y9 | Zähler | Maximum statt Summe (A-9) |
| Y10 | Einstellungen auf zwei Geräten | eine Änderung verloren (A-9) |
| Y11 | Drei Geräte, Reihenfolge egal? | OK – gleiches Ergebnis |
| Y12, Y12b | Lernschritt nie verloren (auch ohne `std`) | OK |
| Y13 | Fehlerliste, `ok` bleibt | OK |
| Y14 | Verlauf > 30 Runden | gekappt auf 30 (Absicht), `best` bleibt |
| Y15 | freigeschaltet gegen gesperrt | OK – bleibt frei |
| Y16 | Minimaler Uralt-Stand im Abgleich | OK |
| B1 | Eigene Sicherung einspielen | OK – Kopie `-vor-import` angelegt |
| B2 | Kaputtes JSON | OK – abgelehnt |
| B3 | Stand der anderen App | OK – abgelehnt mit klarer Meldung |
| B4 | `{"topics":{},"cards":{}}` ohne `app`/`updated` | FEHLER – ersetzt ohne Rückfrage (A-4) |
| B4b | `topics` als Liste | angenommen (A-7) |
| B4c | JSON-Liste | OK – abgelehnt |
| B5 | Rohdaten-Datei aus der Rettung, aktueller Stand leer | OK – beste Kopie mit Fortschritt gewählt |
| B6 | Sicherung mehr als 1 Tag älter | OK – Rückfrage |
| B7 | Rückgängig nach Import | kein Knopf (A-4) |
| B8 | Export vollständig? | OK – ganzer Lernstand, alle Felder von `defaultState` |

## Gut gelöst

- **Datenformat:**
  - `migrate` ergänzt fehlende Felder, ohne vorhandene zu überschreiben.
  - Alle getesteten Altstände laden.
  - Ein unlesbarer Stand wird nie überschrieben, sondern als `-defekt-` aufgehoben und in der App angezeigt.
- **Rettungsansicht:**
  - Sie funktioniert ohne weitere Dateien.
  - „Rohdaten sichern“ nimmt nur die Lernstände dieser App mit, nie die Gerätekonfiguration und nie die andere App.
  - Beim Import wählt `rawPick` den besten Stand.
- **Speicher voll:**
  - Der aktuelle Stand geht vor, Kopien werden in sinnvoller Reihenfolge geopfert.
  - Gelingt nichts, bleibt der alte Stand unverändert, und es kommt eine klare Meldung.
- **Abgleich:**
  - Er ist für normale Fälle kommutativ und reihenfolgeunabhängig (Y2a, Y11).
  - Verlauf, `best`, Lernschritt und Fehler werden vereinigt.
  - Freigeschaltetes bleibt frei.
  - Löschen, Zurücksetzen und Einspielen wirken über Marken auch auf Geräte mit altem Stand.
  - Die Merkzeichen sind durchdacht (`restoreWins` mit `fc`).
- **Sync-Ablauf:**
  - Ob etwas „noch nicht hochgeladen“ ist, entscheidet ein Gleichheitsvergleich (`syncedAt`), nicht die Uhr.
  - Hochladen mit Vergleich auf `updated_at` (CAS); scheitert er, wird zusammengeführt.
  - Davor wird eine Kopie `-vor-sync` angelegt.
- **Trennung der Apps:**
  - Alle Schlüssel tragen `APP.id`.
  - Fremde Cloud-Daten werden erkannt und nicht übernommen (`foreignCloud`).
  - Ein Import der anderen App wird abgelehnt (B3).
- **Löschen und Zurücksetzen:** Vorher kommt die Sicherungsdatei, dann die lokale Kopie mit Wiederholungsversuch, dann
  „Rückgängig“. Ohne Kopie gibt es eine doppelte Bestätigung.
- **Sicherung:**
  - Die Sicherung enthält den ganzen Lernstand (B8), aber keine Schlüssel.
  - Bei älteren Sicherungen kommt eine Rückfrage (B6).
  - Die Erinnerung an die Sicherung kommt täglich ohne Cloud und wöchentlich mit Cloud.

## Nicht geprüft

- Echte Browser: Speichergrenzen in Safari/Chrome, Safaris 7-Tage-Löschung, `persist()`-Verhalten,
  Back-Forward-Cache und eingefrorene Tabs. A-3 und A-6 beruhen dort auf Analyse.
- Echte Supabase: Zugriffsregeln der Tabellen, Verhalten der CAS-Anfrage am Server, Tagesstände (`snapshots`),
  Berichte. Laut Auftrag gab es keine Anfragen.
- Netzabbrüche mitten im Hochladen (`keepalive` beim Schließen) und das Verhalten von `pushCloud` und `pullCloud` mit
  echtem Netz. Hier wurde nur der Code gelesen.
- Die automatische Dateisicherung (IndexedDB, File-System-API) und das Teilen über `navigator.share`.
- Der Einstufungs-Export (`ptImport`).
- Sicherheitsfragen der Cloud im Detail (gehören in die private Sicherheitsdatei).
