# L – Inhalte Opi suomea (Gesamtprüfung Dezember 2026)

Chat „Opi suomea (Lerninhalte)“, 7.12.2026, Effort high. Während der Prüfung wurde **nichts** an Lektionen oder App geändert. Ergebnis: F-Codes `F-1207-1` bis `F-1207-10` zur Entscheidung durch Matthias.

**Prüfumfang:** alle 58 Themen (t01–t08 aus `BASE_TOPICS`, 50 aus `lektionen.json`). Daraus wurden 4814 finnische Texte aus allen Übungstypen und Vokabeln gesammelt, das sind 1796 verschiedene Wortformen. Außerdem gelesen: die Regel- und Tipp-Absätze aller Themen, `ki-pruefung.json` und die Inhaltsdokumente (Abschnitt J).

**Werkzeuge:**
- `node tools/pruefen.mjs`: „Alles in Ordnung · 130 Prüfungen“
- `node tools/vorgriff.mjs`: 0 mögliche Vorgriffe
- `node tools/quellen.mjs` (Wiktionary) über alle 1796 Formen, Ergebnis siehe unten
- Häufigkeitsliste: Hermit Dave, Finnisch 50k, OpenSubtitles 2018

## Befunde

| Code | Befund | Schwere | Aufwand | Beleg | Vorschlag |
|---|---|---|---|---|---|
| **F-1207-1** | Vier „Warum“-Regelfragen (`mc`) haben keine Erklärung `x`. Wer falsch antwortet, sieht also nicht, warum. | mittel | klein | t03b ex6 (kaksi kissaa), t05b ex5 (Suomessa), t11c ex6 (Jääkaapissa on maitoa), t14c ex4 (Kahvi on kuumaa) | Je ein kurzes `x` ergänzen. Das ändert nur Text innerhalb der Übung, die Indizes bleiben. Wenn möglich, `pruefen.mjs` so erweitern, dass ein `mc`, dessen Frage mit „Warum“ beginnt, ein `x` haben muss (Hauptchat). |
| **F-1207-2** | Zwei `tab`-Übungen in t06 haben keinen Hinweis `h`. | gering | klein | t06 ex7, ex9 (`js/inhalte.js`) | `h` ergänzen, z. B. „ganze Verbform eintippen“. Die Datei gehört zur App, dafür ist ein OK nötig. |
| **F-1207-3** | Der Wortschatz deckt die häufigsten Alltagswörter noch lückenhaft ab. Abgleich mit der Liste (Treffer ohne / mit ähnlichem Stamm): Top 500 → 299 / 328, Top 1000 → 464 / 563, Top 2000 → 641 / 905. Nirgends kommen vor (geprüft an der Wortgrenze): *että, kaikki, ennen, jälkeen, alkaa, asia, sekä, yleensä, juuri, myöhemmin, parempi, paras, ongelma, raha, kaveri, ihminen*. | mittel | mittel | Skripte im Scratchpad; Liste: OpenSubtitles, verzerrt durch Filmwortschatz (*herra, tappaa*). Deshalb nur alltagstaugliche Wörter gewählt. | Schon geplant sind: *kaikki* → t20, *että, luulla, myöhemmin* → t23, *ennen/jälkeen* → t23/t28, *parempi/paras* → t25. Die übrigen (*raha, ihminen, asia, ongelma, yleensä, juuri, alkaa, sekä, kaveri*) sollten verbindlich in die A2-Entwürfe (`entwuerfe-bis-b1.md`), je 3–5 pro x.2-Thema. Weitere Kandidaten zum Prüfen: *takaisin, joten, kuten, varmasti, enemmän, takia, siksi, kuitenkin, eri, tietenkin, väärin, uudelleen, elämä, ajatella, yrittää, käyttää, näyttää, elää, jättää, pysyä, muuttaa*. |
| **F-1207-4** | In t15 wird *tykätä* als Hauptwort für „mögen“ eingeführt, ohne Kennzeichnung. Wiktionary markiert es als „informal“; erst t15b sagt „lockerer: tykätä“. Die Regel lautet aber: zuerst Schriftsprache. | gering | klein | Wiktionary *tykätä* ({{tlb\|fi\|informal}}, Synonym *pitää*); *Tykkään lukea* ist dort belegt (+ Infinitiv) | Im Theorietext von t15 einen halben Satz ergänzen: „*tykätä* ist alltäglich und locker; geschrieben/neutral: *pitää* + -sta (15.2)“. Übungen bleiben unverändert. |
| **F-1207-5** | Finnische Arbeitsanweisungen fehlen. Alle `q` sind deutsch. Für YKI und echte Texte muss Matthias Anweisungen wie *Valitse oikea vaihtoehto*, *Täydennä*, *Vastaa kysymyksiin* verstehen. | gering | klein | R4 Punkt 5, YKI-Aufgabenformat | Ab A2 (t20) in neuen Übungen eine kurze finnische Anweisung vor die deutsche stellen. Die Wörter einmal in der Theorie von t20 erklären. Am Engine nichts ändern. |
| **F-1207-6** | Umgangssprache wird erklärt, aber nicht als Hör- bzw. Lesetext geübt. Manchen Unterthemen fehlt ein Lesetext oder Dialog: `les` fehlt in t08c, t13c, t15c, `dlg` fehlt in t12c, t14c. | gering | mittel | Formatstatistik (Skript `format.cjs`); R4 Punkt 4 | Beim nächsten Anhängen (Bericht) je x.3 einen kurzen `les`-Dialog in Umgangssprache mit deutschen Verständnisfragen anhängen. Nur verstehen, nicht selbst bilden (kein Sprechtraining). |
| **F-1207-7** | Zwei Wortschatzthemen haben kaum Regelfragen mit `x`: t11b hat keine, t14b eine. | gering | klein | Formatstatistik | Nur wenn gewünscht: je 1–2 Regelfragen anhängen (t11b: *naimisissa*; t14b: Teilungsform nach Verpackung). Die Regel „2–4 je Grammatikthema“ verletzen die beiden nicht. Empfehlung: **nicht umsetzen**, solange keine Berichtsfehler dazu auftauchen. |
| **F-1207-8** | `docs/chats/inhalte.md` ist veraltet und widersprüchlich, Details in Abschnitt J. | mittel | klein | siehe J | Startdatei neu schreiben, „Stand Dezember“. Siehe J, Punkte 1–5. |
| **F-1207-9** | `docs/lehrplan.md`: „Wo steht Matthias“ nennt noch den Bericht vom 12.10. Der Abschnitt zum KI-Anbieter (OpenRouter, Prepaid) widerspricht `CLAUDE.md` („Kostenlos (Gemini Free Tier)“). | mittel | klein | siehe J | Lehrplan auf Stand bringen. Der Widerspruch zu CLAUDE.md ist Sache des Hauptchats (E), siehe Fragen. |
| **F-1207-10** | `lektionen/auswertung-starter.md` und `auswertung-auftrag.md` beschreiben eine Routine, die seit 13.10. abgeschaltet ist (F-1013-12). | gering | klein | inhalte.md, Abschnitt „Routine … ABGESCHALTET“ | Beide Dateien nach `docs/archiv/` verschieben und in inhalte.md auf das Archiv verweisen. Das spart Suchtreffer und vermeidet Verwechslungen. |

