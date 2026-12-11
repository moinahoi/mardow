// List indentation helpers: keeps adjacent bullet/task lists joined and handles Tab / Shift-Tab
// reliably across both single items and multi-item selections (including mixed nesting depths).
import { liftListItem, sinkListItem } from '@milkdown/kit/prose/schema-list';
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

// Directly selected list_item nodes in document order (by whether the selection touches the item's own text).
function selectedListItems(doc, from, to) {
  const items = [];
  if (from === to) {
    const $p = doc.resolve(from);
    for (let d = $p.depth; d > 0; d--) {
      if ($p.node(d).type.name === 'list_item') {
        const pos = $p.before(d);
        items.push({
          pos,
          end: $p.after(d),
          listPos: $p.before(d - 1),
          index: $p.index(d - 1),
          nested: d >= 3 && $p.node(d - 2).type.name === 'list_item',
        });
        break;
      }
    }
    return items;
  }
  doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name !== 'list_item') return;
    const first = node.firstChild;
    if (!first?.isTextblock) return;
    const tStart = pos + 2;
    const tEnd = tStart + first.content.size;
    const hit = tStart === tEnd ? (from <= tStart && to >= tStart) : (from < tEnd && to > tStart);
    if (!hit) return;
    const $pos = doc.resolve(pos);
    items.push({
      pos,
      end: pos + node.nodeSize,
      listPos: $pos.before(),
      index: $pos.index(),
      nested: $pos.depth >= 2 && $pos.node(-1).type.name === 'list_item',
    });
  });
  return items;
}

// Drops items whose ancestor list_item is already in `items` (moving the parent moves its subtree along).
function topmostItems(items) {
  return items.filter((item) => !items.some((other) => other.pos < item.pos && other.end > item.end));
}

// Groups consecutive sibling items in the same parent list into contiguous runs.
function siblingRuns(items) {
  const runs = [];
  for (const item of items) {
    const last = runs.at(-1);
    if (last && last.listPos === item.listPos && last.endIndex === item.index) {
      last.lastPos = item.pos;
      last.endIndex = item.index + 1;
    } else {
      runs.push({ listPos: item.listPos, startIndex: item.index, endIndex: item.index + 1, firstPos: item.pos, lastPos: item.pos });
    }
  }
  return runs;
}

function runListCommand(state, dispatch, dir) {
  if (inTableOrCode(state.selection.$from)) return false;
  const listItem = state.schema.nodes.list_item;
  if (!listItem) return false;

  const combined = state.tr;
  let cur = state;
  if (joinAdjacentBulletLists(combined)) {
    cur = state.apply(combined);
  }

  let items = selectedListItems(cur.doc, cur.selection.from, cur.selection.to);
  if (!items.length) return false;

  if (dir === 'outdent' && items.some((i) => i.nested)) {
    // Mixed top-level + nested selection: outdent the nested items instead of stripping top-level checkboxes.
    items = items.filter((i) => i.nested);
  }
  let runs = siblingRuns(topmostItems(items));
  if (dir === 'indent') runs = runs.filter((r) => r.startIndex > 0);

  const cmd = dir === 'indent' ? sinkListItem(listItem) : liftListItem(listItem);
  // Apply from back to front so earlier runs' positions stay valid and earlier lifts can't capture later runs.
  for (let i = runs.length - 1; i >= 0; i--) {
    const { firstPos, lastPos } = runs[i];
    const sel = TextSelection.between(cur.doc.resolve(firstPos + 2), cur.doc.resolve(lastPos + 2));
    const focused = cur.apply(cur.tr.setSelection(sel));
    let stepTr = null;
    cmd(focused, (tr) => { stepTr = tr; });
    if (stepTr?.docChanged) {
      for (const step of stepTr.steps) combined.step(step);
      cur = focused.apply(stepTr);
    }
  }

  if (dispatch && combined.docChanged) {
    const a = combined.mapping.map(state.selection.anchor, 1);
    const h = combined.mapping.map(state.selection.head, 1);
    combined.setSelection(TextSelection.between(combined.doc.resolve(a), combined.doc.resolve(h)));
    dispatch(combined.scrollIntoView());
  }
  return true; // keep focus in the editor on Tab / Shift-Tab inside a list
}

export const indentList = (state, dispatch) => runListCommand(state, dispatch, 'indent');
export const outdentList = (state, dispatch) => runListCommand(state, dispatch, 'outdent');
