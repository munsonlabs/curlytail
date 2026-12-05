import { useIsCurrentRoute } from '../../../../composables/useRouteLink'
import type { DashboardNavItem } from '../../../../types/dashboard'

/** Whether a nav item is where the page is (its `active`, or else its route), and whether any item under some is. */
export function useCurrentPlace() {
  const isCurrentRoute = useIsCurrentRoute()
  const isCurrent = (item: DashboardNavItem) => item.active ?? isCurrentRoute(item.to ?? item.href)
  const holdsCurrent = (items: DashboardNavItem[]): boolean => items.some((item) => isCurrent(item) || holdsCurrent(item.children ?? []))
  return { isCurrent, holdsCurrent }
}
