import { defineAsyncComponent, type Component } from 'vue'

const TEXTS = import.meta.glob<string>('../guides/*.md', { query: '?raw', import: 'default' })
const READMES = import.meta.glob<string>('../../src/features/*/README.md', { query: '?raw', import: 'default' })
const EXAMPLES = import.meta.glob<Component>('../guides/*/*.vue', { import: 'default' })
const EXAMPLE_SOURCES = import.meta.glob<string>('../guides/*/*.vue', { query: '?raw', import: 'default' })

/** Where a guide's words come from: one written for the playground, or a feature's own README. */
type GuideKind = 'guide' | 'recipe' | 'feature'

/**
 * A page of the playground's Guides: its words are markdown, in `guides/<id>.md` or a feature's `README.md`, and the
 * examples it draws live are the `.vue` files in `guides/<id>/`, each shown with its whole source.
 */
const guide = (id: string, kind: GuideKind, name: string, description: string, icon: string, text: () => Promise<string>) => ({
  id,
  kind,
  name,
  description,
  icon,
  text,
})

export type Guide = ReturnType<typeof guide>

const written = (id: string) => TEXTS[`../guides/${id}.md`]
const readme = (feature: string) => READMES[`../../src/features/${feature}/README.md`]

export const GUIDES: Guide[] = [
  guide(
    'start-here',
    'guide',
    'Start here',
    'From nothing to a working app: installing it, the stylesheet and `BaseApp`, a first part, icons, theming, light and dark, phones and TypeScript.',
    'i-lucide-rocket',
    written('start-here'),
  ),
  guide(
    'editor-recipe',
    'recipe',
    'Recipe: an editor',
    'A toolbar over a canvas, an inspector for what’s selected, and panels you dock where you like.',
    'i-lucide-pen-tool',
    written('editor-recipe'),
  ),
  guide(
    'dashboard-recipe',
    'recipe',
    'Recipe: a dashboard',
    'The dashboard’s frame, a row of numbers, a chart and a table.',
    'i-lucide-layout-dashboard',
    written('dashboard-recipe'),
  ),
  guide(
    'settings-recipe',
    'recipe',
    'Recipe: a settings page',
    'Cards of settings, each field labelled beside it, saved with a toast.',
    'i-lucide-settings',
    written('settings-recipe'),
  ),
  guide(
    'docks-guide',
    'feature',
    'Docks, in depth',
    'How dockable panels are laid out, moved and remembered.',
    'i-lucide-panels-left-right',
    readme('docks'),
  ),
  guide(
    'drag-guide',
    'feature',
    'Drag, in depth',
    'Drag and drop: what’s dragged, where it lands, and the parts for it.',
    'i-lucide-move',
    readme('drag'),
  ),
  guide(
    'tree-guide',
    'feature',
    'Layer tree, in depth',
    'A tree of layers, the functions that move them, and breadcrumbs.',
    'i-lucide-list-tree',
    readme('tree'),
  ),
  guide(
    'devices-guide',
    'feature',
    'Devices, in depth',
    'A page on a phone or a tablet, and a grip that resizes it.',
    'i-lucide-smartphone',
    readme('devices'),
  ),
  guide(
    'tour-guide',
    'feature',
    'Tour, in depth',
    'Its steps, what each one sets up before it’s shown, and the card that walks through them.',
    'i-lucide-sparkles',
    readme('tour'),
  ),
  guide(
    'json-guide',
    'feature',
    'JSON editor, in depth',
    'The editor, its issues underlined where they are, and the document behind it, edited two ways with one undo.',
    'i-lucide-braces',
    readme('json'),
  ),
]

/** A guide's example, `Toolbar.vue` in `guides/<guide>/`: the component, loaded when it's drawn, and its source. */
export function exampleOf(guideId: string, file: string) {
  const path = `../guides/${guideId}/${file}`
  const component = EXAMPLES[path]
  if (!component) throw new Error(`[pegboard] The guide “${guideId}” has no example ${file}.`)
  return { component: defineAsyncComponent(component), source: EXAMPLE_SOURCES[path] }
}

/**
 * Where a link in a guide goes in the playground: another page's address as it is (`#/dashboard-recipe`), a feature's
 * README by its guide (`../drag` is `#/drag-guide`), any other address on the web as it is; a file in the package has
 * no page, so it's not a link.
 */
export function playgroundLink(href: string): string | undefined {
  if (href.startsWith('#/') || /^https?:\/\//.test(href)) return href
  const feature = href.match(/^\.\.\/(\w+)\/?(README\.md)?$/)?.[1]
  return GUIDES.some((each) => each.id === `${feature}-guide`) ? `#/${feature}-guide` : undefined
}
