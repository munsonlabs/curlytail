<script setup lang="ts">
import CopyButton from '../../shell/CopyButton/CopyButton.vue'
import type { ProseCodeProps } from './scripts/ProseCode.types'

defineProps<ProseCodeProps>()
</script>

<template>
  <figure data-slot="root" :class="['prose-code', ui?.root]" :data-language="language" :data-named="filename ? '' : undefined">
    <figcaption v-if="filename" data-slot="head" :class="['prose-code-head', ui?.head]">{{ filename }}</figcaption>
    <CopyButton :text="code" icon-only data-slot="copy" :class="['prose-code-copy', ui?.copy]" />
    <!-- eslint-disable-next-line vue/no-v-html -- code highlighted as the app was built (shiki's HTML), never what a reader typed. -->
    <div v-if="html" data-slot="body" :class="['prose-code-body', ui?.body]" v-html="html" />
    <pre v-else data-slot="body" :class="['prose-code-body', ui?.body]"><code>{{ code }}</code></pre>
  </figure>
</template>

<style scoped src="./styles/ProseCode.css"></style>
<style src="./styles/ProseCode.highlight.css"></style>
