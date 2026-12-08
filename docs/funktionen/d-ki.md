# D – KI, Schwächen und Einstufungstest

Teil des Funktionsverzeichnisses – Index und Regeln: `docs/funktionen.md`.

App-Unterschiede in diesem Bereich (alles über `APP`, Engine-Code identisch):
- **Opi suomea:** `APP.teacher` „Opettaja“, `explain` Deutsch, `persona` (Anfänger, Deutsch), `errorKinds` (10 Arten, u. a. Vokallänge, Partitiv, Stufenwechsel), kein `wordRule` (KI nur Wörter der WORTLISTE), `features.placement: false`, `placement: null`, Grundlagen = `BASE_TOPICS` t01–t08; Sprachregeln `SP` aus `sprache.js` für `fi` (`explainTopic` Stufenwechsel, `strict` a/ä o/ö).
- **Deutsch-Trainer:** „Coach“, `explain` Englisch, `persona` (B1→B2, Österreich), `errorKinds` (11 Arten, u. a. Verbstellung, Artikel/Genus), `wordRule` (Grundwortschatz bis B1 erlaubt, S-1013-10), `features.placement: true` mit `PT`/`PT_READING` in `inhalte.js` und `APP.placement` {level, goal, weak, intro, askPlaceholder}; `BASE_TOPICS = []` → Grundlagen = erste 6 Themen; `SP` für `de` (`caseRule`).

### KI einrichten und ein-/ausschalten
- **Was:** Anbieter (Gemini / OpenAI-kompatibel / ohne KI), Schlüssel, optional Modell und Basis-URL; „Speichern & testen“ schickt eine Testfrage. Schalter „KI-Lehrkraft An/Aus“ (synchronisiert); Schlüssel nur auf dem Gerät. Ohne Schlüssel oder ausgeschaltet gilt überall `aiReady() = false`.
- **Wo:** `ansichten.js`: `aiSave`; `ki.js`: `aiReady`; `start.js`: Aktion `toggleai`; `verwaltung.js` (Einstellungen-Zeile „KI-Anbieter“)
- **Daten:** `CFG.ai` {provider, key, model, baseUrl, fallback} (nur Gerät), `S.settings.ai` (Standard true)
- **Schalter:** `S.settings.ai`, `CFG.ai.provider` („none“)
- **Hängt zusammen mit:** allen KI-Features (prüfen `aiReady` vorher); `aiCall` selbst prüft nur `CFG.ai`, nicht `S.settings.ai`
- **Test:** `tools/pruefen/ki.mjs` (simuliertes Gemini, mehrere Teile)
- **Codes:** S-1012-123

### Gemini mit vorübergehender Modell-Ausweiche
- **Was:** Modelle nacheinander: eingestelltes, dann `GEMINI_MODELS` (flash-latest, flash-lite-latest; die 2.5-Modelle sind seit E-1207-51 entfernt, laut Google seit 1.12.2026 abgeschaltet bzw. umgeleitet); je Modell bis 3 Versuche (Retry 1× nach 1,5 s bei 5xx, 1× bei leerer Antwort, nach Ablehnung von thinking/JSON-Modus ohne). Ausgefallene Modelle (quota/overload/timeout/net) werden 15 min übersprungen, bei Tageskontingent 6 h, abgeschaltete (HTTP 404, Art `model`, auch bei OpenAI-kompatiblen) 24 h; Erfolg löscht die Sperre. Gesamtfrist über alle Versuche (E-1207-51): `opt.total`, Standard `AI_TOTAL` 60 s, Prüfungen `AI_TOTAL_STRICT` 40 s; jeder Versuch bekommt höchstens die Restzeit, unter `AI_MIN_TRY` (3 s) Abbruch. Scheitern alle, nennt die Meldung jedes versuchte Modell mit Fehlerart (`e.tried`). 401/403/„API key“ und offline brechen sofort ab. Einmalige Rückstellung eines alten „lite“-Modells.
- **Wo:** `ki.js`: `geminiCall`, `aiTryModels`, `AI_RANK`, `aiDownMark`, `fetchT`, `GEMINI_MODELS`, `AI_DOWN_MS`, `AI_TOTAL`, `AI_TOTAL_STRICT`, `AI_MIN_TRY`, `aiErrText`
- **Daten:** `CFG.aiDown`, `CFG.aiCaps` {noThink, noJson}, `CFG.aiModelFix`, `CFG.ai.model`
- **Schalter:** `opt.only` (nur ein Modell, für Verbindungsprüfung), `opt.noLite`, `opt.timeout` (je Versuch), `opt.total` (alle Versuche)
- **Hängt zusammen mit:** Strenge Aufgaben (filtert lite), Verbindung prüfen (setzt `CFG.ai.model`), KI-Statistik (Modell + „(Ausweiche)“ über `usage.fb`)
- **Test:** `tools/pruefen/ki.mjs` („KI-Modell: Ausweiche nur vorübergehend…“, „KI-Kern: …“ E-1207-15, „KI: 404 sperrt 24 h…“ und „abgeschaltetes Modell (404)…“ E-1207-51), `tools/pruefen/durchlauf.mjs` (aiDownMark)
- **Gemeinsamer Kern (E-1207-15):** Reihenfolge, Sperren, Fehlerrang, Netz-/Schlüsselfehler, 5xx-Retry, Protokoll und `usage` stecken in `aiTryModels`; `geminiCall`/`openaiCall` bauen nur die Anfrage und deuten die Antwort (`oneCall(m, attempt, ms)` → `{txt, usage}` | `{retry}` | `{err, again}`; `ms` = Zeitgrenze dieses Versuchs).
- **Codes:** E-1007-38, E-1007-65, E-1207-15, E-1207-51

### OpenAI-kompatibler Anbieter (OpenRouter, Groq, …)
- **Was:** `/chat/completions` an `baseUrl` (Standard Groq, Modell Standard `llama-3.3-70b-versatile`), kein JSON-Modus. Seit E-1203-1 (K-KI-1) wie Gemini: Modelle der Reihe nach (`model`, dann `fallback` mit Komma getrennt, Feld unter „Erweitert“), ausgefallene über `CFG.aiDown` gesperrt, Zeitgrenze des Aufrufs (`opt.timeout`, Prüfungen 20 s), Netzfehler sofort (E-1031-2); 429 → quota-day/quota-min, 401/403 → key, 5xx → overload (seit E-1207-15 wie Gemini einmal nach 1,5 s erneut, über `aiTryModels`)
- **Wo:** `ki.js`: `openaiCall`, `openaiModels`, `aiTryModels`, `aiProvName`; `ansichten.js`: `aiSave`
- **Daten:** `CFG.ai.baseUrl`, `CFG.ai.model`, `CFG.ai.fallback`, `CFG.aiDown`
- **Schalter:** `CFG.ai.provider === "openai"`
- **Hängt zusammen mit:** Fehlermeldungen (Anbietername), Verbindung prüfen (nur ein Testaufruf)
- **Test:** `tools/pruefen/ki.mjs` („KI-Fehlermeldung: Anbieter und Originalmeldung“)
- **Codes:** E-1008-35

