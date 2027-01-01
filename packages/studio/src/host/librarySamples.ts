import { computed, ref } from 'vue'
import { type Feed, type FeedAddress, type KeptSamples, feedsOf, keptSamples, mergeSamples } from '@curlytail/sdk/api'
import { type Client, type FetchSamplesOptions, fetchSamples } from '@curlytail/sdk/client'
import type { LoadedFeed, SampleKey } from '@curlytail/editor/host'

// Samples are saved whole, so with none read, saving a change would write the kit's over the library's own.
const NOT_READ = "The library's samples couldn't be read, so nothing is saved over them: reload to try again."

// A sample is known by its id, unless the app says otherwise (`sampleKey`).
export const sampleId: SampleKey = (sample) => (sample as { id?: unknown } | undefined)?.id

// What kind of sample it is, its `type`, unless the app says where it keeps one (`sampleType`).
export const typeOfSample: SampleKey = (sample) => (sample as { type?: unknown } | undefined)?.type

function samplesOf({ feeds, list }: KeptSamples, loaded: LoadedFeed[], kitSamples: readonly unknown[], sampleKey?: SampleKey): unknown[] {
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

function keeping(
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

  let readProblem: string | undefined = NOT_READ

  // A library the server hasn't got (404) has none of its own; any other failure leaves it unread.
  async function readKept() {
    try {
      kept.value = ((await client.samples(library)) ?? {}) as KeptSamples
    } catch (error) {
      if ((error as { status?: number }).status !== 404) return void (readProblem = `${NOT_READ} ${(error as Error).message}`)
    }
    readProblem = undefined
    if (feeds.value.length) loaded.value = await loadFeeds(feeds.value, fetching)
  }
  const reading = readKept()

  // Each change is made over what was read, so it waits for the read, and is refused when that failed.
  async function whenRead() {
    await reading
    if (readProblem) throw new Error(readProblem)
  }

  async function keep(next: KeptSamples) {
    await client.saveSamples(library, next)
    kept.value = next
  }

  async function setSamples(list: readonly unknown[]) {
    await whenRead()
    await keep(keeping(list, { feeds: feeds.value, loaded: loaded.value, kitSamples, sampleKey }))
  }

  // None of them loading keeps what was there: a typo shouldn't take every sample away.
  async function setFeeds(next: readonly FeedAddress[]) {
    await whenRead()
    const wanted = keptSamples({ feeds: [...next] }).feeds ?? []
    const read = await loadFeeds(wanted, fetching)
    if (wanted.length && read.every((feed) => feed.error)) return { loaded: read, error: read.map((feed) => feed.error).join('; ') }
    const beside = besides(kept.value.list ?? [], loaded.value, sampleKey)
    await keep(keptSamples({ feeds: wanted, list: beside }))
    loaded.value = read
    return { loaded: read }
  }

  async function resetSamples() {
    await whenRead()
    await keep({})
    loaded.value = []
  }

  return {
    samples,
    feeds: computed(() => feeds.value.map((feed) => ({ ...feed, ...loaded.value.find((each) => each.id === feed.id) }))),
    ownSamples: computed(() => !!(feeds.value.length || kept.value.list)),
    whenRead,
    setSamples,
    setFeeds,
    resetSamples,
  }
}
