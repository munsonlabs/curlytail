<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '../../base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useThemeMenu } from '../../../composables/useThemeMenu'

const { current, items, pickable } = useThemeMenu()
const labels = useLabels()
const name = computed(() => fillLabel(labels.value.themeButton, { theme: current.value.label }))
</script>

<template>
  <BaseDropdownMenu v-if="pickable" :items="items" :content="{ align: 'end' }">
    <BaseTooltip :text="name">
      <BaseButton :icon="current.icon" size="md" color="neutral" variant="ghost" :aria-label="name" />
    </BaseTooltip>
  </BaseDropdownMenu>
</template>
