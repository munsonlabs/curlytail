<script setup lang="ts">
import { computed } from 'vue'
import type { BlockSpec, Kit, TokenValues, TreeNode } from '@curlytail/core'
import { BoxSides, ColourField, EditorSection, EditorSegmented, InspectorRow } from '@curlytail/pegboard'
import type { NodeEdits } from './nodeEdits'
import { simpleOffer, stepValue } from './simpleStyle'
import { boxChange, swatchFor, tokensFor } from './styleTokens'

const props = defineProps<{ node: TreeNode; spec: BlockSpec; edit: NodeEdits; kit: Kit; vars?: TokenValues; changed?: string }>()
const open = defineModel<boolean>('open', { default: true })

const style = computed(() => props.node.style ?? {})
const offer = computed(() => simpleOffer(props.spec, props.kit))
const set = (property: string, value: unknown) => props.edit.set('style', property, value === '' ? undefined : value)
const isSet = (property: string) => style.value[property] !== undefined || props.edit.overridden('style', property)
const reset = (property: string) =>
  props.edit.overridden('style', property) ? props.edit.reset('style', property) : props.edit.set('style', property, undefined)
const colourOf = (value: string) => swatchFor(value, props.kit, props.vars)
const colourName = (value: string) => (value ? value.replace(/^var\(--w-(.*)\)$/, '$1') : 'None')
</script>

<template>
  <EditorSection v-if="offer.colours.length || offer.steps.length || offer.spacing" v-model:open="open" label="Style" :changed="changed">
    <InspectorRow
      v-for="control in offer.colours"
      :key="control.property"
      :label="control.label"
      :data-simple-style="control.property"
      :changed="isSet(control.property)"
      reset-label="Reset to the theme"
      @reset="reset(control.property)"
    >
      <ColourField
        :model-value="String(style[control.property] ?? '')"
        :swatches="tokensFor(control.property, kit)"
        :colour-of="colourOf"
        :text-of="colourName"
        :label="control.label"
        placeholder="None"
        @update:model-value="(value) => set(control.property, value)"
      />
    </InspectorRow>
    <InspectorRow
      v-for="control in offer.steps"
      :key="control.property"
      :label="control.label"
      :data-simple-style="control.property"
      :changed="isSet(control.property)"
      reset-label="Reset to the theme"
      @reset="reset(control.property)"
    >
      <EditorSegmented
        :model-value="stepValue(control, style[control.property])"
        :items="control.steps"
        :label="control.label"
        fill
        @update:model-value="set(control.property, $event)"
      />
    </InspectorRow>
    <BoxSides
      v-if="offer.spacing"
      :model-value="node.style as Record<string, string | undefined> | undefined"
      :items="tokensFor('padding', kit)"
      @update:model-value="(next) => edit.setAll('style', boxChange(node.style, next))"
    />
  </EditorSection>
</template>
