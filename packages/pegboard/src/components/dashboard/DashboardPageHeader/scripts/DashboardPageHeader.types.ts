export interface DashboardPageHeaderProps {
  title?: string
  titleMuted?: string
  description?: string
  as?: 'h1' | 'h2' | 'h3'
  centred?: boolean
  ui?: { root?: string; wrapper?: string; title?: string; muted?: string; description?: string; actions?: string }
}

export interface DashboardPageHeaderSlots {
  title?: () => unknown
  muted?: () => unknown
  description?: () => unknown
  actions?: () => unknown
}
