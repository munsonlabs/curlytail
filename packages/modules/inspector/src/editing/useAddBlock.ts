import { insertBlock } from '../model/drop'
import { useEditing } from './useEditing'

export function useAddBlock() {
  const { editor, kit, fieldHints, applyAndSelect } = useEditing()

  function addBlock(type: string, props?: Record<string, unknown>) {
    if (!editor.selected) return
    const added = insertBlock(kit.value, editor.selected, editor.node, type, props, fieldHints())
    if (added) applyAndSelect(added)
    else editor.notify(`A ${type} doesn’t go there: pick a part of the widget that takes it.`, 'error')
  }

  return { addBlock }
}
