# Tests und Qualitätssicherung

Die folgenden Release-Einträge dokumentieren historische Prüfstände zum
jeweiligen Zeitpunkt. Aktuelle Testverfahren stehen in den folgenden
Abschnitten; offene Story-Abnahmen stehen in den zugehörigen
[GitHub Issues](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues).

> v1.21.0: Der Fix gegen die Auswahlfärbung nach dem Inline-Zoom (#91) wurde
> in Safari unter macOS abgenommen; das Web-App-Manifest (#90) wurde in der
> Cloudflare-Preview abgenommen. Automatisierte Tests prüfen Manifest, Icons und
> Mobile-Metadaten sowie in Chromium und Playwright-WebKit die Bildauswahl.
>
> v1.20.1: Der Kartenfokus-Fix (#86) wurde in Safari und Chrome unter macOS
> einschließlich Tastaturbedienung sowie auf dem iPhone 17e abgenommen.
> Automatisierte Tests in Chromium und Playwright-WebKit prüfen Kartenfokus,
> Inline-Zoom und Daumenkino.
>
> v1.20.0: Die Karten- und Listenauswahl für den aktuellen Nord- und
> Ostsee-Seewetterbericht sowie die Nordatlantik-Kartendarstellung wurden auf
> physischen Touch-Geräten abgenommen. Automatisierte Tests prüfen unter anderem
> Auswahl, Offline-Verhalten und Kartenabdeckung.
>
> v1.19.0: Die Seegebietskarte wurde auf dem iPhone SE abgenommen (#81).
> Chromium und WebKit prüfen die DWD-Quellen (US-055), beide Einstiege zum
> gemeinsamen Feedback-Formular (US-057) und die Tab-Reihenfolge. Escape
> schließt nur den Dialog und gibt den Fokus an „Feedback geben“ zurück.
> Der Service-Worker-Test simuliert den Wechsel von 1.18.0 auf 1.19.0:
> Die neue App-Shell startet offline und gespeicherte Karten bleiben erhalten.
>
> v1.17.0: Die Höhenwetter-Legende wurde in Chromium und WebKit auf Desktop,
> Smartphone und Tablet sowie offline geprüft. Responsive Darstellung und
> Touch-Bedienung wurden auf iPhone und iPad abgenommen; die Preview wurde
> freigegeben. Der Upgrade-Test wurde laut Nutzerrückmeldung abgeschlossen.
> Der Service-Worker-Test simuliert zusätzlich den Wechsel von 1.16.0 auf
> 1.17.0 mit Erhalt des Karten-Caches und Offline-Aufruf der neuen App-Shell.
>
> v1.18.0: US-054 prüft die kartenbasierte Gebietsauswahl für alle fünf
> integrierten Berichte, einschließlich Synchronisierung mit der Liste,
> Offline-Küstenlinien, Referenzpunkten und zugänglicher Bedienung.
> Die responsive Touch-Bedienung wurde auf iPhone und iPad abgenommen;
> GitHub Actions für den Release-Commit war erfolgreich.
>
> v1.16.0: US-053 prüft DWD-Linkziele, Reihenfolge, Messwert-Hinweis,
> Offline-Kennzeichnung und Darstellung auf 320×568 in Chromium und WebKit.
> Der Daumenkino-Smoke-Test sichert die Rückkehr des Seitenwechslers zum
> Berichtskopf nach dem Schließen im Querformat ab.
>
> Release-1.15: Projekttests und Browserprüfungen in Chromium und WebKit
> sichern die regionalen Gruppenfilter, den Bodendruck-Berichtsfilter und
> Windhervorhebungen nach Zusätzen im Mittelfristbericht ab. US-043 bis
> US-047 wurden am 2026-12-11 auf Desktop und iPhone SE abgenommen.
>
> Release-1.14: Projekttests und Browserprüfungen in Chromium und WebKit
> sichern Seitenwiederherstellung, responsive Daumenkino-Steuerung,
> Windhervorhebungen und die Nordatlantik-Gruppenauswahl ab.
> Die manuelle Abnahme von US-042 auf Desktop und iPhone wurde am
> 2026-12-10 bestätigt.
>
> Release-1.13: Die Daumenkino-Prüfungen umfassen die regionalen Seiten und
> Nordatlantik in Chromium und WebKit, einschließlich simulierter Safe Areas.
> Die Safe-Area-Korrektur wurde auf einem iPhone 17e erfolgreich geprüft.
> Eine manuelle Screenreader-Prüfung für US-039 ist noch offen.
>
> Release-1.12 (2026-12-05): `bash scripts/run-tests.sh` und
> `npm run test:us033` bestehen. Die Gebietsfilter-Prüfungen decken die
> responsive Kopfzeile und Feldset-Beschriftung ab; die manuelle
> Desktop-/Touch-Sichtprüfung bleibt in der UI-Checkliste.
>
> Release-1.11 (2026-11-29, Commit `75f1f92`): US-033 prüft zusätzlich die
> unbeschnittene, zentrierte Darstellung der regionalen Karten sowie den
> Einzeltipp nach einer Pan-Geste, der keinen Doppeltipp auslösen darf.
> Release-1.10 (2026-11-27): Der Offline-Kaltstart der vier regionalen Seiten
> aus US-031 wurde auf Desktop und einem physischen iOS-Gerät geprüft. Der
> Offline-Kaltstart aus US-032 (Release-1.9.1) wurde auf Desktop sowie iOS und
> Android geprüft.

## Zweck

Diese Datei beschreibt, wie das DWD Dashboard geprüft wird. Sie ergänzt die
fachlichen Akzeptanzkriterien in den
[GitHub Issues](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues) und
die Arbeitsregeln in der [Copilot-Checklist](copilot-checklist.md).

## Lokal in VS Code debuggen

Voraussetzungen sind Google Chrome und Python 3 (`python3` unter macOS,
`py -3` unter Windows). Unter **Run and Debug** das Profil
**DWD Dashboard (Chrome)** wählen und auf den grünen Startpfeil klicken.
VS Code startet den lokalen Server und öffnet `http://127.0.0.1:8000/` in
Chrome mit verbundenem Debugger. Breakpoints lassen sich direkt in `js/app.js`
setzen. Der Playwright-Browser wird dafür nicht benötigt.

Der rote Stopp-Knopf beendet die Debug-Sitzung. Der Server bleibt für den
nächsten Start aktiv. Zum Beenden in der Befehlspalette
**Tasks: Terminate Task** und dann **DWD Dashboard: Lokalen Server starten**
wählen.

## Automatisierte Tests

Die zentrale Testsuite wird mit folgendem Befehl ausgeführt:

```bash
bash scripts/run-tests.sh
```

Sie führt alle JavaScript-Tests in `tests/*.test.js` und anschließend den
Python-Smoke-Test aus. Voraussetzungen sind Node.js und Python 3; zusätzliche
Pakete werden nicht benötigt. Der Python-Interpreter wird in der Reihenfolge
`python3` → `py` → `python` ermittelt, damit die Suite auch unter Windows
ohne `python3`-Alias läuft.

### Prototyp US-058

Im Repository-Verzeichnis `python -m http.server 8000 --bind 127.0.0.1`
starten und `http://127.0.0.1:8000/us058-prototyp.html` öffnen. Der
eigenständige Prototyp dient zur Sichtprüfung der Zuordnungen und der
Kartenbedienung; er verwendet dieselben lokalen Positionen wie der Filter
des aktuellen Seewetterberichts. Ausgangspunkte und Mittelwerte stehen in
[Issue #27](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues/27).
Die DWD-Referenzkarte wird nicht eingebunden. Der Browser-Smoke-Test
`node scripts/us054-browser-smoke-test.js` prüft auch den Prototyp.

### Testbereiche

| Testdatei                             | Prüft                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------- |
| `web-app-manifest.test.js`            | Manifest-Link, JSON, Start-URL, Standalone-Modus, PNG-Icons samt Bildmaßen und mobile Metadaten einschließlich iOS |
| `boden-refresh-cycle.test.js`         | Veröffentlichungs- und Modelllauf-Zyklen für Bodenwetterkarten             |
| `us015-forecast-maps.test.js`         | Boden-Prognosekarten: DWD-Dateien, Beschriftungen und Reihenfolge          |
| `us030-streckenwetter.test.js`        | Streckenwetter-Parsing, Quellverträge, Karten und responsive Seite         |
| `regional-sea-reports.test.js`        | Regionale DWD-Berichte, Statuslabels, Kartenhorizonte, Seiten, Hintergrundvorladung und Gebietsfilter-Kopfzeile |
| `sea-timeseries-parsing.test.js`      | Parsing und Struktur der DWD-Seewetter-Zeitreihen                          |
| `us054-sea-area-map.test.js` | Koordinatenformate und lokaler Küstendatensatz für die Gebietskarte |
| `seewetter-highlighting.test.js`      | Strukturierung und Windwarnungen, einschließlich Böenstärke 11 mit und ohne Einheit |
| `tide-phase.test.js`                  | Gezeitenphasen-Generator gegen BSH-Referenzdaten und Mondphasen-Zeitpunkte |
| `wetterlage-text-extraction.test.js`  | Extraktion von Wetterlage und vollständigem Vorhersageblock                |
| `wind-weather-rendering.test.js`      | Rendering von Wind- und Wetterwerten in Zeitreihen                         |
| `us026-portrait-grid.test.js`         | CSS-Regeln für Kartenanzahl und Anordnung der Landseite im Portrait        |
| `us027-lightbox-aspect-ratio.test.js` | Proportionale Lightbox-Darstellung und einheitliche Zoom-Skalierung        |
| `us029-upperair-portrait-cards.test.js` | Kartenanzahl und Spaltenlayout der Höhenwetter-Seite im Portrait |
| `us032-service-worker.test.js`        | Service-Worker-Scope, App-Shell-Precache, Karten-Cache, DWD-Datenrouten und Offline-Badge bei SW-Cache-Karten |
| `us033-browser-smoke-test.js`         | Zyklische Carousel-Navigation in Chromium sowie Chromium- und WebKit/iPhone-Profil-Browserprüfung für Seegangskarten, Datenstand, Gebietsauswahl-Button und Offline-Neustart (US-036), Zeitreihen-Scrollhinweise (US-030/037), Pull-to-Refresh mit veraltetem Fallback, kompaktes Gebietsfilterpanel und lesbare Wetterlage-Vorschau (US-050); schwebende, 22-rem-breite Höhenwetter-Legende samt Kartenhintergrund auf Desktop, Smartphone und Tablet (US-056) |
| `us048-page-overview-smoke-test.js`   | Seitenübersicht, Direktnavigation, Mittelmeer-Fallbacks, Sponsors-Link und Linkseitenhinweis in Chromium und WebKit (`npm run test:us048`) |
| `us055-dwd-links-smoke-test.js` | DWD-Vorhersage und Beobachtungen, externe Linkkennzeichnung, Zieladressen sowie Touch-Trefferflächen und Rückkehrzustand in Chromium und WebKit (`npm run test:us055`) |
| `us057-feedback-smoke-test.js` | „Feedback geben“ in Seitenübersicht und Footer, Datenschutz, gemeinsames GitHub-Formular ohne Kategorie, Pflichtfelder, Fokus und responsive Dialogdarstellung in Chromium und WebKit (`npm run test:us057`) |
| `us054-browser-smoke-test.js` | Gebietskarten der fünf Zeitreihenberichte und des aktuellen Seewetterberichts in Chromium und WebKit: Auswahl, Gruppen, Ansichtspeicherung, Offline-Neustart, Kartengrenzen bei Zoom und Verschieben sowie Listen-Fallback (`node scripts/us054-browser-smoke-test.js`) |
| `smoke_nordsee_tide_test.py`          | Smoke-Prüfung des Nordsee-Gezeiten-Markups                                 |
| `dwd-source-format-contracts.test.js` | DWD-Quellformat-Verträge und Regressionen bei geänderten Markern           |

Für US-052 prüft `npm run test:us048` Linkziel, Platzierung, Tastatur,
ausbleibende GitHub-Anfragen vor dem Antippen und die unverändert offene
Seitenübersicht nach dem Öffnen des Links mit simulierter Sponsors-Seite.
Auf einem installierten iPhone und iPad zusätzlich den Wechsel in den
Systembrowser und zurück prüfen, auch offline: Die Seitenübersicht bleibt
offen, die aktive Seite unverändert und die App bedienbar.

Für US-057 simuliert der Browser-Test GitHub und prüft die lokale Vorlage.
GitHub verwendet die Vorlage erst auf dem Standardbranch. Nach dem Merge
beide Einstiege bis zum Formular prüfen: Neben dem Titel ist nur die
Rückmeldung erforderlich. Zum Testen kein öffentliches Issue absenden.

Der Browser-Smoke-Test prüft in Chromium und WebKit auch US-041:
Wiederherstellung anhand eindeutiger Seiten-IDs, Umordnung, Rückfälle,
unverfügbaren Speicher und einen Offline-Neustart über den Service Worker.
Bei verzögertem Laden der App bleibt das Carousel bis zur Wiederherstellung
unsichtbar. Der Nutzer bestätigt zusätzlich bestandene Neustart-Tests auf
physischen Touch- und Desktop-Geräten als installierte App.

Die BSH-Referenzdateien in `tests/` sind Bestandteil der Regressionstests und
sollen bei fachlichen Änderungen nicht stillschweigend ersetzt werden.

Die Hervorhebung einheitenloser Windwerte wird in
`seewetter-highlighting.test.js` und im Browser-Smoke-Test für beide Berichte
geprüft. Die Prüffälle in US-040 im [Backlog](backlog.md) umfassen auch
Wassertemperaturen und Seegang im selben Satz.
Die Tests prüfen außerdem die kompakte Temperaturdarstellung, den
Originalwert für Screenreader und den Fallback bei nicht eindeutig zerlegbaren
Temperaturabschnitten sowie die Aufteilung von Mittelfrist-Vorhersagen in
Tagesabsätze. Die Nordsee-Prüffälle enthalten Windrichtungs- und Verlaufsangaben
sowie das Temperaturgebiet „Mitte“.
Für beide Berichte prüfen die US-040-Tests die kompakte Statuszeile und ihre
Warnzustände; der Browser-Smoke-Test prüft sie bei 393 Pixeln Breite einzeilig
und ohne Verkleinerung der Schrift. Er prüft außerdem die Kartenlegende
(Skizze, Frontsymbole und Farben mit zugänglichen Namen, Zugrichtung,
MEZ/MESZ-Zeitzeile) und
den Glaseffekt der Karten-Buttons einschließlich Kontrast und deckendem
Fallback bei reduzierter Transparenz. Die US-040-Tests prüfen die
MEZ/MESZ-Zeitzeile der Legende zusätzlich an den Umstellungszeitpunkten.
Bei schmalen Viewports und vergrößerter
Schrift prüft er, dass Legende und Daumenkino-Startbutton getrennt und
bedienbar bleiben. Touch-Prüfungen an den Bildschirmrändern stellen sicher,
dass Daumenkino-Buttons keinen Seitenwechsel auslösen.
Auch die Nordatlantik- und Regionalberichte verwenden diese Statuszeile.
Fixture- und Browser-Tests prüfen dort DWD-Ausgabestand, Abrufalter sowie
Offline-, Aktualisierungs- und Speicherwarnungen; reguläre Statuszeilen bleiben
auf schmalen Displays einzeilig und lesbar.
Für die Seite Wetterlage & Seewetter prüfen Chromium und WebKit, dass beide Berichte auch
im Landscape mit und ohne Daumenkino scrollbar erreichbar sind. Sie prüfen
auch den simulierten Offline-Neustart mit gespeicherten Berichten sowie das
Wetterlage-Vorladen beim Start und beim Aufruf der Landseite. Chromium prüft
zusätzlich Touch-Swipes auf der ungezoomten Analyse- und Prognosekarte sowie
das Verschieben der gezoomten Analysekarte ohne Seitenscrollen. Die Prüfung
auf einem physischen Touchgerät bleibt offen.

### DWD-Quellformat-Verträge (US-024)

Mehrere Parser hängen an stabilen Text- und HTML-Markern der DWD-Quellen. Diese
Annahmen werden vor der Implementierung von US-024 als explizite Verträge
dokumentiert und anschließend mit versionierten, anonymisierten Fixtures
abgesichert. Die Tests dürfen keine Live-DWD-Seite benötigen, damit ein
vorübergehender Netz- oder Seitenfehler nicht mit einer Formatänderung
verwechselt wird.

Mindestens abzusichern sind:

- Feed: Abschnitt `Aktuelle Wetterlage`, vollständiger Vorhersageblock und
  Abschlussmarker vor Footer/Copyright.
- Seewetterbericht-HTML: Überschrift `Seewetterbericht für Nord- und Ostsee`,
  Start bei `Aktuelle Wetterlage` und bekannte Endmarker.
- Regionale HTML-Seiten: `Wetterlage:` oder `Wetterlage und -entwicklung:`,
  der Vorhersagebeginn in `caption` oder `summary` sowie `Vorhersagen von`.
- Zeitreihen-HTML: Tabellenzeilen, Gebietszeile mit Position und `WT:`,
  Wochentag, zweistellige Stunde sowie die sieben erwarteten Datenzellen.
- Zeichensatz: Latin-1-Decodierung des OpenData-Feeds einschließlich mindestens
  eines deutschen Sonderzeichens.

Jeder Vertrag soll mindestens einen positiven Fall, den Erhalt des relevanten
Inhalts und einen Negativfall für einen fehlenden oder veränderten Marker
enthalten. Eine Fixture darf nur zusammen mit einer bewussten Parser- oder
Vertragsänderung aktualisiert werden; die Änderung muss im Test und im
Backlog nachvollziehbar bleiben.

Die US-024-Fixtures decken deshalb den Feed-Endmarker `$$`, alle bekannten
HTML-Endmarker, getrennte Nordsee- und Ostsee-Varianten sowie sämtliche
Zeitreihenfelder ab. Die Nordsee-Fixture ergänzt die bestehende Ostsee-Fixture;
die zusätzlichen Varianten sind absichtlich klein gehalten, damit Änderungen
an einzelnen Quellformat-Verträgen im Testdiff eindeutig erkennbar bleiben.

### Streckenwetterbericht Nordatlantik (US-030)

Der DWD-Bericht liefert den Berichtskopf mit Ausgabestand in einer Überschrift,
die Wetterlage vor der Prognosetabelle und den Vorhersagebeginn in deren
`summary`. Die Wetterlage verwendet die gemeinsame Hervorhebung für Wochentage,
Seegebiete und Windwarnungen. „Sturmtief“ und „Sturmzyklone“ sind rot,
„starker Wind“ amber und Gewitterbegriffe violett markiert; sie leiten keine
Windstärke am eigenen Standort ab. Fixture- und Browserprüfungen kontrollieren
Darstellung und unveränderten Text. Die Zeitreihentabellen ordnen die Felder
je Gebiet in dieser Folge an:

| DWD-Quellfeld | Dashboard-Darstellung |
| --- | --- |
| Gebietsname, Position und `WT` in der Gebietszeile | Gebietsüberschrift mit Position und Wassertemperatur |
| Wochentag und UTC-Stunde | Spaltenkopf des Vorhersagezeitpunkts |
| Windrichtung und Windstärke | Eigene, mit `Wind (Bft)` beschriftete Windzeile |
| Böen | Separate, mit `Böen (Bft)` beschriftete Böenzeile; verhindert, dass Wind- und Böenwerte in einer schmalen Zelle zusammengedrängt werden |
| Signifikante Wellenhöhe | Wellenzeile in Metern |
| Wetterangabe | Wetterzeile mit den bestehenden Wetterzeichen |

Die Feldfolge wird mit einer versionierten, anonymisierten DWD-HTML-Fixture
abgesichert. Der Regressionstest prüft zusätzlich vollständigen Berichtskopf,
Ausgabestand, Wetterlage und dynamischen Vorhersagebeginn. Ein Fall mit hohen
Wind- und Böenwerten prüft, dass die beiden Werte in der Nordatlantik-Tabelle
getrennt und beschriftet bleiben. Für schmale Viewports hat die Tabelle eine
sichtbare Seitwärts-Scrollhilfe. Die vorhandenen Nord-/Ostsee-Zeitreihen behalten
ihr bisheriges Rendering. Die Tests benötigen keine Live-DWD-Verbindung.
Die Zeitmarkierung hebt den letzten bereits gültigen DWD-Zeitpunkt hervor,
berechnet diesen in UTC aus dem Berichtsbeginn und den Tabellenzeitpunkten und
aktualisiert die Spalte minütlich ohne neuen Netzwerkabruf. Regressionstests
prüfen den Spaltenwechsel am Zeitstempel sowie die Kompatibilität mit älteren
gespeicherten Berichten. Die linke Tabellenzelle mit Gebiet und Positionsdaten
bleibt beim horizontalen Scrollen fixiert; die beschriftenden Messzeilen bleiben
ebenfalls links sichtbar.
Ein Regressionstest prüft zusätzlich, dass die minütliche Aktualisierung die
leere linke Kopfzelle überspringt und den Zeitkopf mit der passenden Datenzelle
markiert. Auf der Nordatlantik-Seite scrollt die Zeitreihe innerhalb der
verfügbaren Höhe in beide Richtungen; Karten und Berichtskopf mit Wetterlage
bleiben dabei sichtbar, und die Zeitspaltenüberschriften bleiben beim vertikalen
Tabellenscrollen am oberen Rand stehen. Touch- und Randklicks in der Tabelle
lösen keine Carousel-Navigation aus. Kartenvorhersagehorizonte werden anhand
ihrer nominalen Stundenwerte ab dem dynamischen Berichtsbeginn den passenden
Zeitspalten zugeordnet. Karten- und Spaltenmarker verwenden Text und dezente
Akzentfarben; die zugeordneten Spalten sind über ihre gesamte Höhe dezent
hervorgehoben. Zusätzliche Erläuterungs- und Scrollhinweise beanspruchen keinen
vertikalen Platz im Bericht.

### Regionale Seegangsvorhersagen (US-031)

Nordsee und Ostsee verwenden in ihren DWD-Zeitreihenseiten ein `caption` für
den Vorhersagebeginn und „Wetterlage und -entwicklung“; die Mittelmeerprodukte
verwenden ein `summary` und „Wetterlage“. Der gemeinsame Parser deckt beide
Quellvarianten ab und übernimmt je Gebiet Windrichtung, Wind, Böen,
signifikante Wellenhöhe und Wetter aus der gemeinsamen Tabellenspaltenfolge.
Die Test-Fixtures enthalten keine aktuellen Vorhersagetexte.

Der Regressionstest prüft die vier neuen Seiten mit den Kartenhorizonten
+00/+24/+48/+72h, die Zuordnung vorhandener UTC-Spalten zu diesen Horizonten,
Ausgabestände und Forecast-Starts. Zusätzlich bleiben die bisherigen
Kartenbereiche erhalten. Der Service-Worker-Test (US-032) stellt sicher, dass
die vier regionalen Berichtsabrufe nicht aus dem Service-Worker-Cache bedient
werden und `cache: no-cache` für Karten bis zum Netzabruf durchgereicht wird.
Der Regionaltest prüft außerdem alle vier Berichtsvorladungen, die 16 stabilen
Karten-URLs, die Zeitfensterbegrenzung und Fehler ohne erfolgreiches
Fenster-Merkmal. Die Tests laufen ohne Live-DWD-Verbindung.

Manuell wurde die Cloudflare-Preview geprüft: Nach einer simulierten
Aktualisierung im UTC-19-Zeitfenster lagen alle vier Berichte lokal und alle
16 Regionalkarten im Karten-Cache. Ein Offline-Kaltstart zeigte auf Desktop
(mobiler Viewport) und auf einem physischen iOS-Gerät alle vier Seiten mit
Karten, Zeitreihe, gespeichertem Ausgabestand und Offline-Status. Eine
Android-Prüfung war für US-031 nicht erforderlich.

### Live-Smoke-Test als Frühwarnsystem

Der optionale Live-Test ruft die aktuell konfigurierten DWD-Quellen ab und
prüft HTTP-Erreichbarkeit, Antwortgröße und die wichtigsten Quellformatmarker.
Für die Boden-Prognosekarten prüft er zusätzlich den Bildtyp und die PNG-Signatur
der erwarteten +60h- und +84h-Karten sowie der vier Nordatlantik-Karten und
des Streckenwetterberichts:

```bash
node scripts/live-dwd-smoke-test.js
```

Der Standardlauf meldet Abweichungen, ohne den Aufruf als Fehler zu beenden.
Für einen automatisierten Überwachungsjob beendet `--strict` den Prozess mit
Exit-Code 1, sobald eine Quelle nicht erreichbar ist oder ein Marker fehlt:

```bash
node scripts/live-dwd-smoke-test.js --strict
```

Der Test darf niemals automatisch Fixtures aktualisieren. Eine gemeldete
Abweichung wird zunächst als Netzwerk-/Verfügbarkeitsproblem oder als echte
Quellformatänderung bewertet. Erst danach werden Parseränderung, Fixture und
Regressionstest bewusst als separate Änderung eingeplant.

Beim ersten Lauf am 24.08.2026 waren die regionalen Nordsee- und Ostseequellen
erreichbar. Der maritime Feed wich jedoch vom lokalen Vertrag ab und lieferte
unter anderem `FQDL50`, `Wetterlage:` und den Abschlussmarker `=` statt der
bisher erwarteten Struktur. Der Live-Test prüft für diesen Feed deshalb den
technischen Rahmen zwischen `0x01` und `0x03` sowie den enthaltenen Textinhalt,
statt veraltete Footer-Marker zu verlangen. Die lokalen Regressionstests
bleiben unverändert maßgeblich.

## Tests nach Änderungen

Nach einer kleinen Codeänderung:

1. den fokussierten Test des betroffenen Bereichs ausführen,
2. anschließend `bash scripts/run-tests.sh` ausführen,
3. mit `git diff --check` Formatfehler prüfen,
4. bei UI- oder Interaktionsänderungen manuell im Browser testen.

Beispiele für fokussierte Tests:

```bash
node tests/tide-phase.test.js
node tests/sea-timeseries-parsing.test.js
node tests/wetterlage-text-extraction.test.js
npm run test:us033
python3 tests/smoke_nordsee_tide_test.py
```

Der Browser-Smoke-Test benötigt neben Playwright die Browser Chromium und
WebKit; lokal lassen sie sich mit `npx playwright install chromium webkit`
installieren. WebKit mit dem iPhone-Profil automatisiert relevante mobile
Abläufe einschließlich Pull-to-Refresh, fehlgeschlagener Aktualisierung mit
veraltetem Fallback und Offline-Neustart. Die Pull-Geste wird als Touch-Event
synthetisch ausgelöst und prüft den App-Code, nicht iOS-Safari-Überscrollen oder
andere native iOS-Funktionen; diese bleiben am physischen Gerät zu prüfen.
Der Test öffnet außerdem eine lange regionale Wetterlage im Portrait und prüft,
dass sie bei normaler Schriftgröße auf maximal acht Zeilen (bei Bedarf weniger)
gekürzt wird und Gebiete-Button sowie mindestens 32 px der Zeitreihe sichtbar
bleiben. Die Zeile „Weiterlesen“ reagiert auf Tippen, Tastatur und Hochwischen;
Wischen über dem Text oder quer auf der Zeile klappt nichts auf. Die Geste
wird in Chromium als Browser-Touch und in WebKit synthetisch geprüft.
Kurze Texte zeigen keine Aufklappzeile; Landscape und ein Seitenwechsel
setzen den Zustand zurück.

Die Nordatlantik-Gruppenauswahl (US-042) wird in beiden Browsern bei 1200 und
320 px geprüft: alle sechs Zuordnungen, Sammelaktionen per Tastatur/Touch,
Teil-Auswahl, Schutz der letzten Auswahl, Einzelauswahl, „Nur dieses“,
„Alle anzeigen“, Fokus und Scrollposition bei Berichtsaktualisierung,
fehlende/neue Gebiete sowie Speicherung, Seitenwechsel und Offline-Neustart.
Für die vier regionalen Berichte (US-043 bis US-046) prüft derselbe Lauf
alle 22 Gruppenzuordnungen mit 51 Berichtseinträgen, getrennte Auswahlen
(auch bei Skagerrak), Aktualisierung bei geöffnetem Menü, Rückfall bei
weggefallener Auswahl, Speicherfehler und Offline-Neustart. Die Tests laufen
auf Chromium bei 1200 px und auf WebKit mit Touch bei 320 px. Für das
Ostmittelmeer enthalten die Testberichte auch fehlende und ungültige
Referenzpositionen. Für den aktuellen Bericht auf Wetterlage &
Seewetter (US-047) prüft derselbe Lauf die Gruppen „Nordsee“, „Ostsee“ und
„Weitere Seegebiete“, das Beispiel mit Teil-Auswahl, Schutz der letzten
Auswahl bei einer Einergruppe, unveränderten Mittelfristbericht, Karten und
Zeitreihen-Auswahlen sowie Außentipp, Escape, Speicherung, Offline-Neustart,
neue und weggefallene Gebiete und Speicherfehler. Ein fokussierter Lauf ist mit
`node scripts/us033-browser-smoke-test.js --groups-only` möglich.
Der Offline-Fall nutzt den Berichtscache mit simuliertem `navigator.onLine`;
Service-Worker- und physische Geräteprüfungen ersetzt er nicht.

## Manuelle UI-Prüfung

### Gruppenauswahl in den Seewetterberichten (US-042 bis US-047)

- [ ] Auf Desktop und physischem Touchgerät lassen sich Sammelgruppen und
  Einzelgebiete gezielt auswählen, ohne die Carousel-Seite zu wechseln.
- [ ] Teil-Auswahl, deaktivierte letzte Gruppe und Hinweis sind verständlich;
  die langen Gruppennamen bleiben auf schmalen Displays lesbar.
- [ ] Nach Schließen und erneutem Öffnen der installierten App bleibt die
  Auswahl auch offline erhalten.
- [ ] Skagerrak nur in der Ostsee ausblenden: In der Nordsee bleibt es
  sichtbar. Im westlichen Mittelmeer die Balearen und im östlichen Mittelmeer
  die Adria unabhängig auswählen.
- [ ] Auf Wetterlage & Seewetter „Nordsee“ oder „Ostsee“ im aktuellen
  Bericht umschalten: Mittelfristbericht, Karten und die Auswahl der
  regionalen Zeitreihen bleiben unverändert.

### Navigation

- [ ] ArrowLeft und ArrowRight wechseln die Dashboard-Seiten.
- [ ] Navigation ist an den Seitenrändern zyklisch.
- [ ] Horizontaler Swipe und Edge-Tap funktionieren.
- [ ] Lightbox-Navigation bleibt von der Seitennavigation getrennt.

### Lightbox und Overlays

- [ ] Karte öffnet die Lightbox per Klick oder Tap.
- [ ] Zoom per Pinch, Mausrad oder Double-Tap funktioniert.
- [ ] Pan mit elastischem Snap-Back funktioniert.
- [ ] Peek-Nachbarbilder bleiben sichtbar.
- [ ] Wetterlage erscheint nur bei der relevanten Bodenwetterkarte.
- [ ] Nordsee- und Ostsee-Zeitreihen erscheinen auf der jeweiligen Regionalseite.
- [ ] Die Gezeitenphase erscheint nur in der Nordsee-Zeitreihe.
- [ ] Zeitreihen sind scrollbar und initial eingeklappt, wo vorgesehen.
- [x] Bodenluftdruckkarte bleibt in Portrait und Landscape proportional; Zoom
      und Pan funktionieren auf iPhones, iPads und Android-Geräten.
- [x] Lightbox-Navigation, Peek, Schließen und Zoom-/Pan-Gesten weiterer Karten
      wurden auf Mobilgeräten manuell geprüft.

### Responsive Safe Area (US-025, historische Lightbox-Prüfung)

- [x] Nordsee-Zeitreihe auf dem iPhone 17e in beiden Landscape-Ausrichtungen
      prüfen.
- [x] Ausgeklapptes Inhaltsfenster nutzt den verfügbaren vertikalen Raum und
      bleibt scrollbar.
- [x] Portrait-/Landscape-Wechsel erzeugt keinen Überlauf oder abgeschnittenen
      Inhalt.
- [x] iPad in Portrait und Landscape ohne Layout-Regression prüfen.
- [x] Offline-Karten und letzter Kartenstand bleiben nach Orientierungswechsel
      verfügbar.

### Landseiten-Grid (US-026)

- [x] iPhone in Portrait zeigt die sechs vorgesehenen Landseitenkarten.
- [x] Die beiden Europa-+36h-Karten stehen im Portrait im rechten Rasterbereich
      untereinander.
- [x] Wechsel zu Landscape und zurück aktualisiert die Darstellung ohne Reload:
      zehn Karten im Landscape, sechs im Portrait.
- [x] Sichtbare Karten bleiben vollständig und ohne horizontalen Seitenüberlauf.

### Lightbox-Bildproportionen (US-027)

- [x] iPhones, iPads und Android-Geräte in Portrait und Landscape manuell prüfen.
- [x] Zoom und Pan bewahren das Bildseitenverhältnis und funktionieren
      erwartungsgemäß.
- [x] Lightbox-Navigation und weitere Karten bleiben funktionsfähig.

### Seewetter-Karten im Portrait (US-028, historische Prüfung der entfernten Seite)

- [x] Auf iPads, iPhones und Android-Geräten sind in jeder Seewetter-Zeile im
      Portrait nur die ersten beiden Karten sichtbar.
- [x] Im Landscape sind wieder alle vier Karten je Zeile sichtbar.
- [x] Portrait-/Landscape-Wechsel aktualisiert die Darstellung ohne Reload;
      andere Dashboard-Seiten bleiben unverändert.
- [x] Manuelle Prüfungen auf iPads, iPhones und Android-Geräten in Portrait und
      Landscape waren erfolgreich.

### Höhenwetter-Karten im Portrait (US-029)

- [x] Auf iPads, iPhones und Android-Geräten sind in jeder Höhenwetter-Zeile im
      Portrait nur die ersten beiden Karten sichtbar.
- [x] Im Landscape sind wieder alle vier Karten je Zeile sichtbar.
- [x] Portrait-/Landscape-Wechsel aktualisiert die Darstellung ohne Reload;
      andere Dashboard-Seiten bleiben unverändert.
- [x] Manuelle Prüfungen auf iPads, iPhones und Android-Geräten in Portrait und
      Landscape waren erfolgreich.

### Offline und Aktualisierung

- [ ] Nach einem Online-Aufruf kontrolliert der Service Worker die Seite
      (Scope `/`); der frühere Scope `/js/` ist nicht mehr registriert (US-032).
- [ ] Nach einem Online-Aufruf startet das Dashboard offline neu; zuvor
      geladene Karten erscheinen mit Offline-Badge, nie geladene Karten mit
      Fehler-Badge (US-032).
- [ ] Gecachte Karten bleiben offline sichtbar.
- [ ] Der gecachte Seewettertext bleibt offline verfügbar.
- [ ] Offline- und Veraltet-Hinweise sind verständlich.
- [ ] Pull-to-Refresh ist nur im vorgesehenen Seiten- und Startzustand aktiv.
- [ ] Refreshes erfolgen nicht unnötig zwischen DWD-Veröffentlichungsfenstern.

### Darstellung und Accessibility

- [ ] Helles und dunkles Systemtheme werden korrekt übernommen.
- [ ] Keine sichtbare Topbar oder Thumbbar erscheint.
- [ ] Karten-Badges bleiben lesbar.
- [ ] Tastaturbedienung und `ESC` zum Schließen funktionieren.
- [ ] `aria-label`- und `alt`-Texte bleiben vorhanden.
- [ ] Der Button „Gebiete auswählen“ ist vom Wetterlage-Disclosure
      unterscheidbar; Escape schließt das Auswahlpanel und stellt den Fokus
      auf den Button zurück.
- [ ] Bei geöffnetem Gebietsfilter auf „Daumenkino“ oder an den Seitenrand
      tippen: Der erste Tipp schließt nur den Filter. Die Auswahl bleibt
      erhalten; erst ein weiterer Tipp bedient das Ziel.
- [ ] Im Gebietsfilter stehen Überschrift und „Alle anzeigen“ in einer
      Kopfzeile; der Button ist auf Desktop und Touch rechtsbündig. Bei
      schmalen Viewports bleiben Überschrift und Button ohne Überlappung lesbar.

## CI und Git-Hooks

Die Höhenwetter-Legende lässt sich gezielt mit
`node scripts/us033-browser-smoke-test.js --upperair-only` prüfen.
Der Test läuft auch im regulären Browser-Smoke-Test in Chromium und WebKit
und prüft Desktop, Smartphone und Tablet in Hoch-/Querformat: Druckebenen
und zugängliche Skizzen, „Legende“ direkt links neben der Seitenauswahl,
unveränderte Carousel-Breite, Tastatur-/Touch-Isolation, Escape/Fokusrückgabe,
scrollbaren Inhalt über den Karten, Hell-/Dunkelmodus, reduzierte
Transparenz sowie erneutes Öffnen nach Offline-Neuladen mit Service Worker.
Die responsive Darstellung und Touch-Bedienung wurden am 15.12.2026 auf
physischem iPhone und iPad abgenommen.
Fachliche Quellen und der visuelle DWD-Kartenabgleich stehen in US-056.

`npm run test:us033` prüft zusätzlich das Daumenkino der regionalen und der
Nordatlantik-Seegangskarten in Chromium und WebKit: Start und Umlauf, automatisches
Crossfade, Pause, manuellen Wechsel, Horizont und Harvey Ball, reduzierte
Bewegung, Wetterlage sowie Rückkehr zur Viererkartenansicht. Die Prüfung deckt
auch den Wechsel zwischen Hoch- und Querformat ab.

GitHub Actions führt die Testsuite bei Pushes auf allen Branches und bei Pull
Requests nach `main` aus:
[.github/workflows/tests.yml](../.github/workflows/tests.yml).

Cloudflare Pages verwaltet Production- und Preview-Deployments über die
konfigurierte Git-Integration. Der GitHub-Actions-Workflow führt ausschließlich
Tests aus; `workflow_dispatch` startet diese Tests manuell und löst keinen
Deploy aus. Die Cloudflare-Git-Integration veröffentlicht die Projektdateien
gemäß ihrer Build- und Branch-Konfiguration. Die Service-Worker-Cache-Version
wird mit dem Release angehoben, damit installierte App-Shells die neuen Assets
übernehmen.

Bei Änderungen am [Web App Manifest](../manifest.webmanifest) auf der
Cloudflare-Preview in den Entwicklertools prüfen: `/manifest.webmanifest`
liefert HTTP 200 und `application/manifest+json`, kein HTML. Unter
„Application → Manifest“ müssen Name, Start-URL und beide Icons ohne
Parser- oder MIME-Fehler erscheinen. Beide Icon-URLs müssen HTTP 200 und
`image/png` liefern.

Optional können die versionierten Hooks aktiviert werden:

```bash
bash scripts/setup-git-hooks.sh
```

Danach laufen die Tests automatisch vor `commit` und `push`. Ein fehlschlagender
Test bricht den jeweiligen Git-Schritt ab.

## Grenzen der Tests

Die automatisierten Tests prüfen Parsing, Zeitlogik, Rendering-Markup und
Regressionen. Sie ersetzen keine vollständige Browserprüfung von Touch-Gesten,
Layout, Offline-Wechseln und Lightbox-Interaktionen.

Die Wind-gegen-Strom-Erkennung (US-006) ist nicht implementiert und daher nicht
Bestandteil der Testsuite.
