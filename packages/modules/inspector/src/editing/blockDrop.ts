import { nextTick } from 'vue'
import type { Definition } from '@curlytail/core'
import { findNode, withComponents } from '@curlytail/core/editing'
import { isComponent } from '@curlytail/core/definitions'
import type { Editor } from '@curlytail/editor'
import type { BlockDropContract, DraggedBlock } from '@curlytail/editor/host'
import { dropItem, itemPosition } from '../model/drop'
import { fitsAt } from '../model/fits'
import { moveAcross } from '../model/nodes'
import type { DraggedItem } from '../types'

const widgetOf = (editor: Editor, id: string) => editor.widgets.find((widget) => widget.id === id)

// What's dragged, as the model takes it: a node of this widget moves within it; one of another widget, or a block from
// Insert, is placed as its block would be. None where the node it's from is gone.
function itemFor(editor: Editor, dragged: DraggedBlock, widget: string): DraggedItem | undefined {
  if (!('from' in dragged)) return dragged
  if (dragged.from.widget === widget) return { node: dragged.from.node }
  const source = widgetOf(editor, dragged.from.widget)
  const node = source && findNode(source.root, dragged.from.node)
  return node && { block: node.type, ...(node.props && { props: node.props }) }
}

// A block that would draw the widget it's dropped into (a component into itself, a Widget block of itself), a Slot
// outside a component, and a widget's root moved out of it, go nowhere: what Insert leaves out for the widget open.
function refused(editor: Editor, widget: Definition, dragged: DraggedBlock, item: DraggedItem) {
  if ('from' in dragged && dragged.from.widget !== widget.id && widgetOf(editor, dragged.from.widget)?.root.id === dragged.from.node) return true
  return item.block === widget.id || item.props?.widget === widget.id || (item.block === 'Slot' && !isComponent(widget))
}

async function opened(editor: Editor, id: string) {
  if (editor.selectedId === id) return
  editor.select(id)
  await nextTick()
}

// The widget dropped into, and what's dragged as it would go there: none where it's refused.
function target(editor: Editor, id: string, dragged: DraggedBlock) {
  const widget = widgetOf(editor, id)
  const item = itemFor(editor, dragged, id)
  return widget && item && !refused(editor, widget, dragged, item) ? { widget, item } : undefined
}

// Into the widget's base, as a block always goes, whichever variant the editor has pinned.
export const blockDrop: BlockDropContract = {
  positionAt(editor, id, dragged, node, at) {
    const found = target(editor, id, dragged)
    return found && itemPosition(withComponents(editor.kit, editor.widgets), found.widget, undefined, found.item, node, at)
  },
  async drop(editor, id, dragged, node, position) {
    const found = target(editor, id, dragged)
    const kit = withComponents(editor.kit, editor.widgets)
    if (!found || (found.item.block && !fitsAt(kit, found.widget, node, position, found.item.block))) return
    const { widget, item } = found
    const source = 'from' in dragged && dragged.from.widget !== id ? widgetOf(editor, dragged.from.widget) : undefined
    if (source && 'from' in dragged) {
      const moved = moveAcross(source, widget, dragged.from.node, node, position)
      if (!moved) return
      await opened(editor, id)
      editor.apply(moved.to, { alongside: [moved.from] })
      editor.selectNode(moved.id)
      return
    }
    const { definition, id: added } = dropItem(kit, widget, undefined, item, node, position, undefined, editor.service('fieldHints'))
    await opened(editor, id)
    editor.apply(definition)
    editor.selectNode(added)
  },
}
