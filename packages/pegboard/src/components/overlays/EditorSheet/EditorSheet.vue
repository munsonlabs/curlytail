<script setup lang="ts">
import { computed, ref, useAttrs, watch } from 'vue'
import BaseDrawer from '../../base/BaseDrawer/BaseDrawer.vue'
import type { EditorSheetProps } from './scripts/EditorSheet.types'

// Where one that expands settles when let go: part way up, and nearly the whole screen, as parts of the screen's height.
const PART_WAY = 0.6
const NEARLY_ALL = 0.95

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<EditorSheetProps>(), {
  modal: true,
  dismissible: true,
})
const open = defineModel<boolean>('open', { default: false })
const attrs = useAttrs()
const reached = ref(PART_WAY)
watch(open, (now) => now && (reached.value = PART_WAY))

// One that expands is drawn the screen's height, as the drawer's snap points take it to be, and slid down to where it's
// reached. What's below the screen then, part way up, its inside is kept clear of, so its end can be scrolled to.
const below = ref(0)
function measure(event: Event) {
  if (event.target !== event.currentTarget) return
  below.value = Math.max(0, Math.ceil((event.currentTarget as Element).getBoundingClientRect().bottom - window.innerHeight))
}
const style = computed(() =>
  props.expands
    ? { height: 'var(--editor-app-height)', maxHeight: 'none', paddingBottom: `${below.value}px` }
    : props.height && { height: props.height },
)
const SHEET_PARTS = {
  content: 'editor-sheet',
  handle: 'editor-sheet-handle',
  header: 'editor-sheet-header',
  container: 'editor-sheet-container',
  body: 'editor-sheet-body',
  footer: 'editor-sheet-footer',
}
const parts = computed(() => {
  const given: Record<string, string | undefined> = { ...props.ui }
  for (const [part, sheetClass] of Object.entries(SHEET_PARTS)) given[part] = [sheetClass, given[part]].filter(Boolean).join(' ')
  return given
})
const content = computed(() => ({
  ...(attrs.content as object | undefined),
  ...(style.value && { style: style.value }),
  'data-expands': props.expands || undefined,
  // Measured each time it comes to rest: in, and at each height it settles at.
  ...(props.expands && { onAnimationend: measure, onTransitionend: measure }),
  // Beside the work, using the page doesn't close it.
  ...(!props.modal && { onInteractOutside: (event: Event) => event.preventDefault() }),
}))
</script>

<template>
  <BaseDrawer
    v-model:open="open"
    v-bind="$attrs"
    side="bottom"
    :title="title"
    :description="description"
    :modal="modal"
    :overlay="modal"
    :dismissible="dismissible"
    :snap-points="expands ? [PART_WAY, NEARLY_ALL] : undefined"
    v-model:active-snap-point="reached"
    close
    :ui="parts"
    :content="content"
  >
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    <template v-if="$slots.body" #body><slot name="body" /></template>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </BaseDrawer>
</template>

<style src="./styles/EditorSheet.sheet.css"></style>
