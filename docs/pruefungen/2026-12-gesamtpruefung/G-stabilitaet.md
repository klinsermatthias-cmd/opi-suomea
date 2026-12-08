# G – Stabilität, Leistung, Offline

Stand 8.12.2026, Hauptchat (Helfer). Messungen mit Playwright/Chromium an einer lokalen Kopie (wie veröffentlicht
zusammengestellt, mit `?v=`-Versionen).

Testaufbau:
- Eigener kleiner Server mit gzip, ETag und `Cache-Control: max-age=600` wie bei GitHub Pages.
- Drosselung „Slow 4G“: 562 ms Latenz, 180 kB/s, dazu 4-fach gedrosselte CPU.
- Gerät: Pixel 7.

Fremde Hosts wurden auf DNS-Ebene gesperrt, jede Anfrage protokolliert. Erreicht wurde nur 127.0.0.1. Es wurden keine
Schlüssel verwendet, und Sync und KI blieben aus.

Einschränkung: Der Testserver spricht HTTP/1.1, GitHub Pages HTTP/2. Werte mit vielen Einzeldateien sind deshalb eher
zu pessimistisch.

## Kurzfassung

**Offline-Betrieb und Updates funktionieren sauber.**
- Neustart ohne Netz in etwa 0,1 s mit allen 58 Themen.
- Ein Update zeigt den Hinweis „Neue Version verfügbar“. Danach liegt nur noch der neue Dateisatz im Cache, und auch offline lädt die neue Version.
- Keine JavaScript-Fehler, das Fehlerprotokoll bleibt leer.

**Schwächen bei der Ladezeit:**
- Der Erststart über Slow 4G braucht 4,0 s bis zur Oberfläche und 5,4 s bis alle Lektionen da sind.
- Ein späterer Start nach mehr als 10 Minuten braucht trotz Service Worker 3,5 s. Der Service Worker fragt jede der 27 versionierten Dateien zuerst im Netz nach, statt sie direkt aus dem Cache zu nehmen.
- `lektionen.json` (123 kB gzip) wird bei jedem Start komplett neu geladen.

**Speicher:**
- Nach 30 Tagen sind 0,84 Mio. Zeichen im Gerätespeicher belegt, nach 180 Tagen (frühere Simulation) 2,96 Mio.
- Bei gleichem Wachstum wird die Warnschwelle (3 Mio.) etwa im 6. Monat erreicht. Die Grenze von etwa 5 Mio. Zeichen, die beide Apps auf github.io gemeinsam nutzen, liegt dann im zweiten Halbjahr.
- Für den vollen Speicher gibt es eine geordnete Räumung: zuerst die Lektionen-Kopie, dann die Sicherheitskopien.

**Ältere Geräte:** Das JavaScript braucht mindestens iOS 13.4. Einige Darstellungsdetails brauchen iOS 15–16.2. Unter
iOS 13.4 bleibt die Seite ohne Hinweis bei „Lädt …“ stehen.

## Befunde

Schwere: hoch = behindert Nutzung oder Datensicherheit, mittel = spürbar, gering = Komfort/Vorsorge.
Aufwand: klein (< 1 h), mittel (Stunden), groß (Tage).

