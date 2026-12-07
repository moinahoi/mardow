# Mardow

Schlichte Notizen-App für macOS. Du schreibst Markdown, und es wird direkt formatiert angezeigt (`# ` wird zur Überschrift, `- [ ] ` zur Checkliste, `/` öffnet das Befehlsmenü). Alle Notizen liegen als `.md`-Dateien in einem Ordner deiner Wahl.

## Starten

Voraussetzungen: Node.js (für den Frontend-Build) und Rust (`rustup`, liegt in `~/.cargo/bin`; die Skripte setzen den Pfad selbst).

```bash
npm install
```

| Befehl | Was passiert |
|---|---|
| `npm run desktop` | Startet die Desktop-App im Entwicklungsmodus |
| `npm run dist` | Baut `src-tauri/target/release/bundle/macos/Mardow.app` (ca. 12 MB) |
| `npm run web` | Startet nur den Server, dann im Browser auf http://localhost:4321 (Port änderbar mit `PORT=…`) |
| `npm run dev` + `npm run server` | Entwicklung der Oberfläche mit Hot Reload (Vite auf :5173, API auf :4321) |
| `npm test` | Tests für die Dateilogik (`cargo test`) und das Board-Format |

Die `.app` kannst du nach `/Programme` ziehen. Sie ist nur lokal signiert, deshalb warnt macOS auf einem anderen Mac beim ersten Öffnen.

## Tastenkürzel (auch unter Einstellungen › Tastenkürzel)

| Kürzel | Aktion |
|---|---|
| ⌘N | Neue Notiz (im Browser ⌥⌘N, weil ⌘N dort ein neues Fenster öffnet) |
| ⇧⌘N | Neuer Ordner (nur Desktop, im Browser reserviert) |
| ⌘K oder ⇧⌘F | Suche, dann Enter öffnet den ersten Treffer und Esc schließt die Suche |
| ⌥⌘↑ / ⌥⌘↓ | Vorherige / nächste Notiz in der Sidebar |
| ⌘S | Sofort speichern (gespeichert wird ohnehin automatisch) |
| ⌘⌫ | Notiz in den Papierkorb, wenn der Fokus nicht im Text liegt |
| ⌥⌘S | Sidebar ein- oder ausblenden |
| ⌘, | Einstellungsfenster (Sprache, Sortierung, Erscheinungsbild, Tastenkürzel), in der App auch über Mardow › Einstellungen … |
| ⌘B, ⌘I, ⌘E, ⌘Z | Fett, kursiv, Inline-Code, Rückgängig (vom Editor) |

Die Menüleiste der App (Mardow, Bearbeiten, Fenster) folgt der eingestellten Sprache. Widerrufen und Wiederholen stehen bewusst nicht im Menü, damit ⌘Z und ⇧⌘Z beim Editor ankommen.
| ⌥⌘1–3 | Überschrift 1–3 (vom Editor) |

## Boards (Kanban)

Ein Board legst du über das Board-Symbol oben in der Sidebar an oder über das „+“ an einem Ordner, das Notiz oder Board zur Auswahl anbietet. Es ist eine ganz normale `.md`-Datei:

```markdown
---
mardow: board
---

## Offen

- Logo entwerfen
  Details zur Karte, normales Markdown, um zwei Leerzeichen eingerückt.

  - [ ] Farben festlegen

- Texte schreiben

## Erledigt
```

