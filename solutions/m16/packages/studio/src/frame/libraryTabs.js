/** A library's tabs: its overview, its widgets, then each module page that asks for a tab, at that library. */
export function libraryTabs(modules, library) {
  const own = [
    { label: 'Overview', to: { name: 'dashboard', params: { library } } },
    { label: 'Widgets', to: { name: 'edit', params: { library } } },
  ]
  const pages = modules.flatMap((module) => module.pages ?? []).filter((page) => page.tab)
  return [...own, ...pages.map((page) => ({ label: page.tab.label, to: { name: page.name, params: { library } } }))]
}
