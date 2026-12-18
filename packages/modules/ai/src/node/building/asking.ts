import type { Definition, Kit, LayoutDefinition } from '@curlytail/core'
import { withComponents } from '@curlytail/core/editing'
import { iconNamesFor } from '@curlytail/sdk/checks'
import { MAX_ATTEMPTS, askUntilItFits } from '../../requests/asking'
import { checkNewLayout, layoutFrom, newLayoutRequest } from '../../requests/newLayout'
import { checkNewWidgets, newWidgetsRequest } from '../../requests/newWidgets'
import type { LayoutAnswer, Loaded, NewWidgetsAsked, NewWidgetsPassed, SampleKey, WidgetsAnswer } from '../../types/index'
import { generateLayout } from '../layout'
import type { AiTools } from '../tools'
import { generateWidgets } from '../widgets'

// Asking for a library's widgets and its layout with no studio page open, as the page asks: the same requests, the same
// checks, the same tries, each said as a step.

export interface Asking {
  tools: AiTools
  step: (text: string) => void
  signal?: AbortSignal
}

export type WidgetsAsking = Omit<NewWidgetsAsked, 'attempt' | 'reference' | 'image'>

export interface WidgetsMade extends NewWidgetsPassed {
  note?: string
  tries: number
}

const tried = (issues: string[], what: string) => `Gave up on ${what} after ${MAX_ATTEMPTS} tries: ${issues.join('; ')}`

// A whole library's first answer with nothing wrong is sent back once with what would make it better, never the last try's.
export async function askForWidgets(asked: WidgetsAsking, { tools, step, signal }: Asking): Promise<Loaded<WidgetsMade>> {
  const { prompt, kit, samples, sampleKey, samplesUrls, widgets } = asked
  // Read while the model answers, not before: an answer checked before it's here is advised of no icons.
  let iconNames: Set<string> | undefined
  void iconNamesFor(kit).then((names) => (iconNames = names))
  let advised = false
  let tries = 0
  const made = await askUntilItFits<WidgetsAnswer, NewWidgetsPassed>({
    asking: 'Asking for new widgets',
    onStep: step,
    ask: (attempt) => generateWidgets(newWidgetsRequest({ ...asked, attempt }) as never, signal, undefined, tools) as Promise<WidgetsAnswer>,
    check: (answer) => {
      const advise = !advised && ++tries < MAX_ATTEMPTS
      const checked = checkNewWidgets({ kit, widgets, samples, sampleKey, prompt, samplesUrls, advise, iconNames }, answer)
      advised ||= !!checked.advice
      return checked
    },
  })
  if ('issues' in made) return { problem: tried(made.issues, 'the widgets') }
  return { ...made.passed, note: made.answer.note, tries }
}

export interface LayoutAsking {
  kit: Kit
  widgets: readonly Definition[]
  layouts: readonly LayoutDefinition[]
  samples: readonly unknown[]
  sampleKey: SampleKey
  site: string
}

// A layout of the library's widgets as `site`'s front page, its components blocks to it as they are to its widgets.
export async function askForLayout(asked: LayoutAsking, { tools, step, signal }: Asking): Promise<Loaded<{ layout: LayoutDefinition }>> {
  const { widgets, layouts, samples, sampleKey, site } = asked
  const kit = withComponents(asked.kit, [...widgets])
  const prompt = layoutFrom(site)
  let advised = false
  const made = await askUntilItFits<LayoutAnswer, { layout: LayoutDefinition }>({
    asking: `Laying it out as ${site}'s front page`,
    onStep: step,
    ask: (attempt) =>
      generateLayout(
        newLayoutRequest({ prompt, kit, samples, sampleKey, widgets, layouts, attempt }) as never,
        signal,
        undefined,
        tools,
      ) as Promise<LayoutAnswer>,
    check: (answer) => {
      const checked = checkNewLayout({ kit, widgets, layouts, samples, advise: !advised }, answer)
      advised ||= !!checked.advice
      return checked
    },
  })
  return 'issues' in made ? { problem: tried(made.issues, 'a layout') } : made.passed
}
