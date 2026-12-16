import { definePlugin, lazy } from '@curlytail/editor'
import type { StudioPlugin } from '@curlytail/editor'
import { checkFieldHints } from './model/fieldHints'
import type { FieldHints } from './types'

const CanvasDrop = lazy(() => import('./canvas/CanvasDrop.vue'))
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
    ],
    overlays: [CanvasDrop],
  })
}
