import { watch } from 'vue'
import { definePlugin, lazy } from '@curlytail/editor'
import type { Studio, StudioPlugin } from '@curlytail/editor'
import type { PaletteGroup, ShortcutGroup } from '@curlytail/pegboard'
import { withComponents } from '@curlytail/core/editing'
import { addableBlocks, iconFor, labelFor } from './model/blocks'
import { insertBlock } from './model/drop'
import { placeFor } from './model/nodes'
import { nodesIn } from './model/order'
import { checkFieldHints } from './model/fieldHints'
import './inspectorIcons'
import { tour } from './tour'
import type { FieldHints } from './types'

const CanvasDrop = lazy(() => import('./canvas/CanvasDrop.vue'))
const CanvasEditing = lazy(() => import('./canvas/CanvasEditing.vue'))
const DesignPanel = lazy(() => import('./design/DesignPanel.vue'))
const StateOnCanvas = lazy(() => import('./canvas/StateOnCanvas.vue'))
const InsertTab = lazy(() => import('./insert/InsertTab.vue'))
const LayersActions = lazy(() => import('./layers/LayersActions.vue'))
const LayersTab = lazy(() => import('./layers/LayersTab.vue'))

const SHORTCUTS: ShortcutGroup[] = [
  {
    label: 'Editing',
    items: [
      { keys: ['meta', 'd'], label: 'Duplicate what’s selected' },
      { keys: ['backspace'], label: 'Delete it, or hide it in a variant' },
      { keys: ['meta', 'arrowup'], label: 'Move it up among its siblings' },
      { keys: ['escape'], label: 'Select nothing' },
      { keys: ['right-click'], label: 'What can be done with an element' },
    ],
  },
]

// Every element to select, and, in the base, every block that goes by what's selected.
function commands(studio: Studio, fieldHints: FieldHints | undefined): PaletteGroup[] {
  const widget = studio.selected
  if (!widget) return []
  const kit = withComponents(studio.kit, studio.widgets)
  const select = (id: string) => {
    studio.pointer = 'select'
    studio.selectNode(id)
  }
  const add = (type: string) => {
    const added = studio.selected && insertBlock(kit, studio.selected, studio.node, type, undefined, fieldHints)
    if (!added) return
    studio.apply(added.definition)
    studio.selectNode(added.id)
  }
  const elements: PaletteGroup = {
    id: 'elements',
    label: 'Elements',
    items: nodesIn(widget.root).map(({ node, depth }) => ({
      label: `${'· '.repeat(depth)}${labelFor(node.type, kit)}`,
      suffix: `#${node.id}`,
      icon: iconFor(node.type, kit),
      onSelect: () => select(node.id),
    })),
  }
  if (studio.pinned) return [elements]
  const blocks = addableBlocks(kit, widget).filter(({ type }) => placeFor(kit, widget, studio.node, type))
  return [
    elements,
    {
      id: 'add',
      label: studio.node ? `Add by #${studio.node}` : 'Add a block',
      items: blocks.map(({ type, label, icon }) => ({ label, icon, onSelect: () => add(type) })),
    },
  ]
}

export interface VisualEditingOptions {
  fieldHints?: FieldHints
}

export function visualEditing({ fieldHints }: VisualEditingOptions = {}): StudioPlugin {
  return definePlugin({
    name: 'inspector',
    provides: { fieldHints: checkFieldHints(fieldHints) },
    panels: [
      {
        id: 'layers',
        label: 'Layers',
        icon: 'i-lucide-layers',
        side: 'start',
        key: 'l',
        fit: true,
        open: true,
        width: '14.5rem',
        component: LayersTab,
        actions: LayersActions,
      },
      { id: 'insert', label: 'Insert', icon: 'i-lucide-square-plus', side: 'start', key: 'i', component: InsertTab },
      // Beside what's selected, where the eye already is; its head docks it.
      {
        id: 'design',
        label: 'Design',
        icon: 'i-lucide-pencil-ruler',
        side: 'end',
        key: 'd',
        fit: true,
        float: true,
        width: '17rem',
        head: false,
        component: DesignPanel,
      },
    ],
    overlays: [CanvasDrop, StateOnCanvas, CanvasEditing],
    commands: (studio) => commands(studio, fieldHints),
    shortcuts: SHORTCUTS,
    tour,
    setup(studio) {
      // Design edits what Props would, and more, so it takes Props' place while the studio has it.
      if (studio.shown('props')) studio.togglePanel('props')
      watch(
        () => studio.node,
        (id) => id && studio.pointer === 'select' && !studio.shown('design') && studio.showPanel('design'),
      )
    },
  })
}
