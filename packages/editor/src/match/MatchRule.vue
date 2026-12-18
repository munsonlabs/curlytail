<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseCaption, BaseInput, BaseSelect, BaseSwitch, SuggestInput } from '@curlytail/pegboard'
import { OP_LABELS, opsFor } from './conditions'
import type { Rule, RulePath } from './conditions'

const props = defineProps<{ rule: Rule; paths: readonly RulePath[]; caption?: string }>()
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
    <SuggestInput
      class="match-rule-path"
      :model-value="rule.path"
      :items="paths.map((each) => each.path)"
      placeholder="type"
      size="xs"
      variant="soft"
      aria-label="What it reads"
      @update:model-value="set({ path: String($event) })"
    />
    <BaseSelect
      class="match-rule-op"
      :model-value="rule.op"
      :items="ops"
      size="xs"
      variant="soft"
      aria-label="Test"
      @update:model-value="set({ op: $event as Rule['op'] })"
    />
    <BaseInput
      v-if="rule.op !== 'exists'"
      class="match-rule-value"
      :model-value="rule.text"
      :placeholder="rule.op === 'in' || rule.op === 'includesAny' ? 'a, b, c' : 'video'"
      size="xs"
      variant="soft"
      aria-label="Value"
      @update:model-value="set({ text: String($event) })"
    />
    <BaseSwitch class="match-rule-not" :model-value="rule.negate" label="Not" size="xs" @update:model-value="set({ negate: !!$event })" />
    <BaseButton
      class="match-rule-remove"
      icon="i-lucide-x"
      size="xs"
      color="neutral"
      variant="ghost"
      aria-label="Remove the rule"
      @click="emit('remove')"
    />
    <BaseCaption v-if="caption" class="match-rule-caption" :text="caption" />
  </div>
</template>

<style scoped>
.match-rule {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr) auto auto;
  gap: 0.25rem 0.375rem;
  align-items: center;
}

.match-rule-caption {
  grid-column: 1 / -1;
}

/* In a narrow panel, the path has a row of its own and the test and value share the next. */
@container (width < 22rem) {
  .match-rule {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto auto;
  }

  /* The path's input is SuggestInput's own, which a scoped class doesn't reach. */
  .match-rule > :deep(:first-child) {
    grid-column: 1 / -1;
  }
}
</style>
