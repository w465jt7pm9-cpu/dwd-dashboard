## Gesamtarchitektur

Das DWD Dashboard ist eine leichte, browserbasierte Web-App für Desktop- und Touch-Nutzung. Sie kombiniert Wetterkarten, Seewettertexte, Seegangsvorhersagen und ergänzende Zeitreihen-Ansichten in einem single-pageartigen Carousel-Workflow. Die Architektur ist bewusst minimal-invasiv, ohne Framework, und orientiert sich an einer robusten, offline-fähigen Nutzung im maritimen Einsatzkontext.

### Ziel und Grundprinzipien

- Single-page Aufbau mit Carousel, Lightbox und regionalem Inline-Zoom
- Vanilla JavaScript statt Frameworks
- Touch-first Bedienung mit Keyboard-, Swipe- und Edge-Tap-Unterstützung
- Robuste Offline-Funktionalität über Service Worker und lokale Persistenz
- Minimaler Wartungsaufwand bei Erweiterungen wie neuen Seiten oder Overlays
- Erhaltung von Accessibility-Attributen und bestehender Bild-/Badge-Logik
- Responsive Safe-Area-Unterstützung für mobile Landscape-Viewports ohne
  gerätespezifische Layoutwerte

### Architekturübersicht

```mermaid
flowchart LR
  User[Benutzer auf Desktop / Tablet / Smartphone]

  subgraph Browser
    UI[UI Layer<br/>HTML + modularer CSS-Stack]
    App[App Controller<br/>app.js]
    Nav[Navigation & Gesten<br/>Swipe / Keyboard / Edge-Tap]
    Lightbox[Lightbox<br/>Zoom / Pan / Peek / Zyklische Navigation]
    InlineZoom[Inline-Zoom Nordatlantik und Regionen<br/>Pinch / Mausrad / Doppeltipp / Pan / Tastatur]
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

Die Struktur der Anwendung lebt in [index.html](../index.html). Sie definiert die Seitenstruktur, die Kartencontainer, den Carousel-Viewport, die Lightbox-Elemente sowie die für die UI relevanten semantischen Bereiche.

Wichtige Rollen:

- Bereitstellung der Seiten- und Kartenstruktur
- Trennung von sichtbarer UI-Logik und semantischer Seitenstruktur
- Bereitstellung der Ankerpunkte für JS-Interaktionen

#### 2. App Controller

Die eigentliche Anwendungslogik liegt in [js/app.js](../js/app.js). Sie steuert:

- Seitennavigation und Gestensteuerung
- Lightbox-Interaktionen wie Zoom, Pan, Peek und Bildwechsel für Karten
  außerhalb der Inline-Zoom-Karten von Nordatlantik und den vier regionalen
  Seegangseiten
- eigenständiger Inline-Zoom der Nordatlantik- und regionalen Seegangskarten: Pinch,
  Mausrad, Doppeltipp bzw. Doppelklick, Pan und Tastatur; jede Karte hat einen
  unabhängigen Zustand, und beim Seitenwechsel werden die Zoomzustände
  zurückgesetzt
- Refresh- und Zykluslogik für Karteninhalte
- Theme-Logik basierend auf dem System-Theme
- Offline- und Statuszustände pro Karte
- Zeitreihen-Overlays und spezielle Feature-Integrationen wie Gezeitenphasenindikatoren

Die App ist bewusst als zentrale Zustands- und Interaktionsschicht aufgebaut, damit neue Features ohne Framework-Einbindung ergänzt werden können.

#### 3. Styling-Schicht

Die Darstellung ist über die CSS-Dateien in [css/](../css) organisiert:

- [css/tokens.css](../css/tokens.css) für Design-Tokens
- [css/base.css](../css/base.css) für Basis- und Reset-Regeln
- [css/layout.css](../css/layout.css) für Layout- und Grid-Struktur
- [css/components.css](../css/components.css) für UI-Komponenten wie Cards, Lightbox und Zeitreihen-Elemente
- [css/utilities.css](../css/utilities.css) für Hilfsklassen

Diese Aufteilung ermöglicht eine saubere Trennung von Designsystem, Layout und Komponenten.
Die Lightbox-Zeitreihen berücksichtigen dabei horizontale und vertikale
Safe-Area-Inset-Werte; kompakte Landscape-Regeln erweitern den verfügbaren
Bereich, ohne das bestehende iPad-Layout zu verändern.

#### 4. Service Worker und Caching

Die Offline-Funktionalität wird über [sw.js](../sw.js) im Wurzelverzeichnis
gesteuert; nur dort erhält der Service Worker den Gültigkeitsbereich `/` und
kontrolliert das Dashboard. Der Service Worker:

- precacht die App-Shell unter ihren tatsächlichen URLs (`/` statt
  `/index.html`, da das Hosting `/index.html` auf `/` umleitet) und bricht die
  Installation ab, wenn eine Ressource umgeleitet oder als HTML-Fallback statt
  mit dem erwarteten Inhaltstyp geliefert wird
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
die schon angezeigten Karten einmal über den Service Worker ab, damit sie ohne
erneuten Seitenaufruf offline verfügbar sind.

Das Ziel ist eine zuverlässige Nutzung auch in schwankenden Netzwerkbedingungen.

#### 5. Datenquellen und externe Abhängigkeiten

Die Anwendung bezieht Inhalte aus DWD-Produktquellen, insbesondere:

- Wetterkarten und Seegangsbilder
- Seewettertexte und Vorhersageinhalte
- Zeitreihen- und Prognoseinformationen

Für Nordsee, Ostsee sowie das westliche und östliche Mittelmeer verwendet die
App eine gemeinsame, regionskonfigurierte Berichtsdarstellung und Zuordnung der
Kartenhorizonte zu den UTC-Zeitreihen. Die regionalen Berichte werden je Gebiet
im lokalen Speicher vorgehalten; der Service Worker fängt diese DWD-
Vorhersageseiten nicht ab (siehe Abschnitt 4), damit die App ihren eigenen
regionalen Offline-Stand kontrolliert anzeigen kann.

Die fachliche Darstellung bleibt dabei bewusst an die verfügbaren DWD-Produkte gekoppelt; die App transformiert diese Inhalte überwiegend nur für die Anzeige. Eine begrenzte eigene Ableitung ist die Gezeitenphase, die aus astronomischen Mondphasen und BSH-Referenzdaten berechnet und als Orientierungshilfe dargestellt wird. Eine Wind-gegen-Strom-Bewertung ist derzeit nicht implementiert.

### Datenfluss im Überblick

#### Start und Initialisierung

1. Die Seite wird geladen und die HTML-Struktur wird aufgebaut.
2. Die App initialisiert Navigation, Gesten, Theme-Handling und Refresh-Mechanik.
3. Bereits vorhandene Daten werden geladen oder auf gecachte Inhalte zurückgegriffen.

#### Karten- und Seitenwechsel

1. Der Benutzer navigiert durch den Carousel über Swipe, Keyboard oder Edge-Tap.
2. Die App aktualisiert den aktiven Seitenindex und lädt die relevanten Inhalte neu oder nutzt gecachte Zustände.
3. Die Lightbox bleibt unabhängig von der Seitennavigation funktionsfähig.

#### Offline-Fall

1. Wenn das Netzwerk fehlt, greift die App auf gecachte Inhalte zurück.
2. Der letzte erfolgreiche Bildstand bleibt pro Karte erhalten.
3. Ein sichtbarer Offline-Status bleibt erhalten, ohne dass die Navigation verloren geht.

#### Lightbox-Interaktion

Die Lightbox übernimmt Zoom, Pan, Peek und zyklischen Bildwechsel für die
Karten, die nicht zum regionalen Inline-Zoom gehören. Ihre Gesten- und
Navigationslogik bleibt von der normalen Seitennavigation getrennt.

#### Regionaler Inline-Zoom

Die Karten der Nordatlantik- und vier regionalen Seegangseiten werden direkt im
bestehenden Kartenfeld vergrößert und verschoben. Dieser Pfad ist von der
Lightbox getrennt: Die Karte öffnet keine Lightbox, behält ihren eigenen
Zoom-/Pan-Zustand und wird beim Seitenwechsel zurückgesetzt.

### Qualitätsprinzipien

- Minimal-invasive Erweiterbarkeit statt großer Refaktories
- Hohe Robustheit bei Touch- und Mobilnutzung
- Keine neue Framework-Abhängigkeit
- Schutz der getrennten Lightbox- und Inline-Zoom-Logik sowie der Badge-Logik
- Konservative, nachvollziehbare Daten- und Cache-Strategie

### Erweiterbarkeit

Die aktuelle Architektur ist bewusst so aufgebaut, dass neue Funktionalitäten sich leicht ergänzen lassen, zum Beispiel:

- zusätzliche Karten- oder Seitenkonzepte
- weitere Overlays und Zeitreihen-Ansichten
- zusätzliche Datenquellen oder Kontextinformationen
- weitere Zustandsindikatoren oder fachliche Bewertungsschichten

### Fazit

Die Architektur ist als schlanke, browserbasierte Frontend-Architektur mit klarer Trennung zwischen Struktur, Logik, Styling und Offline-Strategie aufgebaut. Sie erfüllt den aktuellen Anwendungsfall zuverlässig und bleibt flexibel genug für weitere DWD- oder Wetterkarten-Funktionen.
