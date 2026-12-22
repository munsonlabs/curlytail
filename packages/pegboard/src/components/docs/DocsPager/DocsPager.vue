<script setup lang="ts">
import DocsPagerLink from './DocsPagerLink.vue'
import { useLabels } from '../../../composables/useLabels'
import { addDocsIcons } from '../../../utils/addDocsIcons'
import type { DocsPagerProps } from './scripts/DocsPager.types'

addDocsIcons()

defineProps<DocsPagerProps>()
const labels = useLabels()
</script>

<template>
  <nav v-if="previous || next" data-slot="root" :class="['docs-pager', ui?.root]" :aria-label="label">
    <DocsPagerLink
      v-if="previous"
      :page="previous"
      :said="labels.docsPrevious"
      icon="i-lucide-arrow-left"
      :class="['docs-pager-previous', ui?.link]"
    />
    <DocsPagerLink v-if="next" :page="next" :said="labels.docsNext" icon="i-lucide-arrow-right" :class="['docs-pager-next', ui?.link]" />
  </nav>
</template>

<style scoped src="./styles/DocsPager.css"></style>
