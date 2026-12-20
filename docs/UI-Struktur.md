## UI-Struktur

> Die Story-Historie steht im [Backlog-Archiv](backlog.md); aktuelle Stories
> und ihr Status stehen auf [GitHub](https://github.com/users/w465jt7pm9-cpu/projects/1).

Die Oberfläche zeigt ruhige, bildschirmfüllende Wetterkarten ohne sichtbares
Menü mit natürlicher Navigation und automatischem Dark Mode.

- Carousel mit neun Seiten, darunter Wetterlage & Seewetter, Nordatlantik
  sowie vier integrierte Seiten für Nordsee, Ostsee und das Mittelmeer.
  Die zuletzt aktive Seite wird beim erneuten Öffnen lokal wiederhergestellt,
  auch offline. Ohne verfügbare gespeicherte Seite startet Wetterlage &
  Seewetter; die Landseite steht am Ende. Zoom und Scrollposition werden nicht
  durch diese Funktion gespeichert.
- Navigation per Swipe, Pfeiltasten und Edge-Tap; Aktualisierung über den
  automatischen Datenzyklus (Seegangskarten gemeinsam ~07/~19 UTC) und
  Pull-to-Refresh.
- Der Positionsbutton öffnet eine Thumbnail-Leiste zur direkten Seitenauswahl.
  Sie zeigt die aktuelle Seite an und enthält am Ende „Feedback geben“ und
  den GitHub-Sponsors-Link.
- Lightbox für Karten außerhalb der Inline-Zoom-Seiten Nordatlantik und der
  vier regionalen Seegangseiten: Karten werden anhand ihrer intrinsischen
  Abmessungen in den Viewport eingepasst und
  behalten ihr Seitenverhältnis auch beim Zoomen; elastisches Pan- und
  Zoom-Verhalten mit Snap-Back, subtile Peek-Nachbarn und zyklische
  Bildnavigation.
- Gezoomte Bodenanalyse: Wetterlage-Overlay mit scrollbarem DWD-Text und
  Stand-Hinweis.
- Auf Wetterlage & Seewetter schwebt eine aufklappbare Legende über der
  Bodenanalyse. Sie erklärt Hoch- und Tiefdruck, Isobaren, Wind, Fronten,
  Stationsmeldungen und die Kartenzeit anhand von Text und Skizzen.
  Daneben startet das Daumenkino für die vier Bodenluftdruck-Prognosekarten;
  Horizont und Modelllauf bleiben in der Steuerung erkennbar.
- Die Gezeitenphase (Sp/Mt/Np auf schmalen Displays) erscheint in der
  integrierten Nordsee-Zeitreihe.
- Seite Seegang Nordatlantik: vier Seegangskarten (+00/+36/+60/+84h) und ein
  Panel mit dem Streckenwetterbericht Englischer Kanal bis Kanarische Inseln.
  Die Zeitreihe ordnet die Berichtswerte den UTC-Zeitpunkten zu, markiert
  Kartenhorizonte und den aktuellen Zeitpunkt; die variable Wetterlage ist
  einklappbar und wird bei kleinen Displays initial kompakt dargestellt.
- „Gebiete auswählen“ bietet je Bericht redaktionelle Sammelgruppen:
  sechs im Nordatlantik, sechs in der Ostsee, sieben in der Nordsee, fünf im
  westlichen und vier im östlichen Mittelmeer (US-042 bis US-046). Jede
  Gruppen-Checkbox nennt die Anzahl verfügbarer Gebiete. Teil-Auswahlen erscheinen als
  gemischter Checkbox-Zustand; nicht zugeordnete Namen stehen unter „Weitere
  Seegebiete“. Beim Auswählen bleibt das Menü offen. Der erste Klick oder
  Tipp außerhalb schließt nur das Menü: Die Auswahl bleibt erhalten und
  das angetippte Ziel reagiert erst beim nächsten Klick oder Tipp.
  Die letzte ausgewählte Gruppe kann erst nach Auswahl eines
  anderen Gebiets abgewählt werden; gespeichert werden weiterhin nur
  Einzelgebiete pro Bericht. Im östlichen Mittelmeer bleiben Gebiete ohne
  gültige DWD-Referenzposition mit einem Hinweis einzeln und über ihre Gruppe
  auswählbar. Die Zuordnungen stehen im Backlog. Im aktuellen
  Seewetterbericht auf Wetterlage & Seewetter sind die Überschriften
  „Nordsee“ und „Ostsee“ ebenfalls Gruppen-Checkboxen (US-047); sie folgen
  der Zuordnung des Textberichts und filtern nur dessen Gebietsvorhersagen.
- Für die fünf Zeitreihen ergänzt eine offline nutzbare Kartenansicht die
  Gebietsliste. Sie nutzt dieselbe Auswahl und die Referenzpositionen des
  geladenen DWD-Berichts, nicht Gebietsgrenzen. Nahe Punkte werden gruppiert;
  ihr Auswahldialog öffnet sich sichtbar über der Karte. Die Fensterbreite
  orientiert sich am geografischen Kartenausschnitt und am verfügbaren Platz.
  Beim Wechsel zwischen Liste und Karte bleiben Fensterhöhe und Position der
  Ansichtsschalter gleich.
  Verschieben und Zoomen funktionieren per Touch, Maus und Tastatur. Der
  Ausschnitt ist auf die lokalen Natural-Earth-Küsten begrenzt; bei fehlenden
  Kartendaten bleibt die Liste verfügbar.
- Auch der aktuelle Nord- und Ostsee-Seewetterbericht bietet diese
  Kartenansicht. Die Orientierungspunkte stammen aus DWD-Zeitreihen oder
  daraus berechneten Mittelwerten, nicht aus dem Textbericht. Unbekannte
  Berichtsteile bleiben mit einem Hinweis in der Liste auswählbar.
- Vier regionale Integrationsseiten zeigen je vier Seegangskarten
  (+00/+24/+48/+72h) sowie die zugehörige DWD-Zeitreihe mit Wetterlage,
  Ausgabestand und dynamischem Vorhersagebeginn.
- Die Höhenwetter-Seite bietet über „Legende“ direkt links neben der
  Seitenauswahl in einer gemeinsamen Bedienzeile eine dauerhaft lesbare,
  intern scrollbare Lesehilfe als kompaktes Overlay über den Karten.
  Eine Vektorzeichnung ordnet Meer, die drei Druckflächen und typische
  Reiseflughöhen ein; die Reihenfolge 500/700/850 hPa bleibt erhalten.
  Drei Abschnitte erklären Karteninhalt, Nutzen für die Törnplanung und
  fachliche Grenzen. Die Legende ist keine aktuelle Wetterbewertung oder
  Auslaufempfehlung. Escape schließt sie mit Fokusrückgabe; Gesten und
  Pfeiltasten innerhalb der Legende wechseln nicht die Seite. Sie ersetzt die
  bisherigen Long-Press-Informationen auf den Höhenwetterkarten.
- „DWD-Quellen“ trennt den Küstenseewetterbericht („Vorhersage“) von
  Küstenwind- und Seewettermeldungen („Beobachtungen“). Die mit ↗ markierten
  Links benötigen eine Internetverbindung und öffnen in einem neuen Tab.
- „Feedback geben“ öffnet in der Seitenübersicht und im Footer der
  DWD-Quellen denselben Dialog. Er erklärt vor dem Wechsel zu GitHub, dass
  die Rückmeldung öffentlich ist. Schließen oder Escape führt zum jeweiligen
  Einstieg zurück, ohne die Seite zu wechseln.
- Nordatlantik- und regionale Seegangskarten unterstützen einen eigenen
  Inline-Zoom bis 3× mit Verschieben und Tastaturbedienung; sichtbare Zoom-
  Steuerelemente werden nicht eingeblendet. Bei 1× wird die Karte vollständig und zentriert
  ohne Beschnitt dargestellt. Doppeltipp oder Doppelklick vergrößern sie auf
  1,5×; das Bild darf beim Zoom über sein Kartenfeld hinausragen.
  Kartenhorizont-Indikatoren werden während des Zooms ausgeblendet. Ein Tap
  oder Klick öffnet dort keine Lightbox; beim Seitenwechsel werden die
  Zoom-Zustände zurückgesetzt. Pointerbedingter Fokus zeigt keinen Rahmen;
  bei Tastaturfokus bleibt ein sichtbarer Fokusindikator erhalten.
- Nordatlantik und die vier regionalen Seiten bieten ein optionales Daumenkino
  der vorhandenen Karten. Jede Karte bleibt zwei Sekunden sichtbar, auch bei
  den ungleichen Nordatlantik-Prognoseabständen. Eine kompakte Symbolsteuerung
  oberhalb der Karte zeigt den Horizont
  und die Position als Harvey Ball. Das Daumenkino startet bei +00h; bei
  aktivierter Bewegungsreduktion startet es pausiert und ohne Crossfade.
  Im Querformat sind Bericht und Zeitreihe vorübergehend ausgeblendet. Die
  Wetterlage wird beim Öffnen eingeklappt und ihr vorheriger Zustand beim
  Schließen wiederhergestellt.
- Regionale Berichte werden beim App-Start, bei Netzrückkehr und Pull-to-Refresh
  vorab geladen. Die 16 zugehörigen Karten werden nur im Seegang-Zeitfenster
  (07/19 UTC ± 90 Minuten) mit stabilen URLs und `cache: no-cache` zur
  HTTP-Revalidierung abgerufen und im Service-Worker-Karten-Cache gespeichert.
- Offline: Der letzte erfolgreiche Bildstand je Karte bleibt sichtbar, auch
  nach Resize- oder Orientation-Änderungen; ein Offline-Banner zeigt den
  Zustand an. Berichte stehen offline nur zur Verfügung, wenn ein erfolgreicher
  Abruf lokal gespeichert wurde; andernfalls zeigt die Seite den fehlenden
  Stand an.
- Mobiltelefon-Portrait (Viewports bis 767 px): Die Landseite zeigt sechs
  Karten – die beiden sichtbaren Europa-+36h-Karten stehen rechts neben der
  Bodenanalyse, die drei unteren Wetterkarten in drei gleich breiten Spalten.
  Auf der Höhenwetter-Seite sind je Zeile nur die ersten beiden Karten
  sichtbar. Im Landscape bleiben alle Karten erhalten.

```mermaid
flowchart TD
  App[App Container] --> Pages[Carousel / Pages]
  Pages --> Boden[Wetterlage und Seewetter]
  Pages --> NordseeBericht[Seegang Nordsee mit Zeitreihe]
  Pages --> OstseeBericht[Seegang Ostsee mit Zeitreihe]
  Pages --> Nordatlantik[Seegang Nordatlantik]
  Pages --> MittelmeerWest[Seegang Mittelmeer West mit Zeitreihe]
  Pages --> MittelmeerOst[Seegang Mittelmeer Ost mit Zeitreihe]
  Pages --> Hoehenwetter[Höhenwetter]
  Pages --> Texte[DWD-Quellen]
  Pages --> Land[Landkarte]
  App --> Uebersicht[Seitenübersicht]
  Uebersicht --> Feedback[Feedback geben]
  Texte --> Feedback
  Feedback --> Formular[Gemeinsames GitHub-Formular]
  Nordatlantik --> NaKarten[Seegangskarten +00/+36/+60/+84h]
  Nordatlantik --> NaBericht[Streckenwetterbericht-Panel]
  NordseeBericht --> RegionaleZeitreihe[DWD-Zeitreihe und Kartenabgleich]
  OstseeBericht --> RegionaleZeitreihe
  MittelmeerWest --> RegionaleZeitreihe
  MittelmeerOst --> RegionaleZeitreihe
  Pages --> Cards[Overlay Karten]
  Cards --> Lightbox[Lightbox]
  Lightbox --> Image[Hauptbild - Seitenverhältnis bleibt erhalten]
  Lightbox --> Peek[Peek links / rechts]
  Lightbox --> Arrows[Pfeile dynamisch]
  Lightbox --> Elastic[Elastic Pan + Soft Clamp]
  Lightbox --> Overlay[Hintergrund / Overlay]
  Lightbox --> Wetterlage[Wetterlage-Overlay Bodenanalyse]
  RegionaleZeitreihe --> Tide[Gezeitenphase für Nordsee]
  RegionaleZeitreihe --> Meteogram[Zeitreihe links nach rechts]
  RegionaleZeitreihe --> Areas[Seegebiete untereinander]
  App --> Gestures[Gesten / Pfeiltasten]
  App --> Theme[Automatischer Dark Mode]
  App --> Refresh[Auto-Zyklus + Pull-to-Refresh]
  App --> OfflineBanner[Offline-Banner]
  App --> Persistence[Letzter Bildstand je Karte]
```
