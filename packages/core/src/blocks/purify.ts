import { shallowRef } from 'vue'
import type { DOMPurify } from 'dompurify'
import { LINK_SCHEMES } from './builtin/shared'

// A link DOMPurify keeps in markup: relative, or on one of `LINK_SCHEMES`.
export const SAFE_LINK = new RegExp(`^(?:(?:${LINK_SCHEMES.join('|')}):|/|#)`, 'i')

const loaded = shallowRef<DOMPurify>()
let loading: Promise<DOMPurify> | undefined

// One that failed is forgotten, so the next to ask tries again.
export function loadPurify(): Promise<DOMPurify> {
  loading ??= import('dompurify').then(
    ({ default: factory }) => (loaded.value = factory),
    (error) => {
      loading = undefined
      throw error
    },
  )
  return loading
}

// Reactive: a computed that asked before it arrived asks again once it has. A load that fails draws nothing here.
export function purify(): DOMPurify | undefined {
  if (!loaded.value) loadPurify().catch(() => {})
  return loaded.value
}

// An instance of Curlytail's own, made once DOMPurify's in, so neither its hooks nor its settings reach the app's.
export function ownPurifier(setUp?: (cleaner: DOMPurify) => void): () => DOMPurify | undefined {
  let cleaner: DOMPurify | undefined
  return () => {
    if (cleaner) return cleaner
    const factory = purify()
    if (!factory) return undefined
    cleaner = factory()
    setUp?.(cleaner)
    return cleaner
  }
}
