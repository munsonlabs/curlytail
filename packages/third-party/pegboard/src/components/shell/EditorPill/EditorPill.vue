<script setup lang="ts">
import type { EditorPillProps } from './scripts/EditorPill.types'

withDefaults(defineProps<EditorPillProps>(), {
  as: 'div',
})
</script>

<template>
  <component :is="as" class="editor-bar editor-pill"><slot /></component>
</template>