- `## Überschriften` sind Spalten, Listenpunkte sind Karten, eingerückter Text darunter sind die Details der Karte.
- Karten und Spalten verschiebst du per Drag & Drop. Spalten fasst du dazu am Kopf an.
- Den Titel änderst du über den Stift auf der Karte oder per Klick auf den Spaltennamen. Enter speichert, Esc bricht ab.
- Ein Klick auf eine Karte öffnet die Details mit dem gleichen Editor wie bei Notizen. Checklisten darin zeigt die Karte als Fortschritt, z. B. „1/3“.
- Ohne die Zeile `mardow: board` oben öffnet Mardow die Datei als normale Notiz.
- `#wort` im Kartentitel ist ein Label und erscheint als farbiger Chip. `#rot`, `#grün`, `#blau` usw. (auch englisch) bekommen ihre Farbe, andere Tags eine feste aus derselben Palette.
- `@{2025-10-24}` oder `@{2025-10-24 09:00}` im Titel ist die Fälligkeit. Im Kartendialog stellst du sie unter „Fällig“ ein, auf der Karte steht sie als Datum und wird pink, sobald sie vorbei ist.
- **Trello-Import:** Einstellungen › Import › „JSON-Datei wählen …“ liest einen Trello-Board-Export (Board-Menü › Drucken, Exportieren und Teilen › Als JSON exportieren). Daraus wird ein neues Board „Import JJJJ-MM-TT - Boardname“ in der Inbox des aktuellen Notizordners. Listen werden zu Spalten, Beschreibung und Checklisten zu Details, Anhänge zu Links, Labels zu `#tags`, Fälligkeiten zu `@{…}`. Als erledigt markierte Karten kommen in die Spalte „Erledigt“. Archivierte Listen und Karten bleiben draußen.

## Sidebar

- Oben stehen drei Symbole: neuer Ordner, neues Board und neue Notiz.
- **Home** ganz oben zeigt die offenen Checkboxen aller Notizen (ohne Archiv und Code-Blöcke), nach Notiz gruppiert. Dort hakst du sie direkt ab.
- **Offene TODOs in der Seitenleiste:** Hinter dem Titel einer Notiz zeigen ein kleines Kästchen und eine Zahl, wie viele Checkboxen darin noch offen sind.
- **Inbox** sind die Notizen direkt im Notizordner, abgesetzt von den Unterordnern. Unterordner ziehst du am Kopf in eine andere Reihenfolge.
- **Wichtig:** Über `…` an einer Notiz wählst du „Als wichtig markieren“. Die Notiz wandert dann in den rosa markierten Bereich „Wichtig“ ganz oben. Ziehst du sie wieder in einen Ordner, ist sie nicht mehr wichtig.
- **Sortierung** (Einstellungen › Allgemein): zuletzt bearbeitet, zuletzt erstellt, alphabetisch oder manuell. Angepinnte Notizen stehen immer oben.
- **Einzelne Dateien:** Beliebige Textdateien (z. B. `.txt`, `.json`, `.md`) ziehst du aus dem Finder ins Fenster oder öffnest sie über „Öffnen mit › Mardow“. Sie stehen dann unter „Hello!“ im gestrichelten Bereich „Einzelne Dateien“, unabhängig von jedem Notizordner. Markdown öffnet im Editor, alles andere in einer Code-Ansicht wie in VS Code: Zeilennummern, Syntaxfarben passend zur Dateiendung, aktuelle Zeile, Klammerpaare, Einklappen und Suche mit ⌘F. Der Knopf rechts in der Kopfzeile schaltet den Zeilenumbruch um und gilt für alle Dateien. Das × entfernt eine Datei nur aus der Liste. Damit die Leertasten-Vorschau im Finder „Mit Mardow öffnen“ anbietet, machst du Mardow im Finder unter „Informationen › Öffnen mit › Alle ändern“ zum Standard für diesen Dateityp.
- **Mehrere Notizordner:** Ein Klick auf den Pfad unten in der Sidebar öffnet die Liste deiner Notizordner. Dort wechselst du zwischen ihnen, fügst weitere hinzu oder entfernst einen aus der Liste (die Dateien bleiben liegen). Pins, „Wichtig“ und die manuelle Reihenfolge gelten je Ordner, weil sie in dessen `.mardow.json` stehen. Mardow öffnet beim Wechsel die zuletzt offene Notiz des Ordners.
- **Ziehen:** Notizen lassen sich in der Sidebar verschieben. Innerhalb eines Ordners sortiert das um. Auf einen anderen Ordner oder dessen Notizen gezogen, wandert die Datei in diesen Ordner. Nach dem ersten Ziehen steht die Sortierung auf „Manuell“.

## Editor-Extras

