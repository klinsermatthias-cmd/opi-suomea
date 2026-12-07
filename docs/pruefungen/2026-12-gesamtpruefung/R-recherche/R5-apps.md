# R5 – Vergleich mit anderen Lern-Apps

Stand: 7.12.2026 · fertig

## 1. Ziel und Methode

- **Frage:** Was machen bekannte Sprach-Apps anders oder besser als Opi suomea / Deutsch-Trainer (gemeinsame Engine), und was davon passt zu Matthias' Vorgaben?
- **Vorgaben, an denen jede Übernahme gemessen wird:** kostenlos (Gemini Free Tier, Supabase Free, GitHub Pages), **kein Sprechtraining**, Fortschritt geht nie verloren, Grammatik als vollständige Tabellen mit Lücken, strenge Freischaltung (≥ 80 %).
- **Quellen für fremde Apps:** Websuche (Herstellerseiten, App-Store-Einträge, unabhängige Tests, Studien). Herstellerangaben sind als solche markiert. Preise schwanken je Land und Zeitpunkt; sie sind nur Größenordnungen.
- **Quellen für unsere App:** nur Code-Dokumentation im Repo (`docs/funktionen.md`, `docs/funktionen/*.md`, `docs/architektur.md`, `docs/uebungsformate.md`, `docs/ideen.md`) und gezielte Suchen im Code. Nichts geraten; wo die Docs schweigen, steht „laut Docs nicht vorhanden“.
- **Bewertung:** **hat** / **teilweise** / **hat nicht**. Nutzen und Aufwand: hoch / mittel / gering.

## 2. Steckbriefe

### 2.1 Anki (mit FSRS und Add-ons)
- **Übungen:** Karteikarten (Vorder-/Rückseite, Lückentext „Cloze“, Eingabe-Karten); alles Weitere über eigene Vorlagen und Add-ons.
- **Wiederholung:** seit Anki 23.10 wahlweise **FSRS** statt SM-2. Laut offizieller FAQ braucht FSRS für dieselbe Behaltensrate weniger Wiederholungen; der unabhängige Benchmark (Expertium) sieht FSRS deutlich vor SM-2. Nutzer kann die **Ziel-Behaltensrate** (z. B. 90 %) einstellen; Optimierer passt die Parameter an die eigene Lerngeschichte an.
- **Grammatik:** keine eingebaut (nur was in den Karten steht).
- **Lesen/Hören:** nur über Karteninhalte (Audio möglich).
- **KI:** keine eingebaut (Add-ons möglich).
- **Motivation:** Statistik, Heatmap (Add-on); bewusst ohne Gamification.
- **Offline/Sync:** voll offline; kostenloser Sync über AnkiWeb (Desktop, AnkiDroid, Web); AnkiMobile (iOS) kostet einmalig.
- **Datenschutz:** Daten lokal, Sync-Konto bei AnkiWeb.
- **Kosten:** kostenlos (außer iOS-App).

### 2.2 Duolingo (Super, Max, Birdbrain)
- **Übungen:** Übersetzen, Wortbank, Zuordnen, Hören und Nachsprechen, Geschichten; KI-Gespräche („Video Call“).
- **Wiederholung:** früher **Half-Life Regression** (Settles & Meeder 2016: etwa halb so große Vorhersagefehler wie Leitner, +12 % Nutzer-Engagement); heute **Birdbrain**, ein Modell, das Fähigkeit des Lernenden und Schwierigkeit der Übung schätzt (ähnlich IRT) und Übungen danach auswählt.
- **Grammatik:** knapp („Tipps“ je Einheit). Für Finnisch kritisieren Lernende, dass die Fälle kaum ausdrücklich erklärt werden, der Kurs kurz ist (etwa A1–A2) und richtige Antworten oft als falsch gelten.
- **Lesen/Hören:** Geschichten, Hörübungen; Finnisch-Audio wird als roboterhaft beschrieben.
- **KI:** Duolingo Max (GPT-4): „Explain My Answer“ (seit 1.1.2026 für die großen Kurse kostenlos), Rollenspiel, Video Call.
- **Motivation:** sehr stark: Serie, Serie-Schutz, XP, Ligen, Abzeichen, Push-Erinnerungen.
- **Offline/Sync:** Konto-Sync; offline nur eingeschränkt.
- **Datenschutz:** Konto, Werbung/Tracking in der Gratisversion.
- **Kosten:** Grundversion kostenlos (mit Werbung, Herzen); Super und Max kostenpflichtig.

