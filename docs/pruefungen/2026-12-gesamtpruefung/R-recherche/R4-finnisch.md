# R4 Finnisch lernen – Recherche (Gesamtprüfung Dezember, Teil Opi suomea)

Stand 7.12.2026, Chat „Opi suomea (Lerninhalte)“. Nur Recherche, nichts an App oder Lektionen geändert. Vorschläge mit F-Code stehen gesammelt in `L-inhalte-opi.md`; hier nur die Folgerungen.

## 1 Typische Hürden für Deutschsprachige

| Hürde | Was die Quellen sagen | Wie Opi suomea es heute angeht |
|---|---|---|
| **Kasus statt Präpositionen** | 15 Fälle: 4 grammatische, 6 Ortsfälle, 2 Essivfälle, 3 Randfälle [W1]. Sie übernehmen die Arbeit deutscher Präpositionen, deshalb ist die Zahl allein nicht das Problem [W1][L1]. Schwer ist, die Form *und* die Wahl richtig zu treffen, vor allem bei Partitiv und Objekt. | Missä-Form schon in t05, Ortsfälle in t13, Partitiv und Objekt in t14, Genitiv in t15b, Pronomen in allen Fällen in t16d. |
| **Stufenwechsel (astevaihtelu)** | Er ist komplex: Die meisten Stämme haben dadurch mindestens zwei sehr verschiedene Formen [L1]. Lehrbücher nehmen ihn früh mit den Verbtypen dazu, auf A1 aber nur bei einfachen, häufigen Wörtern (Worttyp A) [U1][U2]. Eine Dissertation aus Jyväskylä hat ein eigenes Kapitel zu Stufenwechsel-Fehlern von Lernenden [J1]. | Eigene Themen t12 und t12c; vorher als feste Formen (z. B. *nukun*). |
| **Vokalharmonie** | Endungen haben eine a- und eine ä-Form; e und i sind neutral; über die Grenze in Komposita gilt sie nicht (*seinäkello*) [W2]. Fehler entstehen vor allem bei Lehn- und zusammengesetzten Wörtern [W2]. | Eigenes Thema t05, sehr früh; Hinweise `h` bei Endungsübungen. |
| **Verbtypen 1–5 (6)** | Kernstoff jedes A1-Lehrbuchs: Präsens der Typen 1–5, Verneinung, -ko/-kö-Fragen [U1][H1][A1]. | Typ 1 t06, Typ 2 t10, Typ 3 t13, Typ 4 t15, Typ 5–6 t18. |
| **Lange Vokale und Doppelkonsonanten** | Bedeutungsunterscheidend (*tuli/tuuli*); für Deutschsprachige ungewohnt, weil das Deutsche Länge kaum in der Schrift zeigt (ohne Quelle, Lehrerfahrung). | t01 mit Hör- und Zuordnungsübungen (seit E-1207-12 auch *tuli/tuuli*). |
| **Schrift- und Umgangssprache** | Der Abstand ist groß, dazu kommt viel regionale Vielfalt [P1]. Typisch sind *mä, sä*, Pronomen stehen öfter als in der Schriftsprache [P2]. Empfehlung aus dem Fach: beides lernen, am besten gleichzeitig [P2]. Lehrwerke zeigen gesprochene Sprache oft nur zum Verstehen, kaum zum Üben [P3]. Das neue Suomen mestari 1 bringt sie von Anfang an [S1]. | Kasten „So sagt man’s gesprochen“ in jedem Hauptthema, 2–3 Übungen „Gesprochen“ in jedem x.3 (F-1007-36). Schriftsprache zuerst, wie CLAUDE.md es verlangt. |

**Lücke in der Forschung:** Studien speziell zu Deutschsprachigen habe ich nicht gefunden. Es gibt nur eine kontrastive Übersicht Deutsch–Finnisch (Hyvärinen), von der ich nur die Kurzfassung sah [L1]. Die Tabelle beruht daher auf allgemeinen Quellen für Lernende.

## 2 YKI und GER-Niveaus