| Nr | Befund | Schwere | Aufwand | Beleg |
|---|---|---|---|---|
| G-1 | Der Service Worker arbeitet auch für versionierte Dateien (`?v=…`, unveränderlich) „Netz zuerst“. Nach Ablauf des HTTP-Caches (GitHub Pages: 10 min) fragt jeder Start alle 27 Skripte und Stile neu an (31 Anfragen, alle 304). Über Slow 4G dauert das 3,5 s bis zur Oberfläche, mit frischem HTTP-Cache nur 0,77 s. „Cache zuerst“ für `?v=`-Dateien würde den Normalfall auf etwa 0,8 s bringen, ohne die Update-Logik zu berühren (die Startseite bleibt Netz zuerst). | mittel | klein | sw.js:76 (`fetch(r)` für alle Anfragen), sw.js:105–112 (Cache erst nach 6 s). Messung g-opi-suomea-http-stale.json |
| G-2 | Bei „Lie-Fi“ (Netz da, aber hängt) wartet jede Datei bis zu 6 s, bevor die gespeicherte Kopie genommen wird. Ein Start in der U-Bahn oder mit schlechtem WLAN kann dadurch 6 s und mehr dauern, obwohl alles im Cache liegt. Folgt aus G-1 und wurde nicht gemessen, sondern aus dem Code abgeleitet. | mittel | klein | sw.js:105–112 |
| G-3 | `lektionen.json` wird bei jedem Start mit `cache:"no-store"` komplett neu geladen (648 kB roh, 123 kB gzip). Das sind 1,1–1,2 s über Slow 4G. Bei täglichem Lernen sind es rund 45 MB mobile Daten im Jahr. Ein bedingter Abruf (ETag, `no-cache` statt `no-store`) käme meist mit einer 304-Antwort aus. | gering | klein | verwaltung.js:274. Messung: jeder Zweitstart 121 kB, davon 120 kB Lektionen |
| G-4 | Der Gerätespeicher wächst schnell: Tag 0 sind es 0,39 Mio. Zeichen, Tag 30 0,84 Mio., Tag 180 (frühere Simulation) 2,96 Mio. Drei Viertel des Zuwachses im ersten Monat kommen aus dem Stand (`-v1`, +154 k) und seinen zwei Sicherheitskopien (`-v1-vor-sync` 164 k, `-v1-vor-loeschen` 107 k): Der Stand liegt also dreifach vor. Beide Apps teilen sich auf `klinsermatthias-cmd.github.io` dieselben etwa 5 Mio. Zeichen. Mit dem Deutsch-Trainer ist die Grenze deshalb früher erreicht als die 180-Tage-Zahl einer App vermuten lässt. | mittel | mittel | daten.js:483–500 (`STORE_WARN = 3e6`, `storeChars`). Messung sim/dump/tag-0.json, tag-30.json (Scratch) |
| G-5 | Wenn der Speicher voll ist, räumt `freeRoom` geordnet: zuerst die Lektionen-Kopie, dann die Sicherheitskopien `-vor-*` und unlesbare Stände, zuletzt `-vor-loeschen`. Das ist gut gelöst (siehe unten). Wächst aber `-v1` selbst über etwa 2,5 Mio. Zeichen (beide Apps zusammen), hilft auch das nicht mehr. Größte Einzelteile nach 30 Tagen: `aiAudit` 51 k (begrenzt auf 150 Einträge), `cards` 40 k (wächst mit jedem Wort), `genReview` 22 k, `exLog` 19 k, `errors` 13 k. Ob `cards`, `exLog` und `genReview` dauerhaft begrenzt sind, ist mit der laufenden 365-Tage-Simulation zu bestätigen. | gering | mittel | daten.js:464–481, ki.js:320 |
| G-6 | Es fehlt ein Hinweis für zu alte Browser. Optional Chaining (`?.`) und `??` brauchen iOS 13.4 bzw. Chrome 80. In einem älteren Browser schlägt schon das Parsen von start.js fehl. Damit fehlt auch der globale Fehlerfänger, und die Seite bleibt bei „Lädt …“ stehen, ohne Hinweis und ohne Rettungsweg. | gering | klein | start.js:626, vokabeln.js:346, :411, ansichten.js:221 (`?.`); 29× `??`. index.html:40–64 (27 Skripte ohne Fallback) |
| G-7 | Einige CSS-Funktionen fallen auf älteren iPhones still weg. `color-mix()` (ab iOS 16.2) trägt die gepunktete Unterstreichung der antippbaren Wörter und die Abstufung im Lernkalender, `aspect-ratio` (ab iOS 15) die Kalenderkästchen, `:focus-visible` (ab iOS 15.4) den Fokusrahmen. Unter iOS 16.2 sind die Glossarwörter nicht mehr als antippbar erkennbar. | gering | klein | app.css:97, :289, :291–292, :5 |
| G-8 | Der Erststart über Slow 4G braucht 4,0 s bis zur Oberfläche und 5,4 s bis alle Themen geladen sind. Er besteht aus 41 Anfragen und etwa 400 kB (gzip). Ein Teil davon ist doppelt: Die Installation des Service Workers lädt die 32 Dateien der FILES-Liste zusätzlich ohne `?v=`. | gering | mittel | sw.js:6–39, :55–60. Messung g-opi-suomea.json |
| G-9 | Die Dateien der FILES-Liste ohne `?v=` bleiben nach der Installation im Cache und werden nie erneuert. Die aktuelle Startseite fordert sie nicht an. Sie veralten und belegen Platz (etwa 0,74 MB roh). Im Notfall (`./index.html` aus der Installation) würden alte Dateien zusammenpassen, das ist laut Kommentar S-1012-125 aber bewusst nachrangig. | gering | klein | sw.js:6–39, :95. Messung: Cache nach Update 62 Einträge, davon 27 mit neuem `?v=`, 0 mit altem |
| G-10 | Offline zeigt der Status „Lokal gespeichert“, nicht „Offline“. Fachlich stimmt das (nichts geht verloren), aber man sieht nicht, dass gerade kein Abgleich möglich ist. | gering | klein | Messung Offline-Neustart (Status-Text) |

