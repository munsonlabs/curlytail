import { computed, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { ENTRIES, type Entry } from './catalogue'
import { GUIDES, type Guide } from './guides'

/** What a part's page shows instead of its sheet: `props`, one live instance its controls drive. */
export type PartView = 'props'

export interface Route {
  id: string
  view?: PartView
}

/**
 * The page in the address, a part or a guide, and a part's view: `#/number-field`, `#/number-field/props`,
 * `#/start-here`; `#/` (or nothing) for the front page.
 */
export function routeFromHash(hash: string): Route {
  const [id = '', view] = decodeURIComponent(hash.replace(/^#\/?/, '')).split('/')
  return view === 'props' ? { id, view } : { id }
}

export const hrefTo = (id = '', view?: PartView) => `#/${id}${id && view ? `/${view}` : ''}`

/**
 * The part or the guide the address names, or neither on the front page, and whether a part is in Props mode; back and
 * forward go between them.
 */
export function usePlaygroundRoute() {
  const route = ref(routeFromHash(location.hash))
  useEventListener(window, 'hashchange', () => (route.value = routeFromHash(location.hash)))
  const entry = computed<Entry | undefined>(() => ENTRIES.find((each) => each.id === route.value.id))
  const guide = computed<Guide | undefined>(() => GUIDES.find((each) => each.id === route.value.id))
  const go = (id = '', view?: PartView) => {
    if (id === route.value.id && view === route.value.view) return
    location.hash = hrefTo(id, view)
  }
  // A part without controls has no Props mode: its address shows its sheet.
  const propsMode = computed({
    get: () => route.value.view === 'props' && !!entry.value?.controls,
    set: (on: boolean) => go(route.value.id, on ? 'props' : undefined),
  })
  return { entry, guide, go, propsMode }
}