- **Drei Prüfungsstufen, sechs Noten:** Grundstufe (perustaso) mit den Noten 1–2 = A1–A2, Mittelstufe (keskitaso) mit 3–4 = B1–B2, Oberstufe (ylin taso) mit 5–6 = C1–C2 [O1].
- **Vier Teilprüfungen**, jede mit eigener Note: Hörverstehen, Sprechen, Leseverstehen, Schreiben [O1]. Auf Grund- und Mittelstufe dauert jede Teilprüfung 20–50 Minuten, insgesamt mindestens etwa 3 Stunden [T1].
- **Hören:** Auf Grund- und Mittelstufe hört man jede Aufnahme zweimal [F1] (kommerzielle Quelle von 2020, nicht amtlich bestätigt).
- **Sprechen** in Finnisch auf Grundstufe: Interview mit 3 Aufgaben [T1].
- **Aufgaben und Anweisungen** sind in der Finnischprüfung immer auf Finnisch [O1]. Ab Frühjahr 2027 werden alle Finnischprüfungen digital abgelegt [O1].
- **Wofür man welche Stufe braucht:** „befriedigende“ Finnischkenntnisse im öffentlichen Dienst und für die Staatsbürgerschaft = Mittelstufe, Note 3 (B1) [O1]. Für die Staatsbürgerschaft muss man alle vier Teile ablegen [O2].
- **Kannbeschreibungen:** Note 1 heißt kurze Ausdrücke und Formulare. Note 2 heißt kurze Texte und Nachrichten zu Alltagsbedürfnissen schreiben [T2].

**Bezug zu Opi suomea:** Der Lehrplan ist nach dem finnischen Rahmen A1.1 → A1.3 → A2.x aufgebaut (`docs/lehrplan.md`). Das passt zum YKI-Raster. Für YKI fehlen aber zwei Dinge: Anweisungen auf Finnisch (bei uns alles Deutsch) und echtes Hörverstehen ohne Text. Sprechen ist bewusst ausgeschlossen, weil Matthias mit einer Freundin übt.

## 3 Häufigkeitslisten und Korpora

| Liste | Grundlage | Einheit | Zugang hier | Lizenz |
|---|---|---|---|---|
| Kotus: Frequency List of Written Finnish Word Forms | Parole-Korpus, 17 Mio. Wörter, Schriftsprache [K1] | Wortformen | Kielipankki-Download, von hier gesperrt (403 über den Proxy) | EUPL [K1] |
| Frequency Lexicon of the Finnish Newspaper Language | 44 Mio. Wörter Zeitungssprache (2004), 9996 Grundformen [K2] | **Lemmata** | Kielipankki-Download bzw. Korp, von hier gesperrt | CC BY-ND-NC [K2] |
| hermitdave/FrequencyWords `fi_50k` (2018) | Filmuntertitel (OpenSubtitles), gesprochen nah [G1][W3] | Wortformen | **erreichbar** (raw.githubusercontent), heruntergeladen | CC BY-SA 4.0 [W3] |
| Wiktionary „Frequency lists/Finnish_wordlist“ | dieselben Untertitel, 5000 Formen [W4] | Wortformen | erreichbar | CC BY-SA |
| Leipzig Corpora Collection | Web/Nachrichten, 10K–1M [W3] | Wortformen | nicht versucht | CC BY 4.0 |

**Folgerung für die L-Prüfung:** Eine frei erreichbare Lemma-Liste gibt es von hier aus nicht. Die Zeitungs-Lemmaliste von Kielipankki wäre die beste Quelle, ist aber gesperrt und hat eine restriktive Lizenz. Ich vergleiche deshalb mit `fi_50k` (Untertitel, also alltagsnah). Ich zähle die häufigsten Wortformen, die in der App als Form vorkommen, und ordne sie, wo es eindeutig ist, einer Grundform zu. Das ist eine Annäherung und steht so in `L-inhalte-opi.md`. Untertitel überschätzen Wörter wie *hän, herra, tappaa*, Zeitungslisten unterschätzen Alltagswörter. Für einen Anfänger, der Alltag lernt, ist das Untertitel-Maß das passendere.

