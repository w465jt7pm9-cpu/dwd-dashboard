# 📂 docs – Copilot & Arbeitsdokumentation

## Zweck dieses Ordners

Dieser Ordner enthält unterstützende Dokumente für die **Entwicklung und Weiterentwicklung des DWD Dashboards mit GitHub Copilot**.

Die Dateien sind **kein Bestandteil der laufenden Anwendung**, sondern dienen ausschließlich:

- als Arbeitsgrundlage
- zur Strukturierung von Änderungen
- zur Dokumentation von Designentscheidungen
- zur effizienten Nutzung von KI-Unterstützung im Entwicklungsprozess

---

## 📄 Enthaltene Dateien

Die Tabelle beschreibt die Zuständigkeit jeder zentralen Doku und wann sie
geprüft bzw. aktualisiert werden soll. Bei Änderungen nur die Dokumente
anpassen, deren Aussagen betroffen sind.

| Dokument | Zuständigkeit | Aktualisieren, wenn … |
| --- | --- | --- |
| [backlog.md](backlog.md) | Historischer Backlog-Snapshot mit Story-Historie, Ideen und fachlicher Vorarbeit; nicht maßgeblich für die aktuelle Planung | Archivhinweise oder historische Verweise korrigiert werden müssen |
| [GitHub Issues](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues) und [Product Backlog](https://github.com/users/w465jt7pm9-cpu/projects/1) | Maßgebliche Stories und Akzeptanzkriterien sowie Planungsstatus | Stories, Akzeptanzkriterien oder Planungsstatus sich ändern |
| [Gesamtarchitektur.md](Gesamtarchitektur.md) | Komponenten, Verantwortlichkeiten und übergreifende Datenflüsse | Architektur, Zuständigkeiten oder systemweite Datenflüsse sich ändern |
| [UI-Struktur.md](UI-Struktur.md) | Seiten, Ansichten und deren Navigations-/Strukturbeziehungen | Seiten, UI-Hierarchie oder Navigationsstruktur sich ändern |
| [Lightbox-Interaktionen.md](Lightbox-Interaktionen.md) | Lightbox-Gesten, Zoom, Pan, Navigation und zugehörige Overlays | Lightbox-Interaktionen oder Overlay-Verhalten sich ändern |
| [TESTING.md](TESTING.md) | Testbefehle, Testabdeckung, manuelle Prüfverfahren und bekannte Testgrenzen | Tests, Skripte, Voraussetzungen oder Prüfverfahren sich ändern |
| [copilot-session-plan.md](copilot-session-plan.md) | Ablauf und Übergaben einer Copilot-Arbeitssitzung | Arbeitsablauf oder Zuständigkeiten zwischen den Prozessdokumenten sich ändern |
| [copilot-checklist.md](copilot-checklist.md) | Definition of Done für Issues und Prüfkriterien für betroffene Verhaltensbereiche | Die Definition of Done oder dauerhafte fachliche bzw. technische Prüfkriterien sich ändern |
| [copilot-prompts.md](copilot-prompts.md) | Wiederverwendbare Aufträge für Analyse, Umsetzung und Review | Wiederkehrende Aufgaben, relevante Codepfade oder Arbeitsregeln sich ändern |

---

## 🧠 Empfohlener Workflow

1. Auftrag einordnen und das zugehörige Issue sowie seinen Project-Status prüfen, falls relevant.
2. In der Tabelle die für den betroffenen Codepfad zuständigen Dokumente auswählen.
3. Passenden Prompt und die betroffenen Checklisten-Kriterien heranziehen.
4. Kleinste notwendige Änderung umsetzen; nur fachlich betroffene Dokumente aktualisieren.
5. Prüfungen risikobasiert nach Checkliste und [Testleitfaden](TESTING.md) auswählen.
6. Tatsächlich ausgeführte Prüfungen und offene Punkte im Abschluss nennen.

---

## ⚠️ Wichtige Prinzipien

### 1. Minimal-invasive Änderungen

- keine unnötigen Refactorings
- bestehende Logik erhalten
- nur gezielt UI/Verhalten anpassen

### 2. Bestehende Features schützen

Insbesondere:

- Lightbox (Zoom, Swipe, Navigation)
- Touch-Navigation
- Bild-Refresh- und Offline-Logik
- Badge-Statusanzeige

### 3. Schrittweise arbeiten

👉 Immer nur **eine Änderung gleichzeitig** mit Copilot durchführen

---

## 📂 Warum dieser Ordner sinnvoll ist

Diese Dokumente helfen dir dabei:

- schneller mit Copilot zu arbeiten
- konsistente Änderungen umzusetzen
- deine Architekturentscheidungen nachzuvollziehen
- Release-Entscheidungen anhand von Akzeptanzkriterien abzusichern
- später problemlos weiterzuentwickeln

---

## 🚀 Fazit

Der `docs/`-Ordner ist dein persönliches **Operations-Handbuch für die Weiterentwicklung** des Dashboards.

Er hält die Anwendung selbst schlank und trennt klar zwischen:

- 🟢 produktivem Code (`index.html`, `js/app.js`, CSS)
- 🔵 Entwicklungslogik (Backlog-Archiv, Architektur, UI-Struktur und Copilot-Prompts)

---

💡 Tipp:
Wenn sich dein Projekt weiterentwickelt, kannst du hier zusätzlich ablegen:

- UI-Skizzen
- fachliche Vorarbeit zu zukünftigen Backlog-Ideen
