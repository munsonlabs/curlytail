<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { IconTileProps } from './scripts/IconTile.types'

defineProps<IconTileProps>()
</script>

<template>
  <button
    type="button"
    data-slot="root"
    :class="['icon-tile', ui?.root]"
    :data-selected="selected || undefined"
    :title="name"
    :aria-pressed="selected"
  >
    <span data-slot="glyph" :class="['icon-tile-glyph', ui?.glyph]">
      <slot name="glyph" :icon="name">
        <BaseIcon :name="icon ?? name" />
      </slot>
    </span>
    <span data-slot="name" :class="['icon-tile-name', ui?.name]">{{ name }}</span>
    <span
      v-if="mark"
      data-slot="mark"
      :class="['icon-tile-mark', ui?.mark]"
      :style="{ backgroundColor: `var(--editor-${mark})` }"
      role="img"
      :aria-label="markLabel ?? mark"
    />
  </button>
</template>

<style scoped src="./styles/IconTile.css"></style>
<style src="./styles/IconTile.glyph.css"></style>
