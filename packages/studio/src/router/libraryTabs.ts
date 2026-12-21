import type { Host, PageEntry, StudioModule } from '@curlytail/editor/host'
import { PATHS } from '@curlytail/sdk/api'

export interface LibraryTab {
  id: string
  label: string
  icon: string
  to: { name: string; params: { library?: string } }
  count?: number
  order: number
}

const tabTo = (name: string, library?: string) => ({ name, params: library ? { library } : {} })

export const studioTabs = (libraryCount: number): LibraryTab[] => [
  { id: 'home', label: 'Libraries', icon: 'i-lucide-library', to: tabTo('home'), count: libraryCount, order: 10 },
  { id: 'settings', label: 'Settings', icon: 'i-lucide-settings', to: tabTo('settings'), order: 20 },
]

// Where there are roles, a library's publishers share it from its Settings.
export const sharedBy = (host: Host, library: string) => host.access.me.value.roles && host.access.canCall(`PUT ${PATHS.access}`, library)

// A library that's part of another has that library's settings, and its samples come with its app.
const partOfAnother = (host: Host, library: string) => !!host.workspaceFor(library)?.owner
const hasSettings = (host: Host, library: string) =>
  !partOfAnother(host, library) && (sharedBy(host, library) || host.partsAt('library-settings').length > 0)

const pagesWith = (modules: readonly StudioModule[], key: 'tab' | 'menu', host: Host, library: string) =>
  modules
    .flatMap((module) => module.pages ?? [])
    .flatMap((page) => {
      const entry: PageEntry | undefined = page[key]
      return entry && (!entry.shows || entry.shows(host, library)) ? [{ page, entry }] : []
    })

export function libraryTabs(modules: readonly StudioModule[], host: Host, library: string): LibraryTab[] {
  const own: LibraryTab[] = [
    { id: 'overview', label: 'Widgets', icon: 'i-lucide-layout-grid', to: tabTo('overview', library), order: 10 },
    { id: 'theme', label: 'Theme', icon: 'i-lucide-palette', to: tabTo('theme', library), order: 20 },
    ...(hasSettings(host, library)
      ? [{ id: 'library-settings', label: 'Settings', icon: 'i-lucide-settings', to: tabTo('library-settings', library), order: 90 }]
      : []),
  ]
  const fromModules = pagesWith(modules, 'tab', host, library).map(({ page, entry }) => ({
    id: page.name,
    label: entry.label,
    icon: entry.icon,
    to: tabTo(page.name, library),
    count: entry.count?.(host, library) ?? 0,
    order: entry.order ?? 50,
  }))
  return [...own, ...fromModules].toSorted((a, b) => a.order - b.order)
}

export const libraryMenu = (modules: readonly StudioModule[], host: Host, library: string) => [
  ...(partOfAnother(host, library) ? [] : [{ label: 'Samples', icon: 'i-lucide-files', to: tabTo('samples', library) }]),
  ...pagesWith(modules, 'menu', host, library).map(({ page, entry }) => ({ label: entry.label, icon: entry.icon, to: tabTo(page.name, library) })),
]
