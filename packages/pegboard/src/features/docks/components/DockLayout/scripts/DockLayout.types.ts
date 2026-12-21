import type { DockPanel, Docks } from '../../../../../types/docks'

export interface DockLayoutProps {
  docks: Docks
  ui?: { side?: string; panel?: string; ghost?: string }
}

export interface DockLayoutSlots {
  panel?: (props: { panel: DockPanel }) => unknown
}
