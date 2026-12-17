import { toRaw } from 'vue'
import type { Definition, Kit, LayoutDefinition } from '@curlytail/core'
import { clone } from '@curlytail/core/editing'
import { siteIn, siteName } from '@munsonlabs/sitereader/names'
import { checkChangedLayout, checkNewLayout, newLayoutRequest, slotChanges } from '../../requests/index'
import type { AiCall, LayoutAnswer, SampleKey } from '../../types/index'
import type { RunLog } from './runLog'
import { useGenerated } from './useGenerated'

export interface LayoutAskOptions {
  kit: () => Kit
  samples: () => readonly unknown[]
  sampleKey: SampleKey
  widgets: () => readonly Definition[]
  layouts: () => readonly LayoutDefinition[]
  call: () => AiCall | undefined
  log: RunLog
  // A new layout is added to the library's at the end.
  setLayouts?: (list: LayoutDefinition[]) => unknown
  // Or the one open is changed, through the layout editor's own `apply`, so it undoes.
  layout?: () => LayoutDefinition
  apply?: (next: LayoutDefinition) => unknown
}

type Waiting = { added: string } | { before: LayoutDefinition }

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

function slotsSaid(before: LayoutDefinition, after: LayoutDefinition) {
  const { added, changed, removed } = slotChanges(before, after)
  const said = [
    changed.length && `${plural(changed.length, 'slot')} changed`,
    added.length && `${added.length} added (${added.join(', ')})`,
    removed.length && `${removed.length} removed (${removed.join(', ')})`,
  ].filter(Boolean)
  return said.length ? `${said.join(', ')}.` : 'Its sections changed.'
}

// A layout asked for in words, held to the kit and the library and asked again until it fits: a new one added to the
// library's, or, given `layout` and `apply`, the one open changed. A prompt naming a website lays it out as that site's
// front page. It waits to be kept or discarded.
export function useLayoutAsk(options: LayoutAskOptions) {
  const { kit, samples, sampleKey, widgets, layouts, call, log } = options
  const changing = !!options.layout
  const asking = useGenerated<Waiting>({ call, log })
  const { result, review } = asking

  function discard() {
    const waiting = review.value
    if (!waiting) return
    review.value = undefined
    if ('before' in waiting) options.apply!(waiting.before)
    else options.setLayouts!(layouts().filter((each) => each.id !== waiting.added))
    log.decide('discarded')
    result.value = { ok: true, note: 'Discarded.' }
  }

  async function run(prompt: string) {
    if (!prompt.trim() || asking.running.value) return
    const before = changing ? clone(toRaw(options.layout!())) : undefined
    const logged = log.start({ mode: changing ? 'layout-change' : 'layout', prompt, ...(before && { about: before.name ?? before.id }) })
    if (!call()) {
      result.value = { ok: false, note: 'No AI is connected to ask for a layout.' }
      return logged.finish('failed', { note: result.value.note })
    }
    // A change is laid out beside the library's other layouts, not itself.
    const others = () => toRaw(layouts()).filter((each) => each.id !== before?.id)
    const site = siteIn(prompt)
    let advised = false
    await asking.attempt<LayoutAnswer, { layout: LayoutDefinition }>(logged, {
      asking: changing ? 'Asking for the change' : 'Asking for a layout',
      detail: () => (site ? `reading ${siteName(site)} first` : ''),
      request: (attempt) => ({
        ...newLayoutRequest({
          prompt,
          kit: kit(),
          samples: toRaw(samples()),
          sampleKey,
          widgets: toRaw(widgets()),
          layouts: others(),
          ...(before && { layout: before }),
        }),
        ...(attempt && { attempt }),
      }),
      check: (answer) => {
        logged.step('Checking it against the kit')
        const library = { kit: kit(), widgets: toRaw(widgets()), layouts: others(), samples: toRaw(samples()), advise: !advised }
        const checked = before ? checkChangedLayout(library, answer, before) : checkNewLayout(library, answer)
        advised ||= !!checked.advice
        return checked
      },
      accept: ({ layout: next }) => {
        if (before) {
          options.apply!(next)
          review.value = { before }
          return { changes: next.id, summary: slotsSaid(before, next) }
        }
        options.setLayouts!([...toRaw(layouts()), next])
        review.value = { added: next.id }
        return { changes: next.id, summary: `Layout added (${next.name ?? next.id}).` }
      },
    })
  }

  return { ...asking, discard, run }
}

export type LayoutAsk = ReturnType<typeof useLayoutAsk>
