import type { PromptStarter } from '../../../../types/ai'

export interface PromptStartersProps {
  items?: readonly PromptStarter[]
  /** How many across on a wide screen; half that, at least one, on a phone. */
  columns?: number
  label?: string
  loading?: boolean
  ui?: { root?: string; item?: string; icon?: string; title?: string; description?: string }
}