### Strenge Aufgaben: kein Lite-Modell, kürzere Zeitgrenze
- **Was:** Für `STRICT_KINDS` (pruefung, schreibaufgabe, dialog, uebungen, schreiben, rollenspiel, hoeren) nie „lite“-Modelle und 20 s je Anfrage statt 30 s; `NO_LITE_KINDS` = diese plus einstufung und vokabel (E-1203-1, K-KI-2): nie „lite“, Zeitgrenze wie bisher; fällt alles aus, gilt Musterlösung/Selbstwertung.
- **Wo:** `ki.js`: `aiCall`, `STRICT_KINDS`, `NO_LITE_KINDS`
- **Daten:** –
- **Schalter:** `STRICT_KINDS`, `NO_LITE_KINDS`
- **Hängt zusammen mit:** Gemini-Ausweiche (deckelt Modellliste); nicht für einstufung, vokabel, auswertung, analyse, frage, wort
- **Test:** `tools/pruefen/ki.mjs` („Keine Fehler lernen: … kein Lite-Modell …“)
- **Codes:** E-1007-54

### Fehlermeldungen, Offline und Fehlerprotokoll
- **Was:** Netz ohne Internet (E-1031-2): nach einem Netzfehler oder einer Zeitüberschreitung gilt die KI `AI_NET_PAUSE` (2 min) als offline (`AI_NET_DOWN`), Prüfungen gehen sofort zur Selbstbewertung; ein Netzfehler versucht kein weiteres Modell und sperrt keins; „Verbindung prüfen“ setzt die Pause zurück. Fehlerarten offline/timeout/quota-min/quota-day/key/overload/empty/net/setup/unknown mit verständlichem Text (Gemini-Tageslimit „ca. 9 Uhr“); offline (`navigator.onLine`) wird vor jedem Aufruf erkannt. Gerätelog der letzten 30 Anfragen.
- **Wo:** `ki.js`: `aiCall`, `AI_NET_PAUSE`, `AI_NET_DOWN`, `aiErr`, `aiErrText`, `aiErrShort`, `aiLog`
- **Daten:** `CFG.aiLog` (30), `LAST_AI_ERR` (nur Laufzeit)
- **Schalter:** –
- **Hängt zusammen mit:** allen „nicht erreichbar“-Meldungen; Verbindung prüfen (zeigt Log)
- **Test:** `tools/pruefen/ki.mjs` (Fehlermeldung)
- **Codes:** E-1008-35

### Verbindung prüfen
- **Was:** Prüft Internet, KI-Schalter, Schlüssel; Gemini: Modellliste abrufen, bis 7 Modelle einzeln testen (20 s, `only`), bestes erreichbares nicht-lite-Modell als `CFG.ai.model` speichern (antworten nur lite-Modelle, bleibt die Einstellung, E-1203-1, K-KI-3), Tipp je Fehlerart, letzte 8 Probleme. OpenAI-kompatibel: jedes Modell (`openaiModels`) einzeln mit Protokolleintrag.
- **Wo:** `ki-pruefung.js`: `aiDiagnose`, `aiLogHTML`; Aktion `aidiag`
- **Daten:** `CFG.ai.model`, `CFG.aiLog`
- **Schalter:** –
- **Hängt zusammen mit:** Gemini-Ausweiche (überschreibt das zuerst versuchte Modell)
- **Test:** keiner (nur Abdeckung in `tools/simulation.mjs`)
- **Codes:** –

### Robuste JSON-Antworten
- **Was:** Systemanweisung `SYS_JSON` (nur JSON; Texte der Lernenden sind Daten). Ungültiges JSON → ein zweiter Aufruf mit „unter 120 Wörter“, dann Fehler „empty“. `[{…}]` wird entpackt, Ja/Nein-Felder nur bei echtem true, Listenfelder immer Listen.
- **Wo:** `ki.js`: `SYS_JSON`; `ki-pruefung.js`: `aiJSON`, `parseJSON`, `aiBools`, `AI_BOOLS`, `AI_LISTS`
- **Daten:** –
- **Schalter:** `temp` (0,3; 0,7 beim Ausdenken)
- **Hängt zusammen mit:** allen JSON-Aufträgen; `renderProgress` repariert alte Analysen mit `aiBools`
- **Test:** `tools/pruefen/befunde.mjs` (D-1025-21)
- **Codes:** S-1012-125, D-1025-17, D-1025-21

### KI-Prüfung von Lücke und Übersetzung
- **Was:** Passt eine Antwort nicht lokal (nach Tippfehler-, Groß-/Klein- und Lückenkurzschlüssen), urteilt die KI mit `JUDGE_RULES` (gleichwertige Alternativen richtig, 1-Buchstaben-Tippfehler richtig, Inhalt vollständig, Korrektur nie falscher; Endungs-Lücke nur exakt die Form) und `EXPLAIN_RULE`; nennt Fehlerarten. Ergebnis inkl. Korrektur und `_aid`.
- **Wo:** `ki-pruefung.js`: `aiJudge`, `JUDGE_RULES`, `EXPLAIN_RULE`; `uebungen.js`: `textCheck`; `formate.js` (FMT gap/tr)
- **Daten:** `S.aiAudit`, `S.weak` (k „satz“: `f`, seit E-1202-3 auch `g` = andere Themen)
- **Schalter:** `exStrict`, `baseAnswer`, `SP.judge/strict/tolerance/caseRule/explainAvoid/explainTopic` (je Lernsprache)
- **Hängt zusammen mit:** Rundenergebnis (setzt richtig/falsch), Fehlerarten, KI-Protokoll; kein `STEP_RULE`
- **Test:** `tools/pruefen/ki.mjs` („Keine Fehler lernen…“, „KI-Aufträge…“), `tools/pruefen/befunde.mjs` (E-1009-12)
- **Codes:** E-1007-51, E-1007-40, E-1009-14, D-1025-17

### KI-Prüfung von Schreibaufgabe und Dialog
- **Was:** Schreibaufgabe: ganzer Text gegen Aufgabe + Musterlösungen (nur Beispiele). Dialog: alle nicht lokal passenden Zeilen in einer Anfrage im Gesprächszusammenhang, Urteil je Zeile. Beide nennen Themen (`topics`) und Fehlerarten (`kinds`).
- **Wo:** `formate.js`: `schJudge`, `dlgJudge`, `dlgCheck`, `dlgMark`, `writeBoxHTML`
- **Daten:** `S.aiAudit` (schreibaufgabe/dialog), `S.weak`
- **Schalter:** `WEAK_TAGS`, `exStrict`
- **Hängt zusammen mit:** Schwächen nach Thema, Fehlerarten, Lernschritt-Regel
- **Test:** `tools/pruefen/ki.mjs`, `tools/pruefen/befunde.mjs` (S-1013-42)
- **Codes:** E-1007-50, S-1013-42

