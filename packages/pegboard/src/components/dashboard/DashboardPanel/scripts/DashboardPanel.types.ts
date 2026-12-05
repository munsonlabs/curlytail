export interface DashboardPanelProps {
  id?: string
  label?: string
  resizable?: boolean
  minSize?: number
  maxSize?: number
  defaultSize?: number
  ui?: { root?: string; header?: string; body?: string; footer?: string }
}