## 4 Bewährte Lehrwerke und ihre Reihenfolge

- **Suomen mestari 1** (Finn Lectura, neu bearbeitet ab 2020): einsprachig, für Erwachsene, Niveau A1, gesprochene Sprache von Anfang an [S1]. Grammatik: Personalpronomen, Verbtypen 1–5, Verneinung, Stufenwechsel, Fragewörter, Genitiv, Partitiv, Ortsfälle, Imperativ, Nomentypen [S2][S3]. Es beginnt mit Herkunft („Mistä sinä olet?“) [S3]. Die Universität Helsinki nimmt Kapitel 1–7 für ihren ersten Kurs [H1].
- **Oma suomi 1**: In Aalto-Kursen stehen Genitiv (Kapitel 2) und Verbtypen 1–5 in Kapitel 1–5. Der Partitiv folgt danach, die Ortsfälle (missä/mistä/mihin) kommen nach dem Partitiv [A1].
- **Querschnitt der A1-Lehrbücher** (uusikielemme, ausgewertet nach Lehrwerken) [U1]:
  - Vokalharmonie.
  - Verbtypen 1–5 im Präsens.
  - -ko/-kö-Fragen.
  - Stufenwechsel bei einfachen Verben.
  - **t-Plural** (nur als Subjekt).
  - **Genitiv für Besitz.**
  - **Partitiv** nach Zahlen, in verneinten Sätzen und bei Essen.
  - *minulla on*.
  - missä/mistä/mihin und -ssa oder -lla.
  - Fragewörter.
  - **Imperativ einfacher Verben**.
  - *käydä*, *haluta, osata, voida, saada*.
  - *täytyy/pitää*.
  - *tykätä*.
- **Imperfekt** gehört laut diesem Querschnitt erst zu A2 [U1]. Bei uns steht es in A1.3 (t19). Das ist ein leichter Vorgriff, aber für Erzählen sinnvoll.

**Vergleich mit Opi suomea:**
- Die Reihenfolge der Bausteine stimmt im Groben: Verbtypen, Verneinung und Fragen kommen zuerst, dann Ortsfälle und Partitiv.
- Drei Bausteine kommen bei uns **deutlich später** als in den Lehrwerken:
  - **Genitiv**: bei uns t15b (A1.2, Unterthema), in Oma suomi Kapitel 2.
  - **Partitiv nach Zahlen**: bei uns t14. *kaksi kahvia* braucht man aber schon im Café, t10. Dort steht es wohl als feste Wendung; das prüfe ich in L.
  - **Imperativ**: bei uns t16, Lehrwerke haben ihn auf A1.
- Der **t-Plural** hat bei uns kein eigenes Thema. Er erscheint nur in Übungen („Endung -t“, Zuordnung eins–mehrere). Das prüfe ich in L genauer.

## 5 Hörverstehen ohne Sprechtraining

- YKI prüft Hörverstehen als eigene Teilprüfung. Auf Grund- und Mittelstufe hört man jede Aufnahme zweimal [O1][F1].
- In Finnland ist das, was man hört, meist Umgangssprache. Deshalb gehört Verstehen der gesprochenen Formen zur Sprachkompetenz und hilft bei der Integration [P2][P3].
- Was die App heute hat:
  - Bei `les`-Texten gibt es einen Hörmodus: erst nur hören, Text erst nach dem Prüfen (S-1013-19, `js/formate.js`).
  - Gesprochene Varianten stehen als Hinweis und in x.3-Übungen.
- Was fehlt:
  1. Hörtexte **in Umgangssprache**. Unsere Dialoge sind fast nur Schriftsprache, die Stimme liest also kein *mä oon*.
  2. Ein **zweites Abspielen in langsamerem Tempo** wie im YKI. Das ist eine Frage an die Engine, nicht an die Inhalte.
  3. **Diktat-Übungen**: hören und das Wort tippen. Das gibt es nicht als festes Format. Für lange Vokale und Doppelkonsonanten wäre es ideal. Das ist eine Engine-Frage.

