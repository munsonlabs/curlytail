export interface SelectionFrameProps {
  elements: () => Element[] | null | undefined
  id?: string | number
  label?: string
  detail?: string
  scale?: number
  hidden?: boolean
  ui?: { root?: string; outline?: string; corner?: string; tag?: string; tagDetail?: string; size?: string }
}
