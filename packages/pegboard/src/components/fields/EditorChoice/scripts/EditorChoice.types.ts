export type ChoiceValue = string | number

/** One of a choice's items: `tip` is its tooltip, its label when left out; `turned` lays its icon on its side. */
export interface ChoiceItem<Value = ChoiceValue> {
  value: Value
  label: string
  icon?: string
  tip?: string
  turned?: boolean
}

export interface EditorChoiceProps {
  items: ChoiceItem[]
  label: string
  as?: 'buttons' | 'cycle' | 'menu'
  text?: string
}
