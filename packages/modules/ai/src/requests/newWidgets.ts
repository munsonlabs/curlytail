import { admit, isComponent, kitTokens, matchDefinition, shadowedWidgets, validateDefinition, withComponents } from '@curlytail/core/editing'
import type { Definition, Kit, TokenValues } from '@curlytail/core'
import { describeKit, formatIssue, iconAdvice } from '@curlytail/sdk/checks'
import type { Checked } from '@munsonlabs/ghostwriter/asking'
import { spreadOf, summariseFeed } from '@munsonlabs/feedshape'
import { sameSite, siteIn } from '@munsonlabs/sitereader/names'
import type { NewWidgetsAsked, NewWidgetsChecked, NewWidgetsPassed, SampleKey, WidgetsAnswer } from '../types/index'
import { coverageAdvice, kindField, repetitionAdvice, splitAdvice } from './coverage'
import { createWidgetsSchema } from './editSchema'
import { checkedGuide } from './guide'
import { narrowAdvice } from './narrow'
import { spacingAdvice } from './spacing'

// Asking for new widgets and holding what comes back to the kit, the library and the samples.

// Enough of the app's samples to show their shape, for `match`.
const MAX_SAMPLES = 20

const addressesOf = (samplesUrls: NewWidgetsAsked['samplesUrls']) => [samplesUrls ?? []].flat().filter(Boolean) as string[]

// What the samples are made of, when they're the feed of the site the request names: the whole feed, summed up.
function feedFor(site: string | undefined, { samples, sampleKey, samplesUrls }: Pick<NewWidgetsAsked, 'samples' | 'sampleKey' | 'samplesUrls'>) {
  const own = site && addressesOf(samplesUrls).find((url) => sameSite(site, url))
  return own ? { url: own, ...summariseFeed(samples, sampleKey) } : undefined
}

const isOwnFeed = (prompt: string, samplesUrls: NewWidgetsAsked['samplesUrls']) =>
  !!siteIn(prompt) && addressesOf(samplesUrls).some((url) => sameSite(siteIn(prompt), url))

const layoutsFor = ({ prompt, samplesUrls, layouts = [] }: Pick<NewWidgetsAsked, 'prompt' | 'samplesUrls' | 'layouts'>) =>
  isOwnFeed(prompt, samplesUrls) ? layouts : []

function withMore(samples: readonly unknown[], more: readonly unknown[], sampleKey: SampleKey) {
  const keys = new Set(samples.map(sampleKey))
  return [...samples, ...more.filter((sample) => !keys.has(sampleKey(sample)))]
}

// The samples a library is built for: the app's own; when they're the feed of the site the prompt names, one for each of
// the app's layouts too, so it has a variant for each whether or not the feed uses it today; and with `cover: 'kit'`,
// the kinds the app can send that the feed hasn't.
export function samplesToBuildFor({
  prompt,
  samples,
  sampleKey,
  samplesUrls,
  layouts,
  kinds = [],
  cover,
}: Pick<NewWidgetsAsked, 'prompt' | 'samples' | 'sampleKey' | 'samplesUrls' | 'layouts' | 'cover'> & { kinds?: readonly unknown[] }) {
  const withLayouts = withMore(samples, layoutsFor({ prompt, samplesUrls, layouts }), sampleKey)
  return cover === 'kit' ? withMore(withLayouts, kinds, sampleKey) : withLayouts
}

// A spread of the samples with every layout sample among them, each one of its kind a spread could leave out.
function shownSamples(samples: readonly unknown[], layouts: readonly unknown[], sampleKey: SampleKey, feedOf: NewWidgetsAsked['feedOf']) {
  const keys = new Set(layouts.map(sampleKey))
  const rest = samples.filter((sample) => !keys.has(sampleKey(sample)))
  return [...spreadOf(rest, MAX_SAMPLES - layouts.length, sampleKey, feedOf), ...layouts]
}

// The request for new widgets: the kit and its schema, a spread of the samples, the library so far, and from the
// prompt's own words the site to base them on, with its look (`theme`) and, when the samples are its feed, what the
// feed is made of and which samples are the app's layouts; and the app's examples for the rules (`guide`).
export function newWidgetsRequest(asked: NewWidgetsAsked) {
  const { prompt, kit, samples, sampleKey, feedOf, widgets, reference, theme, image, cover, attempt } = asked
  const site = siteIn(prompt)
  const feed = feedFor(site, asked)
  const asLayouts = layoutsFor(asked)
  const guide = checkedGuide(asked.guide)
  const components = widgets.filter(isComponent)
  return {
    prompt,
    kit: describeKit(kit, { components }),
    schema: createWidgetsSchema(kit, components),
    samples: shownSamples(samples, asLayouts, sampleKey, feedOf),
    ...(asLayouts.length && { layouts: asLayouts.map(sampleKey) }),
    library: widgets.map(({ id, name, match }) => ({ id, name, ...(match && { match }) })),
    ...(reference && { reference }),
    ...(guide && { guide }),
    ...(site && { site }),
    ...(site && theme && { theme }),
    ...(feed && { feed }),
    ...(image && { image }),
    ...(cover && { cover }),
    ...(attempt !== undefined && { attempt }),
  }
}

