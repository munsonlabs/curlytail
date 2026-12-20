import { toRaw, watch } from 'vue'
import type { EffectScope } from 'vue'
import type { Handle } from '../types'

// Nothing of this page's Vue in it, as what reads it may be made with anything.
function plain(value: unknown): unknown {
  const raw = toRaw(value)
  if (Array.isArray(raw)) return raw.map(plain)
  if (raw && Object.getPrototypeOf(raw) === Object.prototype) return Object.fromEntries(Object.entries(raw).map(([key, each]) => [key, plain(each)]))
  return raw
}

interface HandleWith {
  scope: EffectScope
  read: (path: string) => unknown
  run: (action: string, carried: { value?: unknown }) => void
}

export const createHandle = ({ scope, read, run }: HandleWith): Handle =>
  Object.freeze({
    get: (path: string) => plain(read(path)),
    subscribe(path: string, listener: (value: unknown) => void) {
      const stop = scope.run(() => watch(() => plain(read(path)), listener, { immediate: true }))
      return () => stop?.()
    },
    do(action: string, value?: unknown) {
      if (typeof read(action) === 'function') run(action, value === undefined ? {} : { value })
    },
  })
