import type { DocsSearchItem } from '../../../../types/docsSite'

export interface DocsSearchProps {
  items: DocsSearchItem[]
  compact?: boolean
  ui?: { root?: string; kbd?: string }
}
