import { type Feed, type KeptSamples, feedOfSample, feedsOf, feedsWithIds, keptSamples, mergeSamples } from '@curlytail/sdk/api'
import { type SamplesRead, samplesFrom } from '@curlytail/sdk/client'
import type { BuildApp, BuildRequest, Loaded, SampleKey } from '../../types/index'
import type { AiTools } from '../tools'

// The app's data a build is for: the samples sent, else its feeds', else the kit's samples.

export interface BuildData {
  feeds: Feed[]
  fromFeeds: unknown[]
  feedOf?: (sample: unknown) => string | undefined
}

export function feedsAsked(request: Pick<BuildRequest, 'feed' | 'feeds'>, kept: KeptSamples): Feed[] {
  if (Array.isArray(request.feeds)) return feedsWithIds(request.feeds.map((feed) => (typeof feed === 'string' ? { url: feed } : feed)))
  if (request.feed) return feedsWithIds([{ url: request.feed }])
  return feedsOf(kept)
}

// One feed down is said and left out; none loading is the build's problem.
async function readFeeds(feeds: Feed[], app: BuildApp, say: (text: string) => void): Promise<Loaded<BuildData>> {
  const read = await Promise.all(feeds.map(async (feed) => ({ feed, read: await fetchSamples(feed.url, { from: app.samplesFrom }) })))
  const failed = read.filter(({ read: each }) => each.error !== undefined)
  for (const { feed, read: each } of failed) say(`Left out ${feed.label ?? feed.url}: ${each.error}`)
  const loaded = read.flatMap(({ feed, read: each }) => (each.list ? [{ ...feed, list: each.list as unknown[] }] : []))
  if (!loaded.length) return { problem: failed.map(({ read: each }) => each.error).join('; ') }
  return {
    feeds: loaded.map(({ list: _list, ...feed }) => feed),
    fromFeeds: mergeSamples(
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
  site: AiTools['site'],
  say: (text: string) => void,
): Promise<Loaded<BuildData>> {
  if (request.samples) {
    say(`Using the ${request.samples.length} samples sent`)
    return { feeds: [], fromFeeds: [...request.samples] }
  }
  const feeds = feedsAsked(request, kept)
  if (!feeds.length) {
    say("Using the kit's samples")
    return { feeds: [], fromFeeds: [...(app.samples ?? [])] }
  }
  say(`Reading ${feeds.length === 1 ? feeds[0]!.url : `${feeds.length} feeds`}`)
  return readFeeds(feeds, app, site, say)
}

// What the library keeps so the studio draws it as it was built: where its data loads from, and the samples the build
// had beside the feeds'. With no feed, all of them when they were sent or some were made, and nothing when they're the
// kit's own.
export function samplesToKeep({
  feeds,
  fromFeeds,
  samples,
  added,
  sent,
}: {
  feeds: Feed[]
  fromFeeds: readonly unknown[]
  samples: readonly unknown[]
  added: readonly unknown[]
  sent: boolean
}): KeptSamples | undefined {
  const beside = [...samples.slice(fromFeeds.length), ...added]
  if (feeds.length) return keptSamples({ feeds, list: beside })
  return sent || added.length ? { list: [...samples, ...added] } : undefined
}

export const keyOf: SampleKey = (sample) => (sample as { id?: unknown } | undefined)?.id
