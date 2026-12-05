import { hasInjectionContext, inject, onMounted, onUnmounted, provide, ref, type InjectionKey } from 'vue'
import { DURATION_SLOW } from '../utils/durations'
import type { ScriptDocs } from '../types/docs'
import type { BaseToast, BaseToastInput, Toaster } from '../types/base'

const TOASTER: InjectionKey<Toaster> = Symbol('pegboard toaster')

/** A list of toasts of its own, as each `BaseApp` keeps one. */
export function createToaster(): Toaster {
  const toasts = ref<BaseToast[]>([])
  const limit = ref(5)
  let count = 0
  const nextId = () => `toast-${Date.now()}-${++count}`

  function add(toast: BaseToastInput): BaseToast {
    const added: BaseToast = { id: nextId(), open: true, ...toast }
    const others = toasts.value.filter((each) => each.id !== added.id)
    toasts.value = [...others, added].slice(-Math.max(limit.value, 0))
    return added
  }

  function update(id: string, toast: BaseToastInput) {
    toasts.value = toasts.value.map((each) => (each.id === id ? { ...each, ...toast, open: true } : each))
  }

  function remove(id: string) {
    toasts.value = toasts.value.map((each) => (each.id === id ? { ...each, open: false } : each))
    // Taken off the list once it has slid away.
    setTimeout(() => (toasts.value = toasts.value.filter((each) => each.id !== id)), DURATION_SLOW)
  }

  function clear() {
    toasts.value = []
  }

  return { toasts, limit, add, update, remove, clear }
}

// Where no `BaseApp` provides one (a script outside a component, a `BaseToaster` drawn on its own): the last `BaseApp`
// mounted in this browser's, or else one list for the page.
let mounted: Toaster | undefined
let shared: Toaster | undefined

/** Gives the components inside the caller (`BaseApp`) a toaster of their own, and returns it. */
export function provideToaster(): Toaster {
  const toaster = createToaster()
  provide(TOASTER, toaster)
  onMounted(() => (mounted = toaster))
  onUnmounted(() => {
    if (mounted === toaster) mounted = undefined
  })
  return toaster
}

/**
 * The toasts of the `BaseApp` it's called in: `add({ title, description, icon, color, duration, actions })` shows one
 * (the same `id` again replaces it), `update`, `remove` and `clear`. Its `BaseToaster` draws them.
 */
export function useToaster(): Toaster {
  const provided = hasInjectionContext() ? inject(TOASTER, undefined) : undefined
  return provided ?? mounted ?? (shared ??= createToaster())
}

export const docs: ScriptDocs = {
  useToaster: {
    howItWorks: [
      'Each `BaseApp` keeps a list of toasts of its own, and gives it to every component inside it: a store of its own, no library.',
      'Called outside a component (a script, a store), it’s the last `BaseApp` mounted’s; with no `BaseApp`, one list for the page, which a `BaseToaster` drawn on its own shows.',
      '`BaseToaster` draws them with Reka UI’s toasts: each closes itself after its `duration`, pauses while it’s hovered or focused, and is swiped away.',
      'Reka UI announces each one to a screen reader, and F8 moves the focus to them.',
    ],
  },
}
