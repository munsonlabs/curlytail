<script setup lang="ts">
import { BaseButton, BaseDropdownMenu, useNarrowScreen } from '@munsonlabs/pegboard'

const narrow = useNarrowScreen()
const ITEMS = [
  [
    { label: 'Duplicate', icon: 'i-lucide-copy' },
    { label: 'Rename', icon: 'i-lucide-pencil' },
  ],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const }],
]
</script>

<template>
  <div class="phones">
    <BaseDropdownMenu :items="ITEMS">
      <BaseButton label="Actions" trailing-icon="i-lucide-chevron-down" color="neutral" variant="outline" />
    </BaseDropdownMenu>
    <p class="phones-text">
      {{
        narrow
          ? 'This is a phone’s screen: the menu comes up from the bottom.'
          : 'This screen is wider than a phone’s: the menu opens beside its button.'
      }}
    </p>
  </div>
</template>

<style scoped>
.phones {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  max-width: 20rem;
}
.phones-text {
  color: var(--editor-text-muted);
}
</style>
