import { type Feed, type KeptSamples, feedOfSample, feedsOf, feedsWithIds, keptSamples, mergeSamples } from '@curlytail/sdk/api'
import { type SamplesRead, samplesFrom } from '@curlytail/sdk/client'
import type { BuildApp, BuildRequest, OrProblem, SampleKey } from '../../types/index'
import { anyHostBytes } from '../../site'
import type { AiTools } from '../tools'

export interface BuildData {
  feeds: Feed[]
  // The samples sent, else the feeds', else the kit's.
  startingSamples: unknown[]
  feedOf?: (sample: unknown) => string | undefined
}

export function feedsAsked(request: Pick<BuildRequest, 'feed' | 'feeds'>, kept: KeptSamples): Feed[] {
  if (Array.isArray(request.feeds)) return feedsWithIds(request.feeds.map((feed) => (typeof feed === 'string' ? { url: feed } : feed)))
  if (request.feed) return feedsWithIds([{ url: request.feed }])
  return feedsOf(kept)
}

// The most of a feed that's read: a feed over it is left out.
const MAX_FEED_BYTES = 5_000_000

// A feed is read as a site is (`../../site`): only from a public address, unless whoever runs the build named it on this
// machine; for ten seconds at most, and none of it when it's over the limit.
export interface FeedReading {
  site: AiTools['site']
  onThisMachine?: boolean
}

async function readFeed(url: string, app: BuildApp, { site, onThisMachine }: FeedReading): Promise<SamplesRead> {
  const bytesOf = onThisMachine ? anyHostBytes : site.publicBytes
  let json: unknown
  try {
    const { bytes } = await bytesOf(url, undefined, MAX_FEED_BYTES)
    json = JSON.parse(new TextDecoder().decode(bytes))
  } catch (error) {
    return { error: error instanceof SyntaxError ? `${url} didn’t send JSON.` : (error as Error).message }
  }
  const own = app.samplesFrom?.(json, url)
  return own ? { list: own } : samplesFrom(json)
}

// One feed down is said and left out; none loading is the build's problem.
export async function readFeeds(feeds: Feed[], app: BuildApp, reading: FeedReading, say: (text: string) => void): Promise<OrProblem<BuildData>> {
  const read = await Promise.all(feeds.map(async (feed) => ({ feed, read: await readFeed(feed.url, app, reading) })))
  const failed = read.filter(({ read: each }) => each.error !== undefined)
  for (const { feed, read: each } of failed) say(`Left out ${feed.label ?? feed.url}: ${each.error}`)
  const loaded = read.flatMap(({ feed, read: each }) => (each.list ? [{ ...feed, list: each.list as unknown[] }] : []))
  if (!loaded.length) return { problem: failed.map(({ read: each }) => each.error).join('; ') }
  return {
    feeds: loaded.map(({ list: _list, ...feed }) => feed),
    startingSamples: mergeSamples(
      loaded.map((feed) => feed.list),
      app.sampleKey,
    ),
    feedOf: feedOfSample(loaded, app.sampleKey),
  }
}

export async function dataFor(
  request: BuildRequest,
  kept: KeptSamples,
  app: BuildApp,
  reading: FeedReading,
  say: (text: string) => void,
): Promise<OrProblem<BuildData>> {
  if (request.samples) {
    say(`Using the ${request.samples.length} samples sent`)
    return { feeds: [], startingSamples: [...request.samples] }
  }
  const feeds = feedsAsked(request, kept)
  if (!feeds.length) {
    say("Using the kit's samples")
    return { feeds: [], startingSamples: [...(app.samples ?? [])] }
  }
  say(`Reading ${feeds.length === 1 ? feeds[0]!.url : `${feeds.length} feeds`}`)
  return readFeeds(feeds, app, reading, say)
}

// What the library keeps so the studio draws it as it was built: where its data loads from, and the samples the build
// had beside the feeds'. With no feed, all of them when they were sent or some were made, and nothing when they're the
// kit's own.
export function samplesToKeep({
  feeds,
  startingSamples,
  samples,
  added,
  sent,
}: {
  feeds: Feed[]
  startingSamples: readonly unknown[]
  samples: readonly unknown[]
  added: readonly unknown[]
  sent: boolean
}): KeptSamples | undefined {
  const beside = [...samples.slice(startingSamples.length), ...added]
  if (feeds.length) return keptSamples({ feeds, list: beside })
  return sent || added.length ? { list: [...samples, ...added] } : undefined
}

export const keyOf: SampleKey = (sample) => (sample as { id?: unknown } | undefined)?.id
