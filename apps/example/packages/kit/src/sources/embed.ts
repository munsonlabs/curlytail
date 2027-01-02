import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed, ref, watch } from 'vue'
import { wholeAddress } from '../feed/addresses'
import { bridgeOf } from './bridge'
import { embedAddress } from './embedAddress'

// An iframe's address goes through the app's rewrite, again when the reader's subscription changes (a subscriber's may be signed).
export const embedSource = defineSource<Story>({
  id: 'embed',
  label: 'Embed',
  fields: {
    src: { type: 'string', description: 'The page’s address: its params and story added, rewritten by the app' },
    height: { type: 'string', description: 'Its height, "320" or "50vh"; the page can change it' },
    html: { type: 'string', description: 'Inline HTML, cleaned when drawn' },
    allowScripts: { type: 'boolean', description: 'The story asks to run its scripts: only a kit made to allow them does' },
    links: { type: 'object', description: 'Opens a link inside the HTML through the app' },
    postAuthor: { type: 'string', description: 'Who posted a social post' },
    postHandle: { type: 'string', description: 'Their handle' },
    postText: { type: 'string', description: 'What they posted' },
    postUrl: { type: 'string', description: 'Where the post is' },
    postedAt: { type: 'string', description: 'When they posted it' },
  },
  setup: ({ data, context }) => {
    const bridge = bridgeOf(context)
    const withParams = computed(() => embedAddress(data.value.embed, data.value.params, data.value.id))
    const src = ref(withParams.value)
    let asked = 0
    watch(
      () => [withParams.value, bridge?.subscriber],
      async () => {
        const ask = ++asked
        const address = withParams.value
        const rewritten = address && bridge ? await bridge.rewriteAddress(address).catch(() => undefined) : undefined
        if (ask === asked) src.value = rewritten || address
      },
      { immediate: true },
    )
    return {
      src,
      height: computed(() => data.value.embedHeight ?? ''),
      html: computed(() => data.value.html ?? ''),
      allowScripts: computed(() => data.value.allowScripts === true),
      links: { open: (url: string) => bridge?.openLink(wholeAddress(url)) },
      postAuthor: computed(() => data.value.post?.author),
      postHandle: computed(() => data.value.post?.handle),
      postText: computed(() => data.value.post?.text),
      postUrl: computed(() => data.value.post?.url),
      postedAt: computed(() => data.value.post?.postedAt),
    }
  },
})
