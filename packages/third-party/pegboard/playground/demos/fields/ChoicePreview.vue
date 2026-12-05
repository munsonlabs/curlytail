<script setup lang="ts">
import { EditorChoice, EditorPill } from '@munsonlabs/pegboard'

const SCHEMES = [
  { value: 'auto', label: 'Page', icon: 'i-lucide-monitor' },
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
</script>

<template>
  <EditorPill><EditorChoice model-value="light" :items="SCHEMES" label="Scheme" /></EditorPill>
  <EditorPill>
    <EditorChoice model-value="light" :items="SCHEMES" label="Scheme" as="cycle" />
    <EditorChoice model-value="light" :items="SCHEMES" label="Scheme" as="menu" text="Scheme" />
  </EditorPill>
</template>
