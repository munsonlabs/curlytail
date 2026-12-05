import type { BaseSelectItem, BaseSelectItems, BaseSelectValue } from '../types/base'

/** An option a select or a combobox offers, its label and value always there. */
export interface SelectOption {
  type: 'item'
  label: string
  value: BaseSelectValue
  icon?: string
  description?: string
  disabled?: boolean
}

export interface SelectLabel {
  type: 'label'
  label?: string
}

export interface SelectSeparator {
  type: 'separator'
}

export type SelectEntry = SelectOption | SelectLabel | SelectSeparator

function entryOf(item: string | BaseSelectItem): SelectEntry {
  if (typeof item === 'string') return { type: 'item', label: item, value: item }
  if (item.type === 'label') return { type: 'label', label: item.label }
  if (item.type === 'separator') return { type: 'separator' }
  const value = item.value ?? item.label ?? ''
  return { type: 'item', label: item.label ?? String(value), value, icon: item.icon, description: item.description, disabled: item.disabled }
}

/** A select's items as groups of options and marks: one list is one group. */
export function selectGroups(items: BaseSelectItems | undefined): SelectEntry[][] {
  if (!items?.length) return []
  const groups = Array.isArray(items[0]) ? (items as (string | BaseSelectItem)[][]) : [items as (string | BaseSelectItem)[]]
  return groups.filter((group) => group.length).map((group) => group.map(entryOf))
}

export const optionsIn = (groups: SelectEntry[][]) => groups.flat().filter((entry): entry is SelectOption => entry.type === 'item')

export const optionFor = (groups: SelectEntry[][], value: unknown) => optionsIn(groups).find((option) => option.value === value)

/** What a picked value is shown as: its option's label, or the value itself when no option has it. */
export function labelFor(groups: SelectEntry[][], value: BaseSelectValue | null | undefined): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  return optionFor(groups, value)?.label ?? String(value)
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base' })
const sameText = (one: string, other: string) => collator.compare(one, other) === 0

/** How well a label matches what's typed: 0 the same, 1 starting with it, 2 containing it. */
function matchRank(label: string, typed: string) {
  for (let start = 0; start + typed.length <= label.length; start++) {
    if (sameText(label.slice(start, start + typed.length), typed)) return label.length === typed.length ? 0 : start === 0 ? 1 : 2
  }
  return undefined
}

/**
 * The groups with only the options whose labels contain what's typed (case and accents aside), the closest first in
 * each run between a group's labels and lines; a group with no option left goes.
 */
export function filterGroups(groups: SelectEntry[][], typed: string): SelectEntry[][] {
  if (!typed) return groups
  return groups
    .map((group) => {
      const ranked: { entry: SelectEntry; rank: number }[] = []
      for (const entry of group) {
        if (entry.type !== 'item') ranked.push({ entry, rank: -1 })
        else {
          const rank = matchRank(entry.label, typed)
          if (rank !== undefined) ranked.push({ entry, rank })
        }
      }
      const runs: { entry: SelectEntry; rank: number }[][] = [[]]
      for (const each of ranked) {
        if (each.rank === -1) runs.push([each], [])
        else runs.at(-1)!.push(each)
      }
      return runs.flatMap((run) => run.sort((one, other) => one.rank - other.rank)).map(({ entry }) => entry)
    })
    .filter((group) => group.some((entry) => entry.type === 'item'))
}
