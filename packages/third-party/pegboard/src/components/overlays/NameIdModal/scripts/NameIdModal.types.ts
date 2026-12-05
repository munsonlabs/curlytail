import type { EditorModalProps } from '../../EditorModal/scripts/EditorModal.types'

export interface NameIdModalProps {
  title: string
  description?: string
  confirm?: string
  placeholder?: string
  idDescription?: string
  error?: string
  limit?: number
  busy?: boolean
  ready?: boolean
  slugify?: (name: string) => string
  ui?: EditorModalProps['ui'] & { name?: string; id?: string }
}
