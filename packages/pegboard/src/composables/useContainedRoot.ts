import { hasInjectionContext, inject, provide, type InjectionKey, type Ref } from 'vue'

const CONTAINED_ROOT: InjectionKey<Readonly<Ref<HTMLElement | null>>> = Symbol('pegboard contained root')

export const provideContainedRoot = (root: Readonly<Ref<HTMLElement | null>>) => provide(CONTAINED_ROOT, root)

/** A `contained` `BaseApp`'s root, which keeps its scheme and hears its keys; `undefined` in any other. */
export const useContainedRoot = () => (hasInjectionContext() ? inject(CONTAINED_ROOT, undefined) : undefined)

/** Whether `event` happened inside `root`, a `contained` `BaseApp`'s, or anywhere when there's none. */
export function heardWithin(root: Readonly<Ref<HTMLElement | null>> | undefined, event: Event): boolean {
  const element = root?.value
  return !element || (event.target instanceof Node && element.contains(event.target))
}
