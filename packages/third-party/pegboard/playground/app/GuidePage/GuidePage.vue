<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BaseIcon } from '@munsonlabs/pegboard'
import { GUIDES, playgroundLink, type Guide } from '../../lib/guides'
import type { CodeLanguage } from '../../lib/highlight'
import { markdownBlocks, type MarkdownBlock } from '../../lib/markdown'
import { hrefTo } from '../../lib/route'
import CodeExample from '../CodeExample/CodeExample.vue'
import ProseText from '../ProseText/ProseText.vue'
import GuideExample from './GuideExample.vue'

const props = defineProps<{ guide: Guide }>()

const KINDS: Record<Guide['kind'], string> = { guide: 'Guide', recipe: 'Recipe', feature: 'Feature' }
const LANGUAGE_NAMES: Record<CodeLanguage, string> = { vue: 'Vue', 'vue-html': 'Template', ts: 'TypeScript', css: 'CSS', shellscript: 'Terminal' }

const blocks = ref<MarkdownBlock[]>([])
watch(
  () => props.guide,
  async (guide) => {
    blocks.value = []
    const text = await guide.text()
    if (guide === props.guide) blocks.value = markdownBlocks(text, playgroundLink)
  },
  { immediate: true },
)

const next = computed(() => GUIDES[GUIDES.indexOf(props.guide) + 1])
</script>

<template>
  <article class="guide-page" :aria-labelledby="`guide-${guide.id}`">
    <header class="guide-page-head">
      <span class="guide-page-kind">
        <BaseIcon :name="guide.icon" class="guide-page-kind-icon" />
        {{ KINDS[guide.kind] }}
      </span>
      <h1 :id="`guide-${guide.id}`" class="guide-page-title">{{ guide.name }}</h1>
      <p class="guide-page-lead"><ProseText :text="guide.description" /></p>
    </header>

    <template v-for="(block, index) in blocks" :key="`${guide.id}-${index}`">
      <!-- eslint-disable-next-line vue/no-v-html -- marked's output, from markdown in this package. -->
      <div v-if="block.kind === 'html'" class="guide-page-prose" v-html="block.html" />
      <CodeExample v-else-if="block.kind === 'code'" :code="block.code" :lang="block.lang" :title="block.title ?? LANGUAGE_NAMES[block.lang]" />
      <GuideExample v-else :guide-id="guide.id" :file="block.file" :wide="block.wide" :tall="block.tall" />
    </template>

    <a v-if="next && blocks.length" :href="hrefTo(next.id)" class="guide-page-next">
      <span class="guide-page-next-label">Next</span>
      <span class="guide-page-next-name">{{ next.name }}</span>
      <BaseIcon name="i-lucide-arrow-right" class="guide-page-next-icon" />
    </a>
  </article>
</template>

<style scoped src="./styles/GuidePage.css"></style>
<style src="./styles/GuidePage.prose.css"></style>
