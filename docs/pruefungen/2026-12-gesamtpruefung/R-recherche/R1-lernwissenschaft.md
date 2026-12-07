# R1 – Lernwissenschaft (allgemein)

Stand: 07.12.2026 · Teil der Gesamtprüfung 2026-12 · Recherche R1

**Zweck:** Was sagt die Lernforschung zu den Mechanismen, die Opi suomea und der Deutsch-Trainer nutzen (Spaced Repetition, Abrufübung, Feedback, Motivation, Theorie → Übung, Freischaltung ≥ 80 %)? Daraus folgen nummerierte Soll-Anforderungen **R1-n**, die in der Gesamtprüfung mit der App abgeglichen werden.

**Evidenz-Skala:** **stark** = mehrere Metaanalysen bzw. sehr große Datensätze, robust repliziert · **mittel** = Metaanalyse mit großer Streuung oder viele Einzelstudien, Randbedingungen wichtig · **schwach** = wenige Studien, Laborbefunde, Herstellerdaten oder theoretische Ableitung.

**Hinweis zur Quellenlage:** Die Recherche lief über Websuche und direkt gelesene Primärquellen (u. a. README des `srs-benchmark`). Einige Seiten (docs.ankiweb.net, expertium.github.io) waren aus der Prüfumgebung nicht abrufbar; Angaben daraus sind als „Sekundärangabe“ markiert. Klassische Studien sind mit Autor, Jahr, Titel und DOI/URL zitiert.

---

## 1. Verteiltes Wiederholen (Spacing), SM-2, FSRS, Leitner

### 1.1 Spacing-Effekt
**Kernaussage:** Lernen, das über mehrere Sitzungen verteilt ist, wird deutlich länger behalten als gleich viel Lernen am Stück („Pauken“). Der günstigste Abstand wächst mit der Zeit, über die man behalten will: für Behalten über Monate sind Abstände von Tagen bis Wochen nötig; zu kurze Abstände kosten mehr als zu lange.

**Evidenz:** **stark.** Metaanalyse über 839 Vergleiche aus 317 Experimenten (Cepeda u. a. 2006); Langzeitstudie mit über 1 350 Teilnehmenden und Behaltensintervallen bis 350 Tage (Cepeda u. a. 2008): optimaler Abstand ≈ 10–20 % des Behaltensintervalls, Anteil sinkt bei langen Intervallen. Bestätigt auch für Abrufübung mit Abständen (Latimier, Peyre & Ramus 2021) und für Wortschatz mit Karteikarten (Kornell 2009; Nakata & Webb 2016).

