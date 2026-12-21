<script setup lang="ts">
import { h, markRaw } from 'vue'
import { DockLayout, useDocks } from '@/features/docks'

/** An editor's docks laid out at once, a panel on each side, each opened by its own button. */
defineProps<{ slotted?: boolean }>()
const says = (words: string) => markRaw(() => h('p', words))
const docks = useDocks({
  storageKey: `editor-docks-${Math.random()}`,
  panels: [
    { id: 'layers', label: 'Layers', icon: 'i-lucide-layers', side: 'start', open: true, component: says('What’s in Layers.') },
    { id: 'theme', label: 'Theme', icon: 'i-lucide-palette', side: 'end', open: true, component: says('What’s in Theme.') },
  ],
})
defineExpose({ docks })
</script>

<template>
  <div class="editor-docks">
    <DockLayout :docks="docks">
      <template v-if="slotted" #panel="{ panel }">
        <p>{{ panel.label }}, as the slot draws it.</p>
      </template>
    </DockLayout>
    <div class="editor-docks-buttons">
      <button v-for="panel in docks.panelList.value" :key="panel.id" type="button" :data-panel-button="panel.id" @click="docks.togglePanel(panel.id)">
        {{ panel.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.editor-docks {
  position: fixed;
  inset: 0;
}
.editor-docks-buttons {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  display: flex;
  gap: 0.5rem;
  translate: -50% 0;
}
</style>
