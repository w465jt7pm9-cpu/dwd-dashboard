# Copilot-Checkliste für das DWD Dashboard

Diese Checkliste enthält die Definition of Done und fachliche Prüfkriterien.
Den Ablauf beschreibt der
[Sessionplan](copilot-session-plan.md); konkrete Arbeitsaufträge stehen in der
[Prompt-Sammlung](copilot-prompts.md). Nur die Kriterien anwenden, die vom
Auftrag betroffen sind.

## Definition of Done für Issues

Ein Issue ist `Done`, wenn es umgesetzt beziehungsweise bearbeitet und
abgenommen ist; eine Veröffentlichung ist dafür nicht erforderlich. Bei der
Vorbereitung eines Issues die folgende Liste in das Issue übernehmen und bei
Abschluss dort bearbeiten. Bei UI-Änderungen die erforderlichen Geräte-,
Bedienungs- und Barrierefreiheitsprüfungen vorab im Issue vereinbaren.

Zutreffende Punkte erst nach Erfüllung abhaken. Nicht zutreffende Punkte
ungehakt lassen und im Issue mit kurzer Begründung als „n. a.“ kennzeichnen.
Prüfungen und Ergebnisse im Issue oder im verlinkten Pull Request dokumentieren;
offene, für den Abschluss notwendige Prüfungen verhindern `Done`.

### Vorlage

```markdown
### Definition of Done

- [ ] Alle vereinbarten Akzeptanzkriterien sind erfüllt und abgehakt.
- [ ] Relevante Tests und Regressionstests sind erfolgreich; Ergebnisse sind dokumentiert.
- [ ] Bei UI-Änderungen sind die vorab festgelegten Geräte-, Bedienungs- und Barrierefreiheitsprüfungen erfolgreich.
- [ ] Bei betroffenen Änderungen sind Offline-, Cache- und Fehlerverhalten geprüft.
- [ ] Betroffene Dokumentation ist aktuell.
- [ ] Nutzerseitig sichtbare Änderungen sind von der Projektinhaberin oder dem Projektinhaber abgenommen.
- [ ] Keine für den Abschluss relevanten Punkte sind offen; vereinbarte Folgearbeiten sind als Issues erfasst.
```

Für konkrete fachliche und technische Prüfungen gelten zusätzlich die
betroffenen Punkte dieser Checkliste und der [Testleitfaden](TESTING.md).

## Dokumentation und Nutzerkontakt

- [ ] **Dokumentation geändert:** Aussagen mit der maßgeblichen Quelle
  abgleichen und relative Links sowie Abschnittsanker prüfen. Keine App-Tests
  für reine Textänderungen.
- **UX/UI-Blick:** Bei jeder nutzerseitigen Verhaltens- oder
  Darstellungsänderung Verständlichkeit, Orientierung, Feedback, Bedienbarkeit
  (Touch/Tastatur) und responsive Darstellung mitprüfen. Direkt betroffene
  Verbesserungen im vereinbarten Umfang mitumsetzen; weitergehende Vorschläge
  zur gemeinsamen Priorisierung benennen.
- **Umfang:** Issue- und PR-Notizen knapp halten; fachliche Details 
  in den zuständigen Prüfpunkten belassen statt zu doppeln.

## Fachliche Prüfpunkte nach Auswirkung

### DWD-Daten und Zeitreihen

- [ ] **Parser geändert:** Mit einer lokalen Fixture prüfen, dass der Parser die erwarteten Felder und den vollständigen relevanten Text liefert. Auch für einen fehlenden oder veränderten Marker das erwartete Ergebnis prüfen, ohne Live-Abruf.
- [ ] **Zeitreihe geändert:** Nordsee und Ostsee zeigen jeweils ihre eigenen Gebiete. Wind, Böen, Wellenhöhe und Wetterereignisse stehen in der richtigen Zeitspalte; Wetterlage und Zeitreihe beziehen sich auf denselben Datenstand. Die Zeitreihe startet eingeklappt und bleibt nach dem Öffnen separat scrollbar.
- [ ] **Gezeitenphase geändert:** Nur die Nordsee zeigt Spring-, Mitt- und Nipp-Phase, mobil als Sp/Mt/Np. Die Phasen passen zu den Zeitspalten und den BSH-Referenzdaten. Daraus keine Wind-gegen-Strom-Bewertung ableiten; für US-006 gilt das [Issue](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues/22).

### Oberfläche und Interaktion

- [ ] **Navigation oder Gesten geändert:** Pfeiltasten, Swipe und Edge-Tap bewegen nur die vorgesehene Seite oder Lightbox. Beim regionalen Inline-Zoom öffnet sich keine Lightbox; ein Einzeltipp nach dem Verschieben zählt nicht als Doppeltipp.
- [ ] **Aktualisierungsgeste geändert:** Pull-to-Refresh löst nur auf den vorgesehenen Seiten und in den vorgesehenen Zuständen aus.
- [ ] **Darstellung geändert:** Betroffene Ansicht auf Desktop und Touch prüfen. Beim Wechsel des System-Dark-Mode bleibt sie ohne Neuladen lesbar; Bedienelemente und Bilder behalten aussagekräftige `aria-label`- bzw. `alt`-Texte. Keine entfernten Status- oder Summary-Elemente unbeabsichtigt wieder einblenden.

### Aktualisierung, Cache und Offline-Betrieb

- [ ] **Datenabruf geändert:** Automatische Aktualisierung folgt dem DWD-Veröffentlichungszyklus; ein noch aktueller Datenstand löst keinen unnötigen Abruf aus. Manueller Refresh bleibt möglich.
- [ ] **Offline-Pfad geändert:** Online vorladen, dann offline erneut öffnen. Gecachte Karten und Seewettertexte bleiben ohne erzwungenen Netzabruf nutzbar; veraltete Inhalte sind gekennzeichnet. Ohne passenden Cache erscheint der vorgesehene Fallback.
- [ ] **Cache-Zuständigkeit geändert:** App und Service Worker behandeln denselben Cache-Fall nicht doppelt. Nach Netzrückkehr können neue Daten wieder geladen werden.

## Abschluss nach einer Änderung

- [ ] **Verhalten:** Fokussierten Test und anschließend
  `bash scripts/run-tests.sh` ausführen. Für betroffene Gesten oder Layouts die
  passenden Desktop- und Touch-Prüfungen im [Testleitfaden](TESTING.md) wählen.
- [ ] **Diff:** Nur beauftragte Änderungen enthalten;
  `git diff --check` meldet keine Formatfehler. Betroffene Dokumentation
  verwendet dieselben Begriffe und Statusangaben wie die fachliche Quelle.
- [ ] **Übergabe:** Ausgeführte Prüfungen und Ergebnis nennen. Ausstehende
  Prüfungen (z. B. auf einem physischen Touchgerät) ausdrücklich als offen
  kennzeichnen.
