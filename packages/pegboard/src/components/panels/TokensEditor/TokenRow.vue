<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import { lightDarkParts, setLightDarkHalf, toggleLightDark } from '../../../utils/lightDark'
import ColourSwatch from '../../fields/ColourSwatch/ColourSwatch.vue'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import GradientEditor from '../../fields/GradientEditor/GradientEditor.vue'
import NumberField from '../../fields/NumberField/NumberField.vue'
import ShadowEditor from '../../fields/ShadowEditor/ShadowEditor.vue'
import SuggestInput from '../../fields/SuggestInput/SuggestInput.vue'
import { fontStacks } from './scripts/tokens'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseInput from '../../base/BaseInput/BaseInput.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import type { ChangeOptions } from '../../../types/fields'
import type { Token, TokenFont, TokenKind } from './scripts/TokensEditor.types'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    token: Token
    kind?: TokenKind
    before?: string
    fonts?: TokenFont[]
    swatches?: string[]
    colourOf?: (value: string) => string
    lightDark?: boolean
    scope?: string
  }>(),
  {
    kind: 'text',
    before: '',
    fonts: () => [],
    swatches: () => [],
    colourOf: (value: string) => value,
    lightDark: true,
    scope: '',
  },
)
const emit = defineEmits<{ 'update:modelValue': [value: string | undefined, options?: ChangeOptions] }>()
const labels = useLabels()

const SIZE_UNITS = ['px', 'rem', 'em', '%']

const changed = computed(() => props.modelValue !== undefined)
const shown = computed(() => props.modelValue ?? props.before)
const halves = computed(() => (props.kind === 'colour' ? lightDarkParts(props.modelValue) : undefined))
const named = computed(() => ({ token: props.token.name }))
const fieldName = computed(() =>
  props.scope ? fillLabel(labels.value.tokensEditorFor, { token: props.token.name, scope: props.scope }) : props.token.name,
)
const halfName = (at: number) => fillLabel(at === 0 ? labels.value.tokensEditorLight : labels.value.tokensEditorDark, named.value)
const suggestions = computed(() => (props.kind === 'font' ? fontStacks(props.fonts, props.before, props.token.fallback) : []))
const visualEditor = computed(() => (props.kind === 'shadow' ? ShadowEditor : props.kind === 'gradient' ? GradientEditor : undefined))

const narrow = useNarrowScreen()
// Toward the canvas, from an inspector at the end of the line.
const toward = useDrawnSide('start' as const)
const editing = ref(false)

const set = (value: string | undefined, options?: ChangeOptions) => emit('update:modelValue', value, options)
const setHalf = (half: number, value: string, options?: ChangeOptions) => set(setLightDarkHalf(props.modelValue, half as 0 | 1, value), options)
</script>

<template>
  <div data-slot="item" class="token-row" :data-changed="changed || undefined">
    <div class="token-row-head">
      <ColourSwatch
        v-if="kind === 'colour' && !halves"
        :model-value="shown"
        :swatches="swatches"
        :colour-of="colourOf"
        :label="fillLabel(labels.tokensEditorPick, named)"
        @update:model-value="set"
      />
      <code class="token-row-name" :title="token.description">{{ token.name }}</code>
      <BaseTooltip v-if="kind === 'colour' && lightDark" :text="labels.tokensEditorSplit">
        <BaseButton
          icon="i-lucide-moon"
          size="xs"
          color="neutral"
          :variant="halves ? 'soft' : 'ghost'"
          :aria-pressed="!!halves"
          :aria-label="fillLabel(labels.tokensEditorSplitToken, named)"
          @click="set(toggleLightDark(shown))"
        />
      </BaseTooltip>
      <template v-if="visualEditor">
        <BaseButton
          v-if="narrow"
          icon="i-lucide-sliders-horizontal"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="fillLabel(labels.tokensEditorEdit, named)"
          @click="editing = true"
        />
        <EditorSheet v-if="narrow" v-model:open="editing" :title="token.name">
          <template #body>
            <component :is="visualEditor" :model-value="shown" :swatches="swatches" :colour-of="colourOf" @update:model-value="set" />
          </template>
        </EditorSheet>
        <BasePopover v-else v-model:open="editing" :content="{ side: toward, align: 'start', sideOffset: 8 }">
          <BaseButton
            icon="i-lucide-sliders-horizontal"
            size="xs"
            color="neutral"
            variant="ghost"
            :aria-label="fillLabel(labels.tokensEditorEdit, named)"
          />
          <template #content>
            <div class="token-row-editor">
              <component :is="visualEditor" :model-value="shown" :swatches="swatches" :colour-of="colourOf" @update:model-value="set" />
            </div>
          </template>
        </BasePopover>
      </template>
      <BaseTooltip v-if="changed" :text="fillLabel(labels.tokensEditorResetTo, { value: before })">
        <BaseButton
          icon="i-lucide-rotate-ccw"
          size="xs"
          color="warning"
          variant="ghost"
          :aria-label="fillLabel(labels.tokensEditorReset, named)"
          @click="set(undefined)"
        />
      </BaseTooltip>
    </div>

    <div v-if="halves" class="token-row-halves">
      <BaseInput
        v-for="(half, at) in halves"
        :key="at"
        :model-value="half"
        :icon="at === 0 ? 'i-lucide-sun' : 'i-lucide-moon'"
        size="xs"
        class="token-row-half"
        :aria-label="halfName(at)"
        @update:model-value="setHalf(at, String($event))"
      >
        <template #trailing>
          <ColourSwatch
            :model-value="half"
            :swatches="swatches"
            :colour-of="colourOf"
            :label="fillLabel(labels.tokensEditorPick, { token: halfName(at) })"
            @update:model-value="(value, opts) => setHalf(at, value, opts)"
          />
        </template>
      </BaseInput>
    </div>
    <SuggestInput
      v-else-if="suggestions.length"
      :model-value="modelValue ?? ''"
      :items="suggestions"
      :placeholder="before"
      size="xs"
      class="token-row-input"
      :aria-label="fieldName"
      @change="set($event.trim() || undefined)"
    />
    <NumberField
      v-else-if="kind === 'size'"
      :model-value="modelValue ?? ''"
      label="↔"
      :name="fieldName"
      :units="token.units ?? SIZE_UNITS"
      :placeholder="before"
      allow-text
      @update:model-value="(next, opts) => set(String(next) || undefined, opts)"
    />
    <BaseInput
      v-else
      :model-value="modelValue ?? ''"
      :placeholder="before"
      size="xs"
      class="token-row-input"
      :aria-label="fieldName"
      @change="set($event.target.value.trim() || undefined)"
    />
  </div>
</template>

<style scoped src="./styles/TokenRow.css"></style>
