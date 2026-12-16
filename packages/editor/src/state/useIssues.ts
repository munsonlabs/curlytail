import { computed } from 'vue'
import type { Ref } from 'vue'
import type { Definition, Kit, Problem } from '@curlytail/core'
import { shadowedWidgets, validateDefinition, withComponents } from '@curlytail/core/editing'

const neverPicked = (by: Definition): Problem => ({
  severity: 'warning',
  message: `Never picked: “${by.name ?? by.id}” comes first and takes all the same data. Add a condition, or move this one earlier.`,
})

export function useIssues(kit: () => Kit, widgets: Ref<readonly Definition[]>, selected: Ref<Definition | undefined>) {
  const shadowed = computed(() => shadowedWidgets(widgets.value))
  const issues = computed((): Problem[] => {
    if (!selected.value) return []
    const by = shadowed.value.get(selected.value.id)
    return [...(by ? [neverPicked(by)] : []), ...validateDefinition(withComponents(kit(), widgets.value), selected.value)]
  })
  return { shadowed, issues }
}