### Lernschritt-Regel: nicht gewertete Fehler
- **Was:** In Lernschritt-Runden (`SESSION.mode === "step"`) zählen bei Schreibaufgabe/Dialog nur Verstöße gegen die Regel des Themas (mit Schritt-Titel); andere Fehler werden korrigiert, zählen nicht, aber ihre Fehlerart wird als `m: 1` gespeichert (kein Vorziehen). Anzeige „⚠ nicht gewertet“ bzw. außerhalb „⚠ kleine Korrektur“.
- **Wo:** `ki-pruefung.js`: `STEP_RULE`, `inStep`, `stepTitleNow`, `weakNote`; `formate.js`: `schJudge`, `dlgJudge`, `dlgMark`; `uebungen.js`: `textCheck` (`res.minor`)
- **Daten:** `S.weak[].m`
- **Schalter:** –
- **Hängt zusammen mit:** Fehlerarten (Bericht „davon … nicht gewertet“), `weakStep` ignoriert `m`
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-10, S-1014-20)
- **Codes:** S-1014-10, S-1014-20, D-1025-17

### Ohne KI / KI ausgefallen: Selbstwertung
- **Was:** Ist die KI aus, nicht eingerichtet oder nicht erreichbar, entscheidet der/die Lernende („Meine Antwort war richtig“/„Falsch“); „richtig“ wird mit Modell „selbst gewertet“ ins KI-Protokoll geschrieben.
- **Wo:** `uebungen.js`: `textCheck`, `showOffline`, `selfJudge`, `selfTypoAccept`; `formate.js`: `dlgCheck`
- **Daten:** `S.aiAudit`, `S.aiStats[..].mm["selbst gewertet"]`
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** Rundenergebnis, KI-Statistik (Pseudo-Modell)
- **Test:** `tools/pruefen/befunde.mjs` („Gesamtprüfung E-1008…“, E-1008-2)
- **Codes:** E-1008-2, S-1012-123

### Frag Opettaja/Coach in Übung und Vokabelkarte
- **Was:** Link „❓ Frag …“ in jeder Themenübung: vor dem Prüfen nur Hinweise (Lösung nie verraten), danach volle Erklärung; Kontext Thema, Theorie 500 Zeichen, Aufgabe, Musterlösung, ggf. Antwort. Auf der Vokabelkarte (nach Aufdecken) Erklärung, Beispiel, Merkhilfe. Max. 120 Wörter, `**fett**`. Kein Einfluss auf die Wertung.
- **Wo:** `ki-pruefung.js`: `askExercise`, `askVocab`, `exDescribe`, `mdLite`; `start.js`: Aktionen `askex`, `askexgo`
- **Daten:** `S.aiAudit` (k „frage“)
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** KI-Protokoll, „KI lag falsch?“
- **Test:** `tools/pruefen/ki.mjs` (askExercise)
- **Codes:** E-1007-40

### Frag Opettaja/Coach auf Themenseite und im Einstufungstest
- **Was:** Freie Frage mit Thementitel und Theorie-Auszug; im Einstufungstest (id „pt“) ohne Theorie, Platzhalter `APP.placement.askPlaceholder`.
- **Wo:** `ki-pruefung.js`: `askTeacher`; `ansichten.js` (Karte „Frag …“), `einstufung.js`: `renderPlacement`; Aktion `ask`
- **Daten:** `S.aiAudit` (k „frage“)
- **Schalter:** `APP.askPlaceholder`
- **Hängt zusammen mit:** KI-Protokoll
- **Test:** keiner
- **Codes:** –

### KI-Protokoll (Antworten mit Inhalt)
- **Was:** Jede KI-Antwort als Eintrag {id, k, Modell, Token, Aufgabe, Lösung, Antwort, Urteil}; behalten: alle ⚑ bis 50, sonst je Art 25, gesamt 150. Bericht: Stichprobe je Art (alle ⚑, 8 „falsch“, 6 übrige).
- **Wo:** `ki.js`: `aiAudit`, `auditCap`, `AI_KINDS`, `cut`; `verwaltung.js`: `aiReport`, `AUDIT_BAD`, `AUDIT_OK`; `abgleich.js` (Merge per id)
- **Daten:** `S.aiAudit`
- **Schalter:** –
- **Hängt zusammen mit:** Schwächen (Beispiele über `aid`), freies Üben (`practiceRecent` liest alte Aufgaben)
- **Test:** `tools/pruefen/ki.mjs` („KI-Protokoll: Einträge, Token, „KI lag falsch?“, Bericht und Sync“), `befunde.mjs` (S-1014-13)
- **Codes:** E-1008-43, S-1014-13

### KI-Statistik je Funktion und Modell
- **Was:** Je Gerät und Art: Aufrufe, Fehler je Art, Token ein/aus/Denken, Dauer, Modelle; je Modell: Aufrufe, Fehler, Token, Urteile ok/bad, ⚑. Bericht: Hochrechnung Token/Monat, „QUALITÄT JE MODELL“.
- **Wo:** `ki.js`: `aiStat`, `aiModelStat`, `aiDev`, `devId`; `verwaltung.js`: `aiReport`
- **Daten:** `S.aiStats[devId].k`, `.mm`, `CFG.devId`
- **Schalter:** –
- **Hängt zusammen mit:** `aiCall` (zählt), `aiAudit` (ok/bad), „KI lag falsch?“ (flag ±1); Merge: je Gerät gewinnt höhere Summe n+err
- **Test:** `tools/pruefen/ki.mjs` (KI-Protokoll)
- **Codes:** E-1008-43

### „KI lag falsch?“
- **Was:** Link unter KI-Urteilen, Erklärungen, Analysen und Szenen markiert den Protokolleintrag (⚑, umschaltbar); markierte bleiben bevorzugt erhalten und stehen im Bericht vorne. Fallback für anerkannte Vokabel-Antworten (`vocAlt`).
- **Wo:** `ki-pruefung.js`: `flagLink`; `start.js`: Aktion `aiflag`
- **Daten:** `S.aiAudit[].flag`, `S.aiStats[..].mm[..].flag`, `S.vocAlt`
- **Schalter:** –
- **Hängt zusammen mit:** KI-Protokoll, KI-Statistik; Merge ODER-verknüpft `flag`
- **Test:** `tools/pruefen/ki.mjs` (KI-Protokoll), `befunde.mjs` (E-1008-59)
- **Codes:** E-1008-59