### Formen und Quellen
`quellen.mjs` (Wiktionary) über die Liste der 1796 verschiedenen Formen. Stand beim Schreiben: 1446 abgefragt, der Lauf geht weiter.
- **772 mit Eintrag** (Wortart/Deklination/Bedeutung gefunden).
- **501 als Formseite** („Abschnitt gefunden, aber keine Vorlagen“). Wiktionary kennt die Form also als finnische Flexionsform, z. B. *aamiaista*.
- **173 nicht erreichbar**. Das kommt fast sicher von Netz- bzw. Ratenlimit: Darunter sind Grundwörter wie *kauppa, keittiö, Helsingissä*, die es sicher gibt. Ich habe alle 173 von Hand durchgesehen und jede Form gegen ihre Grundform und Endung geprüft (z. B. *pukeudun/pukeudut/pukeutuu* Typ 1 mit Stufenwechsel t:d, *imuroin* Typ 1, *raiteelle* ← *raide*, *kahdeltatoista*, *kymmenentenä*). Gefunden habe ich **keine falsche Form**. Echte Nicht-Treffer sind nur Bruchstücke und nichtfinnische Wörter: Endungen (*-ssä, -issä*), deutsche Wörter aus Erklärungen (*Montag, Mehrzahl*) und Eigennamen (*Linz, Steyr, Graz, Matthias*).
- Die übrigen ≈ 350 Formen (Buchstaben *t*–*ö*) waren beim Schreiben noch nicht abgefragt. Gibt es dort Auffälligkeiten, kommen sie als Nachtrag.
- **Ergebnis:** In Übungen und Vokabeln habe ich keinen Formfehler gefunden. Schon vor der Prüfung hatten `pruefen.mjs` und die Prüfvermerke alle Themen abgedeckt.

