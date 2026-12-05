import { computed, inject, provide, ref, shallowRef, type ComputedRef, type InjectionKey, type Ref, type ShallowRef } from 'vue'
import { useNarrowScreen } from '../../../../composables/useNarrowScreen'
import type { DashboardVariant } from '../../../../types/dashboard'

/** What a sidebar tells the rest of its dashboard: whether it folds, and whether it's folded now. */
export interface DashboardSidebarState {
  collapsible: ComputedRef<boolean>
  forced: ComputedRef<boolean>
  collapsed: Ref<boolean>
}

/** What a `DashboardGroup` shares with the parts inside it. */
export interface DashboardContext {
  narrow: Readonly<Ref<boolean>>
  variant: Readonly<Ref<DashboardVariant>>
  keep: <Value>(name: string, fallback: Value) => Ref<Value>
  sidebar: ShallowRef<DashboardSidebarState | undefined>
  tabs: Ref<boolean>
  topBar: Ref<boolean>
}

const DASHBOARD: InjectionKey<DashboardContext> = Symbol('pegboard dashboard')
const RAIL: InjectionKey<ComputedRef<boolean>> = Symbol('pegboard dashboard rail')
const PANEL: InjectionKey<true> = Symbol('pegboard dashboard panel')
const NAVBAR: InjectionKey<true> = Symbol('pegboard dashboard navbar')

export const provideDashboard = (context: DashboardContext) => provide(DASHBOARD, context)

/** The group a part is in, or, outside one, the window's width and nothing remembered. */
export function useDashboard(): DashboardContext {
  return (
    inject(DASHBOARD, undefined) ?? {
      narrow: useNarrowScreen(),
      variant: computed(() => 'flush'),
      keep: (_name, fallback) => ref(fallback) as Ref<typeof fallback>,
      sidebar: shallowRef(),
      tabs: ref(false),
      topBar: ref(false),
    }
  )
}

/** Whether the sidebar a nav is in draws as its icon rail. */
export const provideRail = (rail: ComputedRef<boolean>) => provide(RAIL, rail)
export const useRail = () =>
  inject(
    RAIL,
    computed(() => false),
  )

/** Whether a navbar is a panel's head, or the group's top bar. */
export const providePanel = () => provide(PANEL, true)
export const useInPanel = () => inject(PANEL, false)

/** Whether someone's `UserItem` is in a navbar, its avatar alone, its menu opening under it. */
export const provideNavbar = () => provide(NAVBAR, true)
export const useInNavbar = () => inject(NAVBAR, false)
