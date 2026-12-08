# B Sicherheit – Kurzfassung (öffentlich)

Stand 8.12.2026, Hauptchat. Geprüft am Code von `pruefung/2026-12` (Engine = main vom 7.12.).
**Einzelheiten, Fundstellen und Abhilfen stehen nur im privaten Repo** (`lernprotokoll-privat/pruefung-2026-12/B-sicherheit-details.md`, E-1207-22), damit hier keine Anleitung entsteht.
Grundlage: Soll-Liste R7 (`R-recherche/R7-sicherheit.md`).

## Antworten auf Matthias' Fragen

| Frage | Antwort |
|---|---|
| Sind kritische Daten gesichert? | **Ja, mit Lücken in der Absicherung der Abläufe.** Schlüssel (KI, Supabase, Anmelde-Token) liegen nur auf dem Gerät in einem eigenen Speicherbereich und gelangen nie in Sicherungsdateien, Rohdaten-Download, Berichte oder URLs. Im öffentlichen Git-Verlauf beider Repos liegen keine Schlüssel. GitHub-Secret-Scanning und Push-Schutz sind eingeschaltet. |
| Können andere auf die Daten zugreifen? | **Über die App selbst nicht ohne Weiteres.** Cloud-Daten sind je Konto durch Row Level Security getrennt. Ein Wächter prüft alle 3 Tage, dass ohne Anmeldung nichts lesbar ist. Er prüft aber nicht alle Zugriffsarten, und die Policies liegen nicht im Repo, deshalb nur teilweise geprüft. Mittleres Risiko: Alle GitHub-Pages-Seiten des Kontos teilen sich einen Browser-Speicherbereich. Heute sind das nur die eigenen zwei Apps; jede weitere Pages-Seite im Konto vergrößert das Risiko. |
| Kann der Code Daten vom Handy abgreifen? | **Nein, nach heutigem Stand.** Die App nutzt keine Kamera, kein Mikrofon, keinen Standort, keine Kontakte und keine Benachrichtigungen. Sie liest die Zwischenablage nicht (nur Kopieren auf Knopfdruck). Sie lädt keine fremden Skripte, Tracker oder Schriftarten und führt keinen nachgeladenen Code aus (kein `eval`). Sie spricht nur mit dem eingetragenen KI-Dienst und dem eigenen Supabase-Projekt. Das Risiko liegt woanders: Wer den Code auf GitHub ändern kann, kann alles ändern. Dazu gehören ein fremdes Konto, ein kompromittiertes npm-Paket in einer GitHub-Action oder eine Lücke in der Anzeige. Diese Wege sind unten bewertet. |
| Was geht an die KI? | Lerninhalte, die Antworten des Lernenden, Fehlerlisten und der Vorname aus `APP.learner`. Keine E-Mail-Adresse, keine Schlüssel. Beim Gemini-Free-Tier darf Google Eingaben auswerten, auch durch menschliche Prüfer (Stand R7; aktuelle Bedingungen **ohne Quelle**, weil die Seite aus der Sitzung nicht erreichbar war). |

## Befunde nach Schwere (ohne Einzelheiten)

