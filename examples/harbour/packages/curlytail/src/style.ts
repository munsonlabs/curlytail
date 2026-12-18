import { inject } from 'vue'
import type { InjectionKey } from 'vue'
import type { HeraldStyle } from './types'

export const HERALD_STYLE: InjectionKey<HeraldStyle> = Symbol('herald-curlytail')

export function useHeraldStyle(): HeraldStyle {
  const style = inject(HERALD_STYLE)
  if (!style) throw new Error('[harbour-curlytail] Its containers draw in an app that uses it: app.use(heraldCurlytail, { bridge }).')
  return style
}

// A reader never sees what's for whoever's trying the page: a development build, or a page opened with ?preview.
export const tryingIt = (search = globalThis.location?.search ?? '', development = !!import.meta.env.DEV) =>
  development || new URLSearchParams(search).has('preview')
