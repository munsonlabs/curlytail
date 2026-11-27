import { inject, provide } from 'vue'

const KIT = Symbol('tanukit-kit')
const CONTEXT = Symbol('tanukit-context')

/** Makes a kit, and the context its sources get, the default for every `<Widget>` below. */
export function provideKit(kit, context) {
  provide(KIT, kit)
  if (context !== undefined) provide(CONTEXT, context)
}

export const injectKit = () => inject(KIT, undefined)
export const injectContext = () => inject(CONTEXT, undefined)
