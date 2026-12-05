import { computed, inject, provide, type InjectionKey, type Ref } from 'vue'

const PORTAL_TARGET: InjectionKey<Readonly<Ref<HTMLElement | null>>> = Symbol('pegboard portal target')

export const providePortalTarget = (target: Readonly<Ref<HTMLElement | null>>) => provide(PORTAL_TARGET, target)

/**
 * Where a base part's popover, menu, tooltip, dialog, drawer or toasts open: inside `BaseApp`'s root, where its reset
 * reaches them; an app's own overlay given it (a Reka UI portal's `to`) opens beside them. Outside a `BaseApp` it's
 * `undefined`, and Reka UI opens them where its `ConfigProvider` says, or in `body`.
 */
export function usePortalTarget() {
  const target = inject(PORTAL_TARGET, null)
  return computed(() => target?.value ?? undefined)
}
