![Mardow](assets/header.svg)

## Wichtigste Funktionen

- **Live-Markdown & lokale `.md`-Dateien:** Alle Notizen liegen direkt in einem oder mehreren Ordnern deiner Wahl (inkl. Live-Sync bei externen Änderungen und Code-Ansicht für einzelne Text-/Code-Dateien).
- **Editor-Extras:** `/`-Befehlsmenü, Checklisten (`[] `), Tabellen, Call-outs (`/Call-out`), Pfeile (`->` → `→`), Auto-Links (`⌘`-Klick) und Drag-Griff zum Umwandeln oder Verschieben von Blöcken.
- **Kanban- & Inline-Boards:** Eigene Boards (`mardow: board`) und Inline-Boards (`/Board`) als Markdown – mit Drag & Drop, `#Labels`, Fälligkeiten (`@{JJJJ-MM-TT}`) und Trello-JSON-Import.
- **TODOs & Erinnerungen:** Zentrale *Home*-Ansicht aller offenen Checkboxen, TODO-Box pro Notiz sowie einmalige oder wiederkehrende macOS-Erinnerungen.
- **Organisation & Auto-Updates:** Inbox, Unterordner, *Wichtig*, Pins, Suche (`⌘K`) und signierte Ein-Klick-Updates über GitHub Releases.

## Lokal starten & App bauen

Voraussetzungen: **Node.js** und **Rust** (`rustup`, in `~/.cargo/bin`). Einmalig Abhängigkeiten installieren:

```bash
npm install
```

| Befehl | Zweck |
|---|---|
| `npm run desktop` | Desktop-App lokal im Entwicklungsmodus starten |
| `npm run web` | Nur lokalen Server starten (`http://localhost:4321`, optional `PORT=…`) |
| `npm run dev` + `npm run server` | UI-Entwicklung mit Hot Reload (Vite `:5173` + API `:4321`) |
| `npm run dist` | **App lokal bauen** → `src-tauri/target/release/bundle/macos/Mardow.app` |
| `npm test` | Tests für Dateilogik (`cargo test`) und JS-Module ausführen |

Die gebaute `Mardow.app` kann direkt nach `/Programme` gezogen werden. Da sie nicht notarisiert ist, auf fremden Macs beim ersten Start per *Rechtsklick › Öffnen* freigeben (oder `xattr -dr com.apple.quarantine Mardow.app`).

## Tastaturbefehle

| Kürzel | Aktion |
|---|---|
| `⌘N` | Neue Notiz (im Browser `⌥⌘N`) |
| `⇧⌘N` | Neuer Ordner (Desktop) |
| `⌘K` / `⇧⌘F` | Suche (`Enter` öffnet Treffer, `Esc` schließt) |
| `⌥⌘↑` / `⌥⌘↓` | Vorherige / nächste Notiz |
| `⌥⌘S` | Sidebar ein-/ausblenden |
| `⌘S` | Sofort speichern (zusätzlich zum Auto-Save) |
| `⌘⌫` | Notiz in den Papierkorb (außerhalb des Textfelds) |
| `⌘,` | Einstellungen & Tastenkürzel-Übersicht |
| `⌘B`, `⌘I`, `⌘E`, `⌘Z` | Fett, Kursiv, Inline-Code, Rückgängig |
| `⌥⌘1–3` | Überschrift 1–3 |

## Releasen

Voraussetzungen: GitHub-Remote `origin`, angemeldetes `gh` (`gh auth login`) und der Update-Signierschlüssel `~/.tauri/mardow.key`.

```bash
npm run release                       # nächste Patch-Version (z. B. 0.2.5 → 0.2.6)
npm run release -- minor              # Minor-Bump (auch: major oder x.y.z)
npm run release -- -m "Beschreibung"  # offene Änderungen direkt mit committen
npm run release -- --dry-run          # nur prüfen & Vorschau, nichts ändern
npm run release -- -y                 # ohne Bestätigungsfrage
```

[scripts/release.sh](scripts/release.sh) committet offene Änderungen, setzt die Version, führt `npm test` und `npm run dist` aus, taggt und pusht nach `origin`, erstellt das GitHub-Release (ZIP, signiertes `.app.tar.gz`, `latest.json`) und prüft den Update-Feed.