## 6 Was heißt das für unseren Lehrplan und unsere Übungen?

1. **Der Lehrplan ist im Kern lehrbuchnah und YKI-tauglich.** Es gibt keinen Grund, die Reihenfolge der fertigen Themen t01–t19 umzubauen. Themen-IDs dürfen ohnehin nicht umgestellt werden.
2. **Genitiv, Partitiv nach Zahlen, Imperativ und t-Plural** kommen später als in den Lehrwerken. Für A2 sollte geprüft werden, ob ihr Gebrauch schon in früheren Themen als feste Wendung vorkommt, ohne Erklärung. Wenn ja, gehört je ein kurzer Kasten „Das kommt später“ dazu. → Vorschlag in L.
3. **Ein Thema „Mehrzahl (t-Plural)“** für A2.1 einplanen, falls es in L tatsächlich fehlt. → Vorschlag in L.
4. **Umgangssprache zum Hören:** je x.3 mindestens ein kurzer `les`-Dialog in Umgangssprache, mit Fragen auf Deutsch. Gesprochenes nur verstehen, nicht selbst bilden, im Einklang mit CLAUDE.md. → Vorschlag in L.
5. **Finnische Arbeitsanweisungen** ab A2 schrittweise einführen, z. B. *Valitse oikea vaihtoehto*, *Täydennä*, *Kuuntele*. So ist Matthias an die YKI-Form gewöhnt. → Vorschlag in L, braucht wohl kein Engine-Feld, nur Text in `q`.
6. **Wortschatz gegen `fi_50k` messen** und die häufigsten fehlenden Alltagswörter in die nächsten x.2-Themen geben. → Ergebnis und Vorschlag in L.
7. **Diktat- und Langsam-Hören** als Engine-Wünsche an den Hauptchat, nicht als Inhaltsänderung. → in L unter „Fragen an Matthias / Hauptchat“.

## Quellen

