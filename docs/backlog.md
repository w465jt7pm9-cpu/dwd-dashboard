# 📊 DWD Dashboard – Mini Backlog

> **Historisches Archiv, Stand 16.12.2026:** Dieser Backlog wird nicht mehr
> als aktive Planungsquelle gepflegt. Maßgeblich für Stories,
> Akzeptanzkriterien und Status sind die
> [GitHub Issues](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues)
> und das [Product Backlog](https://github.com/users/w465jt7pm9-cpu/projects/1).
> Die [unsortierten Ideen](#-ideen-unsortiert) und fachlichen Notizen unten
> bleiben als historische Vorarbeit erhalten; sie sind nicht automatisch
> geplante Issues. Angaben und Status in diesem Archiv können veralten.

> v1.18.0 (2026-12-16): US-054 ergänzt eine Kartenansicht zur Auswahl von
> Seegebieten in allen fünf integrierten Berichten. Küstenlinien und
> Referenzpunkte sind offline verfügbar; die vollständige Liste bleibt nutzbar.
>
> v1.17.0 (2026-12-15): US-056 ergänzt die schwebende Höhenwetter-Legende
> als Planungshilfe. Die responsive Darstellung und Touch-Bedienung sind auf
> iPhone und iPad abgenommen; die Preview ist freigegeben.
>
> v1.16.0 (2026-12-13): US-053 ordnet ergänzende DWD-Quellen und
> Küstenbeobachtungen neu; der Seitenwechsler bleibt nach dem Schließen des
> Daumenkinos im Querformat am Berichtskopf.
> Release-1.15 (2026-12-11): US-043 bis US-047 ergänzen regionale Gruppen-
> auswahl und Gruppenfilter im aktuellen Bodendruck-Seewetterbericht.
> Windstärke 6 wird auch nach Zusätzen im Mittelfristbericht hervorgehoben.
> Release-1.14 (2026-12-10): US-040 ergänzt Bodendruck & Seewetter;
> US-041 stellt die zuletzt aktive Carousel-Seite beim Neustart wieder her;
> US-042 ergänzt sechs Sammelgruppen für die Nordatlantik-Gebietsauswahl.
> Die verbleibenden Seiten sind neu geordnet.
> Release-1.13 (2026-12-06): Daumenkino für regionale und Nordatlantik-Karten.
> Release-1.12 (2026-12-05): US-035 ergänzt Inline-Zoom für Nordatlantik-Karten;
> US-036 ermöglicht die Auswahl von Seegebieten in den fünf integrierten
> Zeitreihen. Das responsive Filterpanel hebt die Überschrift hervor und zeigt
> sie mit „Alle anzeigen“ gemeinsam in einer Kopfzeile; die Feldset-Beschriftung
> bleibt für Screenreader erhalten.
> Release-1.11 (2026-11-29): Inline-Zoom für regionale Seegangskarten und
> Verbesserungen der Wetterlage-Hervorhebungen.
> Release-1.10 (2026-11-27): US-031 ergänzt vier regionale Integrationsseiten
> für Nordsee, Ostsee und das westliche sowie östliche Mittelmeer und lädt
> deren Berichte und Karten im Hintergrund vor; Akzeptanzkriterien,
> Offline-Abnahme und vollständige Testsuite sind abgeschlossen.
> Release-1.9.1 (2026-11-27): US-032 repariert Offline-Start und Karten-Cache
> des Service Workers.

---

# 🧭 KANBAN ÜBERSICHT

> Kurzindex. Alle Story-Details stehen gesammelt und numerisch sortiert in „📦 BACKLOG DETAILS" weiter unten.

### Status-Icons der Story-Überschriften

Das Icon vor der US-Nummer zeigt den Status im Story-Detail:
🟥 TODO, 🟨 ZUR ABSTIMMUNG, 🔄 IN ARBEIT, ✅ DONE, 🚫 ENTFALLEN.
Das ausgeschriebene Statusfeld war für diesen archivierten Stand maßgeblich;
die aktuelle Planung und der aktuelle Status stehen auf GitHub.

## 🟥 TODO

- US-006 – Wind-gegen-Strom Erkennung (Nordsee)
- US-017 – UI-Texte für Internationalisierung strukturieren
- US-049 – Carousel-Seiten ein- und ausblenden
- US-055 – DWD-Quellen nach Produktart einordnen und externe Navigation kennzeichnen
- US-057 – Wünsche und Fehler strukturiert melden
- US-058 – Seegebiete im Nord- und Ostsee-Textbericht auf einer Karte auswählen

## ✅ DONE

- US-001 – Menü vollständig entfernen
- US-002 – Navigation über Gesten/Tasten
- US-003 – Aktualisierung per Pull-to-Refresh
- US-004 – Dark Mode automatisch übernehmen
- US-005 – Metadaten entfernen
- US-007 – Visuelle Qualität und ruhige Darstellung optimieren
- US-008 – Cache-Strategie & Refresh-Zyklus (Datenzyklus-Optimierung)
- US-009 – Zoom- und Navigationsverhalten im Bildmodus verbessern
- US-010 – Pan- und Zoom-Verhalten im Bildmodus verbessern (Elastic UX)
- US-011 – Seegangskarten Nordsee integrieren (dritte Seite)
- US-012 – Seegangskarten Ostsee integrieren (vierte Seite)
- US-013 – Einheitlichen Aktualisierungszyklus für alle Seegangskarten anwenden
- US-014 – Offline-Unterstützung mit gecachtem Kartenzugriff optimieren
- US-015 – Datenzyklus für Bodenwetter-Analyse- und Prognosekarten korrekt abbilden
- US-016 – Wetterlage-Overlay mit Offline-Unterstützung integrieren
- US-018 – Seewetter-Overlay lesbarer strukturieren
- US-019 – Seewettertext vorab online cachen
- US-021 – Kompaktes Inhaltsfenster in der gezoomten Seegang-Ostsee-Lightbox
- US-022 – Kompakte Nordsee-Zeitreihe in der Seegang-Nordsee-Lightbox
- US-023 – Gezeitenphasenindikator in der DWD-Nordsee-Zeitreihe
- US-020 – Kompakte Darstellung von DWD-Seewetter-Zeitreihen
- US-024 – DWD-Quellformat-Verträge und Parser-Regressionstests
- US-025 – Responsive Safe Area für die Nordsee-Zeitreihe
- US-026 – Startseiten-Grid im Mobiltelefon-Portrait anpassen
- US-027 – Bodenluftdruckkarte im Mobiltelefon-Portrait unverzerrt zoomen
- US-028 – Seewetter-Karten im Mobiltelefon-Portrait reduzieren
- US-029 – Höhenwetter-Karten im Mobiltelefon-Portrait reduzieren
- US-030 – Seegangskarten und Streckenwetterbericht Nordatlantik integrieren
- US-031 – Regionale Seegangskarten und Zeitreihen integrieren
- US-032 – Service-Worker-Offline-Start und Karten-Cache reparieren
- US-033 – Inline-Zoom für regionale Seegangskarten
- US-033.1 – Animierte Zeithorizontansicht
- US-034 – Windstärke in der Wetterlage schneller erfassbar machen
- US-035 – Nordatlantik-Kartenansicht an regionale Seegangskarten angleichen
- US-036 – Seegebiete in Seewetter-Zeitreihen auswählen
- US-037 – UX/UI der regionalen Seegangseiten elegant prüfen
- US-039 – Daumenkino für Nordatlantik-Karten
- US-040 – Nordatlantik-Startseite mit Bodenluftdruck und Seewetterberichten
- US-041 – Zuletzt aktive Seite beim Neustart öffnen
- US-042 – Nordatlantik-Gebiete gruppenweise auswählen
- US-043 – Ostsee-Gebiete gruppenweise auswählen
- US-044 – Nordsee-Gebiete gruppenweise auswählen
- US-045 – Gebiete im westlichen Mittelmeer gruppenweise auswählen
- US-046 – Gebiete im östlichen Mittelmeer gruppenweise auswählen
- US-047 – Nordsee und Ostsee im aktuellen Seewetterbericht gruppenweise auswählen
- US-048 – Carousel-Seiten über eine optionale Thumbnail-Leiste direkt öffnen
- US-050 – Lange regionale Wetterlage lesbar statt gestaucht darstellen
- US-051 – Kartenlegende als Lesehilfe für die Bodenluftdruckkarte
- US-052 – Projekt über GitHub Sponsors dezent unterstützen
- US-053 – Seewetter-Linkseite auf ergänzende DWD-Quellen ausrichten
- US-054 – Seegebiete auf einer Karte auswählen
- US-056 – Höhenwetter-Karten als Planungshilfe verstehen

---

# 📦 BACKLOG DETAILS

Alle Stories in numerischer Reihenfolge, unabhängig vom Status.

---

## ✅ US-001 – Menü vollständig entfernen

**Status:** DONE
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-checklist.md` → Abschnitt 2 (Topbar + Thumbbar entfernen)

**Beschreibung**
Als Nutzer möchte ich kein oberes Menü sehen, damit die Anzeige auf die Inhalte fokussiert bleibt.

**Akzeptanzkriterien**

- Menü wird nicht angezeigt
- Keine Funktionen gehen verloren

---

## ✅ US-002 – Navigation über Gesten/Tasten

**Status:** DONE
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-checklist.md` → Abschnitt 3 (Navigation zyklisch)

**Beschreibung**
Als Nutzer möchte ich per Pfeiltasten (Desktop) und Swipe (Mobile) navigieren.

**Akzeptanzkriterien**

- Links-/Rechts-Tasten funktionieren am PC
- Swipe funktioniert auf iPad/iPhone
- Navigation ist zyklisch

---

## ✅ US-003 – Aktualisierung per Pull-to-Refresh

**Status:** DONE
**Priorität:** Mittel

👉 **Umsetzung:** siehe `docs/copilot-checklist.md` → Abschnitt 4 (Pull-to-Refresh)

**Beschreibung**
Als Nutzer möchte ich durch Herunterziehen aktualisieren statt eines Buttons.

**Akzeptanzkriterien**

- Pull-to-Refresh funktioniert auf Touch-Geräten und Trackpad
- Nur auf Seiten 0–2 aktiv
- Nur im oberen Startzustand aktiv
- Kein zusätzlicher visueller Hinweis

---

## ✅ US-004 – Dark Mode automatisch übernehmen

**Status:** DONE
**Priorität:** Mittel

👉 **Umsetzung:** siehe `docs/copilot-checklist.md` → Abschnitt 5 (Theme automatisch)

**Beschreibung**
Als Nutzer möchte ich keinen Night-Mode-Schalter, sondern eine automatische Anpassung an das System.

**Akzeptanzkriterien**

- System-Dark-Mode wird erkannt
- Live-Wechsel wird übernommen
- Kein Toggle vorhanden

---

## ✅ US-005 – Metadaten entfernen

**Status:** DONE
**Priorität:** Niedrig

👉 **Umsetzung:** siehe `docs/copilot-checklist.md` → Abschnitt 6 (Statuslogik bereinigen)

**Beschreibung**
Land, Höhe und Seegang sollen nicht mehr als Text dargestellt werden.

**Akzeptanzkriterien**

- Keine sichtbaren Titel (Land, See, Höhe)
- Keine globale Statusanzeige
- Bild bleibt alleinige Informationsquelle

---

## 🟥 US-006 – Wind-gegen-Strom Erkennung (Nordsee)

**Status:** TODO
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Wind gegen Strom“

---

### 🧑‍✈️ Beschreibung

Als erfahrener Skipper in der Nordsee
möchte ich erkennen, ob Wind und Gezeitenströmung gegeneinander laufen
damit ich kritische Seebedingungen (steile, kurze und brechende Wellen) frühzeitig einschätzen und vermeiden kann

---

### 🌊 Fachliche Idee

Wetterkarten allein reichen nicht aus, um reale Seebedingungen zu bewerten.
Erst die Kombination aus Wind- und Strömungsrichtung ergibt ein realistisches Bild der See.

Besonders kritisch:

- Wind gegen Strom
- starker Strom + mittlerer bis starker Wind
- flache Bereiche (Küsten, Seegatten, Wattenmeer)

---

### ✅ Akzeptanzkriterien

**Basis**

- [ ] Windrichtung wird berücksichtigt
- [ ] Strömungsrichtung wird berücksichtigt
- [ ] Winkel zwischen beiden wird berechnet

**Logik**

- [ ] Unkritisch: Winkel < 90°
- [ ] Erhöht: Winkel ≥ 120°
- [ ] Kritisch: Winkel ≥ 150°

- [ ] Bewertung berücksichtigt zusätzlich:
  - Strömung > 0.5 kn
  - Wind > 4 Bft

**Darstellung**

- [ ] Kein neues Menü
- [ ] Darstellung als Badge oder Overlay
- [ ] visuelle Zustände:
  - ✅ ok
  - ⚠ warning
  - 🔴 kritisch

**System**

- [ ] Nur aktiv auf Seiten 0–2
- [ ] Lightbox bleibt unbeeinflusst
- [ ] Funktioniert auf Desktop und Touch

---

### 🧠 Definition of Done

- Nutzer erkennt ohne Zusatzinfos:
  👉 „Hier wird die See unangenehm“
- Bewertung ist in < 2 Sekunden visuell erfassbar
- Keine zusätzliche Interaktion erforderlich

---

### 💡 Nutzen

- realistischere Einschätzung von Seegang
- bessere Entscheidungsgrundlage für Navigation
- erhöhter Sicherheitsaspekt

---

## ✅ US-007 – Visuelle Qualität und ruhige Darstellung optimieren

**Status:** DONE
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „UI-Polish / Visual Refinement“

---

### 🧑‍💻 Beschreibung

Als Nutzer
möchte ich eine ruhige, klare und visuell hochwertige Darstellung der Wetterkarten
damit ich die Inhalte schnell erfassen kann, ohne durch UI-Elemente oder harte Übergänge abgelenkt zu werden

---

### 🎯 Zielbild

- maximale Fokussierung auf die Bilder
- minimale, aber klare visuelle Rückmeldungen
- konsistente und „ruhige“ Benutzeroberfläche

---

### ✅ Akzeptanzkriterien

**Karten-Darstellung**

- [ ] Karten haben abgerundete Ecken (z. B. Border-Radius)
- [ ] Karten haben einen subtilen Schatten (Depth-Effekt)
- [ ] Keine visuellen Artefakte beim Skalieren oder Wechseln

---

**Bild-Ladevorgang**

- [ ] Bilder erscheinen weich (Fade-in statt hartem Laden)
- [ ] Keine abrupten Layout-Sprünge
- [ ] Ladezustände bleiben über Badge erkennbar

---

**Navigation / Animation**

- [ ] Seitenwechsel erfolgt mit sanfter Animation
- [ ] Keine ruckartigen Bewegungen
- [ ] Verhalten konsistent auf Desktop und Touch

---

**Status-Badges**

- [ ] Einheitliche Position (oben rechts auf Karten)
- [ ] einheitlicher Stil (Größe, Farbe, Transparenz)
- [ ] vorbereitet für zukünftige Zustände (z. B. ⚠, 🔴)

---

**Interaktion**

- [ ] Dezente Hover-Effekte (nur Desktop)
- [ ] Edge-Tap bleibt erhalten, optional mit leichtem visuellem Feedback
- [ ] Keine zusätzlichen sichtbaren UI-Elemente

---

**Dark Mode**

- [ ] Darstellung ist im hellen und dunklen Modus konsistent
- [ ] Farben wirken in beiden Modi angenehm und nicht grell

---

### 🧠 Definition of Done

- UI wirkt „ruhig“ und nicht technisch oder unruhig
- Nutzer kann sich vollständig auf die Bilder konzentrieren
- Übergänge und Interaktionen wirken flüssig
- keine zusätzliche UI-Komplexität wurde eingeführt

---

### 💡 Nutzen

- bessere Lesbarkeit der Wetterkarten
- geringere kognitive Belastung
- hochwertiger Gesamteindruck
- ideale Grundlage für spätere „smarte“ Features (z. B. Wind-gegen-Strom)

---

## ✅ US-008 – Cache-Strategie & Refresh-Zyklus (Datenzyklus-Optimierung)

**Status:** DONE  
**Priorität:** Hoch

**Hinweis:** Diese Story wird an mehreren Stellen im Backlog als „US-008“ referenziert (z. B. bei US-013, US-015, US-016). Der folgende Copilot-Prompt ist die ursprüngliche fachliche Grundlage dafür.

### 🎯 Ziel

Vermeidung unnötiger Requests und Ermöglichung von Offline-Nutzung durch intelligente Nutzung des DWD-Update-Zyklus.

---

### Copilot Prompt

```text
Optimiere das bestehende DWD Dashboard hinsichtlich Datenverbrauch und Offline-Nutzung.

Kontext:
- Vanilla JavaScript
- Bilder werden regelmäßig neu geladen
- Service Worker ist bereits vorhanden (sw.js)
- DWD-Daten werden nur zu festen Zeiten aktualisiert (00 und 12 UTC, Bereitstellung ca. 07 und 19 UTC)

Ziel:
- Vermeidung unnötiger Bild-Requests
- Nutzung von Cache für Wiederverwendung
- Offline-Funktionalität sicherstellen

---

1. Cache-Strategie

- Nutze bestehende Service Worker Logik
- Bilder sollen:
  - zuerst aus Cache geladen werden
  - nur bei Bedarf aktualisiert werden

---

2. Refresh-Logik anpassen

Aktuell:
- regelmäßiger Timer (REFRESH_INTERVAL_MS)

Neu:
- Prüfe:
  - wann letzter erfolgreicher Refresh war
  - aktuelle Zeit (UTC)
- Nur refreshen wenn:
  - nahe an bekannten Update-Zeiten (z. B. 07 oder 19 UTC)
  - oder Nutzer manuell auslöst

---

3. Offline-Verhalten

- Wenn navigator.onLine == false:
  - keine neuen Requests senden
  - ausschließlich Cache verwenden

---

4. Minimale Integration

- beste Stelle:
  - refreshVisibleImages()
- erweitere dort Logik:
  - optional skip refresh wenn Daten noch „frisch“

---

5. Optional (Bonus)

- Speichere:
  - lastModelRunTimestamp
- einfache Regel:
  - max. 2 echte Refreshs pro Tag

---

6. Constraints

- keine neuen Libraries
- bestehender Service Worker bleibt Grundlage
- keine Änderung der Bildstruktur
- minimal-invasive Änderungen

---

Vorgehen:

1. Analyse der aktuellen Refresh-Logik
2. Einbau einer Zeitprüfung
3. Integration mit bestehendem Cache-System

Keine unnötigen Refactorings durchführen.
```

---

## ✅ US-009 – Zoom- und Navigationsverhalten im Bildmodus verbessern

**Status:** DONE  
**Priorität:** Mittel

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Zoom & Peek Navigation“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich ein Bild im Detailmodus vergrößert betrachten können und gleichzeitig die Nachbarbilder angedeutet sehen  
damit ich Inhalte besser erkennen kann und stets die räumliche Orientierung innerhalb der Bildnavigation behalte

---

### 🎯 Zielbild

- Bild nutzt optimal die verfügbare Bildschirmhöhe
- benachbarte Bilder werden leicht angeschnitten sichtbar
- Navigation erfolgt fließend und nachvollziehbar

---

### ✅ Akzeptanzkriterien

**Zoom-Verhalten**

- [x] Vergrößertes Bild richtet sich primär nach der verfügbaren Fensterhöhe (Viewport-Höhe)
- [x] Das Bild bleibt vollständig sichtbar (kein ungewolltes Abschneiden)
- [x] Seitenverhältnis bleibt erhalten (keine Verzerrung)
- [x] Bild passt sich responsiv an verschiedene Geräte an

---

**Peek-Navigation (Orientierung)**

- [x] Links und rechts vom aktuellen Bild sind angrenzende Bilder leicht angeschnitten sichtbar
- [x] Die Vorschau ist visuell reduziert (z. B. geringere Opacity)
- [x] Nutzer erkennt sofort, dass weitere Inhalte vorhanden sind

---

**Navigation**

- [x] Wischen oder Pfeiltasten verschieben den Fokus fließend zum nächsten/vorherigen Bild
- [x] Das aktuelle Bild gleitet animiert zur Seite, das nächste wird zentral
- [x] Übergänge sind weich und nicht ruckartig

---

**Zyklisches Verhalten**

- [x] Navigation ist endlos (letztes → erstes Bild, erstes → letztes Bild)
- [x] Keine Sackgassen im Navigationsfluss

---

**Integration**

- [x] Bestehende Lightbox-/Zoom-Logik wird erweitert oder ersetzt (keine Doppel-Logik)
- [x] Funktion beeinflusst keine bestehenden Grid- oder Ladefunktionen
- [x] Funktioniert auf Desktop und Touch-Geräten

---

### 🧠 Definition of Done

- Nutzer erkennt intuitiv die Navigation ohne zusätzliche Hinweise
- Bilddarstellung wirkt ruhig, kontrolliert und hochwertig
- Navigation fühlt sich „natürlich“ und flüssig an
- Orientierung innerhalb der Bildfolge ist jederzeit gegeben

---

### 💡 Nutzen

- bessere Lesbarkeit der Wetterkarten
- deutlich verbesserte Benutzerführung
- Reduktion von „Verlorenheitsgefühl“ beim Navigieren
- Vorbereitung für spätere Features (z. B. Vergleich oder Analyse mehrerer Karten)

---

## ✅ US-010 – Pan- und Zoom-Verhalten im Bildmodus verbessern (Elastic UX)

**Status:** DONE  
**Priorität:** Mittel

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Elastic Pan & Clamp Verhalten“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich Bilder im Zoom-Modus frei verschieben können und dabei ein natürliches, „physikalisches“ Verhalten erleben  
damit die Interaktion nicht blockierend wirkt und sich flüssig sowie intuitiv anfühlt

---

### 🎯 Zielbild

- Zoomen und Verschieben fühlt sich frei und natürlich an
- Bewegungen werden nicht abrupt gestoppt
- Bild kann leicht über den Rand hinaus verschoben werden
- nach dem Loslassen kehrt es sanft in den gültigen Bereich zurück

---

### ✅ Akzeptanzkriterien

**Pan-Verhalten**

- [x] Bild kann nach dem Zoomen in alle Richtungen verschoben werden
- [x] Bewegung wird nicht abrupt durch harte Grenzen gestoppt
- [x] Leichte Überbewegung über den sichtbaren Bereich hinaus ist möglich

---

**Elastic / „Gummiband“-Effekt**

- [x] Beim Ziehen über den Rand entsteht ein gedämpfter Widerstand
- [x] Bewegung wird bei zunehmender Entfernung langsamer („Resistance“)
- [x] Verhalten fühlt sich „weich“ statt technisch an

---

**Zurückspringen (Clamp)**

- [x] Beim Loslassen kehrt das Bild automatisch in den gültigen Bereich zurück
- [x] Rückbewegung erfolgt animiert (kein Sprung)
- [x] Animation ist kurz, weich und nicht störend

---

**Zoom-Kombination**

- [x] Verhalten funktioniert unabhängig davon, ob echtes Overflow vorhanden ist
- [x] Auch bei Bildern, die vollständig in den Viewport passen, ist Bewegung möglich
- [x] Zoom + Pan wirken als zusammenhängendes System

---

**Integration**

- [x] Bestehende Lightbox-Struktur wird beibehalten
- [x] Keine Beeinträchtigung von:
  - Swipe-Navigation
  - Zoom-Gesten (Pinch)
- [x] Funktioniert auf Touch- und Desktop-Geräten

---

### 🧠 Definition of Done

- Nutzer kann ein Bild intuitiv bewegen, ohne „gegen Grenzen zu kämpfen“
- Interaktion wirkt flüssig und hochwertig
- Übergang zwischen Ziehen und Zurückspringen ist visuell konsistent
- Verhalten entspricht bekannten Mustern moderner Apps (z. B. Bilder-Viewer)

---

### 💡 Nutzen

- deutlich bessere Benutzererfahrung im Zoom-Modus
- Vermeidung von Frustration durch blockierende Interaktion
- natürlicheres Gefühl bei Touch-Gesten
- Grundlage für erweitertes Zoom- und Navigationsverhalten

## ✅ US-011 – Seegangskarten Nordsee integrieren (dritte Seite)

**Status:** DONE  
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Seegangskarten Nordsee“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich eine eigene Seite mit Seegangskarten für die Nordsee sehen  
damit ich Wellenentwicklung und Seegangsvorhersage übersichtlich und im gleichen Stil wie die anderen Karten interpretieren kann

---

### 🎯 Zielbild

- neue Seite im Dashboard (zusätzlich zu bestehenden Seiten)
- klare, strukturierte Darstellung der Vorhersagezeitpunkte
- visuell konsistent mit bestehendem Grid

---

### ✅ Akzeptanzkriterien

**Seitenintegration**

- [x] Es gibt eine neue Seite im Carousel (Seite für „Seegang Nordsee“)
- [x] Navigation per Swipe, Tastatur und Edge-Tap funktioniert wie auf den anderen Seiten
- [x] Seite fügt sich ohne Layout-Brüche in das bestehende System ein

---

**Bildquellen**

- [x] Bilder werden über `data-base=\"WX_SEE\"` plus `data-path=\"nordsa_..png\"` geladen
- [x] Unterstützte Zeitpunkte:
  - 00
  - 12
  - 24
  - 48
  - 72

---

**Layout (zweizeilig)**

- [x] Darstellung erfolgt in zwei Reihen:

**Zeile 1:**

- [x] nordsa_00.png
- [x] nordsa_12.png

**Zeile 2:**

- [x] nordsa_24.png
- [x] nordsa_48.png
- [x] nordsa_72.png

---

**Visualisierung**

- [x] Bilder werden gleichmäßig verteilt angezeigt
- [x] Karten haben konsistente Größen und Abstände
- [x] Layout ist responsive (Desktop / Tablet / Mobile)

---

**Aktualisierung**

- [x] Seegangskarten werden nur zu sinnvollen Zeitpunkten aktualisiert (~07 UTC und ~19 UTC)
- [x] Kein unnötiger Refresh zwischen den bekannten Veröffentlichungsfenstern
- [x] Integration in bestehende Refresh-Logik (US-008)

---

**Integration mit bestehenden Features**

- [x] Karten unterstützen:
  - Zoom (US-009)
  - Elastic Pan (US-010)
- [x] Karten funktionieren im Offline-Modus (Cache-Strategie)
- [x] Badge-Logik bleibt kompatibel

---

### 🧠 Definition of Done

- Nutzer kann schnell alle relevanten Seegangsvorhersagen erfassen
- Struktur ist intuitiv (früh → spät von oben nach unten)
- Darstellung wirkt ruhig und konsistent mit bestehenden Seiten
- Navigation und Interaktion funktionieren identisch zu anderen Karten

---

### 💡 Nutzen

- Ergänzung der Wetteranalyse um Seegangsdaten
- bessere Einschätzung realer Bedingungen auf See
- logische Erweiterung der bestehenden Kartenstruktur
- Grundlage für spätere Verknüpfung mit Strom-/Windanalyse (US-006)

---

## ✅ US-012 – Seegangskarten Ostsee integrieren (vierte Seite)

**Status:** DONE  
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Seegangskarten Ostsee“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich zusätzlich zur Nordsee-Seite auch Seegangskarten für die Ostsee sehen  
damit ich eine vollständige Übersicht über die Wellen- und Seegangsituation in beiden deutschen Seegebieten erhalte

---

### 🎯 Zielbild

- neue Seite direkt im Anschluss an die Nordsee-Seite
- identischer Aufbau und Bedienung wie bei den Nordsee-Seegangskarten
- kompakte Darstellung der relevanten Vorhersagezeitpunkte

---

### ✅ Akzeptanzkriterien

**Seitenintegration**

- [x] Es gibt eine neue Seite für „Seegang Ostsee“
- [x] Seite folgt direkt auf die Nordsee-Seite im Carousel
- [x] Navigation (Swipe, Tastatur, Edge-Tap) funktioniert identisch

---

**Bildquellen**

- [x] Bilder werden über `data-base=\"WX_SEE\"` plus `data-path=\"ostsa_..png\"` geladen

- [x] Unterstützte Vorhersagezeiten:
  - 00
  - 24
  - 48
  - 72

---

**Layout (zweizeilig)**

**Zeile 1:**

- [x] ostsa_00.png
- [x] ostsa_24.png

**Zeile 2:**

- [x] ostsa_48.png
- [x] ostsa_72.png

---

**Visualisierung**

- [x] Gleichmäßige und ruhige Darstellung der Karten
- [x] Konsistente Größen, Abstände und Darstellung wie bei der Nordsee-Seite
- [x] Responsives Verhalten auf allen Geräten

---

**Aktualisierung**

- [x] Aktualisierung erfolgt nur in sinnvollen Zeitfenstern (~07 und ~19 UTC)
- [x] Integration in bestehende Datenzyklus-Logik (US-008)
- [x] Kein unnötiger Refresh zwischen Veröffentlichungen

---

**Integration mit bestehenden Features**

- [x] Unterstützung für:
  - Zoom (US-009)
  - Peek-Navigation (US-009)
  - Elastic Pan (US-010)
- [x] Kompatibel mit Cache- und Offline-Strategie
- [x] Badge-Logik funktioniert identisch

---

### 🧠 Definition of Done

- Nutzer kann Nordsee- und Ostsee-Seegang nahtlos vergleichen
- Seite wirkt konsistent mit der Nordsee-Seite
- Struktur ist intuitiv (früh → spät)
- Navigation und Interaktion verhalten sich identisch zu allen anderen Seiten

---

### 💡 Nutzen

- vollständige Abdeckung der deutschen Seegebiete
- bessere Vergleichbarkeit von Seegang (Nordsee vs. Ostsee)
- logische Erweiterung der bestehenden Kartenstruktur
- ideale Basis für kombinierte Analysen (z. B. Wind + Seegang + Strom)

---

## ✅ US-013 – Einheitlichen Aktualisierungszyklus für alle Seegangskarten anwenden

**Status:** DONE  
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Globaler Seegang-Datenzyklus“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich, dass alle Seegangsvorhersagekarten unabhängig vom Gebiet konsistent aktualisiert werden  
damit ich mich auf eine einheitliche und verlässliche Datenbasis verlassen kann und keine unnötigen Aktualisierungen stattfinden

---

### 🧠 Fachlicher Hintergrund

Die Seegangsvorhersagekarten des Deutschen Wetterdienstes für europäische Seegebiete unterliegen einem gemeinsamen Zyklus:

- Gebiete:

  - Nordsee
  - Ostsee
  - Mittelmeer
  - Ostatlantik

- Aktualisierung:

  - ca. 07 UTC
  - ca. 19 UTC

- Vorhersagezeiten:
  - 00
    (- 12)
  - 24
  - 48
  - 72 Stunden 【1-9e913b】

---

### 🎯 Zielbild

- Einheitliche Behandlung aller Seegangskarten
- zentral gesteuerte Refresh-Logik
- keine gebietsspezifische Sonderbehandlung mehr

---

### ✅ Akzeptanzkriterien

**Einheitlicher Datenzyklus**

- [x] Alle Seegangskarten verwenden denselben Aktualisierungszeitplan (~07 und ~19 UTC)
- [x] Es wird keine separate Refresh-Logik pro Seegebiet implementiert
- [x] Neue Seegebiete können ohne Anpassung der Zeitlogik ergänzt werden

---

**Refresh-Verhalten**

- [x] Automatische Aktualisierung erfolgt nur in den bekannten Zeitfenstern
- [x] Zwischen den Zeitfenstern werden keine unnötigen Requests ausgelöst
- [x] Manuelle Aktualisierung bleibt möglich

---

**Integration mit Cache-Strategie (US-008)**

- [x] Cache-Gültigkeit orientiert sich am globalen Seegang-Zyklus
- [x] Daten werden maximal bis zum nächsten erwarteten Update verwendet
- [x] Veraltete Karten werden automatisch ersetzt

---

**Skalierbarkeit**

- [x] Struktur erlaubt einfache Erweiterung um:
  - Mittelmeer
  - Ostatlantik
- [x] Keine Duplikation von Zeitlogik in mehreren Komponenten

---

### 🧠 Definition of Done

- Alle Seegangskarten verhalten sich zeitlich identisch
- Aktualisierung erfolgt nur bei real verfügbaren neuen Daten
- System ist erweiterbar ohne Anpassung der Refresh-Logik
- Keine redundanten Netzwerkaufrufe mehr

---

### 💡 Nutzen

- konsistente Nutzererfahrung
- reduzierte Komplexität im Code
- geringerer Datenverbrauch
- Grundlage für skalierbares Seegang-Modul über mehrere Regionen hinweg

## ✅ US-014 – Offline-Unterstützung mit gecachtem Kartenzugriff optimieren

**Status:** DONE  
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Offline-Kartenzugriff mit gecachten Daten"

---

### 🧑‍💻 Beschreibung

Als Segler/Schiffsführer  
möchte ich die aktuell geladenen Wetterkarten auch im Offline-Modus (ohne Internetverbindung) weiterhin anschauen können  
damit ich z. B. bei Fahrt auf dem Wasser auf die zuletzt geladenen Daten zugreifen kann, ohne dass die Anzeige abbricht

---

### 🧠 Fachlicher Hintergrund

Nautischer Use-Case:

- Im Hafen: Wetterkarten aktuell laden (alle Seiten durchblättern, damit sie gecacht sind)
- Ablegen: Flugmodus/Offline-Modus aktivieren
- Auf See: Karten zu allen Seiten sollten weiterhin angezeigt werden, nicht leer sein
- Im nächsten Hafen: Internet wieder aktiv, Karten werden dann neu aktualisiert

Technisch:

- Service Worker cached Bilder bereits korrekt
- Verbesserung: `app.js`-Logik unterscheidet jetzt zwischen "gecacht aber offline" und "echtem Fehler"

---

### 🎯 Zielbild

- Carousel funktioniert offline uneingeschränkt
- Alle Seiten zeigen gecachte Bilder, auch wenn sie nicht manuell geladen wurden
- Badge-System markiert Offline-Status deutlich sichtbar
- Beim Zurückkommen online aktualisieren sich die Karten transparent

---

### ✅ Akzeptanzkriterien

**Offline-Navigation**

- [x] Seitenwechsel (Swipe, Tastatur, Edge-Tap) funktioniert offline
- [x] Gecachte Bilder werden angezeigt, auch wenn Seite offline nie explizit geladen wurde
- [x] Kein leeres „Fehler" oder „offline"-Badge für Bilder im Cache

---

**Cache-Strategie**

- [x] Service Worker liefert gecachte Bilder im Offline-Modus
- [x] App.js unterscheidet zwischen „nie geladen" (Error-Badge) und „offline, aber gecacht" (Offline-Badge)
- [x] Keine Doppelanfragen beim Seitenwechsel offline
- [x] Fenstergrößen-/Orientierungswechsel offline behalten den letzten Bildstand sichtbar

---

**Rückkehr online**

- [x] Beim Zurückkommen online werden Bilder mit Offline/Error-Badges automatisch neu geladen
- [x] Badges ändern sich von Offline/Error zu Loading, dann zu OK
- [x] Transparent ohne unnötige Reload-Animationen

---

**Offline-Banner**

- [x] Banner bleibt sichtbar während Offline
- [x] Zeitstempel des letzten erfolgreichen Refreshes wird angezeigt
- [x] Klare Mitteilung: „Offline · letzter Stand HH:MM:SS"

---

### 🧠 Definition of Done

- [x] Alle Seiten bleiben navigierbar, auch offline
- [x] Gecachte Karten bleiben sichtbar, auch nach Resize/Orientation-Change
- [x] Service Worker und App.js arbeiten nahtlos zusammen
- [x] Keine Regressionen bei Online-Navigation oder Lightbox

---

### 💡 Nutzen

- [x] bessere maritime Nutzung (Offline auf dem Wasser)
- [x] Sicherheit: Zugriff auf letzte bekannte Bedingungen
- [x] Reduktion von Frustration bei Connectivity-Problemen
- [x] PWA-Stärke: echte Offline-Fähigkeit sichtbar machen

---

## ✅ US-015 – Datenzyklus für Bodenwetter-Analyse- und Prognosekarten korrekt abbilden

**Status:** DONE
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Bodenwetter-Datenzyklus“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich, dass Bodenwetter-Analyse- und Prognosekarten entsprechend ihrem tatsächlichen Veröffentlichungs- und Modellzyklus behandelt werden  
damit ich jederzeit die aktuellsten verfügbaren Daten sehe und keine unnötigen Aktualisierungen stattfinden

Zusätzlich möchte ich weiterhin verfügbare DWD-Prognosekarten sehen, wenn der DWD einzelne Vorhersagehorizonte aus dem Angebot nimmt, damit die Prognosedarstellung vollständig und aktuell bleibt.

---

### 🧠 Fachlicher Hintergrund

Die Bodenwetterkarten des Deutschen Wetterdienstes folgen einem festen meteorologischen Ablauf:

- Analysekarten:

  - werden nur zu den Hauptterminen aktualisiert:
    - 00 UTC
    - 12 UTC 【1-d9724f】

- Prognosekarten:
  - basieren auf Modellläufen (00 und 12 UTC)
  - werden erst **mehrere Stunden nach Modellstart verfügbar**, typischerweise:
    - ca. 07 UTC (für den 00 UTC Lauf)
    - ca. 19 UTC (für den 12 UTC Lauf)
  - Modellläufe liefern Vorhersagen mit festen Offsets (z. B. H+36, H+60 und H+84)

👉 Ein Modelllauf ist erst nach Abschluss der Berechnung verfügbar, was einige Stunden dauern kann 【2-fe6845】

**Aktuelle Anforderungsergänzung (07.11.2026):** Der DWD hat diese Änderung am 01.11.2026 aus produktionstechnischen Gründen umgesetzt und stellt `ico_tkboden_na_048.png` seitdem nicht mehr bereit. Für die Prognosekarten soll daher der bisherige Horizont `+48h` durch `+60h` und der bisherige Horizont `+60h` durch `+84h` ersetzt werden. Die ergänzenden Akzeptanzkriterien sind abgestimmt.

---

### 🎯 Zielbild

- Dashboard zeigt immer den neuesten verfügbaren Modelllauf
- keine unnötigen Aktualisierungen zwischen Modellläufen
- klare Trennung zwischen Analyse (Ist-Zustand) und Prognose (Vorhersage)

---

### ✅ Akzeptanzkriterien

**Analyse vs. Prognose**

- [x] Analysekarten werden ausschließlich zu 00 und 12 UTC als „neu“ erkannt
- [x] Prognosekarten werden korrekt dem jeweiligen Modelllauf zugeordnet (00 oder 12 UTC)
- [x] H+Werte werden als Stunden nach Modellstart interpretiert

---

**Verfügbarkeitslogik**

- [x] Karten des 00 UTC Modelllaufs werden erst ab ca. 07 UTC geladen
- [x] Karten des 12 UTC Modelllaufs werden erst ab ca. 19 UTC geladen
- [x] Vor diesen Zeitpunkten erfolgt kein unnötiger Refresh

---

**Refresh-Verhalten**

- [x] Automatische Aktualisierung erfolgt nur bei erwarteter neuer Datenverfügbarkeit
- [x] Zwischen Modellläufen werden keine identischen Daten mehrfach geladen
- [x] Manuelle Aktualisierung bleibt möglich

---

**Integration mit Cache (US-014 / US-008)**

- [x] Cache-Gültigkeit richtet sich am Modelllauf (00/12 UTC)
- [x] Daten bleiben mindestens bis zum nächsten Modelllauf gültig
- [x] Alte Modellläufe werden automatisch ersetzt

---

**Einheitliche Zeitlogik**

- [x] Analyse- und Prognosekarten verwenden eine gemeinsame Zeitlogik
- [x] Zeitlogik ist zentral implementiert (keine Duplikate)
- [x] Neue Kartentypen können diese Logik direkt übernehmen

**Verfügbare Prognosehorizonte**

- [x] Die bisherige +48h-Karte lädt künftig `ico_tkboden_na_060.png` und wird als +60h bezeichnet
- [x] Die bisherige +60h-Karte lädt künftig `ico_tkboden_na_084.png` und wird als +84h bezeichnet
- [x] Die beiden +36h-Karten sowie die Reihenfolge der Karten bleiben unverändert
- [x] `ico_tkboden_na_048.png` wird nicht mehr als Kartenquelle verwendet
- [x] Ein Regressionstest prüft, dass die erwarteten DWD-Karten für +60h (`ico_tkboden_na_060.png`) und +84h (`ico_tkboden_na_084.png`) verfügbar sind

---

### 🧠 Definition of Done

- Dashboard zeigt stets den aktuell verfügbaren Modelllauf
- keine veralteten Karten werden unnötig neu geladen
- Aktualisierung erfolgt nur zu realen Veröffentlichungszeitpunkten
- Zeitverhalten entspricht dem meteorologischen Workflow des DWD
- Prognosekarten verwenden +60h (`ico_tkboden_na_060.png`) und +84h (`ico_tkboden_na_084.png`) statt der nicht mehr verfügbaren +48h- und bisherigen +60h-Karten
- Die beiden +36h-Karten sowie die bestehende Kartenreihenfolge bleiben unverändert
- Ein Regressionstest bestätigt die Verfügbarkeit der erwarteten +60h- und +84h-Karten und dass `ico_tkboden_na_048.png` nicht mehr als Quelle verwendet wird

---

### 💡 Nutzen

- korrekte Interpretation der Wetterlage
- geringerer Datenverbrauch
- konsistente und verlässliche Darstellung
- Grundlage für datengetriebene Features (z. B. Seegang, Wind-gegen-Strom)

---

## ✅ US-016 – Wetterlage-Overlay mit Offline-Unterstützung integrieren

**Status:** DONE  
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Wetterlage-Overlay & Offline-Cache“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich zur Bodenwetter-Analysekarte die aktuelle Wetterlage samt vollständiger Vorhersage aus dem Seewetterbericht als Text eingeblendet bekommen – auch im Offline-Modus  
damit ich die dargestellte Wetterkarte besser interpretieren kann und auch ohne Internetverbindung eine fundierte Einschätzung erhalte

---

### 🧠 Fachlicher Hintergrund

Der Deutsche Wetterdienst stellt den Seewetterbericht als dedizierte Quelle bereit; als technischer Fallback kann das maritime Open-Data-Produkt FEBQ52 (Verzeichnis `https://opendata.dwd.de/weather/maritime/forecast/german/`) genutzt werden. Dieses enthält u. a.:

- Abschnitt „Wetterlage“
- Zeitstempel (UTC)
- regionale Vorhersagen

Der Text wird nicht als strukturierte API (JSON), sondern als Klartext geliefert und muss:

- dekodiert (Latin‑1)
- geparst (Abschnitt „Aktuelle Wetterlage“ inklusive vollständigem Vorhersageblock)
- und zwischengespeichert werden

---

### 🎯 Zielbild

- Beim Zoom der Bodenanalysekarte wird die aktuelle Wetterlage inklusive vollständiger Vorhersage als Overlay angezeigt
- Darstellung ist dezent und beeinträchtigt nicht die Karteninterpretation
- letzter verfügbarer Bericht bleibt offline verfügbar

---

### ✅ Akzeptanzkriterien

**Datenabruf**

- [x] Seewetterbericht wird aus der dedizierten DWD-Seewetterbericht-Quelle geladen
- [x] Text wird korrekt dekodiert (Latin‑1 → UTF‑8 Darstellung)
- [x] Abschnitt „Aktuelle Wetterlage“ inklusive vollständiger Vorhersage wird zuverlässig extrahiert

---

**Overlay-Darstellung**

- [x] Overlay wird im Zoom-Modus der Bodenwetterkarte angezeigt
- [x] Darstellung ist dezent (halbtransparent, unten positioniert)
- [x] Text ist scrollbar und gut lesbar
- [x] Der Berichtstext wird ohne unnötige führende Leerzeilen dargestellt, auch bei bereits gecachtem Inhalt
- [x] Overlay beeinträchtigt Zoom- und Pan-Gesten nicht

---

**Offline-Unterstützung**

- [x] Letzter geladener Seewetterbericht wird im Cache gespeichert
- [x] Im Offline-Modus wird der zuletzt verfügbare Text angezeigt
- [x] Ein älterer gecachter Stand wird im sichtbaren `Stand:`-Hinweis ab 24 Stunden als `VERALTET` mit Altersangabe gekennzeichnet
- [x] Wenn kein Cache vorhanden ist, wird ein sinnvoller Fallback angezeigt

---

**Aktualisierungslogik**

- [x] Aktualisierung erfolgt nur zu sinnvollen Zeitpunkten (gemäß US-013 / US-015)
- [x] Kein unnötiger erneuter Download desselben Berichts
- [x] Cache wird pro Modelllauf überschrieben (kein Wachstum)

---

**Integration**

- [x] Funktioniert nur bei relevanter Karte (z. B. Bodenanalyse)
- [x] Integration in bestehende Lightbox-/Zoom-Logik
- [x] Kompatibel mit Service Worker und Cache-Strategie (US-008 / US-014)

---

### 🧠 Definition of Done

- Nutzer sieht zur Karte die passende meteorologische Einordnung
- Wetterlage ist auch ohne Internet verfügbar
- Darstellung ist intuitiv und nicht störend
- keine unnötigen Netzwerkanfragen

---

### 💡 Nutzen

- deutlich bessere Interpretation der Wetterkarten
- Verbindung von visuellen und textlichen Informationen
- Offline-Fähigkeit für realen Einsatz (z. B. auf See)
- Aufwertung des Dashboards von „Anzeige“ zu „Entscheidungshilfe“

## 🟥 US-017 – UI-Texte für Internationalisierung strukturieren

**Status:** TODO · **Priorität:** Mittel

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich, dass alle sichtbaren UI-Texte zentral und sprachabhängig gepflegt werden  
damit das Dashboard später ohne Code-Duplikate auf weitere Sprachen erweitert werden kann

---

### 🎯 Zielbild

- Alle UI-Texte liegen zentral in sprachspezifischen Ressourcen
- HTML- und JS-Texte werden über stabile i18n-Keys aufgelöst
- Accessibility-Texte (alt, aria-label) sind vollständig enthalten
- Bestehende Karten-, Refresh-, Cache- und Lightbox-Logik bleibt unverändert

---

### ✅ Akzeptanzkriterien

- [ ] Es existiert eine zentrale Struktur für Übersetzungen (mindestens de, optional en als Platzhalter)
- [ ] Sichtbare Texte in HTML sind nicht mehr hart kodiert, sondern über Keys referenziert
- [ ] Laufzeittexte in JS (Overlay, Fehlermeldungen, Hinweise) werden über i18n-Keys aufgelöst
- [ ] alt- und aria-label-Texte sind in derselben i18n-Quelle gepflegt
- [ ] Fallback-Verhalten ist definiert (fehlender Key, fehlende Sprache)
- [ ] Kein Einfluss auf Datenquellen, Bildpfade, Refresh-Zyklen, SW-Strategie und Badge-Logik

---

### 🔀 Alternativen (Abwägung vor Umsetzung)

**Option A – Leichtgewichtiges eigenes i18n-Modul (empfohlen)**

- Ansatz: kleine t()-Funktion, Sprachdateien (z. B. locales/de.json), data-i18n-Attribute in HTML
- Vorteile: minimal-invasiv, kein Dependency-Risiko, passt zu Vanilla-JS-Stack
- Nachteile: mehr manuelle Disziplin bei Keys/Struktur

**Option B – Reines JS-Dictionary ohne data-i18n (Render im Code)**

- Ansatz: Texte nur in JS-Objekten, DOM-Texte werden programmatisch gesetzt
- Vorteile: keine Anpassung an HTML-Attributen nötig
- Nachteile: schlechtere Trennung von Struktur und Inhalt, tendenziell unübersichtlicher

**Option C – Externe i18n-Bibliothek (z. B. i18next)**

- Ansatz: vollständiges i18n-Framework mit Interpolation/Pluralisierung
- Vorteile: sehr mächtig, langfristig gut skalierbar
- Nachteile: zusätzliche Abhängigkeit, mehr Setup, für aktuellen Umfang vermutlich überdimensioniert

---

### 🧭 Entscheidungspunkt (Product)

Vor Implementierung wird eine Option verbindlich festgelegt:

- [ ] Option A umsetzen
- [ ] Option B umsetzen
- [ ] Option C umsetzen
- [ ] Vertagen / nur Textinventar erstellen

**Empfehlung aktuell:** Option A (beste Balance aus Aufwand, Wartbarkeit, geringer Invasivität).

---

### 🚫 Nicht im Scope dieser US

- Automatische Übersetzung der Inhalte
- Fachliche Änderung von Wettertexten oder Bildbeschreibungen
- Umbau der bestehenden Daten- und Cache-Logik
- UI-Redesign

---

## ✅ US-018 – Seewetter-Overlay lesbarer strukturieren

**Status:** DONE  
**Priorität:** Mittel

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Seewetter-Overlay lesbarer strukturieren“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich den eingeblendeten Seewettertext in der Lightbox klarer strukturiert sehen  
damit ich Wetterlage, Vorhersage und Aktualitätsstand schneller erfassen kann, ohne lange im Text suchen zu müssen

---

### 🎯 Zielbild

- Der Overlay-Text bleibt vollständig erhalten
- Die wichtigsten Informationen sind schneller erfassbar
- Die bestehende Lightbox-Bedienung bleibt unverändert robust
- Keine Änderung an Datenquelle, Cache-Logik oder Refresh-Zyklen

---

### ✅ Akzeptanzkriterien

**Struktur**

- [x] Der Zeitstempel `Stand:` wird im Overlay optisch klar und dauerhaft am Anfang angezeigt
- [x] Abschnittsüberschriften wie `Wetterlage` und `Vorhersage` sind visuell hervorgehoben
- [x] Seegebiete im Seewettertext sind visuell hervorgehoben
- [x] Wochentage im Seewettertext sind visuell hervorgehoben
- [x] Windangaben mit `6-7` werden als Starkwind visuell hervorgehoben
- [x] Windangaben ab `8` werden als Sturmwarnung visuell hervorgehoben
- [x] Hervorhebung greift nur bei Windangaben (nicht bei Seegangshöhen in Metern)
- [x] Der Fließtext bleibt vollständig scrollbar und unverändert vollständig lesbar

**Interaktion**

- [x] Scrollen im Overlay funktioniert weiterhin sauber auf Touch und Desktop
- [x] Zoom-, Pan-, Swipe- und Schließen-Gesten der Lightbox werden nicht beeinträchtigt
- [x] Die Darstellung funktioniert auch bei langen Vorhersagetexten stabil

**Technik**

- [x] Keine Änderung an Fetch-, Fallback-, Offline- und Cache-Logik
- [x] Keine neue Library
- [x] Änderungen bleiben minimal-invasiv

---

### 🔀 Umsetzungsoptionen

**Option A – nur visuelle Strukturierung (festgelegt)**

- `Stand:` nach oben
- `Wetterlage` und `Vorhersage` hervorheben
- Seegebiete und Wochentage im Text hervorheben
- `6-7` als Starkwind markieren, `8+` als Sturmwarnung markieren (nur in Windzeilen)
- sonst kein neues Verhalten

Vorteile:

- kleinster Eingriff
- geringstes Risiko
- sofort spürbarer Nutzen

Nachteile:

- lange Forecasts bleiben weiterhin vollständig offen

**Option B – visuelle Strukturierung plus einklappbare Vorhersage**

- alles aus Option A
- zusätzlicher Toggle für Vorhersageblock

Vorteile:

- ruhigeres Overlay bei langen Texten
- Fokus zunächst auf Wetterlage

Nachteile:

- etwas mehr UI- und Interaktionslogik
- höheres Risiko für Nebenwirkungen

---

## ✅ US-019 – Seewettertext vorab online cachen

**Status:** DONE  
**Priorität:** Hoch

👉 **Umsetzung:** siehe `docs/copilot-prompts.md` → Abschnitt „Seewettertext vorab online cachen“

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich, dass der aktuelle Seewettertext bereits online im Hintergrund geladen und lokal gespeichert wird, bevor ich die Bodenanalyse-Lightbox öffne  
damit ich nach dem Ablegen ohne Mobilfunknetz den aktuellen Seewetterbericht weiterhin verfügbar habe

---

### 🎯 Zielbild

- Der Seewettertext wird bei bestehender Internetverbindung frühzeitig geladen
- Offshore steht der zuletzt verfügbare Text auch ohne vorheriges Öffnen der Lightbox bereit
- Die Lightbox zeigt weiterhin sofort den gecachten Text
- Die bestehende Karten-, Cache- und Lightbox-Logik bleibt stabil

---

### ✅ Akzeptanzkriterien

**Vorab-Laden**

- [x] Der Seewettertext wird bereits bei normaler Nutzung der App im Hintergrund geladen, ohne dass die Lightbox zuvor geöffnet werden muss
- [x] Das Vorab-Laden erfolgt nur, wenn eine Internetverbindung besteht
- [x] Bereits aktuelle Inhalte werden nicht unnötig mehrfach geladen

**Offline-Nutzung**

- [x] Nach erfolgreichem Vorab-Laden bleibt der zuletzt gespeicherte Seewettertext offline verfügbar
- [x] Die Bodenanalyse-Lightbox zeigt offline den zuletzt gespeicherten Text, auch wenn sie vor Netzverlust nie geöffnet wurde
- [x] Wenn noch kein Text geladen werden konnte, bleibt das bestehende Offline-Fallback-Verhalten erhalten

**Aktualisierungslogik**

- [x] Die Aktualisierung orientiert sich an sinnvollen Veröffentlichungszeitpunkten des Seewetterberichts
- [x] Ein neuer Bericht ersetzt den vorherigen Cache-Eintrag
- [x] Kein unkontrolliertes Cache-Wachstum

**Technik / Constraints**

- [x] Keine neue Library
- [x] Keine Beeinträchtigung von Zoom, Pan, Swipe und bestehender Lightbox-Bedienung
- [x] Änderungen bleiben minimal-invasiv
- [x] Bestehende Bild-Refresh-Logik bleibt fachlich unverändert

---

### 🔀 Umsetzungsoptionen

**Option A – stilles Preload beim App-Start / Seitenwechsel (festgelegt)**

- Hintergrund-Fetch bei App-Start oder beim Aufruf der Land-Seite
- Lightbox nutzt später nur noch den Cache

Vorteile:

- kein zusätzlicher UI-Aufwand
- passt gut zum Hafen-/Ablege-Workflow

Nachteile:

- braucht saubere Trigger-Logik, damit nicht unnötig oft geladen wird

**Option B – zusätzlich manueller Sicherungs-Trigger**

- wie Option A
- plus expliziter Button oder Aktion zum Vorab-Sichern

Vorteile:

- maximale Kontrolle vor dem Ablegen
- für kritische Nutzung robuster

Nachteile:

- zusätzlicher UI-Eingriff
- mehr Bedienoberfläche

---

## ✅ US-020 – Kompakte Darstellung von DWD-Seewetter-Zeitreihen

**Status:** DONE
**Priorität:** Hoch

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich die DWD-Seewettervorhersagen für Nord- und Ostsee in einer kompakten, leicht lesbaren Tabellen- bzw. Zeitreihen-Darstellung sehen  
damit ich Wind, Böen, Seegang und Wetterentwicklung über mehrere Tage schnell erfassen kann, ohne die langen Rohtexte der DWD-Seewetterberichte lesen zu müssen

---

### 🎯 Zielbild

- Zeitachse verläuft horizontal von links nach rechts
- Seegebiete werden untereinander in klaren Zeilen dargestellt
- Kompakte, übersichtliche Tabellen- bzw. Zeitreihenansicht
- Windrichtung als meteorologische Herkunftsrichtung visualisiert
- Wellenhöhe numerisch in Metern
- Wetterereignisse als Kürzel oder Symbol
- Textuelle Wetterlage unmittelbar vor der Zeitreihen-Tabelle
- Wetterlage und Zeitreihe beziehen sich auf denselben DWD-Datenstand
- Die Zeitreihe ist beim initialen Öffnen eingeklappt und kann bewusst geöffnet werden

---

### 🗂️ Datenquellen

Primär:

- DWD „Seewettervorhersagen Ostsee“ (FEBQ52-Inhalt)
- URL: https://www.dwd.de/DE/leistungen/seevorhersageostsee/seevorhersagenostsee.html?nn=16102

Alternativ:

- DWD OpenData (Produktkennung FEBQ52)
- Basis: https://opendata.dwd.de/weather/maritime/forecast/german/

Enthaltene Gebiete umfassen unter anderem:

- Skagerrak
- Kattegat
- Belte/Sund
- Kieler Bucht
- Mecklenburger Bucht
- Westlich Rügen
- Boddengewässer Ost
- Südliche Ostsee
- Zentrale Ostsee
- Nördliche Ostsee
- Rigaischer Meerbusen

Hinweis:

- Es werden ausschließlich DWD-Text- und Zeitreihenprodukte verwendet, ohne eigene Bild- oder Karteninterpretation

---

### 🧭 Fachliche Regeln

**Windrichtungen (meteorologische Herkunftsrichtung)**

| Richtung | Symbol |
| -------- | ------ |
| W        | →      |
| NW       | ↘      |
| N        | ↓      |
| SW       | ↗      |
| O        | ←      |
| S        | ↑      |

**Wetterkürzel / Symbole**

| DWD       | Anzeige                |
| --------- | ---------------------- |
| RAIN      | 🌧                      |
| SH        | 🌦                      |
| TS        | ⛈⚠ (roter Warnbadge)   |
| FOG       | ☰⚠ (3 Striche, U+2630) |
| MIST / BR | ⚌⚠ (2 Striche, U+268C) |

---

### ✅ Akzeptanzkriterien

**AK1 – Zeitachse**

- [x] Gegeben eine DWD-Seewetterzeitreihe
- [x] Wenn die Daten dargestellt werden
- [x] Dann müssen die Vorhersagezeitpunkte horizontal von links nach rechts angeordnet sein

**AK2 – Mehrere Seegebiete**

- [x] Gegeben eine DWD-Ostseevorhersage
- [x] Wenn die Daten aufbereitet werden
- [x] Dann müssen alle enthaltenen Seegebiete dargestellt werden

**AK3 – Winddarstellung**

- [x] Gegeben eine Windrichtung und Windstärke
- [x] Wenn die Tabelle erzeugt wird
- [x] Dann müssen Richtung und Beaufort-Wert in einer kompakten Zelle kombiniert dargestellt werden
- [x] Beispielzellen: ↘6, →5, ↓4

**AK4 – Seegang**

- [x] Gegeben eine signifikante Wellenhöhe
- [x] Wenn die Tabelle erzeugt wird
- [x] Dann muss die Wellenhöhe in Metern angezeigt werden

**AK5 – Wetter**

- [x] Gegeben Wetterereignisse im DWD-Bericht
- [x] Wenn ein Ereignis vorhanden ist
- [x] Dann soll ein Symbol oder Kürzel angezeigt werden

**AK6 – Keine Bildanalyse**

- [x] Gegeben DWD-Textprodukte
- [x] Wenn Vorhersagen erzeugt werden
- [x] Dann sollen ausschließlich die bereits vom DWD interpretierten Text- und Zeitreihenprodukte verwendet werden und keine eigene Wetterinterpretation aus Wetterkarten erfolgen

**AK7 – Textuelle Wetterlage**

- [x] Gegeben ein verfügbarer DWD-Seewetterbericht
- [x] Wenn die Zeitreihe dargestellt wird
- [x] Dann wird die textuelle Wetterlage unmittelbar vor der Tabelle angezeigt
- [x] Der Zeitstempel `Stand:` ist in der kombinierten Ansicht genau einmal sichtbar
- [x] Wetterlage und Zeitreihe beziehen sich auf denselben Bericht bzw. Datenstand
- [x] Der Abschnitt `Wetterlage und -entwicklung:` wird ohne unnötige Zeilenumbrüche kompakt mit dem anschließenden Text dargestellt
- [x] Der Wetterlage-Bereich passt seine Höhe dynamisch an die Textmenge an und erzeugt bei kurzen Texten keinen unnötigen Leerraum
- [x] Die Zeitreihe nutzt den verbleibenden verfügbaren Platz und bleibt unabhängig scrollbar
- [x] Die Zeitreihe ist beim initialen Öffnen eingeklappt und wird erst durch die Öffnen-Aktion angezeigt
- [x] Der Text bleibt vollständig lesbar und scrollbar
- [x] Der zuletzt verfügbare Text wird im Offline-Modus aus dem bestehenden Cache angezeigt
- [x] Wenn kein Text verfügbar ist, bleibt die Zeitreihe dennoch nutzbar

---

### 📈 Nutzen

Der Anwender erhält eine kompakte, nautisch nutzbare Übersicht, die die
textuelle Wetterlage mit der schnellen Lesbarkeit und fachlichen Qualität der
vom DWD bereitgestellten Zeitreihen verbindet. Die Wetterlage liefert den
meteorologischen Kontext zur erwarteten Entwicklung und erleichtert dadurch
die Einordnung der tabellarischen Einzelwerte.

---

## ✅ US-021 – Kompaktes Inhaltsfenster in der gezoomten Seegang-Ostsee-Lightbox

**Status:** DONE  
**Priorität:** Mittel

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich in der gezoomten Lightbox der Seite „Seegang Ostsee“ pro aktuell geöffneter Karte ein kompaktes Inhaltsfenster sehen  
damit ich Zeitbezug, Kontext und die kompakte Ostsee-Zeitreihen-Übersicht direkt in der Lightbox zur Verfügung habe, ohne dass die eigentliche Bildansicht überladen wirkt

---

### 🎯 Zielbild

- Das Inhaltsfenster wird nur in der Ostsee-Lightbox eingeblendet und bleibt auf diese Seite begrenzt
- Es erscheint als optisch abgesetztes Overlay im Lightbox-Fenster und nimmt dabei nur einen begrenzten Teil der Höhe ein
- Es zeigt die kompakte Zeitreihen-Ansicht mit Wind, Böen, Welle und Wetter für die aktuelle Karte
- Der Inhalt kann bei Bedarf zusammengeklappt werden, ohne die Zoom-/Pan-/Swipe-Interaktion zu beeinträchtigen

---

### ✅ Akzeptanzkriterien

- [x] In der Lightbox der Seite „Seegang Ostsee“ wird pro Karte ein kompaktes Inhaltsfenster eingeblendet
- [x] Das Fenster zeigt einen klaren zeitlichen Bezug zu der jeweiligen Vorhersage bzw. dem jeweiligen Bild
- [x] Das Fenster bleibt auf die Ostsee-Lightbox begrenzt und beeinflusst andere Seiten nicht
- [x] Die bestehende Zoom-/Pan-/Swipe-Interaktion bleibt stabil
- [x] Die Darstellung ist als kompakte, scrollbare Zeitreihen-Ansicht umgesetzt und kann bei Bedarf zusammengeklappt werden

### 💡 Ergänzung zur Abgrenzung

- Die eigentliche Zeitreihen-Darstellung ist bereits in US-020 beschrieben; US-021 fokussiert auf die Platzierung, den Kontext und die Integration des Fensters in die Lightbox
- Eine zusätzliche US-022 wäre derzeit nur dann sinnvoll, wenn künftig weitere Interaktionsstufen geplant sind, etwa Filter, Auswahl weiterer Zeiträume oder separate Datenquellen

---

## ✅ US-022 – Kompakte Nordsee-Zeitreihe in der Seegang-Nordsee-Lightbox

**Status:** DONE  
**Priorität:** Mittel

---

### 🧑‍💻 Beschreibung

Als Nutzer  
möchte ich in der gezoomten Lightbox der Seite „Seegang Nordsee“ eine kompakte Zeitreihen-Ansicht der DWD-Seewettervorhersage Nordsee sehen  
damit ich Wind, Böen, Seegang und Wetterentwicklung auch für die Nordsee schnell erfassen kann, ohne die langen Rohtexte der DWD-Seewetterberichte lesen zu müssen

---

### 🎯 Zielbild

- Die Nordsee-Zeitreihe wird direkt in der Nordsee-Lightbox als kompaktes Overlay dargestellt
- Die Zeitachse verläuft horizontal von links nach rechts
- Die Darstellung zeigt mehrere Seegebiete der Nordsee in klaren Zeilen an
- Wind, Böen, Wellenhöhe und Wetter werden in einer kompakten, leicht lesbaren Tabelle angezeigt
- Die Darstellung bleibt auf die Nordsee-Lightbox begrenzt und beeinflusst andere Seiten nicht

---

### 🗂️ Datenquelle

- DWD „Seewettervorhersagen Nordsee“
- URL: https://www.dwd.de/DE/leistungen/seevorhersagenordsee/seevorhersagennordsee.html?nn=16102

---

### ✅ Akzeptanzkriterien

- [ ] In der Lightbox der Seite „Seegang Nordsee“ wird pro Karte ein kompaktes Inhaltsfenster eingeblendet
- [ ] Die Darstellung zeigt die Vorhersagezeitpunkte horizontal von links nach rechts an
- [ ] Die enthaltenen Seegebiete der Nordsee-Vorhersage werden in separaten Zeilen dargestellt
- [ ] Wind und Böen werden kombiniert als Richtung + Beaufort-Wert dargestellt
- [ ] Wellenhöhe wird in Metern angezeigt
- [ ] Wetterereignisse werden als Kürzel oder Symbol dargestellt
- [ ] Die bestehende Zoom-/Pan-/Swipe-Interaktion bleibt stabil
- [ ] Die Darstellung bleibt auf die Nordsee-Lightbox begrenzt und beeinflusst andere Seiten nicht

### 💡 Optionales Feature

- Ein Collapse-/Expand-Button analog zur Ostsee-Zeitreihe, damit die Lightbox bei Bedarf kompakter bleibt

---

## ✅ US-023 – Gezeitenphasenindikator in der DWD-Nordsee-Zeitreihe

**Status:** DONE  
**Priorität:** Mittel

---

### 🧑‍💻 Beschreibung

Als Nutzer eines Nordsee-Wetterdashboards (Segler, Skipper, Offshore-Nutzer)  
möchte ich den aktuellen Stand des Spring-Nipp-Zyklus direkt in der DWD-Zeitreihe sehen  
damit ich Wind, Welle und Wetter im Zusammenhang mit den erwarteten Gezeiten- und Strömungsverhältnissen bewerten kann.

Die Gezeitenphasen-Klassifikation verwendet technisch einen generischen AdG-Generator. Tests sichern die Ergebnisse des Generators gegen offizielle BSH-Referenzdaten ab.

---

### 🎯 Zielbild

- Die bestehende DWD-Nordsee-Zeitreihe wird um einen zusätzlichen Gezeitenindikator erweitert
- Die Gezeitenphase wird mit einem Generator bestimmt, der auf Neumond-, Vollmond-, Erstem-Viertel- und Letztem-Viertel-Daten aufbaut
- Die Darstellung erfolgt als durchgehender Farbbalken in der zweiten Zeile unter Datum/Uhrzeit
- Je Zeitstufe wird ein Textmarker angezeigt (Spring, Mitt, Nipp)
- Der Balken wird pro Zeitstufe (06, 12, 18, 00 UTC) aktualisiert

---

### 🧭 Phasenmodell (astronomisch vereinfacht)

- Das technische Gezeitenalter wird als kontinuierliches Mondalter seit einem Referenz-Neumond berechnet und auf die synodische Mondperiode von rund 29,53 Tagen bezogen
- Die Springzeit dauert 4 Tage, sie entsteht aus Springereignissen rund um Neumond und Vollmond mit einer Springverspätung von ca. 1 Tag
- Nippzeit entsteht aus Nippereignissen rund um Erstes und Letztes Viertel
- Mittzeit ist die Übergangsphase zwischen Springzeit und Nippzeit
- Die Darstellung ist als Orientierungshilfe für die Nordsee ausgelegt und ersetzt keine amtlichen Gezeitenvorausberechnungen des BSH

---

### 🎨 Farbcodierung

- Springzeit: Grün (Marker: Spring)
- Mittzeit: Gelb (Marker: Mitt)
- Nippzeit: Blau (Marker: Nipp)

---

### ✅ Akzeptanzkriterien

**AK1 – Sichtbarkeit**

- [x] Gegeben eine geöffnete DWD-Nordsee-Zeitreihe
- [x] Wenn die Zeitreihe dargestellt wird
- [x] Dann wird oberhalb der Zeitstufen ein Gezeitenbalken angezeigt

**AK4 – Phasenlogik**

- [x] Gegeben ein Prognosezeitpunkt
- [x] Wenn die Zeitreihe erzeugt wird
- [x] Dann wird die Gezeitenphase aus der Generatorlogik abgeleitet
- [x] Und Ubergangsbereiche werden als Mittzeit klassifiziert

**AK6 – Farbcodierung**

- [x] Gegeben eine berechnete Phase
- [x] Wenn der Wert dargestellt wird
- [x] Dann wird Springzeit grün angezeigt
- [x] Und Mittzeit wird gelb angezeigt
- [x] Und Nippzeit wird blau angezeigt

**AK7 – Responsive Darstellung**

- [x] Gegeben ein mobiles Endgerät
- [x] Wenn die Zeitreihe dargestellt wird
- [x] Dann bleibt der Gezeitenbalken synchron zu den Zeitspalten ausgerichtet

**AK8 – Marker in zweiter Datumszeile / Scroll-Sichtbarkeit**

- [x] Gegeben die Nordsee-Zeitreihe mit horizontal scrollbarer Zeitachse
- [x] Wenn der Nutzer in der Zeitreihe horizontal oder vertikal scrollt
- [x] Dann bleibt die zweite Zeile unter der Datums-/Uhrzeitzeile sichtbar und spalten-synchron ausgerichtet
- [x] Und die Phasenkennzeichnung ist je Zeitstufe als Textmarker (Spring, Mitt, Nipp) erkennbar
- [x] Auf schmalen Displays werden stattdessen die Kurzbezeichner Sp, Mt und Np verwendet, damit die Darstellung kompakt bleibt
- [x] Und ein statischer Zeilenlabel-Text kann entfallen

**AK9 – Tooltip**

- [x] Gegeben der Nutzer bewegt den Mauszeiger über ein Segment
- [x] Wenn ein Segment fokussiert wird
- [x] Dann werden mindestens Datum/Uhrzeit und Phase angezeigt

---

### 🔧 Umsetzungsstand Generator-Genauigkeit (Stand 2026-08-13)

- Retardation und Schwellenwerte (`GEOZEIT_SPRING_RETARDATION_DAYS`, `GEOZEIT_SPRING_THRESHOLD`, `GEOZEIT_NEAP_THRESHOLD` in `js/app.js`) sind analytisch für ein 4-Tage-Springfenster mit ca. 1 Tag Verspätung hergeleitet
- Neu-/Vollmond-Zeitpunkte werden über eine gekürzte Meeus-Approximation (`getMeeusMoonPhaseTimeMs`) statt einer rein linearen Zyklusrechnung bestimmt, was die Übereinstimmung mit den offiziellen BSH-Referenzdaten von ca. 65 % auf **ca. 93 %** (730 geprüfte Tage in `tests/gezeiten-bsh-helgoland-2026.json` / `tests/gezeiten-bsh-helgoland-2027.json`, konkret 93,7 % bzw. 92,6 %) angehoben hat
- Die BSH-Referenzdaten (`tests/gezeiten-bsh-helgoland-{2026,2027}.{txt,json}`) sind die alleinige Testquelle: die `.txt` ist die unveränderte BSH-Rohexport-Datei (Zeitzone UTC), die `.json` ist eine geprüfte 1:1-Konvertierung (inkl. `_meta` mit Quelle/Legende) und ersetzt die früheren, separat gepflegten `adg_2026.json`/`adg_2027.json`/`mondphasen_*.json`-Fixtures. Dabei wurde eine Lücke der alten `adg_2027.json` gefunden und behoben (7 fehlende Tage, 25.–31.07.2027)
- Zusätzlich prüft `tests/tide-phase.test.js` die exakten UTC-Zeitpunkte der Mondphasen-Anker (`moonPhase`-Feld aus den BSH-Markern 🌑🌓🌕🌗, 99 geprüfte Ereignisse über beide Jahre) sowie `getTideAgeDays` gegen diese Referenz (Toleranz 30 h bzw. 2 Tage)
- Es gibt nur noch einen einzigen Generator-Pfad (kein separater, abweichender Fallback mehr) – `tests/tide-phase.test.js` prüft die Generator-Ausgabe direkt gegen die BSH-Referenzdaten mit einer Mindesttrefferquote statt exakter Gleichheit
- Bewusste Entscheidung: Die verbleibende Abweichung (~7 %) entsteht durch real variable Springzeit-Verzögerung (u. a. Mond-Perigäum/Apogäum, Deklination), die ein Modell mit fester Retardationskonstante grundsätzlich nicht abbilden kann. Eine Untersuchung (Rundung der Mondphasen-Zeitpunkte auf Kalendertage) verschlechterte die Gesamttrefferquote (93,1 % → 86,2 %) und wurde verworfen. Eine variable, distanzabhängige Retardation wäre der nächste sinnvolle Schritt, wurde aber als Aufwand/Risiko (Overfitting auf nur 2 Referenzjahre) bewusst zurückgestellt
- Die Darstellung bleibt damit, wie im Phasenmodell beschrieben, eine Orientierungshilfe und ersetzt keine amtlichen BSH-Gezeitenvorausberechnungen

---

## ✅ US-024 – DWD-Quellformat-Verträge und Parser-Regressionstests

**Status:** DONE
**Priorität:** Hoch

### Beschreibung

Als Betreiber des Dashboards
möchte ich die bekannten Text- und HTML-Annahmen unserer DWD-Parser als
ausführbare Verträge dokumentieren und gegen versionierte Fixtures testen
damit Änderungen an DWD-Websites oder OpenData-Formaten frühzeitig auffallen,
bevor Wetterlage oder Zeitreihen unvollständig angezeigt werden.

### Zielbild

- Parser-relevante DWD-Marker sind zentral dokumentiert.
- Tests laufen reproduzierbar ohne Live-Netzwerk und ohne zusätzliche Library.
- Eine Änderung oder das Fehlen eines Markers führt zu einem klaren Testfehler.
- Fixture-Aktualisierungen sind bewusst, reviewbar und nicht automatisch.

### Bekannte Vertragsmarker

- `Aktuelle Wetterlage` als Beginn des Wetterlage-Abschnitts
- `Wetterlage und -entwicklung:` auf regionalen Nordsee-/Ostsee-Seiten
- `Vorhersagen von` als Ende des regionalen Wetterlage-Texts
- `Ergänzende Informationen`, `Verwandte Leistungen` und
  `INHALTSVERZEICHNIS` als bekannter HTML-Endmarker
- `Deutscher Wetterdienst`, `Copyright` und `$$` als Feed-Endmarker
- Zeitreihen-Gebietszeile im Format `Gebiet (Position) WT: Temperatur`
- Zeitreihenzeilen mit Wochentag, zweistelliger Stunde und Wind-/Böen-/Wellen-/
  Wetterspalten
- Latin-1 als Zeichensatz des maritimen OpenData-Feeds

### Akzeptanzkriterien

- [x] Eine eigene Regressionstest-Datei oder klar abgegrenzte Tests sichern die
      genannten Verträge gegen lokale Fixtures ab.
- [x] Positive Fixtures prüfen, dass Wetterlage, Vorhersage und Zeitreihenwerte
      vollständig extrahiert werden.
- [x] Negativtests schlagen bei fehlenden, verschobenen oder geänderten
      Schlüsselmarkern kontrolliert fehl.
- [x] Nordsee- und Ostsee-Varianten werden getrennt berücksichtigt, wo ihre
      Quellen unterschiedliche Seitenstrukturen haben.
- [x] Mindestens ein Latin-1-Sonderzeichen wird durch den Decodierpfad geprüft.
- [x] Tests verwenden keine Live-DWD-Anfragen und benötigen keine neue
      Abhängigkeit.
- [x] Änderungen an Fixtures oder Verträgen werden in Test und Dokumentation
      begründet.

### Abgrenzung

- Keine Änderung an Parserlogik, Datenquellen, Cache- oder Refresh-Verhalten.
- Keine Garantie, dass eine Live-DWD-Seite unverändert bleibt; abgesichert wird
  die erkannte Vertragsannahme reproduzierbar gegen einen bekannten Stand.
- Ein optionaler späterer Smoke-Test gegen die Live-Quelle wäre separat zu
  bewerten und dürfte die lokale Regressionstestsuite nicht ersetzen.

---

## ✅ US-025 – Responsive Safe Area für die Nordsee-Zeitreihe

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer eines iPhones mit Dynamic Island im Landscape-Modus
möchte ich, dass die Nordsee-Zeitreihe aus US-022 die verfügbaren Safe Areas und
die tatsächliche Viewport-Größe berücksichtigt,
damit das Inhaltsfenster nicht von Systembereichen verdeckt wird und auch auf
künftigen iPhone-Formaten ohne gerätespezifische Anpassungen lesbar bleibt.

### Zielbild

- Das Inhaltsfenster der Nordsee-Zeitreihe bleibt innerhalb der verfügbaren
  horizontalen und vertikalen Safe Areas.
- Die Größe und Position richten sich nach Viewport und Safe-Area-Insets, nicht
  nach einem bestimmten iPhone-Modell, einer festen Auflösung oder einer
  Dynamic-Island-Größe.
- Die Darstellung bleibt im Portrait-Modus, auf Desktop und auf dem iPad
  unverändert gut nutzbar.
- Die Anpassung funktioniert ohne neue UI, neue Bibliothek oder zusätzliche
  Interaktion.

### Akzeptanzkriterien

**Safe Area und Sichtbarkeit des Inhaltsfensters**

- [x] Gegeben ein iPhone mit Dynamic Island im Landscape-Modus
- [x] Wenn die Nordsee-Zeitreihe aus US-022 geöffnet wird
- [x] Dann liegt kein wesentlicher Inhalt des Inhaltsfensters unter der Dynamic
      Island oder einer seitlichen bzw. oberen Safe Area.
- [x] Die seitlichen Insets werden über die standardisierten CSS-Safe-Area-
      Werte des Geräts berücksichtigt und fallen auf `0px` zurück, wenn sie nicht
      verfügbar sind.
- [x] Das Inhaltsfenster bleibt bei unterschiedlichen Geräteabmessungen,
      Ausrichtungen und vom Betriebssystem gelieferten Safe-Area-Inset-Werten
      vollständig erreichbar.

**Responsive Layout und Zukunftssicherheit**

- [x] Breite, Höhe und Position werden aus dem verfügbaren Viewport berechnet;
      feste Werte für iPhone 17e oder andere konkrete Modelle sind nicht zulässig.
- [x] Ein Wechsel zwischen Portrait und Landscape führt weder zu abgeschnittenen
      Inhalten noch zu horizontalem oder vertikalem Seitenüberlauf.
- [x] Neue iPhone-Auflösungen und Seitenverhältnisse benötigen keine erneute
      gerätespezifische Codeanpassung.
- [x] Das ausgeklappte Inhaltsfenster nutzt im kompakten Landscape-Modus den
      verfügbaren vertikalen Raum bis zu `min(86dvh, 86vh)` und fällt nicht auf
      die allgemeine `56dvh`-Begrenzung zurück.
- [x] Die bestehende Darstellung und Lesbarkeit auf iPad und Desktop bleibt
      erhalten.

**Nicht-Regressionsschutz**

- [x] Lightbox, Zoom, Pan, Peek und Lightbox-Navigation bleiben unverändert
      bedienbar.
- [x] Die Nordsee-Zeitreihe bleibt unabhängig scrollbar und die Zeitspalten
      bleiben synchron ausgerichtet.
- [x] Pull-to-Refresh bleibt nur auf den vorgesehenen Seiten und Zuständen aktiv.
- [x] Offline-Karten, Cache-Status und bestehende Bildquellen bleiben unverändert.
- [x] Bestehende `aria-label`- und `alt`-Texte werden nicht verändert.

### 🧪 Testabschnitt

**Pflichtprüfung auf Geräten**

- [x] Das betroffene iPhone 17e wird im Landscape-Modus in beiden
      Ausrichtungen geprüft.
- [x] Das ausgeklappte Inhaltsfenster nimmt auf dem iPhone 17e im Landscape-
      Modus deutlich mehr als die bisher beobachteten ca. 50 % der Viewport-Höhe
      ein und bleibt vollständig scrollbar.
- [x] Die Nordsee-Zeitreihe wird ein- und ausgeklappt; das Inhaltsfenster bleibt
      vollständig erreichbar und scrollbar.
- [x] Ein Wechsel zwischen Portrait und Landscape erzeugt keinen abgeschnittenen
      Inhalt und keinen horizontalen oder vertikalen Seitenüberlauf.
- [x] Ein iPad wird in Portrait und Landscape geprüft; Größe, Position,
      Scrollbarkeit und Zeitspalten-Synchronität bleiben unverändert.
- [x] Die Zeitreihe und der letzte Kartenstand bleiben nach einem Wechsel in den
      Offline-Modus sowie nach einer Orientierungsänderung verfügbar.

**Bestehende automatisierte Prüfungen**

- [x] `bash scripts/run-tests.sh` läuft nach der Umsetzung erfolgreich durch.
- [x] `git diff --check` meldet keine Formatfehler.
- [x] Die Prüfung erfordert keine neue Browser-Testabhängigkeit; eine spätere
      Browser-Automation ist optional und ersetzt den Gerätetest nicht.

### Abgrenzung

- Keine Änderung an DWD-Datenquellen, Parsern, Refresh-Zyklen oder Service Worker.
- Keine Änderung am fachlichen Verhalten von US-006 oder an der Datenlogik von
  US-022.
- Keine zusätzliche sichtbare Status- oder Summary-Anzeige.

---

## ✅ US-026 – Startseiten-Grid im Mobiltelefon-Portrait anpassen

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Mobiltelefon-Nutzer möchte ich auf der Startseite im Portrait-Modus eine reduzierte Anzahl von Wetterkarten sehen, damit die verbleibenden Karten trotz der geringeren verfügbaren Bildschirmbreite in einer gut lesbaren und komfortabel nutzbaren Größe dargestellt werden können.
Im Landscape-Modus möchte ich dagegen wieder alle verfügbaren Wetterkarten auf der Startseite sehen, da durch die größere Anzeigefläche genügend Platz für die vollständige Darstellung aller Karten vorhanden ist.

### Zielbild

- Im Portrait werden sechs Karten gezeigt: die Bodendruck-/Bodenanalysekarte, die ersten beiden Analyse-/Prognosekarten oben rechts sowie die ersten drei Wetterkarten darunter.
- Die beiden sichtbaren Karten oben rechts stehen im Portrait untereinander, damit kein ungenutzter Rasterbereich entsteht.
- Im Landscape werden alle zehn Startseitenkarten im bestehenden Raster gezeigt.
- Die sichtbaren Karten behalten ihr Seitenverhältnis und werden nicht verzerrt oder abgeschnitten.
- Die übrigen Wetterkarten-Seiten bleiben unverändert.

### Akzeptanzkriterien

- [x] Im Mobiltelefon-Portrait sind genau diese sechs Startseitenkarten sichtbar: Bodendruck-/Bodenanalyse Europa, Europa +36h (12 Uhr Vortag), Europa +36h (00 UTC), Deutschland aktuell, Heute spät und Morgen früh.
- [x] Die beiden sichtbaren Europa-+36h-Karten stehen im Portrait untereinander und nutzen den verfügbaren Bereich rechts der Bodenanalysekarte.
- [x] Die übrigen vier Startseitenkarten werden im Portrait ausgeblendet.
- [x] Beim Wechsel zu Landscape erscheinen alle zehn Startseitenkarten ohne Neuladen; beim Zurückwechseln werden die vier Karten wieder ausgeblendet.
- [x] Die sichtbaren Karten behalten ihr Seitenverhältnis und sind vollständig sowie unverzerrt dargestellt.
- [x] Die im Portrait-Modus angezeigten Wetterkarten bleiben ohne horizontales Scrollen gut lesbar und bedienbar.
- [x] Andere Kartenseiten, Navigation, Lightbox, Cache und Aktualisierung bleiben unverändert.
- [x] Die Änderung wird auf `feature/portrait-weather-grid` entwickelt und getestet; die Produktionsversion auf `main` bleibt währenddessen unverändert.
- [x] Pushes auf den Feature-Branch führen die Testsuite aus und aktualisieren eine eigene öffentliche Cloudflare-Pages-Preview, parallel zur Produktionsversion.
- [x] `bash scripts/run-tests.sh` und `git diff --check` sind erfolgreich.
- [x] Portrait-/Landscape-Wechsel werden zusätzlich manuell auf einem Mobiltelefon geprüft.

### Abhängigkeiten

- Cloudflare Pages muss Git-Integration und automatische Preview-Deployments für den Feature-Branch aktiviert haben.
- Der CI-Workflow führt für Pushes auf `main`, `feature/portrait-weather-grid` und die Feature-Branches für US-027 bis US-029 die Testsuite aus; Pull Requests nach `main` werden ebenfalls getestet.

### Umsetzungslogik

- Die erste Startseite bleibt das einzige betroffene Layout: die beiden oberen Analyse-/Prognosekarten rechts und die unteren drei Wetterkarten werden im Portrait-Modus ausgeblendet.
- Die Ausblendung ist auf Mobiltelefone im Portrait (`max-width: 767px` und `orientation: portrait`) begrenzt; im Landscape-Modus bleibt das bestehende 10-Karten-Raster sichtbar.
- Die beiden sichtbaren oberen rechten Karten werden im Portrait in einer Spalte mit zwei gleich hohen Zeilen angeordnet. So füllt die zweite Karte den zuvor leeren unteren Rasterbereich.
- Die Logik nutzt gezielte CSS-Regeln für die ersten beiden Kartelemente oberhalb und die letzten drei unterhalb der Startseite, statt die komplette Dashboard-Struktur zu verändern.
- Dadurch bleibt die App in Navigation, Lightbox, Refresh-Zyklus, Cache und anderen Seiten unverändert; nur die sichtbare Anzahl der Karten auf der Startseite wird reduziert.
- Die übrigen Wetterkarten-Seiten und das globale Bild-Handling bleiben identisch, damit die vorhandenen Offline- und Swipe-Mechaniken unverändert weiterarbeiten.

---

## ✅ US-027 – Bodenluftdruckkarte im Mobiltelefon-Portrait unverzerrt zoomen

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer eines Mobilgeräts möchte ich die Bodenluftdruckkarte in der
Lightbox auch im Portrait-Modus unverzerrt ansehen und weiter vergrößern können,
damit Kartenformen und Beschriftungen zuverlässig erkennbar bleiben.

### Zielbild

- Die Karte wird beim Öffnen im Portrait passend in der Lightbox angezeigt.
- Das natürliche Seitenverhältnis der DWD-Bildquelle bleibt beim Öffnen und
  weiteren Zoomen erhalten.
- Beschnitt durch die begrenzte Viewportfläche ist von tatsächlicher
  Bildverzerrung und sichtbarer Quellauflösung unterscheidbar.
- Das bereits gut dargestellte Landscape-Verhalten bleibt erhalten.

### Akzeptanzkriterien

- [x] Auf Mobilgeräten im Portrait entspricht das Verhältnis von Bildbreite zu
  Bildhöhe in der Lightbox dem Verhältnis der geladenen Bildquelle; das Bild
  wird in unterstützten mobilen Browsern nicht gestreckt.
- [x] Beim weiteren Pinch- oder Double-Tap-Zoom bleibt das Seitenverhältnis
  unverändert und die Karte lässt sich weiterhin erwartungsgemäß verschieben.
- [x] Die anfängliche Darstellung macht den möglichen Beschnitt klar erkennbar;
  nicht sichtbare Kartenbereiche lassen sich durch Zoom und Pan erreichen.
- [x] Eine etwaige Qualitätsgrenze durch die Pixelauflösung der DWD-Quelle wird
  nicht mit geometrischer Verzerrung verwechselt; die Bildquelle wird nicht
  ohne gesonderte fachliche Entscheidung ersetzt.
- [x] Das vorhandene Landscape-Verhalten der Bodenluftdruckkarte bleibt
  unverändert.
- [x] Lightbox-Navigation, Peek, Schließen sowie Zoom-/Pan-Gesten anderer Karten
  bleiben funktionsfähig.
- [x] Die Umsetzung erfolgt auf einem eigenen Branch
  `feature/us-027-lightbox-portrait`, angelegt auf Basis des aktuellen `main`;
  `main` bleibt bis zur Prüfung und Freigabe unverändert.
- [x] Pushes auf den Feature-Branch führen die Testsuite aus und aktualisieren eine eigene Cloudflare-Pages-Preview, getrennt von der Produktionsversion.
- [x] Die manuelle Prüfung umfasst Mobilgeräte mit iOS und Android in Portrait
  und Landscape sowie die jeweils verfügbaren aktuellen Browser.
- [x] Ein automatisierter Regressionstest prüft die Bildproportionen bei
  initialer und gezoomter Darstellung.
- [x] `bash scripts/run-tests.sh` und `git diff --check` sind erfolgreich.

### Verifikation

- Manuelle Tests auf iPhones und iPads sowie Android-Geräten in Portrait und
  Landscape waren erfolgreich; Zoom, Pan und Lightbox-Navigation funktionieren.
- Die Cloudflare-Pages-Preview und GitHub-Actions-Tests liefen erfolgreich.
- Die vollständige lokale Testsuite und `git diff --check` liefen erfolgreich.

### Abhängigkeiten und Bezug

- Baut auf den allgemeinen Lightbox-/Zoom-Anforderungen aus US-009 und dem
  Pan-/Zoom-Verhalten aus US-010 auf.
- US-026 betrifft ausschließlich das Startseitenraster und bleibt von dieser
  Story unberührt.
- Falls nötig, müssen GitHub Actions und Cloudflare Pages für
  `feature/us-027-lightbox-portrait` als Test- und Preview-Branch konfiguriert
  werden; die Produktions-Branch-Konfiguration bleibt auf `main`.

### Umsetzungslogik

- Die Lightbox begrenzt das Bild auf 96 % der Viewport-Breite und -Höhe und
  verwendet intrinsische Breite und Höhe. Dadurch wird die DWD-Quelle in ihrem
  natürlichen Seitenverhältnis eingepasst, statt im Portrait durch eine feste
  Höhe gestreckt zu werden.
- `object-fit: contain` sichert die proportionale Darstellung innerhalb der
  verfügbaren Maximalmaße; Zoom und Pan verwenden weiterhin die gemeinsame
  Lightbox-Logik.

### Abgrenzung

- Keine Änderung an DWD-Datenquellen, Refresh-Zyklen oder Service Worker.
- Keine Änderung am Startseitenraster aus US-026.
- Keine allgemeine Neugestaltung der Lightbox oder Änderung der Gestensteuerung,
  sofern die Diagnose nicht zeigt, dass sie für die unverzerrte Darstellung
  zwingend erforderlich ist.

---

## ✅ US-028 – Seewetter-Karten im Mobiltelefon-Portrait reduzieren

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer eines Mobiltelefons möchte ich auf der Seewetter-Seite im
Portrait-Modus pro Kartenzeile nur die ersten beiden Vorhersagekarten sehen,
damit die Karten auf dem schmalen Bildschirm größer und leichter bedienbar sind.

### Zielbild

- Im Mobiltelefon-Portrait werden pro Seewetter-Kartenzeile nur die ersten
  beiden Karten angezeigt.
- Die späteren Vorhersagekarten derselben Zeile bleiben im Landscape-Modus
  sichtbar.
- Andere Dashboard-Seiten und deren Kartenraster bleiben unverändert.

### Akzeptanzkriterien

- [x] Im Mobiltelefon-Portrait zeigt jede Seewetter-Kartenzeile mit vier
  Vorhersagekarten ausschließlich die ersten beiden Karten.
- [x] Im Landscape-Modus bleiben alle vier Karten jeder Seewetter-Zeile sichtbar.
- [x] Die im Portrait sichtbaren Karten bleiben vollständig, unverzerrt und
  ohne horizontales Scrollen bedienbar.
- [x] Beim Wechsel zwischen Portrait und Landscape wird die Darstellung ohne
  Neuladen aktualisiert.
- [x] Andere Dashboard-Seiten, Navigation, Lightbox, Cache und Aktualisierung
  bleiben unverändert.
- [x] Die Umsetzung erfolgt auf dem eigenen Branch
  `feature/us-028-seewetter-portrait-cards`, angelegt auf Basis des aktuellen
  `main`; `main` bleibt bis zur Prüfung und Freigabe unverändert.
- [x] Pushes auf den Feature-Branch führen die Testsuite aus und aktualisieren
  eine eigene Cloudflare-Pages-Preview, getrennt von der Produktionsversion.
- [x] Ein automatisierter Regressionstest prüft die Kartenanzahl im Portrait
  und Landscape.
- [x] Die manuelle Prüfung umfasst unterstützte Mobilgeräte mit iOS und Android
  im Portrait und Landscape.
- [x] `bash scripts/run-tests.sh` und `git diff --check` sind erfolgreich.

### Technische Verifikation

- Lokaler Browser und Cloudflare-Preview zeigen bei 390×844 zwei sichtbare
  Karten pro Seewetter-Zeile ohne horizontalen Überlauf; bei 844×390 bleiben
  alle vier Karten sichtbar. Der Wechsel funktioniert ohne Reload.
- Die vollständige Testsuite, der GitHub-Actions-Lauf und das Cloudflare-Pages-
  Preview-Deployment waren erfolgreich.
- Manuelle Prüfungen auf iPads, iPhones und Android-Geräten waren im Portrait
  und Landscape erfolgreich.

### Abhängigkeiten und Bezug

- Baut auf dem responsiven Startseitenraster aus US-026 auf, betrifft aber
  ausschließlich die Seewetter-Seite.
- Das allgemeine Lightbox-Verhalten aus US-009, US-010 und US-027 bleibt
  unverändert.

### Abgrenzung

- Keine Änderung an der Startseite oder den Seegang-, Höhenwetter- und
  Nordsee-/Ostsee-Zeitreihenseiten.
- Keine Änderung an DWD-Datenquellen, Refresh-Zyklen oder Service Worker.
- Keine Änderung an Kartenreihenfolge oder Vorhersageinhalten.

---

## ✅ US-029 – Höhenwetter-Karten im Mobiltelefon-Portrait reduzieren

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer eines Mobiltelefons möchte ich auf der Höhenwetter-Seite im
Portrait-Modus pro Kartenzeile nur die ersten beiden Vorhersagekarten sehen,
damit die Karten auf dem schmalen Bildschirm größer und leichter bedienbar sind.

### Zielbild

- Im Mobiltelefon-Portrait werden pro Höhenwetter-Kartenzeile nur die ersten
  beiden Karten angezeigt.
- Die späteren Vorhersagekarten derselben Zeile bleiben im Landscape-Modus
  sichtbar.
- Andere Dashboard-Seiten und deren Kartenraster bleiben unverändert.

### Akzeptanzkriterien

- [x] Im Mobiltelefon-Portrait zeigt jede Höhenwetter-Kartenzeile mit vier
  Karten ausschließlich die ersten beiden Karten.
- [x] Im Landscape-Modus bleiben alle vier Karten jeder Höhenwetter-Zeile
  sichtbar.
- [x] Die im Portrait sichtbaren Karten bleiben vollständig und ohne
  horizontalen Überlauf bedienbar.
- [x] Beim Wechsel zwischen Portrait und Landscape wird die Darstellung ohne
  Neuladen aktualisiert.
- [x] Andere Dashboard-Seiten, Navigation, Lightbox, Cache und Aktualisierung
  bleiben unverändert.
- [x] Die Umsetzung erfolgt auf dem eigenen Branch
  `feature/us-029-upperair-portrait-cards`, angelegt auf Basis des aktuellen
  `main`; `main` bleibt bis zur Prüfung und Freigabe unverändert.
- [x] Pushes auf den Feature-Branch führen die Testsuite aus und aktualisieren
  eine eigene Cloudflare-Pages-Preview, getrennt von der Produktionsversion.
- [x] Ein automatisierter Regressionstest prüft die Kartenanzahl im Portrait
  und Landscape.
- [x] Die manuelle Prüfung umfasst unterstützte Mobilgeräte mit iOS und Android
  im Portrait und Landscape.
- [x] `bash scripts/run-tests.sh` und `git diff --check` sind erfolgreich.

### Technische Verifikation

- Lokaler Browser und Cloudflare-Preview zeigen bei 390×844 zwei sichtbare
  Karten je Höhenwetter-Zeile ohne horizontalen Überlauf; bei 844×390 bleiben
  alle vier Karten sichtbar.
- Die vollständige Testsuite, der GitHub-Actions-Lauf und das Cloudflare-Pages-
  Preview-Deployment waren erfolgreich.
- Manuelle Prüfungen auf iPads, iPhones und Android-Geräten waren im Portrait
  und Landscape erfolgreich.

### Abhängigkeiten und Bezug

- Baut auf den Portrait-Layouts aus US-026 und US-028 auf, betrifft aber
  ausschließlich die Höhenwetter-Seite.
- Das allgemeine Lightbox-Verhalten aus US-009, US-010 und US-027 bleibt
  unverändert.

### Abgrenzung

- Keine Änderung an Startseite, Seewetter-, Seegang- oder
  Nordsee-/Ostsee-Zeitreihenseiten.
- Keine Änderung an DWD-Datenquellen, Refresh-Zyklen oder Service Worker.
- Keine Änderung an Kartenreihenfolge oder Vorhersageinhalten.

---

## ✅ US-030 – Seegangskarten und Streckenwetterbericht Nordatlantik integrieren

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich die Seegangsvorhersagekarten für den Nordatlantik und den
dazugehörigen Streckenwetterbericht auf einer eigenen Dashboard-Seite gemeinsam
sehen, damit ich Wellenentwicklung und Wetterlage für dieselbe Region zeitlich
aufeinander bezogen beurteilen kann.

### Datenquellen

- DWD-Seegangskarten:
  - `https://www.dwd.de/DWD/wetter/wv_spez/seewetter/na_00.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/seewetter/na_36.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/seewetter/na_60.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/seewetter/na_84.png`
- DWD-Streckenwetterbericht:
  `https://www.dwd.de/DE/leistungen/streckenseewetterbericht/streckenseewetterbericht.html?nn=392762`

### Zielbild

- Eine eigene Seite ergänzt das Dashboard um Seegangskarten und Streckenwetter
  für den Nordatlantik.
- Die vier Karten stehen in zeitlicher Reihenfolge von links nach rechts in
  der oberen Zeile, grenzen ohne Zwischenraum aneinander und füllen die
  jeweiligen Kacheln wie auf den übrigen Seegangseiten.
- Der Streckenwetterbericht erscheint in einem eigenen, darunterliegenden
  Bereich.
- Die Berichtsdarstellung orientiert sich an der kompakten und gut lesbaren
  Darstellung der bestehenden Seegang-Zeitreihe. Die Zeitreihe ist innerhalb
  der Seite eigenständig vertikal und horizontal scrollbar; beim Scrollen
  bleiben Karten, Berichtskopf und Wetterlage sichtbar.

### Akzeptanzkriterien

- [x] Eine eigene Nordatlantik-Seite ist in die bestehende Carousel-Navigation
  integriert; sie folgt direkt auf „Höhenwetter“ und liegt direkt vor
  „Seegang Nordsee“.
- [x] Die obere Kartenzeile enthält genau die vier DWD-Karten in dieser
  Reihenfolge: `na_00.png`, `na_36.png`, `na_60.png`, `na_84.png`.
- [x] Die Vorhersagehorizonte sind verständlich beschriftet und der zeitliche
  Bezug ist von links nach rechts eindeutig.
- [x] Die vier Karten liegen ohne Zwischenräume aneinander und füllen ihre
  Kachelflächen bildfüllend wie die Seegangskarten der übrigen Seiten.
- [x] Der Streckenwetterbericht wird aus der angegebenen DWD-Quelle geladen und
  unterhalb der Karten angezeigt.
- [x] Oberhalb der Zeitreihentabelle stehen der vollständige DWD-Berichtskopf
  („Wettervorhersagen für die Strecke Engl. Kanal - Kanarische Inseln“,
  herausgegeben vom Deutschen Wetterdienst, Seewetterdienst Hamburg), der
  dynamisch aus der Quelle gelesene Ausgabestand sowie der vollständige
  Abschnitt „Wetterlage“.
- [x] Direkt oberhalb der Zeitreihentabelle wird der aus der Quelle gelesene
  Beginn des Vorhersagezeitraums im Format
  `Vorhersagen von {Wochentag, Datum, Uhrzeit} UTC` angezeigt; Datums- und
  Zeitwerte sind nicht fest im Code hinterlegt.
- [x] Die Kartenhorizonte `+00h`, `+36h`, `+60h` und `+84h` werden anhand ihres
  nominalen Horizonts ab dem dynamischen Beginn des Streckenwetterberichts den
  entsprechenden Tabellenzeitpunkten zugeordnet. Nur vorhandene Spalten werden
  markiert.
- [x] Die Karten-Spalten-Zuordnung bleibt auch ohne Farbwahrnehmung eindeutig:
  Ein wiederkehrender Textmarker (z. B. `+36h`) erscheint sowohl an der Karte
  als auch im zugehörigen Spaltenkopf; Farbe ist nur ein zusätzliches Signal.
  Die Ergänzung wirkt dezent und verändert das bestehende Layout nicht
  wesentlich. Die Erläuterung zur nominalen Zuordnung erfolgt nicht über
  zusätzlichen Fließtext im Bericht, um vertikalen Platz zu sparen.
- [x] Die einer Karte zugeordnete Tabellenspalte wird zusätzlich über ihre
  gesamte Höhe dezent mit einer farblich passenden Fläche und klaren vertikalen
  Kanten hervorgehoben. Die wiederkehrenden Textmarker bleiben erhalten; die
  aktuelle „Jetzt“-Kennzeichnung bleibt erkennbar.
- [x] Die fachlichen Vorhersagewerte aus dem Bericht werden als kompakte
  Zeitreihentabelle dargestellt. Gebiete, Zeiträume und Wetterangaben werden
  vollständig und ohne eigenständige Ableitungen übernommen.
- [x] Die Zuordnung der DWD-Berichtsfelder zu den Tabellenspalten wird vor der
  Umsetzung anhand des tatsächlichen Quellformats festgelegt und dokumentiert.
- [x] Die Tabellen-Darstellung orientiert sich an der bestehenden
  Seegang-Zeitreihe und ist mindestens ebenso gut lesbar. Wind und Böen sind
  separat mit Einheit beschriftet, damit hohe Werte nicht in einer Zelle
  zusammengedrängt werden. Die Tabelle scrollt innerhalb der verfügbaren
  Seitenhöhe vertikal und horizontal; dabei bleiben die Seegangskarten und der
  Berichtskopf sichtbar. Auf kleinen Displays ist die variable Wetterlage
  zunächst eingeklappt und kann zum Lesen geöffnet werden. Touch-Scrollen
  innerhalb der Tabelle löst keine Carousel-Navigation aus.
- [x] Auf schmalen Viewports weist ein dezenter Hinweis auf weitere Zeitpunkte
  der horizontal scrollbaren Zeitreihe hin und verschwindet nach der ersten
  horizontalen Scrollbewegung.
- [x] Beim vertikalen Scrollen der Tabelle bleiben die Zeitspaltenüberschriften
  am oberen Rand des Tabellenbereichs sichtbar. Gebiets-/Stationsnamen sowie
  die Zeilenbeschriftungen bleiben beim horizontalen Scrollen links fixiert.
- [x] Der letzte bereits erreichte DWD-Vorhersagezeitpunkt ist in der Tabelle
  durch eine dezente Spaltenhervorhebung und die Kennzeichnung „Jetzt“ erkennbar.
  Die Hervorhebung folgt den UTC-Vorhersagezeitpunkten ohne erneutes Laden der
  Daten; vor Beginn des Vorhersagezeitraums wird keine Spalte markiert.
- [x] Auf breiten Displays stehen die vier Karten nebeneinander; auf schmalen
  Displays werden sie responsiv als 2×2-Raster angeordnet. Der Bericht steht
  darunter über die verfügbare Breite.
- [x] Die Seite bleibt auf Desktop, Tablet und Mobilgeräten ohne horizontalen
  Seitenüberlauf bedienbar. Auf der Nordatlantik-Seite schützen Safe-Area-
  Abstände Inhalte auf iPhones mit Dynamic Island in Hoch- und Querformat vor
  Überdeckung; der Berichtskopf verwendet die seitenweiten Abstände ohne
  zusätzliche horizontale Einrückung. Interaktionen mit der Wetterlage lösen
  keine Carousel-Navigation aus.
- [x] Karten unterstützen bestehende Lightbox-, Zoom- und Pan-Interaktionen;
  Navigation und bestehende Dashboard-Seiten bleiben unbeeinflusst.
- [x] Die zuletzt erfolgreich geladenen Karten und der letzte Bericht bleiben
  entsprechend der bestehenden Cache-Strategie offline verfügbar; bei
  Cache-/Offline-Nutzung bleibt der Ausgabestand sichtbar und der Inhalt als
  zuletzt verfügbar gekennzeichnet.
- [x] Automatische Aktualisierung und manuelle Aktualisierung verhalten sich
  konsistent mit den bestehenden DWD-Karten- und Textintegrationen.
- [x] Fixture-basierte Regressionstests prüfen Kartenquellen, Reihenfolge,
  Beschriftung sowie Extraktion, Vollständigkeit und Tabellen-Darstellung des
  Berichts einschließlich hoher Wind- und Böenwerte, ohne im Standardtestlauf
  vom Live-DWD abhängig zu sein.
- [x] Die vollständige Testsuite und eine manuelle Prüfung der neuen Seite auf
  Desktop und Mobilgeräten sind erfolgreich.
- [x] Umsetzung erfolgt auf `feature/us-030-nordatlantik-streckenwetter`;
  `main` bleibt bis zur Prüfung und Freigabe unverändert.
- [x] GitHub Actions führt für Pushes auf den Feature-Branch die Testsuite aus.
- [x] Pushes auf den Feature-Branch aktualisieren eine eigene Cloudflare-
  Pages-Preview, getrennt von der Produktionsversion; die Preview wird vor
  dem Merge geprüft.
- [x] Die Änderung gelangt erst nach erfolgreicher Prüfung und Freigabe über
  einen Pull Request nach `main`.

### Abgrenzung

- Keine Änderung an bestehenden Nordsee-/Ostsee-Seegangskarten oder deren
  Zeitreihen.
- Keine Änderung an anderen DWD-Seiten, Datenquellen oder Vorhersageinhalten.

---

## ✅ US-031 – Regionale Seegangskarten und Zeitreihen integrieren

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich Seegangskarten und die zugehörige DWD-Zeitreihenvorhersage
für Nordsee, Ostsee sowie das westliche und östliche Mittelmeer gemeinsam auf
eigenen Seiten sehen und nach einer Online-Aktualisierung auch offline verfügbar
haben, damit Kartenhorizonte und regionale Wetterentwicklung zeitlich
vergleichbar bleiben.

### Datenquellen

- Nordsee: `https://www.dwd.de/DE/leistungen/seevorhersagenordsee/seevorhersagennordsee.html?nn=16102`
- Ostsee: `https://www.dwd.de/DE/leistungen/seevorhersageostsee/seevorhersagenostsee.html?nn=16102`
- Westliches Mittelmeer: `https://www.dwd.de/DE/leistungen/seevorhersagemmwest/seewettermittelmeerwest.html`
- Östliches Mittelmeer: `https://www.dwd.de/DE/leistungen/seevorhersagemmost/seewettermittelmeerost.html`

### Zielbild

- Vier zusätzliche integrierte Seiten ergänzen Nordsee, Ostsee, West- und
  Ostmittelmeer; die bisherigen Seiten und Kartenbereiche bleiben erhalten.
- Jede neue Seite zeigt die vier DWD-Seegangskarten `+00h`, `+24h`, `+48h` und `+72h`
  in zeitlicher Reihenfolge oben sowie den passenden Bericht darunter.
- Der Bericht zeigt DWD-Ausgabestand, Wetterlage und den dynamischen
  Vorhersagebeginn; die Zeitreihe übernimmt Gebiete und DWD-Vorhersagewerte.
- Die Darstellungs- und Interaktionsmuster von US-030 werden regionsbezogen
  wiederverwendet: Karten-Zeitreihen-Zuordnung, Jetzt-Markierung, Scrollen,
  Cache/Offline-Fallback und Pull-to-Refresh.
- Berichte und Karten aller vier Regionen werden unabhängig von der sichtbaren
  Seite im Hintergrund aktualisiert. Das geschieht datensparsam: beim
  App-Start, bei Rückkehr ins Netz und bei Pull-to-Refresh, für Karten
  zusätzlich im bestehenden Seegang-Zeitfenster (07/19 UTC ± 90 min), mit
  bedingten Abrufen (ETag/Last-Modified). Ein vollständiger Abruf
  (ca. 3,5 MB) erfolgt nicht in jedem 5-Minuten-Intervall.

### Abhängigkeit

- Der Offline-Kaltstart und die lokale Speicherung der Karten setzen den
  Service-Worker-Fix aus US-032 voraus. US-032 wird zuerst auf einem eigenen
  Branch ab `main` umgesetzt und freigegeben; US-031 baut danach darauf auf.

### Akzeptanzkriterien

- [x] Für alle vier Regionen werden passende DWD-Zeitreihenquellen verwendet;
  Tabellenfelder und Berichtsköpfe werden anhand ihrer Quellformate geparst.
- [x] Nordsee/Ostsee-`caption`- und Wetterlagevarianten sowie Mittelmeer-
  `summary`- und Wetterlagevarianten sind mit Fixture-Tests abgesichert.
- [x] Die Tabellenwerte werden vollständig aus den jeweiligen DWD-Zeitreihen
  übernommen; Wind und Böen erscheinen in getrennt beschrifteten Zeilen.
- [x] Vorhandene Spalten werden dynamisch dem nominalen Kartenhorizont ab dem
  DWD-Vorhersagebeginn zugeordnet; nicht vorhandene Spalten werden ausgelassen.
- [x] Die vier neuen Seiten verwenden `+00h`, `+24h`, `+48h` und `+72h`; die vorhandenen
  Kartenbereiche und ihre Reihenfolge bleiben unverändert.
- [x] Jede Region hat einen eigenen Cache und einen sichtbaren Status für
  aktuellen, gespeicherten, veralteten und Offline-Stand.
- [x] Der letzte gültige UTC-Vorhersagezeitpunkt wird minütlich ohne neuen
  Request markiert; Touch-Scrollen in Wetterlage und Tabelle löst keine
  Carousel-Navigation aus.
- [x] Neue DWD-Berichtsrouten umgehen den Service-Worker-Cache, damit der
  lokale Berichtscache einen nachvollziehbaren Datenstand anzeigt.
- [x] Fixture- und Seitentests prüfen Kartenquellen, Reihenfolge, Parsing,
  Zeitzuordnung und Netzwerk-Routen ohne Live-DWD-Abhängigkeit.
- [x] Eine erfolgreiche Online-Aktualisierung lädt und speichert die Berichte
  aller vier Regionen sowie alle 16 zugehörigen Karten (`+00h`, `+24h`, `+48h`,
  `+72h`), ohne dass jede Seite zuvor einzeln geöffnet werden muss.
- [x] Die Hintergrundaktualisierung aller Regionen erfolgt beim App-Start, bei
  Rückkehr ins Netz und bei Pull-to-Refresh. Karten werden zusätzlich nur im
  Seegang-Zeitfenster und mit bedingten Abrufen aktualisiert; das reguläre
  5-Minuten-Intervall lädt nicht alle Regionen vollständig neu.
- [x] Nach erfolgreicher Aktualisierung sind die vier integrierten Seiten
  einschließlich ihrer zuletzt geladenen Karten und Berichte auch nach einem
  Neustart ohne Netzwerk verfügbar; der gespeicherte DWD-Ausgabestand und der
  Offline-Status bleiben erkennbar.
- [x] Schlägt die Aktualisierung einzelner Datenquellen fehl, bleiben zuvor
  gespeicherte Daten nutzbar; nicht verfügbare oder nicht gespeicherte Inhalte
  werden eindeutig gekennzeichnet und nicht als aktuell ausgegeben.
- [x] Der Offline-Kaltstart und die Verfügbarkeit aller vier Seiten werden
  nach einer Online-Aktualisierung auf Desktop und einem physischen iOS-Gerät
  geprüft; eine Android-Prüfung ist für US-031 nach Abstimmung nicht
  erforderlich.
- [x] Umsetzung erfolgt auf `us-031-regionale-seegangberichte`; `main` bleibt
  bis zur Prüfung und Freigabe unverändert.
- [x] GitHub Actions führt für Pushes auf den Feature-Branch die Testsuite aus.
- [x] Pushes auf den Feature-Branch aktualisieren eine eigene Cloudflare-
  Pages-Preview, getrennt von der Produktionsversion; die Preview wird vor
  dem Merge geprüft.
- [x] Die Änderung gelangt erst nach erfolgreicher Prüfung und Freigabe über
  einen Pull Request nach `main`.

### Abgrenzung

- Keine Änderung an den bestehenden Karten-only-Seiten oder ihrer
  Navigationsreihenfolge.
- Keine Gezeiten- oder Strömungsableitung für das Mittelmeer.
- Keine Änderung an der Nordatlantik-Quelle oder deren Kartenhorizonten.
- Die Reparatur der allgemeinen Service-Worker-Registrierung und des
  App-Shell-Caches erfolgt separat in US-032.

---

## ✅ US-032 – Service-Worker-Offline-Start und Karten-Cache reparieren

**Status:** DONE
**Priorität:** Hoch

### Beschreibung

Als Nutzer möchte ich das Dashboard nach einem Online-Besuch auch ohne
Netzwerkverbindung neu starten und die zuletzt geladenen Wetterkarten weiter
verwenden können, damit die bestehende Offline-Funktion zuverlässig nutzbar
ist.

### Zielbild

- Der Service Worker kontrolliert die Dashboard-Seiten im vorgesehenen
  Deployment-Pfad.
- App-Shell-Ressourcen werden unter ihren tatsächlichen URLs gecacht; falsche
  Pfade oder erfolgreiche HTML-Fallback-Antworten gelten nicht als gültige
  Assets.
- Die zuletzt erfolgreich geladenen DWD-Karten werden lokal gespeichert und
  nach einem Offline-Kaltstart angezeigt.
- Das Verhalten bestehender Seiten bleibt erhalten; die geplanten regionalen
  Seegangsseiten (US-031) bauen für ihre Offline-Verfügbarkeit auf diesem
  allgemeinen Fix auf.

### Akzeptanzkriterien

- [x] Nach einem Online-Aufruf ist der Service Worker aktiv und kontrolliert
  die Dashboard-Seite mit dem erwarteten Gültigkeitsbereich.
- [x] Die vollständige App-Shell wird unter den korrekten URLs gespeichert;
  Installations- oder Precache-Fehler werden nicht durch HTML-Fallbacks als
  Erfolg maskiert.
- [x] Nach einem Online-Aufruf und erfolgreichem Laden der Wetterkarten kann
  das Dashboard offline neu geladen und navigiert werden.
- [x] Zuletzt erfolgreich geladene Karten sind nach Offline-Kaltstart sichtbar
  und als Offline-/letzter Stand gekennzeichnet; fehlende Karten werden nicht
  als erfolgreich geladen ausgegeben.
- [x] Ein Regressionstest prüft Service-Worker-Gültigkeitsbereich,
  App-Shell-Ressourcen und Karten-Cache-Verhalten ohne Live-DWD-Abhängigkeit.
- [x] Bestehende Navigation, Aktualisierung, Cache-Versionierung und
  Online-Verhalten bleiben funktionsfähig.
- [x] DWD-Text- und Berichtsabrufe werden nach Aktivierung des Service Workers
  nicht aus einem veralteten Service-Worker-Cache bedient; ihre
  Offline-Verfügbarkeit bleibt Aufgabe der bestehenden lokalen App-Caches.
- [x] Die Offline-Prüfung umfasst Desktop sowie unterstützte iOS- und
  Android-Browser.
- [x] Umsetzung erfolgt auf `feature/us-032-service-worker-offline` ab `main`;
  `main` bleibt bis zur Prüfung und Freigabe unverändert.
- [x] GitHub Actions führt für Pushes auf den Feature-Branch die Testsuite aus.
- [x] Pushes auf den Feature-Branch aktualisieren eine eigene Cloudflare-
  Pages-Preview, getrennt von der Produktionsversion; die Preview wird vor
  dem Merge geprüft.
- [x] Die Änderung gelangt erst nach erfolgreicher Prüfung und Freigabe über
  einen Pull Request nach `main`.

### Abgrenzung

- Keine Änderung an Kartenquellen, Seitenreihenfolge oder sichtbarer
  Seitengestaltung.
- Keine Hintergrundaktualisierung nicht sichtbarer Seiten; diese ist Teil von
  US-031.

---

## ✅ US-033 – Inline-Zoom für regionale Seegangskarten

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich die regionalen Seegangskarten direkt in ihrer bestehenden
Ansicht vergrößern, verkleinern und verschieben können, damit ich Kartendetails
untersuchen kann, ohne dafür eine andere Darstellung öffnen zu müssen.

### Zielbild

- Die Interaktion gilt für alle Karten der vier US-031-Regionen: Nordsee,
  Ostsee, westliches und östliches Mittelmeer.
- Auf Touchgeräten verändert Pinch-Zoom den Maßstab der Karte direkt im
  bestehenden Kartenfeld. Am Desktop erfolgt der Inline-Zoom per Mausrad oder
  über Zoom-Steuerungen.
- Das Kartenfeld behält seine Größe; Seitenlayout und Viewport werden nicht
  durch die Karten-Zoomgeste verändert.
- Bei Vergrößerung lässt sich der Kartenausschnitt innerhalb des Kartenfelds
  verschieben.
- Die Darstellung bleibt proportional. Die maximale Vergrößerung ist an der
  verfügbaren Bildauflösung orientiert, damit unbegrenztes und unnötig
  unscharfes Zoomen vermieden wird.
- Die Lightbox wird für diese Karten auf allen Geräten nicht geöffnet; sie
  bleibt für Karten anderer Dashboard-Seiten erhalten.

### Akzeptanzkriterien

- [x] Pinch-Zoom funktioniert in der bestehenden Ansicht für die Karten der
  vier regionalen Seiten.
- [x] Pinch-Zoom bleibt am Mittelpunkt zwischen den Fingern verankert und folgt
  dessen Bewegung.
- [x] Am Desktop zoomt das Mausrad die Karte unter dem Mauszeiger inline.
  Sichtbare Plus-, Minus- und Zurücksetzen-Steuerungen werden nicht eingeblendet.
- [x] Die Zoom-Obergrenze liegt bei 3×; Mausrad und Tastatur zoomen nicht über
  diese Grenze oder unter die normale Größe von 1× hinaus.
- [x] Das gezoomte Bild kann optisch über sein Kartenfeld hinausragen und
  Nachbarkarten überdecken; das Kartenfeld selbst behält seine Größe.
- [x] Jede Karte besitzt einen unabhängigen Zoom-/Pan-Zustand. Mausrad-Zoom
  fokussiert die betroffene Karte; `+`/`-` wirken auf genau diese Karte und
  verändern keine andere Karte. Beim Verlassen der regionalen Seite werden
  ihre Zoomzustände zurückgesetzt.
- [x] Ein einfacher Tap oder Klick auf eine regionale Seegangskarte öffnet
  keine Lightbox und löst keinen Ansichtswechsel aus.
- [x] Pan, Pinch und Zoom erhalten das Bildseitenverhältnis und lösen im
  vergrößerten Zustand keinen unbeabsichtigten Seitenwechsel aus.
- [x] Bei 1× ist die gesamte regionale Karte sichtbar; abweichende
  Seitenverhältnisse erzeugen freie Ränder statt abgeschnittener Kartenränder.
- [x] Doppeltipp bzw. Doppelklick zoomt eine Karte bei 1× auf 2× zum
  getroffenen Bildpunkt; dieselbe Geste setzt eine vergrößerte Karte auf 1×
  zurück. `Escape` beendet den Zoom ebenfalls.
- [x] Bei fokussierter Karte verschieben Pfeiltasten den Ausschnitt im
  vergrößerten Zustand; `+`/`-` zoomen die fokussierte Karte.
- [x] Kartenhorizont-Indikatoren werden während des Inline-Zooms ausgeblendet,
  damit sie keine Kartendetails verdecken, und bei Rückkehr auf 1× wieder
  eingeblendet.
- [x] Ein-Finger-Scrollen und Carousel-Navigation im Normalzustand sowie
  Pinch, Pan und Fortsetzung nach erneutem Setzen oder Entfernen eines Fingers
  sind auf iPhone und iPad manuell zu prüfen.
- [x] Browserseitige Seitenvergrößerung außerhalb der Karten bleibt verfügbar.
- [x] Die Lightbox und ihre Bedienung bleiben auf anderen Dashboard-Seiten
  unverändert.
- [x] Zoom, Zurücksetzen, Verschieben, Scrollen und Navigation werden auf
  iPhone, iPad und Desktop manuell geprüft.

### Abhängigkeit

- Baut auf den vier regionalen Seiten aus US-031 auf.

### Abgrenzung

- Keine Änderung an der globalen Lightbox- oder Zoom-Logik anderer Seiten.
- Keine Änderung an Kartenquellen, Kartenreihenfolge, Zeitreihen oder
  Aktualisierungs- und Cacheverhalten aus US-031.

## ✅ US-033.1 – Animierte Zeithorizontansicht

**Status:** DONE

### User Story

Als Nutzer möchte ich die bereits vorhandenen regionalen Seegangskarten
nacheinander in einer Einzelkartenansicht abspielen können und dabei jederzeit
den aktuellen Prognosehorizont erkennen, damit ich die zeitliche Entwicklung
der Vorhersage leichter vergleichen kann.

### Zielbild

- Die optionale Ansicht steht auf allen vier Regionalseiten zur Verfügung.
- Sie zeigt nacheinander die vorhandenen Horizonte `+00h`, `+24h`, `+48h` und
  `+72h`; die normale Viererkartenansicht bleibt der Standard.
- „Daumenkino“ öffnet die Einzelkartenansicht und startet die Animation bei
  `+00h`. Bei aktivierter Betriebssystem-Einstellung „Bewegung reduzieren“
  öffnet sich die Ansicht stattdessen pausiert.
- Abspielen, Pause, vorheriger/nächster Horizont und Rückkehr zur Übersicht
  sind erreichbar.
- Eine hybride Steuerung verwendet vertraute Symbole für die häufigen Aktionen
  sowie Text für den Einstieg und die Rückkehr zur Übersicht.
- Eine separate Anzeige nennt stets den aktuell dargestellten Horizont und
  bleibt auch während des Inline-Zooms sichtbar. Ein Harvey Ball ergänzt den
  Horizont um die Position innerhalb der vier Karten.
- Im Querformat erhält das Daumenkino möglichst viel Platz; der Bericht wird
  währenddessen vorübergehend ausgeblendet und danach wieder angezeigt.
- Die Folge-US ändert weder DWD-Quellen noch Kartenreihenfolge, Cache oder
  Offline-Verhalten und lädt keine zusätzlichen Karten.

### Akzeptanzkriterien

- [x] Auf jeder Regionalseite kann die Einzelkartenansicht gestartet werden;
  sie verwendet ausschließlich die vier bereits angezeigten Karten in ihrer
  bestehenden Reihenfolge.
- [x] „Daumenkino“ öffnet die Einzelkartenansicht bei `+00h` und startet die
  Animation sofort; Pause ist unmittelbar erreichbar.
- [x] Bei aktivierter Einstellung „Bewegung reduzieren“ öffnet „Daumenkino“
  die Einzelkartenansicht bei `+00h` pausiert. Die Wiedergabe kann anschließend
  bewusst gestartet werden; Kartenübergänge erfolgen ohne Crossfade.
- [x] Abspielen wechselt alle zwei Sekunden automatisch zum nächsten Horizont
  und läuft nach dem letzten wieder beim ersten weiter; Pause hält den aktuellen
  Horizont an.
- [x] Automatische Kartenübergänge verwenden ein dezentes Crossfade zwischen
  den vollständigen Kartenbildern (ca. 200–300 ms); manuelle Vor-/Zurück-
  Wechsel erfolgen ohne Effekt. Der Status weist während des Übergangs den
  Zielhorizont eindeutig aus; es werden keine Zwischenkarten berechnet.
- [x] Vorheriger/nächster Horizont funktionieren auch manuell; „Daumenkino
  schließen“ beendet die Animation und stellt die bisherige
  Viererkartenansicht wieder her.
- [x] Die Steuerung kombiniert ein Symbol und den Text „Daumenkino“ für den
  Einstieg sowie ein Übersichtssymbol und „Daumenkino schließen“ für die
  Rückkehr. Vorherige/nächste Karte und Abspielen/Pause verwenden eindeutige
  Symbole.
- [x] Alle Aktionsknöpfe folgen der Farbgestaltung von „Gebiete auswählen“,
  einschließlich Hover- und Fokuszustand; die Horizontanzeige ist visuell
  davon unterscheidbar und wirkt nicht wie ein Knopf.
- [x] Der sichtbare, zugängliche Status zeigt bei jedem Wechsel den richtigen
  Prognosehorizont und bleibt während Zoom und Pan lesbar. Ein kontrastreicher,
  ausreichend großer Harvey Ball zeigt die Kartenposition von einem Viertel
  bis vollständig gefüllt; Screenreader geben zusätzlich „Karte n von 4“ aus.
- [x] Im Hochformat steht die kompakte Daumenkino-Steuerung außerhalb und
  oberhalb des Kartenbilds. Der Horizont erscheint dort nur einmal mit Harvey
  Ball; ein zusätzlicher Karten-Badge verdeckt weder Karte noch Legende. Die
  Karte bleibt vollständig und proportional sichtbar.
- [x] Beim Öffnen des Daumenkinos wird eine geöffnete Wetterlage
  vorübergehend eingeklappt. Sie bleibt im Hochformat bei Bedarf bedienbar;
  beim Schließen des Daumenkinos wird ihr vorheriger Zustand wiederhergestellt.
- [x] Im Querformat nutzt das Daumenkino den verfügbaren Platz für die
  proportionale Karte und ihre Bedienung. Bericht und Zeitreihe sind während
  des Daumenkinos ausgeblendet und nach „Daumenkino schließen“ wieder
  sichtbar; im Hochformat bleiben sie sichtbar.
- [x] Die Animation pausiert bei Karteninteraktion und beim Verlassen der
  Regionalseite; Inline-Zoom, Seitennavigation und Lightbox anderer Seiten
  bleiben unbeeinträchtigt.
- [x] Touch-, Tastatur- und responsive Bedienung funktionieren; automatisierte
  Regressionstests prüfen Reihenfolge, Statusanzeige, Pause und Rückkehr zur
  Übersicht.
- [x] Aktionsknöpfe bieten mindestens 44 × 44 px Touchfläche und eindeutige
  Screenreader-Beschriftungen; am Desktop erläutern Tooltips die Symbole.
- [x] Es entstehen keine zusätzlichen Netzwerkabrufe; bestehende Bildquellen,
  Aktualisierung, Cache und Offline-Darstellung bleiben unverändert.

### Abnahme

- Automatisierte Tests und Browser-Smoke-Tests waren erfolgreich.
- Die Prüfung auf Touchgeräten wurde vom Nutzer als erfolgreich bestätigt.

### Nachträglich abgestimmtes Akzeptanzkriterium

- [x] Der Knopf „Daumenkino“ ist auf allen vier Regionalseiten im Hoch- und
  Querformat vollständig sichtbar und bedienbar, auch auf iPhones mit
  Statusleiste und in der installierten App. Simulierte Sicherheitsabstände
  und ein echtes iPhone werden geprüft.

---

## ✅ US-034 – Windstärke in der Wetterlage schneller erfassbar machen

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich Starkwind- und Sturmhinweise im Wetterlage-Text auf einen
Blick unterscheiden können, damit ich relevante Windgefahren schneller erfasse.

### Zielbild

- Die bestehende Hervorhebung von Wochentagen und Beaufort-Werten bleibt erhalten.
- Begriffe für Starkwind werden dezent amber markiert.
- Sturm- und Orkanbegriffe sowie Beaufort-Werte ab 8 werden einheitlich rot
  markiert; es gibt keine zusätzliche Orkan-Farbstufe.
- Gewitterbegriffe sind violett als eigenständige Wettergefahr hervorgehoben.
  Sturmtief und Sturmzyklone sind rot, „starker Wind“ ist amber; daraus wird
  keine Windstärke am eigenen Standort abgeleitet.
- Der vollständige Wetterlagentext bleibt lesbar und unverändert verfügbar.

### Akzeptanzkriterien

- [x] Starkwind-Begriffe im Fließtext werden amber hervorgehoben.
- [x] Sturm-, stürmisch- und Orkanbegriffe im Fließtext werden einheitlich rot
  hervorgehoben; `Sturmflut` wird nicht als Windwarnung markiert.
- [x] Beaufort 6–7 wird amber, Beaufort 8–12 einschließlich 11 einheitlich rot
  hervorgehoben – in `Wind:`-Zeilen sowie bei expliziten Bft-/Beaufort-Angaben
  im Wetterlage-Fließtext.
- [x] Wochentage und Windgefahren werden sowohl im Wetterlage-Overlay als auch
  in den regionalen Seewetterberichten hervorgehoben. Wellenhöhen und andere
  Zahlen bleiben unverändert.
- [x] Der vollständige Wetterlagentext, Offline-Verhalten und bestehende
  Overlay-Interaktionen bleiben unverändert.
- [x] Parser-/Markup-Regressionstests sichern Klassen, Schweregrad-Zuordnung
  und den Ausschluss von `Sturmflut` sowie Wellenhöhen ab.

### Abhängigkeit

- Erweitert die abgeschlossene Struktur-Hervorhebung aus US-018.

### Abgrenzung

- Keine Änderung an DWD-Datenquellen, Parser-Verträgen, Cache- oder
  Aktualisierungsverhalten.
- Keine weitere Abstufung roter Sturmbegriffe oder Beaufort-Werte ab 8.

---

## ✅ US-035 – Nordatlantik-Kartenansicht an regionale Seegangskarten angleichen

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich die Nordatlantik-Seegangskarten wie die regionalen
Seegangskarten direkt auf der Seite betrachten und vergrößern können, damit ich
Kartendetails untersuchen kann, ohne eine Lightbox zu öffnen.

### Zielbild

- Die Kartenansicht der US-030-Seite entspricht hinsichtlich Kartenfeldern,
  Anordnung und responsiver Darstellung den integrierten regionalen
  Seegangskarten aus US-031.
- Die Kartenbilder werden vollständig, zentriert und unbeschnitten dargestellt;
  abweichende Bildseitenverhältnisse erzeugen freie Ränder.
- Die vier Nordatlantik-Karten behalten ihre bestehenden Horizonte und ihre
  zeitliche Reihenfolge.
- Zoom und Pan erfolgen inline im jeweiligen Kartenfeld nach dem in US-033
  festgelegten Interaktionsmuster. Kartenfelder und Seitenlayout behalten dabei
  ihre Größe.
- Die Horizont-Indikatoren werden während des Inline-Zooms ausgeblendet und bei
  Rückkehr auf 1× wieder eingeblendet.
- Die Lightbox wird für die Nordatlantik-Karten nicht geöffnet. Die Lightbox
  auf anderen Dashboard-Seiten bleibt unverändert.

### Akzeptanzkriterien

- [x] Anordnung, Kartenfelder und responsive Darstellung der vier
  Nordatlantik-Karten entsprechen denen der regionalen Seegangskarten; die
  Horizonte und Reihenfolge aus US-030 bleiben erhalten.
- [x] Die Kartenbilder bleiben vollständig sichtbar, zentriert und
  unbeschnitten; freie Ränder werden bei abweichenden Bildseitenverhältnissen
  statt eines Beschnitts angezeigt.
- [x] Jede Nordatlantik-Karte kann unabhängig inline gezoomt und verschoben
  werden; Gesten und Zoomgrenzen entsprechen US-033.
- [x] Die Bildschärfe beim Inline-Zoom wird auf dem iPhone SE 3 anhand
  derselben Karte und eines vergleichbaren Ausschnitts mit der nativen
  Bildvorschau verglichen.
- [x] Horizont-Indikatoren sind während des Inline-Zooms ausgeblendet und bei
  Rückkehr auf 1× wieder sichtbar.
- [x] Ein einfacher Tap oder Klick öffnet keine Lightbox und löst keinen
  Ansichtswechsel aus.
- [x] Zoom, Pinch und Pan lösen keine unbeabsichtigte Carousel-Navigation aus;
  die normale Seitenbedienung bleibt im nicht gezoomten Zustand möglich.
- [x] Beim Verlassen der Nordatlantik-Seite werden die Zoomzustände
  zurückgesetzt.
- [x] Die Lightbox und ihre Bedienung bleiben auf anderen Dashboard-Seiten
  unverändert.
- [x] Tests prüfen die Kartenansicht und Interaktionen ohne Live-DWD-Abhängigkeit;
  Zoom, Pan, Scrollen und Navigation werden auf Touchgerät und Desktop geprüft.
- [x] Die Umsetzung erfolgt auf einem Feature-Branch ab `main`; `main` bleibt
  bis zur Prüfung und Freigabe unverändert.
- [x] GitHub Actions führt die Testsuite bei Pushes auf allen Branches und bei
  Pull Requests nach `main` aus.

### Abnahme

- Automatisierte Testsuite und Desktop-/Touch-Browser-Smoke-Tests waren
  erfolgreich; die Tests auf `main` waren ebenfalls erfolgreich.
- Die manuelle Prüfung auf Desktop und iPhone SE 3 einschließlich
  Bildschärfevergleich wurde bestätigt.

### Abhängigkeiten

- Verwendet die Nordatlantik-Seite aus US-030 und das Inline-Zoom-Verhalten aus
  US-033.

### Abgrenzung

- Diese Folge-US ersetzt für die Nordatlantik-Karten das US-030-Akzeptanzkriterium
  zur Lightbox-Unterstützung.
- Keine Änderung an DWD-Datenquellen, Kartenhorizonten, Berichtsdarstellung,
  Zeitreihen, Aktualisierung oder Cache-Verhalten.
- Das gemeinsame Inline-Zoom-Verhalten der regionalen Seiten wird für den
  2×-Doppeltipp und die Bilddarstellung mit angepasst; die Lightbox und
  Karteninteraktionen der übrigen Dashboard-Seiten bleiben unverändert.

---

## ✅ US-036 – Seegebiete in Seewetter-Zeitreihen auswählen

**Status:** DONE
**Priorität:** Mittel

**Abnahme:** Preview auf Desktop und iPhone manuell geprüft und freigegeben;
über #10 nach `main` gemergt.

### Beschreibung

Als Nutzer möchte ich in den Seewetter-Zeitreihen nur die für mich relevanten
Seegebiete anzeigen können, damit ich mich auf die Wetterentwicklung für mein
Segelgebiet konzentrieren kann.

### Zielbild

- Die Auswahl gilt für die integrierte Nordatlantik-Seite aus US-030 sowie
  Nordsee, Ostsee und das westliche und östliche Mittelmeer aus US-031.
- Ein kompaktes Auswahlmenü wird über den klar beschrifteten Button
  „Gebiete auswählen · n von x“ geöffnet. Es bietet Mehrfachauswahl per
  Checkboxen sowie die Aktionen „Alle anzeigen“ und „Nur dieses“ je Gebiet.
  Änderungen werden sofort angewendet. Der Button ist visuell und semantisch
  vom Disclosure „Wetterlage“ unterschieden.
- Standardmäßig sind alle verfügbaren Gebiete sichtbar. Ein sichtbarer Hinweis
  zeigt, wenn die Ansicht gefiltert ist, einschließlich der Anzahl sichtbarer
  und insgesamt verfügbarer Gebiete.
- Die Auswahl wird für jede Seite getrennt im lokalen Browserprofil gespeichert
  und steht auch offline zur Verfügung. Sie ist nicht an ein Konto gebunden
  oder zwischen Geräten synchronisiert; innerhalb desselben Browserprofils wird
  sie geteilt. Eine appseitige Ablaufzeit gibt es nicht; die Auswahl bleibt bis
  zum Löschen der Website-Daten erhalten und wird nicht durch eine neue
  Service-Worker-Cache-Version zurückgesetzt.
- Mindestens ein verfügbares Gebiet muss ausgewählt bleiben. Neu in einem
  DWD-Bericht auftauchende Gebiete werden automatisch angezeigt.
- Die Auswahl verändert ausschließlich die Darstellung der Zeitreihe; Karten,
  Wetterlage und die unveränderten DWD-Berichtsdaten bleiben erhalten.

### Akzeptanzkriterien

- [x] Auf allen fünf integrierten Seiten zeigt das Auswahlmenü die aktuell
  verfügbaren DWD-Gebiete der jeweiligen Seite; mehrere Gebiete können
  ausgewählt werden.
- [x] Ohne vorherige Auswahl zeigt die Zeitreihe alle verfügbaren Gebiete in
  ihrer ursprünglichen Reihenfolge.
- [x] Nur ausgewählte Gebiete erscheinen in der Tabelle. Bei aktivem Filter
  sind die Anzahl sichtbarer und insgesamt verfügbarer Gebiete sowie eine
  Aktion „Alle anzeigen“ sichtbar.
- [x] Das letzte ausgewählte verfügbare Gebiet kann nicht abgewählt werden;
  die Bedienoberfläche macht diese Einschränkung verständlich.
- [x] „Alle anzeigen“ stellt sämtliche verfügbaren Gebiete wieder her.
- [x] „Nur dieses“ blendet mit einer Aktion alle anderen Gebiete aus;
  anschließend können weitere Gebiete direkt ergänzt werden.
- [x] Die Auswahl bleibt je Seite unabhängig nach Seitenwechsel,
  Aktualisierung und Neustart erhalten und funktioniert mit dem gespeicherten
  Bericht auch offline.
- [x] Neu in einem aktualisierten DWD-Bericht auftauchende Gebiete werden
  automatisch ausgewählt und angezeigt.
- [x] Ist nach einer Berichtsaktualisierung keines der bisher ausgewählten
  Gebiete mehr verfügbar, werden alle verfügbaren Gebiete angezeigt und der
  Rückwechsel zur vollständigen Ansicht wird kenntlich gemacht.
- [x] Kann die Auswahl nicht dauerhaft gespeichert werden, bleibt sie für die
  laufende Sitzung nutzbar; ein sichtbarer Hinweis erklärt, dass sie nicht
  dauerhaft gespeichert werden konnte.
- [x] Die Darstellung der verbleibenden Gebiete, Zeitspalten, Kartenhorizont-
  und Jetzt-Markierungen sowie der Nordsee-Gezeitenphase bleibt korrekt.
- [x] Wetterlage, Karten, DWD-Daten, Berichtscache und Aktualisierung bleiben
  unverändert; die Auswahl leitet keine Route oder Gebietsempfehlung ab.
- [x] Das Auswahlmenü ist auf Desktop und Touchgeräten bedienbar und
  tastaturzugänglich. Seine Bedienung löst keine Carousel-Navigation aus.
- [x] Die Gebietsauswahl startet über einen beschrifteten Button mit
  `aria-expanded` und `aria-controls`; Escape schließt das Panel und setzt den
  Fokus auf den Button zurück. „Wetterlage“ bleibt ein separates Disclosure.
- [x] Beim Filtern bleiben die Tabellenposition und das geöffnete Auswahlmenü
  möglichst erhalten. Das Menü ist auch auf dem iPhone vollständig bedienbar
  und wird nicht durch den Tabellenbereich abgeschnitten.
- [x] Die Gebietsliste nutzt den verfügbaren Platz responsiv; lange Namen
  werden nur umgebrochen, wenn die verfügbare Breite nicht ausreicht. Bei einer
  Auswahländerung springt die Liste nicht an ihren Anfang.
- [x] Im Auswahlpanel stehen die hervorgehobene Überschrift „Sichtbare
  Seegebiete“ und „Alle anzeigen“ in einer gemeinsamen Kopfzeile; der Button
  bleibt auf Desktop und Touch rechtsbündig. Die Feldset-Beschriftung bleibt
  für Screenreader erhalten.
- [x] Fixture-basierte Tests prüfen Auswahl, Rücksetzen, Unabhängigkeit der
  Seiten, neue Gebiete und Offline-Nutzung ohne Live-DWD-Abhängigkeit.
- [x] Die Darstellung und Bedienung werden auf Desktop und einem physischen
  Touchgerät manuell geprüft.
- [x] Die Umsetzung erfolgt auf einem Feature-Branch ab `main`; `main` bleibt
  bis zur Prüfung und Freigabe unverändert.
- [x] GitHub Actions führt für Pushes auf den Feature-Branch die Testsuite aus.
- [x] Pushes auf den Feature-Branch aktualisieren eine eigene Cloudflare-
  Pages-Preview, getrennt von der Produktionsversion; die Preview wird vor
  dem Merge geprüft.
- [x] Die Änderung gelangt erst nach erfolgreicher Prüfung und Freigabe über
  einen Pull Request nach `main`.

### Abhängigkeiten

- Baut auf den integrierten Berichten aus US-030 und US-031 auf und verwendet
  den gemeinsamen Zeitreihen-Renderer.

### Abgrenzung

- Keine automatische Routenermittlung oder Auswahl anhand des Standorts.
- Keine Änderung an den Zeitreihen in den bestehenden Karten-Lightboxen.
- Keine Änderung an DWD-Datenquellen, Karten, Berichtsabruf oder Cache-Strategie.

---

## ✅ US-037 – UX/UI der regionalen Seegangseiten elegant prüfen

**Status:** DONE
**Priorität:** Hoch

### Beschreibung

Als Produktverantwortlicher möchte ich die vier regionalen Seiten aus US-031
systematisch aus Nutzersicht prüfen und elegante Verbesserungsvorschläge
gemeinsam priorisieren, damit Karten, Bericht und Zeitreihe klar und
verlässlich nutzbar sind.

### Zielbild

- Der erste Prüfumfang sind die vier integrierten Seiten aus US-031:
  Nordsee, Ostsee, westliches und östliches Mittelmeer.
- Die Prüfung verfolgt den Kernablauf der Seiten: Kartenhorizonte +00h, +24h,
  +48h und +72h mit passendem Bericht, Wetterlage und Zeitreihe erfassen;
  ihre zeitliche Zuordnung in der Zeitreihe sowie Vorhersagebeginn und
  „Jetzt“-Markierung verstehen; DWD-Ausgabestand und Aktualität erkennen;
  zwischen Seiten wechseln, Zeitreihen und Wetterlage bedienen sowie
  gespeicherte Inhalte offline nutzen.
- Geprüft werden visuelle Hierarchie, Informationsdichte, Lesbarkeit,
  Verständlichkeit der Daten- und Statusanzeigen, Orientierung zwischen Karten
  und Zeitreihe, Touch-/Tastaturbedienung, Accessibility, responsive Layouts
  und Dark Mode.
- Playwright wird für reproduzierbare Browserabläufe, Viewports und
  Screenshots genutzt, wo es die Fragestellung sinnvoll abdeckt. Fixtures
  sorgen bei automatisierten Vergleichen für stabile DWD-Inhalte; manuelle
  Prüfungen ergänzen reale Touch- und Geräteerfahrungen.
- Eine elegante Lösung ist klar, konsistent und möglichst einfach: vorhandene
  Muster werden bevorzugt, zusätzliche Bedienelemente und visuelle Unruhe
  erhalten einen nachvollziehbaren Nutzwert, und DWD-Inhalte bleiben fachlich
  unverändert. Bei gleichwertigem Nutzen wird die Lösung mit der geringsten
  zusätzlichen Komplexität bevorzugt.
- Ergebnisse benennen gelungene Lösungen und konkrete Reibungspunkte. Jeder
  Befund enthält Seite, Viewport, Zustand und Ablauf, beobachtetes Verhalten,
  Nutzerwirkung sowie einen priorisierten Lösungsvorschlag mit relevanten
  Alternativen oder Abwägungen. Screenshots oder Playwright-Artefakte stützen
  den Befund, wo verfügbar.
- Vorschläge werden nach Nutzerwirkung und Häufigkeit des Ablaufs eingeordnet;
  Umsetzungsaufwand und zusätzliche Komplexität machen die Abwägung sichtbar.
  Die gemeinsame Priorisierung bleibt eine Produktentscheidung.
- Beobachtung, Codeableitung und Hypothese sind klar unterscheidbar.
  Verbesserungsvorschläge werden gemeinsam entschieden; ausgewählte
  Änderungen werden anschließend in denselben relevanten Ansichten und
  Abläufen überprüft.
- Spätere Funktionen werden in dieser ersten Runde nur berücksichtigt, wenn
  sie den Kernablauf der US-031-Seiten sichtbar beeinflussen.

### Akzeptanzkriterien

- [x] Die UX/UI-Prüfung deckt Nordsee, Ostsee, westliches Mittelmeer und
  östliches Mittelmeer ab und folgt dem in US-031 beschriebenen Zusammenspiel
  aus Karten, Bericht, Wetterlage und Zeitreihe.
- [x] Die erste Review-Runde erstellt eine vergleichbare Ausgangsbewertung für
  alle vier Seiten in repräsentativen Desktop- und Mobilansichten.
- [x] Repräsentative Desktop- und Mobilansichten sowie relevante Interaktionen
  werden mit Playwright reproduzierbar geprüft; Desktop und mobile Hoch- sowie
  Querformate werden abgedeckt. iOS-relevante Abläufe werden, soweit mit
  Playwright WebKit und iPhone-Viewport-/Touch-Emulation abbildbar, automatisiert;
  native iOS-Eigenheiten bleiben ergänzend am physischen Gerät zu prüfen.
- [x] Die zeitliche Zuordnung der vier Kartenhorizonte zur Zeitreihe sowie
  Vorhersagebeginn und „Jetzt“-Markierung sind visuell verständlich.
- [x] Status und Kernabläufe aus US-031 werden einbezogen: Aktualisierung,
  gespeicherte beziehungsweise veraltete Daten, Offline-Kaltstart,
  Pull-to-Refresh und Scrollen in Bericht oder Zeitreihe. Browser-Smoke-Tests
  prüfen frische Daten, fehlgeschlagenes Refresh mit erhaltenem veraltetem Stand,
  Offline-Neustart sowie Pull-to-Refresh und horizontales Zeitreihen-Scrollen;
  die Touch-Geste prüft den App-Code, nicht natives iOS-Überscrollen.
- [x] Online werden DWD-Ausgabestand und Abrufzeit unabhängig davon klar
  angezeigt, ob ein aktueller Bericht geladen oder aus dem frischen lokalen
  Cache übernommen wurde; Offline- und Aktualisierungsfehler bleiben eindeutig.
- [x] Bei horizontal überbreiten regionalen Zeitreihen weist ein dezenter,
  kontextbezogener Hinweis auf weitere Zeitpunkte hin und verschwindet nach
  der ersten horizontalen Scrollbewegung.
- [x] Auf Mobilgeräten bleibt das Gebietsfilterpanel kompakt; seine Liste scrollt
  innerhalb des Panels und verdeckt nicht nahezu die gesamte Zeitreihe.
- [x] Der Filteröffner ist ein eindeutig beschrifteter Button („Gebiete
  auswählen · n von x“) und dadurch vom Disclosure-Dreieck der Wetterlage
  unterscheidbar.
- [x] Jeder Befund benennt Seite, Viewport, Zustand, Nutzerwirkung und Priorität
  und trennt Beobachtung von Interpretation; verfügbare Screenshots oder
  Playwright-Artefakte machen ihn nachvollziehbar.
- [x] Lösungsvorschläge berücksichtigen Verständlichkeit, Konsistenz und
  einfache Bedienung und bevorzugen bei vergleichbarem Nutzen die geringste
  zusätzliche Komplexität; gelungene bestehende Muster und fachlich
  unveränderte DWD-Inhalte bleiben erhalten.
- [x] Verbesserungsvorschläge werden gemeinsam priorisiert. Der Hinweis
  „Weitere Zeiten →“ bleibt auf Wunsch des Nutzers in der bestehenden Position;
  Testpersonen bestätigten die Darstellung. Es wurde deshalb keine UI-Änderung
  ausgewählt.

### Erste vergleichende Ausgangsbewertung

**Prüfkontext:** Chromium/Playwright, live geladene DWD-Daten, deutsches Locale,
online, ungefilterter Bericht, Zeitreihe am linken Anfang. Desktop:
1280 × 800; Mobil: 390 × 844. Die vier Seiten wurden jeweils in beiden
Viewports betrachtet. Playwright-Screenshots liegen als nicht-versionierte
Sitzungsartefakte vor.

| Seite | Beobachtung zum Prüfzeitpunkt | Gemeinsames Muster |
|---|---|---|
| Nordsee | 17 Seegebiete; dichte, aber konsistente Tabelle | Vier Kartenhorizonte, DWD-Stand, Vorhersagebeginn und „JETZT“ sind erkennbar |
| Ostsee | 15 Seegebiete; Warnhinweise in betroffenen Zeitreihenwerten | Gleiches Karten-/Bericht-/Zeitreihenlayout; Warnungen bleiben visuell hervorgehoben |
| Westliches Mittelmeer | 10 Seegebiete; längerer Wetterlage-Text | Auf Mobilgeräten zunächst eingeklappte Wetterlage hält die Zeitreihe im Fokus |
| Östliches Mittelmeer | 9 Seegebiete; längerer Wetterlage-Text | Gleiche responsive Struktur; der DWD-Ausgabestand wird wie bei Westmittelmeer separat ausgewiesen |

**Gelungen:** Alle vier Seiten verwenden dieselbe klare Reihenfolge aus
2×2-Kartenraster auf Mobilgeräten beziehungsweise Viererreihe am Desktop,
Berichtskopf und Zeitreihe. Die +00h/+24h/+48h/+72h-Kartenbeschriftungen passen
zu den entsprechend farblich markierten Zeitreihenspalten; „JETZT“ und der
dynamische Vorhersagebeginn sind separat erkennbar. Status, Wetterlage und
Gebietsauswahl bleiben im selben Muster, obwohl Umfang und Ausgabestand je
Region abweichen.

**Befund US-037-01 — Scrollhinweis überdeckt Tabellenwerte (Priorität: mittel)**

- **Seite/Viewport/Zustand:** Alle vier Regionalberichte, Desktop
  1280 × 800 und Mobil 390 × 844; online, ungefiltert, am linken Anfang der
  horizontal überbreiten Zeitreihe.
- **Beobachtung:** Der Hinweis „Weitere Zeiten →“ liegt unten rechts über dem
  Tabellenbereich und überdeckt in den sichtbaren unteren Zeilen einzelne
  Datenzellen. Der Hinweis verschwindet nach der ersten horizontalen Bewegung.
- **Nutzerwirkung/Priorisierung:** Die Überdeckung ist sichtbar, wurde von
  Testpersonen aber als akzeptabel bewertet; der Hinweis unterstützt die
  Entdeckung weiterer Zeiten. Der Nutzer bestätigte, die aktuelle Darstellung
  beizubehalten.
- **Entscheidung:** Keine UI-Änderung. Die Position und einmalige Ausblendung
  nach dem ersten Scrollen bleiben bestehen; alternative Platzierungen wurden
  nicht ausgewählt.

**Befund US-037-02 — Gebietsauswahl und Wetterlage wirken wie gleiche Disclosure-Controls (Priorität: mittel, umgesetzt)**

- **Seite/Viewport/Zustand:** Alle vier Regionalberichte, Desktop und Mobil;
  Bericht geladen, Gebietsauswahl zunächst geschlossen.
- **Beobachtung:** Gebietsauswahl und einklappbare Wetterlage verwendeten
  beide ein Disclosure-Dreieck, obwohl sie unterschiedliche Aufgaben haben.
- **Nutzerwirkung:** Der Einstieg in die Gebietsauswahl konnte wie ein
  weiterer auf-/zuklappbarer Informationstext wirken.
- **Entscheidung/Umsetzung:** Auf Nutzerwunsch startet die Gebietsauswahl nun
  über den explizit beschrifteten Button „Gebiete auswählen · n von x“; die
  Wetterlage behält ihr Disclosure. `aria-expanded`/`aria-controls`, Escape,
  Fokus-Rückgabe und der Schutz vor unbeabsichtigter Seitennavigation sind in
  Chromium und WebKit/iPhone-Profil geprüft.

**Befund US-037-03 — Lange Wetterlage drängt die Gebietsauswahl aus dem Portrait-Viewport (Priorität: mittel, umgesetzt)**

- **Seite/Viewport/Zustand:** Östliches Mittelmeer, Mobilportrait; Wetterlage
  geöffnet. Der Browser-Smoke-Test verwendet einen 743 Zeichen langen
  Wetterlagentext und prüft Chromium sowie das WebKit-iPhone-13-Profil.
- **Beobachtung:** Bei 390 × 664 CSS-Pixeln lag der Gebiete-Button nach dem
  langen Wetterlagentext außerhalb des sichtbaren Bereichs; die Zeitreihe war
  vollständig verdrängt.
- **Nutzerwirkung:** Bei ausführlicher Wetterlage war der Einstieg in die
  Gebietsauswahl nicht mehr erreichbar, ohne die Seite zu verschieben.
- **Entscheidung/Umsetzung:** Auf Nutzerwunsch wird die Schriftgröße nur bei
  geöffneter Wetterlage im mobilen Portrait dynamisch reduziert, höchstens bis
  10 px. Der Gebiete-Button bleibt im Viewport und mindestens 32 px der
  Zeitreihe sichtbar. Beim Schließen der Wetterlage oder beim Wechsel aus dem
  Portrait werden die Standardwerte wiederhergestellt. Der automatisierte
  WebKit-Test ersetzt keine Prüfung auf einem physischen iPhone.
  US-050 hat diese Schriftverkleinerung durch eine lesbare Vorschau ersetzt.

### Abgrenzung

- Der erste Prüfumfang umfasst die regionalen Seiten aus US-031; eine
  vollständige UX/UI-Inventur des gesamten Dashboards folgt bei Bedarf separat.
- Die Prüfung bewertet und empfiehlt; Änderungen an App-Verhalten, DWD-Daten,
  Aktualisierungszyklen oder Cache werden erst nach gemeinsamer Entscheidung
  geplant.
- Playwright ergänzt manuelle Geräte- und Accessibility-Prüfungen, wenn reale
  Nutzung dafür erforderlich ist.

---

## 🚫 US-038 – Mittelmeer Ost geografisch auswählen

**Status:** ENTFALLEN

Die zusätzliche Kartenauswahl wird nicht umgesetzt. Einzel- und
Gruppenauswahl in der Gebietsliste (US-036 und US-046) bleiben unverändert.

---

## ✅ US-039 – Daumenkino für Nordatlantik-Karten

**Status:** DONE
**Priorität:** Noch festzulegen

### Beschreibung

Als Nutzer möchte ich auch die vorhandenen Nordatlantik-Seegangskarten als
Daumenkino betrachten, damit ich ihre Entwicklung ebenso einfach vergleichen
kann wie auf den vier regionalen Seegangseiten.

### Zielbild

- Die Nordatlantik-Seite aus US-030 und US-035 erhält dieselbe optionale
  Daumenkino-Bedienung wie die regionalen Seiten.
- Die vorhandenen Karten `+00h`, `+36h`, `+60h` und `+84h` bleiben in ihrer
  Reihenfolge und mit ihren tatsächlichen Horizonten erkennbar. Die Abstände
  zwischen den Horizonten sind nicht gleich groß.
- Karten, Streckenwetterbericht, Zeitreihe und Gebietsauswahl bleiben in der
  bisherigen Übersicht erhalten.

### Akzeptanzkriterien

- [x] Die Nordatlantik-Seite bietet „Daumenkino“ an; die Viererkartenansicht
  bleibt der Standard. Die vier vorhandenen Karten werden in der Reihenfolge
  `+00h`, `+36h`, `+60h`, `+84h` verwendet.
- [x] Das Daumenkino startet bei `+00h` und zeigt jede Karte zwei Sekunden,
  bevor es zyklisch zur nächsten wechselt. Bei aktivierter Einstellung
  „Bewegung reduzieren“ startet es pausiert und ohne Crossfade.
- [x] Automatische Übergänge verwenden ansonsten ein Crossfade von etwa
  200–300 ms; manuelle Wechsel erfolgen ohne Effekt. Es werden keine
  Zwischenkarten berechnet; die sichtbaren Horizonte kennzeichnen die
  unterschiedlich großen Prognoseabstände.
- [x] Symbolsteuerung, Pause, vorherige/nächste Karte und „Daumenkino
  schließen“ entsprechen den regionalen Seiten. Der sichtbare Horizont und
  der Harvey Ball zeigen stets die tatsächlich ausgewählte Karte; Screenreader
  erhalten zusätzlich die Position von 1 bis 4.
- [x] Im schmalen Portrait bleibt die Steuerung einzeilig: Der
  Schließen-Button zeigt bei Bedarf kürzeren Text oder nur sein Symbol und
  behält den zugänglichen Namen „Daumenkino schließen“.
- [x] Die Steuerung steht oberhalb der Karte; die Karte bleibt vollständig und
  proportional sichtbar. Inline-Zoom und Pan bleiben nutzbar und pausieren die
  Animation bei Karteninteraktion.
- [x] Im Hochformat bleiben Streckenwetterbericht und Zeitreihe sichtbar;
  eine geöffnete Wetterlage wird beim Start vorübergehend eingeklappt. Im
  Querformat werden Bericht und Zeitreihe während des Daumenkinos ausgeblendet.
  Beim Schließen werden die Übersicht und der vorherige Wetterlage-Zustand
  wiederhergestellt.
- [x] Seitenwechsel pausiert die Animation. Touch, Tastatur, Screenreader,
  reduzierte Bewegung sowie Hoch- und Querformat werden geprüft; die
  Bedienelemente bieten mindestens 44 × 44 px Touchfläche.
- [x] Der Knopf „Daumenkino“ ist im Hoch- und Querformat vollständig sichtbar
  und bedienbar, auch auf iPhones mit Statusleiste und in der installierten
  App. Simulierte Sicherheitsabstände und ein echtes iPhone werden geprüft.
- [x] Automatisierte Tests prüfen die Nordatlantik-Horizonte und ihre
  Reihenfolge, Animation und Pause, Statusanzeige, reduzierte Bewegung sowie
  Rückkehr zur Übersicht. Bestehende regionale Daumenkinos und Inline-Zoom
  bleiben unverändert funktionsfähig.
- [x] DWD-Quellen, vorhandene Karten, Bericht, Zeitreihenlogik, Aktualisierung
  und Cache-Verhalten bleiben unverändert; das Daumenkino verursacht keine
  zusätzlichen Kartenabrufe.

### Abhängigkeiten und Abgrenzung

- Baut auf US-030 und US-035 sowie dem Daumenkino der regionalen Seiten auf.
- Keine neuen Karten, interpolierten Vorhersagen oder Änderungen an der
  Gebietsauswahl. Die vier regionalen Seiten behalten ihr bestehendes Verhalten.

---

## ✅ US-040 – Nordatlantik-Startseite mit Bodenluftdruck und Seewetterberichten

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich vor der bestehenden Nordatlantik-Seegangskartenseite eine
kompakte Seite mit Bodenluftdruckkarte und den aktuellen Seewetterberichten sehen,
damit ich Analyse, Vorhersage und Wetterlage für Nord- und Ostsee an einem Ort
überblicken kann.

Bodenwetter-Analysekarten stellen Wettermeldungen und ausgewertete
Wetterelemente dar. Die Bodendruck-Isobaren beziehen sich auf Meereshöhe;
Fronten sind farbcodiert: Warmfront rot, Kaltfront blau, Okklusion pink und
Konvergenz orange. Die Analysekarte wird zu den Hauptterminen 00 und 12 UTC
aktualisiert.

### Datenquellen

- DWD-Bodenluftdruck-Analysekarte: `bwk_bodendruck_na_ana.png`
- DWD-Prognosekarten in dieser Reihenfolge:
  - `https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten/ico_tkboden_na_v36.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten/ico_tkboden_na_036.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten/ico_tkboden_na_060.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten/ico_tkboden_na_084.png`
  - `https://www.dwd.de/DWD/wetter/wv_spez/hobbymet/wetterkarten/ico_tkboden_na_108.png`
- DWD-Seewetterbericht Nord- und Ostsee:
  `https://www.dwd.de/DE/leistungen/seewetternordostsee/seewetternordostsee.html`
- DWD-Mittelfristseewetterbericht:
  `https://www.dwd.de/DE/leistungen/mittelfristseewetterbericht/mittelfristseewetterbericht.html?nn=16102`

### Kartenhorizonte und Legende

- `ico_tkboden_na_v36.png`: H+36 aus dem 12-UTC-Modelllauf, Bereitstellung
  nominell ab 19 UTC.
- `ico_tkboden_na_036.png`: H+36 aus dem 00-UTC-Modelllauf, Bereitstellung
  nominell ab 07 UTC.
- `ico_tkboden_na_060.png`: H+60 aus dem 00-UTC-Modelllauf, Bereitstellung
  nominell ab 07 UTC.
- `ico_tkboden_na_084.png`: H+84 aus dem 00-UTC-Modelllauf, Bereitstellung
  nominell ab 07:30 UTC.
- `ico_tkboden_na_108.png`: H+108 aus dem 00-UTC-Modelllauf, Bereitstellung
  nominell ab 07:30 UTC.

Die Bereitstellungszeiten können betriebsbedingt variieren und sind keine
garantierten Veröffentlichungszeitpunkte.

Die Legende der Bodenwetter-Analysekarten enthält „Boden“ als Hinweis auf
Meereshöhe, eine Zeile mit Wochentag (zwei Anfangsbuchstaben), Datum
(zweistelliger Tag, Monatsname, vierstelliges Jahr) und zweistelliger
UTC-Stunde sowie Copyright-Zeichen und „Deutscher Wetterdienst“.

### Zielbild

- Eine neue Seite wird in die bestehende Carousel-Navigation direkt vor der
  Nordatlantik-Seegangskartenseite aus US-030 eingefügt.
- Der Anzeigename im Carousel lautete „Bodendruck & Seewetter“; die Seite
  heißt inzwischen „Wetterlage & Seewetter“ (interne Seiten-ID unverändert
  `boden-seewetter`).
- Im Portrait besteht die Seite aus drei Bereichen:
  1. Oben: aktuelle Bodenluftdruck-Analysekarte und ein Daumenkino mit fünf
     Prognosekarten aus dem Horizontbereich `H+36` bis `H+108`.
  2. Mitte: aktueller Seewetterbericht für Nord- und Ostsee mit Ausgabestand
     und Wetterlage; direkt darunter die regionalen Vorhersageabschnitte.
  3. Unten: Text des Mittelfristseewetterberichts.
- In Portrait und Landscape bilden Karte und beide Berichte einen
  durchgehenden Seitenfluss ohne verschachtelte Scrollbereiche. Im Landscape
  nutzen Karte und Daumenkino zunächst die verfügbare Höhe; die Berichte sind
  durch vertikales Scrollen erreichbar.
- Die Prognosekarten und Berichtstexte bleiben ihren DWD-Quellen zugeordnet;
  die Seite leitet daraus keine eigenen Wetterbewertungen ab.

### Akzeptanzkriterien

- [x] Die neue Seite liegt im Carousel direkt vor der bestehenden
  Nordatlantik-Seegangskartenseite und trägt den Namen „Bodendruck &
  Seewetter“; deren Inhalt und Verhalten bleiben unverändert.
- [x] Der obere Bereich zeigt `bwk_bodendruck_na_ana.png` als aktuelle
  Analysekarte. Das Daumenkino zeigt genau die fünf oben aufgeführten
  Prognosekarten in ihrer Reihenfolge: `H+36` aus dem 12-UTC-Lauf, `H+36`
  aus dem 00-UTC-Lauf, dann `H+60`, `H+84` und `H+108` aus dem 00-UTC-Lauf.
  Jede Karte zeigt ihren DWD-Prognosehorizont und Modelllauf sichtbar an
  (insbesondere „H+36 · Lauf 12 UTC“ und „H+36 · Lauf 00 UTC“); Horizonte
  werden nicht abgeleitet oder interpoliert.
- [x] Die Analysekarte ist unbeschnitten sichtbar. Gültigkeitsdatum und
  UTC-Zeit sowie Copyright und „Deutscher Wetterdienst“ stammen unverändert
  aus der DWD-Karte; die lokale Uhr wird dafür nicht verwendet. „Boden“
  bezeichnet Meereshöhe.
- [x] Der Alternativtext benennt die DWD-Bodenluftdruck-Analysekarte und ihre
  Gültigkeit. Die zunächst eingeklappte Legende ist in Hoch- und Querformat
  über „Legende“ erreichbar und im Daumenkino ausgeblendet.
- [x] Legende und Daumenkino-Steuerung sind auf allen Plattformen oben rechts
  gruppiert; auf schmalen Ansichten kann die Gruppe umbrechen.
- [x] Die Textlegende erklärt „Boden“ als Meereshöhe, H/T, Isobaren und
  Fronttypen samt Farbzuteilung sowie enge Isobaren als Hinweis auf meist
  stärkeren Wind. Fronttypen sind auch ohne Farbe unterscheidbar.
- [x] Kartenlegende und Daumenkino-Buttons verwenden einen dezenten Glaseffekt
  mit ausreichendem Kontrast. Ohne unterstützte Hintergrundunschärfe sowie bei
  reduzierter Transparenz bleiben ihre Hintergründe deckend.
- [x] Im Hochformat begrenzt eine responsive Kartenhöhe den Platzbedarf; die
  Analysekarte bleibt vollständig und proportional sichtbar. Abstände zwischen
  Karte und Bericht sind kompakt, ohne die Lesbarkeit einzuschränken.
- [x] Analyse- und Prognosekarten zoomen am Doppelklick-/Doppeltipp-Punkt
  bzw. am Pinch-Mittelpunkt. Pan kann den Kartenausschnitt nicht vollständig
  aus dem sichtbaren Kartenfeld schieben; eine Lightbox öffnet sich auf keinem
  Gerät.
- [x] Ein Klick oder Tap auf eine Prognosekarte im Daumenkino öffnet keine
  Lightbox; die Karte bleibt per Inline-Zoom bedienbar.
- [x] Die Analysekarte wird als DWD-Analyse zu den Hauptterminen 00 und
  12 UTC behandelt. Nominelle Bereitstellungszeiten der Prognosekarten sind
  Richtwerte und werden nicht als garantierte Verfügbarkeit vorausgesetzt.
- [x] Der Harvey Ball zeigt für die erste Prognosekarte einen leeren Kreis und
  steigt über die fünf Karten in Viertelschritten bis zum vollen Kreis.
  Horizont, Modelllauf und Kartenposition sind auch für Screenreader
  verständlich, insbesondere bei den beiden H+36-Karten.
- [x] Das Daumenkino folgt den Bedien- und Bewegungsregeln aus US-039,
  einschließlich automatischem Start, Pause, manueller Navigation und
  Tastatur-/Touchbedienung. Bei aktivierter Einstellung „Bewegung reduzieren“
  startet es pausiert und beginnt erst nach Betätigung von „Start“.
- [x] Beim Seitenaufruf ist zunächst die Analysekarte sichtbar. Das Öffnen des
  Daumenkinos zeigt die Prognosekarten ausschließlich als Daumenkino und
  startet die Animation automatisch; bei reduzierter Bewegung startet sie
  pausiert. „Schließen“ kehrt zur Analysekarte zurück und blendet die
  Prognosekarten aus.
- [x] Der mittlere Bereich zeigt den dynamisch gelesenen Ausgabestand, die
  vollständige Wetterlage und direkt darunter die Vorhersageabschnitte der
  berichteten Seegebiete aus der angegebenen DWD-Quelle.
- [x] Beide Berichte zeigen den Status platzsparend als
  „DWD: 06.12.2026 12:30 MEZ · Abruf: vor 0 Min.“; bei unbekannter Abrufzeit
  steht „Abruf: unbekannt“. Offline-, Veraltet-, Aktualisierungs- und
  Speicherwarnungen bleiben sichtbar und dürfen umbrechen.
- [x] Die Seewettertexte im aktuellen und im Mittelfristbericht verwenden
  dieselbe Hervorhebung wie US-018/034: Wochentage und Seegebiete sind
  hervorgehoben, Starkwind amber sowie Sturm-/Orkanbegriffe und Beaufortwerte
  ab 8 rot; Beaufortwerte 6–7 sind amber. Beaufort-Hervorhebungen greifen nicht
  auf Seegangshöhen in Metern über.
- [x] Auch ohne Einheit werden eindeutig zu einer Windangabe gehörende Werte
  eingefärbt, etwa in „Winde 5 bis 6“: 5 bleibt unverändert, 6 und 7 sind
  amber, Werte ab 8 rot. In Bereichen wird jeder Wert einzeln bewertet.
  Uneindeutige Zahlen bleiben unverändert; insbesondere Wassertemperaturen,
  Seegangshöhen, Datums- und Zeitangaben werden nicht als Beaufortwerte
  behandelt. Das gilt auch, wenn sie im selben Satz wie Windangaben stehen.
  Auch die Werte in „Wind: West um 4, später zunehmend 5 bis 6“ und
  „Wind: West bis Südwest 5 bis 6, Nordteil strichweise 7“ werden erkannt.
  In Mittelfrist-Vorhersagen gilt dies auch für Richtungs- und Verlaufstexte
  wie „wechselnde Richtungen 5 bis 7“, „Nord um 6“ und „zunehmend 7 bis 8“
  sowie für Zusätze wie „zeitweise 6“ und „Ostteil anfangs 5 bis 6“.
  Explizite Angaben wie „Böen 11 Bft“ und „Böen (Bft 11)“ sowie eindeutige
  böenbezogene Werte ohne Einheit wie „strichweise Böen 11“ werden erkannt;
  11 ist rot.
  Bestehende Hervorhebungen und der Originaltext bleiben erhalten.
- [x] Eine Gebietsauswahl verwendet das Bedienmuster aus US-036. Standardmäßig
  sind alle verfügbaren Seegebiete sichtbar. Ein gemeinsamer, beschrifteter
  Button direkt vor den Vorhersagen zeigt „Gebiete auswählen · n von x“ und
  öffnet ein nach Nordsee und Ostsee gruppiertes Panel. Änderungen filtern
  sofort und ausschließlich die regionalen Vorhersageabschnitte, nicht
  Ausgabestand oder Wetterlage. Auswahlzustand und Verhalten bleiben auf diese
  Seite begrenzt.
- [x] Der untere Portrait-Bereich zeigt den DWD-Mittelfristseewetterbericht
  vollständig und lesbar: vom Abschnitt „Mittelfrist-Seewetterbericht für
  Nord- und Ostsee“ bis einschließlich der letzten Meldung der
  Meeresoberflächentemperaturen. Der Ausgabestand wird dynamisch übernommen.
- [x] In den Mittelfrist-Vorhersagen stehen eindeutig erkennbare Wochentage
  mit ihrem jeweiligen Text in kompakten, getrennten Absätzen. Nicht eindeutig
  gegliederte Texte bleiben vollständig und unverändert.
- [x] Eindeutig zugeordnete Meeresoberflächentemperaturen erscheinen kompakt
  mit hervorgehobenen Gebieten, z. B. „Norden 8–10° · Mitte 8–11°“ oder
  „Osten 5–8° · Süden 5–9°“. Der
  Originalwert bleibt für Screenreader verfügbar; nicht eindeutig zerlegbare
  Angaben bleiben unverändert. Temperaturwerte erhalten keine Windwarnfarben.
- [x] Offline oder bei fehlgeschlagener Aktualisierung bleiben vorhandene
  Cache-Inhalte mit letztem Ausgabestand und Alter sichtbar. Die
  Veraltet-Kennzeichnung richtet sich je Quelle nach dem DWD-Zyklus;
  nominelle Bereitstellungszeiten gelten nicht als Garantie.
- [x] In Portrait und Landscape sind alle drei Bereiche per vertikalem
  Scrollen nutzbar. Ein Wechsel der Ausrichtung erhält Seiten-, Auswahl-
  und Kartenstatus.
- [x] Fixture-basierte Tests prüfen Prognosekarten, Horizonte und Modellläufe,
  Berichtsausgabestand, Wetterlage und Seegebietsfilter ohne Live-DWD-Abrufe.
- [x] Die manuelle Layoutprüfung bestätigt, dass die Analysekarte samt
  vollständiger Legende sichtbar bleibt.
- [x] Darstellung und Bedienung sind auf Desktop und einem physischen
  Touchgerät jeweils im Portrait und Landscape geprüft. Ein vertikaler Swipe
  auf der ungezoomten Karte scrollt die Seite; im Zoom verschiebt er den
  Kartenausschnitt.
- [x] Die Umsetzung erfolgt auf einem Feature-Branch ab `main`; `main` bleibt
  bis zur Prüfung und Freigabe unverändert. GitHub Actions führt die Testsuite
  aus und der Branch erhält eine eigene Cloudflare-Pages-Preview.
- [x] Das Daumenkino erscheint im Landscape zentriert und nutzt die verfügbare
  Kartenhöhe.

### Prüfungen zur Windhervorhebung

- [x] Fixture-basierte Regressionstests ohne Live-DWD-Abruf prüfen die
  Vorhersagetexte des aktuellen und des Mittelfristberichts:
  „Winde 5 bis 6“ markiert nur 6 amber; „Winde 6 bis 8“ markiert 6 amber
  und 8 rot. Explizite Angaben wie „6–7 Bft“ behalten ihr bisheriges Verhalten.
- [x] Negativfälle prüfen Wassertemperaturen im Winter (z. B. „6 bis 8 °C“),
  Wellenhöhen (z. B. „6 bis 8 m“), Datum und Uhrzeit sowie uneindeutige Zahlen.
  Im gemischten Satz „Winde 6 bis 8, Wassertemperatur 6 bis 8 °C“ werden nur
  die Windwerte markiert; auch ein anschließender Seegangswert bleibt ungefärbt.
- [x] Berichtsvorhersagen mit „Wind:“ werden einschließlich Richtungs- und
  Verlaufsangaben geprüft; Sicht/Wetter, Seegang und Wassertemperatur bleiben
  außerhalb des Windabschnitts unverändert.
- [x] Mittelfrist-Vorhersagen prüfen Windrichtungen und Verlauf sowohl bei
  eingebetteten als auch separat überschriebenen Tagen. Für die Nordsee wird
  das Temperaturgebiet „Mitte“ einschließlich der Originalwerte geprüft.
- [x] Eine manuelle Sichtprüfung bestätigt die Lesbarkeit und den
  unveränderten Wortlaut beider Berichte.
- [x] Die Hervorhebungs- und Renderingtests bestehen.

### Abnahmestand

- Die Testsuite sowie die Browserprüfungen in Chromium und WebKit waren
  erfolgreich. Auch die GitHub-Actions-Läufe für den Feature-Branch und den
  Pull Request waren erfolgreich.
- Darstellung und Bedienung auf Desktop und einem physischen Touchgerät in
  Portrait und Landscape wurden vom Nutzer bestätigt, einschließlich Scrollen
  und Zoom.
- Eindeutige Windangaben wie „Winde 5 bis 6“ werden auch ohne „Bft“ oder
  „Beaufort“ hervorgehoben; uneindeutige Angaben bleiben unverändert.
- Kartenlegende, Berichte, Offline-Status, Zustandserhalt beim
  Ausrichtungswechsel und die Querformat-Scrollfunktion wurden vom Nutzer
  bestätigt.
- Nachbesserung 2026-12-11: Im Mittelfristbericht blieben Windwerte nach
  Zusätzen wie „zeitweise“ oder „anfangs“ ungefärbt (z. B. „Südliche Winde 4
  bis 5, zeitweise 6“ in der Ostsee). Der Windabschnitt bewertet jetzt wie im
  aktuellen Bericht jede eindeutige Beaufortzahl; Datums-, Zeit- und
  Einheitenangaben bleiben ausgenommen. Regressionstests sind ergänzt.

### Abhängigkeiten und Abgrenzung

- Verwendet die bestehende Carousel-Navigation, das Daumenkino-Muster aus
  US-039, die Bodenwetter-Kartenlogik aus US-015, die Berichtsextraktion aus
  US-016 und das Auswahl-Bedienmuster aus US-036. US-036 filtert dort
  Zeitreihen; diese US filtert ausschließlich die regionalen Textvorhersagen
  auf der neuen Seite.
- Bestehende Nordatlantik- und regionale Seiten sowie deren DWD-Quellen und
  Cache-/Refresh-Verhalten bleiben unverändert; Quellen- und Cache-Verhalten
  der neuen Seite sind in dieser US separat festgelegt.

---

## ✅ US-041 – Zuletzt aktive Seite beim Neustart öffnen

**Status:** DONE
**Priorität:** Mittel

### Beschreibung

Als Nutzer möchte ich beim erneuten Öffnen der App auf der zuletzt aktiven
Carousel-Seite beginnen, damit ich meine Arbeit dort fortsetzen kann.

### Akzeptanzkriterien

- [x] Die zuletzt aktivierte Carousel-Seite wird lokal im jeweiligen Browser
  gespeichert und beim Neuladen oder erneuten Öffnen der App wieder angezeigt.
  Die Wiederherstellung ist immer aktiv; es gibt keine Einstellung dafür.
- [x] Die gespeicherte Seite wird direkt angezeigt, ohne dass zuvor kurz die
  reguläre Startseite erscheint.
- [x] Die Speicherung verwendet eine stabile Seiten-ID statt der Position.
  Einfügen oder Umordnen von Seiten verändert das gespeicherte Ziel nicht.
- [x] Ohne gespeicherte oder bei ungültiger, entfernter, ausgeblendeter oder
  anderweitig nicht verfügbarer Seite öffnet die App die reguläre Startseite
  „Wetterlage & Seewetter“ (ehemals „Bodendruck & Seewetter“).
- [x] Auch beim Offline-Start wird die gespeicherte Seite geöffnet, sofern sie
  verfügbar ist; ihre bestehenden Offline-Inhalte und Fallbacks bleiben
  unverändert.
- [x] Ist der lokale Speicher nicht verfügbar, bleibt die App auf der
  regulären Startseite bedienbar und die Navigation funktioniert weiterhin.
- [x] Automatisierte Tests prüfen Wiederherstellung, Umordnung, Rückfall und
  Offline-Start sowie das Verhalten bei nicht verfügbarem Speicher.
- [x] Ein manueller Neustart-Test auf einem physischen Gerät bestätigt die
  Wiederherstellung auch für die installierte App.

**Abnahme:** Der Nutzer bestätigt bestandene Neustart-Tests auf physischen
Touch- und Desktop-Geräten als installierte App.

### Abgrenzung

- Gespeichert wird nur die Carousel-Seite, nicht Zoom oder Scrollposition.
- Die Auswahl gilt pro Browser bzw. App-Speicher und wird nicht zwischen
  Geräten synchronisiert. Seitenverwaltung und Ausblenden sind nicht Teil
  dieser Story.

---

## ✅ US-042 – Nordatlantik-Gebiete gruppenweise auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Ergänzt die Einzelauswahl aus US-036 auf der Nordatlantik-Seite.

### Beschreibung

Als Nutzer möchte ich zusammengehörige Gebiete des Nordatlantik-
Streckenwetterberichts mit einer Aktion auswählen, damit ich nicht jedes
Gebiet einzeln umschalten muss.

### Sammelgruppen

Die Gruppen sind redaktionelle Orientierungshilfen, keine offiziellen
DWD-Gebietsgrenzen oder Routenempfehlungen. Die DWD-Gebietsnamen bleiben erhalten.

| Gruppe | Zugeordnete DWD-Gebiete |
| --- | --- |
| Ärmelkanal | Str. v. Dover; Engl. Kanal-Ost; Engl. Kanal-West |
| Irland, Irische See & Keltische See | Irland-NW; Isle of Man-S; Irland-SW; Irland-S; Great Sole Bank |
| Biskaya & Galicien | FitzRoy; Biskaya; Finisterre |
| Portugal & Madeira | Portugal-W; Kap Sao Vicente; zwischen Portugal und Madeira; Madeira-N |
| Gibraltar & Marokko | Westl. Gibraltar; Gibraltar; Casablanca-NW; Agadir-SW |
| Kanarische Inseln | Kanaren-NE; Teneriffa-NE; La Palma-N; Fuerteventura-S |

### Akzeptanzkriterien

- [x] Nur im Nordatlantik-Auswahlmenü erscheinen die sechs Sammelgruppen in
  obiger Reihenfolge, jeweils mit Checkbox und Anzahl der aktuell verfügbaren
  Gebiete. Leere Gruppen entfallen; innerhalb jeder Gruppe gilt die
  Berichtsreihenfolge.
- [x] Ein Klick, Tap oder Leertaste wählt alle verfügbaren Gebiete einer
  nicht vollständig ausgewählten Gruppe aus. Bei vollständig ausgewählter
  Gruppe werden sie abgewählt. Andere Gruppen bleiben unverändert.
- [x] Gruppen-Checkboxen zeigen vollständig, teilweise (`indeterminate`)
  oder nicht ausgewählt an. Einzelauswahl, „Nur dieses“ und „Alle anzeigen“
  aktualisieren diese Zustände sofort.
- [x] Mindestens ein Gebiet bleibt ausgewählt. Würde eine Gruppen-Abwahl
  die Auswahl leeren, ist die Gruppen-Checkbox deaktiviert und ein Hinweis
  erklärt, dass zuerst ein anderes Gebiet gewählt werden muss.
- [x] Nicht zugeordnete oder neue DWD-Namen bleiben unter „Weitere
  Seegebiete“ auswählbar; neue Gebiete sind wie in US-036 zunächst ausgewählt.
  Es gibt keine spekulative Zuordnung anhand von Teilnamen.
- [x] Die bestehende Speicherung der Einzelauswahl wird weiterverwendet:
  Auswahl und Gruppen-Zustände bleiben nach Seitenwechsel, Neuladen und
  Offline-Start erhalten. Berichtsaktualisierungen berechnen die Gruppen neu;
  Speicherfehler bleiben sichtbar.
- [x] Auswahlaktionen schließen das Filtermenü nicht. Bei
  Berichtsaktualisierungen bleiben offenes Menü, Fokus auf weiterhin
  verfügbaren Bedienelementen sowie Menü- und Tabellen-Scrollposition
  erhalten. Gruppenbedienung löst keine Carousel-Navigation aus; Escape
  schließt wie bisher.
- [x] Die Gruppen sind auf Desktop und schmalen Touch-Viewports bedienbar;
  Gruppenbeschriftungen bieten mindestens 44 px Höhe und laufen nicht
  horizontal aus dem Panel. Tastaturbedienung und native Checkbox-Semantik
  bleiben erhalten.
- [x] Tabellenreihenfolge, Karten, Wetterlage und übrige Seegebietsfilter
  bleiben unverändert. Automatisierte Tests sichern die neuen Bedienfälle ab.
- [x] Manuelle Abnahme auf Desktop und physischem Touchgerät ist bestätigt.

**Prüfstand:** Projekttests (`bash scripts/run-tests.sh`) und Browserprüfungen
(`npm run test:us033`) bestanden, einschließlich Gruppenauswahl in Chromium
und WebKit bei 1200 und 320 px. Auch die
[Linux-CI für den Implementierungscommit](https://github.com/w465jt7pm9-cpu/dwd-dashboard/actions/runs/48535620611)
ist vollständig grün.

**Abnahme (2026-12-10):** Der Nutzer bestätigt die erfolgreiche Prüfung auf
Desktop und iPhone.

### Abgrenzung

Keine neue Kartenauswahl und keine Änderung der DWD-Daten oder ihrer
fachlichen Gebietseinteilung. Die Gruppen sind eine Sammelauswahl im
vorhandenen Filter, keine zusätzliche gespeicherte Filterebene.

---

## ✅ US-043 – Ostsee-Gebiete gruppenweise auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Ergänzt die Einzelauswahl aus US-036 um die Sammelauswahl aus US-042.

### Beschreibung

Als Nutzer möchte ich die Gebiete der Ostsee-Zeitreihe nach geografischen
Regionen gesammelt auswählen können, damit ich mehrere zusammengehörige
Gebiete mit einer Aktion ein- oder ausblenden kann.

### Sammelgruppen

Die Gruppen sind redaktionelle Orientierungshilfen und keine offiziellen
DWD-Gebietsgrenzen. Die DWD-Gebietsnamen bleiben unverändert.

| Gruppe | Zugeordnete DWD-Gebiete |
| --- | --- |
| Skagerrak & Kattegat | Skagerrak; Kattegat |
| Belte, Sund & westliche Ostsee | Belte/Sund; Kieler_Bucht; Meckl.Bucht; Westl.Ostsee-Nordost |
| Rügen & Boddengewässer | Westl.Ruegen; Boddengew.Ost |
| Südliche & südöstliche Ostsee | Suedl.Ostsee-Sued; Suedl.Ostsee-West; Suedl.Ostsee-Nordost; Suedoestl.Ostsee |
| Zentrale & nördliche Ostsee | Zentrale_Ostsee; Noerdl.Ostsee |
| Rigaischer Meerbusen | Rigaisch.Meerb. |

### Akzeptanzkriterien

- [x] Nur im Ostsee-Auswahlmenü erscheinen die sechs Sammelgruppen in obiger
  Reihenfolge, jeweils mit Checkbox und Anzahl der aktuell verfügbaren
  Gebiete. Leere Gruppen entfallen; innerhalb einer Gruppe gilt die
  Berichtsreihenfolge.
- [x] Klick, Tap oder Leertaste wählt alle Gebiete einer nicht vollständig
  ausgewählten Gruppe aus. Eine vollständig ausgewählte Gruppe lässt sich
  gemeinsam abwählen; andere Gruppen bleiben unverändert.
- [x] Gruppen-Checkboxen zeigen „alle“, „teilweise“ (`indeterminate`) oder
  „keine“ Auswahl an. Einzelauswahl, „Nur dieses“ und „Alle anzeigen“
  aktualisieren den Gruppenstatus sofort.
- [x] Mindestens ein Gebiet bleibt ausgewählt. Würde das Abwählen einer
  Gruppe die Auswahl leeren, ist ihre Checkbox deaktiviert und ein
  verständlicher Hinweis erklärt, dass zuerst ein anderes Gebiet ausgewählt
  werden muss.
- [x] Nicht zugeordnete oder neu hinzukommende DWD-Gebiete bleiben unter
  „Weitere Seegebiete“ verfügbar und sind standardmäßig ausgewählt. Die
  Zuordnung erfolgt anhand exakter Gebietsnamen, nicht durch vermutete
  Zuordnung anhand von Teilnamen.
- [x] Die bestehende Speicherung der Ostsee-Einzelauswahl wird weiterverwendet.
  Auswahl und abgeleitete Gruppen-Zustände bleiben nach Seitenwechsel,
  Neuladen und Offline-Start erhalten; Aktualisierungen berechnen die Gruppen
  anhand der verfügbaren Gebiete neu.
- [x] Sind nach einer Berichtsaktualisierung keine zuvor ausgewählten Gebiete
  mehr verfügbar, werden alle aktuell verfügbaren Gebiete eingeblendet und
  dieser Rückfall mit einem sichtbaren Hinweis kenntlich gemacht.
- [x] Kann die Gebietsauswahl nicht dauerhaft gespeichert werden, bleibt sie
  in der laufenden Sitzung wirksam; ein sichtbarer Hinweis meldet den
  Speicherfehler.
- [x] Skagerrak-Auswahlen bleiben zwischen Ostsee- und Nordsee-Zeitreihe
  unabhängig: Eine Änderung im Ostsee-Filter verändert weder die Auswahl noch
  die angezeigten Gebiete im Nordsee-Filter.
- [x] Menüöffnung, Fokus sowie Menü- und Tabellen-Scrollposition bleiben bei
  der Berichtsaktualisierung erhalten, soweit das fokussierte Gebiet weiterhin
  vorhanden ist. Gruppenbedienung löst keine Carousel-Navigation aus; Escape
  schließt das Menü wie bisher.
- [x] Die Gruppen sind mit Tastatur, Maus und Touch auf Desktop und schmalen
  Viewports bedienbar. Checkboxen behalten ihre native Semantik; die
  Gruppenbeschriftungen sind gut antippbar und laufen nicht horizontal aus dem
  Filterpanel.
- [x] Tabellenreihenfolge, Karten, Wetterlage und Gebietsauswahl der übrigen
  Berichte bleiben unverändert. Automatisierte Tests decken Gruppenaktionen,
  Teil-Auswahl, Schutz der letzten Auswahl, neue Gebiete, gespeicherte
  Auswahl, den Reset bei verschwundenen Gebieten, Speicherfehler und die
  unabhängige Skagerrak-Auswahl ab.
- [x] Manuelle Abnahme auf Desktop und physischem Touchgerät ist bestätigt.

**Abnahme (2026-12-11):** Der Nutzer bestätigt die erfolgreiche Prüfung auf
Desktop und physischem iPhone SE.

### Abgrenzung

Keine Änderung der DWD-Daten oder fachlichen Gebietseinteilung. Die Gruppen
fassen nur die vorhandenen Gebiete im Ostsee-Filter zusammen und speichern
keinen separaten Gruppenstatus.

---

## ✅ US-044 – Nordsee-Gebiete gruppenweise auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Nordsee-Zeitreihe aus US-031; Einzelauswahl wie in US-036,
Sammelauswahl wie in US-042.

### Beschreibung

Als Nutzer möchte ich im Nordsee-Bericht etwa die Deutsche Bucht und ihre
Küstengebiete mit einem Klick auswählen, statt fünf Gebiete einzeln zu ändern.

### Sammelgruppen

| Gruppe | Zugeordnete DWD-Gebiete |
| --- | --- |
| Deutsche Bucht & Küste | Dt.Bucht-Nord; Dt.Bucht-West; Ostfr.Kueste; Elbe_1; Nordfr.Kueste |
| IJsselmeer | IJsselmeer |
| Südwestliche Nordsee | Humber; Themse |
| Ärmelkanal | Engl-Kan.E; Engl-Kan.W |
| Mittlere Nordsee | Dogger; Fischer; Forties |
| Nördliche Nordsee | Utsira-Sued; Utsira-Nord; Viking |
| Skagerrak | Skagerrak |

Die Überschriften dienen der Auswahl, nicht der Festlegung von DWD-Grenzen.
Das IJsselmeer bleibt als Binnengewässer separat, das Skagerrak als Übergang
zum Kattegat. Beide gehören zum Bericht; die DWD-Namen bleiben unverändert.

### Akzeptanzkriterien

- [x] Der Nordsee-Filter zeigt nichtleere Gruppen in obiger Reihenfolge, jede
  mit Checkbox und Anzahl der verfügbaren Gebiete. Jeder der 17 bekannten
  Namen steht genau einmal in seiner Gruppe; darin gilt die Berichtsreihenfolge.
- [x] Klick, Tap oder Leertaste wählt eine leere oder teilweise ausgewählte
  Gruppe vollständig aus bzw. wählt eine vollständig ausgewählte Gruppe ab.
  Andere Gruppen bleiben unverändert. Einzelauswahl, „Nur dieses“ und „Alle
  anzeigen“ aktualisieren Tabelle, Zähler und Checkbox-Zustände (alle,
  teilweise, keine) sofort.
- [x] Mindestens ein Gebiet bleibt ausgewählt. Würde eine Einzel- oder
  Gruppenabwahl die Auswahl leeren, ist die betreffende Checkbox deaktiviert;
  ein Hinweis erklärt die Einschränkung. Das gilt auch für Einergruppen.
- [x] Nach einem Berichtsupdate sind neue Gebiete zunächst ausgewählt.
  Bekannte Namen erscheinen in ihrer Gruppe, unbekannte unter „Weitere
  Seegebiete“. Ist keines der zuvor ausgewählten Gebiete mehr verfügbar,
  werden alle verfügbaren Gebiete angezeigt; ein sichtbarer Hinweis erklärt
  den Wechsel.
- [x] Gespeichert bleibt die bestehende Nordsee-Einzelauswahl, kein eigener
  Gruppenstatus. Nach Seitenwechsel, Neuladen und Offline-Start mit gecachtem
  Bericht stimmt der Gruppenstatus mit der Auswahl überein. Bei Speicherfehlern
  bleibt die Auswahl für die Sitzung wirksam und ein sichtbarer Hinweis erscheint.
- [x] Die Skagerrak-Auswahl gilt je Bericht: Abwählen in der Nordsee ändert
  weder Auswahl noch Zeitreihe der Ostsee und umgekehrt. Nordsee-Gezeitenphase,
  Zeitspalten, Tabellenreihenfolge, Karten und Wetterlage bleiben unverändert.
- [x] Das Menü bleibt beim Auswählen offen. Bei Berichtsaktualisierung bleiben
  Fokus auf weiterhin verfügbaren Bedienelementen und Menü- sowie
  Tabellen-Scrollpositionen erhalten. Auch beim Auswählen springt die Liste
  nicht an den Anfang. Escape schließt das Menü und setzt den Fokus auf den
  Auslöser zurück. Bedienung löst keinen Carousel-Wechsel aus.
- [x] Der erste Klick oder Tipp außerhalb des geöffneten Gebietsfilters
  schließt nur das Menü und erhält die Auswahl. Er bedient weder eine
  darunterliegende Steuerung noch die Seitennavigation am Bildschirmrand.
- [x] Gruppenkontrollen verwenden native Checkbox-Semantik; ihre zugänglichen
  Namen enthalten Gruppenüberschrift und Anzahl. Gruppen- und Gebietsnamen
  bleiben mit ihren Checkboxen verknüpft, und die bestehende
  Feldset-Beschriftung des Filters bleibt für Screenreader erhalten.
  Gruppenbeschriftungen sind auf schmalen Viewports mindestens 44 px hoch und
  passen in die Panelbreite. „Deutsche Bucht & Küste · 5“ bleibt bei
  Standardschriftgröße auch bei 320 und 375 px einzeilig.
- [x] Automatisierte Tests prüfen die 17 Zuordnungen, Gruppenaktionen und
  Teil-Auswahl, Schutz der letzten Auswahl, Berichtswechsel, Offline-Neustart,
  Speicherfehler, getrennte Skagerrak-Auswahl, Scroll-/Fokus-Erhalt und
  zugängliche Checkbox-Beschriftungen.
- [x] Die Gruppenauswahl ist auf Desktop und physischem Touchgerät manuell
  abgenommen.

**Abnahme (2026-12-11):** Der Nutzer bestätigt die erfolgreiche Prüfung auf
Desktop und physischem iPhone SE.

---

## ✅ US-045 – Gebiete im westlichen Mittelmeer gruppenweise auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Zeitreihe „Mittelmeer West“ aus US-031; Einzelauswahl wie in US-036,
Sammelauswahl wie in US-042.

### Beschreibung

Als Nutzer möchte ich im westlichen Mittelmeer ein Revier mit einem Klick
auswählen, etwa die Balearen, ohne Ibiza und beide Mallorca-Gebiete einzeln
umschalten zu müssen.

### Sammelgruppen

| Gruppe | Zugeordnete DWD-Gebiete |
| --- | --- |
| Alborán & Kap Palos | Alboran; Palos |
| Balearen | Ibiza-W; Mallorca-SE; Mallorca-N |
| Golfe du Lion & Ligurisches Meer | Golfe du Lion; Ligurisches Meer |
| Westlich von Korsika und Sardinien | Westlich Korsika/Sardinien |
| Tyrrhenisches Meer | Tyrrhenisches Meer-Nord; Liparische Inseln-N |

Die Überschriften dienen der Auswahl, nicht der Festlegung von DWD-Grenzen.
Das Gebiet westlich von Korsika und Sardinien bleibt separat: Eine Auswahl
des Tyrrhenischen Meeres östlich der Inseln soll es nicht mit einschließen.

### Akzeptanzkriterien

- [x] Nur der Filter der Zeitreihe „Mittelmeer West“ zeigt die Gruppen in der
  Reihenfolge der Tabelle, mit der Anzahl aktuell verfügbarer Gebiete. Jeder
  der zehn DWD-Namen ist genau einer
  Gruppe zugeordnet und bleibt unverändert. Leere Gruppen entfallen;
  innerhalb einer Gruppe gilt die Berichtsreihenfolge.
- [x] Klick, Tap oder Leertaste wählt alle Gebiete einer nicht oder teilweise
  ausgewählten Gruppe aus. Erneutes Betätigen wählt die vollständige Gruppe
  ab, ohne andere Gruppen zu ändern. Einzelauswahl, „Nur dieses“ und „Alle
  anzeigen“ aktualisieren Zeitreihe, Gebietszähler und Gruppenstatus sofort.
- [x] Mindestens ein Gebiet bleibt ausgewählt. Würde eine Einzel- oder
  Gruppenabwahl die Auswahl leeren, ist die Checkbox deaktiviert; ein
  sichtbarer Hinweis erklärt, dass zuerst ein anderes Gebiet zu wählen ist.
- [x] Neue Berichtsgebiete sind zunächst sichtbar. Für bekannte Namen gilt
  die Zuordnung der Tabelle, alle übrigen erscheinen unter „Weitere
  Seegebiete“. Entfallen alle zuvor ausgewählten Gebiete, zeigt der Filter
  alle verfügbaren Gebiete an und weist auf diesen Wechsel hin.
- [x] Die bestehende West-Einzelauswahl bleibt nach Seitenwechsel, Neuladen
  und Offline-Start mit gecachtem Bericht erhalten. Gruppenstatus wird daraus
  abgeleitet, nicht separat gespeichert. Bei Speicherfehlern bleibt die
  Auswahl in der Sitzung wirksam; ein sichtbarer Hinweis meldet den Fehler.
- [x] Änderungen im West-Filter verändern weder Auswahl noch Zeitreihe von
  „Mittelmeer Ost“ oder anderen Berichten. Karten, Wetterlage, Zeitspalten
  und Reihenfolge der sichtbaren Tabellenzeilen bleiben unverändert.
- [x] Native Gruppen-Checkboxen haben einen zugänglichen Namen aus Überschrift
  und Gebietsanzahl und zeigen auch Teil-Auswahl an (`indeterminate`). Das
  Fieldset behält seine Beschriftung. Die antippbaren Gruppenbeschriftungen
  sind bei 320 px Viewportbreite mindestens 44 px hoch und passen ins Panel.
- [x] Auswahlaktionen schließen das Menü nicht und lassen weder die Liste
  zum Anfang springen noch die Tabellenposition ändern. Bei
  Berichtsaktualisierung bleiben Menü- und Tabellen-Scrollposition sowie Fokus
  auf weiterhin verfügbaren Bedienelementen erhalten. Escape schließt das
  Menü und fokussiert den Auslöser; die Bedienung wechselt nicht die
  Carousel-Seite.
- [x] Automatisierte Tests prüfen die zehn Zuordnungen, Gruppen- und
  Teil-Auswahl, Schutz der letzten Auswahl, Berichtswechsel, Offline-Neustart,
  Speicherfehler, getrennte West-/Ost-Auswahl, Scroll-Erhalt bei Auswahl und
  Aktualisierung, Fokus, zugängliche Gruppennamen/-anzahlen sowie das
  320-px-Layout ohne horizontalen Überlauf.
- [x] Die Gruppenauswahl ist auf Desktop und physischem Touchgerät manuell
  abgenommen.

**Abnahme (2026-12-11):** Der Nutzer bestätigt die erfolgreiche Prüfung auf
Desktop und physischem iPhone SE.

---

## ✅ US-046 – Gebiete im östlichen Mittelmeer gruppenweise auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Zeitreihe „Mittelmeer Ost“ aus US-031; Einzelauswahl wie in US-036,
Sammelauswahl wie in US-042.

### Beschreibung

Als Nutzer möchte ich im östlichen Mittelmeer zusammengehörige Seegebiete
gruppenweise auswählen, damit ich etwa die gesamte Adria mit einem Klick
einblenden kann.

### Sammelgruppen

| Gruppe | Zugeordnete DWD-Gebiete |
| --- | --- |
| Adria | Adria-Nord; Adria-Mitte; Adria-Sued |
| Ionisches Meer | Ionisches MEER-Nord; Ionisches Meer-Sued |
| Ägäisches Meer | Aegaeis-Nord; Aegaeis-Sued |
| Taurus-Küste | Taurus-West; Taurus-Ost |

Die Überschriften sind redaktionelle Sammelgruppen, keine offiziellen
DWD-Gebietsgrenzen. Die DWD-Gebietsnamen bleiben unverändert. Insbesondere
bleiben die drei Adria-Gebiete separat auswählbar und werden nicht zu einem
Gebiet oder einer METAREA-Fläche zusammengefasst.

### Akzeptanzkriterien

- [x] Nur der Filter der Zeitreihe „Mittelmeer Ost“ zeigt die vier Gruppen in
  obiger Reihenfolge, jeweils mit der Anzahl aktuell verfügbarer Gebiete.
  Jeder der neun DWD-Namen ist genau einer Gruppe zugeordnet; leere Gruppen
  entfallen und die Gebiete jeder Gruppe behalten die Berichtsreihenfolge.
- [x] Klick, Tap oder Leertaste wählt alle Gebiete einer nicht oder teilweise
  ausgewählten Gruppe aus. Erneutes Betätigen wählt die vollständig
  ausgewählte Gruppe ab, ohne andere Gruppen zu ändern. Einzelwahl,
  „Nur dieses“ und „Alle anzeigen“ halten Zeitreihe, Gebietsanzahl und
  Gruppenstatus (alle, teilweise, keine) synchron.
- [x] Die drei Adria-Einträge bleiben als getrennte DWD-Gebiete einzeln
  auswählbar; die Gruppenauswahl „Adria“ fasst nur ihre Sichtbarkeit in der
  Zeitreihe zusammen. Sie ändert keine DWD-Berichtsdaten oder Geografie.
- [x] Mindestens ein Gebiet bleibt ausgewählt. Würde eine Einzel- oder
  Gruppenabwahl die Auswahl leeren, ist die betreffende Checkbox deaktiviert;
  ein sichtbarer Hinweis erklärt, dass zuerst ein anderes Gebiet zu wählen ist.
- [x] Neue Gebiete sind nach Berichtsaktualisierungen zunächst sichtbar.
  Bekannte Namen erscheinen in ihrer Gruppe, nicht zugeordnete unter „Weitere
  Seegebiete“. Sind keine zuvor ausgewählten Gebiete mehr verfügbar, werden
  alle aktuellen Gebiete eingeblendet und dieser Rückfall sichtbar gemeldet.
- [x] Die bestehende Ost-Einzelauswahl wird weiterverwendet; Gruppenstatus
  wird daraus abgeleitet und nicht separat gespeichert. Sie bleibt nach
  Seitenwechsel, Neuladen und Offline-Start mit gecachtem Bericht erhalten.
  Bei Speicherfehlern bleibt die Auswahl in der Sitzung wirksam und ein
  sichtbarer Hinweis meldet den Fehler.
- [x] Änderungen in der Gruppen- oder Einzelauswahl aktualisieren dieselbe
  Gebietsauswahl wie die Listenansicht aus US-036. Mittelmeer West und andere
  Berichte bleiben unabhängig.
- [x] Ein Gebiet ohne gültige DWD-Referenzkoordinaten bleibt über seine
  Gruppe und die Gebietsliste auswählbar und zeigt einen verständlichen
  Hinweis; Gruppenanzahl und Zeitreihenauswahl bleiben vollständig.
- [x] Karten, Wetterlage, Zeitspalten, Tabellenreihenfolge und sonstige
  Berichtsdaten bleiben unverändert. Die Auswahl behauptet weder DWD-Grenzen
  noch eine Routen- oder Wetterempfehlung.
- [x] Native Gruppen-Checkboxen haben zugängliche Namen mit Gruppenüberschrift
  und Gebietsanzahl und zeigen Teil-Auswahl (`indeterminate`) an. Gebietsnamen
  bleiben den Einzel-Checkboxen zugeordnet, die Feldset-Beschriftung bleibt
  erhalten. Gruppenbeschriftungen sind bei 320 px Viewportbreite mindestens
  44 px hoch und laufen nicht horizontal aus dem Panel.
- [x] Auswahlaktionen schließen das Menü nicht und verändern weder Listen-
  noch Tabellen-Scrollposition. Bei Berichtsaktualisierungen bleiben Menü-
  und Tabellen-Scrollposition sowie Fokus auf verfügbaren Bedienelementen
  erhalten. Escape schließt das Menü und fokussiert den Auslöser; die Bedienung
  löst keinen Carousel-Wechsel aus.
- [x] Automatisierte Tests prüfen die neun Zuordnungen, Gruppen- und
  Teil-Auswahl, Schutz der letzten Auswahl, neue/verschwundene Gebiete,
  Persistenz und Offline-Neustart, Speicherfehler, Gebiete ohne gültige
  Koordinaten, Fokus/Scroll sowie das schmale Layout.
- [x] Manuelle Abnahme auf Desktop und physischem Touchgerät ist bestätigt.

**Prüfstand:** Listen- und Gruppenauswahl, Zähler und Koordinatenhinweise
sind in Chromium und WebKit geprüft.

**Abnahme (2026-12-11):** Der Nutzer bestätigt die erfolgreiche Prüfung auf
Desktop und physischem iPhone SE.

---

## ✅ US-047 – Nordsee und Ostsee im aktuellen Seewetterbericht gruppenweise auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Aktueller Bericht auf „Wetterlage & Seewetter“ (US-040);
Einzelauswahl aus US-036, Gruppenbedienung wie in US-042.

### Beschreibung

Als Nutzer möchte ich im aktuellen Seewetterbericht die vorhandenen Gruppen
„Nordsee“ und „Ostsee“ mit einem Klick oder Tipp ein- und ausblenden, damit
ich die Vorhersagen für mein Revier nicht einzeln auswählen muss.

### Akzeptanzkriterien

- [x] Die bisherigen Gruppenüberschriften werden zu Checkboxen mit der Anzahl
  der **verfügbaren** Gebiete, etwa „Nordsee · 3“. Es gilt die bestehende
  Zuordnung des Textberichts, nicht die der regionalen Zeitreihen. Jedes
  Gebiet erscheint genau einmal: unter „Nordsee“, „Ostsee“ oder, falls nicht
  zugeordnet, unter „Weitere Seegebiete“. Leere Gruppen entfallen; DWD-Namen
  und Reihenfolge innerhalb der Gruppen bleiben erhalten.
- [x] Eine nicht oder teilweise ausgewählte Gruppe wird vollständig
  ausgewählt, eine vollständig ausgewählte abgewählt. Beispiel: Sind nur
  „Südwestliche Nordsee“ und „Deutsche Bucht“ von drei Nordseegebieten
  sichtbar, fügt ein Tipp auf „Nordsee · 3“ nur „Fischer“ hinzu. Die
  Ostsee-Auswahl bleibt unverändert.
- [x] Einzelwahl, „Nur dieses“ und „Alle anzeigen“ halten die sichtbaren
  Vorhersageabschnitte, den Gesamtzähler „n von x“ und die drei
  Checkbox-Zustände (alle, teilweise, keine) sofort synchron. Die letzte
  Auswahl ist auch bei einer Einergruppe geschützt: Die betreffende Abwahl
  ist deaktiviert, ein sichtbarer Hinweis erklärt den Grund.
- [x] Gefiltert werden nur die Gebietsvorhersagen des **aktuellen** Berichts.
  Wetterlage, Ausgabestand, Mittelfristbericht, Karten und die Auswahl der
  separaten Nordsee- und Ostsee-Zeitreihen bleiben unverändert.
- [x] Der bestehende Einzelfilter dieser Seite bleibt die einzige gespeicherte
  Auswahl; Gruppenstatus wird daraus abgeleitet. Seitenwechsel, Neuladen und
  Offline-Start mit gecachtem Bericht erhalten die Auswahl. Neue Gebiete
  sind zunächst sichtbar. Entfallen alle ausgewählten Gebiete, erscheinen
  alle verfügbaren mit Hinweis. Bei Speicherfehlern bleibt die Auswahl für
  die Sitzung wirksam und der Fehler wird angezeigt.
- [x] Native Checkboxen sind per Maus, Touch und Leertaste bedienbar; ihr
  zugänglicher Name enthält Gruppe und Anzahl, Teil-Auswahl ist erkennbar.
  Bei 320 px laufen die Gruppenbeschriftungen nicht über und bieten
  mindestens 44 px hohe Tippflächen.
- [x] Beim Auswählen bleibt das Panel offen; ein Berichtsupdate erhält Fokus
  und Scrollposition, soweit das Bedienelement weiter vorhanden ist. Escape
  schließt das Panel und fokussiert den Auslöser. Der erste Klick oder Tipp
  außerhalb schließt nur das Panel, ohne Auswahl, Karte oder Seite zu wechseln.
- [x] Fixture-basierte Browserprüfungen decken den Beispielablauf, Schutz der
  letzten Auswahl, unbekannte/wegfallende Gebiete, gespeicherte Auswahl und
  die Trennung von Mittelfristbericht und regionalen Zeitreihen ab.
- [x] Manuelle Abnahme auf Desktop und physischem iPhone SE ist bestätigt.

**Abnahme (2026-12-11):** Der Nutzer bestätigt die erfolgreiche Prüfung auf
Desktop und physischem iPhone SE.

---

## ✅ US-048 – Carousel-Seiten über eine optionale Thumbnail-Leiste direkt öffnen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Carousel-Navigation aus US-002 und Wiederherstellung der aktiven
Seite aus US-041; Seitenverwaltung aus US-049.

### Beschreibung

Als Nutzer möchte ich eine andere Dashboard-Seite direkt auswählen können,
damit ich nicht über mehrere Zwischen-Seiten wischen oder klicken muss. Die
Schnellauswahl soll nur bei Bedarf erscheinen und sonst keinen Karten- oder
Berichtsplatz im Layout beanspruchen. Kleine Vorschaubilder machen die Seiten
in einer horizontalen Leiste überblickbar. Ein dauerhaft sichtbares
Raster-Symbol mit Seitenzähler dient als Einstieg; die Leiste selbst lässt
sich wieder schließen.

### UX-Entwurf

Der dauerhaft sichtbare Button zeigt ein Raster-Symbol und die aktuelle
Position, z. B. „▦ 2/9“. Er bleibt kompakt und ändert sich nicht zeitgesteuert.
Auf Seiten mit Bericht steht er in der Berichtskopfzeile rechts neben der
Überschrift;
ohne sichtbaren Bericht nutzt er einen Ersatzplatz oben rechts (siehe
„Entscheidung: Position des Einstiegs“). Ein Tipp blendet die
Thumbnail-Leiste am unteren Rand ein:

```text
+----------------------------------------------------------+
| [Wetterlage] [Nordsee *] [Ostsee] [Nordatlantik] [Mitt…] |
+----------------------------------------------------------+
```

Die aktuelle Seite ist deutlich umrandet und beim Öffnen bereits sichtbar.
Auf schmalen Displays ist ein Teil des nächsten Thumbnails sichtbar, damit
die horizontale Scrollbarkeit erkennbar ist. Ein Tipp auf ein anderes
Thumbnail öffnet direkt diese Seite und schließt die Leiste; der Zähler bleibt
auf der neuen Seite aktualisiert. Die Seiten bleiben in Carousel-Reihenfolge.
Wenn US-049 umgesetzt ist, zeigt die Leiste nur eingeblendete Seiten; der
Eintrag „Seiten verwalten“ bleibt erreichbar, um auch ausgeblendete Seiten
wieder einzublenden.

### Entscheidung: Position des Einstiegs

**Gewählt (2026-12-12): Variante B, ohne Langes Tippen.**

```text
Seewetterbericht Nord- und Ostsee              [▦ 2/9]
DWD: 12.12.2026 12:30 MEZ · Abruf: vor 4 Min.
```

- **Mit Bericht** (Wetterlage & Seewetter, Nordsee, Ostsee, Nordatlantik,
  Mittelmeer West/Ost): Der Button ist Teil der Berichtskopfzeile rechts
  neben der Überschrift und schwebt nicht über Inhalten. Bei wenig Breite
  bricht die Überschrift um; der Button wird nicht verkleinert.
- **Ohne sichtbaren Bericht** (Höhenwetter, Seewetter Texte, Land sowie
  Querformat-Daumenkino, in dem Bericht und Zeitreihe ausgeblendet sind):
  Der Button erscheint oben rechts in der Safe Area, ohne vorhandene
  Bedienelemente wie „Daumenkino“ zu überdecken.

Geprüfte Rahmenbedingungen (Stand Code) und verworfene Alternativen:

- Berichtsüberschriften gibt es auf sechs der neun Seiten, nicht auf
  Höhenwetter, Seewetter Texte und Land.
- Im Querformat werden Bericht und Zeitreihe während des Daumenkinos
  ausgeblendet (Folge-US zu US-033 und US-039).
- Je 26 CSS-px am linken und rechten Rand lösen per Tipp einen Seitenwechsel
  aus (`EDGE_TAP_ZONE_PX`).
- „Weitere Zeiten →“ liegt rechts unten in der Zeitreihe; oben links liegt
  auf Wetterlage & Seewetter die Legende.

| Variante | Position | Vorteile | Nachteile / Risiken |
| --- | --- | --- | --- |
| **A** | Schwebend links unten in der Safe Area | Auf allen Seiten gleich, gut mit dem Daumen erreichbar, einfach | Liegt dauerhaft über Karten bzw. Tabellenzeilen |
| **B** ✅ | In der Berichtskopfzeile rechts neben der Überschrift, mit Ersatzplatz ohne Bericht | Verdeckt keine Nutzdaten; natürlicher Ort für Navigation | Position wechselt je nach Seite und Ausrichtung; Ersatzplatz nötig; lange Überschriften müssen umbrechen |
| **B′** | Fest bei ca. einem Drittel der Höhe am rechten Rand | Einheitlich | Fällt je nach Gerät, Ausrichtung und Schrift auf Karte oder Text statt neben die Überschrift; grenzt an die rechte Rand-Tippzone |
| **C** | Schmale „Seiten“-Lasche am rechten Bildschirmrand | Einheitlich, wenig Fläche | Konkurriert mit der Rand-Tippzone; verdeckt Kartenrand |
| **D** | Nur langes Tippen, kein sichtbarer Button | Kein belegter Platz | Kaum auffindbar; Konflikt mit Scrollen, Zoom, Textauswahl und iOS-Kontextmenü; braucht trotzdem eine Tastatur- und Screenreader-Lösung |

Langes Tippen wird auch nicht als zusätzliche Abkürzung umgesetzt.

### Akzeptanzkriterien

- [x] **Erreichbarer Einstieg:** Der Button zeigt dauerhaft ein Raster-Symbol
  und die Position „n/9“, ohne Timer und ohne leere reservierte Fläche. Er
  bleibt sichtbar und bedienbar, ohne Layoutverschiebung. Sein zugänglicher
  Name nennt „Seitenübersicht öffnen“, aktuelle Seite und Position; das Symbol
  ist dekorativ. Aktivieren per Tipp,
  Klick, Enter oder Leertaste blendet die Leiste ein; erneutes Aktivieren und
  Escape schließen sie. Der Button kommuniziert seinen Zustand zugänglich.
- [x] **Thumbnail-Leiste:** Sie zeigt die verfügbaren Seiten in Carousel-
  Reihenfolge als horizontale Leiste, ohne modalen Dialog oder Abdunkeln des
  Dashboards. Sie belegt keinen dauerhaften Layoutplatz; nur ihr eigener
  Bereich fängt Eingaben ab. Die beim Öffnen aktuelle Seite ist sichtbar.
  Auf schmalen Displays bleibt ein angeschnittenes Folgethumbnail als Hinweis
  auf horizontales Scrollen erkennbar. Es gibt keine Sortierung nach Nutzung
  und kein Verschieben oder Löschen.
- [x] **Erkennung und Auswahl:** Thumbnails verwenden die Kurzlabels aus der
  Skizze und erhalten für Screenreader die vollständigen Seitennamen. Labels
  dürfen bis zu zwei Zeilen beanspruchen und werden nicht abgeschnitten. Die
  Vorschau ist dekorativ. Die aktuelle Seite erhält einen kontrastreichen
  Rahmen sowie `aria-current="page"` und ist nicht erneut auswählbar.
  Auswählbare Thumbnails sind mindestens 44×44 CSS-px groß. Die Leiste lässt
  sich per Touch, Maus und Tastatur bedienen.
- [x] **Kartenvorschau:** Kartenseiten nutzen einen verkleinerten Ausschnitt
  ihrer ersten Karte aus bereits geladenen oder ausschließlich aus dem Cache
  lesbaren Bilddaten. Öffnen der Leiste verursacht keine zusätzlichen
  Netzabrufe, keine DOM-Screenshots und benötigt keine neue Bibliothek.
  Vorschauen zeigen weder laufendes Daumenkino noch den aktuellen Zoom.
  Sie bleiben während einer Öffnung stabil und übernehmen beim nächsten
  Öffnen neu verfügbare Bilder; sie dienen der Orientierung, nicht als
  Anzeige eines aktuellen Wetterstands.
- [x] **Fallback:** Ohne nutzbares Bild, auch offline oder bei Ladefehlern,
  erscheint sofort ein Symbol in derselben Thumbnail-Größe. Seegebiete erhalten
  schematische Küstenkonturen; Mittelmeer West und Ost sind anhand
  unterschiedlicher Grafiken erkennbar. Wetterlage, Höhenwetter und Land
  erhalten passende Inhaltssymbole; „Seewetter“ immer ein Textsymbol. Konturen
  behaupten keine DWD-Gebietsgrenzen. Fehlende Bilder verhindern weder Öffnen
  noch Navigation.
- [x] **Direktsprung:** Ein anderes Thumbnail öffnet sofort die zugehörige
  Seite, ohne Zwischen-Seiten anzufahren, und schließt die Leiste. Seitennummer
  und gespeicherte aktive Seite werden wie bei normaler Navigation
  aktualisiert; deren Regeln für Scrollen, Zoom und Daumenkino gelten auch
  hier. Gebietsauswahlen bleiben erhalten. Danach liegt der Fokus auf dem
  Seiten-Button mit aktualisiertem zugänglichem Namen.
- [x] **Schließen und Fokus:** Erneutes Aktivieren des Seiten-Buttons oder
  Escape schließt die Leiste ohne Seitenwechsel; der Fokus kehrt zum Auslöser
  zurück. Bloßes Öffnen/Schließen verändert weder Scrollposition noch
  Gebietsauswahl oder Zoom. Öffnen und Auswahl haben kein Zeitlimit.
- [x] **Andere Overlays:** Bei offener Lightbox ist der Seiten-Button nicht
  aktiv und nicht fokussierbar. Das geöffnete Gebiets-Panel liegt vor dem
  Seiten-Button und kann ihn überdecken. Ein Tipp auf eine sichtbare Stelle
  außerhalb des Panels oder Escape schließt zunächst nur den Filter; danach
  öffnet ein separater Tipp auf den unverändert positionierten Seiten-Button
  die Leiste. Andere modale Dialoge werden nicht gestapelt.
- [x] **Platz und Darstellung:** Auf 320×568 CSS-px im Portrait sind bei
  Standardschrift die Leiste und ihre Bedienelemente gut erreichbar. Auf
  kurzen Landscape-Displays oder bei vergrößerter Schrift darf die Leiste
  vertikal scrollen, nie horizontal; die Thumbnails bleiben horizontal
  scrollbar. Der Seiten-Button steht gemäß Variante B in der Berichtskopfzeile
  bzw. am Ersatzplatz oben rechts, jeweils außerhalb der 26-px-Rand-Tippzonen.
  Er überlagert weder den Scrollhinweis „Weitere Zeiten →“ noch andere
  Bedienelemente oder wichtige Beschriftungen. Wechselt die Ansicht
  (Ausrichtung, Daumenkino), wechselt er ohne Layoutsprung im Inhalt an den
  passenden Platz. Dark Mode, Safe Areas und reduzierte Bewegung werden
  berücksichtigt.
- [x] **Automatisierte Absicherung:** Browserprüfungen decken alle neun
  Ziele/Labels, Auslöserzustände, aktuelle Seite, horizontales Scrollen,
  Direktnavigation und Wiederherstellung, Fokus, Escape und Overlay-Konflikte
  ab. Sie prüfen außerdem Vorschauen ohne zusätzliche Netzabrufe,
  Offline-/Fehler-Fallbacks, 320-px-Layout und unveränderte Karten-,
  Carousel- und Zoom-Interaktionen.
- [x] **Manuelle Abnahme:** Auf einem Windows-Desktop und einem physischen
  iPhone 17 werden Auffindbarkeit und Beschriftung des Seiten-Buttons im
  Berichtskopf und am Ersatzplatz, Erkennbarkeit und Scrollbarkeit in
  Hoch- und Querformat sowie Tastatur und VoiceOver geprüft. Dabei wird
  besonders bestätigt, dass
  „Weitere Zeiten →“ rechts unten frei bleibt. Kartenausschnitt und reine
  Küstenkontur werden jeweils mit Label verglichen; die gewählte Darstellung
  wird vor Abschluss dieser Story hier festgehalten.

**Abnahme (2026-12-12):** Bestanden auf Windows-Desktop und physischem
iPhone 17 in Hoch- und Querformat, einschließlich Maus/Touch, Tastatur und
VoiceOver. „Weitere Zeiten →“ bleibt frei; Seiten-Button und Gebietsfilter
haben die erwartete Ebenenreihenfolge. Kartenvorschauen passen zu ihren Labels;
die separat korrigierten Fallback-Grafiken für Mittelmeer West und Ost wurden
als gut unterscheidbar abgenommen.

### Abgrenzung

- Ein- und Ausblenden sowie persistente Sichtbarkeitseinstellungen gehören zu
  US-049. Bis diese umgesetzt ist, zeigt die Leiste alle neun Seiten.
- Die Reihenfolge der Carousel-Seiten wird durch diese Story nicht verändert.

---

## 🟥 US-049 – Carousel-Seiten ein- und ausblenden

**Status:** TODO
**Priorität:** Mittel
**Bezug:** Thumbnail-Leiste aus US-048 und Wiederherstellung der aktiven
Seite aus US-041.

### Beschreibung

Als Nutzer möchte ich nicht benötigte Carousel-Seiten aus der normalen
Navigation ausblenden und später wieder einblenden können, damit ich mich auf
meine regelmäßig genutzten Seiten beschränken kann, ohne Seiten dauerhaft zu
entfernen oder ihre Reihenfolge zu verändern.

### UX-Entwurf

Ein Eintrag „Seiten verwalten“ in der Thumbnail-Leiste aus US-048 öffnet eine
eigene, zugängliche Verwaltungsansicht. Sie listet alle neun Seiten in ihrer
festen Carousel-Reihenfolge mit vollständigem Namen und einem Schalter für
„In Navigation anzeigen“. Ausgeblendete Seiten bleiben dort sichtbar und
können wieder eingeblendet werden. Beim Schließen kehrt der Nutzer zur
Thumbnail-Leiste zurück; Änderungen aktualisieren diese unmittelbar.

### Akzeptanzkriterien

- [ ] **Verwaltungsansicht:** Sie ist über „Seiten verwalten“ in der
  Thumbnail-Leiste erreichbar und zeigt alle neun Seiten in unveränderter
  Carousel-Reihenfolge, unabhängig davon, ob sie gerade ein- oder
  ausgeblendet sind. Jede Zeile hat einen verständlich beschrifteten,
  zugänglichen Schalter. Seitennamen und ihre Reihenfolge werden weder
  gelöscht noch umgeordnet.
- [ ] **Sichtbarkeit:** Ausgeblendete Seiten erscheinen nicht in der
  normalen Carousel-Navigation, in deren Seitennummerierung oder in der
  Thumbnail-Leiste. Sie bleiben über die Verwaltungsansicht auffindbar und
  lassen sich dort wieder einblenden; danach kehren sie an ihre ursprüngliche
  Position zurück.
- [ ] **Mindestens eine Seite:** Die letzte sichtbare Seite kann nicht
  ausgeblendet werden. Der Schalter ist in diesem Zustand entsprechend
  deaktiviert und der Grund zugänglich erkennbar.
- [ ] **Aktive Seite ausblenden:** Wird die gerade angezeigte Seite
  ausgeblendet, navigiert das Carousel direkt zur ersten verbleibenden
  sichtbaren Seite in Carousel-Reihenfolge. Die Regeln aus US-041 für
  gespeicherte aktive Seite sowie Scrollen, Zoom und Daumenkino bleiben
  konsistent.
- [ ] **Wiederherstellung:** Sichtbarkeitseinstellungen werden lokal im
  jeweiligen Browser bzw. App-Speicher gespeichert und beim Neustart
  wiederhergestellt. Es werden stabile Seiten-IDs statt Positionen
  gespeichert; die Einstellungen werden nicht zwischen Geräten
  synchronisiert. Fehlende oder ungültige Einstellungen behandeln alle
  Seiten als sichtbar, damit keine Seite unbeabsichtigt verschwindet.
- [ ] **Navigation und Zähler:** Pfeile, Tastatur, Wischgesten und
  Thumbnail-Leiste navigieren ausschließlich durch sichtbare Seiten und
  behalten deren Carousel-Reihenfolge. Positionsanzeigen verwenden die
  Anzahl sichtbarer Seiten als Nenner, z. B. „2/6“. Zugängliche Namen nennen
  die aktuelle sichtbare Position.
- [ ] **Zugänglichkeit und Layout:** Schalter sind per Touch, Maus und
  Tastatur bedienbar und für Screenreader verständlich. Die Ansicht
  funktioniert in Dark Mode, innerhalb der Safe Areas sowie bei schmalen
  Portrait- und kurzen Landscape-Displays ohne horizontales Scrollen.
- [ ] **Automatisierte Absicherung:** Browserprüfungen decken Ein-/Ausblenden,
  ursprüngliche Reihenfolge, Wiederherstellung nach Neustart, den Schutz der
  letzten sichtbaren Seite, das Ausblenden der aktiven Seite sowie die
  Navigation und Zähler mit einer Teilmenge sichtbarer Seiten ab.
- [ ] **Manuelle Abnahme:** Auf Desktop und physischem iPhone SE wird
  geprüft, dass ausgeblendete Seiten aus der normalen Navigation
  verschwinden, über „Seiten verwalten“ wieder erreichbar sind und nach
  erneutem Öffnen der App denselben Sichtbarkeitszustand behalten.

---

## ✅ US-050 – Lange regionale Wetterlage lesbar statt gestaucht darstellen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Ersetzt die dynamische Schriftverkleinerung aus US-037.

### Beschreibung

Als Nutzer möchte ich auch lange Wetterlagen (z. B. Mittelmeer West/Ost) in
normaler Schrift und mit normalem Zeilenabstand lesen, ohne dass „Gebiete
auswählen“ und die Zeitreihe aus dem sichtbaren Bereich verdrängt werden.

### Ausgangslage

Im mobilen Portrait verkleinerte `fitSeaRegionWeatherText()` die geöffnete
Wetterlage bis 10 px und setzte den Zeilenabstand auf 1,2. Auf einem
393×852-Viewport ergab das bei Mittelmeer West 13,5 px Schrift mit 16,2 px
Zeilenhöhe statt 16/24 px. Farbige Markierungen (Windstärken, „Sturmböen“,
„Gewitter“) stoßen dabei fast an benachbarte Zeilen; der Text wirkt gestaucht.

### Entscheidung (2026-12-12)

Variante C: normale Schrift und Zeilenhöhe, lange Texte werden eingekürzt und
lassen sich über die dezente Textzeile „Weiterlesen“ vollständig aufklappen.

### Akzeptanzkriterien

- [x] Die Wetterlage aller regionalen Seiten nutzt dieselbe Schriftgröße und
  denselben Zeilenabstand wie Nordsee; es gibt keine dynamische
  Schriftverkleinerung mehr.
- [x] Im mobilen Portrait wird ein langer Text auf bis zu acht Zeilen gekürzt
  und am Ende sichtbar ausgeblendet; bei Bedarf wird die Vorschau verkürzt,
  damit „Gebiete auswählen“ und ein Teil der Zeitreihe erreichbar bleiben. Kurze
  Texte, die hineinpassen, zeigen keine Aufklappzeile.
- [x] „Weiterlesen“ zeigt den vollständigen Text, „Weniger anzeigen“ kürzt ihn
  wieder. Die Textzeile ist per Tippen und Tastatur bedienbar, mindestens 44 px
  hoch und kommuniziert ihren Zustand zugänglich (`aria-expanded`).
- [x] Ein Chevron am Zeilenende zeigt die Öffnungsrichtung an und wechselt beim
  Aufklappen sichtbar von unten nach oben.
- [x] Die „Weiterlesen“-Zeile lässt sich zusätzlich nach oben wischen, um den
  Volltext zu öffnen. Wischen auf dem Text oder den Karten und seitliches
  Wischen behalten ihre bisherige Funktion.
- [x] Im gekürzten Zustand bleiben „Gebiete auswählen“ und ein Teil der
  Zeitreihe ohne Scrollen sichtbar, sofern das Layout aus US-037 dies bisher
  ermöglicht hat.
- [x] Markierungen werden nicht abgeschnitten oder überlagert; der
  Zeilenabstand bleibt auch bei markierten Begriffen ausreichend.
- [x] Berichtsaktualisierungen, Seitenwechsel und Wechsel der Ausrichtung
  behalten einen bewusst geöffneten Text nicht ungewollt bei bzw. setzen ihn
  nachvollziehbar zurück; Landscape und Desktop bleiben unverändert.
- [x] Die bestehende Browserprüfung zur Schriftverkleinerung (siehe
  Testleitfaden) wird durch Prüfungen für Kürzung, „Weiterlesen“, kurze Texte
  und Erreichbarkeit der Gebietsauswahl ersetzt.
- [x] Manuelle Abnahme am 2026-12-12 auf Windows-Desktop und physischem
  iPhone 17 bestätigt.

---

## ✅ US-051 – Kartenlegende als Lesehilfe für die Bodenluftdruckkarte

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Erweitert die Legende der Analysekarte aus US-040.

### Beschreibung

Als Segler möchte ich die Bodenluftdruckkarte nicht nur entschlüsseln, sondern
verstehen, was Isobaren und Fronten typischerweise für Wind, Wetter und Sicht an
Bord bedeuten, damit ich die Karte ohne Nachschlagen lesen kann.

### Ausgangslage

Die Legende listete Begriffe auf und kennzeichnete Fronten nur mit
Farbkreisen. Die Kartensymbole (Halbkreise, Dreiecke) fehlten. Außerdem war
nicht erklärt, wie man die UTC-Zeit der Karte in deutsche Zeit umrechnet. Die
Berichte darunter nennen MEZ bzw. MESZ.

### Akzeptanzkriterien

- [x] Eine Skizze zeigt ein Tief mit engen und ein Hoch mit weiten Isobaren.
  Pfeile zeigen den Wind gegen den Uhrzeigersinn um das Tief und im
  Uhrzeigersinn um das Hoch; „eng = mehr Wind“ und „weit = weniger Wind“ sind
  beschriftet. Die Skizze hat eine zugängliche Beschreibung.
- [x] Der Abschnitt „Luftdruck und Wind“ erklärt „Boden“ als auf Meereshöhe
  umgerechneten Luftdruck, H/T, Isobaren im Abstand von 5 hPa, enge Isobaren,
  den Drehsinn des Windes und die Faustregel „Rücken zum Wind: Das Tief liegt
  links.“
- [x] Warmfront, Kaltfront und Okklusion erscheinen als Liniensymbole wie auf
  der DWD-Karte (Halbkreise, Dreiecke, beides abwechselnd); Konvergenz als
  orange Linie mit Fischgrätmuster (Farbe und Muster abgeglichen mit dem
  DWD-Glossar „Konvergenzlinie“). Die Frontfarben stimmen mit der DWD-Karte überein
  und erscheinen auf einem kontrastreichen feldgrauen Farbfeld. Die Symbole
  sind auch ohne Farbe unterscheidbar und haben zugängliche Namen.
- [x] Ein Hinweis erklärt, dass Halbkreise und Dreiecke die Zugrichtung der
  Front markieren.
- [x] Zu jeder Front nennt die Legende typische Auswirkungen an Bord (Regen,
  Sicht, Böen, Winddrehung). Der Hinweis „Typische Merkmale, keine Vorhersage.“
  stellt klar, dass die Seite keine eigene Bewertung der aktuellen Wetterlage
  ableitet.
- [x] Die Legende erklärt die kleinen Zahlen und Zeichen als
  Stationsmeldungen.
- [x] Die kompakte Zeitzeile nennt die Kartenzeit in UTC und die aktuell in
  Deutschland gültige Zeit, z. B. „Karte UTC · jetzt MEZ: 12 UTC = 13 Uhr MEZ“.
  Geschützte Leerzeichen verhindern Umbrüche innerhalb der Zeitangabe. Die Umrechnung
  verwendet die Zeitzone `Europe/Berlin` unabhängig von der Gerätezeitzone,
  berücksichtigt MESZ einschließlich der Umstellungszeitpunkte und wird beim
  Öffnen der Legende aktualisiert. Die Gültigkeitszeit der Karte wird nicht aus
  der Uhr abgeleitet; sie bleibt die Angabe auf der DWD-Karte.
- [x] Die geöffnete Legende klappt rechtsbündig unter der Steuerungsgruppe auf,
  ohne dass „Legende“ verrutscht. Sie bleibt im sichtbaren Bereich, scrollt bei
  wenig Höhe innerhalb der Legende und liegt vor dem Seitenwechsler der
  Berichtsüberschrift.
- [x] Escape schließt die Legende und setzt den Fokus zurück auf „Legende“.
  Lesbarkeit im Hell- und Dunkelmodus sowie der Glaseffekt bleiben wie in US-040.
- [x] Legende und Gebietsauswahl sind nie gleichzeitig geöffnet: Öffnen des
  einen schließt das andere; ein Tipp außerhalb der offenen Legende schließt
  nur die Legende und löst nichts darunter aus.
- [x] Manuelle Abnahme am 2026-12-13 auf physischem iPhone 17e und iPad Air.
- [x] Nachprüfung am 2026-12-13 auf dem iPad Air: Bei offener Legende öffnet
  sich die Gebietsauswahl nicht mehr dahinter.

---

## ✅ US-052 – Projekt über GitHub Sponsors dezent unterstützen

**Status:** DONE
**Priorität:** Niedrig

### Beschreibung

Als Nutzer, dem das Dashboard hilft, möchte ich das Projekt freiwillig
unterstützen können, ohne dass die App dadurch Werbung zeigt oder die
Wetterinformationen in den Hintergrund rücken.

### Ausgangslage

Das Repository ist öffentlich, und für das Konto `w465jt7pm9-cpu` ist GitHub
Sponsors eingerichtet. Vor der Umsetzung gab es in der README einen Hinweis
ohne direkten Link, aber weder einen Sponsor-Button noch einen App-Link.

### Zielbild

Die Unterstützung ist dort auffindbar, wo man sie erwartet, und sonst
unsichtbar:

1. Im Repository über den GitHub-Button „Sponsor“.
2. In der README in einem kurzen Abschnitt.
3. In der App als dezente Textzeile am Ende der Seitenübersicht (US-048).

### Akzeptanzkriterien

#### Repository und README

- [x] `.github/FUNDING.yml` enthält ausschließlich `github: w465jt7pm9-cpu`.
- [x] Nach dem Push auf `main` zeigt GitHub im Repository den Button „Sponsor“.
- [x] Die README enthält am Ende einen kurzen Abschnitt „Projekt unterstützen“
  (höchstens drei Sätze) mit direktem Link auf
  `https://github.com/sponsors/w465jt7pm9-cpu` und dem Hinweis, dass das
  Projekt unabhängig und nicht mit dem DWD verbunden ist.

#### Platzierung und Wortlaut in der App

- [x] Die Textzeile steht als letztes Element der Seitenübersicht hinter allen
  Seitenvorschauen. Sie ist optisch abgesetzt: ohne Vorschaubild, in
  kleinerer, zurückhaltender Schrift.
- [x] Sie zeigt den Linktext „Projekt unterstützen“ mit einem Symbol für
  externe Links und darunter bzw. daneben „Unabhängiges Projekt · nicht mit dem
  DWD verbunden“.
- [x] Die Zeile ist keine Seite: Sie zählt nicht in der Positionsanzeige
  (z. B. „1/9“) mit, wird nie als aktuelle Seite markiert und bleibt auch dann
  sichtbar, wenn Seiten ausgeblendet sind (US-049).
- [x] Außerhalb der geöffneten Seitenübersicht ist kein Hinweis auf die
  Unterstützung sichtbar.

#### Verhalten des Links

- [x] Der Link führt ohne Zwischenseite direkt zu
  `https://github.com/sponsors/w465jt7pm9-cpu`. Er öffnet die Seite in einem
  neuen Tab bzw. als installierte App im Systembrowser (`target="_blank"`,
  `rel="noopener noreferrer"`).
- [x] Ein Tipp auf den Link wechselt die Seite nicht, schließt die
  Seitenübersicht nicht und löst weder Edge-Tap noch Swipe aus. Beim Wechsel
  zum Browser bleibt die App mit geöffneter Seitenübersicht im vorherigen
  Zustand; nach der Rückkehr sieht der Nutzer dieselbe Ansicht wie zuvor.
- [x] Horizontales Wischen durch die Seitenübersicht öffnet den Link nicht
  versehentlich.

#### Datenschutz, Offline und Service Worker

- [x] Beim Laden und beim Öffnen der Seitenübersicht stellt die App keine
  Verbindung zu GitHub her. Symbol und Text sind lokal (Inline-SVG); es gibt
  keine eingebetteten GitHub-Grafiken, Skripte, Zähler oder Tracking.
- [x] Der Service Worker cacht die Sponsors-Seite nicht und fängt den Aufruf
  nicht ab.
- [x] Offline bleibt die Zeile sichtbar. Ein Tipp öffnet nur den Browser mit
  dessen eigener Offline-Meldung; die App zeigt keinen Fehler und bleibt
  bedienbar.
- [x] Es gibt keine Banner, Pop-ups, Erinnerungen, Zähler, Badges oder
  Einblendungen über Karten und Berichten; der Hinweis erscheint nie
  automatisch.

#### Bedienbarkeit

- [x] Der Link ist per Touch und per Tab erreichbar und hat eine Trefferfläche
  von mindestens 44 px Höhe. Die Pfeiltasten-Navigation zwischen den
  Seitenvorschauen überspringt ihn; Escape schließt die Seitenübersicht wie
  bisher.
- [x] Der zugängliche Name lautet „Projekt unterstützen auf GitHub Sponsors
  (öffnet in neuem Fenster)“; das Symbol ist für Screenreader ausgeblendet.
- [x] Im Hell- und Dunkelmodus sowie in Hoch- und Querformat ist die Zeile
  lesbar (Kontrast mindestens 4,5:1), ohne die Seitenvorschauen zu verkleinern
  oder zu verdrängen.

#### Tests und Dokumentation

- [x] Ein Browser-Smoke-Test prüft Position, Linkziel, `target`/`rel`,
  zugänglichen Namen, die übersprungene Pfeiltasten-Navigation und dass beim
  Laden sowie beim Öffnen der Seitenübersicht keine Anfrage an GitHub erfolgt.
- [x] README und Testleitfaden beschreiben die Textzeile und ihre Prüfung.
- [x] Manuelle Abnahme auf physischem iPhone und iPad als installierte App:
  Der Link öffnet die Sponsors-Seite im Browser; nach der Rückkehr sind Seite
  und Seitenübersicht unverändert.

### Entscheidung (2026-12-13)

Alle drei Stufen werden umgesetzt: Sponsor-Button im Repository, Abschnitt in
der README und Textzeile in der App.

---

## ✅ US-053 – Seewetter-Linkseite auf ergänzende DWD-Quellen ausrichten

**Status:** DONE
**Bezug:** Integrierte Regionalberichte (US-031), Bodendruck und Seewetter
(US-040), Seitenübersicht (US-048).

### Beschreibung

Als Segler möchte ich ergänzende DWD-Produkte schnell finden, ohne zwischen
doppelten Vorhersagen suchen zu müssen.
Dabei möchte ich erkennen, welche Inhalte unterwegs eine Verbindung brauchen.

### Akzeptanzkriterien

- [x] **Name und Navigation:** Seitentitel und Eintrag in der Seitenübersicht
  lauten „DWD-Quellen“. Seiten-ID `seewetter-texte`, achte Position und
  Wiederherstellung der zuletzt aktiven Seite bleiben unverändert. README
  und UI-Dokumentation verwenden den neuen Namen.
- [x] **Inhalt und Reihenfolge:** Die Seite enthält genau vier Links zu den
  jeweiligen DWD-Produkten. Zuerst steht „Küstenseewetterbericht für Nord- und
  Ostsee“. Unter „Beobachtungen“ folgen „Aktuelle Windmeldungen – deutsche
  Nord- und Ostseeküste“, „Seewettermeldungen – Nord- und Ostsee“ und
  „Seewettermeldungen – Mittelmeer und Ostatlantik“.
- [x] **Windmessungen:** Ein kurzer Hinweis erklärt, dass dies Messungen an
  der deutschen Küste sind, keine Vorhersage und keine Messung am eigenen
  Standort. Er nennt die letzten drei Stunden, die stündliche Aktualisierung,
  die Windrichtung sowie Mittelwind und Böen in Beaufort.
- [x] **Keine Duplikate:** Die vier bisherigen Links zum Nord-/Ostsee-Bericht,
  zum Mittelfristbericht und zu den Seevorhersagen für Nord- und Ostsee
  entfallen ersatzlos, einschließlich „Nordsee 3 Tage“ und „Ostsee 3 Tage“.
  Die integrierten Berichte und Zeitreihen erhalten keine neuen Quelllinks.
- [x] **Online und offline:** Vor den Links steht „Externe DWD-Seiten ·
  Internetverbindung erforderlich“. Die Linkseite und der Hinweis bleiben
  offline sichtbar. Externe Ziele werden erst bei Aktivierung aufgerufen.
  Gespeicherte Berichte und Zeitreihen bleiben wie bisher offline nutzbar.
- [x] **Bedienung:** Jeder Link ist per Touch und Tastatur aktivierbar und
  führt direkt zum Produkt für das genannte Revier. Der Safari-
  Installationstipp („Zum Home-Bildschirm“) erscheint nicht auf der Linkseite;
  der allgemeine Installationshinweis bleibt unverändert.

---

## ✅ US-054 – Seegebiete auf einer Karte auswählen

**Status:** DONE
**Priorität:** Mittel
**Bezug:** Gebietsauswahl aus US-036, Berichte aus US-030 und US-031.
Die frühere US-038 wurde verworfen; diese Story greift die Kartenidee für alle
fünf integrierten Berichte neu und referenzpunktbasiert auf.

### Beschreibung

Als Nutzer möchte ich Seegebiete wahlweise auf einer Karte oder in der
bestehenden Liste auswählen, damit ich Namen und räumliche Lage besser
zuordnen und die Zeitreihe einfacher filtern kann.

### UX-Entwurf

- Karte und Liste sind alternative Ansichten derselben Gebietsauswahl.
- Beim Wechsel zwischen Karte und Liste bleiben die Höhe des Auswahlfensters
  und die Position der Ansichtsschalter gleich.
- Die zuletzt verwendete Ansicht wird je Bericht wiederhergestellt. Ohne
  gespeicherte Ansicht oder bei nicht verfügbarem Speicher öffnet die Liste.
- Auf schmalen Displays wird die Karte nicht neben eine unlesbar enge Liste
  gezwängt; auf dem iPad und Desktop darf der verfügbare Platz besser genutzt
  werden.
- Auf der Karte verschiebt ein Finger den Ausschnitt, zwei Finger zoomen;
  ein kurzer Tipp wählt ein Gebiet. Außerhalb der Karte bleiben Seiten-Scrollen
  und Karussellbedienung wie gewohnt möglich. Sichtbare Zurücksetzen- und
  `+`/`−`-Schaltflächen entfallen. Ein Doppeltipp auf eine freie Kartenstelle
  vergrößert die Karte; die Tastaturbedienung ermöglicht Verschieben und
  Zoomen.
- Das Verschieben bleibt auf den lokal verfügbaren Küstenausschnitt begrenzt.
  Ist der Kartenausschnitt größer als die verfügbaren Daten, wird der Bereich
  außerhalb davon erkennbar abgesetzt.
- Die Karte zeigt Küstenlinien und die aktuellen DWD-Referenzpunkte ohne
  sichtbare Quellenzeile. Eine zugängliche Beschreibung nennt die
  Küstenquelle und erläutert, dass die Punkte Referenzpositionen und keine
  Gebietsgrenzen darstellen.
- Für den Prototyp sind Natural-Earth-Küstenlinien im Maßstab 1:10 Mio.
  vorgesehen. Lesbarkeit und Dateigröße des regionalen Zuschnitts werden
  vor der endgültigen Festlegung geprüft.
- Belegte und für die Weiterverwendung freigegebene Gebietsflächen können
  zusätzlich zu den Referenzpunkten angezeigt werden. Ein Tipp auf Fläche
  oder Punkt schaltet das zugehörige Gebiet; bei mehrdeutiger Flächenauswahl
  öffnet sich ein zugängliches Auswahlfenster über der sichtbar bleibenden
  Karte. Es bleibt für mehrere Änderungen geöffnet, bis es geschlossen wird.
- Ausgewählte Gebietsflächen sind leicht eingefärbt, ausgeblendete Flächen
  erscheinen als Umriss. Die Punkte zeigen den Zustand zusätzlich durch
  Symbole.
- Gebietsnamen erscheinen direkt an den Punkten, soweit genügend Platz
  vorhanden ist. Bei Platzmangel wird die Schrift zunächst moderat und
  lesbar verkleinert, danach der Name mit „…“ abgekürzt. Die Abkürzung
  enthält mindestens drei Buchstaben und ist unter allen Gebietsnamen des
  aktuellen Berichts eindeutig. Reicht der Platz auch dafür nicht aus oder
  würde eine Beschriftung überlappen, wird sie ausgeblendet. Beim Zoomen
  können Namen wieder größer oder vollständig erscheinen; vollständige
  Namen bleiben über die Auswahl und die Liste zugänglich. Die Schreibweise
  entspricht dem jeweiligen deutschen DWD-Bericht.
- Nahe beieinanderliegende oder identische Referenzpunkte werden als
  Punktgruppe angeboten. Ein Tipp oder Klick auf die Gruppe öffnet ein
  Auswahlfenster über der sichtbar bleibenden Karte, in dem die zugehörigen
  Gebiete einzeln schaltbar sind. Das Fenster bleibt für mehrere Änderungen
  geöffnet, bis es geschlossen wird.
- Die Liste bleibt als vollständige, tastatur- und screenreaderfreundliche
  Alternative verfügbar.

### Akzeptanzkriterien

- [x] Auf allen fünf integrierten Berichten kann zwischen Karten- und
  Listenansicht gewechselt werden. Beide Ansichten verwenden dieselbe Auswahl;
  Gruppenstatus und gefilterte Zeitreihe werden unmittelbar aktualisiert.
- [x] Die Ansichtsschalter behalten beim Wechsel zwischen Liste und Karte
  ihre Position; das Auswahlfenster bleibt dabei gleich hoch.
- [x] Die zuletzt verwendete Ansicht wird je Bericht beim erneuten Öffnen und
  Neustart wiederhergestellt. Ohne gespeicherten Wert oder bei nicht
  verfügbarem Speicher bleibt die Liste nutzbar und ist die Startansicht.
- [x] Die Karte zeigt lokal verfügbare Vektorküstenlinien und die gültigen
  Referenzpositionen der aktuell geladenen DWD-Gebiete. Gebietsflächen werden
  nur bei geprüfter Zuordnung, Herkunft und Nutzungsberechtigung dargestellt;
  ohne solche Fläche bleibt das Gebiet bei gültiger Referenzposition über
  seinen Referenzpunkt auswählbar.
- [x] Quelle, Lizenz und erforderliche Attribution der Küstengeometrien sind
  dokumentiert; die Küstenquelle ist in der zugänglichen Kartenbeschreibung
  enthalten.
- [x] Beim Öffnen und beim Wechsel des Berichts zeigt der Kartenausschnitt
  alle gültigen Referenzpunkte und die relevante Küste; kein Marker liegt
  außerhalb des sichtbaren Ausschnitts.
- [x] Die zugängliche Beschreibung erklärt, dass Kartenmarker
  DWD-Referenzpunkte und keine Gebietsausdehnungen sind. Marker sind dem
  vollständigen DWD-Gebietsnamen zugeordnet. Namen werden an den Punkten
  ohne Überlappung angezeigt; bei Platzmangel wird die Schrift lesbar
  verkleinert und der Name gegebenenfalls mit mindestens drei Buchstaben
  und „…“ eindeutig innerhalb des Berichts abgekürzt. Andernfalls entfällt
  die Beschriftung. Die vollständigen Namen bleiben über die Auswahl und die
  Liste sowie für Screenreader zugänglich.
- [x] Ein Marker schaltet das zugehörige Gebiet ein oder aus. Checkboxen,
  Sammelgruppen und Marker zeigen denselben Zustand; „Alle anzeigen“,
  „Nur dieses“, die bestehende Speicherung je Bericht und die Regel, dass
  mindestens ein Gebiet sichtbar bleibt, funktionieren unverändert.
- [x] Gebietsflächen werden derzeit nicht dargestellt. Bei einer späteren
  Darstellung schaltet eine Gebietsfläche dasselbe Gebiet wie ihr
  Referenzpunkt. Ausgewählte Flächen sind leicht eingefärbt, ausgeblendete
  Flächen als Umriss dargestellt; die Punkte kennzeichnen den Zustand
  zusätzlich durch Symbole. Ist die Flächenauswahl mehrdeutig, öffnet sich
  über der sichtbar bleibenden Karte ein zugängliches Auswahlfenster mit
  vollständigen Namen und Auswahlzuständen. Es ist per Touch, Maus und
  Tastatur bedienbar, bleibt nach Änderungen geöffnet und lässt sich
  schließen; danach kehrt der Tastaturfokus zum auslösenden Kartenelement
  zurück.
- [x] Gebiete ohne gültige Referenzposition bleiben in der Liste auswählbar
  und werden mit einem verständlichen Hinweis nicht auf der Karte platziert.
  Räumlich nahe oder gleiche Punkte sind über eine Punktgruppe mit
  zugänglichem Auswahlfenster einzeln auswählbar; es zeigt vollständige
  Gebietsnamen und Auswahlzustände, ist per Touch, Maus und Tastatur bedienbar,
  bleibt nach Änderungen geöffnet und lässt sich schließen. Danach kehrt der
  Tastaturfokus zur Punktgruppe zurück.
- [x] Marker sind ohne Hover per Touch, Maus und Tastatur bedienbar,
  mindestens 44 × 44 CSS-Pixel groß, beschriftet und mit sichtbarem Fokus
  versehen.
  Der Auswahlzustand ist zusätzlich zu Farbe auch durch Symbol/Status und
  einen zugänglichen Namen erkennbar.
  Kartenbedienung löst auf Touch-Geräten nicht versehentlich Carousel-
  Navigation oder Seitenwechsel aus.
- [x] Die Darstellung und Bedienung funktionieren auf Smartphone im Hoch-
  und Querformat, iPad im Hoch- und Querformat sowie Desktop. Auf kleinen
  Displays ist die Karte groß genug für die Auswahl; sie lässt sich per
  Ein-Finger-Geste verschieben und per Zwei-Finger-Geste zoomen. Ein kurzer
  Tipp wählt ein Gebiet, ohne eine Verschiebung auszulösen. Außerhalb der
  Karte bleiben Seiten-Scrollen und Karussellbedienung möglich. Ein
  Doppeltipp auf eine freie Kartenstelle vergrößert. Verschieben und Zoomen
  sind auch mit Maus und Tastatur möglich; sichtbare Zurücksetzen- und
  `+`/`−`-Schaltflächen gibt es nicht. Der verfügbare Küstenausschnitt begrenzt das
  Verschieben; unvermeidbare Bereiche außerhalb der Daten sind erkennbar
  abgesetzt.
- [x] Küstenlinien und Auswahl funktionieren offline und erzeugen keine
  Anfragen an externe Kartenkachel-Dienste. Die bisherige Listenbedienung
  bleibt offline verfügbar.
- [x] Wenn Kartendaten fehlen oder nicht geladen werden können, bleibt die
  Listenansicht funktionsfähig und ein verständlicher Hinweis erklärt, warum
  die Karte nicht verfügbar ist.
- [x] Automatisierte Tests prüfen Synchronisierung, Auswahlzustände,
  fehlende Koordinaten und zugängliche Beschriftungen. Die responsive
  Bedienung wird zusätzlich auf den passenden Touch-Ansichten geprüft.

### Liefer- und Abnahmeprozess

- [x] Die Umsetzung erfolgt auf einem eigenen Feature-Branch ab `main`;
  `main` bleibt bis zur Abnahme unverändert.
- [x] GitHub Actions führt die Testsuite bei Pushes auf dem Feature-Branch
  aus. Die relevanten Desktop- und Touch-Ansichten werden vor der Abnahme
  geprüft.
- [x] Ein erfolgreicher Cloudflare-Preview-Deploy stellt eine eigene
  Branch-Preview bereit; der direkte Preview-Link wird in der Übergabe
  genannt.

Die Prüfung auf iPhone und iPad wurde am 15.12.2026 bestätigt.

### Fachliche Abgrenzung und frühere Ideen

- Die Karten und METAREA-Unterteilungen im Ideenabschnitt darunter sind
  historische bzw. ergänzende Referenzen, nicht automatisch die Grenzen der
  heutigen DWD-Berichtsgebiete.
- Die frühere Idee, historische Kartenflächen auf aktuelle DWD-Berichtsteile
  abzubilden, ist nicht Teil dieser referenzpunktbasierten Auswahl.
  Zuordnungen wie M6 „Adria“ zu mehreren DWD-Teilgebieten dürfen nur nach
  fachlicher Bestätigung ergänzt werden; ungeklärte Zuordnungen bleiben
  außen vor.
- Die in `tests\fixtures\dwd\dwd-kuestenseewettergebiete.jpg` und
  `tests\fixtures\dwd\dwd-seewettergebiete.jpg` dokumentierten Karten
  können als Darstellungs- und Quellenreferenz dienen. Sie ersetzen keine
  geprüften maschinenlesbaren Referenzpunkte oder Küstengeometrien.

---

## 🟥 US-055 – DWD-Quellen nach Produktart einordnen und externe Navigation kennzeichnen

**Status:** TODO
**Priorität:** Niedrig
**Bezug:** Folgeverbesserung zu US-053; die bestehende Linkseite „DWD-Quellen“
  bleibt bestehen.

### Beschreibung

Als Segler möchte ich erkennen, welche externen DWD-Seiten Vorhersagen und
welche Beobachtungen enthalten und was sie gegenüber den integrierten
Berichten ergänzen, damit ich gezielt die passende Quelle öffne und weiß,
wenn ich die App verlasse.

### UX-Entwurf

- Der Küstenseewetterbericht steht unter einer Überschrift „Vorhersage“.
- Die drei Stationsmeldungs-Links bleiben unter „Beobachtungen“.
- Eine knappe Beschreibung beim Küstenseewetterbericht nennt dessen
  Küstenabdeckung und Vorhersagezeitraum anhand der aktuellen DWD-Quelle und
  grenzt ihn verständlich von den integrierten Seegebietsberichten ab.
- Externe Links kennzeichnen sichtbar und für Screenreader, dass sie einen
  externen Browser-Tab öffnen.

### Akzeptanzkriterien

- [ ] Die Seite enthält weiterhin genau die vier in US-053 festgelegten
  DWD-Links; ihre Reihenfolge und Ziele werden nicht ohne geprüften Grund
  verändert.
- [ ] Der Küstenseewetterbericht ist als Vorhersage erkennbar. Ein kurzer
  Hinweis nennt die Küstenabdeckung und den Vorhersagezeitraum gemäß der
  aktuellen offiziellen DWD-Produktseite und erklärt den Unterschied zu den
  integrierten Seegebietsberichten.
- [ ] Die drei Stationsmeldungen sind unter „Beobachtungen“ gruppiert.
  Der bestehende Hinweis zu den Windmeldungen bleibt eindeutig diesem
  Produkt zugeordnet und nennt keine unbestätigten Aktualisierungsversprechen.
- [ ] Vor Umsetzung wird das Ziel des Küstenseewetterbericht-Links in einem
  Browser geprüft. Die im App-Link verwendete Adresse führt zum aktuellen
  offiziellen DWD-Produkt; bei Weiterleitung wird die kanonische Zieladresse
  verwendet. CI-Tests hängen nicht von der Erreichbarkeit externer DWD-Server
  ab.
- [ ] Externe Navigation ist visuell und für Screenreader angekündigt.
  Links öffnen weiterhin sicher in einem neuen Tab/Fenster; bei Rückkehr
  bleiben App-Seite und Auswahlzustand erhalten.
- [ ] Links behalten eine Trefferfläche von mindestens 44 px, einen sichtbaren
  Tastaturfokus und ausreichenden Kontrast in Hell- und Dunkelmodus. Die
  Ankündigung des neuen Tabs ist im zugänglichen Namen oder direkt am Link
  enthalten.
- [ ] Browser-Smoke-Tests prüfen die Abschnittsüberschriften, ergänzende
  Beschreibung, Linkziele, externe Kennzeichnung, `target`/`rel` und dass
  beim Laden der Seite keine externen DWD-Anfragen ausgelöst werden.
  Die tatsächliche DWD-Zielseite wird manuell vor der Abnahme geprüft.

---

## ✅ US-056 – Höhenwetter-Karten als Planungshilfe verstehen

**Status:** DONE
**Priorität:** Noch festzulegen
**Bezug:** Höhenwetter-Seite aus US-029; Legendenbedienung aus US-051.

### Beschreibung

Als Segler möchte ich die Höhenwetterkarten in ihrer Anordnung als drei
aufeinander bezogene Höhenebenen verstehen und ihre Entwicklung über die
Prognosehorizonte einordnen können, damit ich mögliche Wetteränderungen und
Zeitfenster für die Törnplanung frühzeitig erkenne und anschließend mit den
maßgeblichen Seewettervorhersagen prüfe.

### Zielbild

- Die bestehende Reihenfolge auf dem Bildschirm wird zur Eselsbrücke:
  **Oben lenkt – Mitte befeuchtet – unten zeigt die Luftmasse.**
- Die Legende erklärt fachlich, welche Größe die jeweilige DWD-Karte zeigt,
  was sich daraus als großräumiger Hinweis für die Törnplanung ableiten lässt
  und was die Karte ausdrücklich nicht aussagt.
- Höhenwetter liefert eine längerfristige Planungsperspektive, aber keine
  automatische Auslaufempfehlung und keinen Ersatz für Seewetterbericht,
  Warnungen oder die Beurteilung von Boot und Crew.

### Akzeptanzkriterien

- [x] Auf der Höhenwetter-Seite gibt es einen sichtbar beschrifteten,
  tastatur- und screenreaderbedienbaren Einstieg „Legende“. Die Erklärung
  bleibt geöffnet, bis sie geschlossen wird; die Lesehilfe wird nicht als
  kurz eingeblendeter Long-Press-Hinweis an den Karten wiederholt.
- [x] „Legende“ steht in derselben schwebenden Bedienzeile direkt links neben
  der Seitenauswahl, auch auf dem iPad. Beide Auslöser bleiben mit kleinem
  Abstand erreichbar; Öffnen der Legende verschiebt oder verbreitert die
  Carousel-Seite nicht. Die Legende liegt über den Karten, die als Hintergrund
  sichtbar bleiben; ihr Inhalt ist bei wenig Platz intern scrollbar. Breite und
  flache Abschnittsgestaltung orientieren sich an der Bodenwetter-Legende.
  Safe Areas bleiben berücksichtigt. Die Platzierung auf anderen Seiten bleibt
  unverändert.
- [x] Die Legende folgt der sichtbaren Kartenreihenfolge und erklärt die
  ungefähren Höhen der Druckflächen: 500 hPa oben (ca. 5,5 km), 700 hPa in
  der Mitte (ca. 3 km) und 850 hPa unten (ca. 1,5 km). Sie bezeichnet diese
  als Höhenebenen, nicht als drei Wetterzonen mit festen Grenzen.
- [x] Eine zugänglich beschriebene Vektorskizze ordnet Meer/Segelboot,
  850/700/500 hPa und den typischen Reiseflugbereich von Verkehrsflugzeugen
  mit Strahltriebwerken (etwa 9–12 km, ungefähr FL 300–400) räumlich ein.
  Sie zeigt zu den drei Druckflächen näherungsweise FL 050/100/180 und
  erklärt Flight Levels als Druckhöhen nach Standarddruck, nicht als
  unveränderliche Höhen über dem Meer. Die Skizze ist ausdrücklich nicht
  maßstabsgetreu und ihre Informationen sind auch als Text zugänglich.
- [x] **500 hPa – „Oben lenkt“:** Die Legende erklärt, dass die DWD-Karte
  Geopotenzialhöhe und Temperatur in dieser Druckfläche zeigt. Trog und Keil
  sowie die großräumige Höhenströmung helfen, die Entwicklung und eine
  mögliche Zugrichtung von Tiefs grob einzuordnen. Der Bezug zur steuernden
  Höhenströmung bleibt als Eselsbrücke erhalten; der Jetstream wird als
  meist höher liegend eingeordnet und nicht als gesonderte Darstellung
  dieser Karte ausgegeben.
- [x] **700 hPa – „Mitte befeuchtet“:** Die Legende erklärt die dargestellte
  relative Feuchte sowie die Bedeutung der farbigen Feuchteklassen anhand
  der Prozentskala auf der aktuellen DWD-Karte. Feuchte ist ein Hinweis auf mögliche
  mittelhohe Bewölkung oder Niederschlagsbedingungen, aber weder eine
  Niederschlagsgarantie noch eine Aussage über Nebel, tiefe Wolken oder
  Sicht am Ort.
- [x] **850 hPa – „Unten zeigt die Luftmasse“:** Die Legende erklärt
  Geopotenzialhöhe und Temperatur in dieser Druckfläche und wie
  Temperaturgegensätze und heranströmende warme oder kalte Luft Hinweise auf
  Wetterwechsel oder Frontnähe geben können. Sie stellt klar, dass 850 hPa noch in etwa
  1,5 km Höhe liegt und deshalb keine direkte Vorhersage von Wind,
  Temperatur oder Böen an der Wasseroberfläche ist.
- [x] Begriffe, Farben, Einheiten und Linien werden mit den tatsächlich
  dargestellten DWD-Karten abgeglichen. Die Erklärung erfindet keine
  Kartensymbole oder Messgrößen und macht klar, wenn eine Aussage nur eine
  mögliche meteorologische Tendenz beschreibt.
- [x] Ein kurzer Abschnitt zur Anwendung erklärt, dass der Vergleich von
  Analyse und verfügbaren Prognosehorizonten (+24/+48/+72) eine anhaltende
  Großwetterlage oder eine herannahende Umstellung als Planungshinweis
  sichtbar machen kann. Er leitet daraus weder eine sichere Wetterfenster-
  Prognose noch eine Empfehlung „auslaufen“ oder „im Hafen bleiben“ ab.
- [x] Die Legende erläutert Analysen und die mit dem Prognosehorizont
  zunehmende Unsicherheit; eine Eintrittswahrscheinlichkeit wird aus den
  dargestellten Karten nicht abgeleitet.
- [x] Für die konkrete Abfahrtsentscheidung verweist die Legende auf aktuelle
  Seewetterberichte und Warnungen sowie die Prüfung von Wind und Böen,
  Seegang, Sicht, Route und Zeitplanung. Sie ersetzt nicht die Beurteilung
  der Grenzen von Boot, Ausrüstung und Crew.
- [x] Inhalt und Interaktion sind auf Smartphone und iPad in Hoch- und
  Querformat lesbar. Die schwebende Legende bleibt bei wenig Platz intern
  scrollbar, schließt mit Escape und setzt den Fokus auf den Auslöser zurück.
  Hell-/Dunkelmodus und reduzierte Transparenz beeinträchtigen Lesbarkeit oder
  Bedienung nicht.
- [x] Die bisherigen Long-Press-Informationen auf den Höhenwetterkarten
  entfallen; die Legende ist die zentrale, dauerhaft zugängliche Lesehilfe.
- [x] Automatisierte Tests prüfen Inhalt, Zuordnung der drei Ebenen,
  zugänglichen Einstieg, Öffnen/Schließen und Fokusverhalten. Die
  fachlichen Aussagen werden mit der DWD-Produktbeschreibung und aktuellen
  Karten abgeglichen. Die Browserprüfung deckt Smartphone und Tablet in
  Hoch-/Querformat, Desktop und Offline-Neuladen in Chromium/WebKit ab.
- [x] Die responsive Darstellung und echte Touch-Bedienung wurden auf einem
  physischen iPhone und iPad manuell abgenommen (15.12.2026).

### Liefer- und Abnahmeprozess

- [x] Die Umsetzung erfolgte auf dem Feature-Branch
  `feature/us-056-upper-air-legend` ab `main`. Der Branch wurde vor der
  abschließenden Geräteabnahme und Preview-Freigabe nach `main` übernommen.
- [x] GitHub Actions führt die Testsuite bei Pushes auf dem Feature-Branch
  aus. Die Tests für den Stand `7388f60` bestanden auf dem
  [Feature-Branch](https://github.com/w465jt7pm9-cpu/dwd-dashboard/actions/runs/49519677882)
  und auf [main](https://github.com/w465jt7pm9-cpu/dwd-dashboard/actions/runs/49530706145).
- [x] Die Preview-Freigabe wurde am 15.12.2026 erteilt.
- [x] Ein erfolgreicher Cloudflare-Preview-Deploy stellt eine eigene
  Branch-Preview bereit; der direkte Preview-Link wird in der Übergabe
  genannt.

### Lokaler Prüfstand (14.12.2026)

`bash scripts/run-tests.sh` sowie der vollständige
`node scripts/us033-browser-smoke-test.js` sind erfolgreich. Die neue
Legendenprüfung läuft in Chromium und WebKit mit Desktop-, Smartphone- und
Tablet-Ansichten einschließlich Offline-Neuladen. Zusätzlich wurde die
Darstellung mit den aktuellen DWD-Karten visuell geprüft.
Die gemeinsame Bedienzeile ist zusätzlich auf direkte Nachbarschaft der
Auslöser, stabile Seitenbreite und bedienbare Seitenauswahl geprüft.
Der separate US-048-Test besteht in Chromium; WebKit scheitert lokal an
der Sponsors-Link-Tastaturnavigation, nachweislich auch im unveränderten
Ausgangsstand `4946495`, bevor die Höhenwetter-Seite geprüft wird.
Die [Branch-Preview](https://feature-us-056-upper-air-leg.dwd-dashboard.pages.dev)
mit der Bedienzeilenkorrektur (`ac5e6e8`) ist erfolgreich bereitgestellt;
Nachbarschaft und Öffnen wurden dort in Chromium und WebKit mit
Smartphone- und iPad-Ansicht geprüft.
Die responsive Darstellung und Touch-Bedienung wurden am 15.12.2026 auf
iPhone und iPad abgenommen. Die Preview-Freigabe wurde am selben Tag erteilt.

### Quellen und fachliche Grundlage

- [DWD: Allgemeines zu Analyse- und Kurzfrist-Prognosekarten Europa](https://www.dwd.de/DE/fachnutzer/hobbymet/wetter_europa/allgemeines_analyse_prognosekarten_europa_neu.html?lsbId=378468)
- [DWD: Analyse- und Prognosekarten Europa](https://www.dwd.de/DE/leistungen/hobbymet_wk_europa/hobbyeuropakarten.html)
- Aktuelle Produktgrafiken `ico_500ht_na_ana.png`, `ico_700rf_na_ana.png`
  und `ico_850ht_na_ana.png`, fachlich/visuell abgeglichen am 14.12.2026:
  Höhe/Temperatur bei 500/850 hPa, farbige Feuchteklassen bei 700 hPa.
  Die ältere allgemeine DWD-Beschreibung zu Feuchte-Isolinien ist dafür
  nicht unverändert auf die aktuelle Grafik übertragbar.
- [DWD: Polarfrontjetstream – ein Starkwindband in der Höhe](https://www.dwd.de/DE/wetter/thema_des_tages/2015/3/29.html)
- [DLR: Klimawirkung des Luftverkehrs, typische Reiseflughöhen](https://www.dlr.de/de/forschung-und-transfer/themen/emissionsfreies-fliegen/klimawirkung-luftverkehr)
- [SKYbrary: Altitude, Flight Level and Height](https://skybrary.aero/articles/altitude-flight-level-and-height)

---

## 🟥 US-057 – Wünsche und Fehler strukturiert melden

**Status:** TODO
**Priorität:** Noch festzulegen

### Beschreibung

Als Nutzer möchte ich aus dem Dashboard heraus einen Fehler melden oder eine
Verbesserung vorschlagen können, damit Rückmeldungen verständlich und
auswertbar beim Projekt ankommen.

### Zielbild

- Ein gut auffindbarer Einstieg „Hilfe & Feedback“ führt zu den getrennten
  Wegen „Fehler melden“ und „Verbesserung vorschlagen“.
- Beide Wege verwenden strukturierte GitHub-Issue-Formulare. Dafür ist kein
  zusätzliches Backend und keine Nutzerregistrierung in der App nötig.
- Vor dem Wechsel wird klar erklärt, dass GitHub extern ist, eine
  Internetverbindung benötigt und zum Einreichen ein GitHub-Konto verlangt.
- Es werden keine Logs, Screenshots, Standort- oder sonstigen Nutzungsdaten
  automatisch übertragen. Screenshots sind freiwillig und mit einem
  Datenschutzhinweis versehen.

### Akzeptanzkriterien

- [ ] Der Einstieg „Hilfe & Feedback“ ist in der Seitenübersicht und im Footer
  erreichbar und auf Smartphone, Tablet und Desktop auffindbar.
- [ ] Nutzer können klar zwischen „Fehler melden“ und
  „Verbesserung vorschlagen“ wählen. Beide Ziele öffnen die passende
  GitHub-Issue-Vorlage.
- [ ] Das Fehlerformular fragt die betroffene Seite, beobachtetes und
  erwartetes Verhalten, Schritte zur Reproduktion, Gerät/Browser sowie den
  Online-/Offline-Zustand ab. Screenshot oder weitere Details sind optional.
- [ ] Das Wunschformular fragt nach dem Problem bzw. Nutzerziel und dem
  gewünschten Ergebnis. Eine konkrete Lösungsidee ist optional.
- [ ] Vor dem externen Wechsel werden GitHub, der Kontozwang und die nötige
  Internetverbindung verständlich angekündigt. Blank Issues sind deaktiviert
  oder werden in die passenden Vorlagen gelenkt.
- [ ] Die App sendet nichts automatisch. Nutzer sehen und bestätigen alle
  Inhalte, die sie an GitHub übermitteln; Formulare fordern dazu auf, keine
  persönlichen oder vertraulichen Daten einzutragen.
- [ ] Links sind per Tastatur und Screenreader bedienbar, haben sichtbaren
  Fokus und kennzeichnen den externen Wechsel. Das Layout bleibt auch bei
  schmalen Viewports gut bedienbar.

---

## 🟥 US-058 – Seegebiete im Nord- und Ostsee-Textbericht auf einer Karte auswählen

**Status:** TODO
**Priorität:** Noch festzulegen
**Bezug:** Gebietsauswahl aus US-047 und Kartenansicht aus US-054.

### Beschreibung

Als Nutzer möchte ich die Gebiete des aktuellen Nord- und Ostsee-
Seewetterberichts wahlweise auf einer Karte oder in der bestehenden Liste
auswählen, damit ich ihre räumliche Lage besser einordnen und dieselben
Berichtsteile gezielt ein- oder ausblenden kann.

### Akzeptanzkriterien

- [ ] Im Filter des aktuellen Seewetterberichts auf „Wetterlage & Seewetter“
  kann zwischen Karten- und Listenansicht gewechselt werden. Beide Ansichten
  schalten dieselben Berichtsteile und zeigen denselben Auswahlzustand.
- [ ] Die Karte unterstützt mehrere Orientierungspunkte für denselben
  Berichtsteil. Jeder zugehörige Punkt schaltet genau diesen Berichtsteil;
  das ist insbesondere für „SW-Nordsee“ mit Humber und Themse zu prüfen.
- [ ] Orientierungspunkte sind für jeden Berichtsteil anhand nachvollziehbarer
  Quellen fachlich geprüft und zugeordnet. Ihre Herkunft wird dokumentiert;
  Koordinaten aus anderen DWD-Produkten werden nicht als Angaben des
  Textberichts ausgegeben.
- [ ] Fehlende oder ungeklärte Zuordnungen erzeugen keinen erfundenen
  Kartenpunkt. Der betreffende Berichtsteil bleibt vollständig in der Liste
  auswählbar und die fehlende Kartenverfügbarkeit wird verständlich erklärt.
- [ ] Es werden keine ungeprüften Gebietsgrenzen dargestellt. Die Übernahme,
  Nachzeichnung oder Veröffentlichung von DWD-Kartenmaterial oder
  Drittanbieter-Geometrien erfolgt nur nach geklärter Herkunft und
  Nutzungsberechtigung; Quellen und Lizenzen sind dokumentiert.
- [ ] Die bestehende Auswahl, Gruppierung, Speicherung und Offline-Nutzung
  bleiben erhalten. Die Karte verwendet lokale Daten und lädt keine externen
  Kartenkacheln; die Listenansicht bleibt bei fehlenden Kartendaten nutzbar.
- [ ] Karte und Marker sind auf Smartphone, Tablet und Desktop bedienbar;
  Touch-, Maus- und Tastaturbedienung lösen dieselben Auswahlzustände aus.
  Namen, Auswahlzustand und fehlende Zuordnungen sind zugänglich beschrieben.
- [ ] Automatisierte Tests prüfen die Zuordnung aller Berichtsteile,
  Mehrfachpunkte für einen Berichtsteil, Synchronisierung mit Liste und
  Gruppen, fehlende Koordinaten sowie Offline-Verhalten ohne Live-DWD-
  Abhängigkeit.

### Fachliche Grundlagen und Vorarbeit

**Recherche am 15.12.2026:**

- Der [DWD-Seewetterbericht Nord- und Ostsee](https://opendata.dwd.de/weather/maritime/forecast/german/FQEN50_EDZW_LATEST)
  nennt neun Gebiete, enthält aber keine Referenzkoordinaten.
- Die bereits vorliegende DWD-Karte
  `tests\fixtures\dwd\dwd-seewettergebiete.jpg` (Stand 10/2025) zeigt
  dieselben Berichtsgebiete und deren räumliche Einteilung. Sie stellt
  „SW-Nordsee“ als Humber und Themse dar; eine einfache Zuordnung eines
  einzelnen gleichnamigen Zeitreihenpunkts genügt hier nicht.
- Die unten dokumentierten Referenzpunkte der Nordsee- und Ostsee-Zeitreihen
  bieten Anhaltspunkte, etwa für Fischer, Skagerrak und Kattegat. Andere
  Berichtsteile fassen mehrere Zeitreihen-Teilgebiete zusammen oder verwenden
  abweichende Namen. Die Zuordnung ist für jedes Gebiet anhand der DWD-Karte
  fachlich zu prüfen; die Punkte stammen aus anderen DWD-Produkten und dürfen
  nicht als vom Textbericht gelieferte Positionen bezeichnet werden.
- Die DWD-Karte enthält Kartendaten Dritter. Ihre technische Übernahme,
  Nachzeichnung oder Veröffentlichung und eine etwaige Darstellung von
  Gebietsflächen setzen eine gesonderte Prüfung von Herkunft und
  Nutzungsrechten voraus. Bis dahin keine ungeprüften Grenzen darstellen.

**Vor Umsetzung klären:** Geeignete, nachvollziehbar zugeordnete
Orientierungspunkte je Berichtsteil und ihr Umgang mit zusammengefassten
Gebieten; Verhalten bei fehlender oder veränderter Zuordnung. Nicht zuordenbare
Gebiete müssen vollständig in der Liste bedienbar bleiben. Die vorhandene
Kartenlogik geht derzeit von höchstens einem Punkt pro Berichtseintrag aus.

# 💡 IDEEN (UNSORTIERT)

## 🗺️ Geografische Auswahl für Seegebiete

**Weiterführende Idee außerhalb US-054:** Historische Bordwetter- und
METAREA-Kartenflächen könnten zusätzlich aktuellen DWD-Berichtsteilen
zugeordnet werden. US-054 setzt zunächst nur die Auswahl der aktuellen
DWD-Referenzpunkte um; Flächenzuordnungen bleiben ungeplant, bis sie
fachlich bestätigt sind.

**Zuordnungsprinzip:**

- Ein Kartengebiet wird einem oder mehreren bestehenden Berichtsteilen
  zugeordnet; Berichtsteile behalten ihre eigenen DWD-Bezeichnungen.
- M6 „Adria“ ist ein Kartenbereich, der auf alle drei Adria-Teilgebiete im
  Mittelmeer-Ost-Bericht verweist, nicht auf nur eines davon.
- Nicht bestätigte Zuordnungen werden nicht als verfügbar dargestellt.

**Historische Karteneinteilung aus den Bordwetterkarten**
(Referenz, nicht mit den aktuellen DWD-Berichtseinträgen gleichsetzen):

- **Nordsee, Nr. 9 (VI/16):** N1 Viking, N2/N3 Utsira (auf der Karte
  Nord/Süd), N4 Forties, N8 Dogger, N9 Fischer, N10 Deutsche Bucht,
  N11 Humber und N12 Themse.
- **Ostsee, Nr. 9 (VI/16):** B4 Ålandsee, B6 Rigaischer Meerbusen,
  B7 Nördliche, B8 Zentrale, B9 Südöstliche, B10 Südliche und
  B11 Westliche Ostsee, B12 Belte und Sund, B13 Kattegat, B14 Skagerrak
  sowie Boddengewässer Ost.
- **Randgebiete, Nr. 9:** A5/A6 Englischer Kanal Ost-/Westteil und
  IJsselmeer; ihre Zuordnung zu den heutigen Berichtsgruppen ist offen.
- **Westliches Mittelmeer, Nr. 11 (XI/03):** M1 Golfe du Lion, M2 Balearen,
  M3 Ligurisches Meer, M4 westlich Korsika/Sardinien, M5 Tyrrhenisches Meer,
  M8 Biskaya, M10 Palos, M11 Alboran/Gibraltar und M12 Kanarische Inseln.
- **Östliches Mittelmeer, Nr. 11:** M6 Adria, M7 Ionisches Meer, M9 Ägäis
  und Taurus.

**Aktuelle DWD-Gebietseinträge aus dem App-Lauf am 05.12.2026:**

Die folgenden Bezeichnungen und DWD-Referenzkoordinaten wurden aus den
geladenen US-030/US-031-Zeitreihen abgelesen. DWD-Ausgabestand: Nordsee und
Ostsee 17 UTC; Nordatlantik sowie beide Mittelmeerberichte 21 UTC.

- **US-030, Strecke Englischer Kanal–Kanarische Inseln (23):** Str. v. Dover
  (50.70N 1.00E); Engl. Kanal-Ost (50.30N 0.60W); Engl. Kanal-West
  (49.60N 3.50W); Irland-NW (55.00N 12.50W); Isle of Man-S
  (53.80N 4.50W); Irland-SW (51.00N 12.50W); Irland-S (50.50N 7.80W);
  Great Sole Bank (49.30N 10.00W); FitzRoy (46.00N 10.00W); Biskaya
  (46.00N 5.00W); Finisterre (43.50N 10.00W); Portugal-W
  (40.00N 10.40W); Westl. Gibraltar (36.00N 8.00W); Gibraltar
  (36.00N 5.40W); Kap Sao Vicente (37.00N 9.70W); zwischen Portugal und
  Madeira (35.50N 12.50W); Casablanca-NW (34.00N 9.00W); Madeira-N
  (34.00N 17.00W); Kanaren-NE (32.00N 12.00W); Teneriffa-NE
  (30.00N 15.00W); Agadir-SW (29.90N 11.40W); La Palma-N
  (29.10N 17.90W); Fuerteventura-S (27.50N 14.20W).
- **US-031, Nordsee (17):** Dt.Bucht-Nord (55.50N 6.00E);
  Dt.Bucht-West (54.43N 5.70E); Ostfr.Kueste (54.00N 7.25E); Elbe_1
  (54.00N 8.18E); Nordfr.Kueste (54.75N 7.92E); IJsselmeer
  (52.75N 5.40E); Humber (53.50N 2.30E); Themse (52.00N 2.80E);
  Engl-Kan.E (50.30N 0.00E); Engl-Kan.W (49.50N 3.70W); Dogger
  (55.20N 1.80E); Fischer (57.00N 6.20E); Forties (57.30N 1.20E);
  Utsira-Sued (58.30N 5.40E); Utsira-Nord (60.00N 4.50E); Viking
  (59.80N 1.90E); Skagerrak (58.30N 9.80E).
- **US-031, Ostsee (15):** Skagerrak (58.30N 9.80E); Kattegat
  (57.00N 11.40E); Belte/Sund (55.50N 10.88E); Kieler_Bucht
  (54.62N 10.54E); Meckl.Bucht (54.25N 11.42E); Westl.Ruegen
  (54.67N 12.75E); Boddengew.Ost (54.33N 14.00E);
  Westl.Ostsee-Nordost (55.10N 12.70E); Suedl.Ostsee-Sued
  (54.75N 15.50E); Suedl.Ostsee-West (55.08N 14.00E);
  Suedl.Ostsee-Nordost (55.67N 16.00E); Suedoestl.Ostsee
  (55.50N 19.00E); Zentrale_Ostsee (57.50N 19.70E);
  Noerdl.Ostsee (59.25N 20.75E); Rigaisch.Meerb. (57.90N 23.30E).
- **US-031, Westliches Mittelmeer (10):** Alboran (36.00N 3.30W); Palos
  (37.00N 0.40W); Ibiza-W (39.00N 0.70E); Mallorca-SE
  (39.20N 3.70E); Mallorca-N (41.00N 2.90E); Golfe du Lion
  (42.70N 4.50E); Ligurisches Meer (43.50N 8.40E);
  Westlich Korsika/Sardinien (41.30N 7.50E); Tyrrhenisches Meer-Nord
  (41.40N 11.20E); Liparische Inseln-N (38.80N 14.90E).
- **US-031, Östliches Mittelmeer (9):** Adria-Nord (44.10N 14.00E);
  Adria-Mitte (42.90N 15.40E); Adria-Sued (41.60N 17.70E);
  Ionisches MEER-Nord (39.00N 19.00E); Ionisches Meer-Sued
  (37.00N 19.00E); Aegaeis-Nord (39.00N 25.00E); Aegaeis-Sued
  (36.00N 25.40E); Taurus-West (35.70N 30.00E); Taurus-Ost
  (35.80N 33.20E).

**DWD-Gebietskarten (Stand 10/2025):**

- `tests\fixtures\dwd\dwd-kuestenseewettergebiete.jpg` zeigt die Gebiete des
  Küstenwetterberichts.
- `tests\fixtures\dwd\dwd-seewettergebiete.jpg` zeigt die Seewettergebiete.
- Kartendaten laut Kartenbeschriftung: © Topographic WMS – by terrestris.

**Zusätzliche offizielle Grenzreferenzen (SafetyNET/METAREA, 02.02.2015):**

- `SA_DEU.pdf` zeigt METAREA I mit nummerierten Atlantik-, Nordsee-, Ostsee-
  und Mittelmeer-Teilgebieten sowie ihren geografischen Grenzen.
- `Metarea_3W.pdf` teilt METAREA III(W) in die Untergebiete 0–17; dazu gehören
  unter anderem Alboran, Palos, Alger, Tunis, Provence, Corse, Lion und
  Baleares.
- `Metarea_3E.pdf` teilt METAREA III(E) in die Untergebiete 18–53. Die
  Adria ist dort ausdrücklich in **North Adriatic (18), Central Adriatic
  (19) und South Adriatic (20)** unterteilt.
- Die SafetyNET-/METAREA-Grenzen sind eine detailliertere Gliederung als die
  Gebiete auf den Bordwetterkarten. Die Kennungen und Bezeichnungen sind
  nicht automatisch eins zu eins austauschbar; dafür braucht es eine
  bestätigte Zuordnung zu den aktuellen DWD-Berichten.
- Der aktuelle DWD-Bericht bestätigt **Adria-Nord, Adria-Mitte und
  Adria-Sued** mit Referenzpunkten, die der Reihenfolge nach zu den
  METAREA-III(E)-Gebieten 18, 19 und 20 passen. Diese Zuordnung ist damit
  für die drei Adria-Teilgebiete bestätigt.
- **Skagerrak** erscheint mit derselben Referenzkoordinate sowohl in der
  Nordsee- als auch in der Ostsee-Zeitreihe; es entspricht METAREA I B14.
  Eine Kartenauswahl muss diesen Doppelbezug berücksichtigen.
- **IJsselmeer** ist ein DWD-Eintrag, aber kein eigenes METAREA-I-Seegebiet.

**Offene Punkte:**

- Die DWD-Referenzkoordinaten sind Punkte, keine Grenzen der jeweiligen
  DWD-Gebiete. Den vollständigen Crosswalk anhand digitaler oder
  nachgezeichneter METAREA-Grenzen prüfen; nicht allein aus ähnlich
  klingenden Namen ableiten.
- Prüfen, wie die Nordatlantik-Routegebiete südlich von 30°N zugeordnet
  werden; sie liegen teilweise außerhalb der Kartenausdehnung von
  `SA_DEU.pdf`.
- Prüfen, ob die historische Bezeichnung M8 „Biskaya“ und die aktuelle
  Biskaya-Routefläche in US-030 dieselbe Fläche beschreiben; `SA_DEU.pdf`
  führt Bay of Biscay als A4.

**Hinweis:** Die Karten-PDFs liegen als versionierte Arbeitsquellen im
Repository, damit die fachliche Referenz auf anderen Rechnern reproduzierbar
bleibt.

**Quellen:** `tests/fixtures/dwd/bordwetterkarte_nr9_VI16.pdf` und
`tests/fixtures/dwd/bordwetterkartenr11.pdf`,
`tests/fixtures/dwd/SA_DEU.pdf`,
`tests/fixtures/dwd/Metarea_3W.pdf` und
`tests/fixtures/dwd/Metarea_3E.pdf`; aktuelle Zeitreihen aus US-030 und
US-031, abgerufen am 05.12.2026.

## 🔄 Refresh-Zyklus optimieren

**Idee:**
Die DWD-Bilddaten werden in festen Intervallen aktualisiert. Zwischen diesen Intervallen liefern erneute Requests identische Inhalte. Der aktuelle Refresh-Mechanismus berücksichtigt diesen Veröffentlichungsrhythmus nicht.

**Ziel:**

- Anpassung der Refresh-Logik an den tatsächlichen Veröffentlichungszyklus der Datenquelle
- Reduktion redundanter Netzwerkanfragen

**Nutzen:**

- weniger Datenverbrauch (insbesondere mobil)
- effizientere Nutzung der API/Quelle
- verbesserte Performance und Responsiveness

## 🌊 Gezeiten- und Stromdaten integrieren

**Idee:**
Ergänzung des Dashboards um Gezeiten- und Strömungsdaten für die Nordsee zur besseren Bewertung von Wind-gegen-Strom-Situationen.

**Ziel:**

- Kombination von Wetterdaten mit Tiden-/Strömungsinformationen
- Erkennung potenziell kritischer Seezustände durch gegenläufige Effekte

**Nutzen:**

- realistischere Einschätzung der Seebedingungen
- erhöhte Sicherheit bei Navigation in küstennahen Revieren
- bessere Entscheidungsgrundlage für Nutzer unterwegs

## Animation beim Bildwechsel

**Idee:** Weiche Transition beim Seitenwechsel
👉 **Mögliche Umsetzung:** neuer Copilot-Task erforderlich

## Offline-Modus erweitern

**Idee:** Offline-Nutzung verbessern
👉 **Mögliche Umsetzung:** basiert auf bestehendem Service Worker (`sw.js`)

```

```
