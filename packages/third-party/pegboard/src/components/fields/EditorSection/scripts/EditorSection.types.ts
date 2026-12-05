export interface EditorSectionProps {
  label: string
  changed?: string
  flush?: boolean
  ui?: { root?: string; head?: string; toggle?: string; label?: string; dot?: string; chevron?: string; body?: string }
}
