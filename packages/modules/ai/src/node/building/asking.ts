import type { Definition, Kit, LayoutDefinition } from '@curlytail/core'
import { withComponents } from '@curlytail/core/editing'
import { iconNamesFor } from '@curlytail/sdk/checks'
import { MAX_ATTEMPTS, askUntilItFits } from '../../requests/asking'
import { checkNewLayout, layoutFrom, newLayoutRequest } from '../../requests/newLayout'
import { checkNewWidgets, newWidgetsRequest } from '../../requests/newWidgets'
import type { LayoutAnswer, OrProblem, NewWidgetsAsked, NewWidgetsPassed, SampleKey, WidgetsAnswer } from '../../types/index'
import { generateLayout } from '../layout'
import type { AiTools } from '../tools'
import { generateWidgets } from '../widgets'

// Asking for a library's widgets and its layout as the studio's page asks, each try said as a step.

export interface BuildTools {
  tools: AiTools
  step: (text: string) => void
}

export type WidgetsAsking = Omit<NewWidgetsAsked, 'attempt' | 'reference'>

export interface WidgetsMade extends NewWidgetsPassed {
  note?: string
  tries: number
}

const tried = (problems: string[], what: string) => `Gave up on ${what} after ${MAX_ATTEMPTS} tries: ${problems.join('; ')}`

// A whole library's first answer with nothing wrong is sent back once with what would make it better, never the last try's.
export async function askForWidgets(asked: WidgetsAsking, { tools, step }: BuildTools): Promise<OrProblem<WidgetsMade>> {
  const { prompt, kit, samples, sampleKey, samplesUrls, widgets } = asked
  // Read while the model answers, not before: an answer checked before it's here is advised of no icons.
  let iconNames: Set<string> | undefined
  void iconNamesFor(kit).then((names) => (iconNames = names))
  const made = await askUntilItFits<WidgetsAnswer, NewWidgetsPassed>({
    firstStep: 'Asking for new widgets',
    onStep: step,
    ask: (attempt) => generateWidgets(newWidgetsRequest({ ...asked, attempt }), undefined, undefined, tools),
    check: (answer, { advise }) => checkNewWidgets({ kit, widgets, samples, sampleKey, prompt, samplesUrls, advise, iconNames }, answer),
  })
  if ('problems' in made) return { problem: tried(made.problems, 'the widgets') }
  return { ...made.passed, note: made.answer.note, tries: made.tries }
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
export async function askForLayout(asked: LayoutAsking, { tools, step }: BuildTools): Promise<OrProblem<{ layout: LayoutDefinition }>> {
  const { widgets, layouts, samples, sampleKey, site } = asked
  const kit = withComponents(asked.kit, [...widgets])
  const prompt = layoutFrom(site)
  const made = await askUntilItFits<LayoutAnswer, { layout: LayoutDefinition }>({
    firstStep: `Laying it out as ${site}'s front page`,
    onStep: step,
    ask: (attempt) => generateLayout(newLayoutRequest({ prompt, kit, samples, sampleKey, widgets, layouts, attempt }), undefined, undefined, tools),
    check: (answer, { advise }) => checkNewLayout({ kit, widgets, layouts, samples, advise }, answer),
  })
  return 'problems' in made ? { problem: tried(made.problems, 'a layout') } : made.passed
}
