# Große Gesamtprüfung Dezember 2026 – Plan (freigegeben 7.12.2026: E-1207-21 bis -25)

Auftrag von Matthias (7.12.2026): Bis Donnerstag 10.12. das Wochenlimit für einen ausführlichen Check **beider Apps**
(Opi suomea und Deutsch-Trainer) nutzen, zusammen mit den beiden Inhalts-Chats. Erst Recherche, dann Prüfung, alles
laufend gespeichert, am Ende gemeinsam entscheiden, was umgesetzt wird. **Während der Prüfung wird an der App nichts
geändert** – Ergebnis ist eine Liste mit E-, F- und D-Codes.

Vorgänger: Gesamtprüfung vom 7./8.10.2026 (`docs/archiv/gesamtpruefung.md`, Bereiche A–H), Engine-Review vom
12.10. (`docs/pruefungen/2026-10-12-engine-review.md`). Seitdem ist die App stark gewachsen (Lernschritte, Einstufung,
Wörterbuch, KI-Üben, Sync-Umbau, Dateiteilung …). Diesmal kommen dazu: Recherche, Sicherheit in der Tiefe, Dokumente,
GitHub-Prüfungen, Chronik und beide Inhalte.

## 0. Rahmen

| Punkt | Vorschlag |
|---|---|
| Ablage | Alle Ergebnisse in `docs/pruefungen/2026-12-gesamtpruefung/` (dieser Ordner), eine Datei je Bereich, dazu `fortschritt.md` (Haken je Teilschritt, „hier weitermachen“). Laufend auf den Branch `pruefung/2026-12` gepusht – so geht nichts verloren, `main`, CI und die Live-App bleiben unberührt. Am Ende kommt der Ordner mit OK nach `main`. |
| Sicherheit | Befunde **mit Details** nur ins private Repo `lernprotokoll-privat` (`pruefung-2026-12/sicherheit.md`). Im öffentlichen Repo nur eine Kurzfassung ohne Anleitung, wie man eine Lücke ausnutzt. |
| Wecker | Stündlicher Wecker in **allen drei Chats** (dieser, Opi-Inhalte, DT-Inhalte) bis Donnerstag 23:59. Er sagt: „`fortschritt.md` lesen; wenn dein Teil stehen geblieben ist, beim nächsten offenen Punkt weitermachen; wenn alles erledigt ist, nichts tun.“ Ich lösche die Wecker am Ende bzw. Donnerstagnacht. |
| Tokens | Bewusst großzügig: Effort `high`, ganze Dateien lesen erlaubt. Optional (eigener Code) parallele Hilfs-Agenten je Bereich – schneller und verbraucht mehr, Ergebnisse prüfe ich selbst gegen. |
| Reihenfolge | Ergebnisse werden **sofort** in die Datei geschrieben, nicht erst am Ende – ein Limit-Abbruch kostet höchstens den laufenden Teilschritt. |

## 1. Recherche (R) – vor der Prüfung, mit Quellen

Ergebnis: `R-recherche.md` mit Quellenangaben (Studien, Fachbücher, seriöse Übersichten), am Ende eine **Soll-Liste**:
„Was eine sehr gute Lern-App können sollte“ – gegen die dann geprüft wird.

1. **Lernwissenschaft allgemein:** verteiltes Wiederholen (SM-2, FSRS, Leitner), Abrufübung (testing effect),
   Interleaving, erwünschte Schwierigkeiten, Feedback (sofort/verzögert, Arten der Fehlerkorrektur), Dual Coding,
   Motivation und Gewohnheit (Streaks, Ziele, Belohnung – was hilft, was schadet), Vergessenskurven, Overlearning.
2. **Zweitspracherwerb:** verständlicher Input (Krashen), Output- und Interaktionshypothese, Noticing, Fokus auf
   Form vs. Bedeutung, explizite vs. implizite Grammatik, Häufigkeitslisten und Wortschatzumfang je Niveau,
   Extensives Lesen, Chunks/Kollokationen, Hörverstehen (auch ohne Sprechtraining), GER-Kann-Beschreibungen.
