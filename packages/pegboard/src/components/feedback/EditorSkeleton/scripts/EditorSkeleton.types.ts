export interface EditorSkeletonProps {
  name?: string
  tools?: number
  actions?: number
  label?: string
  following?: boolean
}

export interface EditorSkeletonSlots {
  mark?: () => unknown
  body?: () => unknown
}
