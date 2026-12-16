export interface CanvasFrameProps {
  label?: string
  icon?: string
  focused?: boolean
  scheme?: 'light' | 'dark'
  width?: number
  ui?: { root?: string; tag?: string; label?: string; icon?: string; labelText?: string; meta?: string; paper?: string }
}