| Nr. | Bereich | Schwere | Kurz |
|---|---|---|---|
| BP-1 | GitHub Actions (Engine-Übernahme) | hoch | Ein Workflow mit Schreibrechten installiert Pakete ohne feste Versionen. |
| BP-2 | GitHub Actions (Prüfen und Veröffentlichen) | mittel | Fremde Actions sind nicht auf feste Versionen gepinnt; es gibt keine eingeschränkten Rechte. |
| BP-3 | Browser | mittel | Es gibt keine Content-Security-Policy als zweite Verteidigungslinie (Altbefund E-1008-18). |
| BP-4 | Browser-Speicher | mittel | Alle Pages-Seiten des Kontos teilen sich einen Speicherbereich (siehe oben). |
| BP-5 | Einrichtung Sync | niedrig–mittel | Die Prüfung der Server-Adresse ist zu weit gefasst. |
| BP-6 | Service Worker | niedrig | Die Cache-Abfrage ist nicht auf den eigenen Cache beschränkt. |
| BP-7 | Supabase-Wächter | mittel | Er prüft nur einen Teil der Zugriffsarten. |
| BP-8 | Anzeige (innerHTML) | niedrig | Vollständig geprüft, siehe „Gut gelöst“. Ein konstanter App-Text bleibt unmaskiert (kein echtes Risiko). |
| BP-9 | KI-Einstellung | niedrig | Bei eigener Anbieter-Adresse wird https nicht erzwungen. |
| BP-10 | Repo-Einstellungen (beide Repos) | niedrig–mittel | `main` ist ohne Branch-Schutz, Dependabot ist aus. Abwägen, denn Claude pusht direkt auf `main`. |
| BP-11 | Datenschutz | niedrig | Der Vorname und die Lernergebnisse gehen an den KI-Dienst (Free Tier, siehe oben). In einigen alten Commits steht eine private E-Mail-Adresse in der Autorzeile (Abhilfe privat beschrieben). |

**Gesamturteil:** Für eine Ein-Personen-Lern-App ohne eigenen Server ist der Stand ordentlich. Der größte Hebel liegt nicht in der App, sondern in der **Lieferkette auf GitHub** (BP-1, BP-2, BP-10) und in einer **CSP** (BP-3). Konkrete Vorschläge mit E-Codes kommen in `ergebnis.md`.

## Gut gelöst
- **Escaping:** `esc()` maskiert alle fünf HTML-Sonderzeichen. KI-Ausgaben werden überall maskiert, bevor sie angezeigt werden (`mdLite` maskiert zuerst, `glossWords` jedes Teilstück). Rückmeldungen laufen über `esc(res.note)`. Unmaskierte Stellen bauen nur Prompt- oder Berichtstext, kein HTML.
- **Theorie-HTML:** Lektionspakete aus `lektionen.json`, Pack-Import, Sicherungen, Cloud und zweitem Tab laufen vor jeder Anzeige durch `packOk` → `sanitizeHTML`. Das ist ein Allowlist-Filter über `<template>` ohne Skripte, Event-Attribute, SVG oder MathML (E-1008-12).
- **Keine Eingabe über die Adresszeile:** `location.hash`, `location.search` und URL-Parameter werden nicht ausgewertet.
- **Trennung Lernstand / Gerätekonfiguration:** Sicherung und Rohdaten-Download enthalten nur den Lernstand. Schlüssel und Token liegen getrennt und gehen nie in Export, Bericht oder URL. Der Gemini-Schlüssel steht im Header.
- **Import:** Fremde App-Daten werden abgelehnt. Bei älteren Sicherungen kommt eine Warnung, vorher wird eine Kopie des alten Stands angelegt.
- **Keine Fremdquellen:** Alle Skripte sind lokal, es gibt kein CDN, kein Analytics und keine Cookies.
- **Git-Verlauf:** Keine Schlüssel oder Token. Secret-Scanning und Push-Schutz sind in beiden Repos an.
- **Geräte-APIs:** Nur `share`, Zwischenablage *schreiben*, `storage.persist`, `onLine` und Service Worker.

## Nicht geprüft
- **Supabase-Policies im Original:** Das SQL liegt nicht im Repo. Prüfen kann es nur Matthias im Supabase-Dashboard; die Anleitung steht in der privaten Datei. Die echte DB wurde bewusst nicht angefasst.
- **GitHub-Konto:** 2FA und Zugriffsrechte Dritter (Apps, Tokens) kann nur Matthias einsehen.
- **Aktuelle Gemini-Bedingungen** (Datennutzung im Free Tier, EWR-Regel): Die Seite war nicht erreichbar, daher **ohne Quelle**.
- Kein Penetrationstest im Browser. Das ist eine reine Code-Durchsicht.
