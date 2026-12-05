import type { DockSideName, Docks } from '../../../../../types/docks'
import type { Reactive } from 'vue'

export interface DockPlaceButtonProps {
  docks: Docks | Reactive<Docks>
  id: string
  side?: DockSideName
}
