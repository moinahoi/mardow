# Umsetzungs-Status – „Mardow improvements“ › Next

Quelle: `Notes-AI/Mardow improvements.md`, Abschnitt **Next** („Not yet“ bleibt außen vor).

Legende: ⬜ offen · 🔄 in Arbeit · ✅ erledigt · ☑️ war schon erledigt

Screenshots (vorher/nachher) liegen lokal in `screenshots/` (nicht eingecheckt), Dateiname = Nr.

| # | Anforderung | Status | Commit | Notiz |
|---|-------------|--------|--------|-------|
| 1 | Bug: Wird ein Call-Out gelöscht, bleibt die Einrückung erhalten | ✅ | 0a0bb38 | Call-out-Text (samt Emoji) gelöscht → das leere Zitat wird aufgelöst, normale Zeile ohne Einrückung. Zusätzlich: Backspace am Anfang eines Zitats/Call-outs macht daraus normalen Text (wie bei Listen). Bilder: `01-callout-loeschen-vorher/nachher.png`, `01-callout-backspace-nachher.png` |
| – | Bug: Checkbox-Rendering bei Neuladen einer Notiz am Ende gestört | ☑️ | e525a1e | vor dieser Runde erledigt (v0.2.5) |
| 2 | Bug: Inline-Board kann nicht gelöscht werden (jedes Element?) | ✅ | 0bb5405 | Klick auf den Griff (⠿) zeigt jetzt bei **jedem** Block „Löschen“ (unter „Umwandeln in …“). Inline-Board, Tabelle, Trennlinie bekamen vorher gar kein Menü – jetzt nur „Löschen“. Ein einzelner Listeneintrag nimmt seine Liste mit. Bilder: `02-inline-board-loeschen-vorher.png`, `…-nachher-menue.png`, `…-nachher.png` |
| 3 | Inline-Board soll keine Language-Auswahl haben | ✅ | 922715f | Sprach-Auswahl bei Inline-Boards ausgeblendet (Board- und Textansicht); Copy/Edit bleiben rechts. Bilder: `03-inline-board-sprache-vorher.png`, `…-nachher.png`, `…-nachher-textansicht.png` |
| 4 | Cooler Update-Button neben „Hello!“ statt im Menü | ✅ | 7cd1eb6 | Dünne Pille mit Akzent-Verlauf als Rand + wippendem Pfeil neben „Hello!“, nur wenn ein Update da ist; Klick speichert, installiert, startet neu („Wird installiert …“). Menüpunkt „Nach Updates suchen …“ und der native Dialog sind entfernt. Echt getestet: Dev-App (als 0.1.0) bekam über die neue Tauri-Schnittstelle 0.2.5 von GitHub gemeldet; dabei fiel auf, dass eigene Befehle für die lokal ausgelieferte Seite freigegeben werden müssen (build.rs + Capability). Bilder: `04-update-button-vorher.png`, `…-nachher.png`, `…-nachher-installiert.png` (Browser mit simuliertem Update) |
| 5 | Nach Updates auch im laufenden Betrieb täglich suchen | ✅ | 7446082 | Prüfung 3 s nach dem Start und dann alle 24 h (stündlicher Blick auf die Uhr, damit Ruhezustand nichts verschiebt; fehlgeschlagene Prüfung wird nach 1 h wiederholt). Nicht sichtbar → kein Screenshot |
| 6 | Reminder: Einstellung schöner, Notification länger | ✅ | 5f70f1b | **Einstellung:** Schnellwahl-Kacheln (in einer Stunde / heute Abend / morgen früh / nächste Woche, mit Zeit), Wiederholung als Segment-Schalter statt Dropdown, „Speichern“ hervorgehoben, „Entfernen“ dezent links. **Länger:** Hinweis im Fenster bleibt unten rechts stehen (Öffnen / ×) statt nach 4 s zu verschwinden; macOS-Mitteilung im Stil „Hinweis“ (`NSUserNotificationAlertStyle = alert` in `src-tauri/Info.plist`) bleibt bis zum Wegklicken. Bilder: `06-erinnerung-vorher/nachher.png`, `06-erinnerung-hinweis-vorher(-6s)/nachher(-6s).png` |
| 7 | Offene TODOs einer Notiz in der Seitenleiste signalisieren | ✅ | d2f54c8 | Hinter dem Notiztitel: kleines Kästchen + Anzahl offener Checkboxen (ohne Code-Blöcke/Inline-Boards, nicht im Archiv), Tooltip „3 offene TODOs“; aktualisiert sich beim Abhaken. Zählung im Server beim Laden der Liste (`openTodos`). Bilder: `07-sidebar-todos-vorher.png`, `…-nachher.png`, `…-nachher-abgehakt.png` (3 → 2) |
| 8 | TODO-Liste in einer Notiz standardmäßig anzeigen, aber zugeklappt | ✅ | 581bb9c | Jede Notiz mit Checkboxen zeigt die Box automatisch, zugeklappt (nur Kopfzeile „TODOS 1/4“). Klick auf die Kopfzeile klappt auf/zu, pro Notiz gemerkt (bisherige Einstellung „anzeigen“ = jetzt „aufgeklappt“). Menüpunkt „TODO-Übersicht anzeigen“ entfällt; Notizen ohne Checkboxen zeigen keine Box. Bilder: `08-todo-liste-vorher.png`, `…-nachher-zugeklappt.png`, `…-nachher-aufgeklappt.png` |

## Abschluss-Review ✅

