/** What a copy button copies: text, or a function answering it when it's clicked. */
export type CopyText = string | (() => string | Promise<string>)

export interface CopyButtonProps {
  text: CopyText
  label?: string
  copiedLabel?: string
  icon?: string
  iconOnly?: boolean
  wait?: number
}

export interface CopiedOptions {
  wait?: number
  failed?: (error: unknown) => unknown
}
