# Tests und Qualitätssicherung

## Schnellstart: Was muss ich prüfen?

Wähle den Weg, der zu deiner Änderung passt. Führe die Befehle im
Hauptordner des Projekts (`dwd-dashboard/`) aus, dort, wo `package.json`
und der Ordner `scripts/` liegen – nicht in `docs/` oder `tests/`.
Einen fokussierten Test findest du unter
[Testbereiche](#testbereiche) oder bei den [Browser-Smoke-Tests](#browser-smoke-tests).

```mermaid
flowchart TD
    accTitle: Prüfabfolge nach Art der Änderung
    accDescr: Bei Textänderungen Quellen, Links und Diff prüfen. Bei Verhaltensänderungen zuerst den fokussierten Test, dann Basissuite und Diff-Prüfung ausführen. Zutreffende Zusatzprüfungen ergänzen und den Prüfstand festhalten.
    A{"Was hast du geändert?"}
    A -->|Nur Text| B["Quellen, Links und Diff prüfen"]
    A -->|Verhalten| C["Fokussierten Test ausführen"]
    C --> D["npm test und git diff --check ausführen"]
    D --> E{"Trifft eine Zusatzprüfung aus der Tabelle zu?"}
    E -->|Ja| F["Alle zutreffenden Zusatzprüfungen ausführen"]
    E -->|Nein| G["Ergebnisse und offene Prüfungen festhalten"]
    F --> G
    B --> G
```

Bei reinen Textänderungen prüfst du Quellen und Links sowie den Diff mit
`git diff --check`. App-Tests sind dafür nicht nötig. Für Verhaltensänderungen
zeigt die Tabelle, was **zusätzlich** zum fokussierten Test und zur Basissuite
dazukommt.

| Änderung | Zusatzprüfung |
| --- | --- |
| UI, Navigation oder Gesten | Passenden Browser-Smoke-Test wählen und die Änderung auf den vereinbarten Geräten prüfen. |
| Offline oder Service Worker | Passenden Browser-Smoke-Test und den manuellen [Offline-Ablauf](#offline-cache-und-refresh) nutzen. |
| Web-App-Manifest | Auf der Cloudflare-Preview den [Manifest-Ablauf](#web-app-manifest) durchgehen. |

Deckt derselbe Browser-Smoke mehrere Prüfpunkte ab, reicht ein Lauf.

Bei Verdacht auf eine geänderte DWD-Quelle hilft der
[DWD-Live-Smoke-Test](#dwd-live-smoke-test), auch ohne eigene Codeänderung.

**Beispiel Pull-to-Refresh:** Starte mit
`node scripts/us033-browser-smoke-test.js`. Der Lauf prüft, ob die App auf
die Geste reagiert und bei einem fehlgeschlagenen Abruf gespeicherte Daten
anzeigt. Auf einem echten iPhone prüfst du, ob die Geste nur in den vorgesehenen
Ansichten und Zuständen auslöst und sich mit Safari-Überscrollen verträgt.

**Basissuite:** Mit `npm test` oder `bash scripts/run-tests.sh` startest du
alle `tests/*.test.js` und danach den Python-Smoke-Test für das
Nordsee-Gezeiten-Markup. Bash, Node.js und Python 3 genügen; du brauchst
keine zusätzlichen npm-Pakete oder Browser. Der Runner sucht Python in
der Reihenfolge `python3` → `py` → `python`.

## Testbereiche

In [`tests/`](../tests/) findest du den passenden Einstieg für deinen Bereich.
Du kannst jeden JavaScript-Test einzeln starten, zum Beispiel mit
`node tests/sea-timeseries-parsing.test.js`.

| Bereich | Fokussierte Tests in `tests/` |
| --- | --- |
| DWD-Quellverträge und Textextraktion | `dwd-source-format-contracts.test.js`, `wetterlage-text-extraction.test.js` |
| Seewetter, Zeitreihen und Winddarstellung | `sea-timeseries-parsing.test.js`, `regional-sea-reports.test.js`, `us030-streckenwetter.test.js`, `seewetter-highlighting.test.js`, `wind-weather-rendering.test.js`, `us040-boden-seewetter.test.js` |
| Wassertemperatur-Klimavergleich | `water-temperature-climate.test.js`; ergänzend `python3 tests/water-temperature-climate-generation.py` mit den optionalen Python-Abhängigkeiten aus der [Architektur](Gesamtarchitektur.md#klimavergleich-der-wassertemperatur) |
| DWD-Veröffentlichungszyklen und Prognosekarten | `boden-refresh-cycle.test.js`, `us015-forecast-maps.test.js` |
| Kartendarstellung, Zoom und Gebietskarte | `us026-portrait-grid.test.js`, `us027-lightbox-aspect-ratio.test.js`, `us029-upperair-portrait-cards.test.js`, `us033-inline-regional-sea-zoom.test.js`, `us054-sea-area-map.test.js` |
| Gezeiten und Nordsee-Markup | `tide-phase.test.js`; ergänzend `python3 tests/smoke_nordsee_tide_test.py` |
| App-Shell, Cache und Installationsmetadaten | `us032-service-worker.test.js`, `web-app-manifest.test.js` |

**DWD-Fixtures:** Mit versionierten Beispieldaten kannst du Parser unabhängig
von der Live-Quelle prüfen: Bleiben Felder und relevante Inhalte vollständig
erhalten? Was passiert, wenn sich Marker ändern oder fehlen? Achte je nach
Quelle auf Abschnitts- und Endmarker, regionale `caption`-/`summary`-Varianten,
Zeitreihenspalten und Latin-1-Decodierung. Aktualisiere DWD-Fixtures nur
zusammen mit einer bewussten Parser- oder Vertragsänderung und mache Änderungen
an BSH-Referenzdateien nachvollziehbar.

## Browser-Smoke-Tests

Für den ersten Lauf führst du `npm ci` und
`npx playwright install chromium webkit` aus. Wähle dann den Lauf, der zu
deiner Änderung passt. Die Läufe verwenden Chromium und Playwright-WebKit;
einzelne Prüffälle können auf eine Engine beschränkt sein.

| Bereich | Befehl | Eigener Schritt in GitHub Actions |
| --- | --- | --- |
| Carousel, Fokus, Inline-Zoom, Gebietsfilter, Seewetterzeichen und -legende, Gewitterwarnung und Gezeitenfarben, Höhenwetter-Legende, mobile Berichte und Offline-Wiederherstellung | `node scripts/us033-browser-smoke-test.js` | Ja |
| Kartenbasierte Gebietsauswahl und Klimaanzeige der Zeitreihenberichte, aktueller Seewetterbericht und US-058-Prototyp | `node scripts/us054-browser-smoke-test.js` | Ja |
| Daumenkino, Safe Areas und Wetterlage-/Seewetter-Layout | `node scripts/sea-map-playback-smoke-test.js` | Ja |
| Lightbox-Tastaturbedienung, modale Semantik und Fokusführung | `npm run test:us088` | Ja |
| Seitenübersicht, Direktnavigation und Sponsors-Link | `npm run test:us048` | Nein |
| Externe DWD-Links und Rückkehrzustand | `npm run test:us055` | Nein |
| Beide Feedback-Einstiege, Dialog und lokale GitHub-Vorlage | `npm run test:us057` | Nein |

`npm run test:us033` bündelt den ersten Lauf und den Daumenkino-/Layout-Lauf,
aber nicht den Gebietskarten-Smoke. Für eine engere Prüfung:

```bash
node scripts/us033-browser-smoke-test.js --groups-only
node scripts/us033-browser-smoke-test.js --upperair-only
node scripts/us033-browser-smoke-test.js --colors-only
node scripts/us033-browser-smoke-test.js --weather-legend-only
node scripts/sea-map-playback-smoke-test.js --boden-seewetter-only
```

**Was die Simulation abdeckt:** Im Playwright-iPhone-Profil kannst du mit
simulierten Gesten die App-Logik prüfen. Für natives Safari-Verhalten wie
Überscrollen brauchst du ein echtes iPhone. Mit simuliertem
`navigator.onLine` prüfst du den App-Fallback, aber weder den Service Worker
noch den Kaltstart einer installierten App.

Der Gebietskarten-Smoke prüft die Klimaanzeige zusätzlich mit Tastatur und
simuliertem Touch, auf schmalem Bildschirm mit größerer Schrift sowie nach
Offline-Neuladen aus dem Service Worker. Die Prüfung auf echten Geräten und
mit Screenreader ersetzt er nicht.

## Manuelle UI-Prüfung

Du musst nicht die ganze Liste abarbeiten: Wähle die betroffenen Bereiche.
Welche Geräte, Eingabemethoden und Abnahmen dazugehören, vereinbarst du im
Issue. Die [Copilot-Checkliste](copilot-checklist.md) hilft bei der Auswahl.
Halte fest, was du geprüft hast und was zum Beispiel am echten Gerät noch
offen ist.

| Bei Änderungen an … | Manuell prüfen |
| --- | --- |
| Navigation, Zoom, Lightbox oder Daumenkino | Auf Desktop und physischem Touchgerät: Tastatur, Swipe, Randtipp sowie betroffene Zoom- und Pan-Gesten. Gesten in Karte oder Overlay dürfen nicht versehentlich die Carousel-Seite wechseln. |
| Gebietsauswahl oder Dialogen | Einzel- und Sammelauswahl, Schutz der letzten Auswahl, getrennte Auswahlen je Bericht sowie verständliche Teil-Auswahl. Außentipp oder Escape schließt zuerst das Panel; Tastaturfokus kehrt zum Auslöser zurück. |
| Layout oder Zugänglichkeit | Schmale Ansicht, Hoch-/Querformat und Safe Areas; Lesbarkeit bei größerer Schrift, Hell-/Dunkelmodus und reduzierte Transparenz bzw. Bewegung, soweit betroffen. Tastatur, Fokus und bei betroffenen Ansagen Screenreader prüfen. |
| Sponsors-Link | Auf installiertem iPhone und iPad den Wechsel in den Systembrowser und zurück prüfen, auch offline. Seitenübersicht und aktive Seite bleiben unverändert, die App bleibt bedienbar. |
| Feedback-Vorlage | Der Browser-Smoke simuliert GitHub. Nach dem Merge auf den Standardbranch beide Einstiege bis zum echten GitHub-Formular prüfen: Neben dem Titel ist nur die Rückmeldung erforderlich. Kein öffentliches Test-Issue absenden. |

### Seewetterzeichen und Legende mit festen Beispieldaten

`node scripts/us033-browser-smoke-test.js --weather-legend-preview` starten und
`http://127.0.0.1:4173/weather-legend-preview` öffnen. Für ein echtes iPhone im
gleichen Netzwerk `US033_TEST_HOST` auf die LAN-Adresse des Rechners setzen
und diese Adresse statt `127.0.0.1` öffnen. Auf einer der fünf Seewetterseiten
stehen die beiden Beispielreihen in „Beispielgebiet 1“ und „Beispielgebiet 2“
unter den Uhrzeiten 00–20 UTC. Die Zeitreihe verwendet dort keinen Live-Bericht.

Für die Cloudflare-Abnahme kann `--export-weather-legend-preview` statt
`--weather-legend-preview` die statische Abnahmeseite ausgeben. Die erzeugte
Datei `weather-legend-preview.html` gehört ausschließlich auf einen separaten
Preview-Branch und wird nicht in den Feature- oder Produktionsbranch übernommen.

In Hell und Dunkel erst die Wetterzeichen ohne Legende lesen, dann die Legende
auf dem Desktop per Tastatur und am iPhone per Touch in Hoch- und Querformat
bedienen. Im breiten Layout sollen Zeitreihe und Legende gleichzeitig lesbar
sein; im niedrigen Layout bis zur Westwind-Erklärung scrollen. Alle drei
Schließwege, die Rückkehr des Fokus nach Escape und beide Scrollachsen der
Zeitreihe prüfen. Mit VoiceOver am iPhone insbesondere „Keine Wetterangabe“
und „Kein Datensatz“ unterscheiden. Nebel- und Gewitterwarnung auf ihre
Lesbarkeit nebeneinander prüfen.

Für wechselnden Wind in „Beispielgebiet 1“ `VAR 3` (04 UTC), `VAR 8` mit
Sturmwarnung (08 UTC) und `VAR` ohne Stärke (20 UTC) prüfen. Bei 12 und 16 UTC
steht jeweils der Ersatzpunkt für eine fehlende bzw. unbekannte Richtung.
In Hell und Dunkel müssen Kürzel und Stärke zusammen in die Zelle passen.
In der Legende unter Westwind prüfen: `VAR` links in der Symbolspalte,
„Windrichtung wechselnd.“ rechts in der Erklärungsspalte.
Mit VoiceOver z. B. bei 04 UTC „Windrichtung wechselnd, 3 Beaufort“ prüfen.

### Offline, Cache und Refresh

1. Die App online öffnen und die betroffenen Karten und Berichte vorladen.
   Mindestens einen betroffenen Inhalt für die Fallback-Prüfung ungeladen lassen.
2. Die App vollständig schließen, die Netzwerkverbindung trennen und die App
   offline neu öffnen.
3. Gespeicherte Karten und Berichte, Offline-/Veraltet-Hinweise und den
   Fallback für den nicht geladenen Inhalt prüfen.

Bei Service-Worker-Änderungen zusätzlich den Scope (`/` statt `/js/`), den
Wechsel auf die neue App-Shell und den Erhalt gespeicherter Karten prüfen.
Bei Änderungen an Pull-to-Refresh die Geste am physischen Gerät ausführen.

### Web-App-Manifest

1. In der Cloudflare-Preview `/manifest.webmanifest` prüfen: HTTP 200 und
   `application/manifest+json`, kein HTML.
2. In den Entwicklertools unter „Application → Manifest“ Name, Start-URL
   und beide Icons auf korrekte Darstellung und Parser-/MIME-Fehler prüfen.
3. Beide Icon-URLs prüfen: HTTP 200 und `image/png`.

## DWD-Live-Smoke-Test

Vermutest du eine Änderung an einer DWD-Quelle? Dann hilft dir dieser
optionale Diagnoselauf auch ohne Codeänderung.

```bash
node scripts/live-dwd-smoke-test.js
node scripts/live-dwd-smoke-test.js --strict
```

Der Test prüft Erreichbarkeit, Antwortgröße, Formatmarker und Bildsignaturen
der konfigurierten Quellen. Der Standardlauf meldet Abweichungen; mit `--strict`
endet er bei einer Abweichung mit Exit-Code 1. Kläre zuerst, ob die Quelle
vorübergehend gestört ist oder sich ihr Format geändert hat. Sichere bestätigte
Formatänderungen mit einem lokalen Regressionstest und einer Fixture ab;
der Live-Test ändert keine Fixtures.

## Lokal in VS Code debuggen

Mit Google Chrome und Python 3 kannst du unter **Run and Debug** direkt das
Profil **DWD Dashboard (Chrome)** starten. Der Server-Task nutzt `python3`,
unter Windows `py -3`. Das Profil öffnet `http://127.0.0.1:8000/` mit
verbundenem Debugger, sodass du ohne Playwright Breakpoints in `js/app.js`
setzen kannst. Der Server bleibt nach der Debug-Sitzung aktiv. Wenn du ihn
nicht mehr brauchst, wähle **Tasks: Terminate Task → DWD Dashboard: Lokalen
Server starten**.

Für die Sichtprüfung des US-058-Prototyps
`python3 -m http.server 8000 --bind 127.0.0.1` ausführen und
`http://127.0.0.1:8000/us058-prototyp.html` öffnen.
Die lokalen Referenzpositionen sind in
[Issue #27](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues/27) dokumentiert.

## CI und Git-Hooks

[GitHub Actions](../.github/workflows/tests.yml) startet bei Pushes auf allen
Branches, bei Pull Requests nach `main` und manuell über `workflow_dispatch`
die Basissuite und drei [Browser-Smoke-Tests](#browser-smoke-tests).
Dabei schaut die CI auf drei Ebenen:

- **Stimmen Daten und Berechnungen?** Mit lokalen Beispieldaten prüfen die
  Tests, ob das Dashboard die DWD-Berichte richtig liest, Vorhersagen zeitlich
  zuordnet und Gezeitenphasen berechnet – auch wenn der DWD gerade nicht
  erreichbar ist.
- **Greifen die Teile der App ineinander?** Die Tests prüfen unter anderem
  das erzeugte HTML, das Web-App-Manifest und das Zusammenspiel von
  Service Worker und Cache. Ein Python-Test prüft zusätzlich die
  Gezeitenanzeige im Nordsee-HTML.
- **Funktionieren wichtige Abläufe im Browser?** In Chromium und WebKit
  spielt Playwright ausgewählte Abläufe durch: etwa zwischen Seiten wechseln,
  ein Seegebiet auswählen, das Daumenkino bedienen oder die App aus einem
  gespeicherten Zustand offline wieder öffnen.

**Was dir ein grüner Lauf sagt:** Die automatisierten Prüfungen dieses
Workflows sind bestanden. Die separaten Browser-Läufe für Seitenübersicht,
DWD-Links und Feedback sowie der [DWD-Live-Smoke-Test](#dwd-live-smoke-test)
gehören nicht dazu. Die Abnahme deiner Änderung bleibt ein eigener Schritt,
etwa auf der Cloudflare-Preview, mit nativen Gesten auf einem echten iPhone
oder mit einem Screenreader.

Cloudflare Pages veröffentlicht separat über die Git-Integration; der
Testworkflow löst keinen Deploy aus.

Wenn du die Basissuite automatisch vor Commit und Push laufen lassen möchtest,
aktiviere die versionierten Hooks mit `bash scripts/setup-git-hooks.sh`.
Schlägt ein Test fehl, hält der Hook den jeweiligen Git-Schritt an.

### Wenn ein CI-Test fehlschlägt

1. Öffne den fehlgeschlagenen Schritt in GitHub Actions. Im Log siehst du,
   ob schon die Einrichtung scheitert oder welcher Testfall fehlschlägt.
2. Bei einem Browser-Fehler hilft ein Blick auf die Screenshots, sofern der
   Lauf das Artefakt `playwright-failure-screenshots` bereitstellt.
3. Führe den fehlgeschlagenen Testbefehl lokal aus. Falls es einen passenden
   Filter gibt oder das Log eine einzelne Testdatei nennt, starte damit.
   So kannst du den Fehler eingrenzen, ohne die ganze Suite zu wiederholen.

## Prüfstände und Abnahmen

Was für deine Änderung als Abnahme gilt und welche Prüfungen noch offen
sind, findest du im zugehörigen
[GitHub Issue](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues).
Halte das Ergebnis dort oder im verlinkten Pull Request fest. Zwei Zeilen
reichen oft:

> - **Bestanden:** `npm test` und `node scripts/us033-browser-smoke-test.js`.
> - **Noch offen:** Pull-to-Refresh auf einem echten iPhone.

Ältere Prüfstände und Release-Vermerke kannst du im
[bisherigen Testleitfaden](https://github.com/w465jt7pm9-cpu/dwd-dashboard/blob/12d0444cafc8ef0bf26246397e9d252c4161fa33/docs/TESTING.md)
und in der [Story-Historie](backlog.md) nachlesen.
