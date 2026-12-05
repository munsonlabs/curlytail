import type { Docks } from '../../../../../types/docks'

export interface DockDropZonesProps {
  docks: Docks
  ui?: { place?: string; highlight?: string; label?: string; ghost?: string }
}
