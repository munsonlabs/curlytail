export interface PromptFieldProps {
  variant?: 'card' | 'inline'
  placeholder?: string
  label?: string
  action?: string
  icon?: string
  single?: boolean
  running?: boolean
  disabled?: boolean
  locked?: boolean
  keep?: boolean
  takesImages?: boolean
  autofocus?: boolean
  loading?: boolean
  ui?: {
    root?: string
    edge?: string
    row?: string
    icon?: string
    input?: string
    foot?: string
    footStart?: string
    send?: string
    stop?: string
  }
}