### 2.3 Babbel
- **Übungen:** kurze Lektionen (Dialog, Lücke, Zuordnen, Diktat), Wiederholungsmodus.
- **Wiederholung:** eigener Wiederholungsmanager (Fächer-Prinzip).
- **Grammatik:** ausdrücklicher als Duolingo, kurze Regelkästen in der Lektion.
- **Lesen/Hören:** Dialoge mit Muttersprachler-Audio, Podcasts.
- **KI:** „Babbel Speak“ und KI-Gesprächspartner (Sprechen).
- **Motivation:** mäßig (Ziele, Statistik).
- **Offline/Sync:** Lektionen herunterladbar, Konto-Sync.
- **Kosten:** Abo; kein Finnisch.

### 2.4 Busuu
- **Übungen:** Kurs nach GER-Niveaus, Vokabel- und Grammatikübungen, Schreib- und Sprechaufgaben.
- **Besonderheit:** **Korrekturen durch die Community** (Muttersprachler korrigieren Texte; kostenlos, Qualität schwankt).
- **KI:** Premium Plus mit KI-Gesprächen, Aussprache, Fehlerkorrektur.
- **Motivation:** Serie, Serie-Schutz (Premium).
- **Kosten:** Abo etwa 10 €/Monat; 14 Sprachen, **kein Finnisch**.

### 2.5 Memrise
- **Übungen:** Vokabel-Lernen mit Videos von Muttersprachlern; seit Ende 2025 neue App mit **MemBot** (KI-Chat-Missionen).
- **Wiederholung:** eigene Wiederholungslogik; Community-Kurse seit 31.3.2024 aus der App ausgelagert.
- **Kosten:** Gratis begrenzt, sonst Abo.

### 2.6 Clozemaster
- **Übungen:** **Lückensätze im Kontext**, Sätze aus Tatoeba (CC-BY), Lücke nach Worthäufigkeit gewählt; Multiple Choice oder Eingabe; Hören.
- **Finnisch:** Sammlungen von einigen hundert bis über 50.000 Sätzen. Kritik: manche finnische Sätze unnatürlich (Tatoeba-Qualität).
- **Wiederholung:** einfache Wiederholungsstufen (25/50/75/100 % „gemeistert“).
- **Motivation:** Punkte, Statistik.
- **Kosten:** Gratis mit Tageslimit, Pro als Abo.

### 2.7 LingQ
- **Übungen:** Lesen und Hören von eigenen oder fremden Texten; jedes Wort hat einen **Status nach Farbe** (blau = neu, gelb = lernend, weiß = bekannt); aus Texten entstehen Karteikarten.
- **Besonderheit:** **Import eigener Inhalte** (Artikel, YouTube, Podcasts); **Zähler bekannter Wörter**; Finnisch vorhanden.
- **Grammatik:** kaum.
- **Kosten:** Gratisversion stark begrenzt (wenige gespeicherte Wörter), sonst Abo.

### 2.8 Readlang und Language Reactor
- **Readlang:** beliebige Webtexte lesen, Wort antippen → Übersetzung, gespeicherte Wörter als Karteikarten.
- **Language Reactor:** Netflix/YouTube mit **doppelten Untertiteln**, Pop-up-Wörterbuch, Wörter speichern; Export nach Anki nur in Pro.
- **Kosten:** Grundfunktionen kostenlos.

### 2.9 Lingvist
- **Übungen:** adaptive Karten: Wort in einem **Kontextsatz** eintippen; kurze Grammatik-Tipps; eigene Decks (KI erzeugt Sätze).
- **Kosten:** Abo etwa 40–80 $/Jahr.

### 2.10 Drops
- **Übungen:** Bildvokabeln in 5-Minuten-Einheiten (Wischen, Antippen); Finnisch vorhanden.
- **Grammatik:** keine. Unabhängige Tests: nur als Ergänzung brauchbar.
- **Kosten:** Gratis mit Zeitlimit, sonst Abo.

### 2.11 Mondly
- **Übungen:** kurze Lektionen, Chatbot mit Spracherkennung, AR/VR.
- **Kritik:** wenig Tiefe, Gratisversion sehr begrenzt.
- **Kosten:** ab etwa 10 $/Monat.

