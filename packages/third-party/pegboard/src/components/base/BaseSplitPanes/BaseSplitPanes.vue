<script setup lang="ts">
import { computed, ref } from 'vue'
import { SplitterGroup, SplitterPanel, SplitterResizeHandle } from 'reka-ui'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import { useStored } from '../../../composables/useStored'
import type { BaseSplitPanesProps } from './scripts/BaseSplitPanes.types'

const props = withDefaults(defineProps<BaseSplitPanesProps>(), { orientation: 'horizontal', stack: true })
const emit = defineEmits<{ layout: [sizes: number[]] }>()
defineSlots<Record<string, (props: { collapsed: boolean; collapse: () => void; expand: () => void; resize: (size: number) => void }) => unknown>>()

const stored = props.storageKey ? useStored<number[] | null>(props.storageKey, null) : ref<number[] | null>(null)
const narrow = useNarrowScreen()
const labels = useLabels()
const shownOrientation = computed(() => (props.stack && narrow.value ? 'vertical' : props.orientation))
const storedFits = computed(() => stored.value?.length === props.panes.length)

const startingSize = (index: number) => (storedFits.value ? stored.value![index] : props.panes[index].size)
const handleName = (index: number) => fillLabel(labels.value.splitPanesResize, { pane: props.panes[index].label ?? props.panes[index].id })

function remember(sizes: number[]) {
  if (props.storageKey) stored.value = sizes
  emit('layout', sizes)
}
</script>

<template>
  <SplitterGroup :direction="shownOrientation" data-slot="root" :class="ui?.root" @layout="remember">
    <template v-for="(pane, index) in panes" :key="pane.id">
      <SplitterResizeHandle v-if="index" :aria-label="handleName(index - 1)" data-slot="handle" :class="['base-split-handle', ui?.handle]" />
      <SplitterPanel
        v-slot="{ isCollapsed, collapse, expand, resize }"
        :id="pane.id"
        :order="index"
        :default-size="startingSize(index)"
        :min-size="pane.minSize"
        :max-size="pane.maxSize"
        :collapsible="pane.collapsible"
        :collapsed-size="pane.collapsedSize"
        data-slot="pane"
        :class="['base-split-pane', ui?.pane]"
      >
        <slot :name="pane.id" :collapsed="isCollapsed" :collapse="collapse" :expand="expand" :resize="resize" />
      </SplitterPanel>
    </template>
  </SplitterGroup>
</template>

<style scoped src="./styles/BaseSplitPanes.css"></style>
