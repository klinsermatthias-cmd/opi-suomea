# D – Übungsformate und Bewertung

Stand 8.12.2026, Prüfer Bereich D.

Grundlage: `docs/uebungsformate.md`, `lektionen/README.md`, `js/formate.js`, `js/bewertung.js`, `js/uebungen.js`,
`js/sprache.js`, `js/daten.js` (`norm`, `loose`), Soll-Liste `R-recherche.md` (S-10 … S-22).
Methode: (1) Code gelesen; (2) 60 Testfälle mit den **echten** Funktionen (`norm`, `loose`, `localCheck`, `typoOf`,
`exStrict`, `caseFree`, `gapCut`, `nearHit`, `bigramSim`) in Node nachgebildet, Weg wie `textCheck`
(`js/uebungen.js:656`); (3) Datenauszählung beider `lektionen.json`; (4) Browser-Test mit Playwright an einer Repo-Kopie
(Pixel 7 und PC, beide Apps, je Format die erste Übung im Lernschritt, „Ohne Cloud starten“, fremde Hosts blockiert).
Engine beider Apps identisch (Diff leer, DT-Commit 21109d7) – alle Code-Befunde gelten für beide Apps.

## Kurzfassung
- Alle zehn Formate laufen in beiden Apps am Handy (Pixel 7) und am PC ohne Fehler und ohne Überlauf. Nach dem Prüfen stehen Lösung bzw. Musterlösung da, der Fokus springt auf „Weiter“, Wörter sind in luk/zuo/les/sch/dlg antippbar.
- Satzzeichen, Leerzeichen und (fi) Groß/klein werden fair ignoriert; Länge (Doppelvokal/-konsonant) wird lokal nie toleriert; Endungslücken sind automatisch streng.
- Hauptproblem ist die **ä/ö-Toleranz**: Sie ist symmetrisch (D-1, auch falsch gesetzte Punkte zählen richtig), gilt für die Mehrheit der Übungen einschließlich Endungen (D-2, ⚖) und sogar dort, wo der Hinweis „auf ä achten“ sagt (D-11).
- Die Selbstwertung nennt echte Längen-/Grammatikfehler „Nur vertippt“ (D-3), der Tippfehler-Dialog bietet Vokalverwechslungen an (D-4) – beides gegen S-18.
- DT: Großschreibung am Satzanfang wird bei Lücken nach Satzende und luk-Feldern am Zeilenanfang als Fehler gezählt (D-5).
- Handy: mehrere Bedienziele unter 44 px (D-12), sonst gut bedienbar.