### Schwächen nach Thema
- **Was:** Bei Fehlern in Schreibaufgabe, Dialog, freiem Schreiben, Rollenspiel und seit E-1202-3 auch in Übersetzung und Lücke (`aiJudge`: nur andere Themen als das der Übung, nicht im Lernschritt) nennt die KI bis 3 gelernte Themen, deren Regel verletzt wurde (nur `status: learning`, sonst leer). Gespeichert mit Fehlerarten; Bericht „SCHWÄCHEN NACH THEMA“ (30 Tage, je Thema 3 Beispiele aus dem Protokoll). Treffer aus als „Noch nicht gelernt?“ gemeldeten Übungen zählen nicht.
- **Wo:** `ki-pruefung.js`: `weakAsk`, `WEAK_FIELD`, `weakTags`, `weakNote`, `weakCap`, `weakText`, `weakCounts`, `mergeWeak`, `weakSummary`, `weakReport`, `aiJudge`
- **Daten:** `S.weak` ({d, k, tid, g, aid, f?, m?, ei?}; `weakCap`: alles der letzten `WEAK_KEEP_DAYS` = 35 Tage bis `WEAK_MAX` = 600, mindestens die 100 jüngsten, E-1202-3); dieselbe Übung (k, tid, ei) zählt höchstens einmal am Tag
- **Schalter:** `WEAK_TAGS` (Konstante, true)
- **Hängt zusammen mit:** Vorziehen, Themenabstand (`topicCap`, termine.js), schwache Teilregel (`weakStep`, uebungen.js), Gesamtanalyse, Verlauf (`histWeak`), Meine Schwächen
- **Test:** `tools/pruefen/ki.mjs` („Schwächen nach Thema…“), `befunde.mjs` (S-1014-9)
- **Codes:** E-1007-6, S-1014-9, E-1009-3

### Fehlerarten (WIEDERKEHRENDE FEHLERARTEN)
- **Was:** Jede KI-Prüfung mit Fehler nennt bis 3 Arten aus `APP.errorKinds` (sonst `ERR_KINDS_DEFAULT`), Unbekanntes als „neu: …“ (max. 40 Zeichen). Bericht: 30 Tage, Texte/Sätze getrennt, Trend letzte 15 vs. 15 davor, „davon … im Lernschritt nicht gewertet“, Beispiele.
- **Wo:** `ki-pruefung.js`: `errKinds`, `ERR_KINDS_DEFAULT`, `KIND_FIELD`, `kindAsk`, `weakKinds`, `kindSummary`, `kindReport`, `TEXT_KINDS`
- **Daten:** `S.weak[].f`
- **Schalter:** `APP.errorKinds` (je App eigene Liste)
- **Hängt zusammen mit:** Schwächen nach Thema (gleiche Liste/Kappe), Gesamtanalyse (Kurzfassung), Meine Schwächen
- **Test:** `tools/pruefen/befunde.mjs` (S-1014-4), `tools/simulation.mjs`
- **Codes:** S-1014-4

### Schwächen ziehen Themen vor
- **Was:** Wird ein gelerntes Thema seit seiner letzten Runde ≥ 2× genannt (14 Tage), ist es spätestens 2 Tage nach dem entscheidenden Treffer fällig; höchstens 3 Themen mit festem Platz, weitere warten; nur vorziehen; nichts gespeichert (aus `S.weak` + `hist` berechnet). Grundtext auf „Heute“/Themenseite. Terminwirkung, Kurzrunde, Tagesbudget-Vorrang und Abstandsdeckel: b-termine.md.
- **Wo:** `termine.js`: `weakPlan`, `weakPlanOn`, `topicDue`, `weakPlanText`, `weakHits`, `WEAK_PLAN_N`, `WEAK_PLAN_DAYS`, `WEAK_PLAN_GAP`, `WEAK_PLAN_MAX`; `ki-pruefung.js`: `weakReport`
- **Daten:** `S.weak`, `S.topics[].hist`, `S.settings.weakPlan`
- **Schalter:** `S.settings.weakPlan` (Aktion `toggleweak`), `WEAK_TAGS`
- **Hängt zusammen mit:** Thementermin (`topicDue` überlagert `s.due`), `topicCap`/`topicPulled`/`topicUrgency` (termine.js), `reviewList` (uebungen.js, Kurzrunde)
- **Test:** `tools/pruefen/befunde.mjs` („Schwächen ziehen Themen vor…“)
- **Codes:** E-1008-22, S-1008-16, S-1014-7

### „Meine Schwächen“-Karte
- **Was:** Unter Fortschritt: Top-5 Fehlerarten (ohne „neu: “-Präfix) und Top-5 Themen der letzten 30 Tage mit Trend ↑/↓/→ und Knopf „Üben“. Im Lernschritt nicht gewertete Fehler (`m`) zählen wie im Bericht (`kindSummary`) nur als Vermerk „(+ n× im Lernschritt, nicht gewertet)“ und nicht bei den Themen (E-1031-1).
- **Wo:** `ueberblick.js`: `myWeakCardHTML`; `verwaltung.js`: `renderProgress`
- **Daten:** `S.weak`
- **Schalter:** –
- **Hängt zusammen mit:** Schwächen nach Thema, Fehlerarten
- **Test:** `tools/pruefen/befunde.mjs` (D-1025-19, E-1031-1)
- **Codes:** D-1025-19, E-1031-1

### Rundenauswertung durch die KI
- **Was:** Nach einer Themenrunde (außer 100 % + Gut/Einfach oder ohne KI): Feedback (2–3 Sätze), bis 3 Tipps, Termin 1–`topicIvMax` Tage mit Grund (unter 80 % und bei vorgezogenen Runden höchstens der Plan); Prompt mit Fehlern, Verlauf, Theorie 600 Zeichen. Bei Ausfall gilt der Plan. Terminwirkung (`topicAiDays`, `s.aiIv`): b-termine.md.
- **Wo:** `ki-auswertung.js`: `aiSessionReview`; `termine.js`: `topicAiDays`, `topicIvMax`; `uebungen.js`: `rateTopic` (Rundenabschluss, `#ratebox`)
- **Daten:** `S.topics[].ai` {feedback, tips, reason, date}, `.aiIv`, `.due`; `S.aiAudit` (auswertung)
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** Thementermin, „KI lag falsch?“
- **Test:** `tools/pruefen/ki.mjs` („KI-Aufträge … (auch Rundenauswertung)“)
- **Codes:** E-1007-57, E-1007-77, E-1202-1

### Gesamtanalyse
- **Was:** Automatisch nach dem Start-Abgleich, wenn ≥ 5 Runden und ≥ 3 Tage seit der letzten (oder ≥ 7 Tage und ≥ 1 Runde), 30 min Pause nach Fehlschlag; manuell über Fortschritt. Kompakter Lernstand (`progressSummary`), Antwort: Niveau, Zusammenfassung, Stärken/Schwächen/Tipps, Fertigkeiten, bis 4 Termine vorziehen (1–60 Tage, nur vorziehen), `basicsSolid`. Start wird sofort vermerkt und hochgeladen (kein Doppellauf auf 2 Geräten).
- **Wo:** `ki-auswertung.js`: `aiGlobal`, `progressSummary`, `runGlobal`, `maybeAutoGlobal`, `activityLine`, `hardExercises`, `roundsLine`; `termine.js`: `applyReschedule`, `reschedOk`; `verlauf.js`: `histAdd`
- **Daten:** `S.reports` (10), `S.lastGlobal`, `S.sinceGlobal`, `S.genUnlock`, `S.topics[].due/.ai`, `S.history`
- **Schalter:** `STARTUP_SYNCED`, `GLOBAL_RUNNING`, `GLOBAL_FAILED_AT`
- **Hängt zusammen mit:** Thementermin (zieht vor), Freischaltung KI-Übungen (`genUnlock`), freies Üben (`practiceContext` liest `S.reports[0].level`), Verlauf
- **Test:** `tools/pruefen/befunde.mjs` („Gesamtanalyse erst nach dem Start-Abgleich…“, E-1009-7), `durchlauf.mjs` (applyReschedule)
- **Codes:** E-1007-56, E-1008-13, S-1012-105, E-1009-7

