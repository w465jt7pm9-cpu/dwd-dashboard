# DWD Wetter Dashboard

Mit dem DWD Wetter Dashboard hast du Wetterkarten, Seewetterberichte und
Seegangsvorhersagen des Deutschen Wetterdienstes an einem Ort – und auch dann
noch dabei, wenn auf See das Mobilfunknetz endet.

## Letztes Release

`v1.19.0` nutzt auf kleinen Bildschirmen den Platz für die Seegebietskarte
besser aus. „DWD-Quellen“ trennt Vorhersage und Beobachtungen und kennzeichnet
externe Links. Über „Feedback geben“ kannst du uns direkt schreiben, ohne
deine Rückmeldung als Fehler oder Wunsch einordnen zu müssen.

## Live-Version

[Live-Dashboard](https://dwd-dashboard.pages.dev)

## Offline an Bord

Auf See gibt es meist kein Mobilfunknetz. Das Dashboard speichert deshalb
alles, was es einmal geladen hat, und zeigt es ohne Verbindung weiter an –
bis wieder Netz verfügbar ist, etwa im Hafen oder über Satelliteninternet.

- **Vor dem Ablegen** die App mit Netz öffnen. Sie lädt die Startseite
  Wetterlage & Seewetter und im Hintergrund die Karten und Berichte für Nordsee,
  Ostsee und Mittelmeer.
- **Nordatlantik, Höhenwetter und Land** einmal aufrufen, damit auch diese
  Seiten gespeichert sind.
- **Unterwegs** startet die App offline auf der zuletzt aktiven Seite. Ältere
  Inhalte sind als veraltet gekennzeichnet; der DWD-Ausgabestand bleibt
  sichtbar.
- **Mit Netz** aktualisiert sie sich nach den DWD-Veröffentlichungszyklen
  selbst; per Pull-to-Refresh auch sofort.

„DWD-Quellen“ bündelt ergänzende DWD-Produkte; externe Links brauchen eine
Internetverbindung.

## Seiten in Navigationsreihenfolge

1. **Wetterlage & Seewetter** – Bodenanalyse mit visueller Kartenlegende,
   animierte Bodenprognosen und Seewetterberichte für Nord- und Ostsee.
2. **Nordsee** – Seegangskarten und Zeitreihe mit Gezeitenphase.
3. **Ostsee** – Seegangskarten und Zeitreihe.
4. **Nordatlantik** – Seegangskarten und Streckenwetter vom Englischen Kanal
   bis zu den Kanarischen Inseln.
5. **Mittelmeer West** – Seegangskarten und Zeitreihe.
6. **Mittelmeer Ost** – Seegangskarten und Zeitreihe.
7. **Höhenwetter** – Analyse- und Prognosekarten für drei Druckniveaus mit
   aufklappbarer Lesehilfe zur Törnplanung und Höhenvergleich als Zeichnung.
8. **DWD-Quellen** – Küstenseewetterbericht, Küstenwindmessungen und
   Seewettermeldungen.
9. **Land** – Wetterkarten für Europa und Deutschland.

## Bedienung

Per Wischen oder Pfeiltasten wechselst du die Seite. Die Positionsanzeige
(z. B. „1/9“) öffnet die Seitenübersicht zur Direktwahl. Beim nächsten Start
öffnet sich die zuletzt aktive Seite, auch offline.

**Feedback geben** findest du in der Seitenübersicht und unten auf der Seite
„DWD-Quellen“. Erst wenn du im Dialog das Formular öffnest, wechselst du zu
GitHub. Dafür brauchst du eine Internetverbindung und zum Absenden ein
GitHub-Konto. Deine Rückmeldung ist öffentlich. Bitte teile keine persönlichen
oder vertraulichen Daten, auch nicht in Screenshots.

Auf den Seegangseiten und bei der Bodenanalyse kannst du direkt in die Karte
zoomen. Das **Daumenkino** spielt Prognosekarten ab; bei reduzierter Bewegung
startet es pausiert. Unter „Gebiete auswählen“ lassen sich einzelne Seegebiete
oder Gruppen ein- und ausblenden. Die Auswahl bleibt je Bericht gespeichert.
Für die fünf Zeitreihen steht alternativ eine Kartenansicht mit den
Referenzpositionen aus dem jeweiligen Bericht zur Verfügung. Auch der aktuelle
Nord- und Ostsee-Seewetterbericht bietet eine Karte: Ihre Orientierungspunkte
stammen aus DWD-Zeitreihen oder daraus berechneten Mittelwerten, nicht aus dem
Textbericht. Punkte sind keine Gebietsgrenzen; die Liste bleibt vollständig
nutzbar.

Die **Legende** auf der Höhenwetter-Seite erklärt die drei Kartenzeilen:
oben lenkt (500 hPa), Mitte befeuchtet (700 hPa), unten zeigt die Luftmasse
(850 hPa). Sie bleibt beim Lesen geöffnet und ist auch offline verfügbar.
Die Hinweise ergänzen aktuelle Seewetterberichte und Warnungen, ersetzen aber
keine Prüfung von Route, Boot und Crew und geben keine Auslaufempfehlung.

## Daten

Die Inhalte stammen aus Produkten des Deutschen Wetterdienstes und werden für
die Anzeige ohne fachliche Veränderung aufbereitet. Abrufe folgen den
Veröffentlichungszyklen der DWD-Produkte, damit keine unnötigen Daten über
teure Verbindungen laufen.

Die offline verfügbaren Küstenlinien stammen aus
[Natural Earth, 1:10m Coastline](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-coastline/).
Natural Earth stellt seine Vektordaten als
[Public Domain](https://www.naturalearthdata.com/about/terms-of-use/) bereit.
Die Datei `data/ne-10m-coastline-us054.json` ist ein auf 70° W–70° O und
10° S–83° N zugeschnittener, auf fünf Nachkommastellen gerundeter Ausschnitt;
der Abruf der Ausgangsdaten erfolgte am 19.12.2026. Sie enthält keine
DWD-Gebietsgrenzen oder gespeicherten DWD-Referenzpositionen.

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
- User Stories und Akzeptanzkriterien stehen in den
  [GitHub Issues](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues),
  ihr Planungsstand im
  [Product Backlog](https://github.com/users/w465jt7pm9-cpu/projects/1).
  Der frühere [Datei-Backlog](docs/backlog.md) ist ein historisches Archiv.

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
