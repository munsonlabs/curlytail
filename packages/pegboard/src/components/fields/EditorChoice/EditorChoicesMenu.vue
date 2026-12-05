<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '../../base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { choiceItems } from './scripts/choiceItems'
import type { EditorChoicesMenuProps } from './scripts/EditorChoicesMenu.types'

const props = withDefaults(defineProps<EditorChoicesMenuProps>(), {
  text: '',
})
const menuItems = computed(() => props.groups.map((group) => choiceItems(group.items, group.value, group.choose)))
</script>

<template>
  <BaseDropdownMenu :items="menuItems" :modal="false" :content="{ align: 'center' }">
    <BaseTooltip :text="label">
      <BaseButton
        :icon="icon"
        :label="text || undefined"
        trailing-icon="i-lucide-chevron-down"
        size="md"
        color="neutral"
        variant="ghost"
        class="editor-choices-menu"
        :aria-label="label"
      />
    </BaseTooltip>
  </BaseDropdownMenu>
</template>

<style scoped src="./styles/EditorChoicesMenu.css"></style>
