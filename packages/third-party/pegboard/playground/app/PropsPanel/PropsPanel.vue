<script setup lang="ts">
import { BaseButton, BaseInput, BaseSelect, BaseSwitch, NumberField, type NumberValue } from '@munsonlabs/pegboard'
import type { Control } from '../../lib/controls'
import type { LiveProps } from '../../lib/liveProps'

const props = defineProps<{ live: LiveProps }>()
const values = props.live.values
const inputId = (field: Control) => `props-panel-${field.prop}`
const choiceNames = (field: Control) => (field.choices ?? []).map(String)
const choose = (field: Control, name: unknown) => (values.value[field.prop] = field.choices?.find((choice) => String(choice) === name))
</script>

<template>
  <div class="props-panel">
    <header class="props-panel-head">
      <p class="props-panel-text">Set its props: the part on the stage follows them.</p>
      <BaseButton
        size="xs"
        color="neutral"
        variant="link"
        icon="i-lucide-rotate-ccw"
        label="Reset"
        :disabled="!live.changed.value"
        @click="live.reset"
      />
    </header>
    <div class="props-panel-fields">
      <div v-for="field in live.fields.value" :key="field.prop" class="props-panel-field">
        <label :for="field.kind === 'number' ? undefined : inputId(field)" class="props-panel-name">{{ field.label }}</label>
        <BaseSwitch v-if="field.kind === 'switch'" :id="inputId(field)" v-model="values[field.prop] as boolean" size="sm" />
        <BaseSelect
          v-else-if="field.kind === 'select'"
          :id="inputId(field)"
          :model-value="String(values[field.prop] ?? '')"
          :items="choiceNames(field)"
          size="sm"
          class="props-panel-input"
          @update:model-value="choose(field, $event)"
        />
        <NumberField
          v-else-if="field.kind === 'number'"
          v-model="values[field.prop] as NumberValue"
          :name="field.label"
          label="#"
          class="props-panel-input"
        />
        <BaseInput v-else :id="inputId(field)" v-model="values[field.prop] as string" size="sm" class="props-panel-input" />
      </div>
    </div>
  </div>
</template>

<style scoped src="./styles/PropsPanel.css"></style>
