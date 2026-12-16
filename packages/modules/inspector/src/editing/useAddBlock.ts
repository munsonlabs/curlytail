import { insertBlock } from '../model/drop'
import { useEditing } from './useEditing'

export function useAddBlock() {
  const { studio, kit, fieldHints, applyAndSelect } = useEditing()

  function addBlock(type: string, props?: Record<string, unknown>) {
    if (!studio.selected) return
    const added = insertBlock(kit.value, studio.selected, studio.node, type, props, fieldHints())
    if (added) applyAndSelect(added)
    else studio.notify(`A ${type} doesn’t go there: pick a part of the widget that takes it.`, 'error')
  }

  return { addBlock }
}