### Freischaltung der KI-Übungen
- **Was:** Je Thema frei, wenn es sitzt (`basicSolid`: zuletzt ≥ 80 % und ≥ 2 Wiederholungen oder ≥ 8 Versuche mit ≤ 20 % Fehlern) oder schwach ist (`genWeak`: Grammatikthema, ≥ 1 Runde, zuletzt < 80 %); für alle Themen, wenn alle Grundlagen sitzen und die Gesamtanalyse `basicsSolid: true` meldet.
- **Wo:** `ki-pruefung.js`: `genUnlocked`, `genUnlockedFor`, `basicSolid`, `basicsStatus`, `basicIds`, `topicEvidence`, `genWeak`, `genSolidTopics`
- **Daten:** `S.genUnlock` {on, d, reason}, `S.exLog`, `S.topics`
- **Schalter:** `S.settings.aiGen` (Einstellungen „Neue Übungen von …“, `toggleaigen`; null = Standard der App – E-1203-9) mit Standard aus `APP.features.noAiGen` (Deutsch-Trainer: aus, nur Claude schreibt neue – E-1202-4); `aiGenOn`; `BASE_TOPICS` (Opi t01–t08; DT leer → erste 6 Themen)
- **Hängt zusammen mit:** Gesamtanalyse (setzt `genUnlock`), Neue Übungen, Vorrat
- **Test:** `tools/pruefen/befunde.mjs` (S-1013-48, D-1014-48, E-1202-4, E-1203-9), `durchlauf.mjs` (basicSolid)
- **Codes:** E-1007-35, S-1013-48, D-1014-48, E-1202-4, E-1203-9

### Neue Übungen von Opettaja/Coach
- **Was:** 7 neue Übungen (1 luk, 1 gap, 3 tr, 1 tab, 1 mc-Regelfrage) mit Theorie-Auszug (1800 Zeichen, Regel-Teile bevorzugt), Wortliste (Thema + Voraussetzungen), vorhandene Aufgaben, offene Fehler, die letzten 5 von Claude verworfenen; bei schwachen Themen SCHWERPUNKT auf schwache Teilregel. Nur gültige (`validEx`), mind. 3, sonst Fehler. Knopf „Neue Übungen anfordern“ auf der Themenseite.
- **Wo:** `ki-pruefung.js`: `aiGenerate`, `theoryText`, `genWrongFor`; `ki-auswertung.js`: `genMake`, `startGen`; `ki-ueben.js`: `knownWords`, `WORD_ONLY`; `ansichten.js` (Knopf)
- **Daten:** `S.genReview`, `S.errors`
- **Schalter:** `S.settings.aiGen` (Einstellungen „Neue Übungen von …“, `toggleaigen`; null = Standard der App – E-1203-9) mit Standard aus `APP.features.noAiGen` (Deutsch-Trainer: aus, nur Claude schreibt neue – E-1202-4); `aiGenOn`; `APP.genExamples`, `APP.wordRule` (nur DT)
- **Hängt zusammen mit:** Freischaltung, Prüfung durch Claude, `weakStep` (uebungen.js)
- **Test:** `tools/pruefen/ki.mjs` („KI-Übungen: …“), `befunde.mjs` (E-1009-21)
- **Codes:** E-1007-15, E-1007-55, E-1009-21, D-1014-48

### Automatischer Übungsvorrat
- **Was:** Höchstens einmal am Tag (geräteübergreifend) für ein freigeschaltetes Thema mit Vorrat < 5 (ungeprüft + geprüft und ungesehen) neue Übungen; Vorrang: Themen mit weniger als einer Runde nicht ruhender Übungen, dann schwache, dann kleinster Vorrat; nicht bei ≥ 30 ungeprüften oder laufender Runde. 5 s nach „Heute“.
- **Wo:** `ki-auswertung.js`: `genAutoStock`, `genStock`, `GEN_STOCK`; `ansichten.js` (Aufruf)
- **Daten:** `S.genAutoDay`, `S.genReview`
- **Schalter:** `S.settings.aiGen` (Einstellungen „Neue Übungen von …“, `toggleaigen`; null = Standard der App – E-1203-9) mit Standard aus `APP.features.noAiGen` (Deutsch-Trainer: aus, nur Claude schreibt neue – E-1202-4); `aiGenOn`; `GEN_STOCK`, `ROUND_N`
- **Hängt zusammen mit:** Freischaltung, Neue Übungen, KI-Kontingent (Hintergrundaufruf)
- **Test:** keiner direkt (Simulation)
- **Codes:** S-1013-41, D-1014-48

### Prüfung der KI-Übungen durch Claude
- **Was:** Jede KI-Übung hat `gid`; ungeprüfte stehen im Bericht („KI-ÜBUNGEN ZUR PRÜFUNG“), Claude trägt Urteile in `lektionen/ki-pruefung.json` ein; beim Start geladen: ✓ kommen in Runden (`approvedGen`), ✗ streichen zugehörige Fehler (`kiFalsch`), geänderte Urteile öffnen Fehler neu. Themenseite zeigt Bilanz. Behalten: ungeprüfte und ✓ nicht übernommene immer, sonst bis 30 Sätze.
- **Wo:** `ki-auswertung.js`: `genReviewCap`, `genUnreviewed`, `genVerdictOf`, `loadGenVerdicts`, `genReportSection`; `uebungen.js`: `approvedGen`, `topicPool`; `ansichten.js`: `genTopicCard`; Aufruf in `start.js` nach dem Laden der Lektionen
- **Daten:** `S.genReview` [{id, d, topic, ex, res, v}], `S.errors[].kiFalsch`, `S.vocAlt[].v`, Datei `lektionen/ki-pruefung.json` (je App)
- **Schalter:** –
- **Hängt zusammen mit:** Fehler-Training (streicht/öffnet), Übungsauswahl, Neue Übungen (`genWrongFor`)
- **Test:** `tools/pruefen/ki.mjs` („KI-Übungen: Prüfhinweis, Bericht, Urteil von Claude…“), `statisch.mjs` („ki-pruefung.json gültig“)
- **Codes:** E-1007-15, E-1008-59

### Frei üben (Karte auf der Themenseite)
- **Was:** Für gelernte Themen: „Fertige Aufgaben“ (ohne KI-Voraussetzung), „Schreiben“ und „Rollenspiel“ nur mit KI und wenn zuletzt ≥ 80 %. Ändert den Lernplan nicht.
- **Wo:** `ki-ueben.js`: `practiceCardHTML`, `practiceReady`, `PRACTICE_MIN`
- **Daten:** `S.topics[].last`
- **Schalter:** `PRACTICE_MIN` (0,8), `aiReady()`
- **Hängt zusammen mit:** Freies Schreiben, Rollenspiel, Aufgaben von Claude
- **Test:** `tools/pruefen/ki.mjs` („Freies Üben: … Freischaltung …“)
- **Codes:** –