### 2.12 Finnisch-spezifisch
- **Yle Kielikoulu / Lingvis:** Yle-Sendungen mit finnischen Untertiteln, Wörter antippen, Wortlisten; entwickelt mit Sprakkraft. Kielikoulu wurde eingestellt; Nachfolger **Lingvis** ist kostenlos und übernimmt das Profil. Echtes Hörmaterial mit Muttersprachlern.
- **WordDive (Tampere):** Algorithmus nach dem Vergessens-Prinzip, Material von finnischen Lehrkräften, Audio von Muttersprachlern, Lesen/Schreiben/Hören/Sprechen; Abo etwa 11 €/Monat. Herstellerangabe zur Lernzeit ohne unabhängige Studie.
- **Uusi kotimaa:** Yle-Material für Zugewanderte (Videos/Texte in einfachem Finnisch). In dieser Runde nicht vertieft recherchiert; als kostenlose Hör- und Lesequelle für später geeignet.
- **Duolingo Finnisch:** siehe 2.2 (kurz, wenig Grammatik).

### 2.13 Deutsch-spezifisch
- **DW Learn German / „Nicos Weg“:** kostenlos, A1–B1 plus Einstufungstest; „Nicos Weg“ = 228 Kurzfilme mit interaktiven Übungen; Glossar, Grammatik-Übersicht (Verben, Adjektivendungen, Fälle). Kritik: App ist eher eine Hülle um die Website, Videos teils fehlerhaft, offline kaum.
- **Goethe-Institut:** **Vokabeltrainer** (A1–B1, Wortschatz der Goethe-Zertifikate, Lernplan bis zu einem Prüfungsdatum; gratis nur Teilwortschatz) und die kostenlose Plattform **„Deutsch für dich“** (Übungen zu Grammatik, Wortschatz, Lese- und Hörverstehen).
- **Seedlang (Easy German):** Video-Karteikarten mit echten Sprechern (Hören, Nachsprechen, Genus-Karten), eigene Decks, Quiz gegen andere; Pro etwa 9 $/Monat bzw. 60 $/Jahr.

## 3. Was Studien zur Wirksamkeit sagen

| Studie | Ergebnis | Einschränkung |
|---|---|---|
| Vesselinov & Grego 2012 (Duolingo, Spanisch) | im Schnitt 34 Stunden (26–49) für den Stoff eines College-Semesters | von Duolingo bezahlt; Freiwillige, hohe Abbrecherquote; Kritik u. a. von Krashen |
| Vesselinov & Grego 2016 (Babbel, Spanisch) | 15–21 Stunden für ein Semester (WebCAPE-Test); 92 % verbessert | Auftrag von Babbel |
| Loewen et al. 2019, *ReCALL* (Duolingo, Türkisch) | 9 Lernende, ein Semester: Fortschritt hängt mäßig mit der Lernzeit zusammen; **niemand konnte danach frei sprechen**; Durchhalten und Motivation waren das Hauptproblem | sehr kleine Gruppe |
| Loewen, Isbell et al. 2020 (Babbel, MSU) | 85 Studierende, 12 Wochen: fast alle verbessert (Grammatik, Wortschatz, mündlich teils) | von Babbel gefördert |
| Jiang et al. 2021 (Duolingo, *Foreign Language Annals*) | nach 5 Einheiten Lesen etwa „Intermediate Low“, Hören „Novice High“ – vergleichbar mit 4 Uni-Semestern | Autoren bei Duolingo; Auswahlverzerrung (nur Durchhalter, meist Akademiker) |
| Settles & Meeder 2016 (Duolingo HLR) | Wiederholungsmodell sagt Vergessen doppelt so genau vorher wie Leitner; +12 % tägliche Aktivität | misst Vorhersage und Engagement, nicht Sprachkönnen |
| FSRS-Benchmark (Expertium, Anki-Daten) | FSRS sagt Erinnern genauer vorher als SM-2; weniger Wiederholungen bei gleicher Behaltensrate | misst Vorhersagegüte; Zeitersparnis in Praxisberichten meist einstellig bis ~20 % |

**Folgerungen für uns:**
1. Apps bringen messbar Wortschatz, Lesen und Grammatik, aber **kaum freies Sprechen und Schreiben** ohne Zusatz. Bei Matthias ist Sprechen ausdrücklich ausgeklammert; freies Schreiben haben wir (Schreibaufgabe, freies Schreiben mit KI).
2. Das **größte Risiko ist das Durchhalten**, nicht die Methode (Loewen 2019). Deshalb sind leise Motivationshilfen (Serie, Ziel, Erinnerung) mehr wert als neue Übungsformen.
3. Fast alle positiven Studien sind von Herstellern bezahlt. Unabhängige Belege gibt es vor allem für **verteilte Wiederholung** (Grundlage von Anki/FSRS) – die haben wir.

## 4. Vergleichstabelle

Legende: **hat** · **teilw.** (teilweise) · **–** (hat nicht). Spalte „Wir“ = gemeinsame Engine laut Docs/Code; Belege in der letzten Spalte.

