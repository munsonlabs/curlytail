import { nextTick } from 'vue'
import type { Definition } from '@curlytail/core'
import { isComponent, withComponents } from '@curlytail/core/editing'
import type { Editor } from '@curlytail/editor'
import type { BlockDropContract, DraggedBlock } from '@curlytail/editor/host'
import { dropItem, itemPosition } from '../model/drop'

// A block that would draw the widget it's dropped into (a component into itself, a Widget block of itself), and a Slot
// outside a component, go nowhere: what Insert leaves out for the widget open, for any widget.
const refused = (widget: Definition, { block, props }: DraggedBlock) =>
  block === widget.id || props?.widget === widget.id || (block === 'Slot' && !isComponent(widget))

const widgetOf = (editor: Editor, id: string) => editor.widgets.find((widget) => widget.id === id)

// Into the widget's base, as a block always goes, whichever variant the editor has pinned.
export const blockDrop: BlockDropContract = {
  positionAt(editor, id, dragged, node, at) {
    const widget = widgetOf(editor, id)
    if (!widget || refused(widget, dragged)) return undefined
    return itemPosition(withComponents(editor.kit, editor.widgets), widget, undefined, dragged, node, at)
  },
  async drop(editor, id, dragged, node, position) {
    const widget = widgetOf(editor, id)
    if (!widget || refused(widget, dragged)) return
    const kit = withComponents(editor.kit, editor.widgets)
    const { definition, id: added } = dropItem(kit, widget, undefined, dragged, node, position, undefined, editor.service('fieldHints'))
    if (editor.selectedId !== id) {
      editor.select(id)
      await nextTick()
    }
    editor.apply(definition)
    editor.selectNode(added)
  },
}
