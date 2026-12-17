<script setup lang="ts" generic="Entry extends PromptThreadEntry">
import { computed, nextTick, ref, watch } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import AiOrb from '../AiOrb/AiOrb.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useElapsed } from '../../../composables/useElapsed'
import { formatDuration } from '../../../utils/formatDuration'
import { prefersReducedMotion } from '../../../utils/motion'
import type { PromptThreadEntry, PromptThreadStep } from '../../../types/ai'
import type { PromptThreadProps } from './scripts/PromptThread.types'

const props = defineProps<PromptThreadProps<Entry>>()
defineSlots<{ entry?(props: { entry: Entry }): unknown }>()
const labels = useLabels()
const root = ref<HTMLElement>()

const STEP_ICONS = { done: 'i-lucide-circle-check', failed: 'i-lucide-circle-x', active: 'i-lucide-loader-circle' } as const

const thinking = computed(() => props.entries.findLast((entry) => entry.status === 'running'))
const { text: thinkingFor } = useElapsed(() => thinking.value?.at, { running: () => !!thinking.value })
const timeOf = (entry: PromptThreadEntry) =>
  entry.status === 'running'
    ? fillLabel(labels.value.promptThreadThinking, { time: thinkingFor.value })
    : formatDuration((entry.endedAt ?? entry.at) - entry.at)
const detailOf = (step: PromptThreadStep) => (step.state === 'active' && step.live) || step.detail

// The newest at the bottom, in view as each step comes.
watch(
  () => props.entries.map((entry) => `${entry.id}:${entry.steps?.length ?? 0}:${entry.status}`).join(),
  async () => {
    await nextTick()
    root.value?.scrollTo({ top: root.value.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  },
  { immediate: true },
)
</script>

<template>
  <div ref="root" role="log" :aria-label="label ?? labels.promptThread" data-slot="root" :class="['prompt-thread', ui?.root]">
    <article v-for="entry in entries" :key="entry.id" data-slot="entry" :class="['prompt-thread-entry', ui?.entry]">
      <div data-slot="ask" :class="['prompt-thread-ask', ui?.ask]">
        <BaseIcon v-if="entry.image" name="i-lucide-image" class="prompt-thread-image" />
        <p class="prompt-thread-prompt">{{ entry.prompt }}</p>
      </div>
      <div data-slot="answer" :class="['prompt-thread-answer', ui?.answer]">
        <AiOrb :thinking="entry.status === 'running'" class="prompt-thread-orb" />
        <div class="prompt-thread-body">
          <p data-slot="meta" :class="['prompt-thread-meta', ui?.meta]">
            <span v-if="entry.label">{{ entry.label }}</span>
            <span v-if="entry.label" class="prompt-thread-dot" aria-hidden="true">·</span>
            <span class="prompt-thread-time">{{ timeOf(entry) }}</span>
          </p>
          <ol v-if="entry.steps?.length" data-slot="steps" :class="['prompt-thread-steps', ui?.steps]">
            <li v-for="(step, at) in entry.steps" :key="at" data-slot="step" :class="['prompt-thread-step', ui?.step]" :data-state="step.state">
              <BaseIcon :name="STEP_ICONS[step.state]" class="prompt-thread-step-icon" />
              <span class="prompt-thread-step-text">
                <span>{{ step.label }}</span>
                <span v-if="detailOf(step)" class="prompt-thread-step-detail">{{ detailOf(step) }}</span>
              </span>
            </li>
          </ol>
          <p v-if="entry.note && entry.status !== 'running'" data-slot="note" :class="['prompt-thread-note', ui?.note]" :data-status="entry.status">
            <span>{{ entry.note }}</span> <span v-if="entry.summary" class="prompt-thread-summary">{{ entry.summary }}</span>
          </p>
          <slot name="entry" :entry="entry" />
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped src="./styles/PromptThread.css"></style>
