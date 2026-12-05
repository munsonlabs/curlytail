import { ref, watch, type WatchSource } from 'vue'

/**
 * Names waiting on a choice: a field switched to another kind before its value's picked, say. Emptied whenever
 * `source` changes (something else selected).
 */
export function usePending(source: WatchSource) {
  const names = ref(new Set<string>())
  watch(source, () => (names.value = new Set()))
  return {
    has: (name: string) => names.value.has(name),
    add: (name: string) => (names.value = new Set([...names.value, name])),
    remove(name: string) {
      const next = new Set(names.value)
      next.delete(name)
      names.value = next
    },
  }
}
