<script setup lang="ts">
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { ImageTileProps } from './scripts/ImageTile.types'

defineProps<ImageTileProps>()
const emit = defineEmits<{
  pick: []
  remove: []
}>()
const labels = useLabels()
</script>

<template>
  <div data-slot="root" :class="['image-tile', ui?.root]" :data-selected="selected || undefined">
    <button
      type="button"
      data-slot="pick"
      :class="['image-tile-pick', ui?.pick]"
      :aria-label="fillLabel(labels.imageTilePick, { name: image.name })"
      :aria-pressed="selected"
      @click="emit('pick')"
    >
      <img data-slot="picture" :class="['image-tile-picture', ui?.picture]" :src="image.url" alt="" loading="lazy" />
      <span data-slot="name" :class="['image-tile-name', ui?.name]" :title="image.name">{{ image.name }}</span>
    </button>
    <BaseButton
      icon="i-lucide-x"
      size="xs"
      color="neutral"
      variant="solid"
      :class="['image-tile-remove', ui?.remove]"
      :aria-label="fillLabel(labels.imageTileRemove, { name: image.name })"
      :disabled="busy"
      @click="emit('remove')"
    />
  </div>
</template>

<style scoped src="./styles/ImageTile.css"></style>
