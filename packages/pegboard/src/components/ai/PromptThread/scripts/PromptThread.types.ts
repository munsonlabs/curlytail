import type { PromptThreadEntry } from '../../../../types/ai'

export interface PromptThreadProps<Entry extends PromptThreadEntry = PromptThreadEntry> {
  entries: readonly Entry[]
  label?: string
  ui?: {
    root?: string
    entry?: string
    ask?: string
    answer?: string
    meta?: string
    steps?: string
    step?: string
    note?: string
  }
}
