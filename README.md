# DWD Wetter Dashboard

Mit dem DWD Wetter Dashboard hast du Wetterkarten, Seewetterberichte und
Seegangsvorhersagen des Deutschen Wetterdienstes an einem Ort – vor dem Ablegen
und unterwegs auf dem Wasser.

## Letztes Release

`Release-1.15` ergänzt Gruppenfilter für regionale Seegebiete und den aktuellen
Seewetterbericht auf der Bodendruckseite. Windstärke 6 wird nun auch nach
Zusätzen wie „zeitweise“ im Mittelfristbericht hervorgehoben.

## Live-Version

[Live-Dashboard](https://dwd-dashboard.pages.dev)

## Funktionsumfang

### Das Wetter im Überblick

Hier findest du DWD-Wetterkarten vom Boden bis in die Höhe, Seewetterberichte
und Seegangsvorhersagen für Nord- und Ostsee sowie das westliche und östliche
Mittelmeer. Die vier regionalen Seiten zeigen Karten für +00h, +24h, +48h und
+72h zusammen mit einer Zeitreihe. Darin sind Kartenhorizonte und der aktuelle
Zeitpunkt markiert. Über „Gebiete auswählen“ kannst du einzelne Seegebiete
oder ganze Gruppen wie die Deutsche Bucht, die Balearen oder die Adria
einblenden. Die Auswahl bleibt je Bericht gespeichert – auch für Skagerrak
sind Nord- und Ostsee unabhängig.

Für den Nordatlantik findest du vier Seegangskarten und den
Streckenwetterbericht vom Englischen Kanal bis zu den Kanarischen Inseln.
Sechs redaktionelle Sammelgruppen erleichtern die Gebietsauswahl; einzelne
Gebiete bleiben unabhängig auswählbar.

Für Nord- und Ostsee fassen Zeitreihen Wind, Böen, Welle und Wetterentwicklung
zusammen. Die Wetterlage liefert zusätzlichen Kontext und hebt Wochentage sowie
Windwarnungen hervor. In der Nordsee-Zeitreihe zeigt die Gezeitenphase, ob
gerade Spring-, Mitt- oder Nipptide herrscht.

Die Seite Wetterlage & Seewetter verbindet die Bodenanalyse mit aktuellen
und mittelfristigen Seewetterberichten für Nord- und Ostsee. Im aktuellen
Bericht blendest du alle Nordsee- oder Ostseegebiete mit einem Tipp ein oder
aus.

### Karten genauer ansehen

Regionale Seegangskarten und Nordatlantik-Karten kannst du direkt im Kartenfeld
vergrößern und verschieben – per Pinch, Mausrad, Tastatur, Doppeltipp oder
Doppelklick. Andere Karten öffnest du für die Detailansicht und kannst dort
zwischen benachbarten Bildern blättern. Das Seitenverhältnis bleibt erhalten.

Auf den vier regionalen Seiten und im Nordatlantik zeigt das **Daumenkino** die
vorhandenen Seegangskarten nacheinander, auf Wetterlage & Seewetter die
Bodenprognosen. Du kannst es pausieren oder selbst zwischen den Zeithorizonten
wechseln; der aktuelle Horizont bleibt sichtbar. Bei aktivierter
Bewegungsreduktion startet die Ansicht pausiert.

### Für kleine Displays und draußen

Das Kartenraster passt sich der Ausrichtung deines Geräts an. Im Hochformat
zeigt die Landseite sechs Karten; auf der Höhenwetter-Seite stehen zwei
Karten pro Zeile. Im Querformat sind wieder alle zehn Landseitenkarten und
alle Höhenwetterkarten sichtbar.

Zwischen Ansichten wechselst du per Wischen oder mit den Pfeiltasten. Der Dark
Mode richtet sich automatisch nach deinem Gerät. Beim erneuten Öffnen startet
die App auf der zuletzt aktiven Seite, auch offline.

## Daten und Aktualisierung

Die Inhalte stammen aus Produkten des Deutschen Wetterdienstes und werden für
die Anzeige ohne fachliche Veränderung aufbereitet. Die Aktualisierung
orientiert sich an den Veröffentlichungszyklen der jeweiligen DWD-Produkte,
damit unnötige Abrufe vermieden werden. Regionale Berichte werden beim
App-Start, bei Rückkehr ins Netz und per Pull-to-Refresh im Hintergrund
aktualisiert; Karten zusätzlich nur im Seegang-Zeitfenster. Bereits erfolgreich
geladene Karten und gespeicherte Berichte stehen auch bei eingeschränkter
Verbindung zur Verfügung.

## Technischer Rahmen

- HTML
- CSS, modular strukturiert
- Vanilla JavaScript
- Service Worker für Cache- und Offline-Unterstützung
- Deployment über Cloudflare Pages

## Entwicklung

Dieses Projekt entsteht mit Unterstützung von KI. Idee, Konzeption, fachliche
Ausrichtung und Entscheidungen liegen beim Autor; KI unterstützt bei Entwurf,
Implementierung, Dokumentation und Qualitätssicherung.

## Projektunterlagen

- Architektur, Oberfläche und Interaktionen sind im Ordner [docs](docs/README.md)
  beschrieben.
- User Stories und ihren Umsetzungsstand findest du im [Backlog](docs/backlog.md).

## Lizenz

Das Projekt steht unter der MIT-Lizenz. Die Einzelheiten stehen in der
[Lizenzdatei](LICENSE). Für DWD-Produkte und andere externe Referenzmaterialien
gelten gegebenenfalls eigene Nutzungsbedingungen.

## Hinweis

Das Dashboard ersetzt keine eigene nautische Beurteilung und keine offiziellen Warnungen.

## Projekt unterstützen

Wenn dir das Dashboard hilft, kannst du seine Weiterentwicklung
[auf GitHub Sponsors unterstützen](https://github.com/sponsors/w465jt7pm9-cpu).
Das Projekt ist unabhängig und nicht mit dem DWD verbunden.
In der App findest du denselben Link am Ende der Seitenübersicht.