**Quellen:**
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). *Distributed practice in verbal recall tasks: A review and quantitative synthesis.* Psychological Bulletin 132(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354 (PubMed: https://pubmed.ncbi.nlm.nih.gov/16719566/)
- Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). *Spacing effects in learning: A temporal ridgeline of optimal retention.* Psychological Science 19(11), 1095–1102. https://doi.org/10.1111/j.1467-9280.2008.02209.x
- Kornell, N. (2009). *Optimising learning using flashcards: Spacing is more effective than cramming.* Applied Cognitive Psychology 23(9), 1297–1317. https://doi.org/10.1002/acp.1537
- Latimier, A., Peyre, H., & Ramus, F. (2021). *A meta-analytic review of the benefit of spacing out retrieval practice episodes on retention.* Educational Psychology Review 33, 959–987. https://doi.org/10.1007/s10648-020-09572-8
- Nakata, T., & Webb, S. (2016). *Does studying vocabulary in smaller sets increase learning? The effects of part and whole learning on second language vocabulary acquisition.* Studies in Second Language Acquisition 38(3), 523–552. https://doi.org/10.1017/S0272263115000236
- Kang, S. H. K. (2016). *Spaced repetition promotes efficient and effective learning: Policy implications for instruction.* Policy Insights from the Behavioral and Brain Sciences 3(1), 12–19. https://doi.org/10.1177/2372732215624708

### 1.2 SM-2
**Kernaussage:** SM-2 (Woźniak 1990) ist ein einfacher, fester Regelsatz: Intervall 1 Tag → 6 Tage → Intervall × Leichtigkeitsfaktor (EF, Start 2,5, min. 1,3), EF wird nach jeder Bewertung (0–5) angepasst; bei Fehler zurück auf Anfang. Es **sagt keine Erinnerungswahrscheinlichkeit voraus**, lernt nichts aus den Daten des Lerners und hat bekannte Schwächen: „Ease Hell“ (EF sinkt nach Fehlern dauerhaft, schwere Karten kommen zu oft), harter Rückfall auf Intervall 1 nach einem Fehler, keine Berücksichtigung verspäteter Wiederholung.

**Evidenz:** **stark**, dass SM-2 funktioniert (jahrzehntelange Praxis, Anki-Standard bis 23.10); **stark**, dass es schlechter vorhersagt als moderne Modelle (siehe 1.3).

**Quellen:**
- Woźniak, P. A. (1990/1998). *Optimization of repetition spacing in the practice of learning* (Beschreibung des Algorithmus SM-2). https://super-memory.com/english/ol/sm2.htm
- Woźniak, P. A., & Gorzelańczyk, E. J. (1994). *Optimization of repetition spacing in the practice of learning.* Acta Neurobiologiae Experimentalis 54, 59–62.

### 1.3 FSRS (Free Spaced Repetition Scheduler) und der offene Benchmark
**Kernaussage:** FSRS modelliert jede Karte mit drei Größen – **Abrufbarkeit R** (Wahrscheinlichkeit, dass man sie jetzt weiß), **Stabilität S** (Tage, bis R auf 90 % fällt) und **Schwierigkeit D** – und plant die nächste Wiederholung so, dass R genau auf die gewählte **Ziel-Behaltensrate** (Standard 0,90) fällt. Die Parameter (FSRS-6: 21) werden aus dem Wiederholungsprotokoll des Lerners optimiert; ohne genug Daten gelten Standardparameter. Herkunft: DHP-Modell und SSP-MMC-Scheduler von Ye, Su & Cao (KDD 2022, 220 Mio. Lernprotokolle von MaiMemo).

**Was FSRS konkret gegenüber SM-2 bringt:**
1. **Bessere Vorhersage:** Im offenen `srs-benchmark` (≈ 10 000 Anki-Nutzer, ≈ 727 Mio. Wiederholungen, 350 Mio. zur Auswertung; Training nur auf älteren, Test auf neueren Daten) erreicht FSRS-6 Log-Loss 0,346 und RMSE(bins) 0,065. Für SM-2 (mit nachträglich aufgesetzter Wahrscheinlichkeitsformel) nennen frühere Benchmark-Fassungen Log-Loss ≈ 0,55–0,72 und RMSE(bins) ≈ 0,15–0,20, also etwa dreimal so große Kalibrierungsfehler. FSRS-6 sagt laut README bei ≈ 99,5 % der Nutzer besser vorher als Ankis SM-2-Variante (Sekundärangabe; Tabelle selbst nur als Bild).
2. **Weniger Arbeit bei gleicher Behaltensrate:** Die Anki-Dokumentation nennt sinngemäß weniger Wiederholungen für dieselbe Behaltensrate (häufig zitiert: 20–30 %; Sekundärangabe). Wichtig: Der Vorteil gilt **bei gleicher** Behaltensrate. Wer vorher real ~80 % behielt und auf FSRS mit 90 % umstellt, hat mehr Arbeit (Anki-Forum).
3. **Steuerbarkeit:** Ein einziger, verständlicher Regler (Ziel-Behaltensrate) statt mehrerer Faktoren. Die Arbeitslast steigt bei hohen Zielen stark (97 % kostet ein Vielfaches von 90 %); sehr niedrige Ziele erhöhen die Last wieder durch Neulernen (fsrs4anki-Wiki „The optimal retention“). Sinnvoller Bereich laut Anki/FSRS-Doku: etwa 0,80–0,95.
4. **Verspätete Wiederholungen** werden korrekt behandelt (R wird aus der tatsächlichen Pause berechnet) – wichtig nach Urlauben/Pausen.
5. **Grenzen:** Gewinne sind am größten mit vielen Daten (Optimierung braucht laut Doku einige hundert bis tausend Wiederholungen); mit Standardparametern ist FSRS immer noch besser kalibriert als SM-2. Benchmark misst Vorhersagegüte, **nicht** direkt Lernerfolg; SuperMemo-Autor Woźniak kritisiert die Metrikwahl. Unabhängige, randomisierte Studien „FSRS vs. SM-2 → Lernergebnis“ fehlen bisher.
6. **Bemerkenswert:** Im aktuellen Benchmark sagt schon ein triviales „gleitender Durchschnitt“-Modell (MOVING-AVG, 0 Parameter) die Abrufwahrscheinlichkeit kaum schlechter als FSRS-6 voraus – Vorhersagegüte allein ist also nicht alles; der Nutzen von FSRS liegt v. a. in der **Planung** (Intervall aus S und Ziel-R).

**Evidenz:** **mittel bis stark** für bessere Vorhersage (sehr großer offener Datensatz, aber Anki-Nutzer, keine Lernergebnis-RCTs); **mittel** für geringere Arbeitslast.

**Quellen:**
- Open Spaced Repetition (2025/2026). *srs-benchmark* – README mit Ergebnistabellen. https://github.com/open-spaced-repetition/srs-benchmark (gelesen 07.12.2026)
- Ye, J., Su, J., & Cao, Y. (2022). *A stochastic shortest path algorithm for optimizing spaced repetition scheduling.* KDD '22, 4381–4390. https://doi.org/10.1145/3534678.3539081 · Code/Daten: https://github.com/maimemo/SSP-MMC
- Su, J., Ye, J., Nie, L., Cao, Y., & Chen, Y. (2023). *Optimizing spaced repetition schedule by capturing the dynamics of memory.* IEEE TKDE 35(10), 10085–10097. https://doi.org/10.1109/TKDE.2023.3251721
- Open Spaced Repetition. *fsrs4anki Wiki: The Algorithm; The optimal retention; The Metric.* https://github.com/open-spaced-repetition/fsrs4anki/wiki
- Anki Manual/FAQ. *What spaced repetition algorithm does Anki use?* https://faqs.ankiweb.net/what-spaced-repetition-algorithm (Sekundärangabe, aus Umgebung nicht abrufbar)
- Anki-Forum (2024). *FSRS vs SM2 in 2 separate profiles.* https://forums.ankiweb.net/t/fsrs-vs-sm2-in-2-seperate-profiles/52171
- Gegenposition: SuperMemo (Woźniak) zur Metrikwahl, https://www.supermemo.com (Artikel zu FSRS/Benchmark).

### 1.4 Leitner-System und Halbwertsmodelle
**Kernaussage:** Leitner (1972) nutzt Fächer mit festen, wachsenden Abständen; richtig → ein Fach weiter, falsch → zurück in Fach 1. Einfach, robust und transparent, aber ohne Anpassung an Karte oder Lerner. Duolingos **Half-Life Regression** (Settles & Meeder 2016) war gegenüber Leitner und Pimsleur besser in der Vorhersage und erhöhte in einem A/B-Test das tägliche Wiederkommen (+12 % Übungsaktivität, Sekundärbefund im Paper). Im aktuellen Benchmark liegt HLR deutlich hinter FSRS (Log-Loss 0,469 vs. 0,346).

**Evidenz:** **mittel.**

**Quellen:**
- Leitner, S. (1972). *So lernt man lernen.* Freiburg: Herder.
- Settles, B., & Meeder, B. (2016). *A trainable spaced repetition model for language learning.* ACL 2016, 1848–1858. https://doi.org/10.18653/v1/P16-1174 · https://github.com/duolingo/halflife-regression

### 1.5 Folgerungen für die App (Block 1)
- **R1-1 (hoch):** Wiederholungen werden über Tage/Wochen **verteilt geplant**; es gibt keinen Weg, eine Karte am selben Tag mehrfach als „gelernt“ zu zählen, der das Intervall künstlich verlängert. Lernschritte am ersten Tag (kurze Abstände) sind erlaubt, zählen aber nicht als Langzeit-Wiederholung.
- **R1-2 (hoch):** Der Planer muss mit **verspäteten Wiederholungen** sinnvoll umgehen (Pausen, Urlaub): eine nach langer Pause noch gewusste Karte bekommt ein längeres Intervall, nicht dasselbe wie bei pünktlicher Wiederholung; ein Rückstau wird gestaffelt abgebaut statt an einem Tag.
- **R1-3 (mittel):** **FSRS als Ziel-Algorithmus prüfen** (offene Implementierungen `ts-fsrs`/`fsrs.js`, MIT): Ziel-Behaltensrate 0,90 als Standard, einstellbar 0,80–0,95, mit Anzeige „voraussichtliche Wiederholungen pro Tag“. Umstieg nur mit Migration aus dem SM-2-Verlauf (FSRS kann Zustände aus dem Protokoll berechnen) – Datenformat darf nicht brechen, SM-2-Daten bleiben erhalten.
- **R1-4 (mittel):** Solange SM-2 läuft: **„Ease Hell“ abfedern** (EF-Untergrenze 1,3 einhalten, nach Fehler nicht auf 1 Tag *und* stark sinkenden EF gleichzeitig; ggf. EF langsam wieder anheben) und einen harten **Intervall-Höchstwert** (z. B. 180–365 Tage) setzen.
- **R1-5 (mittel):** **Vollständiges Wiederholungsprotokoll** je Karte speichern (Zeitpunkt, Bewertung, Intervall vorher/nachher). Ohne Protokoll ist weder FSRS-Optimierung noch eine ehrliche Auswertung der Behaltensrate möglich. Exportierbar (passt zu „alle Daten exportierbar“).
- **R1-6 (mittel):** Die App misst die **tatsächliche Behaltensrate** (Anteil richtiger Antworten bei fälligen Karten mit Intervall ≥ 1 Tag) und zeigt sie; Zielbereich 85–92 %. Deutlich darüber = Intervalle zu kurz (Zeitverschwendung), darunter = zu lang.
- **R1-7 (niedrig):** Neue Vokabeln in **kleinen Paketen** einführen (Tageslimit neuer Karten), weil neue Karten die künftige Tageslast bestimmen.

---

## 2. Abrufübung, Generierung, erwünschte Schwierigkeiten, Interleaving, Überlernen

### 2.1 Abrufübung (Testing Effect)
**Kernaussage:** Aktives Abrufen aus dem Gedächtnis (Frage beantworten, Lücke füllen, übersetzen) festigt Wissen stärker als erneutes Lesen gleicher Dauer. Der Vorteil ist am größten bei **verzögertem** Test, wenn die Lernenden **Rückmeldung** erhalten und wenn der Abruf **aufwendiger** ist (freier Abruf/Produktion > Wiedererkennen). Abrufübung fördert auch Übertragung auf neue Fragen, aber schwächer (Pan & Rickard 2018).

**Evidenz:** **stark.** Rowland (2014): 61 Studien, Hedges' g ≈ 0,50 gegenüber Wiederlesen. Adesope u. a. (2017): 272 Effektgrößen, > 15 000 Teilnehmende, g ≈ 0,61–0,70 (Angaben je nach Vergleich; Zahl in Sekundärquelle). Dunlosky u. a. (2013) bewerten „Practice Testing“ und „Distributed Practice“ als einzige zwei Techniken mit **hohem** Nutzen. Klassiker: Roediger & Karpicke (2006); Karpicke & Roediger (2008, *Science*): wiederholtes Abrufen, nicht wiederholtes Lernen, bestimmt das Behalten nach einer Woche.

**Quellen:**
- Roediger, H. L., & Karpicke, J. D. (2006). *Test-enhanced learning: Taking memory tests improves long-term retention.* Psychological Science 17(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x
- Karpicke, J. D., & Roediger, H. L. (2008). *The critical importance of retrieval for learning.* Science 319(5865), 966–968. https://doi.org/10.1126/science.1152408
- Rowland, C. A. (2014). *The effect of testing versus restudy on retention: A meta-analytic review of the testing effect.* Psychological Bulletin 140(6), 1432–1463. https://doi.org/10.1037/a0037559 (PubMed: https://pubmed.ncbi.nlm.nih.gov/25150680/)
- Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). *Rethinking the use of tests: A meta-analysis of practice testing.* Review of Educational Research 87(3), 659–701. https://doi.org/10.3102/0034654316689306
- Pan, S. C., & Rickard, T. C. (2018). *Transfer of test-enhanced learning: Meta-analytic review and synthesis.* Psychological Bulletin 144(7), 710–756. https://doi.org/10.1037/bul0000151
- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). *Improving students' learning with effective learning techniques.* Psychological Science in the Public Interest 14(1), 4–58. https://doi.org/10.1177/1529100612453266
- Yang, C., Luo, L., Vadillo, M. A., Yu, R., & Shanks, D. R. (2021). *Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review.* Psychological Bulletin 147(4), 399–435. https://doi.org/10.1037/bul0000309

