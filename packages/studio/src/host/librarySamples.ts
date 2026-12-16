import { computed, ref } from 'vue'
import { type Feed, type FeedAddress, type KeptSamples, feedsOf, keptSamples, mergeSamples } from '@curlytail/sdk/api'
import { type Client, type FetchSamplesOptions, fetchSamples } from '@curlytail/sdk/client'
import type { LoadedFeed, SampleKey } from '@curlytail/editor/host'

export function samplesOf({ feeds, list }: KeptSamples, loaded: LoadedFeed[], kitSamples: readonly unknown[], sampleKey?: SampleKey): unknown[] {
  if (!feeds?.length) return list ?? [...kitSamples]
  return mergeSamples([...loaded.map((feed) => feed.list ?? []), list ?? []], sampleKey)
}

function besides(list: readonly unknown[], loaded: LoadedFeed[], sampleKey?: SampleKey): unknown[] {
  const given = new Set(
    mergeSamples(
      loaded.map((feed) => feed.list ?? []),
      sampleKey,
    ).map((sample) => JSON.stringify(sample)),
  )
  return list.filter((sample) => !given.has(JSON.stringify(sample)))
}

export function keeping(
  list: readonly unknown[],
  { feeds, loaded, kitSamples, sampleKey }: { feeds: Feed[]; loaded: LoadedFeed[]; kitSamples: readonly unknown[]; sampleKey?: SampleKey },
): KeptSamples {
  if (feeds.length) return keptSamples({ feeds, list: besides(list, loaded, sampleKey) })
  return JSON.stringify(list) === JSON.stringify(kitSamples) ? {} : { list: [...list] }
}

// Side by side, one feed down never taking the others with it.
const loadFeeds = (feeds: Feed[], fetching: FetchSamplesOptions): Promise<LoadedFeed[]> =>
  Promise.all(
    feeds.map(async (feed) => {
      const read = await fetchSamples(feed.url, fetching)
      return read.error === undefined ? { ...feed, list: read.list } : { ...feed, error: read.error }
    }),
  )

export function librarySamples({
  client,
  library,
  kitSamples,
  fetching,
  sampleKey,
}: {
  client: Pick<Client, 'samples' | 'saveSamples'>
  library: string
  kitSamples: readonly unknown[]
  fetching: FetchSamplesOptions
  sampleKey?: SampleKey
}) {
  const kept = ref<KeptSamples>({})
  const loaded = ref<LoadedFeed[]>([])
  const feeds = computed(() => feedsOf(kept.value))
  const samples = computed(() => samplesOf({ feeds: feeds.value, list: kept.value.list }, loaded.value, kitSamples, sampleKey))

  async function readSamples() {
    kept.value = ((await client.samples(library).catch(() => undefined)) ?? {}) as KeptSamples
    if (feeds.value.length) loaded.value = await loadFeeds(feeds.value, fetching)
  }

  async function keep(next: KeptSamples) {
    kept.value = next
    await client.saveSamples(library, next)
  }

  const setSamples = (list: readonly unknown[]) => keep(keeping(list, { feeds: feeds.value, loaded: loaded.value, kitSamples, sampleKey }))

  // None of them loading keeps what was there: a typo shouldn't take every sample away.
  async function setFeeds(next: readonly FeedAddress[]) {
    const wanted = keptSamples({ feeds: [...next] }).feeds ?? []
    const read = await loadFeeds(wanted, fetching)
    if (wanted.length && read.every((feed) => feed.error)) return { loaded: read, error: read.map((feed) => feed.error).join('; ') }
    const beside = besides(kept.value.list ?? [], loaded.value, sampleKey)
    loaded.value = read
    await keep(keptSamples({ feeds: wanted, list: beside }))
    return { loaded: read }
  }

  function pasteSamples(list?: readonly unknown[]) {
    loaded.value = []
    return keep(list ? keeping(list, { feeds: [], loaded: [], kitSamples, sampleKey }) : {})
  }

  return {
    samples,
    feeds: computed(() => feeds.value.map((feed) => ({ ...feed, ...loaded.value.find((each) => each.id === feed.id) }))),
    ownSamples: computed(() => !!(feeds.value.length || kept.value.list)),
    readSamples,
    setSamples,
    setFeeds,
    pasteSamples,
  }
}
