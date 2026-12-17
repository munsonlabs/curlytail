<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Tweet',
  label: 'Post on X',
  icon: 'i-lucide-twitter',
  group: 'Embeds',
  container: false,
  clickable: false,
  props: {
    id: { type: 'string', default: '', accepts: ['string', 'number'] },
  },
  tokens: [{ name: 'embed-radius', default: 'var(--w-radius-md)' }],
} satisfies BlockSpec
</script>

<script setup lang="ts">
import type { PropType } from 'vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { EmbedTweet } from '../../types'
import { blockProps, toText } from '../builtin/shared'

defineOptions({ name: 'CurlytailTweet' })
const props = defineProps({
  ...blockProps(spec),
  // The kit's, never the widget's: `createTweetBlock`.
  embed: { type: Function as PropType<EmbedTweet>, default: undefined },
})

const element = ref<HTMLElement>()
const id = computed(() => toText(props.id).trim())
const address = computed(() => `https://x.com/i/status/${encodeURIComponent(id.value)}`)

let stop: (() => void) | void
function draw(): void {
  stop?.()
  stop = undefined
  if (!props.embed || !id.value || !element.value) return
  // The widget's own scheme, which may not be the page's.
  const theme = getComputedStyle(element.value).colorScheme.includes('dark') ? 'dark' : 'light'
  stop = props.embed(element.value, { id: id.value, theme })
}

onMounted(draw)
// After the redraw, so a post whose id has just come has its element to draw in.
watch([id, () => props.embed], draw, { flush: 'post' })
onBeforeUnmount(() => stop?.())
</script>

<!-- Till the app's embed draws it, or with none, a link to the post. -->
<template>
  <div v-if="id" ref="element" class="w-tweet">
    <a v-if="!props.embed" class="w-tweet-link" :href="address" target="_blank" rel="noopener">Post on X · {{ id }}</a>
  </div>
</template>

<style>
.w-tweet-link {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--w-space-3);
  border: 1px dashed var(--w-border);
  border-radius: var(--w-embed-radius);
  color: var(--w-muted);
  font-size: var(--w-caption-size);
  text-decoration: none;
}
</style>
