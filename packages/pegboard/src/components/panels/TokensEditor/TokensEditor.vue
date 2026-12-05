<script setup lang="ts">
import { computed, ref } from 'vue'
import TokenRow from './TokenRow.vue'
import { groupTokens, tokenKind } from './scripts/tokens'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseInput from '../../base/BaseInput/BaseInput.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { ChangeOptions } from '../../../types/fields'
import type { Token, TokensEditorProps, TokenValues } from './scripts/TokensEditor.types'

const props = withDefaults(defineProps<TokensEditorProps>(), {
  base: () => ({}),
  keyOf: (name: string) => name,
  groups: () => [],
  kindOf: tokenKind,
  fonts: () => [],
  swatches: () => [],
  colourOf: (value: string) => (/var\(/.test(value) ? '' : value),
  lightDark: true,
  scope: '',
  modelValue: () => ({}),
})
const emit = defineEmits<{ 'update:modelValue': [values: TokenValues, options?: ChangeOptions] }>()
const labels = useLabels()

const search = ref('')
const onlyChanged = ref(false)

const valueOf = (token: Token) => props.modelValue[props.keyOf(token.name)]
const before = (token: Token) => props.base[props.keyOf(token.name)] ?? props.base[token.name] ?? token.default ?? ''
const isShown = (token: Token) =>
  (!search.value || token.name.includes(search.value.trim().toLowerCase())) && (!onlyChanged.value || valueOf(token) !== undefined)

const groups = computed(() => groupTokens(props.tokens.filter(isShown), props.groups))
const changedCount = computed(() => Object.keys(props.modelValue).length)

function set(token: Token, value: string | undefined, options?: ChangeOptions) {
  const values = { ...props.modelValue }
  if (value === undefined || value === '') delete values[props.keyOf(token.name)]
  else values[props.keyOf(token.name)] = value
  emit('update:modelValue', values, options)
}
</script>

<template>
  <div data-slot="root" :class="['tokens-editor', ui?.root]">
    <div data-slot="toolbar" :class="['tokens-editor-toolbar', ui?.toolbar]">
      <BaseInput
        v-model="search"
        icon="i-lucide-search"
        :placeholder="labels.tokensEditorFind"
        :aria-label="labels.tokensEditorFind"
        size="xs"
        :class="['tokens-editor-search', ui?.search]"
      />
      <BaseButton
        :label="changedCount ? fillLabel(labels.tokensEditorChanged, { count: String(changedCount) }) : labels.tokensEditorNoneChanged"
        size="xs"
        color="neutral"
        :variant="onlyChanged ? 'soft' : 'ghost'"
        :class="ui?.changed"
        :aria-pressed="onlyChanged"
        :disabled="!changedCount"
        @click="onlyChanged = !onlyChanged"
      />
    </div>

    <section v-for="group in groups" :key="group.label" data-slot="group" :class="['tokens-editor-group', ui?.group]">
      <h3 v-if="group.label" data-slot="groupLabel" :class="['tokens-editor-group-label', ui?.groupLabel]">{{ group.label }}</h3>
      <TokenRow
        v-for="token in group.tokens"
        :key="token.name"
        :token="token"
        :kind="kindOf(token, valueOf(token) ?? before(token))"
        :model-value="valueOf(token)"
        :before="before(token)"
        :fonts="fonts"
        :swatches="swatches"
        :colour-of="colourOf"
        :light-dark="lightDark"
        :scope="scope"
        :class="ui?.item"
        @update:model-value="(value, options) => set(token, value, options)"
      />
    </section>
    <p v-if="!groups.length" data-slot="empty" :class="['tokens-editor-empty', ui?.empty]">{{ labels.tokensEditorNoMatch }}</p>
  </div>
</template>

<style scoped src="./styles/TokensEditor.css"></style>