### Erklärungen (Regel- und Tipp-Absätze aller 58 Themen)
Alle Regelabsätze habe ich gelesen (33 KB Text) und gegen die Grammatik abgeglichen. Fachliche Fehler habe ich **keine** gefunden. Stichproben mit Quelle:
- *veli → veljet*: Wiktionary `fi-decl-ovi` (Stamm velj-e). t11 nennt es „unregelmäßig“. Für Lernende ist das eine vertretbare Vereinfachung, deshalb kein Code.
- *tykätä* + Infinitiv: belegt (Wiktionary), siehe F-1207-4.
- Geprüft und stimmig: Imperfekt a → o (*maksoin, lauloin*, aber *ostin*); Typ 2 *vien → vein, juon → join*; Typ 4 *tapaan → tapasin*; Typ 6 *lämmetä → lämpenee*; *raide → raiteelle*; *yhdentenätoista*; Objekt ohne -n nach Imperativ bzw. *täytyy*; *Minua ei väsytä*; *ruoassa/ruuassa*.

Die Erklärungen sind gut verständlich: kurze Sätze, ein Beispiel je Regel, Merkhilfen, „kommt später“-Hinweise.

### Lehrplan gegen GER und YKI
- Die Stufen A1.1–A1.3 → A2.1–A2.2 → B1.1 folgen dem finnischen Rahmen (OPH-Taitotasot). YKI-Grundstufe = A1–A2, Mittelstufe = B1.
- A1 deckt die typischen Kann-Beschreibungen ab: sich vorstellen, Zahlen, Uhrzeit, Café, Familie, Freizeit, Wege, Einkaufen, Verabredungen, Verkehr, Gesundheit und Notfall, Wetter, Datum, Kleidung, Vergangenheit. Das Imperfekt (t19) kommt schon in A1.3, früher als in vielen Lehrwerken. Wegen der Unterthemen x.3 ist das gut abgesichert.
- Wohnen (t21) und Arbeit (t20) kommen erst in A2. Das passt, weil YKI diese Situationen auf der Grundstufe A2 prüft.
- Folge der Regel „kein Sprechtraining“: Für die YKI-Mittelstufe fehlen später die Teile Sprechen und Hören. Hören (über TTS) wäre eine Engine-Frage für den Hauptchat.

### R4-Fragen, die hier beantwortet werden
- **R4 Nr. 2 (feste Wendungen vor der Regel):** schon gelöst. Die Theorie kennzeichnet Vorgriffe durchgängig, z. B. „Baustein (Regel kommt später)“ in t10, „lernst du als feste Wendung“ in t17d, „Wörter, die du hier schon brauchst“. Kein Code nötig.
- **R4 Nr. 3 (eigenes Thema t-Plural):** nicht nötig. Der Nominativ Plural steht in t11 (*kissat, veljet, lapset*) und wird in t18d (*housut*) und laut Plan in t21 wiederholt. Diese Empfehlung aus R4 ist damit erledigt.
- **R4 Nr. 4–6:** → F-1207-6, -5, -3.

## Gut gelöst
- `pruefen.mjs` meldet „Alles in Ordnung“ (130 Prüfungen), `vorgriff.mjs` keinen Vorgriff.
- Alle 58 Themen haben `steps` und 7–10 verschiedene Übungsarten. Grammatik kommt immer auch als `tab`.
- Alle Themen haben einen Prüfvermerk (50 vom 7.12.2026, 8 vom 14.10.2026, ohne Warnung).
- Die Regeltexte sind fachlich korrekt und für einen Anfänger gut verständlich (siehe oben).
- Jedes Thema verbindet Alltagssituation und Grammatik. „So sagt man's gesprochen“ und ein Kulturkasten stehen konsequent drin.
- Die KI-Prüfurteile in `ki-pruefung.json` (14) sind korrekt. Die drei Ablehnungen (*kostin* → *kovin*, *niin* → *siis* für „also“, „nein“ für *ei* in der Verbkarte) sind gut begründet.
- Die Hinweise `h` decken die typischen Missverständnisse ab (nur Endung, Zahl als Wort, Kästchen). Bis auf t06 ex7/ex9 haben alle `tab` ein `h`.
- Ab t10 hat jedes Hauptthema Lesetexte.

## Nicht geprüft
- **Keine morphologische Analyse:** Voikko ließ sich nicht installieren (in diesem Modus abgelehnt). Formen, die Wiktionary nicht als eigene Seite führt, sind nur indirekt über die Grundform geprüft.
- **Kielitoimiston sanakirja** nicht direkt (nur mit Browser), alles über Wiktionary.
- Nicht jede der 4814 Übungen einzeln gelesen, sondern über Formenliste, Formatstatistik, Regeltexte und Stichproben.
- Natürlichkeit der Dialoge (zurückgestellt F-1008-15) und die deutschen Übersetzungen nur stichprobenartig.
- Audio/TTS-Aussprache, Darstellung in der App.
- Lernergebnisse und Berichte: gehören ins private Repo, deshalb hier nicht berücksichtigt.
- Die A2/B1-Entwürfe nur auf Gliederung und Wortschatz geprüft, nicht im Detail auf finnische Formen. Das finnische Material wird vor dem Einbau ohnehin geprüft.

