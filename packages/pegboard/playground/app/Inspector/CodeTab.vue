<script setup lang="ts">
import { computed } from 'vue'
import type { Entry } from '../../lib/catalogue'
import type { LiveProps } from '../../lib/liveProps'
import CodeExample from '../CodeExample/CodeExample.vue'

const props = defineProps<{ entry: Entry; live: LiveProps }>()
const fileName = computed(() => `${props.entry.file.split('/').at(-1)}.vue`)
</script>

<template>
  <div class="code-tab">
    <section v-if="entry.controls && live.changed.value" class="code-tab-yours" aria-label="Your props as code">
      <CodeExample :code="live.markup.value" lang="vue-html" title="Your props" copy-label="Copy" />
    </section>
    <p class="code-tab-note">
      The full showcase, to read: it may use the playground’s own pieces, which an app doesn’t have. To start, copy Usage on About.
    </p>
    <CodeExample :source="entry.source" :title="`Full showcase · ${fileName}`" :copy-label="live.changed.value ? 'Copy the demo' : 'Copy'" flat />
  </div>
</template>

<style scoped src="./styles/CodeTab.css"></style>
