<script setup lang="ts">
import { computed, ref, unref, watch } from 'vue'
import EditorSheet from '../../../../components/overlays/EditorSheet/EditorSheet.vue'
import { followSwipe, panelAlong } from './scripts/sheetSwipe'
import BaseButton from '../../../../components/base/BaseButton/BaseButton.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { DockSheetProps } from './scripts/DockSheet.types'

const props = defineProps<DockSheetProps>()
const labels = useLabels()
// `useDocks()`'s answer, or it wrapped in `reactive()`, as DockSide and DockGroup take it.
const panel = computed(() => unref(props.docks.sheetPanel))
const panelList = computed(() => unref(props.docks.panelList))
const others = computed(() => panelList.value.filter((each) => each.id !== panel.value?.id))

// Which side the panel shown slides in from: the next one's from the end of the line, the one before's from its start;
// none as the sheet opens, which slides up by itself.
const slideFrom = ref<'start' | 'end'>()
watch(
  () => panel.value?.id,
  (now, before) => {
    const order = panelList.value.map((each) => each.id)
    slideFrom.value = now && before ? (order.indexOf(now) > order.indexOf(before) ? 'end' : 'start') : undefined
  },
)

function swipe(event: PointerEvent) {
  followSwipe(event, (step) => {
    const next = panel.value && panelAlong(panelList.value, panel.value.id, step)
    if (next) props.docks.showPanel(next)
  })
}
</script>

<template>
  <EditorSheet
    :open="!!panel"
    :title="panel?.label ?? ''"
    :modal="false"
    expands
    :content="{ onPointerdown: swipe }"
    @update:open="(open) => open || docks.closeSheet()"
  >
    <template #actions>
      <slot v-if="panel" name="actions" :panel="panel">
        <component :is="panel.actions" v-if="panel.actions" />
      </slot>
      <BaseButton
        v-for="other in others"
        :key="other.id"
        :icon="other.icon"
        color="neutral"
        variant="ghost"
        :aria-label="fillLabel(labels.dockShowPanel, { panel: other.label ?? other.id })"
        @click="docks.showPanel(other.id)"
      />
    </template>
    <template #body>
      <div v-if="panel" :key="panel.id" data-slot="panel" :class="['dock-sheet-panel', ui?.panel]" :data-slide-from="slideFrom">
        <slot :panel="panel" />
      </div>
    </template>
  </EditorSheet>
</template>

<style scoped src="./styles/DockSheet.css"></style>
