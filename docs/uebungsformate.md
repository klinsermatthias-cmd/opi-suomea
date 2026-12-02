# Übungsformate

Ein Thema hat: `{id, title, fi, lvl, req:[Voraussetzungs-IDs], th:"Theorie als HTML", v:[["finnisch","deutsch"], …], ex:[Übungen]}`

Vokabeln: Bei Deutsch → Finnisch verdeckt die App bis zum Aufdecken jede Klammer (und einen Teil nach „:“), die ein Wort mit denselben ersten zwei Buchstaben wie die Lösung enthält: „Schuh (kengät = Schuhe)“ → „Schuh (…)“. Deutsche Hinweise wie „(höflich)“ bleiben sichtbar (E-1008-57).

Wortkarten-Felder und Verbformen (E-1013-4, D-1020-29, vor allem Deutsch-Trainer): optionales 3. Element einer Vokabel `{wa, k, s, g, f}` – Wortart `wa` und Kennzeichen `k` als Chip (rot bei „unregelmäßig“), Stammformen `s`, Gebrauch `g`, Formzeilen `f`, z. B. `["fahren","to drive",{"f":["Präsens: ich fahre · du fährst · er/sie/es fährt · wir fahren · ihr fahrt · sie/Sie fahren", …]}]`. Mindestens zwei Formzeilen „Zeit: ich … · du …“ mit gleichen Personen werden eine Tabelle (`vocabFormsTable`), sonst Zeilen; den Wortart-Chip ohne `wa` und die Gliederung der Wortliste nach Wortarten gibt es nur mit `SP.wordClass`/`SP.wordGroups` (Deutsch). Die Formen stehen unter dem Wort der Lernsprache (Karte Lernsprache → Ausgangssprache sofort, umgekehrt erst nach dem Aufdecken; Wortliste des Themas), zählen nie zur Antwort, werden nicht vorgelesen und kommen ins Antipp-Wörterbuch („hat vereinbart“ → „vereinbart“, „rief an“ → „rief“). In jeder Form (nach „Zeit:“) steht zuerst das Pronomen.

## Übungstypen (`ex`)
- `mc` – Multiple Choice: `{t:"mc", q, o:[Optionen], a:IndexRichtig, x?:Erklärung}`
  Finnische Wörter in der Frage in „…“ setzen – dann sind sie antippbar.
- `gap` – Lückentext: `{t:"gap", q:"Minä ___ Matthias.", h?:Hinweis, a:["olen"], s?:1}` – genau ein `___`
- `tr` – Übersetzung: `{t:"tr", dir:"de"|"fi", q, a:[Lösungen], s?:1}`
  `dir:"de"` = Deutsch → Finnisch, `dir:"fi"` = Finnisch → Deutsch. Mehrere gleichwertige Lösungen angeben (mit/ohne Pronomen).
- `ord` – Satz ordnen: `{t:"ord", w:[Wörter], a:"Satz", de:"Deutsch"}`. Sind mehrere Wortstellungen richtig, `a` als Liste: `a:["Annan lahjan siskolle.", "Annan siskolle lahjan."]` – die erste ist die Musterlösung; jede muss genau aus den Wortkärtchen bestehen (prüft `pruefen.mjs`, E-1008-6).
- `tab` – Tabelle mit Lücken: `{t:"tab", q:"Konjugiere olla", h?:Hinweis, head:["Person","olla"], r:[["minä","[olen]"],["sinä","[olet]"]], s?:1}`
  - Zellen in `[eckigen Klammern]` sind Lücken, Alternativen mit `|`: `[Missä asut?|Missä sinä asut?]`
  - Steht im Spaltenkopf eine Grundform aus dem Wortschatz (z. B. `olla`, `puhua`), lernt das Antipp-Wörterbuch die Formen automatisch.
  - Lokal Feld für Feld geprüft; richtig nur, wenn alle Felder stimmen.
