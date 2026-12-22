import { computed, ref } from 'vue'
import type { Ref } from 'vue'
import type { DocumentHistory, JsonDocument } from '../../../types/json'

const MOST_STEPS = 100
const BURST_MS = 800

// A copy of the document as it was: JSON, as it is (Vue proxies, which structuredClone refuses, included).
const clone = <Document>(value: Document): Document => JSON.parse(JSON.stringify(value))

/**
 * Undo over whole documents, the last `MOST_STEPS` kept. A `burst` (typing) records at most once per `BURST_MS`, so one
 * undo takes it back.
 */
export function documentHistory<Document = JsonDocument>(): DocumentHistory<Document> {
  const past: Ref<Document[]> = ref([])
  const future: Ref<Document[]> = ref([])
  let lastRecordedAt = 0

  function record(before: Document, { burst = false }: { burst?: boolean } = {}) {
    const now = Date.now()
    const stillInBurst = burst && now - lastRecordedAt < BURST_MS
    lastRecordedAt = now
    if (stillInBurst) return
    past.value = [...past.value, clone(before)].slice(-MOST_STEPS)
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
