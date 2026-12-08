# F – Bedienung, Barrierefreiheit, Darstellung

Stand 8.12.2026, Hauptchat (Helfer). Messungen mit Playwright/Chromium an einer lokalen Kopie beider Apps (Opi suomea
und Deutsch-Trainer, wie veröffentlicht zusammengestellt). Alle Anfragen an fremde Hosts wurden blockiert und
protokolliert. Es wurden keine echten Schlüssel verwendet.

Geprüfte Profile, jeweils hell und dunkel:
- Pixel 7 (412×915)
- iPhone 13 (390×844, als Chromium-Emulation)
- PC 1366×768
- Zoom 200 % (683×384 CSS-px)

Geprüfte Ansichten:
- Einrichtung, Heute, Themen, Vokabeln, Fortschritt, Einstellungen
- Thema (Theorie), Karten (Vorder- und Rückseite), Übung (vor und nach der Rückmeldung)

Gemessen wurden zwei Stände:
- leer (frischer Start)
- gefüllt: Stand nach 30 simulierten Tagen, 12 Themen, 108 Wörter, offene Fehlerübungen

## Kurzfassung

**Darstellung und Bedienung sind solide.**
- Kein horizontales Scrollen in irgendeiner Ansicht, auch nicht bei Zoom 200 %.
- Der Textkontrast reicht fast überall (gedämpfter Text 5,1–5,5 : 1 hell, 6,9–7,7 : 1 dunkel).
- Die Hauptwege sind kurz: Lernen 1–2 Klicks, Sicherung 2 Klicks.

**Die Schwächen liegen bei Tastatur und Screenreader:**
- Finnischer Text ist nirgends als `lang="fi"` ausgezeichnet. Die Vorlesefunktion von Screenreadern spricht ihn deshalb mit deutscher Aussprache.
- Meldungen (Toast, Sync-Status) haben keine Live-Region. Ein Screenreader liest sie nicht vor.
- Der Fokusrahmen hat auf hellem Grund zu wenig Kontrast (2,1–2,3 : 1). Eingabefelder und Auswahllisten schalten ihn ganz ab.
- Viele Fokusziele verschwinden beim Tabben hinter der festen unteren Leiste.
- Die antippbaren Wörter in Übungen und die Ausspracheelemente in der Theorie sind per Tastatur nicht erreichbar.

**Sichtbare Mängel:**
- Das Sync-Fehler-Badge im Dunkelmodus hat 2,7 : 1 Kontrast.
- Die Untertitel der Tabs sind mit 10,5 px sehr klein.
- Die Einrichtung arbeitet mit Fachbegriffen („Project URL“, „anon public key“).

## Befunde

Schwere: hoch = behindert Nutzung oder Datensicherheit, mittel = spürbar, gering = Schönheit/Komfort.
Aufwand: klein (< 1 h), mittel (Stunden), groß (Tage).

