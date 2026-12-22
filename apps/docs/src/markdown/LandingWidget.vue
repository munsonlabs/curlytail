<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Widget, type Definition, type Scheme } from '@curlytail/core'
import { EditorSegmented, ProseCode, StageFrame, usePageScheme } from '@curlytail/pegboard'
import samples from 'virtual:docs-samples'
import { kit } from '../sample/kit'
import { pancakes } from '../sample/recipe'
import recipeCard from '../sample/recipe-card.json'

// Each width the switch offers: the variant it pins, and how wide the widget is drawn.
const SIZES = {
  narrow: { variant: 'narrow', width: '16rem' },
  medium: { variant: 'base', width: '21rem' },
  wide: { variant: 'wide', width: '33rem' },
}
type Size = keyof typeof SIZES

const VIEW_ITEMS = [
  { value: 'widget', label: 'Widget' },
  { value: 'json', label: 'JSON' },
]
const SIZE_ITEMS = [
  { value: 'narrow', label: 'Narrow' },
  { value: 'medium', label: 'Medium' },
  { value: 'wide', label: 'Wide' },
]
const SCHEME_ITEMS = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]

const definition = recipeCard as Definition
const view = ref('widget')
const size = ref<Size>('medium')
const picked = ref<Scheme>()
const page = usePageScheme()

// The page's scheme is known only in the browser, so the built HTML draws the widget in both and its stylesheet shows
// the page's. Once mounted, it's drawn once: in the scheme picked, else the page's.
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const scheme = computed<Scheme>(() => picked.value ?? (mounted.value ? page.value : 'light'))
const schemeModel = computed({
  get: () => scheme.value,
  set: (value: string) => (picked.value = value as Scheme),
})
const sizeModel = computed({
  get: () => size.value,
  set: (value: string) => (size.value = value as Size),
})
// Pegboard's own scheme class, so the stage behind the widget is light or dark with it.
const stageClass = computed(() => (mounted.value ? `landing-widget-stage ${scheme.value}` : 'landing-widget-stage'))
const drawn = computed(() => ({ kit, definition, data: pancakes, variant: SIZES[size.value].variant }))
</script>

<template>
  <StageFrame as="figure" class="landing-widget" :ui="{ head: 'landing-widget-head', body: stageClass }">
    <template #title>
      <EditorSegmented v-model="view" :items="VIEW_ITEMS" label="The widget, or its JSON" :ui="{ root: 'landing-widget-switch' }" />
    </template>
    <template #tools>
      <EditorSegmented v-model="sizeModel" :items="SIZE_ITEMS" label="The widget’s width" :ui="{ root: 'landing-widget-switch' }" />
      <EditorSegmented
        v-model="schemeModel"
        :items="SCHEME_ITEMS"
        label="Light or dark"
        :ui="{ root: 'landing-widget-switch', itemIcon: 'landing-widget-scheme-icon' }"
      />
    </template>
    <div v-if="view === 'widget'" class="landing-widget-frame" :style="{ width: SIZES[size].width }">
      <Widget v-if="mounted" v-bind="drawn" :scheme="scheme" />
      <template v-else>
        <Widget v-bind="drawn" scheme="light" class="landing-widget-light" />
        <Widget v-bind="drawn" scheme="dark" class="landing-widget-dark" />
      </template>
    </div>
    <ProseCode
      v-else
      v-bind="samples['recipe-card.json']!"
      filename="widgets/recipe-card.json"
      :ui="{ root: 'landing-widget-json', body: 'landing-widget-json-body' }"
    />
  </StageFrame>
</template>

<style scoped>
.landing-widget {
  min-width: 0;
  text-align: start;
}

.landing-widget :deep(.landing-widget-head) {
  flex-wrap: wrap;
  row-gap: 0.5rem;
  padding-inline-start: 0.5rem;
}

/* As tall as the tallest look, the JSON scrolling in the same room, so switching never moves what's below. */
.landing-widget :deep(.landing-widget-stage) {
  flex: none;
  align-items: center;
  justify-content: center;
  height: 24rem;
  padding: 1.5rem 1rem;
}

.landing-widget-frame {
  max-width: 100%;
  transition: width var(--editor-duration-slow) var(--editor-ease-in-out);
}

.landing-widget-dark {
  display: none;
}

.dark .landing-widget-light {
  display: none;
}

.dark .landing-widget-dark {
  display: block;
}

.landing-widget-json {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  min-height: 0;
  margin-block: -0.75rem;
}

.landing-widget :deep(.landing-widget-json-body) {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

/* On the narrowest phones the switches fit only in words. */
@media (max-width: 24rem) {
  .landing-widget-switch {
    --editor-segmented-step-item-padding-inline: 0.3125rem;
  }

  .landing-widget :deep(.landing-widget-scheme-icon) {
    display: none;
  }
}
</style>
