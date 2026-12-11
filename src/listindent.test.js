// node src/listindent.test.js — list joining and Tab indentation for checklists.
import assert from 'node:assert/strict';
import { Schema } from '@milkdown/kit/prose/model';
import { EditorState, TextSelection } from '@milkdown/kit/prose/state';
import { joinAdjacentBulletLists, indentList, outdentList } from './listindent.js';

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

const rangeOf = (d, text) => {
  let found = null;
  d.descendants((node, pos) => {
    if (!found && node.isText && node.text === text) found = [pos, pos + node.text.length];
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
  const [aStart, aEnd] = rangeOf(state.doc, fromText);
  const a = toText ? aStart : aEnd;
  const b = toText ? rangeOf(state.doc, toText)[1] : a;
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

// Multi-selection of sibling checks indents all selected checks together and keeps selection for repeat Tab/Shift-Tab.
{
  const d = doc(ul([task('A'), task('B'), task('C'), task('D')]));
  const r1 = run(d, 'B', 'C', indentList);
  assert.equal(r1.ok, true);
  assert.deepEqual(r1.lines, ['- [ ] A', '  - [ ] B', '  - [ ] C', '- [ ] D']);
  // Repeat Shift-Tab on the preserved selection brings both back cleanly.
  let s2 = r1.state;
  assert.equal(outdentList(s2, (tr) => { s2 = s2.apply(tr); }), true);
  assert.deepEqual(outline(s2.doc), ['- [ ] A', '- [ ] B', '- [ ] C', '- [ ] D']);
}

// Multi-selection across separate adjacent bullet lists joins and indents all selected checks.
{
  const d = doc(ul([task('A')], true), ul([task('B')], false), ul([task('C')], true));
  const res = run(d, 'B', 'C', indentList);
  assert.deepEqual(res.lines, ['- [ ] A', '  - [ ] B', '  - [ ] C']);
}

// Multi-selection spanning a parent check and its nested child moves the whole subtree together (not double-indented).
{
  const d = doc(ul([task('A'), task('B', [ul([task('B1')])]), task('C')]));
  const res = run(d, 'B', 'C', indentList);
  assert.deepEqual(res.lines, ['- [ ] A', '  - [ ] B', '    - [ ] B1', '  - [ ] C']);
}

// Multi-selection spanning mixed depths: nested item + following outer item each indent sensibly.
{
  const d = doc(ul([task('A', [ul([task('A1'), task('A2')])]), task('B')]));
  const res = run(d, 'A2', 'B', indentList);
  assert.deepEqual(res.lines, ['- [ ] A', '  - [ ] A1', '    - [ ] A2', '  - [ ] B']);
}

// Multi-selection starting at nested index 0 + following outer item: outer item still indents under A.
{
  const d = doc(ul([task('A', [ul([task('A1')])]), task('B'), task('C')]));
  const res = run(d, 'A1', 'C', indentList);
  assert.deepEqual(res.lines, ['- [ ] A', '  - [ ] A1', '  - [ ] B', '  - [ ] C']);
}

// Multi-selection including a paragraph and checks in a list below it indents the sinkable checks.
{
  const d = doc(p('Title'), ul([task('A'), task('B'), task('C')]));
  const res = run(d, 'Title', 'C', indentList);
  // A is index 0 so the whole [A, B, C] run stays aligned; selecting B..C indents them.
  assert.deepEqual(res.lines, ['P: Title', '- [ ] A', '- [ ] B', '- [ ] C']);
}

// Multi-selection Shift-Tab across mixed top-level + nested items outdents nested items without stripping top-level checkboxes.
{
  const d = doc(ul([task('A', [ul([task('A1')])]), task('B', [ul([task('B1')])])]));
  const res = run(d, 'A1', 'B1', outdentList);
  assert.deepEqual(res.lines, ['- [ ] A', '- [ ] A1', '- [ ] B', '- [ ] B1']);
}

// Multi-selection including an empty checkbox between two checks indents all of them.
{
  const d = doc(ul([task('A'), task('B'), task(''), task('C')]));
  const res = run(d, 'B', 'C', indentList);
  assert.deepEqual(res.lines, ['- [ ] A', '  - [ ] B', '  - [ ] ', '  - [ ] C']);
}

// Selection ending right at the start of an item (0 chars selected on it) does not indent that untouched item.
{
  const d = doc(ul([task('A'), task('B'), task('C')]));
  let state = EditorState.create({ doc: d });
  const [bStart] = rangeOf(state.doc, 'B');
  const [cStart] = rangeOf(state.doc, 'C');
  state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, bStart, cStart)));
  let next = state;
  assert.equal(indentList(state, (tr) => { next = state.apply(tr); }), true);
  assert.deepEqual(outline(next.doc), ['- [ ] A', '  - [ ] B', '- [ ] C']);
}

console.log('listindent.test.js ok');