Alle 8 offenen Punkte aus „Next“ sind umgesetzt, jeder in einem eigenen Commit; „Not yet“ (Trello-Import) blieb wie gewünscht liegen.
Am Ende liefen alle Nachher-Szenarien noch einmal zusammen gegen den finalen Stand (Test-Notizordner, Web-Modus + Headless-Browser):
Call-out löschen/Backspace, Board- und Listen-Eintrag löschen, Board ohne Sprachwahl, Update-Knopf, Erinnerung speichern/auslösen/öffnen,
Sidebar-Zähler beim Abhaken, TODO-Box zu/auf + nach Neuladen. Alles wie erwartet, keine Fehler im Browser. JS-Tests grün (inkl. neuem Test für die Schnellwahl-Zeiten).

Offen / nicht geprüft:
- `cargo test` bricht hier vorher ab: Papierkorb-Test braucht Apple-Events-Freigabe für Finder (Umgebung, nicht diese Änderungen). Die neue Zählung offener TODOs ist im Test ergänzt und über die Server-API geprüft.
- Update **installieren** (Download, Ersetzen, Neustart) ließ sich nicht durchspielen – dafür braucht es ein neueres Release. Die Prüfung lief echt in der Desktop-App.
- macOS-Mitteilungsstil „Hinweis“ gilt für neu registrierte Apps; wer Mardow schon als „Banner“ eingestellt hat, stellt es in Systemeinstellungen › Mitteilungen › Mardow um.
- Manuelles „Nach Updates suchen …“ gibt es nicht mehr (ersetzt durch Knopf + tägliche Prüfung).
- `npm run dist`: `Mardow.app` gebaut; das Signieren des Update-Archivs scheiterte, weil `~/.tauri/mardow.key` auf diesem Rechner fehlt (auch `npm run release` braucht ihn).


# Runde 2 – Feedback

| # | Anforderung | Status | Commit | Notiz |
|---|-------------|--------|--------|-------|
| 9 | Erinnerung: Schnellauswahl schließt das Popup direkt | ✅ | 7c9e0c3 | Klick auf eine Schnellwahl-Kachel speichert sofort (mit der bis dahin gewählten Wiederholung) und schließt das Popup. Bilder: `09-schnellwahl-vorher/nachher.png` |
| 10 | Bug: Call-out per „/“ bleibt leer | ✅ | b919296 | Ursache war die Korrektur aus #1: Sie hob jedes frisch eingefügte leere Zitat wieder auf (Fehler „reading 'before'“). Greift jetzt nur, wenn vorher ein Call-out da war. Bilder: `10-callout-slash-vorher/nachher.png` |
| 11 | Inline-Board: ruhigere Darstellung, ohne Copy/Edit oben rechts | ✅ | 2a893ac | Das Board sitzt bündig im Text: kein grauer Codeblock-Rahmen, keine Sprach-/Copy/Edit-Leiste mehr. Die Textansicht steckt jetzt im ⠿-Menü des Blocks („Als Text bearbeiten“ / „Als Board anzeigen“). Ist der Block markiert, zeigt er einen weichen Ring statt des harten violetten Rahmens, ohne Texthervorhebung. Bilder: `11-inline-board-vorher.png`, `…-nachher.png`, `…-nachher-menue.png`, `…-nachher-textansicht.png` |
| 12 | Seite breiter, damit 3 Board-Spalten gut passen | ✅ | b593035 | Textspalte von 760 auf 900 px (Text 640 → 780 px), eine Variable `--page` für Titel, Infozeile, Text, TODO-Box und Home. Drei Inline-Board-Spalten passen ganz. Bilder bei 1512 px Fensterbreite (MacBook 14"): `12-seitenbreite-vorher/nachher.png` |
| 13 | Board + Inline-Board: „Spalte hinzufügen“ nur als + auf schmalem Balken | ✅ | 5534b9d | Schmaler gestrichelter Balken (28 px) neben den Spaltenköpfen, nur „+“; Text „Spalte hinzufügen“ als Tooltip. Hinzufügen geprüft. Bilder: `13-spalte-hinzufuegen-vorher.png`, `…-nachher.png`, `…-nachher-inline.png` |

## Abschluss-Review Runde 2

Alle Szenarien wurden auf einem frischen Test-Vault bei 1512 × 900 px (MacBook 14") neu durchgespielt:

- **#9** Schnellwahl „Morgen 9:00“ mit „Werktags“: Die Erinnerung ist gespeichert (Infozeile „05.12.2026, 09:00 · Werktags“), das Popup ist zu.
- **#10** „/“ → Call-out: Es entsteht „💡 Neuer Hinweis“. Die Korrektur aus #1 (Enter auf leerer Zeile verlässt das Call-out) funktioniert weiter.
- **#11** Das Inline-Board sitzt ohne Rahmen und ohne Copy/Edit-Leiste im Text. Über das ⠿-Menü gelangt man in die Textansicht und wieder zurück. Löschen über ⠿ funktioniert weiterhin.
- **#12** Drei Inline-Spalten plus der „+“-Balken passen in die Textspalte.
- **#13** Der „+“-Balken auf Board-Notiz und Inline-Board legt eine Spalte an (`## Review`).
- **Runde-1-Regression** (Call-out verlassen, Board löschen, offene TODOs): unverändert in Ordnung.
- **JS-Tests** (board, plaintext, links, reminders, tasks): grün.
- **`cargo test`:** Der Rust-Test scheitert weiterhin nur am Papierkorb-Schritt, weil diese Umgebung keine Apple Events an den Finder senden darf. Das ist kein Code-Fehler.

