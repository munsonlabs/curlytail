import { computed, getCurrentInstance, toValue, type MaybeRefOrGetter, type Ref } from 'vue'
import type { BaseLinkTo } from '../types/base'

interface RouteRecord {
  path?: string
  aliasOf?: RouteRecord
}

interface Route {
  href: string
  params: Record<string, unknown>
  matched: RouteRecord[]
}

interface Router {
  resolve: (to: BaseLinkTo) => Route
  push: (to: BaseLinkTo) => unknown
  currentRoute: Ref<Route>
}

const ANOTHER_SITE = /^([a-z][a-z\d+.-]*:|\/\/)/i

/** Whether a click on `link` is the router's to follow, as vue-router's own `RouterLink` decides. */
export function routerFollows(event: MouseEvent, link = event.currentTarget as Element | null) {
  if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return false
  if (event.button !== undefined && event.button !== 0) return false
  const target = link?.getAttribute('target')
  return !target || !/\b_blank\b/i.test(target)
}

const sameRecord = (one: RouteRecord) => (other: RouteRecord) => other === one || other.aliasOf === one || other === one.aliasOf
const pathOf = (record: RouteRecord | undefined) => (record?.aliasOf ?? record)?.path

// A link to a section's first page (a child at its parent's path) is on for every page in the section.
function recordLinked(current: Route, route: Route) {
  const record = route.matched.at(-1)
  const parent = route.matched.at(-2)
  if (!record || current.matched.some(sameRecord(record))) return record
  const sectionsFirst = parent && pathOf(record) === pathOf(parent) && pathOf(current.matched.at(-1)) !== pathOf(parent)
  return sectionsFirst ? parent : record
}

/** Whether the page is on a route or one inside it, its params as the route's: vue-router's `isActive`. */
function isOn(current: Route, route: Route) {
  const record = recordLinked(current, route)
  if (!record) return false
  const onRecord = current.matched.some(sameRecord(record))
  return onRecord && Object.entries(route.params).every(([name, value]) => String(current.params[name]) === String(value))
}

const isAnotherSite = (to: BaseLinkTo | undefined) => typeof to === 'string' && ANOTHER_SITE.test(to)

/**
 * Whether the page is at a link's `to`, asked of the app's vue-router: never without one, nor for another site's
 * address. Read in a computed or a template, it follows the route.
 */
export function useIsCurrentRoute() {
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as Router | undefined
  return (to: BaseLinkTo | undefined) => !!router && to !== undefined && !isAnotherSite(to) && isOn(router.currentRoute.value, router.resolve(to))
}

/**
 * Where a link to `to` goes, what clicking it does, and whether the page is there:
 * through the app's vue-router when there is one and `to` is on this site, or as a plain address otherwise. Another
 * site's address, or one opened elsewhere, gets `rel="noopener noreferrer"`.
 */
export function useRouteLink(to: MaybeRefOrGetter<BaseLinkTo | undefined>, target: MaybeRefOrGetter<string | undefined>) {
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as Router | undefined
  const isCurrentRoute = useIsCurrentRoute()
  const onAnotherSite = computed(() => isAnotherSite(toValue(to)))
  const routed = computed(() => !!router && toValue(to) !== undefined && !onAnotherSite.value)

  const href = computed(() => {
    const where = toValue(to)
    if (where === undefined) return undefined
    if (routed.value) return router!.resolve(where).href
    return typeof where === 'string' ? where : undefined
  })
  const rel = computed(() => {
    const opensElsewhere = !!toValue(target) && toValue(target) !== '_self'
    return onAnotherSite.value || opensElsewhere ? 'noopener noreferrer' : undefined
  })

  const active = computed(() => isCurrentRoute(toValue(to)))

  function navigate(event: MouseEvent) {
    if (!routed.value || !routerFollows(event)) return
    event.preventDefault()
    router!.push(toValue(to)!)
  }

  return { href, rel, active, navigate }
}
