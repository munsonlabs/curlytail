import { watch } from 'vue'
import { definePlugin, lazy } from '@curlytail/editor'
import type { Editor, EditorPlugin } from '@curlytail/editor'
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
function commands(editor: Editor, fieldHints: FieldHints | undefined): PaletteGroup[] {
  const widget = editor.selected
  if (!widget) return []
  const kit = withComponents(editor.kit, editor.widgets)
  const select = (id: string) => {
    editor.pointer = 'select'
    editor.selectNode(id)
  }
  const add = (type: string) => {
    const added = editor.selected && insertBlock(kit, editor.selected, editor.node, type, undefined, fieldHints)
    if (!added) return
    editor.apply(added.definition)
    editor.selectNode(added.id)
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
  if (editor.pinned) return [elements]
  const blocks = addableBlocks(kit, widget).filter(({ type }) => placeFor(kit, widget, editor.node, type))
  return [
    elements,
    {
      id: 'add',
      label: editor.node ? `Add by #${editor.node}` : 'Add a block',
      items: blocks.map(({ type, label, icon }) => ({ label, icon, onSelect: () => add(type) })),
    },
  ]
}

export interface VisualEditingOptions {
  fieldHints?: FieldHints
}

export function visualEditing({ fieldHints }: VisualEditingOptions = {}): EditorPlugin {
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
        replaces: 'props',
        component: DesignPanel,
      },
    ],
    overlays: [CanvasDrop, StateOnCanvas, CanvasEditing],
    commands: (editor) => commands(editor, fieldHints),
    shortcuts: SHORTCUTS,
    tour,
    setup(editor) {
      watch(
        () => editor.node,
        (id) => id && editor.pointer === 'select' && !editor.shown('design') && editor.showPanel('design'),
      )
    },
  })
}
