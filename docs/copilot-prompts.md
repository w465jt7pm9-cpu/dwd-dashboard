# Copilot-Prompts für das DWD Dashboard

Diese Vorlagen ergänzen den [Sessionplan](copilot-session-plan.md) und die
[Copilot-Checklist](copilot-checklist.md). Sie sind Arbeitshilfen, keine
Produktspezifikation: Vor jeder Verwendung den aktuellen Code, die Tests und
die fachlich maßgebliche Dokumentation prüfen. Nur die für die Aufgabe
relevanten Abschnitte verwenden.

## Projektkontext

```text
Projektkontext:
- Vanilla JavaScript ohne Framework, HTML und modularisiertes CSS
- Desktop- und Touch-Nutzung
- Kartenansichten mit Seiten- und Lightbox-Navigation
- Service Worker sowie Cache- und Offline-Verhalten
- DWD-Bilder, Seewettertexte und Seewetter-Zeitreihen
- vorhandene Muster, Datenquellen, Cache-Verantwortlichkeiten und 
  Texte zur Barrierefreiheit erhalten, sofern die Anforderung sie nicht betrifft 
- keine neue Bibliothek und keine unbeauftragten Refactorings
```

## 1) Frage oder Verhaltensanalyse

```text
Beantworte die Frage anhand des aktuellen Repository-Zustands. Ändere keine
Dateien.

Beobachte zuerst das beschriebene Verhalten in der Standardkonfiguration und
dem genannten Ausführungskontext. Verfolge es danach vom Einstiegspunkt durch
Implementierung, Aufrufer, Konfiguration und relevante Fehlerpfade.

Belege die Erklärung mit konkreten Dateien, Symbolen und Definitionen. Wenn
das Verhalten von einer Laufzeitbeobachtung abhängt, nenne genau, was du
ausgeführt hast und was dabei herauskam. Trenne Beobachtung und Code-Erklärung.
```

## 2) Analyse vor einer Änderung

```text
Analysiere die Anforderung, bevor du Dateien änderst.

Finde die betroffenen Dateien, Symbole, Aufrufer und vorhandenen Tests. Liefere:
- den direkt steuernden Codepfad,
- eine falsifizierbare lokale Hypothese oder klare Soll-Regel,
- den kleinsten diskriminierenden Test,
- die kleinste sinnvolle Änderung und relevante Risiken.

Berücksichtige bestehende Änderungen im Arbeitsbaum. Ändere noch keinen Code.
Verwende nur die für diese Aufgabe relevanten fachlichen und UI-Leitplanken.
```

## 3) Kleine Verhaltensänderung umsetzen

```text
Setze ausschließlich die vereinbarte Verhaltensänderung um.

- Vorhandene Muster, Hilfsfunktionen und Typen wiederverwenden.
- Nur den direkt verantwortlichen Codepfad und notwendige Aufrufer ändern.
- Einen fokussierten Test ergänzen oder anpassen, der das Soll-Verhalten und
  einen relevanten Grenz- oder Negativfall prüft.
- Keine unbeauftragten Refactorings, Abhängigkeiten oder Verhaltensänderungen
  einführen.

Führe den fokussierten Test aus. Wähle weitere Tests und manuelle Prüfungen
gemäß docs/copilot-checklist.md und dem Testleitfaden docs/TESTING.md.
```

## 4) Seewetter-Zeitreihen

```text
Verfolge für die angeforderte Änderung die Daten vom DWD-Quellformat über
Parser und Rendering bis zur jeweiligen Lightbox. Vergleiche betroffene
Nordsee- und Ostsee-Fixtures und wende die Kriterien unter "DWD-Daten und
Zeitreihen" in der Checkliste an.

Ändere Bildquellen, Refresh, Service Worker oder Gesten nur, wenn der
nachgewiesene Codepfad es erfordert. Führe die passenden Parser-,
Rendering- und Quellformattests aus.
```

## 5) Gezeitenphase

```text
Untersuche bei einer Änderung der Gezeitenphase zuerst die vorhandene
Berechnung, ihre astronomischen Grundlagen und BSH-Referenzdaten. Wende das
Gezeitenphasen-Kriterium unter "DWD-Daten und Zeitreihen" in der Checkliste an.

Keine vereinfachte Ersatzberechnung einführen. Referenzdaten nur mit einer
begründeten fachlichen Änderung anpassen. Führe die passenden
Gezeitenphasen- und Markup-Regressionstests aus.
```

## 6) Wetterlage-Overlay und Offline-Cache

```text
Ermittle zuerst den aktuellen Quell- und Fallback-Pfad für die Wetterlage.

Prüfe für die konkrete Änderung:
- Quelle und bestehende Fallback-Reihenfolge
- Zeichensatz und vollständige Extraktion von Wetterlage und Vorhersageblock
- Sichtbarkeit nur im fachlich vorgesehenen Karten-/Zoom-Kontext
- Lesbarkeit, Scrollbarkeit sowie Stand- und Veraltet-Hinweis
- Nutzung vorgeladener oder gecachter Inhalte offline
- Verhalten bei fehlendem Cache und Vermeidung unnötiger Requests

Ändere Gesten, Bild-Refresh oder Cache-Schlüssel nicht ohne nachgewiesene
Notwendigkeit. Nutze Parser, Fetch- und Render-Pfade, die bereits zuständig
sind, und führe die passenden Extraktions-, Quellformat- und Offline-Tests aus.
```

## 7) Seewettertext vorab laden

