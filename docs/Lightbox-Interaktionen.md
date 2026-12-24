# Lightbox-Interaktionen

> Diese Datei beschreibt die Großansicht für Karten ohne Inline-Zoom.
> Karten mit Inline-Zoom sind in der [UI-Struktur](UI-Struktur.md) beschrieben.

## Grundverhalten

Die Lightbox öffnet ein ausgewähltes, lightboxfähiges Kartenbild über dem
Dashboard. Bodenanalyse, Bodenluftdruck-Prognosekarten und Seegangskarten
werden direkt im Kartenfeld gezoomt und öffnen keine Lightbox.
Normale Seitennavigation, Inline-Zoom und Lightbox-Navigation bleiben getrennte
Interaktionen.

- Öffnen per Klick oder Tap auf eine lightboxfähige Karte
- Schließen per Hintergrund-Tap, Swipe nach unten oder `ESC` auf Desktop
- zyklischer Wechsel zwischen benachbarten Bildern
- Navigation per Pfeilen, horizontalem Swipe und Tastatur
- Peek-Nachbarbilder links und rechts zur Orientierung
- Pfeile im Zoom-Modus zunächst verborgen und bei Hover/Fokus sichtbar

## Zoom und Pan

- Zoom per Pinch, Mausrad oder Double-Tap
- Seitenverhältnis des Bildes bleibt erhalten
- Pan ist in alle Richtungen möglich
- Bewegungen außerhalb des gültigen Bereichs werden elastisch gedämpft
- beim Loslassen erfolgt ein kurzer, weicher Snap-Back
- Zoom, Pan und Lightbox-Navigation dürfen sich nicht gegenseitig blockieren

## Kontext-Overlays

Das gemeinsame Overlay im Lightbox-Fenster wird abhängig von der geöffneten
Karte befüllt. Es ist scrollbar, halbtransparent und darf die Bildinteraktion
nicht unnötig beeinträchtigen.

## Scroll- und Gestenregeln

- Text- und Zeitreihenbereiche bleiben unabhängig scrollbar
- vertikales Scrollen im Overlay darf horizontale Bildnavigation nicht unnötig
  auslösen
- Pinch, Pan, Double-Tap und Swipe zum Bildwechsel bleiben erhalten
- Schließen per Swipe nach unten bleibt außerhalb scrollbar fokussierter Inhalte
  verfügbar
- Änderungen an Overlay-Inhalten dürfen keine zweite Lightbox-Navigation erzeugen

```mermaid
flowchart TD
  Open[Lightbox öffnen] --> Image[Hauptbild]
  Image --> Zoom[Zoom]
  Zoom --> Pan[Elastisches Pan]
  Zoom --> Scale[Pinch / Wheel / Double-Tap]
  Image --> Peek[Peek links / rechts]
  Image --> Switch[Zyklischer Bildwechsel]
  Switch --> Controls[Pfeile / Swipe L-R / Arrow L-R]
  Zoom --> Overlay[Kontext-Overlay]
  Overlay --> Scroll[Unabhängiges Scrollen]
  Pan --> Snap[Soft Snap-Back]
  Background[Hintergrund-Tap] --> Close[Schließen]
  SwipeDown[Swipe Down] --> Close
  ESC[ESC] --> Close
```

## Änderungsregeln

Bei Anpassungen an der Lightbox:

- vorhandene Zoom-, Pan-, Peek-, Swipe- und Schließlogik wiederverwenden
- Overlay nur für fachlich passende Karten rendern
- Bildquellen, Cache-Strategie und Service Worker nicht ohne zwingenden Grund
  ändern
- Accessibility-Attribute und Tastaturbedienung erhalten
- nach Änderungen fokussierte Tests und anschließend `bash scripts/run-tests.sh`
  ausführen
- `git diff --check` ausführen und die begleitende Doku synchronisieren
