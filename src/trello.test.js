// node src/trello.test.js — Trello export → board Markdown.
import assert from 'node:assert/strict';
import { trelloToBoard } from './trello.js';
import { parseBoard } from './board.js';

const data = {
  name: 'TODOs', desc: '',
  lists: [{ id: 'b', name: 'Später', pos: 2, closed: false }, { id: 'a', name: 'Heute', pos: 1, closed: false }, { id: 'x', name: 'Alt', pos: 0, closed: true }],
  cards: [
    { id: '1', idList: 'a', pos: 2, name: 'Zweite', closed: false, dueComplete: false, desc: '', labels: [], attachments: [] },
    { id: '2', idList: 'a', pos: 1, name: 'Erste  Karte', closed: false, dueComplete: false, desc: 'Text\n\n‌\n\n[Link](https://x.y "smartCard-inline")', labels: [{ name: '', color: 'red_dark' }, { name: 'Dies Das', color: 'pink' }], attachments: [{ name: 'Doku', url: 'https://d.e' }], due: '2025-10-24T07:00:00.000Z' },
    { id: '3', idList: 'b', pos: 1, name: 'Fertig', closed: false, dueComplete: true, desc: '', labels: [], attachments: [] },
    { id: '4', idList: 'b', pos: 2, name: 'Archiviert', closed: true, dueComplete: false, desc: '', labels: [], attachments: [] },
    { id: '5', idList: 'x', pos: 1, name: 'In alter Liste', closed: false, dueComplete: false, desc: '', labels: [], attachments: [] },
  ],
  checklists: [
    { idCard: '2', name: 'B', pos: 2, checkItems: [{ name: 'b1', pos: 1, state: 'complete' }] },
    { idCard: '2', name: 'A', pos: 1, checkItems: [{ name: 'a2', pos: 2, state: 'incomplete' }, { name: 'a1', pos: 1, state: 'incomplete' }] },
  ],
};

const { title, md, cards } = trelloToBoard(data, { lang: 'de', doneTitle: 'Erledigt' });
assert.equal(title, 'TODOs');
assert.equal(cards, 3);
const board = parseBoard(md);
assert.deepEqual(board.columns.map((c) => [c.title, c.cards.map((k) => k.title.replace(/ @\{.*\}/, ''))]), [
  ['Heute', ['Erste Karte #rot #Dies-Das', 'Zweite']],
  ['Später', []],
  ['Erledigt', ['Fertig']],
]);
assert.match(board.columns[0].cards[0].title, / @\{2025-10-24 \d\d:00\}$/);
assert.equal(board.columns[0].cards[0].details, 'Text\n\n[Link](https://x.y)\n\n**A**\n- [ ] a1\n- [ ] a2\n\n**B**\n- [x] b1\n\n- [Doku](https://d.e)');
assert.throws(() => trelloToBoard({ foo: 1 }, { lang: 'de', doneTitle: 'x' }));

// The real export, when it's there: nothing archived (FORTBILDUNG sits in the archived list PERSÖNLICH), two done cards.
import { existsSync, readFileSync } from 'node:fs';
const real = new URL('../temp/N9fwYpWX - todos.json', import.meta.url);
if (existsSync(real)) {
  const r = parseBoard(trelloToBoard(JSON.parse(readFileSync(real, 'utf8')), { lang: 'de', doneTitle: 'Erledigt' }).md);
  assert.equal(r.columns.at(-1).cards.length, 2);
  assert.equal(r.columns.reduce((n, c) => n + c.cards.length, 0), 33);
}
console.log('trello.test.js ok');
