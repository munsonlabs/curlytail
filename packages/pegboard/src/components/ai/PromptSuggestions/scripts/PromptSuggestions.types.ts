import type { PromptSuggestion } from '../../../../types/ai'

export interface PromptSuggestionsProps {
  items: PromptSuggestion[]
  icon?: string
  align?: 'center' | 'start'
  label?: string
  ui?: { root?: string; item?: string; itemIcon?: string }
}
