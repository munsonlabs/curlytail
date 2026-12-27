import { toRaw } from 'vue'
import type { Definition, Kit, LayoutDefinition } from '@curlytail/core'
import { clone } from '@curlytail/core/editing'
import { siteIn, siteName } from '@curlytail/sdk/addresses'
import { checkChangedLayout, checkNewLayout, newLayoutRequest, slotChanges } from '../../requests/index'
import { plural } from '../../requests/plural'
import type { AiCall, LayoutAnswer, SampleKey } from '../../types/index'
import type { RunLog } from './runLog'
import { useGenerated } from './useGenerated'

interface LibraryLayouts {
  kit: () => Kit
  samples: () => readonly unknown[]
  sampleKey: SampleKey
  widgets: () => readonly Definition[]
  layouts: () => readonly LayoutDefinition[]
  call: () => AiCall | undefined
  log: RunLog
}

// A new layout is added to the library's at the end.
interface AddingLayout extends LibraryLayouts {
  setLayouts: (list: LayoutDefinition[]) => unknown
}

// Or the one open is changed, through the layout editor's own `apply`, so it undoes.
interface ChangingLayout extends LibraryLayouts {
  layout: () => LayoutDefinition
  apply: (next: LayoutDefinition) => unknown
}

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
export function useLayoutAsk(options: AddingLayout | ChangingLayout) {
  const { kit, samples, sampleKey, widgets, layouts, call, log } = options
  // What's waiting is what Discard puts back: the open layout as it was, or the one added.
  function putBack(waiting: LayoutDefinition) {
    if ('apply' in options) options.apply(waiting)
    else options.setLayouts(layouts().filter((each) => each.id !== waiting.id))
  }
  const generated = useGenerated<LayoutDefinition>({ call, log, putBack, rerun: (prompt) => run(prompt) })
  const { review } = generated

  async function run(prompt: string): Promise<boolean> {
    if (!prompt.trim() || generated.running.value) return false
    const before = 'layout' in options ? clone(toRaw(options.layout())) : undefined
    const logged = log.start({ mode: before ? 'layout-change' : 'layout', prompt, ...(before && { about: before.name ?? before.id }) })
    // A change is laid out beside the library's other layouts, not itself.
    const others = () => toRaw(layouts()).filter((each) => each.id !== before?.id)
    const site = siteIn(prompt)
    return generated.ask<LayoutAnswer, { layout: LayoutDefinition }>(logged, {
      noAi: 'No AI is connected to ask for a layout.',
      firstStep: before ? 'Asking for the change' : 'Asking for a layout',
      detail: () => (site ? `reading ${siteName(site)} first` : ''),
      request: (attempt) =>
        newLayoutRequest({
          prompt,
          kit: kit(),
          samples: toRaw(samples()),
          sampleKey,
          widgets: toRaw(widgets()),
          layouts: others(),
          ...(before && { layout: before }),
          attempt,
        }),
      check: (answer, { advise }) => {
        logged.step('Checking it against the kit')
        const library = { kit: kit(), widgets: toRaw(widgets()), layouts: others(), samples: toRaw(samples()), advise }
        return before ? checkChangedLayout(library, answer, before) : checkNewLayout(library, answer)
      },
      accept: ({ layout: next }) => {
        if ('apply' in options) options.apply(next)
        else options.setLayouts([...toRaw(layouts()), next])
        review.value = before ?? next
        return { waiting: true, summary: before ? slotsSaid(before, next) : `Layout added (${next.name ?? next.id}).` }
      },
    })
  }

  return { ...generated, run }
}

export type LayoutAsk = ReturnType<typeof useLayoutAsk>
