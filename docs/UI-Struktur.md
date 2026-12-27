# UI-Struktur

Das Dashboard zeigt neun Seiten in einem bildschirmfüllenden Karussell ohne
dauerhaft sichtbares Menü. Der Dark Mode folgt der Systemeinstellung.

## Seitennavigation

- **Wechseln:** Wischen, Pfeiltasten oder Tippen am Bildschirmrand.
- **Direkt auswählen:** Die Positionsanzeige öffnet die Seitenübersicht mit
  Vorschaubildern und markiert die aktuelle Seite. Am Ende stehen „Feedback
  geben“ und der Link zu GitHub Sponsors.
- **Wieder öffnen:** Das Dashboard stellt die zuletzt genutzte Seite im selben
  Browser wieder her, auch offline. Ohne gültige gespeicherte Seite öffnet es
  Wetterlage & Seewetter. Zoom und Scrollposition werden nicht wiederhergestellt.

## Seiten in Navigationsreihenfolge

| Seite | Inhalt und Besonderheiten |
| --- | --- |
| 1. Wetterlage & Seewetter | Bodenanalyse mit bebilderter Legende und Daumenkino für fünf Bodenluftdruck-Prognosekarten mit Horizont und Modelllauf. Dazu kommen der aktuelle Seewetterbericht und der Mittelfristbericht für Nord- und Ostsee. |
| 2. Nordsee | Regionale Seegangskarten und Zeitreihe mit Gezeitenphase. |
| 3. Ostsee | Regionale Seegangskarten und Zeitreihe. |
| 4. Nordatlantik | Seegangskarten und Streckenwetter vom Englischen Kanal bis zu den Kanarischen Inseln. Die Zeitreihe zeigt UTC-Zeitpunkte, Kartenhorizonte und „Jetzt“. Die Wetterlage ist einklappbar und startet auf kleinen Displays kompakt. |
| 5. Mittelmeer West | Regionale Seegangskarten und Zeitreihe. |
| 6. Mittelmeer Ost | Regionale Seegangskarten und Zeitreihe. |
| 7. Höhenwetter | Karten für 500/700/850 hPa mit aufklappbarer Lesehilfe. |
| 8. DWD-Quellen | Küstenseewetterbericht unter „Vorhersage“, Küstenwind- und Seewettermeldungen unter „Beobachtungen“. Externe Links (↗) brauchen Netz und öffnen einen neuen Tab. |
| 9. Land | Wetterkarten für Europa und Deutschland. |

### Gezeitenphase in der Nordsee

Das Dashboard berechnet die Gezeitenphase aus den Mondphasen und zeigt sie
in der Nordsee-Zeitreihe zusätzlich zur DWD-Vorhersage: Spring-, Mitt- oder
Nippzeit (auf schmalen Displays **Sp**, **Mt** oder **Np**). Bei Springzeit ist der
Tidenhub, also der Höhenunterschied zwischen Hoch- und Niedrigwasser,
typischerweise größer, bei Nippzeit kleiner; die Mittzeit liegt dazwischen.

- **Wassertiefe:** Bei einer flachen Hafeneinfahrt hilft der Tidenhub bei der
  Wahl des Passagezeitpunkts. Die Phase liefert nur eine grobe Einordnung.
  Für die voraussichtliche Wassertiefe zählen der örtlich vorhergesagte
  Wasserstand und die Kartentiefe, beide bezogen auf dasselbe Niveau.
- **Wind gegen Strom:** Bei Wind gegen Gezeitenstrom können Wellen steiler
  werden. Ob und wann das vor Ort zu erwarten ist, lässt sich anhand der
  DWD-Windvorhersage und der örtlichen Gezeitenstromvorhersage einschätzen,
  nicht anhand der Gezeitenphase allein.

### Vorhersagehorizonte der Seegangskarten

- **Nordsee, Ostsee und Mittelmeer West/Ost (Seiten 2, 3, 5 und 6):**
  +00, +24, +48 und +72 h.
