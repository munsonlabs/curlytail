import { computed } from 'vue'
import { withComponents } from '@curlytail/core/editing'
import { useStudio } from '@curlytail/editor'
import type { Edited, FieldHints } from '../types'

// The library's components are blocks too, so a part adds, fits and binds one as it does a kit's.
export function useEditing() {
  const studio = useStudio()
  const kit = computed(() => withComponents(studio.kit, studio.widgets))
  const fieldHints = () => studio.service('fieldHints') as FieldHints | undefined

  function applyAndSelect({ definition, id }: Edited) {
    if (definition !== studio.selected) studio.apply(definition)
    studio.selectNode(id)
  }

  return { studio, kit, fieldHints, applyAndSelect }
}