### 2.2 Generierungseffekt
**Kernaussage:** Was man selbst erzeugt (Wort ergänzen, Form bilden), behält man besser als Gelesenes. Der Effekt ist größer, wenn die Erzeugung **gelingt** oder unmittelbar korrigiert wird; bei sehr offenen, unlösbaren Aufgaben schrumpft er.

**Evidenz:** **stark** (Bertsch u. a. 2007: 86 Studien, 445 Effektgrößen, d ≈ 0,40; für Abruf mit Hinweis d ≈ 0,55; McCurdy u. a. 2020 bestätigen, Effekt hängt von der Art der Einschränkung ab).

**Quellen:**
- Slamecka, N. J., & Graf, P. (1978). *The generation effect: Delineation of a phenomenon.* Journal of Experimental Psychology: Human Learning and Memory 4(6), 592–604. https://doi.org/10.1037/0278-7393.4.6.592
- Bertsch, S., Pesta, B. J., Wiscott, R., & McDaniel, M. A. (2007). *The generation effect: A meta-analytic review.* Memory & Cognition 35(2), 201–210. https://doi.org/10.3758/BF03193441 (PubMed: https://pubmed.ncbi.nlm.nih.gov/17645161/)
- McCurdy, M. P., Viechtbauer, W., Sklenar, A. M., Frankenstein, A. N., & Leshikar, E. D. (2020). *Theories of the generation effect and the impact of generation constraint: A meta-analytic review.* Psychonomic Bulletin & Review 27, 1139–1165. https://doi.org/10.3758/s13423-020-01762-3

