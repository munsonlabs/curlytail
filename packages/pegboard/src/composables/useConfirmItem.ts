import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useConfirmTwice } from './useConfirmTwice'
import { fillLabel, useLabels } from './useLabels'
import type { BaseMenuItem, ConfirmMenuItem } from '../types/base'
import type { ScriptDocs } from '../types/docs'

/**
 * A menu item that asks once before it acts, as `ConfirmButton` does: picked, its label turns into its `question`
 * (its label with a question mark, unless given); picked again while it asks, it runs `act`. Left alone for `wait` ms,
 * it stops asking.
 */
export function useConfirmItem<Result>(item: MaybeRefOrGetter<ConfirmMenuItem>, act: () => Result, options: { wait?: number } = {}) {
  const labels = useLabels()
  const confirm = useConfirmTwice(act, options)
  const menuItem = computed((): BaseMenuItem => {
    const { question, ...given } = toValue(item)
    const asked = question ?? fillLabel(labels.value.confirmButtonQuestion, { label: given.label })
    return { ...given, label: confirm.asking.value ? asked : given.label, onSelect: confirm.ask }
  })
  return { item: menuItem, ...confirm }
}

export const docs: ScriptDocs = {
  useConfirmItem: {
    howItWorks: [
      'It’s `useConfirmTwice(act)` with the item made for you: `item` is a computed menu item, its `onSelect` the `ask`.',
      'Picking it the first time closes the menu as any item does, and turns its label into the question; opened again and picked while it asks, it runs `act`.',
      '`asking` says whether it’s asking, to say more while it does (a toast with what it’ll take away).',
    ],
    usage: `<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseDropdownMenu, useConfirmItem } from '@curlytail/pegboard'

const deleting = useConfirmItem({ label: 'Delete', question: 'Delete it?', icon: 'i-lucide-x', color: 'error' }, () =>
  console.log('Deleted'),
)
const menu = computed(() => [[{ label: 'Duplicate', icon: 'i-lucide-copy' }], [deleting.item.value]])
</script>

<template>
  <BaseDropdownMenu :items="menu">
    <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
  </BaseDropdownMenu>
</template>`,
  },
}
