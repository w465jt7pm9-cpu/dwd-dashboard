# DWD Wetter Dashboard

Das DWD Wetter Dashboard bündelt Wetterkarten, Seewetterberichte und
Seegangsvorhersagen für Wassersportler in den Seewettergebieten des
Deutschen Wetterdienstes (DWD).

Das **Daumenkino** spielt Prognosekarten nacheinander ab. So siehst du,
wie sich Wetterlage und Seegang laut Vorhersage entwickeln und wann sich
die Bedingungen auf deiner Route ändern könnten.

In den **Zeitreihen** liest du die Vorhersage von links nach rechts: Für
jedes Seegebiet stehen Wind, Böen und Wellenhöhe je Zeitpunkt in einer
Tabelle. **Jetzt** zeigt dir, wo du zeitlich gerade bist. Die Farben zeigen,
zu welchen Vorhersagezeiten es eine Seegangskarte gibt.
Wo Vergleichsdaten vorliegen, siehst du auch die Abweichung der
Wassertemperatur vom langjährigen Monatsmittel.

[Dashboard öffnen](https://dwd-dashboard.pages.dev)

## Als App installieren

- **iPhone und iPad:** Öffne das Dashboard in Safari und wähle **Teilen → Zum Home-Bildschirm**.
- **Windows:** Öffne das Dashboard in Chrome oder Edge und wähle das
  Installationssymbol in der Adressleiste oder die Installationsoption im
  Browsermenü. Danach kannst du das Dashboard über das Startmenü öffnen.

## Offline an Bord

Das Dashboard speichert geladene Karten und Berichte automatisch, damit du
sie im selben Browser auch ohne Netz nachschlagen kannst.

- **Vorbereitung:** Öffne vor dem Ablegen mit Netz die Seiten für deine Route.
  Die Berichte für Nordsee, Ostsee sowie das westliche und östliche Mittelmeer
  lädt das Dashboard schon beim Start im Hintergrund, rund um die Ausgabezeiten
  auch die zugehörigen Seegangskarten.
- **Ohne Netz:** Das Dashboard öffnet die zuletzt genutzte Seite. In den
  gespeicherten Seewetterberichten siehst du weiterhin, wann der DWD sie
  ausgegeben hat.
- **Wieder mit Netz:** Das Dashboard prüft anhand der Ausgabezeiten des DWD,
  ob neue Daten anstehen. Auf Seiten mit Karten kannst du die Aktualisierung
  auch selbst anstoßen: Wische am Seitenanfang nach unten.

## Was du im Dashboard findest

1. **Wetterlage & Seewetter** – Bodenanalyse mit bebilderter Legende,
   Bodenprognosen und Seewetterberichte für Nord- und Ostsee.
2. **Nordsee** – Seegangskarten und Zeitreihe mit Spring-, Mitt- und Nipp-Phase.
3. **Ostsee** – Seegangskarten und Zeitreihe.
4. **Nordatlantik** – Seegangskarten und Streckenwetter vom Englischen Kanal
   bis zu den Kanarischen Inseln.
5. **Mittelmeer West** – Seegangskarten und Zeitreihe.
6. **Mittelmeer Ost** – Seegangskarten und Zeitreihe.
7. **Höhenwetter** – Analyse- und Prognosekarten für drei Druckniveaus mit
   aufklappbarer Legende.
8. **DWD-Quellen** – Links zu Küstenseewetterbericht, Küstenwindmessungen und
   Seewettermeldungen. Die verlinkten DWD-Seiten brauchen eine Internetverbindung.
9. **Land** – Wetterkarten für Europa und Deutschland.

## Bedienung

Wische seitwärts oder nutze die Pfeiltasten, um zwischen den Seiten zu
wechseln. Über die Positionsanzeige (z. B. „1/9“) öffnest du die
Seitenübersicht und springst direkt zur gewünschten Seite.

In die Seegangskarten, die Bodenanalyse und die Bodenluftdruck-Prognosekarten
zoomst du direkt auf der Seite.

Unter **Gebiete auswählen** filterst du nach einzelnen Seegebieten oder
Gruppen. Deine Auswahl bleibt je Bericht erhalten. Die Karte in den Zeitreihen
und im aktuellen Seewetterbericht für Nord- und Ostsee hilft dir, die Seegebiete
einzuordnen. Zieht etwa eine Front aus Westen heran, findest du schnell die
Vorhersagen für die Gebiete westlich deiner Route.

Die **Legende** zum Höhenwetter zeigt, worauf du in den drei Kartenzeilen
achten kannst: oben auf die Höhenströmung, in der Mitte auf die Feuchtigkeit,
unten auf Temperatur und Luftmassen. Die Lesehilfe ist auch offline verfügbar.

**Feedback geben** findest du in der Seitenübersicht und unten bei
„DWD-Quellen“. Erst wenn du im Dialog das Formular öffnest, wechselst du zu
GitHub. Zum Absenden brauchst du ein GitHub-Konto. Die Rückmeldung ist
öffentlich – bitte teile keine persönlichen oder vertraulichen Daten, auch
nicht in Screenshots.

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

- [Technische Dokumentation](docs/README.md) – Architektur, Oberfläche und Bedienung
- [GitHub Issues](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues) –
  Anforderungen und Akzeptanzkriterien
- [Product Backlog](https://github.com/users/w465jt7pm9-cpu/projects/1) –
  Prioritäten und Planungsstand
- [GitHub Releases](https://github.com/w465jt7pm9-cpu/dwd-dashboard/releases) –
  Änderungen je Version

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
