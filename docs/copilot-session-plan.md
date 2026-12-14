# Copilot Session Plan – DWD Dashboard

Dieser Plan steuert den Sitzungsablauf. Die
[Checkliste](copilot-checklist.md) enthält Abnahmekriterien, die
[Prompt-Sammlung](copilot-prompts.md) enthält konkrete Arbeitsaufträge. Der
[Backlog](backlog.md) ist maßgeblich für Story-Status.

## Arbeitsablauf

### 1. Auftrag einordnen

- **Frage oder Beratung:** Verhalten untersuchen und belegen; nichts ändern.
- **Dokumentation:** betroffene Aussagen und Verweise aktualisieren.
- **Verhaltensänderung:** Codepfad und Umfang vor der Umsetzung klären.

Bei User Stories die Status-Icons und die Kanban-Übersicht gemäß
[Backlog-Regel](backlog.md#status-icons-der-story-überschriften) mit dem
maßgeblichen Statusfeld synchron halten.

### 2. Kleinste Änderung umsetzen

Bei Codeänderungen erst nach der Analyse den vereinbarten Umfang umsetzen.
Bestehende Änderungen berücksichtigen; unnötige Refactorings und neue
Abhängigkeiten vermeiden.

### 3. Relevante Kriterien und Prüfungen wählen

Nur Kriterien aus der [Checkliste](copilot-checklist.md) heranziehen, die vom
Auftrag betroffen sind. Testbefehle und Abdeckung stehen im
[Testleitfaden](TESTING.md).

### 4. Betroffene Dokumentation synchronisieren

Den [Dokumentationsindex](README.md) für Zuständigkeiten und Aktualisierungsauslöser
nutzen. Nur Dokumente aktualisieren, deren Aussagen sich durch die Änderung
ändern. Ausführliche Prüfschritte nicht parallel in Plan, Checkliste und Prompts
pflegen.

### 5. Abschluss und Übergabe

Die passende Abschlussprüfung aus der [Checkliste](copilot-checklist.md)
anwenden. Ausgeführte Tests und sonstige Prüfungen sowie offene Punkte
transparent nennen.

## Praktischer Einsatz in VS Code

Die [Repository-Anweisungen](../.github/copilot-instructions.md) verweisen zu
Sitzungsbeginn auf diesen Plan, die Checkliste und die Prompt-Sammlung. Die
jeweils relevante Dokumentation heranziehen; sie muss nicht manuell geöffnet
bleiben.
