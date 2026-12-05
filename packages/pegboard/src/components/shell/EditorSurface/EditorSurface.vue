<script setup lang="ts">
import type { EditorSurfaceProps } from './scripts/EditorSurface.types'

withDefaults(defineProps<EditorSurfaceProps>(), {
  as: 'div',
})
</script>

<template>
  <component :is="as" class="editor-bar" :class="float && 'editor-float'"><slot /></component>
</template>
