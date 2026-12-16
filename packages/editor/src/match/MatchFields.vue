<script setup lang="ts">
import { computed } from 'vue'
import { matchDefinition } from '@curlytail/core/editing'
import { BaseBadge, BaseButton, BaseCaption, InspectorRow } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import type { Test } from '@curlytail/core'
import { emptyRule, matchOf, samplePaths } from './conditions'
import type { Rule } from './conditions'
import { describeMatch } from './describeMatch'
import MatchRule from './MatchRule.vue'

const rules = defineModel<Rule[]>('rules', { required: true })
const props = withDefaults(defineProps<{ samples?: readonly unknown[] }>(), { samples: () => [] })

const paths = computed(() => samplePaths(props.samples))
// Asked as a widget of these tests alone would be, so a rule's tests take exactly what they would in its widget.
const takes = (match: Test[]) => (sample: unknown) =>
  !!matchDefinition(sample, [{ version: 2, id: 'rules', match, root: { id: 'root', type: 'Text' } }])
const takenBy = (rule: Rule) => props.samples.filter(takes(matchOf([rule]))).length
const taken = computed(() => props.samples.map((sample, at) => ({ label: describeSample(sample, at), taken: takes(matchOf(rules.value))(sample) })))
const caption = (rule: Rule) => (rule.path.trim() ? `Takes ${takenBy(rule)} of ${props.samples.length} samples` : undefined)

const replace = (at: number, rule: Rule) => (rules.value = rules.value.map((each, index) => (index === at ? rule : each)))
const remove = (at: number) => (rules.value = rules.value.filter((_, index) => index !== at))
</script>

<template>
  <div class="match-fields">
    <BaseCaption class="match-fields-words" :text="describeMatch(matchOf(rules))" />
    <!-- By place: a rule has no id, and each edit makes a new one, so keying by it would redraw it as it's typed in. -->
    <MatchRule
      v-for="(rule, at) in rules"
      :key="at"
      :rule="rule"
      :paths="paths"
      :caption="caption(rule)"
      @change="replace(at, $event)"
      @remove="remove(at)"
    />
    <BaseButton
      class="match-fields-add"
      label="Add a rule"
      icon="i-lucide-plus"
      size="xs"
      color="neutral"
      variant="soft"
      @click="rules = [...rules, emptyRule()]"
    />
    <div v-if="samples.length" class="match-fields-samples">
      <BaseCaption text="The samples it takes" />
      <InspectorRow v-for="(sample, at) in taken" :key="at" :label="sample.label" :data-sample-taken="sample.taken">
        <BaseBadge :label="sample.taken ? 'Taken' : 'Not taken'" :color="sample.taken ? 'success' : 'neutral'" variant="soft" size="sm" />
      </InspectorRow>
    </div>
  </div>
</template>

<style scoped>
.match-fields,
.match-fields-samples {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.match-fields-add {
  align-self: flex-start;
}
</style>
