<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  BaseButton,
  BaseIcon,
  BaseSeparator,
  EditorChoice,
  useNarrowScreen,
  usePageScheme,
  useStored,
  type ChoiceItem,
  type PageScheme,
} from '@munsonlabs/pegboard'
import type { Entry } from '../../lib/catalogue'
import type { LiveProps } from '../../lib/liveProps'
import { hrefTo } from '../../lib/route'

const props = defineProps<{ entry: Entry; scale: number; live: LiveProps; propsMode?: boolean }>()

const WIDTHS: ChoiceItem[] = [
  { value: 'phone', label: 'Phone', icon: 'i-lucide-smartphone', tip: 'A phone’s width' },
  { value: 'tablet', label: 'Tablet', icon: 'i-lucide-tablet', tip: 'A tablet’s width' },
  { value: 'full', label: 'Full', icon: 'i-lucide-monitor', tip: 'The frame’s whole width' },
]
const SCHEMES: ChoiceItem[] = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]

const narrow = useNarrowScreen()
const width = useStored('pegboard-playground:width', 'full')
const shownWidth = computed(() => (narrow.value ? 'full' : width.value))

// The frame follows the page's theme until it's given its own, and again once the page's changes.
const pageTheme = usePageScheme()
const ownScheme = ref<PageScheme>()
watch(pageTheme, () => (ownScheme.value = undefined))
const scheme = computed({
  get: () => ownScheme.value ?? pageTheme.value,
  set: (next) => (ownScheme.value = next === pageTheme.value ? undefined : next),
})
const zoomed = computed(() => ({ transform: props.scale === 1 ? undefined : `scale(${props.scale})` }))
</script>

<template>
  <section class="demo-stage" :aria-labelledby="`demo-stage-${entry.id}`" data-tour="stage">
    <header class="demo-stage-head">
      <div class="demo-stage-title-row">
        <BaseIcon :name="entry.groupIcon" class="demo-stage-kind-icon" />
        <span class="demo-stage-kind">{{ entry.group }}</span>
        <span class="demo-stage-slash" aria-hidden="true">/</span>
        <h1 :id="`demo-stage-${entry.id}`" class="demo-stage-title">{{ entry.name }}</h1>
        <template v-if="propsMode">
          <span class="demo-stage-slash" aria-hidden="true">/</span>
          <span class="demo-stage-view">Your props</span>
          <BaseButton
            :href="hrefTo(entry.id)"
            size="xs"
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-left"
            :ui="{ leadingIcon: 'editor-directional' }"
            :label="narrow ? undefined : 'Back to the sheet'"
            :aria-label="narrow ? 'Back to the sheet' : undefined"
            class="demo-stage-back"
          />
        </template>
      </div>
      <div class="demo-stage-tools editor-pill">
        <template v-if="!narrow">
          <EditorChoice v-model="width" :items="WIDTHS" label="Width" />
          <BaseSeparator orientation="vertical" />
        </template>
        <EditorChoice v-model="scheme" :items="SCHEMES" label="The demo’s theme" />
      </div>
    </header>
    <div class="demo-stage-canvas" :class="ownScheme">
      <div class="demo-stage-page" :data-width="shownWidth" :data-full="(entry.full && !propsMode) || undefined">
        <div
          v-if="propsMode && live.component.value"
          class="demo-stage-demo demo-stage-live"
          :data-wide="entry.controls?.wide || undefined"
          :style="zoomed"
        >
          <component :is="live.component.value" v-bind="live.bound.value" />
        </div>
        <component :is="entry.demo" v-else-if="entry.full" :key="entry.id" />
        <div v-else class="demo-stage-demo" :style="zoomed">
          <component :is="entry.demo" :key="entry.id" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped src="./styles/DemoStage.css"></style>
