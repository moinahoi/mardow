// List indentation helpers: keeps adjacent bullet/task lists joined so Tab always indents stacked items.
import { sinkListItem } from '@milkdown/kit/prose/schema-list';
import { TextSelection } from '@milkdown/kit/prose/state';
import { canJoin } from '@milkdown/kit/prose/transform';

// Joins any directly adjacent bullet_list siblings (even when `spread` differs) inside a transaction.
export function joinAdjacentBulletLists(tr) {
  const joints = [];
  const collect = (node, offset) => {
    let pos = offset;
    let prev = null;
    for (let i = 0; i < node.childCount; i++) {
      const child = node.child(i);
      if (prev?.type.name === 'bullet_list' && child.type.name === 'bullet_list') {
        joints.push({ pos, spread: prev.attrs.spread, childSpread: child.attrs.spread });
      }
      if (!child.isLeaf) collect(child, pos + 1);
      pos += child.nodeSize;
      prev = child;
    }
  };
  collect(tr.doc, 0);
  // Apply from back to front so earlier positions never shift.
  for (let i = joints.length - 1; i >= 0; i--) {
    const { pos, spread, childSpread } = joints[i];
    if (spread !== childSpread) {
      const after = tr.doc.nodeAt(pos);
      if (after) tr.setNodeMarkup(pos, undefined, { ...after.attrs, spread });
    }
    if (canJoin(tr.doc, pos)) tr.join(pos);
  }
  return joints.length > 0 && tr.docChanged;
}

const inTableOrCode = ($pos) => {
  for (let d = $pos.depth; d > 0; d--) {
    const name = $pos.node(d).type.name;
    if (name === 'table' || name === 'code_block') return true;
  }
  return false;
};

const inListItem = ($pos) => {
  for (let d = $pos.depth; d > 0; d--) if ($pos.node(d).type.name === 'list_item') return true;
  return false;
};

// Sinks the current list item, first joining adjacent bullet lists if needed (e.g. mixed markers on load).
export function indentList(state, dispatch) {
  const { $from, $to } = state.selection;
  if (inTableOrCode($from) || (!inListItem($from) && !inListItem($to))) return false;
  const listItem = state.schema.nodes.list_item;
  if (!listItem) return false;

  const joined = state.tr;
  let cur = state;
  if (joinAdjacentBulletLists(joined)) {
    cur = state.apply(joined);
  }
  let sunk = null;
  sinkListItem(listItem)(cur, (tr) => { sunk = tr; });
  if (dispatch) {
    if (joined.docChanged && sunk) {
      for (const step of sunk.steps) joined.step(step);
      joined.setSelection(TextSelection.between(joined.doc.resolve(sunk.selection.anchor), joined.doc.resolve(sunk.selection.head)));
      dispatch(joined.scrollIntoView());
    } else if (sunk) {
      dispatch(sunk.scrollIntoView());
    } else if (joined.docChanged) {
      dispatch(joined);
    }
  }
  return true; // keep focus in the editor on Tab inside a list, even on the first item
}