3. **Deutsch lernen** (für Aurora): typische Hürden (Genus, Kasus, Adjektivendungen, Verbstellung, trennbare
   Verben, Perfekt mit haben/sein), bewährte Übungsformen, Lehrwerke und Prüfungsformate (Goethe/telc A1–B2),
   Wortlisten (Goethe, DWDS, Profile deutsch).
4. **Finnisch lernen** (für Matthias): Kasus, Stufenwechsel, Vokalharmonie, Verbtypen, Schrift- vs. Umgangssprache,
   YKI-Prüfung, Wortlisten/Korpora (Kielitoimisto, Kotus-Häufigkeitsliste), bewährte Lehrwerke (Suomen mestari, …).
5. **Vergleich mit Apps:** Anki, Duolingo, Babbel, Busuu, Clozemaster, LingQ, Memrise, Readlang u. a. – welche
   Übungsarten und Funktionen, was die Forschung zu ihnen sagt, was davon unserer App fehlt oder sie besser macht.
6. **KI als Tutor:** Stand der Forschung zu KI-Feedback beim Sprachenlernen, Halluzinationen bei Grammatik,
   bewährte Prompt-Muster, Prüfung durch eine zweite KI, kostenlose Modelle und ihre Grenzen.
7. **Sicherheit von PWAs:** OWASP-Empfehlungen für Single-Page-Apps, Supabase-Sicherheit (RLS, Schlüssel),
   Service Worker, Content-Security-Policy, Lieferkette (GitHub Actions).

## 2. Bestandsaufnahme und Chronik (V)

- `V-bestand.md`: Liste aller Funktionen, Dateien, Daten, Prüfungen, Dokumente beider Apps (aus Code und
  `docs/funktionen.md`), mit Größe und Zuständigkeit.
- **Neues Dokument `docs/chronik.md`** (Vorschlag, eigener Code): Entwicklung der App in Etappen – Version/Datum,
  was neu kam, was geändert oder zurückgenommen wurde, **was schon versucht wurde und warum es (nicht) blieb**,
  wichtige Gespräche und Entscheidungen in Kurzform. Quellen: `docs/entscheidungen.md` und Archiv, Git-Verlauf
  (komplett holen), Prüfberichte, Simulationen, Sessions-Liste. Wird künftig bei jedem größeren Schritt ergänzt und
  in den Startdateien der Chats verlinkt.
- Prüfen, ob die alten Befunde (E-1008-…, S-1012-121 bis -125 und spätere) wirklich umgesetzt sind und noch gelten.

## 3. Prüfbereiche

Jeder Bereich: Ziel → Methode → Ergebnis in `<Bereich>.md` mit Abschnitten „Befunde“ (Schwere, Aufwand, Beleg),
„Gut gelöst“, „Nicht geprüft“. Beide Apps, wo die Engine betroffen ist.

### A – Fortschritt und Daten („geht nie verloren“)
Datenformat, `migrate()` mit allen alten Ständen, Zusammenführen (alle Felder), Sync mit zwei Geräten / zwei Tabs /
verstellter Uhr / offline / langsamem Netz, Sicherheitskopien und Rettung, Export und Import (vollständig?),
Speichergrenzen (localStorage auf dem Handy, Wachstum des Lernstands über 1–2 Jahre), Supabase-Ausfall, Löschen
des Browser-Speichers, neue Geräte. Methode: Code lesen, Simulationen mit der nachgebauten Supabase, gezielte
Gegenproben.

### B – Sicherheit und Datenschutz (Schwerpunkt, Details nur privat)
1. **Bedrohungsmodell:** Wer könnte was wollen? (Fremde im Internet, jemand mit dem Handy in der Hand, ein
   bösartiger Lektionsinhalt oder KI-Antwort, eine kompromittierte Fremdbibliothek oder GitHub Action.)
