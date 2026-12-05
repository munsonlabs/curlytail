<script setup lang="ts">
import { ref, watch } from 'vue'
import { BaseButton, useCopy } from '@munsonlabs/pegboard'
import { highlight, type CodeLanguage } from '../../lib/highlight'

const props = withDefaults(
  defineProps<{
    code?: string
    source?: () => Promise<string>
    lang?: CodeLanguage
    title?: string
    inline?: boolean
    /** No edge of its own: for inside a panel, which has one. */
    flat?: boolean
    copyLabel?: string
  }>(),
  { code: '', lang: 'vue', title: 'Usage', copyLabel: 'Copy' },
)
const text = ref('')
const html = ref('')
const copy = useCopy()

// A demo's styles only lay it out: the example is its script and template.
const usage = (file: string) =>
  file
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

watch(
  () => [props.code, props.source],
  async () => {
    text.value = props.source ? usage(await props.source()) : props.code
    html.value = await highlight(text.value, props.lang)
  },
  { immediate: true },
)
</script>

<template>
  <section class="code-example" :class="{ 'code-example--inline': inline, 'code-example--flat': flat }">
    <header v-if="!inline" class="code-example-head">
      <span class="editor-label">{{ title }}</span>
      <BaseButton size="xs" color="neutral" variant="ghost" icon="i-lucide-copy" :label="copyLabel" @click="copy(text)" />
    </header>
    <!-- eslint-disable-next-line vue/no-v-html -- Shiki's own output, from code in this package. -->
    <div class="code-example-code" v-html="html" />
    <BaseButton
      v-if="inline"
      size="xs"
      color="neutral"
      variant="ghost"
      icon="i-lucide-copy"
      aria-label="Copy"
      class="code-example-copy"
      @click="copy(text)"
    />
  </section>
</template>

<style scoped src="./styles/CodeExample.css"></style>
