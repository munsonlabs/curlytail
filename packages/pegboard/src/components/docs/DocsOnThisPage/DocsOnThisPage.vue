<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useLabels } from '../../../composables/useLabels'
import { headingInView } from './scripts/headingInView'
import type { DocsOnThisPageProps } from './scripts/DocsOnThisPage.types'

const props = withDefaults(defineProps<DocsOnThisPageProps>(), { offset: 128 })
const labels = useLabels()
const inView = ref<string>()

function findInView() {
  inView.value = headingInView(props.headings, props.offset)
}

onMounted(() => {
  findInView()
  useEventListener(window, 'scroll', findInView, { passive: true })
  useEventListener(window, 'resize', findInView, { passive: true })
})
watch(
  () => props.headings,
  () => nextTick(findInView),
)
</script>

<template>
  <nav data-slot="root" :class="['docs-on-this-page', ui?.root]" :aria-label="label ?? labels.docsOnThisPage">
    <p data-slot="title" :class="['docs-on-this-page-title', ui?.title]">{{ label ?? labels.docsOnThisPage }}</p>
    <ul data-slot="list" :class="['docs-on-this-page-list', ui?.list]">
      <li v-for="heading in headings" :key="heading.id" :data-depth="heading.depth">
        <a
          :href="`#${heading.id}`"
          data-slot="link"
          :class="['docs-on-this-page-link', ui?.link]"
          :aria-current="heading.id === inView ? 'location' : undefined"
          >{{ heading.text }}</a
        >
      </li>
    </ul>
  </nav>
</template>

<style scoped src="./styles/DocsOnThisPage.css"></style>