- `luk` – Lückentext mit mehreren Lücken (S-1013-20): `{t:"luk", q:"Ergänze die Formen von olla.", txt:["Minä [olen] Matthias.", "Sinä [olet] Aino, ja hän [on] myyjä."], h?, s?}` – Lücken in `[eckigen Klammern]` mitten im Text, Alternativen mit `|`; mindestens 2 Lücken; richtig nur, wenn alle stimmen. Gut für Satzklammer („Ich [habe] … [gekauft]“), Artikel + Endung, kurze zusammenhängende Texte. `h` sagt, was in jedes Kästchen kommt.
- `zuo` – Zuordnen/Sortieren (S-1013-20): `{t:"zuo", q:"Welche Form passt?", p:[["minä","olen"],["sinä","olet"],["hän","on"]], h?, x?}` – zu jedem linken Teil den rechten aus einer Liste wählen (alle rechten Teile ohne Doppelte). Kommen rechte Teile mehrfach vor, ist es Sortieren in Gruppen (z. B. `[["Tisch","der"],["Lampe","die"],["Buch","das"],["Stuhl","der"]]`). Mindestens 2 Paare und 2 verschiedene rechte Teile.

Ausblenden (S-1013-33): Jede Übung kann `"aus": true` bekommen. Sie bleibt an ihrem Index (Karten-, Fehler- und Fortschrittsdaten bleiben gültig), kommt aber in keiner Runde, keiner Aufgabenliste, keinem Fehler-Training und keinem Hörtraining mehr dran. So lassen sich Themen teilen oder Übungen ersetzen, ohne etwas zu löschen: Übung im alten Thema ausblenden, Kopie im neuen Thema hinten anhängen.
- `les` – Lesetext/Dialog zum Lesen mit Verständnisfragen: `{t:"les", q?:"Im Café", txt:["Myyjä: Hei! Mitä saisi olla?", "Matthias: Yksi kahvi, kiitos."], qs:[{q:"Was bestellt Matthias?", o:["einen Kaffee","einen Tee"], a:0, x?:Erklärung}], h?}` – mit Stimme kann man „🎧 Erst nur hören“ wählen (Text versteckt, nach dem Prüfen sichtbar; S-1013-19), daher sollte der Text auch vorgelesen verständlich sein
  - Jede Zeile `"Name: Text"` (Sprecher fett) oder nur Text. Alle Wörter antippbar, der ganze Text kann vorgelesen werden.
  - 2–4 Fragen (Multiple Choice, Fragen und Optionen in der Basissprache). Richtig nur, wenn **alle** Fragen stimmen.
  - Gedacht für kurze Alltagsdialoge (Café, Einkaufen, Weg fragen …) mit dem Wortschatz des Themas und seiner Voraussetzungen.
- `sch` – Schreibaufgabe (freier Text in der Lernsprache): `{t:"sch", q:"Bestelle einen Kaffee und eine Zimtschnecke.", w?:["kahvi","pulla"], a:["Yksi kahvi ja yksi pulla, kiitos."], h?, s?:1}`
  - `q` = Aufgabe in der Basissprache, `w` = Wörter, die vorkommen sollen (antippbar), `a` = Musterlösung(en). `w` steht erst nach „💡 Wörter zeigen“ da (E-1008-57).
  - Passt der Text genau zu einer Musterlösung → lokal richtig. Sonst prüft die KI: Aufgabe erfüllt **und** sprachlich korrekt; sie zeigt eine korrigierte Fassung des eigenen Texts und die Musterlösung. Ohne KI entscheidet die/der Lernende selbst (S-1012-123).
  - Kurz halten (1–3 Sätze), damit die Aufgabe eindeutig bewertbar bleibt.
