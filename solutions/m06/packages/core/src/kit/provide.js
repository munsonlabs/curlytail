import { inject, provide } from 'vue'

const KIT = Symbol('curlytail-kit')
const CONTEXT = Symbol('curlytail-context')

/** Makes a kit, and the context its sources get, the default for every `<Widget>` below. */
export function provideKit(kit, context) {
  provide(KIT, kit)
  if (context !== undefined) provide(CONTEXT, context)
}

export const injectKit = () => inject(KIT, undefined)
export const injectContext = () => inject(CONTEXT, undefined)