| Funktion | Anki | Duolingo | Babbel | Busuu | Memrise | Cloze-master | LingQ | Lingvist | Drops | Mondly | WordDive | DW/Goethe | **Wir** | Beleg für „Wir“ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Verteilte Wiederholung je Karte | hat (FSRS/SM-2) | hat (Birdbrain) | hat | hat | hat | teilw. | teilw. | hat | teilw. | teilw. | hat | teilw. (Goethe) | **hat** (SM-2, 4 Knöpfe, Lernschritte, max. 365 T.) | `docs/funktionen/e-vokabeln.md` |
| Moderner Algorithmus (FSRS o. ä.), Ziel-Behaltensrate einstellbar | hat | hat (eigen) | – | – | – | – | – | hat (eigen) | – | – | teilw. | – | **–** (SM-2; kein FSRS im Code) | grep „FSRS“: 0 Treffer |
| Vokabeln in beide Richtungen getrennt | hat (Vorlage) | teilw. | teilw. | teilw. | teilw. | – | – | – | teilw. | teilw. | teilw. | teilw. | **hat** (`-r`-Karten, am Tag nur eine Richtung) | CLAUDE.md, e-vokabeln |
| Problemwörter (Leech) | hat | – | – | – | – | – | – | – | – | – | – | – | **hat** | `js/wortschatz.js` |
| Wiederholung ganzer Themen/Grammatik | – | teilw. | hat | teilw. | – | – | – | – | – | – | teilw. | – | **hat** (`topicRate`, Tagesbudget, Langzeit-Check) | a-lernpfad |
| Ausdrückliche Grammatik-Erklärung | – | teilw. | hat | hat | – | – | – | teilw. | – | teilw. | hat | hat | **hat** (Theorie vor Übung, „Regel ansehen“) | a-lernpfad |
| Vollständige Grammatik-Tabellen mit Lücken | – | – | – | – | – | – | – | – | – | – | – | – | **hat** (Format `tab`) | `docs/uebungsformate.md` |
| Strenge Freischaltung nach Können | – | teilw. | – | teilw. | – | – | – | – | – | – | teilw. | – | **hat** (alle `req` ≥ 80 %) | CLAUDE.md, a-lernpfad |
| Falsche Übungen in derselben Runde wieder | teilw. | hat | hat | teilw. | hat | teilw. | – | hat | hat | teilw. | hat | – | **hat** (+ Ersatzübung nach 2 Fehlversuchen) | a-lernpfad |
| Lückensätze im Satzkontext für Vokabeln | hat (Cloze) | hat | hat | hat | teilw. | hat | teilw. | hat | – | hat | hat | hat | **teilw.** (Lücken in Übungen; Vokabelkarte zeigt Beispielsatz, fragt ihn aber nicht ab) | e-vokabeln, uebungsformate |
| Freie Eingabe mit Toleranz („nur vertippt“) | teilw. | hat | hat | hat | hat | hat | – | hat | – | teilw. | hat | teilw. | **hat** | uebungsformate |
| KI erklärt Fehler („Explain my answer“) | – | hat (Max/gratis) | – | hat (Premium) | teilw. | – | – | – | – | – | – | – | **hat** („Frag Opettaja“, Rundenauswertung) | funktionen.md |
| KI prüft freie Antworten | – | teilw. | – | hat | teilw. | – | – | – | – | teilw. | – | – | **hat** (lokal zuerst, dann Gemini; „KI lag falsch?“) | funktionen.md |
| KI-Rollenspiel / Gespräch als Text | – | hat (Max) | hat | hat | hat (MemBot) | – | – | – | – | hat | – | – | **hat** (Text, kein Sprechen) | funktionen.md |
| Korrektur durch Menschen/Community | – | – | – | hat | – | – | teilw. (Tutoren, kostenpflichtig) | – | – | – | – | – | **teilw.** (Claude prüft KI-Übungen; „Fehler in der Übung?“; Muttersprachlerin nur als Idee) | `docs/ideen.md` |
| Lesetexte | – | hat | hat | hat | – | teilw. | hat | – | – | – | hat | hat | **hat** (Format `les`, ab ~Thema 10) | uebungsformate |
| Eigene/authentische Texte importieren | teilw. | – | – | – | – | – | hat | – | – | – | – | – | **–** (`importText` ist nur Sicherung einspielen) | `js/verwaltung.js` |
| Wort antippen → Bedeutung | – | hat | teilw. | teilw. | – | teilw. | hat | – | – | teilw. | teilw. | hat (DW-Glossar) | **hat** (Wörterbuch mit Endungserkennung + KI) | funktionen.md |
| Wortstatus im Text farbig (neu/lernend/bekannt) | – | – | – | – | – | – | hat | – | – | – | – | – | **–** | laut Docs nicht vorhanden |
| Zähler „Wörter gelernt / sicher“ | hat (Statistik) | teilw. | teilw. | teilw. | hat | hat | hat | hat | hat | teilw. | hat | – | **hat** („Wörter gelernt“, „langfristig sicher“ ab 21 T.) | `js/ansichten.js`, `js/verwaltung.js` |
| Hören mit Muttersprachler-Audio | teilw. | teilw. (oft TTS) | hat | hat | hat (Video) | hat | hat | hat | hat | hat | hat | hat | **–** (nur Gerätestimme; bessere TTS verworfen, E-1012-12) | funktionen.md |
| Hörverstehen/Diktat | teilw. | hat | hat | hat | hat | hat | hat | teilw. | teilw. | hat | hat | hat | **hat** (Wort- und Satzdiktat, „Erst nur hören“) | funktionen.md |
| Video | – | teilw. | teilw. | – | hat | – | hat (Import) | – | – | – | teilw. | hat (Nicos Weg) | **–** | – |
| Sprechtraining | – | hat | hat | hat | hat | – | – | teilw. | – | hat | hat | teilw. | **– (bewusst)** | CLAUDE.md Regel 4 |
| Serie (Tage in Folge) | teilw. (Add-on) | hat | hat | hat | hat | hat | hat | hat | hat | hat | hat | – | **hat** (`streakNow`, Lernkalender 12 Wochen) | `js/ansichten.js` |
| Serie-Schutz / Pausentag | – | hat | – | hat | – | – | teilw. | – | – | – | – | – | **–** | grep: 0 Treffer |
| Tagesziel | hat (Limits) | hat | hat | hat | hat | hat | hat | hat | hat | hat | hat | hat (Goethe-Lernplan) | **teilw.** (Tageslimits, Themen-Tagesziel; kein frei wählbares Minuten-/Kartenziel) | `js/ansichten.js` |
| XP, Ligen, Abzeichen | – | hat | – | teilw. | teilw. | hat | teilw. | teilw. | teilw. | teilw. | teilw. | – | **–** (bewusst nicht gefunden) | – |
| Erinnerung (Push/Benachrichtigung) | teilw. (AnkiDroid) | hat | hat | hat | hat | hat | hat | hat | hat | hat | hat | – | **–** | grep „Notification“: 0 Treffer |
| Einstufungstest | – | hat | hat | hat | teilw. | – | – | hat | – | hat | hat | hat (DW) | **teilw.** (nur Deutsch-Trainer) | `js/start.js`, funktionen.md |
| Voll offline nutzbar | hat | teilw. | teilw. | teilw. | teilw. | – | teilw. | – | teilw. | teilw. | teilw. | – | **teilw.** (Service Worker + Notfall-HTML; KI braucht Netz) | architektur.md |
| Sync PC ↔ Handy | hat | hat | hat | hat | hat | hat | hat | hat | hat | hat | hat | teilw. | **hat** (Supabase, `mergeStates`) | architektur.md |
| Mehrfache Sicherungen, älteren Stand laden | teilw. (Backups) | – | – | – | – | – | – | – | – | – | – | – | **hat** (Gerät, Cloud-Tagesstände, Datei, Rückgängig) | architektur.md |
| Alle Daten exportierbar | hat | teilw. (DSGVO-Auskunft) | – | – | – | teilw. | teilw. | – | – | – | – | – | **hat** (Sicherungsdatei, Bericht für Claude) | funktionen.md |
| Ohne Konto/Tracking nutzbar | hat | – | – | – | – | – | – | – | – | – | – | teilw. | **hat** (Cloud optional; keine Werbung) | architektur.md |
| Kostenlos ohne Funktionsgrenzen | hat | teilw. | – | – | – | teilw. | – | – | – | – | – | hat (DW) / teilw. (Goethe) | **hat** (Free Tiers) | architektur.md |
| Finnisch-Kurs mit Grammatik bis B1 | – | teilw. (≈A1–A2) | – | – | teilw. | teilw. | teilw. | teilw. | teilw. | teilw. | hat | – | **im Aufbau** (Lehrplan bis B1) | `docs/lehrplan.md` |