- `dlg` – Dialog zum Mitschreiben: `{t:"dlg", q:"Im Café bestellen", h?, r:[["Myyjä","Hei! Mitä saisi olla?"], ["Sinä","[Yksi kahvi, kiitos.|Kahvi, kiitos.]","Bestelle einen Kaffee."]], s?:1}`
  - Zeilen ohne Klammern sagt die andere Person (vorlesbar, antippbar). Zeilen mit `[eckigen Klammern]` schreibt man selbst, Alternativen mit `|`; die dritte Spalte sagt in der Basissprache, was man sagen soll.
  - Lokal Zeile für Zeile geprüft; passt eine Zeile nicht, prüft die KI alle offenen Zeilen in einer Anfrage im Zusammenhang. Richtig nur, wenn alle eigenen Zeilen stimmen.

Lesetexte, Schreibaufgaben und Dialoge gehören direkt in die Themen (wie jede andere Übung, nur hinten anhängen). **Gern 2–3 Varianten je Art mit verschiedenen Situationen:** pro Themenrunde kommt nur eine Variante je Art (`les`, `sch`, `dlg`): beim ersten Lernen und in der Freischalt-Runde der Reihe nach über die Runden, in Wiederholung und Extra-Üben über die Punkte-Auswahl (`pickRound`, je Art höchstens eine). Auf der Themenseite gibt es zusätzlich „Aufgaben von Claude“ (diese festen Aufgaben aus dem Thema und seinen gelernten Voraussetzungen) und – ab 80 % im Thema – freies Schreiben und Rollenspiel, das sich die KI ausdenkt.

`h` (Hinweis) ist bei **allen** Typen möglich und wird unter der Aufgabe angezeigt. Pflicht, wo das Format sonst missverständlich wäre (siehe `lektionen/README.md`).

`s:1` = strenge Prüfung: a/ä bzw. o/ö-Verwechslung zählt als falsch. Automatisch streng (E-1008-3): Lücken mitten im Wort (`Asut___`, `Wien___` – meist Endungen mit Vokalharmonie) und Übungen, deren Hinweis „Vokalharmonie“ nennt.
Endungs-Lücken (E-1009-12): Tippt man das ganze Wort (`kirjastossa` bei `kirjasto___`), prüft die App nur die Endung (richtig mit Hinweis; falsche Endung ohne KI falsch). Die KI wertet bei Endungs-Lücken nur genau die Form der Musterlösung als richtig – alternative richtige Endungen deshalb in `a` aufnehmen. Für alle anderen Lücken gilt (E-1009-14): dieselbe grammatische Form wie die Musterlösung (Fall, Person, Zeit, Zahl), andere Wörter nur in genau dieser Form; der Hinweis `h` geht als „Gesucht ist: …“ an die KI.

## Prüfung
- Zuerst lokal (Groß/Klein, Satzzeichen egal; Toleranz je Sprache aus `SP.loose` – Finnisch ä/ö/ü/ß, Deutsch ß → ss und ä/ö/ü → ae/oe/ue (a statt ä bleibt falsch) – außer bei strenger Prüfung).
- Bei `gap`/`tr`/`sch`/`dlg` ohne Treffer prüft die KI (gleichwertige Alternativen = richtig) – außer bei „Nur vertippt?“ (eine Nachbartaste oder zwei vertauschte Buchstaben: die App fragt ohne KI), bei nur falscher Groß-/Kleinschreibung, bei einer Lücken-Eingabe, die ganz anders ist (Ähnlichkeit < 0,25), und bei einem ganzen Wort in einer Endungs-Lücke (dann ohne KI falsch). Ist die KI aus oder nicht erreichbar, entscheidet der/die Lernende selbst (E-1008-2).
- `tab`, `luk`, `zuo`, `les`, `dlg`: „richtig“ (und gelöst) nur, wenn alle Felder stimmen; im Rundenergebnis zählen aber Teilpunkte (Anteil richtiger Felder, D-1025-18).
- `ord` vergleicht mit allen angegebenen Wortstellungen (ohne KI).
- Deutsch als Lernsprache (E-1008-9): Groß-/Kleinschreibung zählt (Nomen, „Sie“), außer am Satzanfang; Lösungen in Lektionen also immer korrekt großschreiben.

