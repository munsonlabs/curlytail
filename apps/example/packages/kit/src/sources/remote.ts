import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed, onScopeDispose, ref, watch } from 'vue'

// However a story asks, never more often than this, so a slip in its own can't hammer a server.
const QUICKEST = 5

// The JSON a story points at with `endpoint`, again every `refreshSeconds` while the widget is drawn.
export const remoteSource = defineSource<Story>({
  id: 'remote',
  label: 'Remote',
  fields: {
    data: { type: 'object', open: true, description: 'The JSON, as the endpoint sent it: remote.data.headline' },
    hasData: { type: 'boolean', description: 'It has come' },
    failed: { type: 'boolean', description: 'The last ask failed' },
  },
  setup: ({ data: story }) => {
    const data = ref<unknown>()
    const failed = ref(false)
    const endpoint = computed(() => story.value.endpoint)
    const every = computed(() => (story.value.refreshSeconds ? Math.max(story.value.refreshSeconds, QUICKEST) : 0))
    async function load(url: string) {
      try {
        const answer = await fetch(url)
        if (!answer.ok) throw new Error(`${answer.status} from ${url}`)
        const json: unknown = await answer.json()
        if (url !== endpoint.value) return
        data.value = json
        failed.value = false
      } catch {
        if (url === endpoint.value) failed.value = true
      }
    }
    let timer: ReturnType<typeof setInterval> | undefined
    watch(
      [endpoint, every],
      ([url, seconds]) => {
        clearInterval(timer)
        data.value = undefined
        failed.value = false
        if (!url) return
        void load(url)
        if (seconds) timer = setInterval(() => load(url), seconds * 1000)
      },
      { immediate: true },
    )
    onScopeDispose(() => clearInterval(timer))
    return { data, hasData: computed(() => data.value != null), failed }
  },
})
