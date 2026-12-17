export interface CanvasPlaceholderProps {
  label: string
  note?: string
  icon?: string
  tone?: 'neutral' | 'error'
  ui?: { root?: string; label?: string; icon?: string; note?: string }
}