Hinweis: Einträge für fremde Apps beruhen auf Herstellerseiten und Tests (Abschnitt 8); „teilw.“ heißt oft „nur in der Bezahlversion“ oder „nur für manche Sprachen“.

## 5. Was andere besser machen, was wir übernehmen könnten

Jede Anforderung ist ein Vorschlag (Soll), keine Entscheidung. Nach CLAUDE.md braucht jede Umsetzung einen eigenen E-Code und Matthias' OK.

| Nr. | Soll-Anforderung | Vorbild | Nutzen | Aufwand | Bemerkung |
|---|---|---|---|---|---|
| **R5-1** | Die Vokabelkarte **soll** auf Wunsch den vorhandenen, geprüften Beispielsatz als **Lückensatz** abfragen (Wort im Satz ergänzen, in der richtigen Form), zusätzlich zur Wortkarte. | Clozemaster, Lingvist, Anki-Cloze | **hoch** – Finnisch lebt von Endungen; isolierte Wörter reichen nicht | mittel | Nur Sätze aus geprüften Übungen nehmen (keine Tatoeba-Sätze: Qualitätsprobleme bei Clozemaster). Neue Kartenart nur über `migrate()`, IDs hinten anhängen. |
| **R5-2** | Die App **soll** eine kostenlose **Lernerinnerung** anbieten. Erste Stufe: Kalendereintrag (.ics, täglich zur gewählten Uhrzeit, mit Link zur App) zum Herunterladen. Echte Push-Nachrichten nur, wenn sie ohne Kosten und ohne eigenen Server gehen. | Duolingo, Babbel, alle großen Apps | **hoch** – Durchhalten ist laut Loewen 2019 das Hauptproblem | gering (.ics) / hoch (Web-Push braucht Server und auf iOS installierte PWA) | Kein Druck, keine Schuldgefühle-Texte. |
| **R5-3** | Die Lernserie **soll** einen **Pausentag** kennen (z. B. 1 freier Tag pro Woche zerstört die Serie nicht) und optional ein **Wochenziel** statt nur Tagesbetrachtung zeigen. | Duolingo „Streak Freeze“, Busuu | mittel | gering | Nur Anzeige; Datenformat: neues Feld über `defaultState()`/`migrate()`. Sync-Regel für das Feld festlegen (`mergeStates`). |
| **R5-4** | Die App **soll** prüfen, ob **FSRS** statt SM-2 Wiederholungen spart: erst als **Simulation** mit den eigenen Verlaufsdaten (Bericht), erst danach als Schalter. | Anki 23.10+ | mittel – laut Benchmarks weniger Wiederholungen bei gleicher Behaltensrate | **hoch** – neue Kartenfelder, Merge-Regeln, Rückweg zu SM-2 nötig | Vorher klären, ob der Wiederholungsverlauf je Karte gespeichert wird (FSRS braucht ihn). Bei wenigen hundert Karten ist der Gewinn klein; frühestens nach einigen Monaten Daten sinnvoll. |
| **R5-5** | Lesetexte (`les`) **sollen** Wörter nach eigenem Lernstand **einfärben** (neu / lernend / sicher) und den **Anteil bekannter Wörter** anzeigen. | LingQ | mittel – zeigt Fortschritt beim Lesen, motiviert | mittel | Daten sind vorhanden (Kartenstand, Wörterbuch mit Endungserkennung). Farben auch für Farbschwäche unterscheidbar. |
| **R5-6** | Ein **Lesemodus für eigene Texte** (Text einfügen, Wörter antippen, „＋ Merken“) **soll** ab etwa A2 möglich sein – ohne Bewertung, ohne Einfluss auf Freischaltung. | LingQ, Readlang, Lingvis | mittel (ab A2 hoch) | mittel | KI-Bedeutungen als „ungeprüft“ kennzeichnen; eingefügte Texte nur lokal bzw. im eigenen Stand, nie öffentlich. |
| **R5-7** | Jedes Niveau **soll** eine kurze Liste **kostenloser Hör- und Lesequellen** bekommen (Finnisch: Yle Selkouutiset, Lingvis, Uusi kotimaa; Deutsch: DW „Nicos Weg“, Goethe „Deutsch für dich“, Easy German). | Yle, DW, Goethe | mittel – ersetzt fehlendes Muttersprachler-Audio teilweise | gering | Reine Inhaltsarbeit (Inhalts-Chats); Links regelmäßig prüfen (Yle Kielikoulu wurde schon eingestellt). |
| **R5-8** | Für wichtige Wörter **soll** geprüft werden, ob freie **Muttersprachler-Aufnahmen** (z. B. Wikimedia Commons über Wiktionary, Lizenz CC) eingebunden werden können. | WordDive, Babbel, Seedlang | mittel – Gerätestimmen sind bei Finnisch je Gerät unterschiedlich gut | mittel bis hoch | Nur Prüfauftrag: E-1012-12 hat bessere TTS verworfen; Audio-Dateien erhöhen Größe und Offline-Cache. Kein Sprechtraining. |
| **R5-9** | Inhalte **sollen** stichprobenartig von einer **Muttersprachlerin** gegengelesen werden (Idee existiert in `docs/ideen.md`). | Busuu-Community, WordDive-Lehrkräfte | **hoch** für die Richtigkeit | gering bis mittel (organisatorisch, keine Engine-Arbeit) | Ergänzt Quellenpflicht E-1009-26; Ergebnis in Prüfliste. |

