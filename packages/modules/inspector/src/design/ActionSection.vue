<script setup lang="ts">
import { computed } from 'vue'
import type { ActionBinding, BlockSpec, TreeNode, ValueInScope } from '@curlytail/core'
import { BaseButton, BaseCombobox, EditorSection, InspectorRow } from '@curlytail/pegboard'
import { actionsIn, asItems } from './fieldLabels'
import type { NodeEdits } from './nodeEdits'

const props = defineProps<{ node: TreeNode; spec: BlockSpec; values: readonly ValueInScope[]; edit: NodeEdits }>()
const open = defineModel<boolean>('open', { default: true })

// A tap, where the block can be tapped, then each event it says it sends.
const triggers = computed(() => [
  ...(props.spec.clickable ? [{ name: 'click', label: 'On tap', about: 'What a tap on it does', event: false }] : []),
  ...Object.entries(props.spec.events ?? {}).map(([name, event]) => ({
    name,
    label: `On ${name}`,
    about: event.description ?? `When it sends ${name}`,
    event: true,
  })),
])
const editable = computed(() => props.edit.editable('on'))
const actions = computed(() => asItems(actionsIn(props.values)))
const passable = computed(() => asItems(props.values.filter((value) => value.type !== 'action')))

function bindingOf(name: string): { action?: string; arg?: string } {
  const on: ActionBinding | undefined = props.node.on?.[name]
  return typeof on === 'string' ? { action: on } : (on ?? {})
}

const set = (name: string, action: unknown, arg?: unknown) =>
  props.edit.set('on', name, typeof action === 'string' && action ? (typeof arg === 'string' && arg ? { action, arg } : action) : undefined)
</script>

<template>
  <EditorSection v-model:open="open" label="Action">
    <p v-if="!triggers.length" class="action-section-none">A {{ node.type }} can’t be tapped.</p>
    <p v-else-if="!editable" class="action-section-none">The base’s, in every variant: change it on the base.</p>
    <template v-for="trigger in triggers" :key="trigger.name">
      <InspectorRow :label="trigger.label" :data-trigger="trigger.name">
        <BaseCombobox
          :model-value="bindingOf(trigger.name).action"
          :items="actions"
          :disabled="!editable"
          placeholder="Nothing"
          empty="No actions in scope"
          size="xs"
          variant="soft"
          :aria-label="trigger.label"
          :title="trigger.about"
          @update:model-value="set(trigger.name, $event, bindingOf(trigger.name).arg)"
        />
        <template #actions>
          <BaseButton
            v-if="bindingOf(trigger.name).action && editable"
            icon="i-lucide-x"
            size="xs"
            color="neutral"
            variant="ghost"
            :aria-label="`${trigger.label}: nothing`"
            @click="set(trigger.name, undefined)"
          />
        </template>
      </InspectorRow>
      <InspectorRow
        v-if="bindingOf(trigger.name).action"
        label="Passing"
        :name="`What ${trigger.label.toLowerCase()} passes`"
        :changed="!!bindingOf(trigger.name).arg && editable"
        :reset-label="trigger.event ? 'Pass what the event carries' : 'Pass nothing'"
        @reset="set(trigger.name, bindingOf(trigger.name).action)"
      >
        <BaseCombobox
          :model-value="bindingOf(trigger.name).arg"
          :items="passable"
          :disabled="!editable"
          :placeholder="trigger.event ? 'What it carries' : 'Nothing'"
          size="xs"
          variant="soft"
          :aria-label="`What ${trigger.label.toLowerCase()} passes`"
          @update:model-value="set(trigger.name, bindingOf(trigger.name).action, $event)"
        />
      </InspectorRow>
    </template>
  </EditorSection>
</template>

<style scoped>
.action-section-none {
  color: var(--editor-text-dimmed);
}
</style>
