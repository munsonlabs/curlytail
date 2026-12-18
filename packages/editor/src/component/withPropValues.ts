import { computed } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { isComponent } from '@curlytail/core/editing'

// What a component drawn on its own reads as its props: each one's default, its example over that.
export function propValues(component: Definition): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(component.props ?? {}).flatMap(([name, declared]) => {
      const value = declared.example ?? declared.default
      return value === undefined ? [] : [[name, value]]
    }),
  )
}

// A component on its own drawn as a use giving it its examples would draw it: they're what `props.<name>` reads, and
// pick its variants. Read as it changes, as the widget keeps the source it first made.
export function withPropValues(kit: Kit, definition: () => Definition | undefined): Kit {
  const drawn = definition()
  if (!drawn || !isComponent(drawn)) return kit
  const values = computed(() => {
    const now = definition()
    return now ? propValues(now) : {}
  })
  return { ...kit, sources: { ...kit.sources, props: { id: 'props', setup: () => values } } }
}