- `->`, `-->` und `—>` werden beim Tippen zu →. ⌘Z macht das rückgängig.
- `[] `, `[ ]` oder `[x]` am Zeilenanfang (auch nach `- `) macht einen Checklistenpunkt.
- Ein Klick auf den Griff (sechs Punkte) links neben einer Zeile wandelt sie um: Text, Überschrift, Zitat, Liste, Checkliste oder Code. Der Text bleibt erhalten. Gedrückt halten und ziehen verschiebt die Zeile.
- Eingefügte Webadressen (`https://…`, `www.…`) werden automatisch zu Links. ⌘-Klick öffnet einen Link im Standardbrowser, ein normaler Klick setzt nur den Cursor. Auch die Adresse im kleinen Link-Fenster über einem Link öffnet ihn.
- Tabellen legst du über `/` › Erweitert › Tabelle an. Markdown-Tabellen aus Dateien werden als Tabelle angezeigt.
- **Call-out:** `/Call-out` legt eine farbige Box an. In der Datei ist das ein Zitat, das mit einem Emoji beginnt (`> 💡 Text`).
- **Inline-Board:** `/Board` legt ein Board mitten in der Notiz an, gespeichert als ```` ```board ````-Code-Block (Spalten `##`, Karten `-`).
- **TODO-Übersicht:** Hat eine Notiz Checkboxen, steht über dem Text eine zugeklappte Box „TODOs 1/4“. Ein Klick klappt sie auf (alle Checkboxen der Notiz, abhaken und hinspringen per Klick); Mardow merkt sich das pro Notiz.
- **Erinnerung:** `…` an einer Notiz › „Erinnerung …“ setzt Datum und Uhrzeit (Schnellwahl: in einer Stunde, heute Abend, morgen früh, nächste Woche), einmalig, täglich, werktags oder wöchentlich. Mardow zeigt sie als macOS-Mitteilung im Stil „Hinweis“ (bleibt stehen, bis man sie wegklickt) und unten rechts im Fenster, bis man sie öffnet oder schließt – solange die App läuft; verpasste kommen beim nächsten Start einmal.

## Wie die Dateien aussehen

```
Notizordner/
├── Lose Notiz.md          ← erscheint unter „Notizen“
├── Ideen/                 ← ein Ordner in der Sidebar (nur eine Ebene)
│   └── Notizen-App.md     ← Dateiname = Titel
└── .mardow.json           ← angepinnt, wichtig und manuelle Reihenfolge
```

- Wenn du den Titel änderst, wird die Datei umbenannt.
- Gelöschte Notizen und Ordner landen im macOS-Papierkorb.
- Änderungen von außen (zum Beispiel in VS Code oder Obsidian) übernimmt die App live.
- Einstellungen stehen in `~/Library/Application Support/Mardow/config.json`.
- Unter dem Titel stehen Erstellungs- und Bearbeitungszeit. Beide kommen aus dem Dateisystem. Programme, die beim Speichern die Datei ersetzen statt sie zu überschreiben, setzen das Erstellungsdatum zurück.

## Release veröffentlichen

Im Terminal im Projektordner:

```bash
npm run release
```

Das Skript zeigt, was rausgeht (neue Version, offene Änderungen, Commits seit dem letzten Release), fragt nach einer Commit-Nachricht für offene Änderungen und nach einer Bestätigung. Danach läuft alles von selbst.

| Aufruf | Wirkung |
|---|---|
| `npm run release` | nächste Patch-Version, z. B. 0.2.2 → 0.2.3 |
| `npm run release -- minor` | 0.2.2 → 0.3.0 (auch `major` oder eine genaue Version wie `1.0.0`) |
| `npm run release -- -m "Text"` | Commit-Nachricht für offene Änderungen, ohne Nachfrage |
| `npm run release -- --dry-run` | nur prüfen und anzeigen, nichts ändern |
| `npm run release -- -y` | ohne Bestätigungsfrage |

Optionen stehen immer hinter `--`, sonst nimmt npm sie selbst.

