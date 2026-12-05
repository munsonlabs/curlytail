/** One of a toolbar's toggles: pressed or not, by its `value` being in the group's `v-model`. */
export interface EditorToolbarToggle {
  value: string
  label: string
  icon?: string
  tip?: string
  kbds?: string[]
  disabled?: boolean
}

export interface EditorToolbarTogglesProps {
  items: EditorToolbarToggle[]
  type?: 'single' | 'multiple'
  label?: string
  showLabels?: boolean
}