### Aufgaben von Claude („Fertige Aufgaben“)
- **Was:** Extra-Runde mit bis zu 4 Lese-, Schreib- und Dialogaufgaben (`les`/`sch`/`dlg`) aus Thema und gelernten Voraussetzungen; heute Gelöstes und fremde Themen zuletzt; ausgeblendete nie. Freie Antworten prüft die KI wie in Runden.
- **Wo:** `ki-ueben.js`: `fixedPool`, `startFixed`; `uebungen.js`: `FIXED_TYPES`
- **Daten:** `S.active` (mode „extra“, `gsrc`), `exDoneToday`
- **Schalter:** –
- **Hängt zusammen mit:** KI-Prüfung Schreibaufgabe/Dialog, Schwächen
- **Test:** `tools/pruefen/ki.mjs` (pfixed), `durchlauf.mjs` (aus)
- **Codes:** S-1013-33

### Freies Schreiben
- **Was:** KI denkt sich eine Du-Form-Aufgabe (1–3 Sätze) mit Pflichtwörtern, Zufallswendung, Vorbildsätzen und Liste schon gestellter Aufgaben aus (Temperatur 0,7); Muster wird von einem zweiten Aufruf gegengeprüft (sonst ersetzt/gestrichen), unklare Aufgabe einmal neu. Korrektur: richtig/Fehlerliste/korrigierter Text, Themen und Fehlerarten.
- **Wo:** `ki-ueben.js`: `startWrite`, `renderWrite`, `checkWrite`, `practiceContext`, `practiceModels`, `practiceVariety`, `practiceRecent`, `PRACTICE_TWISTS`, `WORD_ONLY`
- **Daten:** `S.practice`, `S.aiAudit` (schreiben), `S.weak`
- **Schalter:** `APP.wordRule`
- **Hängt zusammen mit:** Schwächen, Fehlerarten, Serie (`bumpStreak`), KI-Protokoll
- **Test:** `tools/pruefen/ki.mjs` („Freies Üben…“, „KI-Aufträge: Du-Form, Vorbilder, Muster-Gegenprüfung…“)
- **Codes:** E-1007-39, E-1007-53, E-1007-77

### Rollenspiel
- **Was:** KI startet Szene (Rolle, Ziel, erste Zeile mit Übersetzung), bis 10 Antworten; jede Antwort wird geprüft/korrigiert (Antworten im Auftrag als Daten: `chatTranscript(se, true)`, Abschluss ebenso, E-1031-1), KI antwortet in der Rolle, endet bei Ziel oder letzter Runde; „Gespräch beenden“ wartet ggf. auf laufende Antwort; Abschluss-Rückmeldung (Ziel erreicht, Tipps). Neue Wörter der KI (max. 3) ins Wörterbuch.
- **Wo:** `ki-ueben.js`: `startChat`, `sendChat`, `endChat`, `renderChat`, `chatBubble`, `chatTranscript`, `practiceNew`, `CHAT_TURNS`, `WORD_RULE`
- **Daten:** `S.practice`, `S.gloss`, `S.aiAudit` (rollenspiel), `S.weak`
- **Schalter:** `S.settings.autoplay`, `CHAT_TURNS`
- **Hängt zusammen mit:** Schwächen, Fehlerarten, Wörterbuch (`S.gloss`)
- **Test:** `tools/pruefen/ki.mjs` (endChat, „passender Rollenspiel-Einstieg“); `befunde.mjs` (E-1031-1, Verlauf als Daten)
- **Codes:** E-1007-41, E-1007-77, E-1031-1

### Ergebnisse von Schreiben und Rollenspiel
- **Was:** Letzte 20 Ergebnisse {Aufgabe, Text, Korrektur, Fehlerzahl}; kurz in der Gesamtanalyse (Text als Daten, `JSON.stringify`, E-1031-1), ausführlich im Bericht („FREIES SCHREIBEN & ROLLENSPIEL“); Merge per Zeitstempel.
- **Wo:** `ki-ueben.js`: `practiceLog`, `practiceLine`, `mergePractice`, `practiceReport`
- **Daten:** `S.practice`
- **Schalter:** –
- **Hängt zusammen mit:** Gesamtanalyse, `practiceRecent`
- **Test:** `tools/pruefen/ki.mjs` (Freies Üben); `befunde.mjs` (E-1031-1)
- **Codes:** E-1031-1

### Einstufungstest: Ablauf und Ansicht (nur Deutsch-Trainer)
- **Was:** Teile → Abschnitte → Aufgaben (Typen b, r, rf, s, w), Eingaben sofort gespeichert, „?“ für unsicher, Sonderzeichen-Tasten; Karte auf „Heute“ bis abgeschlossen, Zeile unter Themen, Karte unter Fortschritt.
- **Wo:** `einstufung.js`: `ptOn`, `defaultPlacement`, `renderPlacement`, `ptItemHTML`, `ptStats`, `placementCard`, `placementTopicRow`, `placementProgressCard`, `insertChar`, `charKeys`; `start.js`: Aktionen `pt`, `ptpart`, `ptu`, `ptrf`
- **Daten:** `S.placement` {a, u, c, part, started, done, doneAt, analysis}
- **Schalter:** `APP.features.placement` (DT an, Opi aus) + `PT` in `inhalte.js`
- **Hängt zusammen mit:** Sync (`ptBusy` hält Abgleich an), Bericht
- **Test:** `tools/pruefen/durchlauf.mjs`, `tools/pruefen/sprachen.mjs` („Deutsch als Lernsprache … Einstufungstest“)
- **Codes:** E-1008-9

### Einstufungstest: Abschnitt prüfen (lokal + KI-Nachprüfung)
- **Was:** „Abschnitt prüfen“ sperrt Antworten; Lücken, Umformungen ohne freie Antwort und richtig/falsch lokal; Rest (und lokal Falsches/Selbsteingeschätztes) in einer KI-Anfrage je Abschnitt (Lücken einzeln, Korrektur minimal, Erklärung). Ohne KI: Musterlösung + Selbsteinschätzung; spätere Prüfung mit KI überschreibt die Selbsteinschätzung.
- **Wo:** `einstufung.js`: `ptCheckSection`, `localGrade`, `gapOk`, `sentOk`, `ptAIGrade`, `ptResultHTML`, `PT_BUSY`, `PT_NOTES`, `PT_RIGHT`; Aktion `ptself`
- **Daten:** `S.placement.c[id]` {first, raw, r, g, corr, expl, gaps}
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** KI-Protokoll (einstufung), Bericht
- **Test:** `tools/pruefen/durchlauf.mjs` (ptCheckSection), `sprachen.mjs`
- **Codes:** E-1008-9

