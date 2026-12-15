import { inject, provide } from 'vue'
import type { InjectionKey } from 'vue'
import type { Kit } from '../types'

const KIT: InjectionKey<Kit> = Symbol('curlytail-kit')
const CONTEXT: InjectionKey<unknown> = Symbol('curlytail-context')

export function provideKit(kit: Kit, context?: unknown): void {
  provide(KIT, kit)
  if (context !== undefined) provide(CONTEXT, context)
}

export const injectKit = (): Kit | undefined => inject(KIT, undefined)

export const injectContext = (): unknown => inject(CONTEXT, undefined)