## Befunde
| Nr | Schwere | Aufwand | Befund | Beleg | Bezug |
|---|---|---|---|---|---|
| D-1 | hoch | klein | `loose()` wird auf **beide** Seiten angewandt: nicht nur fehlende Punkte, auch **falsch gesetzte** Punkte gelten als „Fast perfekt“ = richtig. „Kirja on talossä.“ für „talossa“ (Vokalharmonie-Fehler) → richtig. Vorschlag: Toleranz nur in eine Richtung (Eingabe a/o, wo die Lösung ä/ö hat), nie umgekehrt. | Testfall F8; `js/daten.js:204`, `js/bewertung.js:269` | S-18 ⚖ |
| D-2 | hoch (⚖ Entscheidung) | klein (Code) | Die ä/ö-Toleranz (E-1008-3) gilt in Opi für die **Mehrheit** der Textübungen: nicht streng sind mit ä/ö in der Lösung 123/232 tr, 69/240 gap, **52/70 tab** (nur 6 Tabellen streng), 127/200 dlg-Zeilen. Damit zählt auch ein Harmoniefehler in der **Endung** als richtig („Asun Helsingissa.“ → fast perfekt, F9; Tabelle „syovat“ für „syövät“, F26), obwohl genau diese Endungen Lernstoff sind. „Fast perfekt“ zählt voll für Ergebnis und Freischaltung. Begründung „Tastatur ohne ä/ö“ ist fraglich: Opi bietet **keine** ä/ö-Zusatztasten an (`keys: []`), der DT schon (`["ä","ö","ü","ß"]`). Optionen für Matthias: Zusatztasten ä/ö auch in Opi und Toleranz nur noch im Wortstamm, oder „fast perfekt“ als halben Punkt werten. | F7, F9, F14, F26, F31; Auszählung; `js/sprache.js:70`, `js/app.js` (`keys`), `js/einstufung.js:477` | S-18 ⚖ (Widerspruch 2) |
| D-3 | mittel | klein | Nach einer **falschen** Wertung (KI oder lokal) heißt der Selbstwertungs-Link „**Nur vertippt** – trotzdem als richtig werten“, sobald die Eingabe ≤ 2 Zeichen von einer Lösung abweicht (`nearHit`, reine Editierdistanz). Das trifft gerade echte Grammatik- und Längenfehler: olet/olen, Tuli/Tuuli, Kuka/Kukka, kuulu/kuuluu, Tallo/Talo; DT: Madchen/Mädchen, **Bruder/Brüder** (Plural!). Die Beschriftung lädt dazu ein, Längen- und Umlautfehler als Tippfehler zu buchen – genau was S-18 ausschließen will. `typoOf` schützt Wortenden, `nearHit` nicht. Vorschlag: `nearHit` mit den Regeln von `typoOf` (gleiche Länge, keine Vokalpaare, nicht in den letzten 2 Buchstaben), sonst neutrale Beschriftung. | F4, F5, F6, F34, F35, D6, D7; `js/uebungen.js:702`, `:719–726`, `:817` | S-18 |
| D-4 | mittel | klein | `typoOf` (Dialog „Nur vertippt?“, ohne KI) zählt **Vokale als Nachbartasten**: y/u, i/o, u/i, ö/ä, ä/ö, l/ö. „Kullä“ für „Kyllä“ und „Päytä“ für „Pöytä“ werden als Tippfehler angeboten; Matthias entscheidet selbst, ein Fehler im Vokal (y/u, ö/ä) ist aber im Finnischen bedeutungstragend (ohne Quelle für konkrete Minimalpaare). Vorschlag: Paare aus zwei Vokalen in `keyNeighbors` ausschließen. | F13, F33; `js/bewertung.js:186–223` | S-18 |
| D-5 | mittel | klein | DT: **Großschreibung am Satzanfang uneinheitlich.** tr/dlg/sch und gap mit ___ am Anfang: Satzanfang frei (D1, D10). Aber eine gap-Lücke nach „? “/„. “ (3 Übungen: d04-113, d07b-72, d08-62) und **luk-Felder am Satzanfang (17 Felder, z. B. d02-81, d07b-73, d08-50)** werten „ich“/„hast“ klein als **falsch (Groß/klein)** – und gerade diese Felder haben `autocapitalize="off"`. Vorschlag: in `caseFree` auch Lücken nach Satzende bzw. Zeilenanfang (luk) frei geben, oder im Hinweis sagen, dass Großschreibung zählt. | D11, D15; Auszählung; `js/bewertung.js:249`; `js/formate.js:26` (inputHTML) | S-15 (Fairness) |
| D-6 | gering | mittel | Opi: nach einem Fehler gibt es immer die Lösung (S-15 ✓), aber eine **Regel-Erklärung** (`x`) fast nur bei mc (171/340). gap 0/240, tab 0/70, tr 1/232, dlg 0/75 haben keine Erklärung, die nach dem Fehler erscheint; der Hinweis `h` steht nur über der Aufgabe. DT: tr 159/382, gap 85/367 mit `x`. | Auszählung; `js/uebungen.js:1125` (`ex.x`) | S-15 |
| D-7 | gering | klein | Tabellen (`tab`) und Lückentexte (`luk`) werden **nur lokal** geprüft (keine KI, kein „Nur vertippt?“): „minä olen“ in der Zelle „olen“ (F25) oder ein fehlender Buchstabe (F28) → falsch; es bleibt der Selbstwertungs-Link. Für Tabellen sachlich vertretbar (Form gefragt), aber ein mitgetipptes Pronomen könnte lokal abgeschnitten werden. | F25, F28; `js/formate.js` (checkTable) | – |
| D-8 | gering | klein | DT: `ß→ss` ist ebenfalls **symmetrisch**: „Maße“ für „Masse“ (anderes Wort) → fast perfekt (D18); „daß“ → fast perfekt (D8, alte Schreibung; mit Hinweis vertretbar). Bei strengen Übungen geht ß/ss an die KI (D17). | D8, D17, D18; `js/sprache.js:155` | S-18 sinngemäß |
| D-9 | gering | – | Opi fi→de: die **deutsche** Antwort wird mit der finnischen Toleranz verglichen; „Madchen“ für „Mädchen“ → fast perfekt (F30), im DT wäre es falsch. Für Matthias' Muttersprache unschädlich, nur zur Vollständigkeit. | F30; `js/bewertung.js:260` | – |
| D-11 | mittel | klein | Opi t01: der Hinweis sagt „**auf ä achten**“ (gap „See“, „Wald“) bzw. „achte auf Doppelbuchstaben und ä/ö“ (luk), die Bewertung toleriert aber genau ä→a: „jarvi“, „metsa“ → „Fast perfekt“ = richtig. Ursache: `exStrict` wird nur bei `s`, Lücke im Wort oder „Vokalharmonie“ im `h` streng. Widerspruch zwischen Aufgabe und Wertung in der allerersten Lektion. Vorschlag: diese drei Übungen `s: 1` (Inhalt) oder `exStrict` auch auf „ä“/„ö“ im Hinweis reagieren lassen (Engine). In `lektionen.json` keine weitere Übung mit diesem Muster gefunden. | Node-Test; `js/inhalte.js:176–179`, `:187–188`; `js/bewertung.js` (`exStrict`) | S-18 |
| D-12 | gering | klein | Handy (Pixel 7): Bedienziele unter 44 px (Richtwert Apple/Material ohne Quelle im Repo): die vier Selbstwertungs-Links nach dem Feedback 35 px hoch und direkt untereinander, Tabellenzellen 38 px, luk-Felder 35 px, zuo-Auswahl und ord-Kärtchen 40 px. Gemessen je Format 4–14 Ziele < 44 px. Kein iOS-Zoom-Risiko (alle Felder ≥ 16 px Schrift). Toast „Keine finnische Stimme gefunden“ liegt unten über dem Inhalt (Browser ohne Stimme). | Playwright-Messung, Screenshots im Scratch-Ordner | – |
| D-10 | gering | mittel | `ord` hat keine KI; andere zulässige Wortstellungen zählen nur, wenn sie in `a` stehen. Opi: 19/56 ord mit mehreren Lösungen, DT 99/121. Ob „Annan siskolle lahjan.“ zulässig ist: ohne Quelle (Bereich Inhalte). Selbstwertung möglich. | F24; Auszählung; `js/formate.js:100` | S-19 |

