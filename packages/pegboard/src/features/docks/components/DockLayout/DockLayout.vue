<script setup lang="ts">
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import { returnTo, spawnFrom } from '../../../../utils/motion'
import { SIDES } from '../../scripts/layout'
import DockDropZones from '../DockDropZones/DockDropZones.vue'
import DockGroup from '../DockGroup/DockGroup.vue'
import DockSheet from '../DockSheet/DockSheet.vue'
import DockSide from '../DockSide/DockSide.vue'
import type { DockSideName } from '../../../../types/docks'
import type { DockLayoutProps, DockLayoutSlots } from './scripts/DockLayout.types'

const props = defineProps<DockLayoutProps>()
defineSlots<DockLayoutSlots>()

// A side opening grows out of the button of the panel opened last on it, and shrinks back into it as it closes.
// A button names the panels it opens, one or several (a menu of them), space-separated.
const buttonOf = (side: DockSideName) => document.querySelector(`[data-panel-button~="${props.docks.lastToggled[side]}"]`)?.getBoundingClientRect()
</script>

<template>
  <Transition
    v-for="side in SIDES"
    :key="side"
    :css="false"
    @enter="(element, done) => spawnFrom(element, buttonOf(side), done)"
    @leave="(element, done) => returnTo(element, buttonOf(side), done)"
  >
    <DockSide v-if="docks.openOn(side)" :docks="docks" :side="side" :class="['dock-layout-side', ui?.side]" :data-side="side">
      <template #group="{ group }">
        <DockGroup v-slot="{ panel }" :docks="docks" :group="group">
          <div :class="['dock-layout-panel', ui?.panel]">
            <slot name="panel" :panel="panel"><component :is="panel.component" /></slot>
          </div>
        </DockGroup>
      </template>
    </DockSide>
  </Transition>
  <DockSheet v-slot="{ panel }" :docks="docks">
    <div :class="['dock-layout-panel', ui?.panel]">
      <slot name="panel" :panel="panel"><component :is="panel.component" /></slot>
    </div>
  </DockSheet>
  <DockDropZones :docks="docks">
    <template #ghost="{ panel }">
      <span :class="['dock-layout-ghost', ui?.ghost]"
        ><BaseIcon v-if="panel?.icon" :name="panel.icon" class="dock-layout-ghost-icon" />{{ panel?.label ?? panel?.id }}</span
      >
    </template>
  </DockDropZones>
</template>

<style scoped src="./styles/DockLayout.css"></style>