## Messwerte

| Messung | Ergebnis |
|---|---|
| Erststart, Slow 4G + CPU 4× (Pixel 7) | Oberfläche (Einrichtung) 4,0 s; Lektionen geladen 5,4 s; 41 Anfragen; ca. 400 kB übertragen (gzip) |
| Zweitstart, Service Worker aktiv, HTTP-Cache frisch (< 10 min) | Oberfläche 0,77 s; 5 Anfragen; 121 kB (fast nur lektionen.json) |
| Zweitstart nach Ablauf des HTTP-Caches (`max-age=0`, entspricht > 10 min auf GitHub Pages) | Oberfläche 3,5 s; 31 Anfragen, alle 304 |
| Zweitstart ohne Drosselung | ca. 0,1 s |
| `loadRepoLessons` bei CPU 4× | 139–152 ms |
| `lektionen.json` | 648 kB roh, 123 kB gzip, bei jedem Start neu (`no-store`) |
| Gerätespeicher nach Erststart | 399 426 Zeichen: `-lektionen` 391 122, `-v1` 8 217 |
| Gerätespeicher Simulation Tag 0 | 391 467 Zeichen (`-lektionen` 374 780, `-v1` 15 841) |
| Gerätespeicher Simulation Tag 30 | 835 284 Zeichen: `-lektionen` 391 122, `-v1` 169 698, `-v1-vor-sync` 164 481, `-v1-vor-loeschen` 106 668, `-config` 3 135 |
| Gerätespeicher frühere Simulation Tag 180 | ca. 2 955 000 Zeichen (Start 345 000) |
| Größte Teile von `-v1` (Tag 30) | aiAudit 51 k, cards 40 k, genReview 22 k, exLog 19 k, errors 13 k, topics 10 k |
| Offline-Neustart (Netz komplett aus) | ca. 0,1 s, 58 Themen, Thema öffnet, Status „Lokal gespeichert“, keine Fehler |
| Update (`?v=` neu + version.json neu) | Hinweis „Neue Version verfügbar“ erscheint; nach Neuladen 62 Cache-Einträge, 27 neue `?v=`, 0 alte; offline danach neue Skripte geladen |
| Fehler im Browser (alle Läufe) | 0 `pageerror`, 0 unbehandelte Promise-Fehler, `appErr` leer |
| Mindestversion JavaScript | iOS/Safari 13.4, Chrome/Edge 80, Firefox 74 (`?.`, `??`). Außerdem `flatMap`/`flat` (iOS 12), `Object.fromEntries` (12.2), `matchAll` (13), Regex `\p{…}` mit `u` (11.1) |
| Mindestversion für volle Darstellung | iOS 16.2 (`color-mix`), iOS 15.4 (`:focus-visible`), iOS 15 (`aspect-ratio`) |
| Fremde Hosts | 0 Anfragen außer 127.0.0.1 (gefüllter Stand: 12 blockierte Versuche an den erfundenen Sync-Testhost der Simulation) |

