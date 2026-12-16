import { type InjectionKey, type Ref, inject, provide } from 'vue'

const PAGE_ACTIONS: InjectionKey<Ref<HTMLElement | null>> = Symbol('curlytail-page-actions')

export const providePageActions = (target: Ref<HTMLElement | null>) => provide(PAGE_ACTIONS, target)

export const usePageActions = () => inject(PAGE_ACTIONS, undefined)
