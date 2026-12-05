# DWD Wetter Dashboard

Das DWD Wetter Dashboard ist eine touch-freundliche Übersicht für Wetterkarten,
Seewetterberichte und Seegangsvorhersagen des Deutschen Wetterdienstes. Es ist
für die Nutzung vor dem Ablegen und unterwegs auf dem Wasser gedacht. Zuletzt
erfolgreich geladene Wetterkarten und lokal gespeicherte Berichte stehen auch
bei eingeschränkter Verbindung zur Verfügung.

## Aktueller Release

`Release-1.12` ergänzt die Auswahl einzelner Seegebiete in den fünf integrierten
Seewetter-Zeitreihen. Die Auswahl bleibt je Seite lokal gespeichert und ist
auch offline verfügbar. Das Filterpanel hebt „Sichtbare Seegebiete“ hervor und
stellt die Überschrift und „Alle anzeigen“ in einer gemeinsamen Kopfzeile dar;
die Feldset-Beschriftung bleibt für Screenreader erhalten.

Inline-Zoom für regionale Seegangskarten und die Nordatlantik-Karten ermöglicht
Pinch, Mausrad, Tastatur sowie Doppeltipp oder Doppelklick direkt im Kartenfeld.
Wochentage und Windwarnungen im Wetterlage-Text sind hervorgehoben.

Die vier regionalen Seiten für Nordsee, Ostsee sowie das westliche und östliche
Mittelmeer zeigen jeweils die DWD-Seegangskarten +00h, +24h, +48h und +72h
zusammen mit der regionalen Zeitreihenvorhersage. Kartenhorizonte und aktueller
Zeitpunkt sind in der Zeitreihe hervorgehoben. Berichte aller Regionen werden
beim App-Start, bei Rückkehr ins Netz und per Pull-to-Refresh im Hintergrund
aktualisiert; Karten zusätzlich nur im Seegang-Zeitfenster. Nach erfolgreicher
Aktualisierung stehen beide auch offline zur Verfügung.

## Live-Version

[Live-Dashboard](https://dwd-dashboard.pages.dev)

## Funktionsumfang

### Das Wetter im Überblick

Vom Boden bis in die Höhe: Entdecke DWD-Wetterkarten, Seewetterberichte und
Seegangsvorhersagen für Nord- und Ostsee sowie das westliche und östliche
Mittelmeer. Mehrere Seegebiete und
Vorhersagezeitpunkte machen Entwicklungen auf einen Blick vergleichbar.
Mit dem Gebietsfilter bestimmst du, welche Seegebiete die Zeitreihe zeigt.
Deine Auswahl wird pro Seite in deinem Browser gespeichert und beim nächsten
Öffnen wieder angewendet.

### Reinzoomen. Zusammenhänge erkennen.

Öffne eine Karte groß, zoome hinein und verschiebe sie, um Details genauer
anzusehen. Beim Blättern bleiben die Nachbarkarten griffbereit. Die Darstellung
bewahrt dabei das natürliche Seitenverhältnis der Bildquelle.

Für Nord- und Ostsee fassen kompakte Zeitreihen Wind, Böen, Welle und
Wetterentwicklung zusammen. Die textuelle Wetterlage liefert zusätzlichen
Kontext; in der Nordsee-Zeitreihe zeigt die Gezeitenphase, ob gerade Spring-,
Mitt- oder Nipptide herrscht.

### Für kleine Displays und draußen

Das Kartenraster passt sich der Ausrichtung an: Im Mobiltelefon-Portrait zeigt
die Startseite sechs Karten. Auf der Seewetter- und Höhenwetter-Seite stehen
jeweils zwei Karten pro Zeile bereit. Im Landscape sind wieder alle zehn
Startseitenkarten und alle Karten der beiden Vorhersageseiten sichtbar. Die
Nordsee-Zeitreihe nutzt im Querformat den Platz, ohne Displayränder oder
Aussparungen zu überdecken.

Wische oder tippe dich durchs Dashboard, nutze die Tastatur oder zoome direkt
in die Karte. Zuletzt geladene Karten und Texte bleiben bei eingeschränkter
Verbindung verfügbar. Der Dark Mode richtet sich automatisch nach deinem Gerät.

## Daten und Aktualisierung

Die Inhalte stammen aus Produkten des Deutschen Wetterdienstes und werden ohne fachliche Veränderung für die Anzeige aufbereitet.
Aktualisierungen orientieren sich an den Veröffentlichungszyklen der verwendeten DWD-Produkte, um unnötige Abrufe zu reduzieren.

## Bedienung

- Seitlich wischen oder Pfeiltasten nutzen, um zwischen Ansichten zu wechseln.
- Karten antippen oder anklicken, um sie vergrößert zu öffnen.
- In der vergrößerten Ansicht zoomen und die Karte verschieben.

## Technischer Rahmen

- HTML
- CSS, modular strukturiert
- Vanilla JavaScript
- Service Worker für Cache- und Offline-Unterstützung
- Deployment über Cloudflare Pages

## Entwicklung

Dieses Projekt wurde mit Unterstützung von KI entwickelt. Die Idee, Konzeption, Priorisierung der Funktionen sowie die fachliche Ausrichtung stammen vom Autor. KI wurde als Werkzeug zur Unterstützung von Entwurf, Implementierung, Dokumentation und Qualitätssicherung eingesetzt. Alle fachlichen und gestalterischen Entscheidungen wurden durch den Autor getroffen.

## Projektunterlagen

- Weitere Architektur-, UI- und Interaktionsdokumente liegen im Ordner `docs/`.
- User Stories und Umsetzungsstand siehe `docs/backlog.md`.

## Lizenz

Dieses Projekt steht unter der MIT-Lizenz. Details siehe Datei `LICENSE`.

## Projekt unterstützen

Wenn dir dieses Projekt hilft, kannst du seine Weiterentwicklung über GitHub Sponsors unterstützen.

❤️ Sponsor werden

## Hinweis

Das Dashboard ersetzt keine eigene nautische Beurteilung und keine offiziellen Warnungen.
