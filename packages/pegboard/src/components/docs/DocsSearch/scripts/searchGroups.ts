import type { PaletteGroup, PaletteItem } from '../../../overlays/CommandPalette/scripts/CommandPalette.types'
import type { DocsSearchItem } from '../../../../types/docsSite'

/**
 * The palette's groups for a docs site's index, a group for each section in the order they're first met: its pages
 * first, each by its title, then its headings, each by its words with its page's title after them, so a palette with
 * nothing typed yet lists pages. Picking one goes to it.
 */
export function searchGroups(items: DocsSearchItem[], goTo: (to: string) => void): PaletteGroup[] {
  const sections = new Map<string, { pages: PaletteItem[]; headings: PaletteItem[] }>()
  for (const item of items) {
    const section = item.section ?? ''
    if (!sections.has(section)) sections.set(section, { pages: [], headings: [] })
    const { pages, headings } = sections.get(section)!
    const list = item.page ? headings : pages
    list.push({
      label: item.title,
      suffix: item.page,
      description: item.description,
      icon: item.icon ?? (item.page ? 'i-lucide-hash' : 'i-lucide-file-text'),
      onSelect: () => goTo(item.to),
    })
  }
  return [...sections].map(([section, { pages, headings }]) => ({
    id: section || 'pages',
    label: section || undefined,
    items: [...pages, ...headings],
  }))
}
