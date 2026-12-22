import { computed, ref } from 'vue'
import type { Ref } from 'vue'
import type { History, JsonDocument, RecordOptions, UseHistoryOptions } from '../../../types/json'

// A copy of the document as it was: JSON, as it is (Vue proxies, which structuredClone refuses, included).
const clone = <Document>(value: Document): Document => JSON.parse(JSON.stringify(value))

/** Undo over whole documents. A `burst` (typing) records at most once per `settle` ms, so one undo takes it back. */
export function useHistory<Document = JsonDocument>({ limit = 100, settle = 800 }: UseHistoryOptions = {}): History<Document> {
  const past: Ref<Document[]> = ref([])
  const future: Ref<Document[]> = ref([])
  let lastRecordedAt = 0

  function record(before: Document, { burst = false }: RecordOptions = {}) {
    const now = Date.now()
    const stillInBurst = burst && now - lastRecordedAt < settle
    lastRecordedAt = now
    if (stillInBurst) return
    past.value = [...past.value.slice(1 - limit), clone(before)]
    future.value = []
  }
  function undo(current: Document) {
    const previous = past.value.at(-1)
    if (!previous) return undefined
    past.value = past.value.slice(0, -1)
    future.value = [...future.value, clone(current)]
    lastRecordedAt = 0
    return previous
  }
  function redo(current: Document) {
    const following = future.value.at(-1)
    if (!following) return undefined
    future.value = future.value.slice(0, -1)
    past.value = [...past.value, clone(current)]
    lastRecordedAt = 0
    return following
  }
  function clear() {
    past.value = []
    future.value = []
    lastRecordedAt = 0
  }

  const canUndo = computed(() => past.value.length > 0)
  const canRedo = computed(() => future.value.length > 0)
  return { record, undo, redo, clear, canUndo, canRedo }
}
