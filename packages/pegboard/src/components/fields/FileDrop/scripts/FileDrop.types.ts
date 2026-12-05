export interface FileDropProps {
  label?: string
  button?: string
  accept?: string
  multiple?: boolean
  description?: string
  disabled?: boolean
  busy?: boolean
  busyLabel?: string
  ui?: { root?: string; icon?: string; label?: string; button?: string; busy?: string; spinner?: string; description?: string }
}
