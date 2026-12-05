import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: "Around a request to the AI: a hairline that turns to the AI's colours while what's in it is focused.",
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { AiRing } from '@munsonlabs/pegboard'

const note = ref('')
</script>

<template>
  <AiRing>
    <textarea v-model="note" aria-label="A note for the AI" />
  </AiRing>
</template>`,
}
