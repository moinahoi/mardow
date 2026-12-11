// A board is a plain .md file: frontmatter "mardow: board", "## " headings are columns,
// top-level "- " items are cards, and lines indented by two spaces below a card are its details.
const MARK = /^---\r?\n(?:.*\r?\n)*?mardow:\s*board\s*\r?\n(?:.*\r?\n)*?---\r?\n/;

export const isBoard = (md) => MARK.test(md);

const DONE_COL = /\s*<!--\s*done\s*-->$/i;

export function parseBoard(md) {
  const head = md.match(MARK)?.[0] ?? '---\nmardow: board\n---\n';
  const lines = md.slice(md.match(MARK)?.[0].length ?? 0).split('\n');
  const board = { head, intro: [], columns: [] };
  let col = null;
  let card = null;
  for (const line of lines) {
    const h = line.match(/^##\s+(.*)$/);
    const item = line.match(/^[-*+]\s+(?:\[([ xX])\]\s+)?(.*)$/);
    if (h) {
      const done = DONE_COL.test(h[1]);
      col = { title: h[1].replace(DONE_COL, '').trim(), done, cards: [] };
      board.columns.push(col);
      card = null;
    } else if (col && item) {
      card = { title: item[2].trim(), done: item[1]?.toLowerCase() === 'x', details: [] };
      col.cards.push(card);
    } else if (card && (line.startsWith('  ') || line.trim() === '')) {
      card.details.push(line.startsWith('  ') ? line.slice(2) : '');
    } else if (!col) {
      board.intro.push(line);
    } else if (line.trim()) {
      // Free text inside a column that isn't a card: keep it as a card so nothing gets lost.
      card = { title: line.trim(), done: false, details: [] };
      col.cards.push(card);
    }
  }
  for (const c of board.columns) for (const k of c.cards) k.details = k.details.join('\n').trim();
  board.intro = board.intro.join('\n').trim();
  return board;
}

export function serializeBoard(board) {
  const parts = [board.head.trimEnd(), ''];
  if (board.intro) parts.push(board.intro, '');
  for (const col of board.columns) {
    parts.push(`## ${col.title}${col.done ? ' <!-- done -->' : ''}`, '');
    for (const card of col.cards) {
      parts.push(`${card.done ? '- [x] ' : '- '}${card.title}`);
      if (card.details) parts.push(...card.details.split('\n').map((l) => (l ? `  ${l}` : '')), '');
    }
    if (col.cards.length && !col.cards.at(-1).details) parts.push('');
  }
  return parts.join('\n').replace(/\n+$/, '\n');
}

// The board Markdown without its frontmatter, as kept inside a ```board block in a note.
export const boardBody = (md) => md.replace(MARK, '').trim();

export const newBoard = (titles, doneIndex = -1) =>
  serializeBoard({ head: '---\nmardow: board\n---\n', intro: '', columns: titles.map((title, i) => ({ title, done: i === doneIndex, cards: [] })) });

// Checklist progress inside the details, e.g. [2, 5]; null when there is none.
export function progress(details) {
  const boxes = details.match(/^\s*[-*+] \[[ xX]\]/gm);
  return boxes ? [boxes.filter((b) => /\[[xX]\]/.test(b)).length, boxes.length] : null;
}

// Card title metadata: "#tag" words are labels, "@{2025-10-24}" or "@{2025-10-24 09:00}" is the due date.
const TAG = /(^|\s)#([\p{L}\p{N}][\p{L}\p{N}_-]*)/gu;
const DUE = /\s*@\{(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?\}/;

export function cardMeta(title) {
  const due = title.match(DUE);
  const rest = title.replace(DUE, '');
  return {
    text: rest.replace(TAG, '$1').replace(/\s+/g, ' ').trim(),
    tags: [...rest.matchAll(TAG)].map((m) => m[2]),
    due: due ? { date: due[1], time: due[2] ?? '' } : null,
  };
}

// The title with its due date replaced; no date removes it.
export const withDue = (title, date, time) => title.replace(DUE, '').trim() + (date ? ` @{${date}${time ? ` ${time}` : ''}}` : '');

// Label colors (Trello's). A tag named after one, in English or German, gets it; any other tag a stable pick.
const HUES = { green: '#22a06b', yellow: '#d4a20b', orange: '#f2780c', red: '#e5484d', purple: '#8b5cf6', blue: '#2f6fed', sky: '#0ea5e9', lime: '#6aa50a', pink: '#ec4899', black: '#6b6880' };
const GERMAN = { green: 'grün', yellow: 'gelb', orange: 'orange', red: 'rot', purple: 'lila', blue: 'blau', sky: 'himmelblau', lime: 'hellgrün', pink: 'pink', black: 'schwarz' };

export const colorTag = (color, lang) => (lang === 'de' ? GERMAN[color] : HUES[color] && color);

export function tagColor(tag) {
  const k = tag.toLowerCase();
  const en = HUES[k] ? k : Object.keys(GERMAN).find((c) => GERMAN[c] === k);
  if (en) return HUES[en];
  const hues = Object.values(HUES);
  let h = 0;
  for (const ch of k) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return hues[h % hues.length];
}
