<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { Widget, type Definition, type Kit } from '@curlytail/core'
import { BaseEmpty, PreviewCard, StatusDot, useNear, usePageScheme } from '@curlytail/pegboard'
import '../editorIcons'
import type { DraftStatus } from '../types'
import { withPropValues } from '../component/withPropValues'
import { sampleFor } from './sampleFor'

const props = withDefaults(
  defineProps<{
    definition: Definition
    kit: Kit
    samples?: readonly unknown[]
    definitions?: readonly Definition[]
    context?: Record<string, unknown>
    status?: DraftStatus
  }>(),
  { samples: () => [], definitions: () => [], context: undefined, status: undefined },
)
const emit = defineEmits<{ open: [] }>()
const slots = defineSlots<{ actions?: () => unknown; empty?: () => unknown }>()

const scheme = usePageScheme()
const sample = computed(() => sampleFor(props.samples, props.definition))
// A library of many opens on what's on screen: each card draws its widget once it's near.
const card = useTemplateRef<{ $el: HTMLElement }>('card')
const near = useNear(computed(() => card.value?.$el))
const drawn = computed(() => near.value && sample.value !== undefined)
const drawnKit = computed(() => withPropValues(props.kit, () => props.definition))
</script>

<template>
  <PreviewCard ref="card" :title="definition.name ?? definition.id" :scale="0.55" class="draft-card" @open="emit('open')">
    <template #description><span class="draft-card-id">{{ definition.id }}</span></template>
    <template v-if="drawn" #default>
      <Widget :kit="drawnKit" :definition="definition" :definitions="definitions" :data="sample" :context="context" :scheme="scheme" />
    </template>
    <template v-if="near && !drawn" #stage>
      <BaseEmpty variant="none" size="sm" icon="i-lucide-square-dashed" title="No sample for this one yet" class="draft-card-empty">
        <template v-if="slots.empty" #actions><slot name="empty" /></template>
      </BaseEmpty>
    </template>
    <template v-if="status" #status><StatusDot :color="status.color">{{ status.label }}</StatusDot></template>
    <template v-if="slots.actions" #actions><slot name="actions" /></template>
  </PreviewCard>
</template>

<style scoped>
.draft-card-id {
  font-family: var(--editor-font-mono);
  font-size: 0.6875rem;
}
.draft-card-empty {
  height: 100%;
}
</style>
