// Markdown can't hold an empty checkbox: "- [ ]" parses as a bullet whose text is "[ ]".
// This remark transformer turns such items back into empty checkboxes when a note loads.
export function restoreEmptyTasks(node) {
  const text = node.type === 'listItem' && node.checked == null && node.children.length === 1
    && node.children[0].type === 'paragraph' && node.children[0].children.length === 1 && node.children[0].children[0];
  const m = text?.type === 'text' && /^\[([ xX])\]$/.exec(text.value);
  if (m) {
    node.checked = m[1] !== ' ';
    node.children[0].children = [];
  }
  node.children?.forEach(restoreEmptyTasks);
}
