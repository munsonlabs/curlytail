/** One of a toolbar's tools: `key` picks it from the keyboard, `attrs` go on its button. */
export interface ToolToggleItem {
  value: string
  label: string
  icon?: string
  key?: string
  hint?: string
  attrs?: Record<string, unknown>
}

export interface ToolToggleProps {
  items: ToolToggleItem[]
}
