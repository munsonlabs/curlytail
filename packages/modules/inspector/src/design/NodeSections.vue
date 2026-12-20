<script setup lang="ts">
import { computed, reactive } from 'vue'
import type { Definition, Kit, StyleRule, TokenValues } from '@curlytail/core'
import { parentOf } from '@curlytail/core/editing'
import { IfField, useStudio } from '@curlytail/editor'
import { BaseButton, BaseTooltip, EditorSection } from '@curlytail/pegboard'
import { effectiveNode, setStyleWhen } from '../model/fields'
import { slotChoices } from '../model/fits'
import ActionSection from './ActionSection.vue'
import ContentSection from './ContentSection.vue'
import LayoutSection from './LayoutSection.vue'
import { layoutPropsOf } from './layoutProps'
import { nodeEdits } from './nodeEdits'
import SimpleStyleSection from './SimpleStyleSection.vue'
import StyleSection from './StyleSection.vue'
import StyleWhenSection from './StyleWhenSection.vue'

const props = defineProps<{ kit: Kit; definition: Definition; nodeId: string; variant?: string; vars?: TokenValues; simple?: boolean }>()
const emit = defineEmits<{ change: [definition: Definition] }>()

const node = computed(() => effectiveNode(props.definition, props.variant, props.nodeId))
const spec = computed(() => (node.value ? props.kit.blocks[node.value.type] : undefined))
const studio = useStudio()
const values = computed(() => studio.valuesAt(props.kit, props.definition, props.nodeId))
const edit = computed(() => nodeEdits(props.definition, props.variant, props.nodeId, (next) => emit('change', next)))
const layoutNames = computed(() => layoutPropsOf(spec.value))
const container = computed(() => parentOf(props.definition.root, props.nodeId)?.type)
const slots = computed(() => slotChoices(props.kit, props.definition, props.nodeId))
const STYLE_FIELDS = ['style', 'bindStyle', 'hover', 'pressed', 'focus'] as const
const opened = reactive({ content: true, layout: true, action: true, if: false, style: true, styleWhen: false })
const setRules = (rules: StyleRule[]) => emit('change', setStyleWhen(props.definition, props.variant, props.nodeId, rules))

// The section's dot, naming the variant, when the variant changes something in it.
const changedIn = computed(() => {
  const mark = (changed: boolean) => (changed && props.variant) || undefined
  const props_ = Object.keys(spec.value?.props ?? {})
  const overridden = (name: string) => edit.value.overridden('props', name) || edit.value.overridden('bind', name)
  return {
    content: mark(props_.filter((name) => !layoutNames.value.includes(name)).some(overridden)),
    layout: mark(layoutNames.value.some(overridden)),
    style: mark(STYLE_FIELDS.some((field) => edit.value.overridden(field))),
  }
})
</script>

<template>
  <div v-if="node && spec" class="node-sections editor-fields">
    <ContentSection
      v-model:open="opened.content"
      :node="node"
      :spec="spec"
      :values="values"
      :edit="edit"
      :kit="kit"
      :changed="changedIn.content"
      :except="layoutNames"
      :simple="simple"
      :slots="slots"
      :container="container"
    />
    <LayoutSection
      v-if="layoutNames.length"
      v-model:open="opened.layout"
      :node="node"
      :spec="spec"
      :names="layoutNames"
      :edit="edit"
      :kit="kit"
      :changed="changedIn.layout"
    />
    <template v-if="!simple">
      <ActionSection v-model:open="opened.action" :node="node" :spec="spec" :values="values" :edit="edit" />
      <EditorSection v-model:open="opened.if" label="Show when">
        <template v-if="node.if !== undefined && edit.editable('if')" #actions>
          <BaseTooltip text="Always show it">
            <BaseButton
              icon="i-lucide-x"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="Always show it"
              @click="edit.set('if', undefined, undefined)"
            />
          </BaseTooltip>
        </template>
        <p v-if="!edit.editable('if')" class="node-sections-note">The base’s, in every variant: hide it in this one from its menu instead.</p>
        <IfField v-else :model-value="node.if" :values="values" @update:model-value="edit.set('if', undefined, $event)" />
      </EditorSection>
    </template>
    <SimpleStyleSection
      v-if="simple"
      v-model:open="opened.style"
      :node="node"
      :spec="spec"
      :edit="edit"
      :kit="kit"
      :vars="vars"
      :changed="changedIn.style"
    />
    <StyleSection
      v-else
      v-model:open="opened.style"
      :node="node"
      :edit="edit"
      :kit="kit"
      :values="values"
      :label="spec.label"
      :vars="vars"
      :changed="changedIn.style"
    />
    <StyleWhenSection
      v-if="!simple"
      v-model:open="opened.styleWhen"
      :node="node"
      :values="values"
      :kit="kit"
      :vars="vars"
      :changed="variant && edit.overridden('styleWhen') ? variant : undefined"
      @change="setRules"
    />
  </div>
  <p v-else-if="node" class="node-sections-unknown">The kit has no {{ node.type }} block: add it to the kit to edit this element.</p>
</template>

<style scoped>
.node-sections {
  display: flex;
  flex-direction: column;
}

.node-sections-note {
  color: var(--editor-text-dimmed);
}

.node-sections-unknown {
  padding: 0.5rem 0.75rem;
  color: var(--editor-error);
}
</style>
