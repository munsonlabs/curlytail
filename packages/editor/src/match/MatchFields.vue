<script setup lang="ts">
import { computed } from 'vue'
import { matchDefinition } from '@curlytail/core/definitions'
import { BaseButton, BaseCaption } from '@curlytail/pegboard'
import { emptyRule, matchOf, samplePaths } from './conditions'
import type { Rule } from './conditions'
import MatchRule from './MatchRule.vue'

const rules = defineModel<Rule[]>('rules', { required: true })
const props = withDefaults(defineProps<{ samples?: readonly unknown[] }>(), { samples: () => [] })

const paths = computed(() => samplePaths(props.samples))
// Asked as a widget of these tests alone would be, so they take exactly what they would in its widget.
const taken = computed(() => {
  const match = matchOf(rules.value)
  return props.samples.filter((sample) => matchDefinition(sample, [{ version: 2, id: 'rules', match, root: { id: 'root', type: 'Text' } }])).length
})

const replace = (at: number, rule: Rule) => (rules.value = rules.value.map((each, index) => (index === at ? rule : each)))
const remove = (at: number) => (rules.value = rules.value.filter((_, index) => index !== at))
</script>

<template>
  <div class="match-fields">
    <BaseCaption v-if="!rules.length" text="No rules: it draws for any data, unless a widget before it takes the data first." />
    <!-- By place: a rule has no id, and each edit makes a new one, so keying by it would redraw it as it's typed in. -->
    <template v-for="(rule, at) in rules" :key="at">
      <span v-if="at" class="match-fields-and">and</span>
      <MatchRule :rule="rule" :paths="paths" @change="replace(at, $event)" @remove="remove(at)" />
    </template>
    <div class="match-fields-foot">
      <BaseButton
        class="match-fields-add"
        label="Add a rule"
        icon="i-lucide-plus"
        size="xs"
        color="neutral"
        variant="ghost"
        @click="rules = [...rules, emptyRule()]"
      />
      <span class="match-fields-taken"> Takes <strong class="match-fields-taken-count">{{ taken }}</strong> of {{ samples.length }} samples </span>
    </div>
  </div>
</template>

<style scoped>
.match-fields {
  display: flex;
  flex-direction: column;
}

.match-fields-and {
  align-self: flex-start;
  margin-inline-start: 1.5rem;
  padding: 0.125rem 0.375rem;
  border-inline-start: 1px dashed var(--editor-border-strong);
  color: var(--editor-text-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.match-fields-foot {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  padding-top: 0.5rem;
}

.match-fields-taken {
  margin-inline-start: auto;
  color: var(--editor-text-muted);
  font-size: 0.75rem;
  line-height: 1rem;
}

.match-fields-taken-count {
  color: var(--editor-text);
}
</style>
