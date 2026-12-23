import { computed } from 'vue'
import { withComponents } from '@curlytail/core/editing'
import { useEditor } from '@curlytail/editor'
import type { Edited } from '../types'

// The library's components are blocks too, so a part adds, fits and binds one as it does a kit's.
export function useEditing() {
  const editor = useEditor()
  const kit = computed(() => withComponents(editor.kit, editor.widgets))
  const fieldHints = () => editor.service('fieldHints')

  function applyAndSelect({ definition, id }: Edited) {
    if (definition !== editor.selected) editor.apply(definition)
    editor.selectNode(id)
  }

  return { editor, kit, fieldHints, applyAndSelect }
}
