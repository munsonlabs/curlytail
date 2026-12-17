import type { Attempt } from '../requests/asking'
import type { AiGuide } from '../types/index'
import { askWithKit, issuesSaid, userContent } from './content'
import { type Examples, examplesFor } from './examples'
import { modelFor } from './models'
import { type Progress, oneSteps, stepper } from './progress'
import type { AiTools } from './tools'

// A sample for one widget, at `/api/sample`: a record shaped like the app's that the widget's match takes, so its
// card has something to draw.

export interface SampleAsked {
  definition: unknown
  library?: unknown[]
  samples?: unknown[]
  kit: unknown
  guide?: AiGuide
  attempt?: Attempt<{ sample?: unknown }>
}

export const sampleSystem = (
  ex: Examples,
) => `You write sample data for Curlytail, which draws widgets from JSON against an app's kit (below). You get one widget, the library's widgets by id, name and match, and some of the app's samples, raw, as widgets get them. Answer with one new sample this widget draws, and a one-sentence note on what it is.

- Shape it like the samples: the same fields, nesting and kinds of value, so it's data the app could send.
- Widgets are tried in the library's order and the first whose match holds draws it: give it what this widget's match takes, and not what an earlier widget's takes.
- Fill every field the widget binds, with realistic content: a headline that reads as one, real-looking dates, an image address shaped like the samples'. Where it holds other records (${ex.heldExample}), give it a few, shaped like the samples.
- Give it a new "id", one no sample has.`

const ANSWER = {
  type: 'object',
  properties: {
    sample: { type: 'object', description: 'The new sample: one record, shaped like the others.' },
    note: { type: 'string', description: 'One sentence on what it is.' },
  },
  required: ['sample', 'note'],
}

function contentFor({ definition, library = [], samples = [], attempt }: SampleAsked) {
  const sections = [
    `<samples>\n${JSON.stringify(samples)}\n</samples>`,
    `<library>\n${JSON.stringify(library)}\n</library>`,
    `<widget>\n${JSON.stringify(definition)}\n</widget>`,
  ]
  if (attempt)
    sections.push(
      `<last_attempt>\n${JSON.stringify(attempt.answer.sample)}\n</last_attempt>`,
      `That sample needs changing:\n${issuesSaid(attempt.issues)}\nSend it again, with that done.`,
    )
  return userContent(sections)
}

export async function makeSample(asked: SampleAsked, signal: AbortSignal | undefined, progress: Progress | undefined, { ask }: AiTools) {
  const answer = (await askWithKit(
    ask,
    {
      ...modelFor('sample'),
      system: sampleSystem(examplesFor(asked.guide)),
      kit: asked.kit,
      content: contentFor(asked),
      schema: ANSWER,
      onProgress: oneSteps(stepper(progress), 'Writing the sample'),
    },
    signal,
  )) as { sample?: unknown } | undefined
  if (!answer?.sample || typeof answer.sample !== 'object') throw new Error('The AI answered without a sample.')
  return answer
}