- **Nordatlantik (Seite 4):** +00, +36, +60 und +84 h
  ([DWD-Produktsteckbrief zur Seegangskarte Nordatlantik](https://www.dwd.de/DE/leistungen/seegangskarten/seegangskarten_na.html)).

Das Dashboard übernimmt die Horizonte der jeweiligen DWD-Karten. Die
Plusangaben sind Stunden ab dem Bezugszeitpunkt der Vorhersage, keine Uhrzeiten.

Die DWD-Zeitreihen der vier regionalen Seiten zeigen Wetterlage, Ausgabestand
und dynamischen Vorhersagebeginn. Die Zeit läuft von links nach rechts, die
Seegebiete stehen untereinander.

## Karten und Overlays

### Zoom und Daumenkino

- **Lightbox:** Karten ohne Inline-Zoom öffnen sich in einer Großansicht. Sie
  werden eingepasst und behalten beim Zoomen ihr Seitenverhältnis.
  Die Lightbox bietet elastisches Verschieben und Zoomen
  mit Rückspringen, seitlich angeschnittene Nachbarbilder und zyklische
  Bildnavigation. Details: [Lightbox-Interaktionen](Lightbox-Interaktionen.md).
- **Inline-Zoom:** Bodenanalyse, Bodenluftdruck-Prognosekarten und die Karten
  der fünf Seegangseiten zoomen direkt auf der Seite bis 3×, ohne sichtbare
  Zoomsteuerung. Bei 1× ist die Karte vollständig und zentriert.
  Doppeltipp oder Doppelklick vergrößern sie auf 1,5×; gezoomte Bilder dürfen
  über das Kartenfeld hinausragen. Verschieben und Tastaturbedienung sind
  möglich. Auf den Seegangseiten blendet der Zoom die Kartenhorizonte aus.
  Ein einfacher Tipp oder Klick öffnet keine Lightbox. Beim Seitenwechsel
  wird der Zoom zurückgesetzt. Der Fokusrahmen erscheint bei Tastaturbedienung,
  nicht bei Zeigerbedienung.
- **Seegang-Daumenkino:** Startet bei +00 h und zeigt jede Karte zwei Sekunden
  lang, auch bei ungleichen Vorhersageabständen. Die Steuerung oberhalb der
  Karte zeigt Horizont und Position als Kreissymbol (Harvey Ball). Bei
  reduzierter Bewegung startet es pausiert und ohne Überblendung. Im Querformat
  blendet es Bericht und Zeitreihe vorübergehend aus. Es klappt die Wetterlage
  beim Öffnen ein und stellt ihren vorherigen Zustand beim Schließen wieder her.

### Höhenwetter-Legende

„Legende“ steht links neben der Seitenauswahl. Sie öffnet eine kompakte, intern
scrollbare Lesehilfe über den Karten. Eine Vektorzeichnung ordnet Meer,
Druckflächen (500/700/850 hPa) und typische Reiseflughöhen ein. Drei Abschnitte
erklären Karteninhalt, Nutzen für die Törnplanung und fachliche Grenzen; die
Lesehilfe ist keine aktuelle Wetterbewertung oder Auslaufempfehlung.
Escape schließt sie und gibt den Fokus zurück. Gesten und Pfeiltasten
innerhalb der Legende wechseln nicht die Seite.

### Seewetter-Legende

In den Zeitreihen für Nordsee, Ostsee, Nordatlantik und beide Mittelmeer-
Regionen bleiben Wetterzeichen einfarbig; Farbe hebt nur Warnungen hervor.
Die Legende erklärt den Strich als „Keine Angabe“, nicht als „kein
Niederschlag“. Fehlt die ganze Zeitzeile, bleibt die Wetterzelle leer und
wird nicht in der Legende aufgeführt. Screenreader unterscheiden die Zellen
als „Keine Wetterangabe“ bzw. „Kein Datensatz“. Unbekannte Kürzel bleiben als
Text sichtbar. Bei wechselnder Windrichtung steht `VAR` vor der vorhandenen
Windstärke (z. B. `VAR 3`). Fehlende und unbekannte Richtungen behalten den
Ersatzpunkt. Die Warnfarben richten sich weiterhin nach Windstärke und Böen.

„Legende“ steht rechts neben „Gebiete auswählen“. Sie erklärt die Zeichen
und zeigt am Beispiel Westwind, dass der Pfeil dorthin zeigt, wohin der Wind
weht. Der Windabschnitt erklärt auch `VAR` als wechselnde Windrichtung.
Bei ausreichend Platz steht die Legende neben der Zeitreihe, sonst
öffnet sie sich als intern scrollbare Fläche. Der Knopf „×“ (für Screenreader
„Legende schließen“) bleibt
erreichbar. Auch ein erneuter Tipp auf „Legende“ oder Escape schließt sie,
ohne die Zeitreihe zu verschieben. Escape gibt den Fokus an „Legende“ zurück.

### Feedback

„Feedback geben“ in der Seitenübersicht und im Footer der DWD-Quellen öffnet
denselben Dialog. Er weist vor dem Wechsel zu GitHub darauf hin, dass die
Rückmeldung öffentlich ist. Schließen oder Escape gibt den Fokus an den
jeweiligen Auslöser zurück, ohne die Seite zu wechseln.

## Seegebiete auswählen

**Liste.** Die redaktionellen Gruppen in „Gebiete auswählen“ nennen die Zahl
verfügbarer Gebiete. Teilauswahlen erscheinen als gemischter Checkbox-Zustand,
nicht zugeordnete Namen unter „Weitere Seegebiete“.

- Die Auswahl bleibt beim Anhaken offen. Der erste Tipp oder Klick außerhalb
  schließt nur das Menü und löst das angetippte Ziel nicht aus.
- Die letzte ausgewählte Gruppe lässt sich erst nach Auswahl eines anderen
  Gebiets abwählen. Gespeichert werden Einzelgebiete pro Bericht, keine Gruppen.
- Gruppenzahlen: Nordsee 7, Ostsee und Nordatlantik je 6, Mittelmeer West 5,
  Mittelmeer Ost 4. Die Zuordnungen sind im [Backlog-Archiv](backlog.md)
  dokumentiert (US-042 bis US-046). Im östlichen Mittelmeer bleiben Gebiete ohne
  gültige Referenzposition mit Hinweis einzeln und über ihre Gruppe auswählbar.
- Im aktuellen Seewetterbericht dienen „Nordsee“ und „Ostsee“ ebenfalls als
  Gruppen-Checkboxen. Sie folgen der Zuordnung des Textberichts und filtern
  nur dessen Gebietsvorhersagen (US-047).

**Kartenansicht.** Die fünf Zeitreihen und der aktuelle Nord- und Ostsee-
Seewetterbericht bieten eine offline nutzbare Karte mit derselben Auswahl wie
die Liste. Die Punkte sind Referenzpositionen, keine Gebietsgrenzen. In den
Zeitreihen kommen sie aus dem geladenen DWD-Bericht; beim Textbericht stammen
sie aus DWD-Zeitreihen oder deren Mittelwerten. Unbekannte Berichtsteile bleiben
in der Liste mit Hinweis auswählbar.

- Nahe Punkte werden gruppiert; ihr Auswahldialog öffnet sich über der Karte.
  Die Fensterbreite richtet sich nach Kartenausschnitt und verfügbarem Platz.
  Beim Wechsel zwischen Karte und Liste bleiben Fensterhöhe und Position der
  Ansichtsschalter gleich.
- Verschieben und Zoomen funktionieren per Touch, Maus und Tastatur. Der
  Ausschnitt ist auf die lokal verfügbaren, [frei verwendbaren Küstenlinien
  von Natural Earth](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-coastline/)
  begrenzt (siehe [Nutzungsbedingungen](https://www.naturalearthdata.com/about/terms-of-use/)).
  Fehlen Kartendaten, bleibt die Liste verfügbar.

## Aktualisierung und Offline-Anzeige

- Daten werden nach ihrem Ausgabezyklus oder per Pull-to-Refresh aktualisiert.
  Die regionalen Berichte werden beim Start, bei Netzrückkehr und beim
  Pull-to-Refresh vorab geladen.
- Die 16 zugehörigen Karten werden nur rund um 07 und 19 UTC (jeweils ±90
  Minuten) vorgeladen. Stabile URLs und `cache: no-cache` sorgen für
  HTTP-Revalidierung; die Bilder landen im Service-Worker-Karten-Cache.
- Wenn der Browser offline meldet, zeigt das Banner den Zeitpunkt der letzten
  erfolgreichen Aktualisierung. Der gespeicherte Bildstand je Karte bleibt
  auch nach einer Änderung der Fenstergröße oder Ausrichtung sichtbar.
  Berichte sind offline nur nach erfolgreichem Speichern verfügbar; fehlt ein
  Stand, zeigt die Seite das an.

## Schmale Hochformat-Ansicht

Bis 767 px zeigt die Landseite im Hochformat sechs Karten: die zwei sichtbaren
Europa-+36-h-Karten rechts neben der Bodenanalyse, die drei unteren Karten in
gleich breiten Spalten. Auf der Höhenwetter-Seite sind je Zeile nur die ersten
beiden Karten sichtbar. Im Querformat bleiben alle Karten erhalten.
