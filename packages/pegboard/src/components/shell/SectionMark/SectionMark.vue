<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { SectionMarkProps } from './scripts/SectionMark.types'

defineProps<SectionMarkProps>()
</script>

<template>
  <div data-slot="root" :class="['section-mark', ui?.root]" aria-hidden="true">
    <span data-slot="frame" :class="['section-mark-frame', ui?.frame]"
      ><BaseIcon :name="icon" data-slot="icon" :class="['section-mark-icon', ui?.icon]"
    /></span>
  </div>
</template>

<style scoped src="./styles/SectionMark.css"></style>
