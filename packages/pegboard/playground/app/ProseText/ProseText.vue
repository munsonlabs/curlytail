<script setup lang="ts">
import { computed } from 'vue'

/** A sentence from a code comment, its `backticked` words drawn as code. */
const props = withDefaults(defineProps<{ text?: string }>(), { text: '' })
const parts = computed(() => props.text.split('`').map((words, index) => ({ words, code: index % 2 === 1 })))
</script>

<template>
  <span
    ><template v-for="(part, index) in parts" :key="index"
      ><code v-if="part.code" class="prose-code">{{ part.words }}</code
      ><template v-else>{{ part.words }}</template></template
    ></span
  >
</template>

<style scoped src="./styles/ProseText.css"></style>
