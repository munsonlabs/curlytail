import { type Ref, toRaw, watch } from 'vue'
import type { Definition, Kit, TokenValues } from '@curlytail/core'
import { iconNamesFor } from '@curlytail/sdk/checks'
import { siteIn, siteName } from '@munsonlabs/sitereader/names'
import { MAX_ATTEMPTS, checkNewWidgets, newWidgetsRequest, samplesToBuildFor } from '../../requests/index'
import type { AiCall, AiGuide, NewWidgetsPassed, SampleKey, WidgetsAnswer } from '../../types/index'
import type { MissingBlock, RunLog } from './runLog'
import { useGenerated } from './useGenerated'

export interface NewWidgetsOptions {
  kit: () => Kit
  samples: () => readonly unknown[]
  sampleKey: SampleKey
  setSamples: (list: readonly unknown[]) => unknown
  widgets: Ref<readonly Definition[]>
  setWidgets: (list: Definition[]) => unknown
  // The library's look: a site's look is set with the widgets made from it.
  look: { vars: () => TokenValues; setVars: (vars: TokenValues) => unknown }
  // Where the samples load from, so a site's own feed is known as it.
  samplesUrls?: () => readonly string[]
  // The kit's own samples, what any app draws, for `cover: 'kit'`.
  kitSamples?: () => readonly unknown[]
  layoutSamples?: () => readonly unknown[]
  // The widget whose look new ones match.
  reference?: () => Definition | undefined
  call: () => AiCall | undefined
  log: RunLog
  guide?: () => AiGuide | undefined
}

interface Waiting {
  widgets: string[]
  samples: unknown[]
  lookBefore?: TokenValues
  library: Definition[]
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

// New widgets from one prompt: whole widgets, each held to the kit and the library and asked again until they fit, added
// all or none at the library's end with the samples they need, and the look of a site they're made from. They wait to be
// kept or discarded.
export function useNewWidgets(options: NewWidgetsOptions) {
  const { kit, samples, sampleKey, setSamples, widgets, setWidgets, look, call, log } = options
  const asking = useGenerated<Waiting>({ call, log })
  const { result, review } = asking

  // Any other change to the library keeps them.
  watch(widgets, (list) => {
    if (review.value && toRaw(list) !== review.value.library) asking.keep()
  })

  function discard() {
    const waiting = review.value
    if (!waiting) return
    review.value = undefined
    setWidgets(widgets.value.filter((widget) => !waiting.widgets.includes(widget.id)))
    if (waiting.lookBefore) look.setVars(waiting.lookBefore)
    if (waiting.samples.length) setSamples(samples().filter((sample) => !waiting.samples.includes(sampleKey(sample))))
    log.decide('discarded')
    result.value = { ok: true, note: 'Discarded.' }
  }

  async function run(prompt: string, { cover }: { cover?: 'kit' } = {}) {
    if (!prompt.trim() || asking.running.value) return
    const logged = log.start({ mode: 'widgets', prompt })
    if (!call()) {
      result.value = { ok: false, note: 'No AI is connected to ask for new widgets.' }
      return logged.finish('failed', { note: result.value.note })
    }
    const site = siteIn(prompt)
    const lookNow = look.vars()
    const samplesUrls = options.samplesUrls?.() ?? []
    const building = samplesToBuildFor({
      prompt,
      samples: toRaw(samples()),
      sampleKey,
      samplesUrls,
      layouts: options.layoutSamples?.() ?? [],
      kinds: options.kitSamples?.() ?? [],
      cover,
    })
    // Read while the model answers, not before: an answer checked before it's here is advised of no icons.
    let iconNames: Set<string> | undefined
    void iconNamesFor(kit()).then((names) => (iconNames = names))
    // What would make a whole library better is said once, of an answer with nothing wrong, and never of the last try's.
    let advised = false
    let tries = 0
    await asking.attempt<WidgetsAnswer & { missing?: unknown }, NewWidgetsPassed>(logged, {
      asking: 'Asking for new widgets',
      detail: () => (site ? `reading ${siteName(site)} first` : 'a build: the larger model'),
      request: (attempt) => ({
        ...newWidgetsRequest({
          prompt,
          kit: kit(),
          samples: building,
          sampleKey,
          samplesUrls,
          layouts: options.layoutSamples?.() ?? [],
          widgets: widgets.value,
          reference: options.reference?.(),
          theme: lookNow,
          cover,
          guide: options.guide?.(),
        }),
        ...(attempt && { attempt }),
      }),
      check: (answer) => {
        const list = Array.isArray(answer.widgets) ? answer.widgets : []
        logged.step('Checking them against the kit', plural(list.length, 'widget'))
        const advise = !advised && ++tries < MAX_ATTEMPTS
        const checked = checkNewWidgets(
          { kit: kit(), widgets: [...widgets.value], samples: building, sampleKey, prompt, samplesUrls, advise, iconNames },
          answer,
        )
        advised ||= !!checked.advice
        return checked
      },
      accept: ({ next, added, theme = {} }, answer) => {
        const library = [...toRaw(widgets.value), ...next]
        setWidgets(library)
        if (added.length || building.length > samples().length) setSamples([...building, ...added])
        const tokens = Object.keys(theme)
        if (tokens.length) look.setVars({ ...lookNow, ...theme })
        review.value = {
          widgets: next.map((widget) => widget.id),
          samples: added.map(sampleKey),
          library,
          ...(tokens.length && { lookBefore: lookNow }),
        }
        const missing = (Array.isArray(answer.missing) ? answer.missing : []).filter((each: Partial<MissingBlock>) => each?.what && each?.block)
        const said = [
          `${plural(next.length, 'widget')} added (${next.map((widget) => widget.name ?? widget.id).join(', ')})`,
          added.length && `${plural(added.length, 'sample')} to preview them with`,
          tokens.length && `the library’s look set (${plural(tokens.length, 'token')})`,
        ].filter(Boolean)
        return { changes: review.value.widgets, summary: `${said.join(', ')}.`, ...(missing.length && { missing }) }
      },
    })
  }

  return { ...asking, discard, run }
}

export type NewWidgets = ReturnType<typeof useNewWidgets>
