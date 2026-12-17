import type { PromptThreadEntry } from '../../../../types/ai'

export interface PromptThreadProps {
  entries: readonly PromptThreadEntry[]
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
