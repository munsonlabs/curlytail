<script setup lang="ts">
import { computed } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { BaseSelect, InspectorRow } from '@curlytail/pegboard'
import { slotLabel } from './fieldLabels'
import type { NodeEdits } from './nodeEdits'

const props = defineProps<{ node: TreeNode; container: string; slots: readonly (string | undefined)[]; edit: NodeEdits }>()

// A select's value is never empty: the default is `default`, never a slot's name.
const DEFAULT = 'default'
const items = computed(() => props.slots.map((slot) => ({ label: slotLabel(slot, props.container), value: slot ?? DEFAULT })))
const chosen = computed(() => props.node.slot || DEFAULT)
const known = computed(() => items.value.some((item) => item.value === chosen.value))
</script>

<template>
  <InspectorRow label="Slot" :changed="!!node.slot" reset-label="Back to the default slot" @reset="edit.setSlot(undefined)">
    <template #default="{ id }">
      <BaseSelect
        :id="id"
        size="xs"
        variant="soft"
        :items="items"
        :model-value="known ? chosen : undefined"
        :placeholder="known ? undefined : `“${node.slot}”, which it hasn’t`"
        :disabled="!!edit.variant"
        @update:model-value="edit.setSlot($event === DEFAULT ? undefined : String($event))"
      />
    </template>
  </InspectorRow>
</template>
