<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { exampleOf } from '../../lib/guides'
import CodeExample from '../CodeExample/CodeExample.vue'

const props = defineProps<{ guideId: string; file: string; wide?: boolean; tall?: boolean }>()
const example = computed(() => exampleOf(props.guideId, props.file))

// The whole file, styles too: what's shown is what's drawn above it, to copy as it is.
const code = ref('')
watch(example, async ({ source }) => (code.value = await source()), { immediate: true })
</script>

<template>
  <section class="guide-example" :aria-label="`Example: ${file}`" :data-wide="wide || undefined" :data-tall="tall || undefined">
    <div class="guide-example-result">
      <component :is="example.component" />
    </div>
    <div class="guide-example-code">
      <CodeExample :code="code" lang="vue" :title="file" flat />
    </div>
  </section>
</template>

<style scoped src="./styles/GuideExample.css"></style>
