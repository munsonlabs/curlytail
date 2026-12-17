import type { BlockSpec, Definition, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import { siteIn } from '@munsonlabs/sitereader/names'
import { samplesToBuildFor } from '../../requests/newWidgets'
import { plural } from '../../requests/plural'
import type { BuildApp, BuildPhase, BuildRequest, BuildStudio, Built, Loaded } from '../../types/index'
import type { AiTools } from '../tools'
import { askForLayout, askForWidgets } from './asking'
import { dataFor, keyOf, samplesToKeep } from './data'

// One build, step by step, as the studio's page would: the widgets asked for and checked, saved to the drafts with the
// look and the samples, a layout of the site the prompt names, then published, and made live, when asked.

export type Step = (text: string, fields?: { phase?: BuildPhase; widgets?: string[]; layout?: string }) => void

export interface Building {
  request: BuildRequest
  library: { id: string; name?: string }
  app: BuildApp
  studio: BuildStudio
  tools: AiTools
  step: Step
}

const DRAWS_NOTHING = { render: () => null }

// The blocks a library's extensions add, as specs: enough to check a widget against.
const withBlocks = (kit: Kit, specs: Record<string, BlockSpec>): Kit =>
  Object.keys(specs).length
    ? {
        ...kit,
        blocks: { ...kit.blocks, ...Object.fromEntries(Object.entries(specs).map(([type, spec]) => [type, { ...spec, component: DRAWS_NOTHING }])) },
      }
    : kit

// A layout that won't come right is said and left out: the widgets are saved already. Nor is one added to layouts
// that couldn't be read, as saving it would write over them.
async function layOut(building: Building, site: string, { kit, widgets, samples }: { kit: Kit; widgets: Definition[]; samples: unknown[] }) {
  const { studio, library, tools, step } = building
  const say = (text: string) => step(text, { phase: 'layout' })
  let layouts: LayoutDefinition[]
  try {
    layouts = ((await studio.layouts(library.id)) ?? []) as LayoutDefinition[]
  } catch (error) {
    return say(`No layout: the library's layouts couldn't be read. ${(error as Error).message}`)
  }
  const made = await askForLayout({ kit, widgets, layouts, samples, sampleKey: building.app.sampleKey ?? keyOf, site }, { tools, step: say })
  if (made.problem !== undefined) return say(`No layout: ${made.problem}`)
  await studio.saveLayouts(library.id, [...layouts, made.layout])
  step(`Added layout "${made.layout.name ?? made.layout.id}"`, { phase: 'layout', layout: made.layout.id })
  return made.layout.id
}

// Not published is said, not failed: the widgets are saved, to publish from the studio once it's put right.
async function release({ studio, library, request, step }: Building) {
  const published = await studio.publish(library.id, 'Built from a prompt')
  if (published.problem !== undefined) return step(`Not published: ${published.problem}`, { phase: 'publish' })
  const { number } = published
  step(`Published release ${number}, on Preview`, { phase: 'publish' })
  if (request.live) {
    await studio.makeLive(library.id, number)
    step(`Release ${number} is live`, { phase: 'live' })
  }
  return number
}

export async function build(building: Building): Promise<Loaded<Built>> {
  const { request, library, app, studio, tools, step } = building
  const { prompt, cover } = request
  const sampleKey = app.sampleKey ?? keyOf
  const [drafts, theme, kept, blocks] = await Promise.all([
    studio.drafts(library.id) as Promise<Definition[]>,
    // Each is saved again with what's built added, so one that couldn't be read stops the build, saving nothing.
    studio.theme(library.id) as Promise<TokenValues>,
    studio.samples(library.id),
    studio.extensionBlocks(library.id).catch(() => ({})),
  ])
  const kit = withBlocks(app.kit, blocks)
  const data = await dataFor(request, kept, app, (text) => step(text, { phase: 'site' }))
  if (data.problem !== undefined) return data
  const samplesUrls = data.feeds.map((feed) => feed.url)
  const samples = samplesToBuildFor({
    prompt,
    samples: data.fromFeeds,
    sampleKey,
    samplesUrls,
    layouts: app.layoutSamples,
    kinds: app.samples,
    cover,
  })
  const say = (text: string) => step(text, { phase: 'widgets' })
  const made = await askForWidgets(
    { prompt, kit, samples, sampleKey, samplesUrls, feedOf: data.feedOf, layouts: app.layoutSamples, widgets: drafts, theme, cover },
    { tools, step: say },
  )
  if (made.problem !== undefined) return made
  const { next, added, theme: look = {}, note } = made
  const widgets = [...drafts, ...next]
  await studio.saveDrafts(library.id, widgets)
  if (Object.keys(look).length) await studio.saveTheme(library.id, { ...theme, ...look })
  const keep = samplesToKeep({ ...data, samples, added, sent: Boolean(request.samples) })
  if (keep) await studio.saveSamples(library.id, keep)
  step(`Saved ${plural(next.length, 'widget')} to ${library.id}`, { phase: 'widgets', widgets: next.map((widget) => widget.id) })
  const site = request.layout !== false && siteIn(prompt)
  const layout = site ? await layOut(building, site, { kit, widgets, samples: [...samples, ...added] }) : undefined
  const number = request.publish || request.live ? await release(building) : undefined
  return {
    build: app.version,
    widgets: next.map((widget) => widget.id),
    look: Object.keys(look).length,
    ...(note && { note }),
    ...(layout && { layout }),
    ...(number && { release: number }),
  }
}
