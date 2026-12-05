import type { Docks } from '../../../../../types/docks'
import type { Reactive } from 'vue'

export type SwipeAxis = 'sideways' | 'upright'

export interface DockSheetProps {
  docks: Docks | Reactive<Docks>
  ui?: { panel?: string }
}
