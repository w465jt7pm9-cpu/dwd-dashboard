## Gesamtarchitektur

Das DWD Dashboard bringt Wetterkarten, Seewettertexte, Seegangsvorhersagen
und Zeitreihen in einer übersichtlichen Web-App zusammen. Ob am Desktop,
Tablet oder Smartphone: Ein Carousel verbindet die Ansichten und macht den
Wechsel zwischen ihnen einfach.

Die Anwendung verwendet HTML, CSS und JavaScript ohne UI-Framework. Ein
Service Worker und lokal gespeicherte Daten helfen, bereits geladene Inhalte
auch bei wechselnder Verbindung verfügbar zu halten – besonders praktisch
unterwegs.

### Ziel und Grundprinzipien

- Eine zusammenhängende Seite mit Carousel, Lightbox und Inline-Zoom
- JavaScript und Browser-APIs statt eines UI-Frameworks
- Für Touch ausgelegte Bedienung, ergänzt um Tastatur, Wischgesten und
  Tippen am Bildschirmrand
- Bereits geladene Inhalte dank Service Worker und lokalem Speicher auch
  offline nutzen
- Beschriftungen für assistive Technologien und sichtbare Statusanzeigen
- Inhalte auch im mobilen Querformat gut sichtbar halten – mit ausreichend
  Abstand zu Kamera-Aussparungen, abgerundeten Ecken und Systemleisten,
  ohne gerätespezifische Layoutwerte

### Architekturübersicht

```mermaid
flowchart LR
  User[Benutzer auf Desktop / Tablet / Smartphone]

  subgraph Browser
    UI[UI Layer<br/>HTML + modularer CSS-Stack]
    App[App Controller<br/>app.js]
    Nav[Navigation & Gesten<br/>Swipe / Keyboard / Edge-Tap]
    Lightbox[Lightbox<br/>Zoom / Pan / Peek / Zyklische Navigation]
    InlineZoom[Inline-Zoom für Bodenwetter- und Seegangskarten<br/>Pinch / Mausrad / Doppeltipp / Pan / Tastatur]
    Refresh[Refresh & Zykluslogik<br/>Auto-Refresh / Pull-to-Refresh]
    Theme[Theme-Manager<br/>System Dark Mode]
    Offline[Offline & Cache-Handling<br/>Banner / letzter Stand / Cache-Fallback]
    Persistence[Lokale Persistenz<br/>letzte Bild-URLs / Cache-Metadaten]
  end

  subgraph External
    DWD[DWD Datenquellen<br/>Bilder / Seewettertexte / Zeitreihen]
  end

  User --> UI
  UI --> App
  App --> Nav
  App --> Lightbox
  App --> InlineZoom
  App --> Refresh
  App --> Theme
  App --> Offline
  App --> Persistence
  App --> DWD
```

### Verantwortlichkeiten der Hauptkomponenten

#### 1. UI Layer

Die [index.html](../index.html) definiert die Seiten- und Kartenstruktur,
die Lightbox sowie semantische Bereiche und Anknüpfungspunkte für
JavaScript-Interaktionen. Das verlinkte [Web App Manifest](../manifest.webmanifest)
legt den Namen, die Icons und den Start im Standalone-Modus fest. Die
Apple-Metadaten und das Touch-Icon bleiben für iOS im HTML-Kopf erhalten.

#### 2. App Controller

In [js/app.js](../js/app.js) laufen Zustand und Bedienung der Anwendung
zusammen. Die Datei steuert unter anderem:

- Seitennavigation und Gestensteuerung
- Lightbox-Interaktionen wie Zoom, Pan, Peek und Bildwechsel für Karten
  ohne Inline-Zoom
- eigenständigen Inline-Zoom für Bodenwetter- und Seegangskarten:
  per Pinch, Mausrad, Doppeltipp bzw. Doppelklick, Verschieben und Tastatur;
  jede Karte hat einen unabhängigen Zustand, und beim Seitenwechsel werden
  die Zoomzustände zurückgesetzt
- Refresh- und Zykluslogik für Karteninhalte
- Theme-Logik basierend auf dem System-Theme
- Offline- und Statuszustände pro Karte
- Zeitreihen-Overlays und spezielle Feature-Integrationen wie Gezeitenphasenindikatoren

#### 3. Styling-Schicht

Die CSS-Dateien in [css/](../css) gestalten die Anwendung und teilen sich
ihre Aufgaben:

- [css/tokens.css](../css/tokens.css) für Design-Tokens
- [css/base.css](../css/base.css) für Basis- und Reset-Regeln
- [css/layout.css](../css/layout.css) für Layout- und Grid-Struktur
- [css/components.css](../css/components.css) für UI-Komponenten wie Cards, Lightbox und Zeitreihen-Elemente
- [css/utilities.css](../css/utilities.css) für Hilfsklassen