- [O1] Opetushallitus: *Selecting the right YKI test, test days*. https://www.oph.fi/en/education-and-qualifications/selecting-right-yki-test-test-days (per curl gelesen 7.12.2026)
- [O2] Opetushallitus: *Demonstrating your language proficiency when applying for Finnish citizenship*. https://www.oph.fi/en/education-and-qualifications/demonstrating-your-language-proficiency-when-applying-finnish
- [T1] Taitotalo: YKI-Info (Grundstufe, Dauer, Interview). https://taitotalo.fi/pdf/5923 (nur Suchauszug)
- [T2] Universität Helsinki, Sprachenzentrum: *Kielitaidon taitotasokuvaukset*. https://www.helsinki.fi/fi/kielikeskus/yhteistyo-ja-palvelut/kielitaidon-taitotasokuvaukset
- [F1] FinnishPod101: *Finnish Language Exam for Proficiency (YKI) 2020 Guide*. https://www.finnishpod101.com/blog/2020/11/13/finnish-exam/ (kommerziell, 2020)
- [W1] Wikipedia: *Finnish language*. https://en.wikipedia.org/wiki/Finnish_language
- [W2] Wikipedia: *Finnish phonology* (Vokalharmonie). https://en.wikipedia.org/wiki/Finnish_phonology
- [L1] Lysator: *The Finnish language* (Fälle vs. Präpositionen, Stufenwechsel). https://www.lysator.liu.se/nordic/scn/finlang.html
- [J1] Universität Jyväskylä, JYX: Dissertation zur finnischen Morphologie im Spracherwerb. https://jyx.jyu.fi/bitstreams/8d0c36fd-d643-4edf-aa7a-3aebe3a99c55/download (nur Inhaltsverzeichnis und Abstract gesehen)
- [P1] JYX: *Puhekielen käsittely yläkoulun suomi toisena kielenä -oppikirjoissa*. https://jyx.jyu.fi/handle/123456789/104000
- [P2] Haaga-Helia Satakieli: *For a foreigner, learning Finnish can feel like choosing between two different languages*. https://satakieli.haaga-helia.fi/article/for-a-foreigner-learning-finnish-can-feel-like-choosing-between-two-different-languages-kirjakieli-and-puhekieli/
- [P3] JYX: *Suomi toisena kielenä -oppikirjojen dialogit puhekieltä opettamassa*. https://jyx.jyu.fi/handle/123456789/95288
- [S1] Finn Lectura: *Uudistettu Suomen mestari 1*. https://finnlectura.fi/en/products/finnish-as-a-second-language/suomen-mestari/uudistettu-suomen-mestari-1
- [S2] UCL SSEES: *Finnish Level One* (Kursinhalte nach Suomen mestari). https://www.ucl.ac.uk/ssees/evening-courses/finnish/level-one
- [S3] uusikielemme: *“Suomen mestari” series – Finnish Study Books*. https://uusikielemme.fi/language-levels/textbooks/suomen-mestari-series-finnish-study-books
- [H1] Universität Helsinki: *Course materials, objectives and contents*. https://www.helsinki.fi/en/language-centre/teaching-and-research/finnish-foreigners/course-materials-objectives-and-contents
- [A1] Aalto Open Learning / MyCourses: Kursgrammatik zu Oma suomi 1. https://openlearning.aalto.fi/mod/book/tool/print/index.php?id=17810 und https://mycourses.aalto.fi/mod/resource/view.php?id=406365
- [U1] uusikielemme: *Beginner Finnish Topics – Level A1: A1.1 to A1.3*. https://uusikielemme.fi/?p=14314 (per curl gelesen 7.12.2026)
- [U2] uusikielemme, Abschnitt Stufenwechsel einfacher Verben (verlinkt aus [U1]).
- [K1] Kielipankki: *Frequency List of Written Finnish Word Forms* (Kotus). https://www.kielipankki.fi/?p=17145
- [K2] Kielipankki: *Frequency Lexicon of the Finnish Newspaper Language*. https://kielipankki.fi/?p=16746
- [G1] GitHub hermitdave/FrequencyWords. https://github.com/hermitdave/FrequencyWords (Datei `content/2018/fi/fi_50k.txt` heruntergeladen)
- [W3] Wiktionary: *Frequency lists/Finnish*. https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists/Finnish
- [W4] Wiktionary: *Frequency lists/Finnish_wordlist*. https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists/Finnish_wordlist

## Gut gelöst

- Die Reihenfolge Verbtypen → Verneinung → Fragen → Ortsfälle → Partitiv entspricht den Lehrwerken.
- Die Vokalharmonie kommt früh (t05) und ist im ganzen Kurs Thema von Hinweisen.
- Den Stufenwechsel nehmen wir, wie in den Lehrwerken, zuerst bei häufigen Wörtern dazu und vertiefen ihn später (t12c).
- Die Stufen A1.1–A1.3 folgen dem finnischen Rahmen, den auch YKI nutzt.
- Gesprochene Sprache gibt es zum Verstehen in jedem Hauptthema, wie die Fachliteratur es empfiehlt.

## Nicht geprüft

- Inhaltsverzeichnisse von Suomen mestari 1 und Oma suomi 1 Kapitel für Kapitel: Die Verlagsseiten zeigen sie nicht, die Bücher liegen nicht vor. Die Reihenfolge stammt aus Kursseiten von Universitäten.
- Amtliche Aufgabenformate und Zeiten je Teilprüfung: Die Seiten unter ykitesti.solki.jyu.fi geben nur Überschriften her. Zeiten kommen von Taitotalo und FinnishPod101.
- Lemma-Häufigkeitslisten von Kielipankki und Kotus: vom Proxy gesperrt (403).
- Volltext der Dissertation aus Jyväskylä und der kontrastiven Studie Deutsch–Finnisch.
- Hyvin menee und Suomen kielen alkeet: keine Gliederung gefunden.
