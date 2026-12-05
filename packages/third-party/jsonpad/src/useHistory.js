import { computed, ref } from 'vue'

// A copy of the document as it was: JSON, as it is (Vue proxies, which structuredClone refuses, included).
const clone = (value) => JSON.parse(JSON.stringify(value))

/** Undo over whole documents. A `burst` (typing) records at most once per `settle` ms, so one undo takes it back. */
export function useHistory({ limit = 100, settle = 800 } = {}) {
  const past = ref([])
  const future = ref([])
  let last = 0

  function record(before, { burst = false } = {}) {
    const now = Date.now()
    if (burst && now - last < settle) return void (last = now)
    last = now
    past.value = [...past.value.slice(1 - limit), clone(before)]
    future.value = []
  }
  function undo(current) {
    const previous = past.value.at(-1)
    if (!previous) return undefined
    past.value = past.value.slice(0, -1)
    future.value = [...future.value, clone(current)]
    last = 0
    return previous
  }
  function redo(current) {
    const following = future.value.at(-1)
    if (!following) return undefined
    future.value = future.value.slice(0, -1)
    past.value = [...past.value, clone(current)]
    last = 0
    return following
  }
  function clear() {
    past.value = []
    future.value = []
    last = 0
  }
  return { record, undo, redo, clear, canUndo: computed(() => past.value.length > 0), canRedo: computed(() => future.value.length > 0) }
}
