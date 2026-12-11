// node src/listindent.test.js — list joining and Tab indentation for checklists.
import assert from 'node:assert/strict';
import { Schema } from '@milkdown/kit/prose/model';
import { EditorState, TextSelection } from '@milkdown/kit/prose/state';
import { joinAdjacentBulletLists, indentList } from './listindent.js';

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*' },
    bullet_list: { group: 'block', content: 'list_item+', attrs: { spread: { default: false } } },
    list_item: { content: 'paragraph block*', attrs: { checked: { default: null } } },
    text: { inline: true },
  },
});

const p = (t = '') => schema.nodes.paragraph.create(null, t ? schema.text(t) : null);
const task = (t, extra = [], checked = false) => schema.nodes.list_item.create({ checked }, [p(t), ...extra]);
const ul = (items, spread = false) => schema.nodes.bullet_list.create({ spread }, items);
const doc = (...blocks) => schema.nodes.doc.create(null, blocks);

const posOf = (d, text) => {
  let found = -1;
  d.descendants((node, pos) => {
    if (found === -1 && node.isText && node.text === text) found = pos + 1;
  });
  return found;
};

const outline = (node, depth = 0) => {
  const lines = [];
  node.forEach((child) => {
    if (child.type.name === 'bullet_list') lines.push(...outline(child, depth));
    else if (child.type.name === 'list_item') {
      lines.push(`${'  '.repeat(depth)}- [${child.attrs.checked ? 'x' : ' '}] ${child.firstChild.textContent}`);
      for (let i = 1; i < child.childCount; i++) lines.push(...outline(child.child(i), depth + 1));
    } else if (child.type.name === 'paragraph') {
      lines.push(`P: ${child.textContent}`);
    }
  });
  return lines;
};

const run = (d, fromText, toText, fn) => {
  let state = EditorState.create({ doc: d });
  const a = posOf(state.doc, fromText);
  const b = toText ? posOf(state.doc, toText) : a;
  state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, a, b)));
  let next = state;
  const ok = fn(state, (tr) => { next = state.apply(tr); });
  return { ok, state: next, lines: outline(next.doc) };
};

// Adjacent bullet_lists (even with different spread attrs) merge into one list.
{
  const d = doc(ul([task('A')], true), ul([task('B')], false), ul([task('C')], true));
  const state = EditorState.create({ doc: d });
  const tr = state.tr;
  assert.equal(joinAdjacentBulletLists(tr), true);
  assert.equal(tr.doc.childCount, 1);
  assert.equal(tr.doc.firstChild.childCount, 3);
}

// Tab on a check that sits in a separate bullet_list right below another check still indents under it.
{
  const d = doc(ul([task('A')], true), ul([task('B')], false));
  const res = run(d, 'B', null, indentList);
  assert.equal(res.ok, true);
  assert.deepEqual(res.lines, ['- [ ] A', '  - [ ] B']);
}

// Tab on the first check keeps focus (returns true) without changing the doc.
{
  const d = doc(ul([task('A'), task('B')]));
  const res = run(d, 'A', null, indentList);
  assert.equal(res.ok, true);
  assert.deepEqual(res.lines, ['- [ ] A', '- [ ] B']);
}

// Tab on a plain paragraph outside a list returns false.
{
  const d = doc(p('Hello'));
  const res = run(d, 'Hello', null, indentList);
  assert.equal(res.ok, false);
}

console.log('listindent.test.js ok');