**Bewusst nicht übernehmen:**
- **Sprechtraining, Aussprache-KI, Video-Calls** (Duolingo Max, Babbel Speak, Mondly, Busuu): widerspricht Vorgabe „kein Sprechtraining“.
- **Ligen, XP, Herzen, Abzeichen** (Duolingo): Studien und Tests zeigen eher „Spielen statt Lernen“; passt nicht zum ernsthaften Stil.
- **Bildvokabeln** (Drops): wenig Grammatik-Nutzen, Bildrechte, Datenmenge.
- **Satzkorpora ohne Prüfung** (Tatoeba bei Clozemaster): widerspricht der Quellenpflicht.
- **Abo-Funktionen** jeder Art: Vorgabe „kostenlos“.
- **Einstufungstest für Opi suomea:** unnötig, Matthias beginnt bei null (im Deutsch-Trainer vorhanden).

## 6. Was unsere App schon besser macht

1. **Grammatik als vollständige Tabellen mit Lücken** (Format `tab`) – bietet keine der untersuchten Apps; Duolingo Finnisch erklärt die Fälle kaum.
2. **Strenge Freischaltung** (alle Voraussetzungen ≥ 80 %) und **Theorie vor Übung** – andere Apps lassen weiterklicken, auch wenn der Stoff nicht sitzt.
3. **Wiederholung ganzer Themen** mit eigenem Zeitplan (`topicRate`, Langzeit-Check, Schwächen-Vorzug) – Anki und Clozemaster wiederholen nur Karten.
4. **Fehler bleiben nicht liegen:** Wiederholung in derselben Runde, Ersatzübung derselben Regel nach zwei Fehlversuchen, Fehler-Training, Problemwörter.
5. **Datensicherheit:** Sicherheitskopien im Gerät, Cloud-Tagesstände, Sicherungsdatei, Rückgängig beim Löschen, Zusammenführen von zwei Geräten – mehr als jede getestete App außer Anki.
6. **Alle Daten exportierbar und kein Konto nötig**, keine Werbung, kein Tracking; Cloud nur optional (Supabase).
7. **Alle Funktionen kostenlos**, auch KI-Prüfung, „Frag Opettaja“ und Rollenspiel als Text – bei Duolingo, Busuu, Babbel kostenpflichtig.
8. **Faire Prüfung freier Antworten:** erst lokal mit Toleranz („Nur vertippt?“), dann KI, und „KI lag falsch?“ / „Selbst als richtig werten“ – häufige Kritik an Duolingo Finnisch ist genau das Gegenteil (richtige Antworten als falsch gewertet).
9. **Persönlicher Lehrer-Kreislauf:** Bericht für Claude → Analyse → neue Lektionen; KI-Übungen werden erst nach Claudes Prüfung geübt. Kein Massenprodukt passt Inhalte so an eine Person an.
10. **Quellenpflicht für jede Form** (E-1009-26) und automatische Prüfungen vor jedem Push (`tools/pruefen.mjs`) – qualitätsgesichert wie WordDive, aber offen nachvollziehbar.
11. **Eine Engine für zwei Sprachen** (Finnisch, Deutsch) – Verbesserungen kommen beiden Apps zugute.

