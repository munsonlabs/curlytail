<script setup lang="ts">
import { computed } from 'vue'
import type { Kit, TokenValues } from '@curlytail/core'
import { tokenVars } from '@curlytail/core/editing'
import { type ChangeOptions, type TokenFont, TokensEditor } from '@curlytail/pegboard'
import { tokenGroups, tokenKindOf, tokensOf } from './tokenGroups'

const props = withDefaults(defineProps<{ kit: Kit; modelValue: TokenValues; fonts?: TokenFont[]; scope?: string }>(), {
  fonts: () => [],
  scope: undefined,
})
const emit = defineEmits<{ 'update:modelValue': [values: TokenValues, options?: ChangeOptions] }>()

const tokens = computed(() => tokensOf(props.kit))
const groups = computed(() => tokenGroups(props.kit))
const base = computed((): TokenValues =>
  tokenVars({ ...Object.fromEntries(tokens.value.map((token) => [token.name, token.default ?? ''])), ...props.kit.themes[0]?.values }),
)
const keyOf = (name: string) => `--w-${name}`
</script>

<template>
  <TokensEditor
    :model-value="modelValue"
    :tokens="tokens"
    :base="base"
    :key-of="keyOf"
    :groups="groups"
    :kind-of="tokenKindOf"
    :fonts="fonts"
    light-dark
    :scope="scope"
    @update:model-value="(values, options) => emit('update:modelValue', values, options)"
  />
</template>
