import type { Host, PageEntry, StudioModule } from '@curlytail/editor/host'

export interface LibraryTab {
  id: string
  label: string
  icon: string
  to: { name: string; params: { library: string } }
  count?: number
  order: number
}

const pagesWith = (modules: readonly StudioModule[], key: 'tab' | 'menu', host: Host, library: string) =>
  modules
    .flatMap((module) => module.pages ?? [])
    .flatMap((page) => {
      const entry: PageEntry | undefined = page[key]
      return entry && (!entry.shows || entry.shows(host, library)) ? [{ page, entry }] : []
    })

export function libraryTabs(modules: readonly StudioModule[], host: Host, library: string): LibraryTab[] {
  return pagesWith(modules, 'tab', host, library)
    .map(({ page, entry }) => ({
      id: page.name,
      label: entry.label,
      icon: entry.icon,
      to: { name: page.name, params: { library } },
      count: entry.count?.(host, library) ?? 0,
      order: entry.order ?? 50,
    }))
    .toSorted((a, b) => a.order - b.order)
}

export const libraryMenu = (modules: readonly StudioModule[], host: Host, library: string) =>
  pagesWith(modules, 'menu', host, library).map(({ page, entry }) => ({
    label: entry.label,
    icon: entry.icon,
    to: { name: page.name, params: { library } },
  }))
