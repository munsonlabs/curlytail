/** An error or a warning, and where it is (`target`, which picking it shows). */
export interface Issue {
  severity?: 'error' | 'warning'
  message: string
  target?: string
}

export interface IssueListProps {
  items?: Issue[]
  none?: string
  ui?: { root?: string; item?: string; itemIcon?: string; itemTarget?: string; none?: string; noneIcon?: string }
}
