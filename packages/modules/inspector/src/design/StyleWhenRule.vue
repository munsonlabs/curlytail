<script setup lang="ts">
import { ref } from 'vue'
import type { Kit, StyleRule, Test, TokenValues, ValueInScope } from '@curlytail/core'
import { IfField } from '@curlytail/editor'
import { BaseButton, BaseInput, InspectorRow, SuggestInput } from '@curlytail/pegboard'
import { isColour, swatchFor, tokensFor } from './styleTokens'
import { withCondition, withStyle } from './styleWhen'

const props = defineProps<{ rule: StyleRule; number: number; values: readonly ValueInScope[]; kit: Kit; vars?: TokenValues; readOnly?: boolean }>()
const emit = defineEmits<{ change: [rule: StyleRule]; remove: [] }>()

const setCondition = (test: Test | undefined) => emit('change', withCondition(props.rule, test))
const setStyle = (property: string, value: string | undefined) => emit('change', withStyle(props.rule, property, value))
const colourOf = (value: string) => swatchFor(value, props.kit, props.vars)

const adding = ref('')
function addProperty() {
  const property = adding.value.trim()
  if (!property) return
  setStyle(property, tokensFor(property, props.kit)[0] ?? 'inherit')
  adding.value = ''
}
</script>

<template>
  <div class="style-when-rule" :data-rule="number">
    <div class="style-when-rule-head">
      <IfField class="style-when-rule-if" :model-value="rule.if || undefined" :values="values" @update:model-value="setCondition" />
      <BaseButton
        v-if="!readOnly"
        icon="i-lucide-trash-2"
        size="xs"
        color="neutral"
        variant="ghost"
        :aria-label="`Remove style when ${number}`"
        @click="emit('remove')"
      />
    </div>
    <InspectorRow v-for="(value, property) in rule.style" :key="property" :label="String(property)" code>
      <SuggestInput
        :model-value="value"
        :items="tokensFor(String(property), kit)"
        :swatch="isColour(String(property)) ? colourOf : undefined"
        :disabled="readOnly"
        :aria-label="`${property} when ${number}`"
        size="xs"
        variant="soft"
        @change="setStyle(String(property), $event.trim() || undefined)"
      />
      <template v-if="!readOnly" #actions>
        <BaseButton
          icon="i-lucide-minus"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="`Remove ${property} when ${number}`"
          @click="setStyle(String(property), undefined)"
        />
      </template>
    </InspectorRow>
    <BaseInput
      v-if="!readOnly"
      v-model="adding"
      size="xs"
      variant="ghost"
      icon="i-lucide-plus"
      placeholder="Add a property: opacity, color…"
      :aria-label="`Add a property to style when ${number}`"
      @keydown.enter.prevent="addProperty"
      @blur="addProperty"
    />
  </div>
</template>

<style scoped>
.style-when-rule {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.style-when-rule + .style-when-rule {
  padding-top: 0.5rem;
  border-top: 1px solid var(--editor-border);
}

.style-when-rule-head {
  display: flex;
  gap: 0.25rem;
  align-items: flex-start;
}

.style-when-rule-if {
  flex: 1;
  min-width: 0;
}
</style>
