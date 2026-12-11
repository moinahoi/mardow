// Trello board export (JSON) → Mardow board Markdown. Archived lists and cards are left out,
// cards marked complete go to a last "done" column, labels become #tags, the due date @{…}.
import { serializeBoard, colorTag } from './board.js';

const byPos = (a, b) => a.pos - b.pos;
const line = (s) => s.replace(/\s+/g, ' ').trim();
// Trello writes empty paragraphs as a lone zero-width non-joiner and gives links the titles "‌" or "smartCard-inline".
const clean = (s) => s.replace(/ "(?:‌|smartCard-inline)"\)/g, ')').replace(/^‌$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
const pad = (n) => String(n).padStart(2, '0');
const due = (iso) => { const d = new Date(iso); return ` @{${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}}`; };

export function trelloToBoard(data, { lang, doneTitle }) {
  if (!Array.isArray(data?.lists) || !Array.isArray(data?.cards)) throw new Error('Not a Trello board export (JSON).');
  const checklists = data.checklists ?? [];

  const card = (c) => {
    const tags = (c.labels ?? []).map((l) => line(l.name || colorTag(l.color?.split('_')[0], lang) || '').replace(/ /g, '-')).filter(Boolean);
    const lists = checklists.filter((l) => l.idCard === c.id).sort(byPos);
    const links = (c.attachments ?? []).filter((a) => a.url).map((a) => `- [${line(a.name || a.url)}](${a.url})`);
    const details = [
      clean(c.desc ?? ''),
      ...lists.map((l) => [lists.length > 1 && `**${line(l.name)}**`, ...[...l.checkItems].sort(byPos).map((i) => `- [${i.state === 'complete' ? 'x' : ' '}] ${line(i.name)}`)].filter(Boolean).join('\n')),
      links.join('\n'),
    ];
    return { title: line(c.name) + tags.map((x) => ` #${x}`).join('') + (c.due ? due(c.due) : ''), done: !!c.dueComplete, details: details.filter(Boolean).join('\n\n') };
  };

  const lists = data.lists.filter((l) => !l.closed).sort(byPos);
  const open = data.cards.filter((c) => !c.closed && lists.some((l) => l.id === c.idList)).sort(byPos);
  const columns = lists.map((l) => ({ title: line(l.name), done: false, cards: open.filter((c) => c.idList === l.id && !c.dueComplete).map(card) }));
  const done = open.filter((c) => c.dueComplete).map(card);
  if (done.length) columns.push({ title: doneTitle, done: true, cards: done });
  const md = serializeBoard({ head: '---\nmardow: board\n---\n', intro: clean(data.desc ?? ''), columns });
  return { title: line(data.name ?? '') || 'Trello', md, cards: open.length };
}
