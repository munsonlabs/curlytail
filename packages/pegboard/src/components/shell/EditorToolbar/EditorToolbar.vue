<script setup lang="ts">
import { ToolbarRoot } from 'reka-ui'
import { provideTipPlacement } from './scripts/toolbarTips'
import type { EditorToolbarProps } from './scripts/EditorToolbar.types'

const props = withDefaults(defineProps<EditorToolbarProps>(), { orientation: 'horizontal', loop: true })
provideTipPlacement(() => props.orientation)
</script>

<template>
  <ToolbarRoot
    :orientation="orientation"
    :loop="loop"
    :aria-label="label"
    class="editor-bar editor-pill editor-toolbar"
    :class="float && 'editor-float'"
  >
    <slot />
  </ToolbarRoot>
</template>

<style scoped src="./styles/EditorToolbar.css"></style>
