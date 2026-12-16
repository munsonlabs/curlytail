import { shallowRef } from 'vue'
import type { DOMPurify } from 'dompurify'

const loaded = shallowRef<DOMPurify>()
let loading: Promise<DOMPurify> | undefined

export function loadPurify(): Promise<DOMPurify> {
  loading ??= import('dompurify').then(({ default: factory }) => (loaded.value = factory))
  return loading
}

// Reactive: a computed that asked before it arrived asks again once it has.
export function purify(): DOMPurify | undefined {
  if (!loaded.value) void loadPurify()
  return loaded.value
}
