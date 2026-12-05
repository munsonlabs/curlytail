import type { DashboardNavItem } from '../../../../types/dashboard'

/** How many tabs a phone's bar has room for, More among them when there's more. */
export const TAB_LIMIT = 5

const isPlace = (item: DashboardNavItem) => item.type !== 'label'
const isTab = (item: DashboardNavItem) => isPlace(item) && !item.children?.length

/** A heading with nothing under it before the next heading, or the end, goes. */
const withoutBareHeadings = (items: DashboardNavItem[]) =>
  items.filter((item, index) => isPlace(item) || (items[index + 1] !== undefined && isPlace(items[index + 1])))

/**
 * A sidebar's items as a phone's bar of tabs: each place with no children, in order, while they fit; what doesn't (a
 * group, the places past the fourth) is in More, under its headings. With more to show (a sidebar's head or foot),
 * there's always a More.
 */
export function splitTabs(items: DashboardNavItem[], moreToShow: boolean) {
  const places = items.filter(isPlace)
  const allFit = !moreToShow && places.length <= TAB_LIMIT && places.every(isTab)
  const tabs = allFit ? places : places.filter(isTab).slice(0, TAB_LIMIT - 1)
  const more = withoutBareHeadings(items.filter((item) => !tabs.includes(item)))
  return { tabs, more }
}