### Einstufungstest: Schreibtext
- **Was:** Aufgaben `w` (Min/Max-Wörter): KI korrigiert minimal, bis 8 Fehler, GER-Niveau, Kommentar; ohne KI korrigiert Claude über den Bericht.
- **Wo:** `einstufung.js`: `ptAIWriting`, `ptWords`
- **Daten:** `S.placement.c[id]` {corr, mistakes, wlevel, comment}
- **Schalter:** `aiReady()`
- **Hängt zusammen mit:** Bericht
- **Test:** `tools/pruefen/durchlauf.mjs`
- **Codes:** –

### Einstufungstest: Abschluss, Auswertung und Bericht
- **Was:** „Abschließen“ (bei ungeprüften Aufgaben 2× tippen) setzt `done`; mit KI Gesamtauswertung (Niveau, Stärken/Schwächen, Fokus). `ptReport` ist Teil des Berichts für Claude (stabile Bezeichner ✓ ✗ ☆ (?)); Knopf „Bericht für Claude kopieren“.
- **Wo:** `einstufung.js`: `ptFinish`, `ptReport`, `ptLearnerInfo`; `verwaltung.js` (Bericht); Aktionen `ptfinish`, `ptreport`
- **Daten:** `S.placement.done/doneAt/analysis`
- **Schalter:** `APP.placement` {level, goal, weak, intro}
- **Hängt zusammen mit:** Themenaufbau durch Claude
- **Test:** `tools/pruefen/durchlauf.mjs` (ptFinish)
- **Codes:** –

### Einstufungstest: Import vom Claude-Testblatt
- **Was:** JSON-Export des Testblatts einfügen; übernimmt nur passende IDs/Datentypen, überschreibt nie Geprüftes oder hier Getipptes; ältere Exportformate (Listen, null) werden umgewandelt; auch über Daten-Import erkannt.
- **Wo:** `einstufung.js`: `ptImport`, `isPlacementExport`; `verwaltung.js` (Import); Aktion `ptimport`
- **Daten:** `S.placement`
- **Schalter:** –
- **Hängt zusammen mit:** Abschnitt prüfen (importierte ohne `g` prüft die KI nach)
- **Test:** `tools/pruefen/durchlauf.mjs` (ptImport)
- **Codes:** E-1010-2

### Einstufungstest: Zusammenführen zweier Geräte
- **Was:** Geprüfte (`g`) Antworten haben Vorrang, sonst der neuere Stand; unsicher-Markierungen vereinigt, `done` ODER, Analyse der Gegenseite nur wenn eigene fehlt.
- **Wo:** `einstufung.js`: `mergePlacement`, `placementCount`; `abgleich.js` (Merge)
- **Daten:** `S.placement`
- **Schalter:** –
- **Hängt zusammen mit:** Sync (Bereich Daten)
- **Test:** `tools/pruefen/sprachen.mjs` („Alter Deutsch-Trainer-Stand … Einstufungstest übernommen“)
- **Codes:** –

## Knotenpunkte (KI)
- **Thementermin `S.topics[id].due`:** Rundenauswertung (KI-Termin, gedeckelt durch `topicIvMax`/`topicCap`/`blockCap`) → Gesamtanalyse `applyReschedule` (nur früher) → `weakPlan`/`topicDue` (virtuell, nur wenn früher als `due`). Gewinner: der früheste Termin; nach der nächsten Runde verfallen Vorzug und alte Treffer. Details Bereich B.
- **Themen-Höchstabstand `topicCap`:** liest `weakHits` (30 Tage, ≥ 2 Treffer → 30 statt 60 Tage), seit E-1202-9 nur mit eingeschaltetem „Schwächen vorziehen“ (`weakPlanOn`).
- **Urteil einer Freitext-Antwort (Rundenergebnis):** `localCheck` → „Nur vertippt?“ (`typoOf`) → Kurzschlüsse ohne KI (Groß/Klein, ganz andere Lücke, ganzes Wort) → `aiReady`? → `aiJudge`/`schJudge`/`dlgJudge` (+ `STEP_RULE` nur bei sch/dlg) → bei Ausfall `showOffline`/`selfJudge` → nachträglich „Ich werte es als richtig“ (`selfTypoAccept`). Gewinner: die letzte Entscheidung der/des Lernenden; bei KI-Übungen später Claudes ✗ (`kiFalsch` streicht den Fehler).
- **Schwächenliste `S.weak`:** Schreiber `aiJudge` (`g` ohne eigenes Thema, `f`), `schJudge`, `dlgJudge` (`g`, `f`, `m`), `checkWrite`, `sendChat` → `weakNote` (einmal je Übung und Tag) → `mergeWeak` (Sync, Dedupe d|aid) → `weakCap` (35 Tage, mind. 100) → Filter `weakCounts` („Noch nicht gelernt?“). Leser: `weakPlan`, `weakHits`/`topicCap`, `weakStep`, `weakSummary`/`kindSummary` (Bericht + Gesamtanalyse), `myWeakCardHTML`, `histWeak`. Niemand löscht gezielt; es gewinnt die Kappe (neueste 100).
- **Freischaltung KI-Übungen:** `S.genUnlock` (Gesamtanalyse + `basicsStatus`) ODER `basicSolid` ODER `genWeak` → `genUnlockedFor` → Knopf/`genAutoStock` → `S.genReview` → `loadGenVerdicts` → `approvedGen` → `topicPool`. `genUnlock` wird nie zurückgenommen (Merge: an gewinnt).
- **Bevorzugtes Modell `CFG.ai.model`:** `aiSave` (Eingabe) → `aiModelFix` (einmalig lite → bestes) → `aiDiagnose` (bestes erreichbares) → `geminiCall` versucht es zuerst, `CFG.aiDown` überspringt vorübergehend, `noLite` filtert. Gewinner: der letzte Schreiber (meist Verbindung prüfen).
- **Gespeicherter Teststand `S.placement`:** Eingabe-Listener → `ptCheckSection`/`localGrade` → `ptself` → `ptAIGrade`/`ptAIWriting` (überschreibt Selbsteinschätzung) → `ptImport` (nur Leeres) → `mergePlacement` (geprüft vor ungeprüft) → `ptFinish`. Sync wartet, solange `PT_BUSY` belegt ist.
- **Fehler-Training `S.errors`:** Runde schreibt Fehler → `loadGenVerdicts` setzt `ok`/`kiFalsch` bzw. öffnet neu; `aiGenerate`/`progressSummary` lesen offene Fehler.
- **KI-Kontingent (gemeinsam):** Vordergrund (Prüfungen, Frag, Rundenauswertung) und Hintergrund (`genAutoStock`, `maybeAutoGlobal`, `ownEnrich`) teilen Modelle und `CFG.aiDown`; Hintergrund prüft keine laufende Runde außer `genAutoStock`.

