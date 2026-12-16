import { watch } from 'vue'
import { definePlugin, lazy } from '@curlytail/editor'
import type { StudioPlugin } from '@curlytail/editor'
import { checkFieldHints } from './model/fieldHints'
import './inspectorIcons'
import type { FieldHints } from './types'

const CanvasDrop = lazy(() => import('./canvas/CanvasDrop.vue'))
const DesignPanel = lazy(() => import('./design/DesignPanel.vue'))
const StateOnCanvas = lazy(() => import('./canvas/StateOnCanvas.vue'))
const InsertTab = lazy(() => import('./insert/InsertTab.vue'))
const LayersActions = lazy(() => import('./layers/LayersActions.vue'))
const LayersTab = lazy(() => import('./layers/LayersTab.vue'))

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
    overlays: [CanvasDrop, StateOnCanvas],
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