2. **Schlüssel und Zugänge:** Wo liegen Gemini-, OpenAI- und Supabase-Schlüssel (Gerät, Cloud, Export, Bericht)?
   Können sie im öffentlichen Repo, in Logs, Berichten oder Sicherungen landen? **Geheimnis-Suche über den ganzen
   Git-Verlauf beider öffentlichen Repos.**
3. **Supabase:** Row Level Security je Tabelle (`progress`, `snapshots`, `berichte` …), was der öffentliche
   anon-Schlüssel erlaubt, ob ein Fremder Daten lesen, überschreiben oder löschen kann, Anmeldung/Benutzer-ID,
   Backups. Nur lesend und nur mit eigenen Testdaten prüfen; nichts an der echten Datenbank ändern.
4. **App im Browser:** Einschleusen von Code (XSS) über `innerHTML` mit KI-Antworten, Importdateien, Glossar,
   Lektionen, URL-Parametern; Content-Security-Policy; externe Skripte/Schriften; Service-Worker-Cache.
5. **Was die App vom Handy abgreifen könnte:** Welche Browser-Rechte nutzt sie (keine Kamera, kein Mikrofon,
   kein Standort?), welche Daten verlassen das Gerät und wohin (Supabase, Gemini/OpenAI – was steht in den
   Prompts?), Tracking, Drittanbieter. Prüfen per Code und per Mitschnitt aller Netzwerkanfragen im Testbrowser.
6. **Lieferkette und GitHub:** Rechte der Workflows, Secrets, Engine-Übernahme zwischen den Repos (könnte ein
   Fehler im einen Repo das andere beschädigen?), Versionen der Actions festnageln, Branch-Schutz, wer pushen darf.
7. **Privates Repo und Berichte:** Landet wirklich nichts Privates in den öffentlichen Repos (alle Dateien, alle
   Commits)? Ist das private Repo privat?

### C – Lernlogik und Didaktik (gegen die Soll-Liste aus R)
Wiederholungsplan, Freischaltung (80 %, `req`), Lernschritte, Fehlerwiederholung, gemischte Runden,
Langzeit-Check, Einstufung, Vokabeln in beide Richtungen, Belastung pro Tag. Methode: Code + Simulationen
(1 Jahr Lernen mit typischen Lernenden: fleißig, unregelmäßig, schwach), Vergleich mit FSRS.

### D – Übungsformate und Bewertung
Alle Formate durchspielen (Testbrowser, beide Apps), Fairness der Bewertung (Umlaute, Groß-/Kleinschreibung,
Wortstellung, Tippfehler, Synonyme), Hinweise `h`, Antippen von Wörtern, Barrieren auf dem Handy.

### E – KI
Prompts, Prüfung freier Antworten (Stichprobe: wie oft urteilt die KI falsch?), KI-Übungen und ihre Prüfung,
Ausfälle und Ausweichmodelle, Free-Tier-Grenzen, Kosten, was bei abgelaufenem Schlüssel passiert.

### F – Bedienung, Barrierefreiheit, Darstellung
Screenshots aller Ansichten auf Handy und PC, hell/dunkel, Schriftgröße, Tastatur, Bildschirmleser-Grundlagen,
verständliche Texte (Deutsch für Matthias, Deutsch-Trainer für Aurora), Wege zu den wichtigsten Aktionen.

### G – Stabilität, Leistung, Offline
Startzeit (lektionen.json ~650 KB), Speicherverbrauch, Verhalten offline und bei App-Update (Service Worker),
alte Browser/iOS, Fehlerbehandlung, Ereignis-Protokoll. Messung im Testbrowser.

### H – Code: Aufbau und Struktur
Alle 27 Skripte (~15.000 Zeilen) lesen: Struktur, Abhängigkeiten zwischen Dateien, globale Variablen,
lange Funktionen (Regel E-1207-20), doppelter oder toter Code, Benennung, Kommentare vs. Code, Fehlerquellen;
Engine-Gleichheit Opi/DT; Lesbarkeit für künftige Chats; Vorschläge mit Aufwand. Eigener tiefer Code-Review je Datei.