### 2.3 Erwünschte Schwierigkeiten (Bjork)
**Kernaussage:** Bedingungen, die das Üben **im Moment** schwerer und langsamer machen (Abstände, Abruf statt Lesen, Mischen, Variation), verbessern oft das **langfristige** Behalten und die Übertragung. Gleichzeitig verschlechtern sie die gefühlte Leistung – Lernende (und Apps, die nur Sofort-Leistung messen) halten deshalb oft das Falsche für wirksam. Schwierigkeit ist nur „erwünscht“, wenn der Lernende sie **mit vorhandenem Wissen bewältigen** kann; unlösbare Aufgaben schaden. Theoretische Herleitung (Wilson u. a. 2019): Für einfache Lernaufgaben ist eine Erfolgsrate um **≈ 85 %** am effizientesten – ein Richtwert, kein Gesetz für Sprachlernen.

**Evidenz:** **stark** für die Einzelbefunde (Spacing, Testing), **mittel** für das Gesamtkonzept und den 85-%-Richtwert (theoretisch/Modelle).

**Quellen:**
- Bjork, R. A. (1994). *Memory and metamemory considerations in the training of human beings.* In J. Metcalfe & A. Shimamura (Hrsg.), Metacognition: Knowing about knowing (S. 185–205). MIT Press.
- Bjork, E. L., & Bjork, R. A. (2011). *Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning.* In M. A. Gernsbacher u. a. (Hrsg.), Psychology and the real world (S. 56–64). Worth. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf
- Soderstrom, N. C., & Bjork, R. A. (2015). *Learning versus performance: An integrative review.* Perspectives on Psychological Science 10(2), 176–199. https://doi.org/10.1177/1745691615569000
- Wilson, R. C., Shenhav, A., Straccia, M., & Cohen, J. D. (2019). *The Eighty Five Percent Rule for optimal learning.* Nature Communications 10, 4646. https://doi.org/10.1038/s41467-019-12552-4 (PMC: https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579)

### 2.4 Interleaving (Mischen) vs. Blocking
**Kernaussage:** Mischt man Aufgaben verschiedener, **leicht verwechselbarer** Kategorien (z. B. Partitiv vs. Akkusativ, Fälle mit ähnlicher Endung), lernt man besser zu **unterscheiden**, welche Regel wann gilt. Für **Wortlisten** und sehr unähnliche Inhalte bringt Mischen nichts oder schadet sogar. Beim ersten Kennenlernen einer Regel ist Blocken (erst diese Regel üben) sinnvoll; Mischen danach.

**Evidenz:** **mittel** (Brunmair & Richter 2019: 59 Studien, g = 0,42 insgesamt, große Streuung; Mathematik g = 0,34; Wortlernen g = −0,39; stärker bei hoher Ähnlichkeit zwischen Kategorien).

**Quellen:**
- Brunmair, M., & Richter, T. (2019). *Similarity matters: A meta-analysis of interleaved learning and its moderators.* Psychological Bulletin 145(11), 1029–1052. https://doi.org/10.1037/bul0000209 (PubMed: https://pubmed.ncbi.nlm.nih.gov/31556629/)
- Rohrer, D., & Taylor, K. (2007). *The shuffling of mathematics problems improves learning.* Instructional Science 35, 481–498. https://doi.org/10.1007/s11251-007-9015-8
- Kornell, N., & Bjork, R. A. (2008). *Learning concepts and categories: Is spacing the "enemy of induction"?* Psychological Science 19(6), 585–592. https://doi.org/10.1111/j.1467-9280.2008.02127.x

### 2.5 Überlernen und Lernkriterium
**Kernaussage:** Weiterüben in **derselben Sitzung**, nachdem etwas schon sitzt, bringt kurzfristig etwas, der Vorteil verschwindet aber nach Wochen weitgehend – ineffizient. Besser: kurzes Kriterium in der ersten Sitzung (z. B. 1–3 richtige Abrufe), dann **erneutes Lernen in späteren Sitzungen** („Successive Relearning“). Nach drei verteilten Sitzungen ist es fast egal, ob anfangs 1 oder 3 richtige Abrufe verlangt wurden.

