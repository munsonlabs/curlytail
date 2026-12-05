<script setup lang="ts">
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import type { EditorIconButtonProps } from './scripts/EditorIconButton.types'

defineProps<EditorIconButtonProps>()
</script>

<template>
  <BaseButton :icon="icon" size="xs" color="neutral" variant="ghost" class="editor-icon-button" :aria-label="label" />
</template>

<style scoped src="./styles/EditorIconButton.css"></style>
