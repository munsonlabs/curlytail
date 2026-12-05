<script setup lang="ts">
import { register } from '@munsonlabs/sigil'
import { BaseButton, BaseIcon } from '@munsonlabs/pegboard'

// A library of your own: each icon's SVG, by its name.
register('brand', {
  icons: {
    mark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/></svg>',
  },
})
</script>

<template>
  <div class="icons">
    <BaseButton icon="i-lucide-undo-2" color="neutral" variant="outline" aria-label="Undo" />
    <BaseButton icon="i-lucide-zoom-in" color="neutral" variant="outline" aria-label="Zoom in" />
    <BaseIcon name="i-brand-mark" class="icons-mark" />
    <BaseIcon name="brand:mark" class="icons-mark" />
  </div>
</template>

<style scoped>
.icons {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.icons-mark {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--editor-primary);
}
</style>