## Theorie (`th`)
HTML: `<p>`, `<h3>`, `<table>` (erste Spalte finnisch, bekommt automatisch einen Vorlese-Knopf; `class="nosay"` verhindert das, `class="sayall"` gibt jedem Kästchen einen Vorlese-Knopf, wenn alle Spalten finnisch sind), `<p class="rule">` (Regel), `<p class="tip">` (Tipp), `<i>` (antippbar zum Vorlesen). Keine Scripts (werden entfernt).

## Übungssammlung wächst, Runden wählen aus
Übungen werden nie gelöscht, nur angehängt. Eine Runde fragt nie alle ab: Wiederholung und Extra-Üben = 20 (15, wenn heute mehrere Themen fällig sind), erstes Lernen = bis 15, Freischalt-Runde = bis 25, ausgewählt nach „nie gesehen / lange nicht gesehen / oft falsch / ruht / Vielfalt / Zufall“ (siehe `docs/funktionen/c-runden.md`, Punkte-Auswahl). Neue Übungen können also jederzeit hinten angehängt werden und kommen bevorzugt dran.
Geprüfte KI-Übungen (✓ in `lektionen/ki-pruefung.json`) kommen automatisch in die Auswahl. Besonders gute kann Claude fest ins Thema übernehmen: den Übungseintrag mit seiner `gid` hinten an `ex` anhängen – dann kommt er nur noch aus der Lektion (geräteübergreifend und dauerhaft).

## Lernschritte in einem Thema (S-1014-1)
Optionales Feld im Thema: `"steps": [{"t": "Perfekt = haben + Partizip II", "sec": [3, 4, 5], "ex": [0, 8, 27, …]}, …]` (mindestens 2 Schritte).
- `sec` = Nummern der `<h3>`-Abschnitte der Theorie (ab 1), die in diesem Schritt neu dazukommen; Abschnitte späterer Schritte sieht man vorher nur als gesperrte Überschrift. Abschnitte ohne Schritt und die Einleitung vor der ersten `<h3>` sind immer sichtbar.
- `ex` = Übungsindizes dieses Schritts (nicht ausgeblendet). Eine Schritt-Runde nimmt 8 dieser Übungen plus 2 aus früheren Schritten (S-1014-10, vorher bis 18); ab 80 % ist der nächste Schritt frei. Weitere Übungen des Schritts sind Nachschub: Wer eine Übung zweimal falsch hat, bekommt eine andere desselben Schritts, und jede neue Runde wählt neu aus. In Schritt-Runden werten Schreibaufgaben und Dialoge nur die Regel des Themas streng (andere Fehler werden korrigiert, zählen aber nicht).
- Nach dem letzten Schritt folgt die normale Lernrunde über das ganze Thema mit Bewertung; ab dann gilt das Thema normal. Bereits gelernte Themen sind nicht betroffen.
- Je Schritt mindestens 8 Übungen in mindestens 3 Arten (Mix aus Regelfragen, Lücken, Tabellen, Zuordnen, Satz ordnen, Übersetzen, Lesen, Schreiben, Dialog) – `pruefen.mjs` gibt sonst einen Hinweis; ungültige Indizes sind ein Fehler.

## Wortschatz-Pakete (S-1014-12)
Ein Thema mit `"wort": true` ist ein reines Wortschatz-Paket (z. B. Deutsch-Trainer w01–w06, `req: []`). Es läuft neben den Grammatikthemen: Es zählt nicht als „neues Thema“, hat keine Lernschritte (ein `steps`-Feld wird ignoriert), und „Wörter übernehmen“ schickt alle Wörter sofort in den Vokabeltrainer (Tempo = „Neue Wörter pro Tag“). Die Übungen des Pakets kommen danach als Wiederholung. Ein neues Paket bietet „Heute“ erst an, wenn alle Wörter des vorigen eingeführt sind, höchstens eines pro Tag.
