import { type Ref, computed, ref, watch } from 'vue'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { useStored } from '@curlytail/pegboard'
import type { Phone } from '@curlytail/editor/host'
import { ALL_FEEDS, type Channel } from '@curlytail/sdk/api'

export const CHANNELS = [
  { value: 'live', label: 'Live', icon: 'i-lucide-radio' },
  { value: 'preview', label: 'Preview', icon: 'i-lucide-eye' },
]

type Feed = Phone['feeds'][number]
const feedName = (feed: Feed) => feed.label ?? new URL(feed.url).hostname

// Which release and which feed the page is of, and its address.
export function useFeedChoice(phone: Ref<Phone>) {
  // Kept for a library with a Preview release while one without shows what's live.
  const picked = useStored<Channel>('curlytail-feed-channel', 'live')
  const channel = computed<Channel>({
    get: () => (picked.value === 'preview' && phone.value.channels.preview ? 'preview' : 'live'),
    set: (next) => (picked.value = next),
  })

  const feed = ref(ALL_FEEDS)
  watch(
    () => phone.value.feeds,
    (feeds) => {
      if (!feeds.some((each) => each.id === feed.value)) feed.value = ALL_FEEDS
    },
  )
  const feedLabel = computed(() => {
    const shown = phone.value.feeds.find((each) => each.id === feed.value)
    return shown ? feedName(shown) : 'All feeds'
  })
  const feedItems = computed<BaseMenuItem[]>(() =>
    [{ id: ALL_FEEDS, label: 'All feeds' }, ...phone.value.feeds.map((each) => ({ id: each.id, label: feedName(each) }))].map(({ id, label }) => ({
      label,
      type: 'checkbox',
      checked: feed.value === id,
      onSelect: () => (feed.value = id),
    })),
  )

  const src = computed(() => phone.value.at(channel.value, feed.value))
  return { channel, feed, feedLabel, feedItems, src }
}
