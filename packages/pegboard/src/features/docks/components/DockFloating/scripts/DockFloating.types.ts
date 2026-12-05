import type { DockPanel, Docks } from '../../../../../types/docks'

export interface DockFloatingProps {
  docks: Docks
  panel: DockPanel
  anchor: () => Element | null | undefined
  around?: (element: Element) => Element | null | undefined
  gap?: number
  top?: number
  bottom?: number
}
