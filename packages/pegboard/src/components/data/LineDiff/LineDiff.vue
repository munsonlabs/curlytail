<script setup lang="ts">
import { computed } from 'vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { foldUnchanged, lineDiff } from './scripts/lineDiff'
import type { LineDiffProps } from './scripts/LineDiff.types'

const props = withDefaults(defineProps<LineDiffProps>(), { context: 3 })
const labels = useLabels()
const lines = computed(() => foldUnchanged(lineDiff(props.before, props.after), props.context))
const same = computed(() => lines.value.every((line) => line.kind === 'same' || line.kind === 'folded'))
const ELEMENTS = { added: 'ins', removed: 'del', same: 'span', folded: 'span' } as const
const SIGNS = { added: '+', removed: '−', same: '', folded: '' } as const
</script>

<template>
  <p v-if="same" data-slot="same" :class="['line-diff-same', ui?.same]">{{ labels.lineDiffSame }}</p>
  <div v-else role="group" :aria-label="label ?? labels.lineDiff" data-slot="root" :class="['line-diff', ui?.root]">
    <component
      :is="ELEMENTS[line.kind]"
      v-for="(line, at) in lines"
      :key="at"
      :data-kind="line.kind"
      data-slot="line"
      :class="['line-diff-line', ui?.line]"
    >
      <span aria-hidden="true" data-slot="sign" :class="['line-diff-sign', ui?.sign]">{{ SIGNS[line.kind] }}</span>
      <span v-if="line.kind === 'folded'" data-slot="folded" :class="['line-diff-folded', ui?.folded]">{{
        fillLabel(labels.lineDiffFolded, { count: String(line.count) })
      }}</span>
      <span v-else data-slot="text" :class="['line-diff-text', ui?.text]">{{ line.text }}</span>
    </component>
  </div>
</template>

<style scoped src="./styles/LineDiff.css"></style>