## Fragen an Matthias / Hauptchat
1. **KI-Anbieter (Hauptchat):** `CLAUDE.md` sagt „Kostenlos (Gemini Free Tier)“, `lehrplan.md` sagt OpenRouter mit Prepaid-Guthaben (F-1009-2). Was gilt? CLAUDE.md gehört dem Hauptchat.
2. **A2-Themen (Matthias):** In inhalte.md steht „t20–t35d NICHT selbst anlegen, Entwurf kommt vom Simulations-Chat“ (Branch `pruefung/abschluss-2026-10-08`, der noch existiert). Gilt das noch, oder legt der Inhalts-Chat A2 nach F-Code selbst an? (Davon hängen F-1207-3/-5 ab.)
3. **Wortschatz (Matthias):** Sollen die x.2-Themen in A2 verbindlich 3–5 der häufigsten fehlenden Wörter aufnehmen (F-1207-3)?

## J-Teil: Dokumente des Inhalts-Chats

Tokens grob geschätzt mit 1 Token ≈ 3,5 Zeichen.

| Dokument | Zweck | Aktuell? | Widersprüche / Probleme | Kosten |
|---|---|---|---|---|
| `docs/chats/inhalte.md` (90 Z., 14 KB) | Startdatei des Chats, Pflicht bei jedem Start | **nein** – „Stand 13.10.2026“, nur der Glossar-Hinweis ist vom 7.12. | 1) „Typischer Ablauf“ Schritt 4: „commit + push auf `main`“ ohne „nach OK“. Das widerspricht CLAUDE.md Regel 7 und „Push nur mit Matthias' OK“. 2) „A2-Plan t20–t35“, die Entwürfe reichen aber bis t43 (B1.1). 3) „Weitere Routinen … KI-Test 14.10.“ ist vorbei. 4) „Letzter Code F-1013-12“ – neu kommen F-1207-x dazu. 5) Lange „Seit …“-Absätze sind Verlauf und gehören in `entscheidungen.md`. | ≈ 4.000 Tokens je Start; nach Kürzung ≈ 2.000 möglich |
| `lektionen/README.md` (19 Z.) | Regeln für `lektionen.json` | ja | „Theorie-Aufbau … 10–14 Übungen“ widerspricht `lehrplan.md` („mindestens 15 Übungen“ je Hauptthema, F-1007-35). | ≈ 1.100 |
| `lektionen/pruefliste.md` (38 Z.) | Pflichtprüfung vor jedem Push | ja | keine; Quellentabelle zuletzt am 9.10. getestet | ≈ 2.200 je Start |
| `docs/lehrplan.md` (50 Z.) | Lehrplan t01–t08, Regeln, Erinnerungen | teilweise | „Wo steht Matthias“ steht noch auf 12.10.; OpenRouter widerspricht CLAUDE.md (F-1207-9); die Erinnerung „Schwächen nach Thema“ ist mit F-1013-A3 erledigt und könnte ins Archiv. | ≈ 2.100 je Start |
| `lektionen/abdeckung.md` (110 Z.) | Master „Baustein → Thema“ A1–B1 | im Kern ja („Stand 7.10.“, ✓ für A1) | keine gefunden; Stand-Datum nachziehen | ≈ 2.800, nur bei neuen Themen |
| `lektionen/entwuerfe-bis-b1.md` (152 Z.) | Detailentwürfe t20–t43 | Stand 7./8.10. | Wortschatz noch nicht gegen die Häufigkeitsliste abgeglichen (F-1207-3) | ≈ 5.700, nur bei neuen Themen, per Grep |
| `lektionen/auswertung-starter.md`, `auswertung-auftrag.md` (55 Z.) | Routine Auswertung alle 3 Tage | **nein**, abgeschaltet seit 13.10. | als aktive Anleitung missverständlich (F-1207-10) | ≈ 1.800, wird nur bei Suche gelesen |

**Kosten pro Start des Inhalts-Chats:** Pflichtlektüre CLAUDE.md + inhalte.md + lehrplan.md + pruefliste.md ≈ 10.000 Tokens. Mit F-1207-8/-9 (Verlauf auslagern, Erledigtes ins Archiv) wären etwa 3.000 Tokens weniger möglich.
