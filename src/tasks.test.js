// node src/tasks.test.js — empty checkboxes survive a reload.
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { restoreEmptyTasks } from './tasks.js';

const items = (md) => {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(md);
  restoreEmptyTasks(tree);
  return tree.children[0].children.map((li) => [li.checked, li.children[0].children.map((c) => c.value).join('')]);
};
assert.deepEqual(items('- [ ] a\n- [ ]\n- [x]\n- [ ] b\n'), [[false, 'a'], [false, ''], [true, ''], [false, 'b']]);
assert.deepEqual(items('- [ ] Text\n- [a]\n- Note\n'), [[false, 'Text'], [null, '[a]'], [null, 'Note']]);
console.log('tasks.test.js ok');
