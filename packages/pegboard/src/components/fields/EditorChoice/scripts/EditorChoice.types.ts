export type ChoiceValue = string | number

/** One of a choice's items: `tip` is its tooltip, its label when left out. */
export interface ChoiceItem<Value = ChoiceValue> {
  value: Value
  label: string
  icon?: string
  tip?: string
}

export interface EditorChoiceProps {
  items: ChoiceItem[]
  label: string
  as?: 'buttons' | 'cycle' | 'menu'
  text?: string
}