function lookIssues(kit: Kit, theme: TokenValues = {}) {
  const names = new Set(kitTokens(kit).map((token) => `--w-${token.name}`))
  return Object.keys(theme)
    .filter((key) => !names.has(key))
    .map((key) => `"theme": ${key} isn't one of the kit's tokens`)
}

// The samples that came back that are new: one the app has already, just as it is, adds nothing.
function newSamples(samples: readonly unknown[], added: readonly unknown[], sampleKey: SampleKey) {
  const held = new Map(samples.map((sample) => [sampleKey(sample), JSON.stringify(sample)]))
  return added.filter((sample) => held.get(sampleKey(sample)) !== JSON.stringify(sample))
}

function sampleIssues(samples: readonly unknown[], added: readonly unknown[], sampleKey: SampleKey) {
  const keys = new Set(samples.map(sampleKey))
  return added.flatMap((sample) => {
    const key = sample && typeof sample === 'object' ? sampleKey(sample) : undefined
    if (key == null) return ['Every sample needs an id.']
    const taken = keys.has(key)
    keys.add(key)
    return taken ? [`Sample ${JSON.stringify(key)}: another sample has this id`] : []
  })
}

interface WidgetContext {
  kit: Kit
  library: Definition[]
  drawable: unknown[]
}

function widgetIssues(widget: Definition, { kit, library, drawable }: WidgetContext) {
  const refused = validateDefinition(withComponents(kit, library), widget)
    .filter((issue) => issue.severity !== 'warning')
    .map((issue) => formatIssue(issue, { prefix: `"${widget.id}"` }))
  // A component draws with its props' defaults; a widget needs data its match takes.
  const previewed = isComponent(widget) || drawable.some((data) => matchDefinition(data, [widget]))
  return previewed ? refused : [...refused, `"${widget.id}": no sample has data its match takes, so it has no preview: add one to "samples"`]
}

// The new widgets never picked: one before each takes all its data first.
function orderIssues(list: readonly Definition[], library: readonly Definition[]) {
  const added = new Set(list.map((widget) => widget.id))
  return [...shadowedWidgets(library)]
    .filter(([id]) => added.has(id))
    .map(
      ([id, earlier]) =>
        `"${id}": "${earlier.id}" is before it and takes the same data first, so it's never picked: put "${id}" first, or narrow "${earlier.id}"'s match`,
    )
}

function idIssues(list: readonly Definition[], widgets: readonly Definition[]) {
  const taken = new Set(widgets.map((widget) => widget.id))
  return list.flatMap((widget) => {
    const twice = taken.has(widget.id)
    taken.add(widget.id)
    return twice ? [`"${widget.id}": another widget has this id`] : []
  })
}

// What would make a whole library better, when that's what was asked for (a site to base it on, the samples its own
// feed): the samples nothing draws, pieces worth a component, a part drawn twice.
function libraryAdvice({ prompt = '', samples, sampleKey, samplesUrls }: NewWidgetsChecked, library: readonly Definition[]) {
  const feed = feedFor(siteIn(prompt), { samples, sampleKey, samplesUrls })
  if (!feed) return []
  return [...coverageAdvice(samples, library, kindField(samples, feed)), ...repetitionAdvice(library), ...splitAdvice(library)]
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

// An answer held to the kit, the library's ids and the samples: each widget brought up to the version the studio
// writes, as anything from outside it is, then checked. With `advise`, one with nothing wrong is sent back once with
// what would make it better, as `{ issues, advice: true }`: the asker stops advising after it.
export function checkNewWidgets(
  checked: NewWidgetsChecked,
  { widgets: given, samples: sent = [], theme }: WidgetsAnswer,
): Checked<NewWidgetsPassed, string[]> & { advice?: true } {
  const { kit, widgets, samples, sampleKey, advise = false, iconNames } = checked
  if (!Array.isArray(given) || !given.length) return { issues: ['No widgets came back.'] }
  if (!Array.isArray(sent)) return { issues: ['"samples" must be a list.'] }
  const definitions = given.filter(isRecord) as unknown as Definition[]
  if (definitions.length !== given.length) return { issues: ['Every widget is a JSON object: { "version", "id", "name", "root" }.'] }
  const list = definitions.map((widget) => admit(kit, widget, { library: definitions, check: false }).definition)
  const added = newSamples(samples, sent, sampleKey)
  // Components in the same answer count: widgets in it can use them.
  const context: WidgetContext = { kit, library: [...widgets, ...list], drawable: [...samples, ...added] }
  const issues = [
    ...lookIssues(kit, theme),
    ...sampleIssues(samples, added, sampleKey),
    ...idIssues(list, widgets),
    ...orderIssues(list, context.library),
    ...list.flatMap((widget) => widgetIssues(widget, context)),
  ]
  if (issues.length) return { issues }
  const advice = advise
    ? [
        ...libraryAdvice(checked, context.library),
        ...narrowAdvice(list, { kit, look: theme }),
        ...spacingAdvice(list, { kit, look: theme }),
        ...iconAdvice(list, { kit, iconNames }),
      ]
    : []
  return advice.length ? { issues: advice, advice: true } : { passed: { next: list, added, ...(theme && { theme }) } }
}
