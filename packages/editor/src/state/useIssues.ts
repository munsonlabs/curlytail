import { computed } from 'vue'
import type { Ref } from 'vue'
import type { Definition, Kit, Problem } from '@curlytail/core'
import { shadowedWidgets, validateDefinition } from '@curlytail/core/editing'

const neverPicked = (by: Definition): Problem => ({
  severity: 'warning',
  message: `Never picked: “${by.name ?? by.id}” comes first and takes all the same data. Add a condition, or move this one earlier.`,
})

// A webview's parts (`kept`) are drawn by name, never matched to data: none is never picked, nor stands in another's way.
export function useIssues(
  kit: () => Kit,
  widgets: Ref<readonly Definition[]>,
  selected: Ref<Definition | undefined>,
  kept: () => Record<string, string> = () => ({}),
) {
  const shadowed = computed(() => shadowedWidgets(widgets.value.filter((widget) => !kept()[widget.id])))
  const issues = computed((): Problem[] => {
    if (!selected.value) return []
    const by = shadowed.value.get(selected.value.id)
    return [...(by ? [neverPicked(by)] : []), ...validateDefinition(kit(), selected.value, { definitions: widgets.value })]
  })
  return { shadowed, issues }
}
