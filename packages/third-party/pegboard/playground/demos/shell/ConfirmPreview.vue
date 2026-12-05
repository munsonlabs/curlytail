<script setup lang="ts">
import { BaseButton, EditorPill } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorPill>
    <BaseButton label="Delete" icon="i-lucide-trash-2" color="neutral" variant="ghost" />
  </EditorPill>
  <EditorPill>
    <BaseButton label="Delete it?" icon="i-lucide-trash-2" color="error" variant="soft" />
  </EditorPill>
</template>
