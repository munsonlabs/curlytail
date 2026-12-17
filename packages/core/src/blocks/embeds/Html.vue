<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Html',
  label: 'Inline HTML',
  icon: 'i-lucide-code-xml',
  group: 'Embeds',
  container: false,
  clickable: false,
  props: {
    html: { type: 'string', default: '', accepts: ['string'] },
    allowScripts: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
  events: { link: { description: 'A link in it tapped: its address, which it then doesn’t follow itself' } },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { blockProps, toText } from '../builtin/shared'
import { prepareHtml } from './prepareHtml'

defineOptions({ name: 'CurlytailHtml' })
const props = defineProps({
  ...blockProps(spec),
  // A prop, not an emit, so it's known whether the node binds it: a link nobody hears is followed as any link is.
  onLink: { type: Function, default: undefined },
  // The kit's, never the widget's: `createHtmlBlock`.
  kitAllowsScripts: { type: Boolean, default: false },
  loadScript: { type: Function, default: undefined },
})

const prepared = computed(() => prepareHtml(toText(props.html)))

function runScripts(): void {
  if (!props.allowScripts || !props.kitAllowsScripts) return
  for (const src of prepared.value.scripts) Promise.resolve(props.loadScript?.(src)).catch(() => undefined)
}
onMounted(runScripts)
watch(prepared, runScripts)

function onClick(event: MouseEvent): void {
  const link = (event.target as Element | null)?.closest?.('a[href]')
  if (!link || !props.onLink) return
  event.preventDefault()
  props.onLink(link.getAttribute('href'))
}
</script>

<!-- Nothing before its element, not even a comment: a build that keeps comments would draw a fragment, losing its
     node's id and style. Its HTML is cleaned by prepareHtml. -->
<template>
  <div class="w-html" @click="onClick" v-html="prepared.html" />
</template>

<style>
.w-html {
  color: var(--w-text);
  font-size: var(--w-body-size);
  line-height: var(--w-body-line-height);
  overflow-wrap: anywhere;
}

/* Headings and lists drawn as such, whatever the page around the widget reset. */
.w-html :where(h2, h3, h4, h5, h6) {
  margin: var(--w-space-3) 0 var(--w-space-1);
  font-family: var(--w-title-font);
  font-weight: var(--w-title-weight);
  line-height: var(--w-title-line-height);
}

.w-html :where(h2) {
  font-size: var(--w-title-size);
}

.w-html :where(h3, h4, h5, h6) {
  font-size: var(--w-subtitle-size);
}

.w-html > :first-child {
  margin-top: 0;
}

.w-html > :last-child {
  margin-bottom: 0;
}

.w-html :where(p, ul, ol, blockquote, figure, table, pre) {
  margin: 0 0 var(--w-space-2);
}

.w-html :where(ul, ol) {
  padding-left: 1.25em;
}

.w-html :where(ul) {
  list-style: disc;
}

.w-html :where(ol) {
  list-style: decimal;
}

.w-html :where(blockquote) {
  padding-left: var(--w-space-3);
  border-left: 3px solid var(--w-border);
  color: var(--w-muted);
}

.w-html :where(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--w-radius-sm);
}

.w-html :where(a) {
  color: var(--w-link);
}
</style>