**Evidenz:** **mittel bis stark** (Rohrer u. a. 2005; Driskell u. a. 1992 Metaanalyse mit meist kurzen Behaltensintervallen; Rawson & Dunlosky 2011 und Folgestudien).

**Quellen:**
- Rohrer, D., Taylor, K., Pashler, H., Wixted, J. T., & Cepeda, N. J. (2005). *The effect of overlearning on long-term retention.* Applied Cognitive Psychology 19(3), 361–374. https://doi.org/10.1002/acp.1083
- Driskell, J. E., Willis, R. P., & Copper, C. (1992). *Effect of overlearning on retention.* Journal of Applied Psychology 77(5), 615–622. https://doi.org/10.1037/0021-9010.77.5.615
- Rawson, K. A., & Dunlosky, J. (2011). *Optimizing schedules of retrieval practice for durable and efficient learning: How much is enough?* Journal of Experimental Psychology: General 140(3), 283–302. https://doi.org/10.1037/a0023956
- Rawson, K. A., & Dunlosky, J. (2022). *Successive relearning: An underexplored but potent technique for obtaining and maintaining knowledge.* Current Directions in Psychological Science 31(4), 362–368. https://doi.org/10.1177/09637214221100484

### 2.6 Folgerungen für die App (Block 2)
- **R1-8 (hoch):** Übungen verlangen überwiegend **Abruf/Produktion** (Lücke, Übersetzung, Tabelle ausfüllen) statt nur Wiedererkennen. Multiple Choice ist für Regelfragen und frühe Schritte gut, darf aber nicht das einzige Format für Vokabeln und Formen sein.
- **R1-9 (hoch):** Vokabeln werden in **beiden Richtungen** abgefragt; die schwerere Richtung (Deutsch → Zielsprache, Produktion) muss eigenständig geplant werden (getrennte Karten), weil Wiedererkennen nicht automatisch Produktion bedeutet.
- **R1-10 (hoch):** **Kein Überlernen in einer Sitzung:** Ein Lernschritt endet nach einem kurzen Kriterium (z. B. jede Übung/Karte einmal richtig, nach Fehlern höchstens noch 1–2 Mal); Festigung geschieht über die **verteilten** Wiederholungen der Folgetage, nicht über mehr Durchgänge am selben Tag.
- **R1-11 (mittel):** **Erst blocken, dann mischen:** Neue Regel zuerst in einem Block üben; in Wiederholungen und späteren Runden Übungen **ähnlicher, verwechselbarer Regeln mischen** (z. B. Fälle, Verbtypen). Vokabelkarten nicht nach Thema blocken müssen, aber auch kein Zwang zum Mischen.
- **R1-12 (mittel):** **Gefühlte Leistung ≠ Lernerfolg:** Die App bewertet ein Thema nicht nur nach dem letzten Sofort-Ergebnis, sondern auch nach dem Ergebnis **verzögerter** Wiederholung (z. B. „gefestigt“ erst, wenn das Thema nach ≥ 1 Tag nochmals ≥ 80 % erreicht).
- **R1-13 (mittel):** Schwierigkeit im **Zielbereich** halten: über alle Übungen hinweg etwa 80–90 % richtige Antworten. Liegt eine Sitzung dauerhaft deutlich darunter, weniger Neues einführen; liegt sie bei ~100 %, Intervalle verlängern bzw. schwerere Formate (Produktion) anbieten.

---

## 3. Feedback, Fehlerwiederholung, Metakognition

### 3.1 Wirkung und Arten von Feedback
**Kernaussage:** Feedback wirkt im Mittel mittelstark, aber sehr unterschiedlich – entscheidend ist der **Informationsgehalt**. Nur „richtig/falsch“ (Knowledge of Results) bringt beim Wortlernen praktisch nichts; die **richtige Antwort** zu zeigen (korrektives Feedback) ist der wichtigste Teil (Pashler u. a. 2005). **Elaboriertes** Feedback (warum falsch, welche Regel) hilft vor allem bei Regel- und Verständnisaufgaben mehr als nur die Lösung (Van der Kleij u. a. 2015). Feedback, das auf die **Person** statt auf die Aufgabe zielt (Lob, Tadel, Vergleich), kann schaden (Kluger & DeNisi 1996: in ⅓ der Fälle negative Wirkung). Bei Multiple Choice verhindert Feedback, dass falsche Ablenker gelernt werden (Butler & Roediger 2008).

**Evidenz:** **stark** für „Feedback mit richtiger Antwort hilft“; **mittel** für Vorteil elaborierten Feedbacks (abhängig von Aufgabe). Wisniewski u. a. (2020): 435 Studien, d = 0,48, große Heterogenität; stärker für kognitive als für motivationale Ziele.

**Quellen:**
- Kluger, A. N., & DeNisi, A. (1996). *The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory.* Psychological Bulletin 119(2), 254–284. https://doi.org/10.1037/0033-2909.119.2.254
- Hattie, J., & Timperley, H. (2007). *The power of feedback.* Review of Educational Research 77(1), 81–112. https://doi.org/10.3102/003465430298487
- Shute, V. J. (2008). *Focus on formative feedback.* Review of Educational Research 78(1), 153–189. https://doi.org/10.3102/0034654307313795
- Pashler, H., Cepeda, N. J., Wixted, J. T., & Rohrer, D. (2005). *When does feedback facilitate learning of words?* Journal of Experimental Psychology: Learning, Memory, and Cognition 31(1), 3–8. https://doi.org/10.1037/0278-7393.31.1.3
- Butler, A. C., & Roediger, H. L. (2008). *Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing.* Memory & Cognition 36(3), 604–616. https://doi.org/10.3758/MC.36.3.604 (PubMed: https://pubmed.ncbi.nlm.nih.gov/18491500/)
- Van der Kleij, F. M., Feskens, R. C. W., & Eggen, T. J. H. M. (2015). *Effects of feedback in a computer-based learning environment on students' learning outcomes: A meta-analysis.* Review of Educational Research 85(4), 475–511. https://doi.org/10.3102/0034654314564881
- Wisniewski, B., Zierer, K., & Hattie, J. (2020). *The power of feedback revisited: A meta-analysis of educational feedback research.* Frontiers in Psychology 10, 3087. https://doi.org/10.3389/fpsyg.2019.03087

