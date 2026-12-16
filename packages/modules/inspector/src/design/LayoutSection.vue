<script setup lang="ts">
import { computed } from 'vue'
import type { BlockSpec, TreeNode } from '@curlytail/core'
import { AlignGrid, BaseButton, BaseInput, BaseSwitch, EditorSection, EditorSegmented, InspectorRow } from '@curlytail/pegboard'
import type { Alignment } from '@curlytail/pegboard'
import { fromGrid, gridOf, propOf } from './layoutProps'
import type { NodeEdits } from './nodeEdits'

const props = defineProps<{ node: TreeNode; spec: BlockSpec; names: readonly string[]; edit: NodeEdits; changed?: string }>()
const open = defineModel<boolean>('open', { default: true })

const has = (name: string) => props.names.includes(name)
const value = (name: string) => propOf(props.node, props.spec, name)
const set = (name: string, next: unknown) => props.edit.set('props', name, next)

const DIRECTIONS = [
  { value: 'column', label: 'Down', icon: 'i-lucide-arrow-down' },
  { value: 'row', label: 'Across', icon: 'i-lucide-arrow-right' },
]
const direction = computed({ get: () => String(value('direction') ?? 'column'), set: (next: string) => set('direction', next) })
const grid = computed({
  get: () => gridOf(direction.value, value('align'), value('justify')),
  set: (cell: Alignment) =>
    props.edit.setAll('props', has('justify') ? fromGrid(direction.value, cell) : { align: fromGrid(direction.value, cell).align }),
})
const stretched = computed(() => value('align') === 'stretch')
</script>

<template>
  <EditorSection v-model:open="open" label="Layout" :changed="changed">
    <InspectorRow v-if="has('direction')" label="Direction">
      <EditorSegmented v-model="direction" :items="DIRECTIONS" label="Direction" fill />
    </InspectorRow>
    <InspectorRow v-if="has('align')" label="Align" top>
      <div class="layout-section-align">
        <AlignGrid v-model="grid" label="Where items sit" />
        <BaseButton
          :label="stretched ? 'Stretched' : 'Stretch'"
          icon="i-lucide-move-horizontal"
          size="xs"
          color="neutral"
          :variant="stretched ? 'soft' : 'ghost'"
          @click="set('align', stretched ? 'start' : 'stretch')"
        />
      </div>
    </InspectorRow>
    <InspectorRow v-if="has('gap')" label="Gap">
      <template #default="{ id }">
        <BaseInput
          :id="id"
          size="xs"
          variant="soft"
          :model-value="String(node.props?.gap ?? '')"
          :placeholder="String(spec.props.gap?.default ?? '')"
          @change="set('gap', ($event.target as HTMLInputElement).value || undefined)"
        />
      </template>
    </InspectorRow>
    <InspectorRow v-if="has('wrap')" label="Wrap">
      <template #default="{ id }">
        <BaseSwitch
          :id="id"
          size="sm"
          :model-value="!!value('wrap')"
          aria-label="Wrap onto the next line"
          @update:model-value="set('wrap', $event || undefined)"
        />
      </template>
    </InspectorRow>
  </EditorSection>
</template>

<style scoped>
.layout-section-align {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
}
</style>