| Nr | Befund | Schwere | Aufwand | Beleg |
|---|---|---|---|---|
| F-1 | Finnische Inhalte haben kein `lang="fi"`. Das betrifft Theorie, Karten, Übungen, Wortlisten und die finnischen Tab-Namen Tänään/Aiheet/Sanat/Edistys. Screenreader (VoiceOver, TalkBack) lesen sie mit deutscher Stimme, Silbentrennung und Rechtschreibprüfung greifen falsch. Im Deutsch-Trainer gilt dasselbe umgekehrt für Text in der Ausgangssprache der Lernenden. | mittel | mittel | index.html:2 (`<html lang="de">`). Alle 4 Profile × 2 Modi: `langAttrs` = nur `HTML:de` |
| F-2 | Keine Live-Regionen. Toast-Meldungen (z. B. „Gespeichert“, Fehlerhinweise) und der Sync-Status werden von Screenreadern nicht angesagt. Auch die Rückmeldung „richtig/falsch“ nach einer Übung wird nicht automatisch vorgelesen. | mittel | klein | app.css:200 `#toast`, index.html:25 `#sync`. Messung: 0 Elemente mit `aria-live`/`role=status` in allen Ansichten |
| F-3 | Der Fokusrahmen `#7fb0ea` hat auf Weiß 2,26 : 1 und auf `--lumi` 2,08 : 1. Gefordert sind für Nicht-Text mindestens 3 : 1 (WCAG 1.4.11). Im Dunkelmodus ist er gut (7,4 : 1). | mittel | klein | app.css:5 |
| F-4 | Eingabefelder und Auswahllisten zeigen beim Fokus keinen Rahmen (`outline:none`). Es wechselt nur die 1,5-px-Randfarbe (#dbe3ec → #0a3a7e). Das ist bei Auswahllisten in den Einstellungen kaum zu sehen. | mittel | klein | app.css:107 `.inp:focus{…outline:none}`. k.json: 5 Selects ohne Outline |
| F-5 | Fokusziele landen beim Tabben hinter der festen Tab-Leiste (74 px). In den Einstellungen sind 22 von 32 Fokusstopps (PC) bzw. 33 (Zoom 200 %) beim Erreichen ganz oder teilweise verdeckt. Bei Zoom 200 % ist schon „Einrichten“ auf Heute verdeckt. Es fehlt `scroll-padding-bottom`. | mittel | klein | k.json (Spalte `verdeckt`). app.css: kein `scroll-padding` |
| F-6 | Antippbare Wörter in Übungen (`span.gw`, Glossar) und Ausspracheelemente in der Theorie (`<i data-act=say>`) sind keine Buttons und haben kein `tabindex`, sind also per Tastatur und Screenreader nicht erreichbar. Gezählt: Opi t01 6 Elemente, Deutsch-Trainer 23 von 33 in einem Thema, bis 16 Glossarwörter je Übung. | mittel | mittel | Messung `nonFocusable`. Wort-Popup: woerterbuch.js:164 (`showGloss`, div ohne `role=dialog`, Fokus wird nicht verschoben) |
| F-7 | Das Sync-Fehler-Badge hat im Dunkelmodus weißen Text auf `--puolukka` #f2798a, also 2,67 : 1 bei 15 px. Auf Pixel 7 stößt der Text zudem an die Ränder des Badges. | mittel | klein | app.css:15, farben.css:30. Messung gefüllt, dunkel, alle Ansichten. Bild `opi-suomea-pixel7-dark-voll-heute.png` (Scratch) |
| F-8 | Eingabefelder nur mit Platzhalter, ohne Label oder `aria-label`. Sobald man tippt, ist nicht mehr zu sehen, was hineingehört. Betroffen: Einrichtung (9 Felder: Supabase-URL/-Key/-Mail/-Passwort, KI-Anbieter/-Key/-Modell/-Basis/-Ersatz), Vokabeln (eigenes Wort fi/de), Einstellungen (Paket-Textfeld, 5 Selects), Thema („Frage stellen“), Karten- und Übungsantwort `#ans`. Die Textareas „out“ (Einstellungen) und die Eingabe in Vokabeln haben gar keinen Namen. | mittel | klein | Messung `placeholderOnly`/`noName` je Ansicht. Positivbeispiel: einstufung.js:451 (`aria-label="Dein Text"`) |
| F-9 | Klappelemente „Erweitert“, „Mehr üben“, „Lektionspaket“ (`<summary>`) sind 17–20 px hoch, Ausspracheelemente 19×31 px. Das liegt unter 24 px (WCAG 2.5.8) und deutlich unter 44 px (Apple/Google). Insgesamt sind viele Ziele unter 44 px: Thema 37 von 50, Einstellungen 15 von 35, Vokabeln 13 von 26. | gering | klein | Messung `tapLt24`/`tapLt44` (Pixel 7, gefüllt) |
| F-10 | Kleinste Schrift 10,5 px: Tab-Untertitel (Heute/Themen/…), Kalenderachsen, Tabellenköpfe. Alle Größen sind in px, die Systemschriftgröße von Android/iOS wirkt deshalb nur über Seitenzoom. | gering | klein | app.css:197, :345, :347, :361 |
| F-11 | Die Sicherung („Sicherung herunterladen“) liegt in den Einstellungen bei y ≈ 1624 px: am PC etwa 2,1 Bildschirme tief, bei Zoom 200 % 4,2 Bildschirme. Mit der Tastatur ist sie der 21. Tab-Stopp. Für die wichtigste Fail-safe-Funktion ist das weit unten. | gering | klein | k.json, Messung Klickpfade |
| F-12 | Es gibt keinen Knopf „jetzt synchronisieren“. Der Sync läuft automatisch, und der Status `#sync` ist nicht anklickbar. Wer nach einem Fehler („Sync-Fehler · lokal gesichert“) neu versuchen will, muss die Seite neu laden. | gering | mittel | index.html:25. Messung Klickpfade |
| F-13 | Die Einrichtung nutzt Fachbegriffe ohne Erklärung: „Project URL“, „anon public key“, „Project Settings → API“, „Supabase“. Die Einstellungen benennen dieselbe Sache dreifach: „Sicherung herunterladen“, „Backup kopieren“, „Notfall-Version herunterladen“. | gering | klein | txt.js-Auszug (Scratch). verwaltung.js (Einrichtung/Einstellungen) |
| F-14 | Die Option „Google Gemini (kostenlos)“ verspricht Kostenfreiheit. Das gilt nur im Free Tier mit dessen Grenzen und Datennutzung; abzugleichen mit R §8.3. | gering | klein | txt.js-Auszug Einrichtung |
| F-15 | Im Karten-Trainer bleibt der Fokus auf `BODY`. Enter und Leertaste funktionieren als Kurzbefehle, aber ein Screenreader bekommt nicht mit, dass eine neue Karte oder die Rückseite erscheint. | gering | mittel | k.json (Karten: `activeElement` = BODY) |
| F-16 | Der Deutsch-Trainer hat im hellen Modus einen Untertitel im Kopf (`brandtag`) mit 3,98 : 1 bei 12,5 px. Gefordert sind 4,5 : 1. | gering | klein | Messung f-leer.json, Deutsch-Trainer hell, alle Profile |
| F-17 | Der Kopf ist auf Pixel 7 mit Sync-Badge 157 px hoch (leer 104 px). Der Markenname bricht dreizeilig um („Opi / suomea / Dein Finnischkurs …“), weil das Badge Platz nimmt. Nicht fest, also kein Platzverlust beim Scrollen, aber unruhig. | gering | klein | Messung `fixedCover.header` relative:157. Bild `opi-suomea-pixel7-dark-voll-heute.png` (Scratch) |
| F-18 | Ohne verfügbare Stimme werden die Diktat-Karten in Vokabeln gedimmt (`.dim`), die Buttons sind inaktiv. Der Text ist dann 2,5–3,6 : 1. Für inaktive Elemente ist das nach WCAG zulässig, aber der Grund („keine Stimme“) steht nicht an der Karte selbst. | gering | klein | vokabeln.js:809, :811. Messung gefüllt, Vokabeln |

## Messwerte

| Messung | Ergebnis |
|---|---|
| Horizontaler Überlauf (alle Ansichten, 2 Apps × 4 Profile × hell/dunkel, leer; Opi gefüllt auf Pixel 7 und PC) | 0 px überall |
| Textkontrast unter 4,5 : 1 | nur F-7 (Sync-Fehler dunkel 2,67), F-16 (DT brandtag 3,98), F-18 (inaktive Diktat-Karte) |
| Gedämpfter Text (`--muted`) | hell 5,08–5,51 : 1, dunkel 6,9–7,7 : 1 |
| Fokusrahmen `#7fb0ea` | Weiß 2,26, `--lumi` 2,08, dunkel 7,36 : 1 |
| Kleinste Schriftgröße | 10,5 px (4 Stellen je Ansicht) |
| Live-Regionen | 0 in allen Ansichten |
| Überschriften | jede Ansicht hat H1 (App-Name) und H2 (Ansicht) |
| Landmarken | `header`, `main`, `nav` vorhanden |
| Bilder ohne Alt-Text | 0; Deko-SVGs (Logo, Landschaft) mit `aria-hidden` |
| Kopf/Leiste | Kopf `position:relative` (104 px leer, 157 px mit Sync-Badge auf Pixel 7); Tab-Leiste `fixed`, 74 px |
| Tab-Reihenfolge Einrichtung | „Ohne Cloud starten“ ist Tab-Stopp 2 |
| Klickpfad Lernen | gefüllt 1 Klick: Heute → „Fehler üben“ bzw. „Thema öffnen“ (die Karte „Als Nächstes“ steht oben). Leer: „Thema öffnen“ → „Wörter dieses Themas lernen“ = 2 Klicks |
| Klickpfad Sicherung | 2 Klicks: Zahnrad → „Sicherung herunterladen“, aber 2,1 Bildschirme scrollen (PC), 4,2 bei Zoom 200 %, Tab-Stopp 21 |
| Klickpfad Sync | automatisch; Einrichtung über Zahnrad → „Cloud & KI einrichten“ (2 Klicks, 0,6 Bildschirm tief); kein manueller Sync |
| Fokus verdeckt von Tab-Leiste (Einstellungen) | PC 22 von 32 Stopps, Zoom 200 % 33 |
| Ziele < 24 px (gefüllt, Pixel 7) | Heute 1, Thema 5, Einstellungen 0–1 |
| Ziele < 44 px (gefüllt, Pixel 7) | Heute 7/12, Themen 1/65, Vokabeln 13/26, Fortschritt 3/8, Einstellungen 15/35, Thema 37/50 |
| JavaScript-Fehler im Browser | keine `pageerror`. Einzige Konsolenmeldungen: blockierte Anfragen an den Test-Sync-Host (siehe unten) |

Fremde Hosts: In allen Läufen wurde nur 127.0.0.1 erreicht. Im gefüllten Stand versuchte die App 12-mal, den Sync-Host
der Simulation (`sim-cloud.supabase.test`, ein nicht existierender Testname) zu erreichen. Die Anfragen wurden blockiert,
und die App zeigte daraufhin „Sync-Fehler · lokal gesichert“. Das ist das erwartete Verhalten.

## Gut gelöst

- **Robustes Layout:** kein horizontales Scrollen in 2 Apps × 4 Profilen × 2 Farbmodi, auch bei Zoom 200 %.
- **Dunkelmodus:** vollständig umgesetzt (Auto/Hell/Dunkel) mit guten Kontrasten. Ausnahme ist nur F-7.
- **Tastatur:** Fokusstil per `:focus-visible` (app.css:5) zeigt den Rahmen nur bei Tastatur, nicht beim Tippen. Im Karten-Trainer funktionieren Enter und Leertaste.
- **Semantik:** Landmarken und Überschriften sind sauber. Der Sprechknopf hat `aria-label="Anhören"` (lernen.js:71), die Stimmenwahl `aria-label` (verwaltung.js:630). Deko-SVGs sind mit `aria-hidden` versteckt.
- **Kurze Wege:** Heute zeigt immer eine Karte „Als Nächstes“ mit einem Knopf (Fehler üben, Thema öffnen) und einen Tagesplan mit „Los“-Knöpfen. „Ohne Cloud starten“ ist sofort erreichbar.
- **Verständliche Texte:** z. B. „Richtig beim ersten Versuch = gelöst.“, „Sync-Fehler · lokal gesichert“ (sagt, dass nichts verloren ist), „Nachtmodus Auto/Hell/Dunkel“. Die Anleitung bei „Finnische Stimme nicht gefunden“ ist konkret.
- **Platz:** Der Kopf scrollt mit, nur die Tab-Leiste ist fest. Das spart auf kleinen Bildschirmen Platz.

## Nicht geprüft

- **Echtes iOS/Safari (WebKit) und echtes Android-Gerät:** nur Chromium-Emulation der Bildschirmmaße. Tastatur-Einblendung, Safe Areas und Gummiband-Scrollen wurden nicht beobachtet.
- **Echter Screenreader (VoiceOver, TalkBack, NVDA):** geprüft sind nur die Grundlagen im DOM (Namen, Rollen, lang, Live-Regionen).
- **Systemschriftgröße bzw. Textzoom von Android/iOS:** nur Seitenzoom 200 % gemessen.
- **Querformat** auf dem Handy.
- **Einstufungstest und KI-Ansichten mit echten Antworten:** KI-Anfragen waren blockiert, ohne Schlüssel.
- **Gefüllter Stand im Deutsch-Trainer:** gefüllt nur Opi suomea (Pixel 7, PC). Den Deutsch-Trainer nur leer.
- **Lesbarkeit der Lerninhalte selbst** (Bereich der Inhaltsprüfung).