## Konflikte und Lücken (KI)
- **K-KI-1 (mittel) – ✔ behoben (E-1203-1):** `openaiCall` mit Ausweich-Modellen (`CFG.ai.fallback`), `aiDown`-Sperre, `opt.timeout`, 429 Tag/Minute; `aiDiagnose` testet jedes Modell mit `aiLog`.
- **K-KI-2 (mittel) – ✔ behoben (E-1203-1):** `NO_LITE_KINDS` enthält „einstufung“ und „vokabel“ (nie lite, Zeitgrenze unverändert).
- **K-KI-3 (mittel) – ✔ behoben (E-1203-1):** `aiDiagnose` speichert nur ein nicht-lite-Modell; antworten nur lite-Modelle, bleibt `CFG.ai.model` und die Meldung sagt es.
- **K-KI-4 (mittel) – ✔ behoben (E-1202-9), Rest offen (niedrig: Kartentext):** „Schwächen vorziehen: Aus“ wirkte nicht vollständig: `topicCap` (jetzt termine.js) nutzte `weakHits` ohne `weakPlanOn()` → Themen mit 2 Treffern blieben auf 30 Tage gedeckelt (jetzt geprüft). Offen: die Karte „Meine Schwächen“ verspricht auch bei „Aus“ „holt … früher“ (`ueberblick.js`: `myWeakCardHTML`). Fix: Satz nur mit `weakPlanOn()` zeigen.
- **K-KI-5 (mittel) – ✔ behoben (E-1202-3):** `weakCap` statt Kappe 100: alles der letzten 35 Tage (bis 600 Einträge), mindestens die 100 jüngsten – in `weakNote` und `mergeWeak`.
- **K-KI-6 (niedrig) – ✔ Gesamtfrist (E-1207-51):** je `aiCall` höchstens 40 s (Prüfung) bzw. 60 s; offen bleibt nur, dass `aiJSON` bei ungültigem JSON den ganzen `aiCall` wiederholt. Früher: Der Kommentar „Prüfungen höchstens ca. 40 s“ stimmt nicht: je Modell bis 2 × 20 s (5xx-Retry, seit E-1207-15 auch bei OpenAI-kompatiblen Anbietern) bzw. leere Antwort + Retry, ein eigenes `a.model` ergibt ein drittes nicht-lite-Modell, `aiJSON` wiederholt den ganzen `aiCall` bei ungültigem JSON → im Schlimmsten > 2 min Warten auf die Prüfung. `ki.js`: `aiCall`, `aiTryModels`; `ki-pruefung.js`: `aiJSON`. Fix: Gesamtfrist in `aiCall` bzw. `aiTryModels` (AbortController über alle Versuche).
- **K-KI-7 (niedrig):** „KI lag falsch?“ zurücknehmen übersteht den Abgleich nicht: der Merge in `abgleich.js` ODER-verknüpft `flag`, ein anderes Gerät mit ⚑ setzt die Markierung zurück; `mm.flag −1` zählt nur lokal. Fix: Markierung mit Zeitstempel speichern, der neuere gewinnt.
- **K-KI-8 (niedrig):** „Frag …“ vor dem Prüfen liefert Regel-Hinweise ohne Folgen für die Wertung, „📖 Regel ansehen“ (S-1014-54) wertet die Übung dagegen als nicht richtig. `ki-pruefung.js`: `askExercise`. Fix: Frage vor dem Prüfen im Lernschritt/ersten Lernen wie `peek` behandeln oder Unterschied bewusst dokumentieren.
- **K-KI-9 (niedrig):** `genAutoStock` setzt `S.genAutoDay` vor dem Aufruf; scheitert er (offline, Kontingent, < 3 gültige Übungen), ist der Tag auf allen Geräten verbraucht. `ki-auswertung.js`: `genAutoStock`. Fix: Tag erst nach Erfolg setzen (Doppellauf über kurze Sperre verhindern).
- **K-KI-10 (niedrig):** Einstufungstest: KI-Korrekturen haben kein „KI lag falsch?“ (`aiAudit`-ID verworfen, kein `ok` → nicht in „Urteile je Modell“); scheitert die Gesamtauswertung in `ptFinish`, gibt es keinen Knopf zum Wiederholen (`done` ist schon gesetzt). `einstufung.js`: `ptAIGrade`, `ptFinish`, `renderPlacement`. Fix: `flagLink` je Ergebnis und Knopf „Auswertung nachholen“.
- **K-KI-11 (niedrig):** Modell-Qualitätsstatistik mischt Bedeutungen: Selbstwertungen erscheinen als Modell „selbst gewertet“, `ok` steht auch für „Ziel erreicht“ (`endChat`) und „alle Übungen gültig“ (`aiGenerate`). `ki.js`: `aiAudit`/`aiModelStat`; `uebungen.js`: `selfJudge`. Fix: `aiModelStat` nur für echte Urteile und echte Modelle.
- **K-KI-12 (niedrig):** `aiJudge` (Lücke/Übersetzung) bekommt kein `STEP_RULE`: im Lernschritt zählt eine Übersetzung mit themenfremdem Fehler als falsch, eine Schreibaufgabe nicht (unsicher, ob gewollt; S-1014-10 nennt nur Schreibaufgaben). `ki-pruefung.js`: `aiJudge`. Fix: Entscheidung festhalten bzw. `STEP_RULE()` ergänzen.
- **K-KI-13 (niedrig) – teilweise ✔ behoben (E-1031-1):** jetzt als Daten auch Lückensatz in `aiJudge`, `chatTranscript`/`endChat`, `practiceLine` (Gesamtanalyse) und Hörverstehen (`checkListenS`); offen: `dlgJudge`, `ptAIWriting`, `askExercise`. Früher: „Eingaben als Daten“ (D-1025-17) nur teilweise: in `aiJudge`, `schJudge`, `checkWrite`, `sendChat` per `JSON.stringify`, roh dagegen in `dlgJudge` (Gesprächszeilen), `chatTranscript`/`endChat`, `ptAIWriting` (`"""…"""`), Lückensatz in `aiJudge`, `askExercise` (letzte Antwort). Fix: überall `JSON.stringify` verwenden.
- **K-KI-14 (niedrig) – ✔ behoben (E-1031-1):** `myWeakCardHTML` zählt `m`-Einträge nur als Vermerk und nicht je Thema; Test `befunde.mjs`. Früher: „Meine Schwächen“ zählt im Lernschritt nicht gewertete Fehler (`m: 1`) wie normale Fehlerarten, der Bericht weist sie getrennt aus. `ueberblick.js`: `myWeakCardHTML`. Fix: `m`-Einträge ausblenden oder markieren.
- **K-KI-15 (niedrig, unsicher):** `genUnlockedFor` prüft `t.wort` nur über `genWeak`; mit globalem `genUnlock` (oder `basicSolid`) könnten Wortpakete (DT w01–w06) KI-Grammatikübungen bekommen (`genAutoStock`, Knopf). Unsicher, ob Pakete `status: learning` mit `last`/`reps` erreichen. `ki-pruefung.js`: `genUnlockedFor`. Fix: `!T(id).wort` in `genUnlockedFor`.
- **K-KI-16 (niedrig):** `loadGenVerdicts` läuft nur beim Start; per Abgleich später ankommende KI-Übungen eines anderen Geräts bleiben bis zum nächsten Start ungeprüft markiert und gestrichene Fehler offen. `start.js`/`ki-auswertung.js`: `loadGenVerdicts`. Fix: nach `pullCloud` erneut anwenden (Datei zwischenspeichern).
