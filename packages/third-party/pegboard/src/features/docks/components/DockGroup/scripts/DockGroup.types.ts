import type { Docks, OpenDockGroup } from '../../../../../types/docks'

export interface DockGroupProps {
  docks: Docks
  group: Pick<OpenDockGroup, 'active' | 'panels'>
  ui?: { head?: string; title?: string; actions?: string; tabs?: string }
}
