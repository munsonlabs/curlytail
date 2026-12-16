<script setup lang="ts">
import { computed } from 'vue'
import type { Kit, StyleRule, TokenValues, TreeNode, ValueInScope } from '@curlytail/core'
import { BaseButton, BaseTooltip, EditorSection } from '@curlytail/pegboard'
import StyleWhenRule from './StyleWhenRule.vue'
import { emptyRule, removeRule, replaceRule } from './styleWhen'

const props = defineProps<{ node: TreeNode; values: readonly ValueInScope[]; kit: Kit; vars?: TokenValues; readOnly?: boolean }>()
const emit = defineEmits<{ change: [rules: StyleRule[]] }>()
const open = defineModel<boolean>('open', { default: false })

const rules = computed(() => props.node.styleWhen ?? [])
</script>

<template>
  <EditorSection v-model:open="open" label="Style when">
    <template v-if="!readOnly" #actions>
      <BaseTooltip text="Styles for while something holds: read, live, sold out">
        <BaseButton
          icon="i-lucide-plus"
          size="xs"
          color="neutral"
          variant="ghost"
          aria-label="Add a style when"
          @click="emit('change', [...rules, emptyRule()])"
        />
      </BaseTooltip>
    </template>
    <p v-if="readOnly" class="style-when-note">The base’s, in every variant: change them on the base.</p>
    <p v-else-if="!rules.length" class="style-when-note">None: styles for while a condition on the data holds go here.</p>
    <!-- Keyed by place: a rule has no id, and each edit makes a new one, which keyed by itself would be drawn again as it's typed in. -->
    <template v-if="!readOnly">
      <StyleWhenRule
        v-for="(rule, at) in rules"
        :key="at"
        :rule="rule"
        :number="at + 1"
        :values="values"
        :kit="kit"
        :vars="vars"
        @change="(next) => emit('change', replaceRule(rules, at, next))"
        @remove="emit('change', removeRule(rules, at))"
      />
    </template>
  </EditorSection>
</template>

<style scoped>
.style-when-note {
  color: var(--editor-text-dimmed);
}
</style>