Die Lightbox-Zeitreihen halten horizontal und vertikal Abstand zu Kamera-
Aussparungen, abgerundeten Ecken und Systemleisten. Für kompakte Querformate
nutzen sie den verfügbaren Platz besser, während das bestehende iPad-Layout
erhalten bleibt.

#### 4. Service Worker und Caching

Der Service Worker in [sw.js](../sw.js) unterstützt die Offline-Nutzung. Im
Wurzelverzeichnis erhält er den Gültigkeitsbereich `/` und kann so das
Dashboard steuern. Er:

- speichert die App-Shell vorab unter ihren tatsächlichen URLs (`/` statt
  `/index.html`, da das Hosting `/index.html` auf `/` umleitet). Bei einer
  Umleitung oder einem HTML-Fallback anstelle des erwarteten
  Inhaltstyps wird die Installation nicht abgeschlossen
- lädt DWD-Karten per CORS zuerst aus dem Netz und speichert je Karte nur die
  letzte erfolgreiche Bildantwort (Cache-Schlüssel ohne `t`-Parameter) in
  einem eigenen, versionsunabhängigen Karten-Cache
- liefert offline die gespeicherte Karte und meldet der App per Nachricht,
  dass ein letzter Stand angezeigt wird; die Karte erhält dann das Offline-Badge
- lässt DWD-Text- und Berichtsabrufe unverändert ans Netz durch; deren
  Offline-Stand verwaltet die App selbst in `localStorage`
- lädt die vier regionalen Seegangberichte beim App-Start, bei Netzrückkehr
  und Pull-to-Refresh vor; die 16 Karten werden nur im aktiven UTC-
  Seegang-Zeitfenster mit `cache: no-cache` revalidiert und vor Abschluss des
  Vorab-Ladens im Karten-Cache gespeichert
- löscht bei einer neuen Cache-Version alle älteren App-Shell-Caches, behält
  aber den Karten-Cache; die App entfernt zusätzlich die frühere Registrierung
  mit Scope `/js/`

Unabhängig vom Service-Worker-Cache speichert die App die Seegebietsauswahl aus
US-036 getrennt je Seite unter Schlüsseln mit dem Präfix
`dwdSeaAreaFilter:` in `localStorage`. Die Auswahl ist an das Browserprofil und
den App-Origin gebunden, nicht an ein Nutzerkonto; sie hat keine appseitige
Ablaufzeit und wird durch Cache-Versionierungen nicht gelöscht. Sie bleibt bis
zum Löschen der Website-Daten erhalten.

Übernimmt der Service Worker eine bereits geladene Seite erstmals, ruft die App
die angezeigten Karten einmal über ihn ab. So stehen sie auch ohne erneuten
Seitenaufruf offline bereit.

#### 5. Datenquellen und externe Abhängigkeiten

Die Anwendung macht Inhalte aus DWD-Produktquellen gemeinsam zugänglich,
insbesondere:

- Wetterkarten und Seegangsbilder
- Seewettertexte und Vorhersageinhalte
- Zeitreihen- und Prognoseinformationen

Für Nordsee, Ostsee sowie das westliche und östliche Mittelmeer verwendet die
App eine gemeinsame, regionskonfigurierte Berichtsdarstellung. Sie ordnet die
Kartenhorizonte den UTC-Zeitreihen zu und hält die regionalen Berichte je
Gebiet im lokalen Speicher vor. Die App verwaltet deren Offline-Stand selbst;
der Service Worker leitet diese DWD-Vorhersageseiten ans Netz weiter (siehe
Abschnitt 4).

Die fachliche Darstellung orientiert sich an den verfügbaren DWD-Produkten;
die App bereitet deren Inhalte überwiegend für die Anzeige auf. Eine eigene
Ergänzung ist die Gezeitenphase: Sie wird aus astronomischen Mondphasen
berechnet und als Orientierungshilfe dargestellt. Tests gleichen die
Berechnung mit BSH-Referenzdaten ab.

#### Klimavergleich der Wassertemperatur

Für 72 DWD-Referenzpositionen enthält
[water-temperature-climate-data.js](../js/water-temperature-climate-data.js)
zwölf lokale Monatsmittel. Die App ordnet sie nur bei übereinstimmendem
Gebietsnamen, exakter Position und verlässlichem DWD-Berichtsstand zu.
Der UTC-Monat dieses Stands bestimmt den Vergleichsmonat; der Berichtsstand
ist kein behaupteter Messzeitpunkt. Die Differenz ist die ganzzahlige
DWD-Wassertemperatur minus Klimamittel. Die Vergleichbarkeit beider Größen
ist eine Arbeitsannahme, kein bestätigter fachlicher Befund. Die Anzeige dient
der Orientierung und nicht der Sicherheitsbewertung.