## 7. Kurzfazit

Unsere App ist in **Grammatik-Tiefe, Fehlerbehandlung, Datensicherheit und Kosten** den großen Apps voraus. Lücken liegen bei **Kontext-Abfrage der Vokabeln (R5-1)**, **Erinnerung und Durchhalte-Hilfen (R5-2, R5-3)** und **echtem Hörmaterial (R5-7, R5-8)**. FSRS (R5-4) bringt messbar etwas, lohnt sich aber erst mit mehr Verlaufsdaten. Empfohlene Reihenfolge nach Nutzen/Aufwand: R5-2 (.ics) → R5-3 → R5-7 → R5-1 → R5-9 → R5-5 → R5-6 → R5-4 → R5-8.

## 8. Quellen

**Anki/FSRS:** https://faqs.ankiweb.net/what-spaced-repetition-algorithm · https://expertium.github.io/Benchmark.html · https://forums.ankiweb.net/t/has-anyone-done-a-live-comparison-of-fsrs-and-sm2-as-implemented-in-anki-it-looks-like-no-so-can-anyone-help-me-set-it-up/34996

**Duolingo:** https://blog.duolingo.com/explain-my-answer-now-free · https://blog.duolingo.com/duolingo-max · https://spectrum.ieee.org/duolingo · https://preview.aclanthology.org/fix_video/P16-1174.pdf (Settles & Meeder 2016) · https://research.duolingo.com/ · Finnisch-Kritik: https://finland.fi/?p=79329 · https://www.clozemaster.com/blog/?p=7837 (Konkurrent, mit Vorsicht) · https://lokenstein.codeberg.page/writings/languages/finnish_tools.html