### 3.2 Sofortiges vs. verzögertes Feedback
**Kernaussage:** Im Labor ist leicht **verzögertes** Feedback (Minuten bis ein Tag) für das Behalten oft gleich gut oder besser, weil die richtige Antwort dadurch ein zweites, verteiltes Mal begegnet (Butler, Karpicke & Roediger 2007). In Lern-Apps und Klassen ist **sofortiges** Feedback die Regel und verhindert, dass Fehler sich festsetzen oder Folgeaufgaben auf Fehlern aufbauen. Praktisch: Feedback sofort, aber Fehler **später in der Sitzung und an Folgetagen erneut abfragen** – das verbindet beide Vorteile.

**Evidenz:** **mittel** (Befunde gemischt, abhängig von Aufgabe und Setting).

**Quellen:**
- Butler, A. C., Karpicke, J. D., & Roediger, H. L. (2007). *The effect of type and timing of feedback on learning from multiple-choice tests.* Journal of Experimental Psychology: Applied 13(4), 273–281. https://doi.org/10.1037/1076-898X.13.4.273 (PDF: https://pcllab.github.io/downloads/2007/2007_Butler_Karpicke_Roediger_JEPA.pdf)
- Shute (2008), s. o.

### 3.3 Aus Fehlern lernen, Fehlerwiederholung
**Kernaussage:** Fehler sind lernförderlich, **wenn** danach korrigiert wird. Fehler, die man mit hoher Sicherheit gemacht hat, werden nach Korrektur besonders gut behoben („Hypercorrection“). Ein bloßer Versuch vor der Lösung („pretesting“, auch falsch) fördert das spätere Lernen. Unkorrigierte Fehler werden dagegen mitgelernt. Gezieltes, verteiltes **Wiederholen falsch beantworteter Elemente** ist der Kern von Spaced-Repetition-Systemen.

**Evidenz:** **mittel bis stark.**

**Quellen:**
- Metcalfe, J. (2017). *Learning from errors.* Annual Review of Psychology 68, 465–489. https://doi.org/10.1146/annurev-psych-010416-044022
- Butterfield, B., & Metcalfe, J. (2001). *Errors committed with high confidence are hypercorrected.* Journal of Experimental Psychology: Learning, Memory, and Cognition 27(6), 1491–1494. https://doi.org/10.1037/0278-7393.27.6.1491
- Kornell, N., Hays, M. J., & Bjork, R. A. (2009). *Unsuccessful retrieval attempts enhance subsequent learning.* Journal of Experimental Psychology: Learning, Memory, and Cognition 35(4), 989–998. https://doi.org/10.1037/a0015729

### 3.4 Metakognition, Selbsteinschätzung, Kalibrierung
**Kernaussage:** Lernende schätzen ihr Wissen oft **zu hoch** ein, besonders direkt nach dem Lernen und nach flüssigem Wiederlesen. Überschätzung führt dazu, dass sie zu früh aufhören (Dunlosky & Rawson 2012). Urteile werden genauer, wenn sie **verzögert** und **nach einem Abrufversuch** abgegeben werden („delayed JOL“-Effekt). Selbst gewählte Lernstrategien sind oft ungünstig (Pauken, Wiederlesen; Kornell & Bjork 2007). Selbstbewertung (z. B. Anki-Knöpfe „Nochmal/Schwer/Gut/Einfach“) ist daher fehleranfällig; objektive Prüfung (Eingabe wird verglichen) ist zuverlässiger.

**Evidenz:** **stark** für Überschätzung und den Vorteil verzögerter Urteile (Rhodes & Tauber 2011 Metaanalyse); **mittel** für Folgen in Apps.

**Quellen:**
- Kornell, N., & Bjork, R. A. (2007). *The promise and perils of self-regulated study.* Psychonomic Bulletin & Review 14(2), 219–224. https://doi.org/10.3758/BF03194055 (PDF: https://sites.lifesci.ucla.edu/psych-bjorklab/wp-content/uploads/sites/13/2016/07/Kornell_RBjork_2007.pdf)
- Dunlosky, J., & Rawson, K. A. (2012). *Overconfidence produces underachievement: Inaccurate self evaluations undermine students' learning and retention.* Learning and Instruction 22(4), 271–280. https://doi.org/10.1016/j.learninstruc.2011.08.003
- Rhodes, M. G., & Tauber, S. K. (2011). *The influence of delaying judgments of learning on metacognitive accuracy: A meta-analytic review.* Psychological Bulletin 137(1), 131–148. https://doi.org/10.1037/a0021705
- Bjork, R. A., Dunlosky, J., & Kornell, N. (2013). *Self-regulated learning: Beliefs, techniques, and illusions.* Annual Review of Psychology 64, 417–444. https://doi.org/10.1146/annurev-psych-113011-143823