[scripts/release.sh](scripts/release.sh) committet zuerst offene Änderungen mit deiner Nachricht. Dann setzt es die Version (package.json, tauri.conf.json, Cargo.toml), führt `npm test` und `npm run dist` aus und packt `Mardow.app` als `Mardow-<version>-macos-<arch>.zip`. Danach entstehen der Commit „Release v<version>“ und der Tag `v<version>`. Beide werden nach `origin` gepusht. Zum Schluss legt das Skript ein GitHub-Release an, mit automatisch erzeugten Release-Notes und drei Anhängen: der ZIP-Datei, dem signierten Update-Archiv `Mardow-<version>-macos-<arch>.app.tar.gz` und `latest.json`. Am Ende wartet es, bis der öffentliche Update-Feed die neue Version meldet. Ab dann zeigen installierte Mardow-Versionen den Update-Knopf (beim Start oder spätestens am nächsten Tag).

Voraussetzungen: ein `origin`-Remote auf GitHub, ein angemeldetes `gh` (`gh auth login`) und der Update-Schlüssel `~/.tauri/mardow.key`. Das Skript prüft alles vorher und bricht ab, bevor es eine Datei ändert. Eine Version, die älter als die aktuelle ist, lehnt es ab.

Die App ist nur behelfsmäßig signiert und nicht notarisiert. Auf einem anderen Mac blockiert Gatekeeper sie nach dem Download zunächst: Rechtsklick › Öffnen, oder `xattr -dr com.apple.quarantine Mardow.app`.

## Updates

Mardow prüft drei Sekunden nach dem Start und danach täglich (auch wenn die App durchläuft), ob es auf GitHub ein neueres Release gibt. Gibt es eins, erscheint neben „Hello!“ ein „Update“-Knopf. Ein Klick speichert die offene Notiz, lädt das Update, ersetzt die App und startet sie neu.

- Die App liest `https://github.com/moinahoi/mardow/releases/latest/download/latest.json`. Deshalb muss das Repo öffentlich sein.
- Jedes Update ist mit `~/.tauri/mardow.key` signiert. Die App prüft die Signatur gegen den öffentlichen Schlüssel in `tauri.conf.json` und installiert nichts ohne gültige Signatur.
- **Den privaten Schlüssel sichern** (z. B. im Passwort-Manager) und nie committen. Ist er weg, bekommen installierte Versionen keine Updates mehr.
- Entwicklungs-Builds (`npm run desktop`) prüfen beim Start nicht.
- Versionen vor 0.2.0 haben keinen Updater: 0.2.0 einmal von Hand installieren.

## Neue Einstellung hinzufügen

1. In `src/settings.js` ein Feld zu einem Bereich hinzufügen (oder einen neuen Bereich anlegen). Möglich sind die Typen `select`, `segmented` und `keys` (nur Anzeige, für die Kürzel-Übersicht).
2. Die Beschriftungen in `src/i18n.js` ergänzen.
3. Den Wert im Code als `state.cfg.<key> ?? <default>` lesen.

Der Server speichert jeden einfachen Wert (Text, Zahl, Ja/Nein) ohne Änderung am Rust-Code.

## Aufbau

Ein Rust-Programm erledigt beides: Ohne Argument öffnet es das Desktop-Fenster, mit `--web` startet es nur den Server.

- `src-tauri/src/vault.rs`: alle Dateioperationen inklusive Pfadprüfung, mit Test
- `src-tauri/src/server.rs`: lokaler HTTP-Server (axum, nur 127.0.0.1) mit JSON-API, Datei-Watcher (notify, per SSE an die Oberfläche) und Auslieferung von `dist/`
- `src-tauri/src/main.rs`: startet den Server auf einem freien Port und öffnet ihn im Fenster des Systems (WebKit). Mit `--web` läuft nur der Server.
- `src/settings.js`: Aufbau des Einstellungsfensters
- `src/board.js`: Lesen und Schreiben des Board-Formats (Test: `node src/board.test.js`, läuft in `npm test` mit), `src/boardview.js`: Board-Ansicht mit Drag & Drop, `src/trello.js`: Trello-Export → Board (Test: `node src/trello.test.js`)
- `src/`: Oberfläche (Vanilla JS) und Editor [Milkdown Crepe](https://milkdown.dev); Farben stehen als Variablen oben in `src/style.css`