**Studien:** https://techcrunch.com/2013/01/17/study-learning-spanish-with-duolingo-can-be-more-effective-than-college-classes-or-rosetta-stone/amp (Vesselinov & Grego 2012) · https://www.cambridge.org/core/journals/recall/article/abs/mobileassisted-language-learning-a-duolingo-case-study/A4D7C8F71782A37D258C19F357DDBCBE (Loewen et al. 2019) · https://msutoday.msu.edu/news/2020/how-effective-are-language-learning-apps · https://experts.nau.edu/en/publications/evaluating-the-reading-and-listening-outcomes-of-beginning-level-/ (Jiang et al. 2021) · https://journal.equinoxpub.com/Calico/article/view/26704 · https://press.babbel.com/en/releases/2016-09-29-Efficacy_Study.html · https://www.sciencedaily.com/releases/2020/06/200609095027.htm · https://cal.msu.edu/news/do-language-learning-apps-really-work/

**Busuu:** https://www.learnenglish.life/reviews/busuu/ · https://business.busuu.com/product/ai-features

**Memrise:** https://www.memrise.com/blog/changes-to-the-memrise-app · https://memrise.zendesk.com/hc/en-us/articles/29804562432913-Will-Memrise-delete-Community-Courses

**Clozemaster:** https://www.clozemaster.com/faq · https://www.clozemaster.com/l/fin-eng/finnish-sentence-lists

**LingQ:** https://www.lingq.com/en/learn-finnish-online/ · https://lingtuitive.com/blog/lingq-review

**Language Reactor/Readlang:** https://languagereactor.com · https://chromewebstore.google.com/detail/language-reactor/hoombieeljmmljlkjmnheibnpciblicm

**Lingvist:** https://www.fluentu.com/blog/lingvist-review/ · https://apps.apple.com/app/id969093402

**Drops:** https://storylearning.com/blog/drops-review · https://www.commonsensemedia.org/app-reviews/drops-fun-language-learning

**Mondly:** https://www.fluentu.com/blog/mondly-review/ · https://www.mondly.com/faq/how-mondly-ar-work

**Finnisch:** https://sprakkraft.org/kielikoulu · https://apps.apple.com/fi/app/lingvis-language-learning/id6744118513 · https://appadvice.com/app/yle-kielikoulu-yle-spr%C3%A5kskolan/1515277009 · https://apps.apple.com/us/app/id811129591 (WordDive) · https://en.wikipedia.org/wiki/WordDive · https://www.helsinki.fi/assets/drupal/2023-05/WordDive-Intro%20%20Guide.pdf

**Deutsch:** https://apps.apple.com/app/id1224076534 (DW Learn German / Nicos Weg) · https://blogs.reed.edu/langlabbies/wp-json/wp/v2/posts/862 · https://www.goethe.de/prj/dvt/de/index.html (Goethe-Vokabeltrainer) · https://www.goethe.de/de/spr/ueb/ele.html (Deutsch für dich) · https://www.easygerman.org/app (Seedlang) · https://yourdailygerman.com/seedlang-review-great/

**Unsere App (nur gelesen):** `docs/funktionen.md`, `docs/funktionen/e-vokabeln.md`, `docs/funktionen/a-lernpfad.md`, `docs/architektur.md`, `docs/uebungsformate.md`, `docs/ideen.md`, `js/ansichten.js`, `js/verwaltung.js`, `js/vokabeln.js`, `js/wortschatz.js` (Suchen nach FSRS, Notification, Serie-Schutz: keine Treffer).