### 3.5 Folgerungen für die App (Block 3)
- **R1-14 (hoch):** Nach jeder falschen Antwort wird **sofort die richtige Antwort** gezeigt (nie nur „falsch“); bei Grammatik zusätzlich ein **kurzer Regelhinweis** (welche Regel, welche Form) – elaboriertes Feedback, das sich auf die Aufgabe bezieht, nicht auf die Person.
- **R1-15 (hoch):** Falsch beantwortete Übungen/Karten werden **in derselben Sitzung nach einigen anderen Aufgaben erneut** abgefragt (nicht direkt hintereinander) und zusätzlich mit kurzem Intervall neu geplant.
- **R1-16 (mittel):** Wiederholt falsch → **anderer Zugang** statt dieselbe Aufgabe in Schleife (andere Übung derselben Regel, Theorie-Hinweis anbieten); verhindert Auswendiglernen der Einzelaufgabe.
- **R1-17 (mittel):** Bei Multiple Choice immer Feedback, damit falsche Ablenker nicht gelernt werden; Ablenker sollen typische Fehler abbilden (diagnostisch).
- **R1-18 (mittel):** **Objektive Bewertung vor Selbstbewertung:** Wo möglich wird die Eingabe automatisch verglichen; wenn Selbstbewertung nötig ist (z. B. Vokabelkarte „gewusst?“), erst Antwort **eintippen oder bewusst abrufen**, dann aufdecken. Toleranz für Tippfehler/Akzente transparent machen (Hinweis „fast richtig: ä statt a“).
- **R1-19 (mittel):** **Kalibrierung sichtbar machen:** Die App zeigt neben dem Sofort-Ergebnis die **verzögerte** Trefferquote je Thema („nach 1 Woche noch gewusst: 72 %“), damit Lernende ihre Selbsteinschätzung korrigieren können.
- **R1-20 (niedrig):** Kein ablenkendes, personenbezogenes Lob/Tadel bei jeder Antwort; Rückmeldung knapp und sachlich, motivierende Rückmeldung eher auf Sitzungsebene (Fortschritt, Anstrengung).

---

## 4. Motivation, Gewohnheit, Gamification, Tagesbelastung

### 4.1 Selbstbestimmungstheorie (SDT)
**Kernaussage:** Dauerhafte, selbst getragene Motivation entsteht, wenn drei Grundbedürfnisse erfüllt sind: **Autonomie** (ich entscheide mit), **Kompetenz** (ich merke Fortschritt, Aufgaben sind machbar) und **Verbundenheit**. Belohnungen, die als **Kontrolle** erlebt werden (an Leistung gekoppelte, erwartete Belohnungen), können intrinsische Motivation untergraben; informative Rückmeldung über Kompetenz stärkt sie.

**Evidenz:** **stark** (große Theorie mit vielen Studien; Metaanalyse Deci, Koestner & Ryan 1999: erwartete, leistungsabhängige Belohnungen senken intrinsische Motivation, verbales positives Feedback erhöht sie).

**Quellen:**
- Ryan, R. M., & Deci, E. L. (2000). *Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being.* American Psychologist 55(1), 68–78. https://doi.org/10.1037/0003-066X.55.1.68
- Deci, E. L., Koestner, R., & Ryan, R. M. (1999). *A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation.* Psychological Bulletin 125(6), 627–668. https://doi.org/10.1037/0033-2909.125.6.627

### 4.2 Ziele und Umsetzungsabsichten
**Kernaussage:** Konkrete, herausfordernde, aber erreichbare Ziele mit Rückmeldung zum Fortschritt steigern Leistung (Locke & Latham 2002). „Wenn-dann“-Pläne (z. B. „Nach dem Frühstück mache ich meine Wiederholungen“) erhöhen die Umsetzung deutlich (Gollwitzer & Sheeran 2006: d ≈ 0,65). Ziele sollten am **Verhalten** (tägliche Wiederholungen erledigt) ansetzen, nicht nur am Ergebnis.

**Evidenz:** **stark.**

**Quellen:**
- Locke, E. A., & Latham, G. P. (2002). *Building a practically useful theory of goal setting and task motivation: A 35-year odyssey.* American Psychologist 57(9), 705–717. https://doi.org/10.1037/0003-066X.57.9.705
- Gollwitzer, P. M., & Sheeran, P. (2006). *Implementation intentions and goal achievement: A meta-analysis of effects and processes.* Advances in Experimental Social Psychology 38, 69–119. https://doi.org/10.1016/S0065-2601(06)38002-1

### 4.3 Gewohnheitsbildung
**Kernaussage:** Tägliches Wiederholen eines Verhaltens **am selben Auslöser** (Ort, Zeit, vorherige Handlung) macht es automatisch; im Mittel nach **≈ 66 Tagen** (Spanne 18–254 Tage, ca. die Hälfte erreichte in 84 Tagen keinen Gewohnheitswert). **Ein ausgelassener Tag schadet nicht messbar**, häufige Unregelmäßigkeit schon. Einfache Handlungen werden schneller zur Gewohnheit als aufwendige.

**Evidenz:** **mittel** (eine Kernstudie, n = 96, mit Bestätigungen in Folgearbeiten).

**Quellen:**
- Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). *How are habits formed: Modelling habit formation in the real world.* European Journal of Social Psychology 40(6), 998–1009. https://doi.org/10.1002/ejsp.674 (UCL-Meldung: https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)
- Wood, W., & Rünger, D. (2016). *Psychology of habit.* Annual Review of Psychology 67, 289–314. https://doi.org/10.1146/annurev-psych-122414-033417

### 4.4 Streaks (Serien)
**Kernaussage:** Eine sichtbare, **ununterbrochene** Serie steigert das weitere Mitmachen, weil sie selbst zum Ziel wird. Nach einem **Bruch** sinkt das Engagement deutlich – stärker, wenn Nutzer sich selbst die Schuld geben; der Schaden ist **kleiner, wenn die Serie „repariert“** werden kann (Silverman & Barasch 2023, sieben Studien). Duolingo berichtet aus eigenen A/B-Tests Effekte von Serien-Funktionen (z. B. Serien-Schutz, Meilenstein-Animationen) im Bereich weniger Prozent auf die Aktivität – **Herstellerangaben, nicht unabhängig geprüft**. Risiko: Die Serie wird zum Selbstzweck („nur schnell eine Mini-Lektion, damit die Flamme bleibt“) und verdrängt echtes Lernen; Schuld-/Verlustdruck widerspricht SDT.

