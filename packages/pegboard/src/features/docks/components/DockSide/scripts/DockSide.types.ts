import type { DockSideName, Docks } from '../../../../../types/docks'

export interface DockSideProps {
  docks: Docks
  side: DockSideName
  ui?: { group?: string; split?: string; splitLine?: string; edge?: string; edgeLine?: string }
}