## Gut gelöst

- **Offline:** Der Service Worker legt beim Aufruf einer neuen Startseite den kompletten Dateisatz der Version in den Cache (`syncVersion`) und löscht erst danach alte `?v=`-Dateien. Offline passt also immer ein vollständiger Satz zusammen. Gemessen: 0 alte Einträge nach dem Update, und offline lädt die neue Version.
- **Startseite immer frisch:** Seitenaufrufe gehen mit `cache:"no-cache"` am Browser-Cache vorbei (sw.js:76). Ein Update ist beim nächsten Start da und wird zusätzlich per `version.json` angekündigt.
- **Keine HTML-Antwort für fehlende Skripte:** Nur Seitenaufrufe bekommen die Startseite als Ersatz, fehlende Skripte einen klaren Ladefehler (sw.js:88–96).
- **Zwei Apps auf einem Origin:** eigener Cache je App (Name = Pfad). Fremde Caches werden nie gelöscht (sw.js:3–5).
- **Fehlerbehandlung:** Globale Fänger für `error` und `unhandledrejection` (start.js:741–749) schreiben ins Fehlerprotokoll. Das Protokoll hält 40 Einträge und fasst gleiche Fehler innerhalb einer Stunde zusammen (daten.js:238). Bei gemischten Versionen lädt `rescue()` höchstens alle 10 Minuten automatisch neu und bietet die Rohdaten zum Herunterladen an.
- **Voller Speicher:** `freeRoom` räumt in sinnvoller Reihenfolge (daten.js:464). Ab 3 Mio. Zeichen warnen Bericht und Einstellungen und nennen die Grenze. Die Zählung umfasst ausdrücklich beide Apps auf dem Origin.
- **Lektionen offline:** Die letzte `lektionen.json` liegt als Kopie im Gerätespeicher. Ohne Netz sind alle Themen da.
- **Schnell im Normalfall:** Mit warmem Cache ist die Oberfläche unter Slow 4G nach 0,8 s da, ohne Drosselung nach 0,1 s. Die Lektionen werden in 140–150 ms verarbeitet, auch bei 4-fach langsamer CPU.

## Nicht geprüft

- **Echte Veröffentlichung auf GitHub Pages:** HTTP/2, echtes CDN-Caching und die tatsächlichen `Cache-Control`-Werte. Lokal mit HTTP/1.1 nachgebildet.
- **Echtes iOS/Safari (WebKit):** Service-Worker-Verhalten, das Löschen von Speicher nach 7 Tagen ohne Nutzung (ITP, nur ohne „Zum Home-Bildschirm“) und die genaue Speichergrenze. Die iOS-Mindestversionen stammen aus Kompatibilitätstabellen, nicht aus einem Test.
- **Sync mit Supabase und KI-Aufrufe:** gesperrt, keine Schlüssel. Verhalten bei langsamem oder abbrechendem Sync, Konflikte und Zeitüberschreitungen gehören zu Bereich D/E.
- **365-Tage-Speicherverlauf:** Die Simulation lief bei Abgabe noch (Tag 52). Belegt sind Tag 0, Tag 30 und die frühere 180-Tage-Simulation. Das Jahresende ist hochgerechnet.
- **Gemeinsamer Speicher mit dem Deutsch-Trainer:** nicht gleichzeitig befüllt gemessen.
- **Start- und Offline-Messung für den Deutsch-Trainer:** nur Opi suomea. Die Engine und der Service Worker sind identisch.
- **Lange Sitzungen:** Speicherlecks bei stundenlanger Nutzung ohne Neuladen.
- **Echte Netzabbrüche mitten im Laden („Lie-Fi“):** G-2 ist aus dem Code abgeleitet.
