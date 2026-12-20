<script setup lang="ts">
import { ref, watch } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { slotName } from '@curlytail/core/editing'
import { BaseInput, InspectorRow } from '@curlytail/pegboard'
import type { NodeEdits } from './nodeEdits'

const props = defineProps<{ node: TreeNode; edit: NodeEdits }>()

// What's typed stays, with why, when the name is refused.
const typed = ref('')
const problem = ref<string>()
watch(
  () => [props.node.id, slotName(props.node)],
  () => {
    typed.value = slotName(props.node)
    problem.value = undefined
  },
  { immediate: true },
)

const rename = (name: string) => (problem.value = props.edit.nameSlot(name))
</script>

<template>
  <InspectorRow label="Name" :changed="!!slotName(node)" reset-label="Make it the default slot" @reset="rename('')">
    <template #default="{ id }">
      <BaseInput
        :id="id"
        v-model="typed"
        size="xs"
        variant="soft"
        placeholder="The default slot"
        :disabled="!!edit.variant"
        :title="edit.variant ? 'The base’s, in every variant' : undefined"
        @change="rename(typed)"
      />
    </template>
  </InspectorRow>
  <p v-if="problem" class="slot-name-row-problem" role="alert">{{ problem }}</p>
</template>

<style scoped>
.slot-name-row-problem {
  color: var(--editor-error);
}
</style>
