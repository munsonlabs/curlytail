<script setup lang="ts">
import { computed } from 'vue'
import type { Test, ValueInScope } from '@curlytail/core'
import { BaseButton, BaseCaption } from '@curlytail/pegboard'
import { anyTests, emptyRule, ruleOf, testOf, testsWith } from './conditions'
import type { Rule } from './conditions'
import { describeTest } from './describeMatch'
import MatchRule from './MatchRule.vue'

// `none` says what no rule means (Always, unless it says: a layout's Any page).
const props = withDefaults(defineProps<{ modelValue?: Test; values: readonly ValueInScope[]; none?: string }>(), {
  modelValue: undefined,
  none: 'Always',
})
const emit = defineEmits<{ 'update:modelValue': [test: Test | undefined] }>()

const paths = computed(() => props.values.filter((value) => value.type !== 'action').map(({ path, type }) => ({ path, type })))
const tests = computed(() => anyTests(props.modelValue))
const setTest = (at: number, test: Test | undefined) => emit('update:modelValue', testsWith(tests.value, at, test))
const setRule = (at: number, rule: Rule) => setTest(at, testOf(rule))
const added = (): Rule => ({ ...emptyRule(), path: paths.value[0]?.path ?? '', op: 'exists' })
</script>

<template>
  <div class="if-field">
    <template v-for="(test, at) in tests" :key="at">
      <BaseCaption v-if="at" class="if-field-or" text="or" />
      <MatchRule v-if="ruleOf(test)" :rule="ruleOf(test)!" :paths="paths" @change="setRule(at, $event)" @remove="setTest(at, undefined)" />
      <div v-else class="if-field-other">
        <BaseCaption :text="describeTest(test)" />
        <BaseButton icon="i-lucide-x" size="xs" color="neutral" variant="ghost" aria-label="Remove the rule" @click="setTest(at, undefined)" />
      </div>
    </template>
    <BaseButton
      class="if-field-add"
      :label="tests.length ? 'Or another rule' : `${none}: add a rule`"
      icon="i-lucide-plus"
      size="xs"
      color="neutral"
      variant="ghost"
      @click="setRule(tests.length, added())"
    />
  </div>
</template>

<style scoped>
.if-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  container-type: inline-size;
}

.if-field-other {
  display: flex;
  gap: 0.25rem;
  align-items: center;
  justify-content: space-between;
}

.if-field-add {
  align-self: flex-start;
}
</style>
