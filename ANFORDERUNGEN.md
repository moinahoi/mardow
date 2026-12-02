# Anforderungen – Status

Legende: ⬜ offen · 🔄 in Arbeit · ✅ erledigt (Commit)

| # | Anforderung | Status | Notiz |
|---|-------------|--------|-------|
| 1 | Anzahl Notizen pro Ordner entfernen | ✅ | Zähler bei Ordnern, Wichtig, Archiv entfernt (Board-Spalten behalten ihn) |
| 2 | „Notes“-Ordner (Home-Verzeichnis) als „Inbox“, mit Abstand zu echten Ordnern | ✅ | Inbox-Icon, Abstand vor den Ordnern |
| 3 | Doppelklick auf Fenstertitelleiste zum Vergrößern | ✅ | Berechtigung `internal-toggle-maximize` für Tauris Drag-Region |
| 4 | Bug: Beim Löschen einer Checkbox bleibt die Einrückung erhalten | ✅ | Backspace am Zeilenanfang eines Listeneintrags rückt aus (oberste Ebene → Text) |
| 5 | Schriften vereinheitlichen (Seitenliste, Inhalte) | ✅ | Eine Schrift-Variable `--font` überall, Gewichte nur 400/500/600, Editor 15px, Titel 30px |
| 6 | Ordner-Reihenfolge ändern | ✅ | Ordner am Kopf ziehen; Reihenfolge in `.mardow.json` (`folders`), folgt Umbenennen/Löschen |
| 7 | Call-Out (hervorgehobene Box) per /-Befehl | ✅ | `/Call-out`; Markdown `> 💡 Text` (Zitat mit Emoji am Anfang wird zur Box, Emoji frei wählbar) |
| 8 | Inline-Board per /-Befehl | ✅ | `/Board`; Code-Block ```` ```board ```` (Spalten `##`, Karten `-`), interaktiv per Vorschau, Edit-Schalter zeigt den Text |
| 9 | TODO-Übersicht oben in der Notiz, pro Notiz einschaltbar | ✅ | Notiz-Menü „TODO-Übersicht anzeigen“; Box über dem Text, abhaken/springen per Klick; Einstellung in `.mardow.json` (`todos`) |
| 10 | Globale TODO-Box auf Home-Dashboard | ✅ | „Home“ oben in der Sidebar; alle offenen Checkboxen aller Notizen (ohne Archiv, ohne Code-Blöcke), nach Notiz gruppiert, dort abhakbar |
| 11 | Notifications: Reminder pro Notiz (Datum/Zeit, wiederkehrend), System-Benachrichtigung | ✅ | Notiz-Menü „Erinnerung …“: Datum/Zeit + einmalig/täglich/werktags/wöchentlich; Glocke in Sidebar + Infozeile; macOS-Mitteilung über tauri-plugin-notification (+ Hinweis im Fenster); verpasste feuern beim nächsten Start einmal |
| 12 | Neues App-Icon: kräftigere Linien, moderner, edgier | ✅ | Dunkle Squircle mit Gradient-Rand, kräftiges kantiges „M↓“ (Markdown) im Sky→Violett→Pink-Verlauf; Quelle `assets/icon.svg` |

Abschluss: finales Review aller Anforderungen, dann Push. ✅

Screenshots liegen in `screenshots/` (nicht eingecheckt). Für #3 (Doppelklick) fehlt einer: macOS hat für Bedienungshilfen/Bildschirmaufnahme keine Freigabe erteilt.
