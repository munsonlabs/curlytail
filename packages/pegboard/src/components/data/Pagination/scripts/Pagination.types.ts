import type { BaseSize } from '../../../../types/base'

export interface PaginationProps {
  total: number
  pageSize?: number
  siblings?: number
  showEdges?: boolean
  variant?: 'pages' | 'compact'
  size?: BaseSize
  disabled?: boolean
  label?: string
  ui?: { root?: string; list?: string; previous?: string; next?: string; page?: string; ellipsis?: string; status?: string }
}
