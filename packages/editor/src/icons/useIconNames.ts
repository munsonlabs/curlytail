import { shallowRef, watch } from 'vue'
import type { Kit } from '@curlytail/core'
import { iconNames } from '@curlytail/core/editing'

// None while they load, and for a set with no list (the kit's own, an address) or one that didn't load.
export function useIconNames(base: () => string | undefined, kit: () => Kit) {
  const known = shallowRef<ReadonlySet<string>>(new Set())
  watch(
    base,
    async (value) => {
      known.value = new Set()
      const list = await iconNames(value, kit())?.catch(() => undefined)
      if (list && base() === value) known.value = new Set(list)
    },
    { immediate: true },
  )
  return known
}
