<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, CopyButton, DocsPageHead, DocsPager, Prose } from '@curlytail/pegboard'
import { site } from 'virtual:docs-site'
import { SOURCE, aroundOf, editLinkFor, pageAt } from './navigation'

const props = defineProps<{ path: string }>()
const page = computed(() => pageAt(site, props.path)!)
const group = computed(() => page.value.group ?? site.tabs.find((tab) => tab.path === page.value.tab)?.title)
const around = computed(() => aroundOf(site, page.value))
const raw = computed(() => `/raw${page.value.path}.md`)
const editLink = computed(() => editLinkFor(page.value))

async function pageMarkdown() {
  const answer = await fetch(raw.value)
  if (!answer.ok) throw new Error(`${raw.value} answered ${answer.status}`)
  return answer.text()
}
</script>

<template>
  <article v-if="page.tab" class="markdown-page">
    <DocsPageHead :title="page.title" :description="page.description" :eyebrow="group">
      <template #actions>
        <CopyButton :text="pageMarkdown" label="Copy page" copied-label="Copied" icon="i-lucide-copy" />
        <BaseButton :to="raw" target="_blank" label="View as Markdown" icon="i-lucide-file-text" color="neutral" variant="ghost" />
      </template>
    </DocsPageHead>
    <Prose><slot /></Prose>
    <footer class="markdown-page-foot">
      <BaseButton :to="editLink" target="_blank" label="Edit this page" icon="i-lucide-pencil" color="neutral" variant="link" size="sm" />
      <BaseButton
        :to="`${SOURCE}/issues/new/choose`"
        target="_blank"
        label="Report an issue"
        icon="i-lucide-bug"
        color="neutral"
        variant="link"
        size="sm"
      />
    </footer>
    <DocsPager v-bind="around" />
  </article>
  <div v-else><slot /></div>
</template>

<style scoped>
.markdown-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  max-width: 48rem;
}

.markdown-page-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-block-start: 1rem;
  padding-block-start: 1.5rem;
  border-block-start: 1px solid var(--editor-border);
}
</style>