## Testfalltabelle Bewertung
Ergebnis = was die App tut (echte Funktionen, Weg von `textCheck`). „→ KI“ = lokal nicht entschieden, KI urteilt
(ohne KI: Selbstwertung). „+Link“ = nach falscher Wertung erscheint „Nur vertippt – trotzdem als richtig werten“.
Urteil: ✓ fair, ✗ unfair, ? Ermessens-/Entscheidungsfrage.

| Nr | App/Format | Lösung | Eingabe | Ergebnis | Urteil |
|---|---|---|---|---|---|
| F1 | fi gap | olen | Olen | richtig | ✓ |
| F2 | fi gap | olen | „␣␣olen.␣“ | richtig | ✓ |
| F3 | fi gap | olen | Minä olen Matthias | richtig (ganzer Satz) | ✓ |
| F4 | fi gap | olen | olet | → KI, +Link | ✗ Link (D-3) |
| F5 | fi tr | Tuuli on kylmä. | Tuli on kylmä. | → KI, +Link | ✗ Link (D-3) |
| F6 | fi tr | Kukka on kaunis. | Kuka on kaunis. | → KI, +Link | ✗ Link (D-3) |
| F7 | fi tr | Tämä on pöytä. | Tama on poyta | fast perfekt = richtig | ? (D-2) |
| F8 | fi tr | Kirja on talossa. | Kirja on talossä. | fast perfekt = richtig | ✗ (D-1) |
| F9 | fi tr | Asun Helsingissä. | Asun Helsingissa. | fast perfekt = richtig | ? (D-2) |
| F10 | fi gap `Wien___` | issä | issa | streng → KI, kein Link | ✓ |
| F11 | fi gap `Wien___` | issä | Wienissä | richtig (Endung aus ganzem Wort) | ✓ |
| F12 | fi gap `Wien___` | issä | Wienissa | falsch, ohne KI | ✓ |
| F13 | fi tr | Kyllä, kiitos. | Kullä, kiitos. | „Nur vertippt?“ | ✗ (D-4) |
| F15 | fi tr | Kahvi, kiitos. | Kshvi, kiitos. | „Nur vertippt?“ | ✓ |
| F16 | fi tr | Kahvi, kiitos. | Kahvi, kiitso. | → KI (Wortende geschützt) | ✓ |
| F17 | fi tr | Minä asun Linzissä. | Asun Linzissä. | → KI | ✓ |
| F18 | fi tr | + Alternative „Asun Linzissä.“ | asun linzissä | richtig | ✓ |
| F19 | fi tr | Hyvää huomenta! | hyvää␣␣huomenta | richtig | ✓ |
| F21 | fi gap | kaksi | 2 | falsch, ohne KI | ✓ |
| F23 | fi ord | Annan lahjan siskolle. | Satzzeichen-Kärtchen in der Mitte | falsch | ✓ |
| F24 | fi ord | Annan lahjan siskolle. | annan siskolle lahjan | falsch | ? (D-10) |
| F25 | fi tab | olen | minä olen | falsch | ? (D-7) |
| F26 | fi tab | syövät | syovat | fast perfekt = richtig | ? (D-2) |
| F27 | fi tab, h „Vokalharmonie“ | syövät | syovat | falsch | ✓ |
| F29 | fi tr fi→de | Er wohnt in Wien. | er wohnt in Wien | richtig | ✓ |
| F30 | fi tr fi→de | Das Mädchen ist hier. | Das Madchen ist hier | fast perfekt | ? (D-9) |
| F32 | fi tr | Hyvää yötä! | Hyvää yäta | → KI, +Link | ✗ Link (D-3) |
| F33 | fi tr | Pöytä on täällä. | Päytä on täällä. | „Nur vertippt?“ | ✗ (D-4) |
| F34 | fi tr | Mitä kuuluu? | Mitä kuulu? | → KI, +Link | ✗ Link (D-3) |
| D1 | de tr | Ich habe einen Hund. | ich habe einen Hund | richtig | ✓ |
| D2 | de tr | Ich habe einen Hund. | Ich habe einen hund. | falsch (Groß/klein), ohne KI | ✓ |
| D3 | de tr | Wie heißen Sie? | Wie heißen sie? | falsch (Groß/klein) | ✓ |
| D4 | de tr | … Straße. | … Strasse. | fast perfekt | ✓ (E-1008-3) |
| D5 | de tr | Das Mädchen … | Das Maedchen … | fast perfekt | ✓ |
| D6 | de tr | Das Mädchen … | Das Madchen … | → KI, +Link | ✓ Bewertung, ✗ Link (D-3) |
| D7 | de tr | Meine Brüder sind hier. | Meine Bruder sind hier. | → KI, +Link | ✗ Link (D-3) |
| D8 | de tr | Ich weiß, dass … | … daß … | fast perfekt | ? (D-8) |
| D9 | de tr | Ich bin zu Hause. | Ich bin zuhause | richtig | ✓ |
| D10 | de gap | `___ heiße Anna.` → Ich | ich | richtig | ✓ |
| D11 | de gap | `Hallo! ___ heiße Anna.` → Ich | ich | falsch (Groß/klein) | ✗ (D-5) |
| D12 | de gap | Tisch | tisch | falsch (Groß/klein) | ✓ |
| D13 | de tab | bin | Bin | falsch (Groß/klein) | ? (gering, autocapitalize aus) |
| D14 | de tab | Wo | wo | richtig (Fragewort) | ✓ |
| D15 | de luk | [Ich] am Zeilenanfang | ich | falsch (Groß/klein) | ✗ (D-5) |
| D16 | de tr s:1 | … nach Hause. | … nach hause. | falsch (Groß/klein) | ✓ |
| D17 | de tr s:1 | … Fuß. | … Fuss. | streng → KI | ✓ |
| D18 | de tr | Die Masse ist groß. | Die Maße ist groß. | fast perfekt | ✗ (D-8) |
| D19 | de tr de→en | I am fine. | I'm fine | richtig | ✓ |
| D21 | de tr | Ich komme morgen. | Morgen komme ich. | → KI | ✓ |
| D24 | de dlg | Guten Tag! | guten tag | falsch (Groß/klein) | ✓ (Nomen) |
| D25 | de tr | Ich habe Hunger. | Ich habe Hnuger. | „Nur vertippt?“ | ✓ |

