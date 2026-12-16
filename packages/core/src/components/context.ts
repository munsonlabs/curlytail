import { inject, provide } from 'vue'
import type { InjectionKey, VNode } from 'vue'

export interface ComponentContext {
  chain: string[]
  slot: (name: string) => VNode[] | undefined
  outer: ComponentContext | undefined
}

const COMPONENT: InjectionKey<ComponentContext | undefined> = Symbol('curlytail-component')

export const provideComponent = (context: ComponentContext | undefined): void => provide(COMPONENT, context)

export const injectComponent = (): ComponentContext | undefined => inject(COMPONENT, undefined)
