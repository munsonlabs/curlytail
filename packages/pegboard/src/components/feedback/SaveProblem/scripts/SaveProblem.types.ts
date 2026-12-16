export interface SaveProblemProps {
  conflict?: boolean
  error?: string
  what?: string
  retry?: () => unknown
  ui?: { root?: string; icon?: string; text?: string; reload?: string; retry?: string }
}
