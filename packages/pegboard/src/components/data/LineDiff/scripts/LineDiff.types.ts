export interface DiffLine {
  kind: 'same' | 'added' | 'removed' | 'folded'
  text: string
  count?: number
}

export interface LineDiffProps {
  before: string
  after: string
  context?: number
  label?: string
  ui?: {
    root?: string
    line?: string
    sign?: string
    text?: string
    folded?: string
    same?: string
  }
}
