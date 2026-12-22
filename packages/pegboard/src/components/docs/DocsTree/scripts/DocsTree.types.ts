import type { DocsTreeGroup } from '../../../../types/docsSite'

export interface DocsTreeProps {
  groups: DocsTreeGroup[]
  current?: string
  label?: string
  ui?: { root?: string }
}
