import { summariseFeed } from '@munsonlabs/feedshape'
import { siteDomain } from '@munsonlabs/sitereader/names'
import { kindField, scoreLibrary } from '../../requests/coverage'
import { basedOn, samplesToBuildFor } from '../../requests/newWidgets'
import type { BuildApp, LibraryScore } from '../../types/index'
import { type AiTools, defaultTools } from '../tools'
import { askForWidgets } from './asking'
import { keyOf, readFeeds } from './data'

// A library built and scored for each feed, with nothing saved, to compare one version of the AI's rules with another.

export interface FeedScore extends LibraryScore {
  feed: string
  site: string
  tries: number
}

export type FeedScored = FeedScore | { feed: string; error: string }

export interface EvaluateOptions {
  feeds: readonly string[]
  app: BuildApp
  // The site each library's look and outline are from: each feed's own, else this one.
  site?: string
  cover?: 'kit'
  tools?: Partial<AiTools>
  // Reads a feed on this machine too, as the feeds are named by whoever runs it.
  onThisMachine?: boolean
  // Hears each feed's score as it's made, or why it couldn't be.
  onScored?: (scored: FeedScored) => void
}

export interface Evaluated {
  scores: FeedScored[]
  total: LibraryScore & { feeds: number; built: number; tries: number }
}

async function evaluateFeed(
  feed: string,
  { app, site = siteDomain(feed), cover, tools, onThisMachine }: EvaluateOptions & { tools: AiTools },
): Promise<FeedScored> {
  const sampleKey = app.sampleKey ?? keyOf
  const read = await readFeeds([{ id: 'feed', url: feed }], app, { site: tools.site, onThisMachine }, () => {})
  if (read.problem !== undefined) return { feed, error: read.problem }
  const prompt = basedOn(site)
  const samples = samplesToBuildFor({
    prompt,
    samples: read.startingSamples,
    sampleKey,
    samplesUrls: [feed],
    layouts: app.layoutSamples,
    kinds: app.samples,
    cover,
  })
  const asked = {
    prompt,
    kit: app.kit,
    samples,
    sampleKey,
    samplesUrls: [feed],
    layouts: app.layoutSamples,
    widgets: [],
    theme: {},
    cover,
    guide: app.ai?.guide,
  }
  const made = await askForWidgets(asked, { tools, step: () => {} }).catch((error: Error) => ({ problem: error.message }))
  if (made.problem !== undefined) return { feed, error: made.problem }
  const kind = kindField(samples, summariseFeed(samples, sampleKey))
  return { feed, site, tries: made.tries, ...scoreLibrary(made.next, samples, kind) }
}

const ZERO: LibraryScore = {
  widgets: 0,
  components: 0,
  componentUses: 0,
  variants: 0,
  samplesDrawn: 0,
  samples: 0,
  kindsDrawn: 0,
  kinds: 0,
  repeatedPieces: 0,
}

function totalOf(scores: FeedScored[]): Evaluated['total'] {
  const built = scores.filter((scored): scored is FeedScore => !('error' in scored))
  const summed = Object.fromEntries(Object.keys(ZERO).map((key) => [key, built.reduce((sum, score) => sum + score[key as keyof LibraryScore], 0)]))
  return {
    ...(summed as unknown as LibraryScore),
    feeds: scores.length,
    built: built.length,
    tries: built.reduce((sum, score) => sum + score.tries, 0),
  }
}

// One feed after another, each a real build (minutes of the model's time); one that fails is scored as failed with its
// reason, and the rest still run.
export async function evaluate(options: EvaluateOptions): Promise<Evaluated> {
  const tools = { ...defaultTools, ...options.tools }
  const scores: FeedScored[] = []
  for (const feed of options.feeds) {
    const scored = await evaluateFeed(feed, { ...options, tools })
    scores.push(scored)
    options.onScored?.(scored)
  }
  return { scores, total: totalOf(scores) }
}