Skripte: `scratchpad/d/engine.js` (Gerüst), `faelle.js` (Fälle), `daten.js`/`daten2.js` (Auszählung), `b1.js` (Browser-Durchlauf) – nicht im Repo.

## Browser-Durchlauf (Kurzprotokoll)
| App | Gerät | Formate | Konsolenfehler | Überlauf | Glossar | Zusatztasten |
|---|---|---|---|---|---|---|
| Opi | Pixel 7 / PC | alle 10 | keine | keiner | luk, zuo, les, sch, dlg | keine (`keys: []`) |
| DT | Pixel 7 / PC | alle 10 | keine | keiner | gap, tab, luk, zuo, les, sch, dlg | ä/ö/ü/ß bei allen Textfeldern |

## Gut gelöst
- **Länge wird nie lokal toleriert** (Tuli/Tuuli, Kuka/Kukka → KI bzw. falsch); `typoOf` schützt die letzten zwei Buchstaben (Endungen, F16).
- **Endungslücken** (`Wien___`) sind automatisch streng, das ganze Wort wird erkannt und auf die Endung geschnitten (`gapCut`, F10–F12).
- Satzzeichen, Mehrfach-Leerzeichen und (fi) Groß/klein werden ignoriert; der ganze Satz in einer gap-Lücke zählt (F3).
- Alternativen in `a` greifen; nach dem Prüfen erscheinen Musterlösung und bis zu 3 Alternativen („Auch richtig“).
- DT: Nomen-Großschreibung zählt, Satzanfang und Fragewörter in Tabellen sind frei (D1, D10, D14); „zuhause“/„zu Hause“, ae/oe/ue und ss für ß sind tolerant, a statt ä ist falsch (D6) – im Einklang mit E-1008-3.
- „Fast perfekt“-Fälle werden mit `slipAdd` protokolliert, Claude kann sie im Bericht sehen.
- Eingabefelder: autocorrect/autocapitalize aus (tr/gap/tab/luk), Schrift 16–17 px, Eingabe 48 px hoch; DT hat ä/ö/ü/ß-Tasten unter jedem Textfeld.
- Browser: in beiden Apps alle 10 Formate am Handy und PC ohne Konsolenfehler, ohne waagrechten Überlauf; Fokus nach dem Prüfen auf „Weiter“; Teilergebnis bei zuo/les („1 von 4 richtig – die Lösungen stehen grün daneben“); sch ohne KI fällt sauber auf Selbstwertung zurück; Glossar-Popup zeigt Bedeutung, Grundform und Fall („Minun – mein, meine – von minä · Genitiv“) bzw. „Noch nicht in deinem Wortschatz“.
- Hinweise `h` werden über der Aufgabe angezeigt (alle getesteten Formate).

## Nicht geprüft
- KI-Urteile selbst (Bereich E) – hier nur, wann lokal an die KI abgegeben wird.
- Echte Handy-Tastaturen (Gboard/iOS), deren Autokorrektur und Umlaut-Eingabe; iOS Safari; nur Chrome-Emulation Pixel 7.
- Screenreader/Barrierefreiheit, Hörmodus und TTS mit echter Stimme.
- Jede Übung einzeln im Browser (je Format nur die erste Übung; der Rest über Datenauszählung und Node-Tests).
- Lerngang über mehrere Runden (Wiederholung falscher Übungen, „andere Übung derselben Regel“ S-1014-10) – nur am Rande gesehen („Diese Übung kommt gleich noch einmal“).
- Sprachliche Richtigkeit einzelner Lösungen und weiterer zulässiger Wortstellungen (Inhalte; F24 ohne Quelle).
- Nach sch-Selbstwertung liegt der Fokus nicht auf einem Knopf (BODY) – nicht weiter untersucht.
