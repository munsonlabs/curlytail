import type { PromptStarter } from '../../../../types/ai'

export interface PromptStartersProps {
  items: readonly PromptStarter[]
  /** How many across on a wide screen; half that, at least one, on a phone. */
  columns?: number
  label?: string
  ui?: { root?: string; item?: string; icon?: string; title?: string; description?: string }
}