**Evidenz:** **mittel** für den Bruch-Effekt (peer-reviewed, mehrere Studien, aber nicht speziell Sprachlernen); **schwach** für Lerngewinn durch Streaks (keine unabhängigen Lernergebnis-Studien gefunden).

**Quellen:**
- Silverman, J., & Barasch, A. (2023). *On or off track: How (broken) streaks affect consumer decisions.* Journal of Consumer Research 49(6), 1095–1117. https://doi.org/10.1093/jcr/ucac029 (Zusammenfassung: https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)
- Duolingo-Blog/Forschungsberichte zu Streaks (Herstellerangaben, z. B. Streak Wager, Streak Freeze), sekundär zusammengefasst u. a. bei https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/ – nur als Hinweis, nicht als Beleg.

### 4.5 Gamification allgemein
**Kernaussage:** Spielelemente (Punkte, Abzeichen, Ranglisten, Geschichte) haben im Mittel **kleine positive** Effekte auf Lernergebnisse und Motivation; die Wirkung hängt stark von der Gestaltung ab. Robust ist nur der kognitive Effekt; motivationale und Verhaltenseffekte sind in methodisch strengen Studien instabil. Ranglisten, Abzeichen und Münzen können über ein Semester **intrinsische Motivation und Prüfungsleistung senken** (Hanus & Fox 2015). Was hilft: Elemente, die **Kompetenz und Fortschritt informativ** sichtbar machen; was schadet: kontrollierende Belohnungen, sozialer Vergleich, Verlustangst.

**Evidenz:** **mittel** (Sailer & Homner 2020: kognitiv g = 0,49 [0,30–0,69], k = 19; motivational g = 0,36, k = 16; kein Test auf Publikationsbias).

**Quellen:**
- Sailer, M., & Homner, L. (2020). *The gamification of learning: A meta-analysis.* Educational Psychology Review 32(1), 77–112. https://doi.org/10.1007/s10648-019-09498-w (Volltext: https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109056)
- Hanus, M. D., & Fox, J. (2015). *Assessing the effects of gamification in the classroom: A longitudinal study on intrinsic motivation, social comparison, satisfaction, effort, and academic performance.* Computers & Education 80, 152–161. https://doi.org/10.1016/j.compedu.2014.08.019
- Settles & Meeder (2016), s. Abschnitt 1.4 (A/B-Test: besseres Planungsmodell erhöhte Aktivität).

### 4.6 Tagesbelastung und Abbruchrisiko
**Kernaussage:** In Spaced-Repetition-Systemen bestimmt die Zahl **neuer** Karten von heute die Wiederholungslast der kommenden Wochen (grob: jede neue Karte erzeugt in den ersten Wochen mehrere Wiederholungen). Zu viele Neue und ein **Rückstau** nach Pausen („Review-Berg“) sind in der Praxis die häufigsten Gründe für Abbruch (Anki-Doku und -Forum; Erfahrungswissen, wenig kontrollierte Forschung). Erfolgreiches Wiederanfangen nach Unterbrechungen ist entscheidend (Lally 2010: einzelne Lücken unschädlich; Silverman & Barasch: Bruch-Erleben senkt Weitermachen).

**Evidenz:** **schwach bis mittel** (Praxisdaten, indirekte Befunde).

**Quellen:**
- Anki-Handbuch, Abschnitt Deck-Optionen (Tageslimits neue Karten/Wiederholungen), https://docs.ankiweb.net/deck-options.html (Sekundärangabe, aus Umgebung nicht abrufbar)
- Lally u. a. (2010); Silverman & Barasch (2023), s. o.

### 4.7 Folgerungen für die App (Block 4)
- **R1-21 (hoch):** **Planbare Tageslast:** Tageslimit für neue Karten/Themen; die App zeigt die erwartete Wiederholungslast der nächsten Tage und **drosselt Neues automatisch**, wenn die fälligen Wiederholungen eine Schwelle übersteigen (Wiederholen vor Neuem).
- **R1-22 (hoch):** **Sanfter Wiedereinstieg nach Pausen:** Rückstau wird über mehrere Tage verteilt (z. B. höchstens X überfällige pro Tag, priorisiert nach Vergessensrisiko), ohne Schuldmeldung; kein „alles ist verloren“-Gefühl.
- **R1-23 (mittel):** **Streak, wenn überhaupt, fehlertolerant:** zählt erledigte Wiederholungen (Verhalten), nicht Minimalaktionen; Ausgleich/„Ruhetag“ möglich; Bruch ohne Strafe, neutral formuliert; keine Verlustangst-Benachrichtigungen.
- **R1-24 (mittel):** **Kompetenz sichtbar machen** statt Punkte: Fortschritt je Thema, Anzahl gefestigter Vokabeln, Behaltensrate, freigeschaltete Themen – informativ, nicht kontrollierend. Keine Ranglisten/Vergleiche mit anderen.
- **R1-25 (mittel):** **Autonomie:** Lernende können Tagesziel, Menge neuer Inhalte und Reihenfolge (innerhalb der Freischaltregeln) selbst einstellen; die App erklärt kurz, *warum* eine Regel gilt (z. B. warum 80 %).
- **R1-26 (niedrig):** Optionale **Erinnerung zu selbst gewählter Zeit** (Umsetzungsabsicht „Wenn … dann lerne ich“); eine Erinnerung pro Tag, abschaltbar.
- **R1-27 (niedrig):** Ein **kleines, festes Tagesziel** (z. B. „fällige Wiederholungen erledigt“) als Hauptziel; Zusatzziele optional.

