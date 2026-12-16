<script setup lang="ts">
import { computed } from 'vue'
import type { Test, ValueInScope } from '@curlytail/core'
import { BaseButton } from '@curlytail/pegboard'
import { emptyRule, ruleOf, testOf } from './conditions'
import type { Rule } from './conditions'
import MatchRule from './MatchRule.vue'

const props = defineProps<{ modelValue?: Test; values: readonly ValueInScope[] }>()
const emit = defineEmits<{ 'update:modelValue': [test: Test | undefined] }>()

const paths = computed(() => props.values.filter((value) => value.type !== 'action').map(({ path, type }) => ({ path, type })))
const rule = computed(() => ruleOf(props.modelValue))
const set = (next: Rule) => emit('update:modelValue', testOf(next))
</script>

<template>
  <div class="if-field">
    <MatchRule v-if="rule" :rule="rule" :paths="paths" @change="set" @remove="emit('update:modelValue', undefined)" />
    <BaseButton
      v-else
      label="Always: add a rule"
      icon="i-lucide-plus"
      size="xs"
      color="neutral"
      variant="ghost"
      @click="set({ ...emptyRule(), path: paths[0]?.path ?? '', op: 'exists' })"
    />
  </div>
</template>
