import { isComponent, matchDefinition } from '@curlytail/core/editing'
import type { Definition, Kit } from '@curlytail/core'
import { describeKit } from '@curlytail/sdk/checks'
import { spreadOf } from '@munsonlabs/feedshape'
import type { Checked } from '@munsonlabs/ghostwriter/asking'
import type { AiCall, AiGuide, SampleKey } from '../types/index'
import { type Attempt, askUntilItFits } from './asking'
import { checkedGuide } from './guide'
import { isRecord } from './isRecord'

// Asking for a sample for a widget that has none, and holding what comes back to the library's order.

// Enough of the app's samples to show the shape of its data.
const MAX_SAMPLES = 12

export interface SampleAnswer {
  sample?: unknown
  note?: string
}

// What a sample is asked for with.
export interface NewSampleAsked {
  kit: Kit
  definition: Definition
  widgets: readonly Definition[]
  samples: readonly unknown[]
  sampleKey: SampleKey
  guide?: AiGuide
  attempt?: Attempt<SampleAnswer>
}

// The request for a sample: the kit, the widget, the library by id, name and match, a spread of the samples, and the
// app's examples for the rules (`guide`).
export function sampleRequest({ kit, definition, widgets, samples, sampleKey, guide, attempt }: NewSampleAsked) {
  const checked = checkedGuide(guide)
  return {
    kit: describeKit(kit, { components: widgets.filter(isComponent) }),
    definition,
    library: widgets.filter((widget) => !isComponent(widget)).map(({ id, name, match }) => ({ id, name, ...(match && { match }) })),
    samples: spreadOf(samples, MAX_SAMPLES, sampleKey),
    ...(checked && { guide: checked }),
    ...(attempt && { attempt }),
  }
}

export function checkSample({ definition, widgets, samples, sampleKey }: SampleAsked, answer: SampleAnswer): Checked<unknown, string[]> {
  const { sample } = answer ?? {}
  if (!isRecord(sample)) return { issues: ['The sample must be one record.'] }
  const key = sampleKey(sample)
  if (key == null || key === '') return { issues: ['The sample needs an id.'] }
  if (samples.some((other) => sampleKey(other) === key)) return { issues: [`Another sample has the id ${JSON.stringify(key)}: give it a new one.`] }
  const drawnBy = matchDefinition(sample, widgets)
  if (drawnBy?.id === definition.id) return { passed: sample }
  return {
    issues: [
      drawnBy
        ? `"${drawnBy.id}" comes first and draws it: give it what "${definition.id}"'s match takes and "${drawnBy.id}"'s doesn't.`
        : `No widget draws it: it needs what "${definition.id}"'s match takes.`,
    ],
  }
}

// A sample the widget draws, from `generate` (the AI's `/api/sample`), asked again with what was wrong until one is.
export async function askForSample(generate: AiCall, asked: NewSampleAsked, { signal }: { signal?: AbortSignal } = {}): Promise<unknown> {
  const result = await askUntilItFits<SampleAnswer, unknown>({
    asking: 'Writing a sample',
    ask: (attempt) => generate(sampleRequest({ ...asked, attempt }), { signal }),
    check: (answer) => checkSample(asked, answer),
  })
  if ('issues' in result) throw new Error(`The AI couldn't make a sample this widget draws. ${result.issues[0]}`)
  return result.passed
}
