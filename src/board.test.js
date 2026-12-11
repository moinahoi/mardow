// node src/board.test.js — round-trip check for the board file format.
import assert from 'node:assert/strict';
import { isBoard, parseBoard, serializeBoard, newBoard, progress, boardBody } from './board.js';

const md = `---
mardow: board
---

Ein Satz vorab.

## Offen

- Logo entwerfen
  Details zur Karte,
  zweite Zeile.

  - [ ] Farben
  - [x] Skizzen

- Texte schreiben

## In Arbeit

## Erledigt

- Domain
`;

assert.ok(isBoard(md));
assert.ok(!isBoard('# Nur eine Notiz\n'));
const b = parseBoard(md);
assert.equal(b.intro, 'Ein Satz vorab.');
assert.deepEqual(b.columns.map((c) => c.title), ['Offen', 'In Arbeit', 'Erledigt']);
assert.deepEqual(b.columns[0].cards.map((c) => c.title), ['Logo entwerfen', 'Texte schreiben']);
assert.equal(b.columns[0].cards[0].details, 'Details zur Karte,\nzweite Zeile.\n\n- [ ] Farben\n- [x] Skizzen');
assert.deepEqual(progress(b.columns[0].cards[0].details), [1, 2]);
assert.equal(progress(''), null);
assert.equal(serializeBoard(b), md);

// Moving a card and re-serializing keeps everything readable and parseable.
b.columns[2].cards.unshift(b.columns[0].cards.shift());
const moved = parseBoard(serializeBoard(b));
assert.deepEqual(moved.columns[2].cards.map((c) => c.title), ['Logo entwerfen', 'Domain']);
assert.equal(moved.columns[2].cards[0].details, b.columns[2].cards[0].details);

assert.deepEqual(parseBoard(newBoard(['A', 'B'])).columns.map((c) => c.title), ['A', 'B']);
// Inline boards keep the body only; it parses back to the same columns.
const body = boardBody(newBoard(['A', 'B']));
assert.equal(body, '## A\n\n## B');
assert.deepEqual(parseBoard(body).columns.map((c) => c.title), ['A', 'B']);
console.log('board.test.js ok');

// Card title metadata
import { cardMeta, withDue, tagColor, colorTag } from './board.js';
assert.deepEqual(cardMeta('Mails prüfen #kose #rot @{2025-10-24 09:00}'), { text: 'Mails prüfen', tags: ['kose', 'rot'], due: { date: '2025-10-24', time: '09:00' } });
assert.deepEqual(cardMeta('C# lernen'), { text: 'C# lernen', tags: [], due: null });
assert.equal(withDue('A #x @{2025-01-01}', '2026-02-03', ''), 'A #x @{2026-02-03}');
assert.equal(withDue('A @{2025-01-01 10:00}', '', ''), 'A');
assert.equal(tagColor('rot'), tagColor('red'));
assert.equal(tagColor('kose'), tagColor('Kose'));
assert.equal(colorTag('sky', 'de'), 'himmelblau');
assert.equal(colorTag('nope', 'en'), undefined);
console.log('board metadata ok');

// Done column marker and checked cards round-trip for full and inline boards.
const doneMd = newBoard(['Offen', 'Erledigt'], 1);
const doneBoard = parseBoard(doneMd);
assert.deepEqual(doneBoard.columns.map((c) => [c.title, c.done]), [['Offen', false], ['Erledigt', true]]);
doneBoard.columns[1].cards.push({ title: 'Fertig #rot', done: true, details: '' });
const reparsed = parseBoard(serializeBoard(doneBoard));
assert.equal(reparsed.columns[1].done, true);
assert.equal(reparsed.columns[1].cards[0].done, true);
assert.equal(reparsed.columns[1].cards[0].title, 'Fertig #rot');
assert.equal(boardBody(serializeBoard(doneBoard)), '## Offen\n\n## Erledigt <!-- done -->\n\n- [x] Fertig #rot');
const inlineReparsed = parseBoard(boardBody(serializeBoard(doneBoard)));
assert.equal(inlineReparsed.columns[1].done, true);
assert.equal(inlineReparsed.columns[1].cards[0].done, true);
assert.equal(parseBoard('## A\n\n- [ ] Offen\n- [X] Erledigt\n').columns[0].cards.map((c) => c.done).join(','), 'false,true');
console.log('board done ok');
