<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseInput, BaseSelect, BaseSwitch, SuggestInput } from '@curlytail/pegboard'
import { OP_LABELS, opsFor } from './conditions'
import type { Rule, RulePath } from './conditions'

const props = defineProps<{ rule: Rule; paths: readonly RulePath[] }>()
const emit = defineEmits<{ change: [rule: Rule]; remove: [] }>()

const typeOf = (path: string) => props.paths.find((each) => each.path === path)?.type
const ops = computed(() => opsFor(typeOf(props.rule.path)).map((op) => ({ value: op, label: OP_LABELS[op] })))
function set(change: Partial<Rule>) {
  const next = { ...props.rule, ...change }
  const offered = opsFor(typeOf(next.path))
  emit('change', offered.includes(next.op) ? next : { ...next, op: offered[0]! })
}
</script>

<template>
  <div class="match-rule">
    <div class="match-rule-head">
      <SuggestInput
        class="match-rule-path"
        :model-value="rule.path"
        :items="paths.map((each) => each.path)"
        placeholder="type"
        icon="i-lucide-database"
        size="xs"
        variant="none"
        aria-label="What it reads"
        @update:model-value="set({ path: String($event) })"
      />
      <BaseButton
        class="match-rule-remove"
        icon="i-lucide-x"
        size="xs"
        color="neutral"
        variant="ghost"
        aria-label="Remove the rule"
        @click="emit('remove')"
      />
    </div>
    <div class="match-rule-test">
      <BaseSelect
        class="match-rule-op"
        :model-value="rule.op"
        :items="ops"
        size="xs"
        variant="none"
        aria-label="Test"
        @update:model-value="set({ op: $event as Rule['op'] })"
      />
      <BaseInput
        v-if="rule.op !== 'exists'"
        class="match-rule-value"
        :model-value="rule.text"
        :placeholder="rule.op === 'in' || rule.op === 'includesAny' ? 'a, b, c' : 'video'"
        size="xs"
        variant="outline"
        aria-label="Value"
        @update:model-value="set({ text: String($event) })"
      />
      <BaseSwitch class="match-rule-not" :model-value="rule.negate" label="Not" size="xs" @update:model-value="set({ negate: !!$event })" />
    </div>
  </div>
</template>

<style scoped>
.match-rule {
  display: flex;
  flex-direction: column;
  border-radius: calc(var(--editor-radius-base) * 2);
  background-color: color-mix(in oklab, var(--editor-field) 70%, transparent);
}

.match-rule-head {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--editor-border);
  padding-inline-end: 0.25rem;
}

/* The path's input is SuggestInput's own, which a scoped class doesn't reach. */
.match-rule-head > :deep(:first-child) {
  flex: 1;
  min-width: 0;
  font-family: var(--editor-font-mono);
}

.match-rule-test {
  display: flex;
  gap: 0.375rem;
  align-items: center;
  padding: 0.25rem 0.375rem;
}

.match-rule-value {
  flex: 1;
  min-width: 0;
  font-family: var(--editor-font-mono);
}

.match-rule-not {
  flex: none;
  margin-inline-start: auto;
}
</style>
