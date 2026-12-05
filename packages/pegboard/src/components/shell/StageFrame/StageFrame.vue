<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { StageFrameProps } from './scripts/StageFrame.types'

withDefaults(defineProps<StageFrameProps>(), { as: 'section', icon: undefined, label: undefined })
</script>

<template>
  <component :is="as" data-slot="root" :class="['editor-bar', 'stage-frame', ui?.root]">
    <header v-if="label || icon || $slots.title || $slots.tools" data-slot="head" :class="['stage-frame-head', ui?.head]">
      <div data-slot="title" :class="['stage-frame-title', ui?.title]">
        <slot name="title">
          <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['stage-frame-icon', ui?.icon]" />
          <span data-slot="label" :class="['stage-frame-label', ui?.label]">{{ label }}</span>
        </slot>
      </div>
      <div v-if="$slots.tools" data-slot="tools" :class="['stage-frame-tools', 'editor-pill', ui?.tools]"><slot name="tools" /></div>
    </header>
    <div data-slot="body" :class="['stage-frame-body', 'editor-stage', ui?.body]"><slot /></div>
    <footer v-if="$slots.foot" data-slot="foot" :class="['stage-frame-foot', ui?.foot]"><slot name="foot" /></footer>
  </component>
</template>

<style scoped src="./styles/StageFrame.css"></style>
