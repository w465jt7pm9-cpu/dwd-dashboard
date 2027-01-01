# Copilot Session Plan – DWD Dashboard

Dieser Plan steuert den Sitzungsablauf. Die
[Checkliste](copilot-checklist.md) enthält Abnahmekriterien, die
[Prompt-Sammlung](copilot-prompts.md) enthält konkrete Arbeitsaufträge. Der
[GitHub-Issue-Tracker](https://github.com/w465jt7pm9-cpu/dwd-dashboard/issues)
ist maßgeblich für Stories und Akzeptanzkriterien; das
[Product Backlog](https://github.com/users/w465jt7pm9-cpu/projects/1) zeigt
den Planungsstatus. Der frühere [Datei-Backlog](backlog.md) ist ein Archiv.

## Arbeitsablauf

### 1. Auftrag einordnen

- **Frage oder Beratung:** Verhalten untersuchen und belegen; nichts ändern.
- **Dokumentation:** betroffene Aussagen und Verweise aktualisieren.
- **Verhaltensänderung:** Codepfad und Umfang vor der Umsetzung klären.

Bei User Stories das zugehörige Issue und seinen Project-Status prüfen und
bei Fortschritt aktualisieren. Auto-Add ist aktiviert; bei neuen Issues prüfen, 
ob sie dem Project hinzugefügt und auf `Backlog` gesetzt wurden.
Bei der Vorbereitung oder Überarbeitung umsetzbarer Issues das verbindliche 
Format gemäß [Feature-Format](../.github/ISSUE_TEMPLATE/feature.yml) 
bzw. Prompt 11 der
[Prompt-Sammlung](copilot-prompts.md) anwenden (inkl. Umfangsregel: 
so kurz wie möglich, so präzise wie nötig;
keine wortgleichen Wiederholungen aus der DoD)
(Titel
`Aktivität - Bereich - Nutzen`, Feature-Phrase, Benefit Hypothesis,
Akzeptanzkriterien) und die
[Definition of Done](copilot-checklist.md#definition-of-done-für-issues)
in das Issue übernehmen, auch bei programmatisch erstellten Issues.
Öffentliches Feedback bleibt bei der Eingabe einfach; bei der Einordnung in
ein umsetzbares Issue das Format und die DoD ergänzen.
Für UI-Änderungen die erforderlichen Geräte-, Bedienungs- und 
Barrierefreiheitsprüfungen vorab im Issue vereinbaren.
Release-Milestones dienen der Zuordnung zu einer geplanten oder
veröffentlichten Version. Vor ihrer Anlage die letzte veröffentlichte Version
und alle geplanten Änderungen prüfen und die höchste erforderliche Stufe nach
[Semantic Versioning](https://semver.org/lang/de/) wählen: **Patch** für
abwärtskompatible Fehlerkorrekturen, **Minor** für abwärtskompatible neue
Funktionen und **Major** für inkompatible Änderungen. Die Wahl im Meilenstein
kurz begründen und vor der Veröffentlichung bei geändertem Umfang erneut
prüfen. Der archivierte Datei-Backlog wird nicht parallel gepflegt.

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
anwenden. Vor `Done` die DoD im Issue durchgehen, erfüllte Punkte abhaken
und nicht zutreffende Punkte begründet als „n. a.“ kennzeichnen. Bei
nutzersichtbaren Änderungen die Abnahme durch die Projektinhaberin oder den
Projektinhaber abwarten; nicht selbst annehmen. Ausgeführte Tests und sonstige
Prüfungen sowie offene Punkte transparent nennen.

## Praktischer Einsatz in VS Code

Die [Repository-Anweisungen](../.github/copilot-instructions.md) verweisen zu
Sitzungsbeginn auf diesen Plan, das Issue-Template und die Prompt-Sammlung. Die
jeweils relevante Dokumentation heranziehen; sie muss nicht manuell geöffnet
bleiben.