Die Referenz stammt aus dem
[Copernicus-Produkt SST_GLO_SST_L4_REP_OBSERVATIONS_010_024](https://data.marine.copernicus.eu/product/SST_GLO_SST_L4_REP_OBSERVATIONS_010_024/description),
Dataset `C3S-GLO-SST-L4-REP-OBS-SST_202506`: tägliche `analysed_sst` in
Kelvin und `mask`, 1991–2020. Der Generator interpoliert an jedem Tag
bilinear aus vier geeigneten Meereszellen anhand ihrer tatsächlichen
Koordinaten und rechnet in °C um. Aus Tageswerten entstehen zuerst
Jahresmonatsmittel und daraus 30 gleich gewichtete Monatsmittel.
Vorhandene SST unter Eis wird als berechneter Wert einbezogen. Fehlt ein
Zellwert, fehlt der gesamte interpolierte Tageswert; es gibt weder Auffüllen
noch Neugewichtung.

Ausschließlich die konkret freigegebenen Lücken bei Kieler Bucht, Belte/Sund,
Westl. Rügen, Boddengewässer Ost und Westl. Ostsee-Nordost werden aus den
jeweils vorhandenen Tagen gebildet. Die einzelnen Tage, Rasterkoordinaten,
Gewichte und Masken stehen in der erzeugten
[Provenienzdatei](../data/water-temperature-climate-provenance.json).
Andere Lücken brechen die Generierung ab. IJsselmeer hat keine belastbare
Zuordnung und keine automatisch gewählte Ersatzposition. Bei fehlender oder
unbekannter Zuordnung und fehlendem Berichtsstand erscheint statt einer Zahl
ein Hinweis. Copernicus bleibt die Referenzquelle; der quantitative
Vergleich mit NOAA OISST ist zurückgestellt. Der BSH-Ostsee-Vergleich war
wegen ungeklärter Wochenzuordnung nicht abschließend. Die Vergleichbarkeit
bleibt eine Arbeitsannahme. Falls die DWD-Rückmeldung Anpassungen erfordert,
werden sie in einem Folge-Issue behandelt.

Die Klimaskripte gehören zur App-Shell und stehen nach deren Installation
auch offline zur Verfügung. Die DWD-Berichte bleiben separat lokal
zwischengespeichert.

Zur reproduzierbaren Erstellung die im
[Generator](../scripts/build-water-temperature-climate.py) aufgeführten
Copernicus-NetCDF-Ausschnitte unter ihren dort genannten Dateinamen in einem
Eingabeverzeichnis bereitstellen. Python 3 mit `numpy`, `pandas`, `xarray`
und `netCDF4` ist erforderlich. Im Projektstamm ausführen:

```bash
python3 scripts/build-water-temperature-climate.py /pfad/zu/netcdf-dateien
```

Der Befehl überschreibt die versionierten Referenz- und Provenienzdateien;
der Generator prüft Dataset, Zeitachse, Masken und die exakten Lückentage.

### Datenfluss im Überblick

#### Start und Initialisierung

1. Die Seite wird geladen und ihre HTML-Struktur aufgebaut.
2. Die App bereitet Navigation, Gesten, Darstellung und Aktualisierung vor.
3. Vorhandene Daten werden geladen oder gespeicherte Inhalte genutzt.

#### Karten- und Seitenwechsel

1. Nutzer wechseln per Wischgeste, Tastatur oder Tipp am Bildschirmrand
   durch das Carousel.
2. Die App aktualisiert die aktive Seite und lädt relevante Inhalte oder nutzt
   gespeicherte Daten.
3. Die Lightbox funktioniert unabhängig von der Seitennavigation.

#### Offline-Fall

1. Ohne Netzwerk greift die App auf verfügbare gespeicherte Inhalte zurück.
2. Pro Karte kann der letzte erfolgreich gespeicherte Bildstand angezeigt
   werden.
3. Ein sichtbarer Offline-Status informiert über den Zustand; die Navigation
   bleibt nutzbar.

#### Lightbox-Interaktion

Die Lightbox übernimmt Zoom, Pan, Peek und zyklischen Bildwechsel für die
Karten ohne Inline-Zoom. Ihre Gesten- und
Navigationslogik bleibt von der normalen Seitennavigation getrennt.

#### Inline-Zoom

Die Bodenwetter- und Seegangskarten werden direkt im bestehenden Kartenfeld
vergrößert und verschoben. Dieser Pfad ist von der
Lightbox getrennt: Die Karte öffnet keine Lightbox, behält ihren eigenen
Zoom-/Pan-Zustand und wird beim Seitenwechsel zurückgesetzt.

### Erweiterbarkeit

Die vier regionalen Seegangberichte nutzen eine gemeinsame Darstellung mit
regionsspezifischer Konfiguration. Änderungen an Seiten und Overlays können
je nach Umfang die HTML-Struktur, die Anwendungslogik und das Styling
betreffen. Lightbox und Inline-Zoom besitzen getrennte Interaktionslogik.