```text
Prüfe die derzeitigen Trigger und Cache-Verantwortlichkeiten für das Vorladen
des Seewettertexts.

Prüfe für die konkrete Änderung:
- Vorladen nur online und an einem bestehenden geeigneten Trigger
- Cache-Frische und Vermeidung unnötiger Abrufe
- Aktualisierung pro neuem Datenstand
- gemeinsame Cache-Nutzung durch Vorladen und Lightbox
- erneuter Versuch nach Netzrückkehr
- Offline-Nutzung ohne vorheriges Öffnen der Lightbox

Führe die zuständigen Preload-, Parser- und Offline-Tests aus. Führe keine neue
UI und keine Änderung an der Bild-Refresh-Logik ein, sofern sie nicht Teil der
Anforderung ist.
```

## 8) Gemeinsames Seegang-Inhaltsfenster

```text
Prüfe bei einer Änderung am gemeinsamen Seegang-Inhaltsfenster zuerst DOM,
Bezeichner und Nutzungsstellen; unterstelle nicht, dass historische Namen noch
vorhanden sind.

Verwende einen neutralen Namen für die gemeinsame Ebene, falls sie tatsächlich
beide Regionen umfasst. Prüfe die betroffenen Kriterien unter "Oberfläche und
Interaktion" in der Checkliste und verwende die bestehende Lightbox-Logik.

Aktualisiere docs/UI-Struktur.md und weitere Architekturtexte nur, wenn ihre
Aussagen durch die Änderung betroffen sind. Prüfe die betroffenen
UI-/Lightbox-Tests und die Konsistenz der Diagrammbegriffe.
```

## 9) Datenzyklus, Cache und Offline-Verhalten

```text
Leite bei einer Änderung an Refresh, Datenabruf oder Cache das Soll-Verhalten
aus Implementierung, Tests und fachlichen Anforderungen ab. Behandle bekannte
Veröffentlichungsfenster nicht ungeprüft als universelle Konstanten.

Wende die betroffenen Kriterien unter "Aktualisierung, Cache und
Offline-Betrieb" in der Checkliste an. Prüfe die Zuständigkeit von App und
Service Worker und führe fokussierte Refresh-/Cache- sowie betroffene
Offline-Tests aus. Lightbox-Verhalten nur prüfen, wenn der geänderte Pfad es
berührt.
```

## 10) Abschluss-Review

```text
Prüfe den Diff auf unbeabsichtigte Änderungen und reviewe nur im Auftragsumfang.
Führe keine sachfremden Tests aus. Berichte Befunde nach Schweregrad und
orientiere dich für Prüfumfang und Übergabe an docs/copilot-checklist.md.
Nenne Prüfungen und offene Risiken wahrheitsgemäß.
```

## 11) GitHub Issue erstellen oder überarbeiten

```text
Erstelle oder überarbeite den Entwurf eines GitHub Issues für das DWD
Dashboard auf Deutsch (noch kein Live-Anlegen oder -Ändern auf GitHub ohne
ausdrückliche Freigabe).
Nutze .github/ISSUE_TEMPLATE/feature.yml als Strukturbasis (auch für Bugs
oder Refactorings, sofern kein eigenes Template existiert):

Titel-Format: <Aktivität> - <Bereich> - <Nutzen>
- Aktivität: Konkrete Tätigkeit (z. B. Ergänzen, Korrigieren, Refaktorieren)
- Bereich: Betroffene Komponente oder Modul (technische Bezeichner in
  Backticks belassen)
- Nutzen: Konkretes Ergebnis für Nutzende oder Betrieb

Inhaltsstruktur (SAFe-orientiert):
1. Feature-Phrase: Ein prägnanter Satz zur beschriebenen Fähigkeit bzw.
   Änderung.
2. Intention (KI-Kontext, optional im Entwurf): 1–2 kurze Leitplanken zu
   Nicht-Zielen, Trade-offs (z. B. Offline-First, minimaler Diff) und
   erwartetem Autonomiegrad.
3. Benefit Hypothesis:
   - Wir glauben, dass …
   - für …
   - zu folgendem Ergebnis führt: …
   - Wir wissen, dass wir erfolgreich sind, wenn …
4. Akzeptanzkriterien (AC): Testbare Bedingungen als Checkliste oder im
   Format Gegeben / Wenn / Dann. Bei UI-Änderungen die erforderlichen
   Geräte-, Bedienungs- und Barrierefreiheitsprüfungen aufnehmen.
5. Definition of Done: Vorlage aus
   docs/copilot-checklist.md#definition-of-done-für-issues übernehmen (im
   Entwurf als Verweis oder Block).

Umfangsregel: So kurz wie möglich, so präzise wie nötig. Wortgleiche
Wiederholungen vermeiden; nur aufgabenrelevante Leitplanken (Nicht-Ziele,
Cache/Offline, Tests, Barrierefreiheit) und prüfbare Kriterien behalten.

Hinweis (nur bei Live-Anlage oder -Aktualisierung):
Prüfen, ob Auto-Add das Issue dem Product Backlog auf Status `Backlog`
hinzugefügt hat, und bei Bedarf das Release-Milestone nach SemVer ergänzen.
Öffentliches Feedback (feedback.yml) erst bei der Einordnung in ein
umsetzbares Issue nach diesem Format aufbereiten.
```

## Pflege dieser Sammlung

- Vor einer inhaltlichen Aktualisierung Sessionplan, Checkliste, zugehörige
  GitHub Issues, Testleitfaden und betroffene Implementierung abgleichen.
- Geänderte Produktregeln, Codepfade oder Testbefehle in allen direkt
  betroffenen Vorlagen konsistent nachführen.
- Überholte Release-Stände, Termine oder bereits erledigte Umsetzungsschritte
  entfernen, statt sie als dauerhafte Arbeitsanweisung stehen zu lassen.
- Story- oder Release-Status nur nennen, wenn er im GitHub-Issue bzw. Project
  oder in den Release-Angaben bestätigt ist.