### K – Prüfungen auf GitHub (CI) und Werkzeuge
Was prüfen `pruefen.mjs` und die Workflows, was **nicht** (Abdeckungskarte je Funktion)? Sind die Tests
aussagekräftig (Gegenproben: absichtlich Fehler einbauen, wird er gefunden)? Laufzeit, Doppelprüfungen,
fehlende Prüfungen (Geheimnis-Scan, HTML-Gültigkeit, Barrierefreiheit, tote Links in Doku). **Token-Effizienz:**
Wie viel Ausgabe lesen die Chats bei jedem Lauf, welche Werkzeuge sind zu gesprächig, was kann kürzer werden.

### J – Dokumente und Chat-Organisation
Jedes Dokument beider Repos: Zweck, wer liest es (welcher Chat, wann), aktuell oder veraltet, Widersprüche,
Doppelungen, Länge und Token-Kosten der Startdateien und CLAUDE.md. Lesen die richtigen Chats die richtigen
Dateien? Fehlt etwas (z. B. Chronik, Einstieg für einen ganz neuen Chat)? Ergebnis: Dokumentenkarte + Aufräumvorschlag.

### L – Inhalte Opi suomea (Inhalts-Chat F)
Alle Themen: finnische Formen mit Quelle stichprobenartig bis vollständig, Erklärungen richtig und verständlich,
Lehrplan gegen GER A1–B1 und YKI, Wortschatz gegen Häufigkeitsliste, Vielfalt der Formate je Thema, Hinweise,
Lesetexte, Vorgriffe, KI-Prüfurteile, Prüfvermerke erneuern. Ergebnis: `L-inhalte-opi.md` mit F-Codes.

### M – Inhalte Deutsch-Trainer (Inhalts-Chat D)
Dasselbe für Deutsch (A1 bis B2-Weg, Goethe-Wortlisten, 1.405 fehlende B1-Wörter, w07–w11, Medientexte),
Richtigkeit der Erklärungen für Aurora. Ergebnis: im DT-Repo `docs/pruefungen/2026-12-gesamtpruefung/` mit D-Codes.

### N – Zukunft
Fehlende Funktionen laut Recherche (z. B. FSRS, Lesecke, Hörverstehen mit Sprachausgabe, Kann-Sätze,
Statistiken, Wortfamilien), offene Ideen aus `docs/ideen.md`, Grenzen des kostenlosen Betriebs. Mit Nutzen und
Aufwand bewertet.

## 4. Abschluss (Z)
Alle Befunde gegenprüfen (jeder mit Beleg im Code oder Test), doppelte zusammenführen, nach Schwere und Nutzen
sortieren, Codes vergeben → `ergebnis.md`: eine Tabelle zum Ankreuzen für Matthias. Dann gemeinsam entscheiden.

## 5. Aufteilung und Ablauf

| Wer | Was |
|---|---|
| Hauptchat „App-Engine: Funktionen“ (E) | Planung, R, V/Chronik, A, B, C, D, E, F, G, H, K, J, N, Abschluss; koordiniert |
| „Opi suomea (Lerninhalte)“ (F) | L, dazu Mitarbeit an R4 (Finnisch) und J (seine Dokumente) |
| „Deutsch-Trainer (Lehrinhalte)“ (D) | M, dazu R3 (Deutsch lernen) und J (DT-Dokumente) |

Grobe Reihenfolge (verschiebt sich mit den Limits): **Mo/Di** Recherche + Bestand + Chronik, parallel beginnen die
Inhalts-Chats mit L/M · **Di/Mi** A, B, H, K, C · **Mi/Do** D, E, F, G, J, N · **Do** Abschluss und Ergebnisliste.
Reicht die Zeit nicht, bleiben die zuletzt geplanten Bereiche offen und stehen in `fortschritt.md`.
