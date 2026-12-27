import { describe, expect, it } from 'vite-plus/test'
import { checkSample, sampleRequest } from '@curlytail/ai/requests'
import { kit, text, widget } from './fixtures'

const seats = widget('seats', 'seat', [text('name', 'seat.name')])
const gains = widget('gains', 'gain', [text('name', 'seat.name')])
const everything = { ...widget('everything', 'seat', []), match: undefined }
const asked = {
  kit,
  definition: gains,
  widgets: [seats, gains],
  samples: [{ id: 's1', type: 'seat', seat: { name: 'Leeds' } }],
  sampleKey: (sample: unknown) => (sample as { id?: unknown }).id,
}

describe('a sample the AI makes for a widget with none', () => {
  it('is asked with the kit, the widget, the library by id, name and match, and the samples', () => {
    const request = sampleRequest(asked)
    expect(request).toMatchObject({ definition: gains, samples: asked.samples, library: [{ id: 'seats' }, { id: 'gains' }] })
    expect(request.library[1]).toEqual({ id: 'gains', name: 'gains', match: gains.match })
    expect(request.kit).toMatchObject({ blocks: expect.any(Array) })
  })

  it('is one record with a key of its own, drawn first by the widget asked about', () => {
    expect(checkSample(asked, { sample: { id: 'g1', type: 'gain' } })).toEqual({ passed: { id: 'g1', type: 'gain' } })
    expect(checkSample(asked, { sample: [] })).toEqual({ problems: ['The sample must be one record.'] })
    expect(checkSample(asked, { sample: { type: 'gain' } })).toEqual({ problems: ['The sample needs an id.'] })
    expect(checkSample(asked, { sample: { id: 's1', type: 'gain' } })).toEqual({ problems: ['Another sample has the id "s1": give it a new one.'] })
    expect(checkSample(asked, { sample: { id: 'g1', type: 'loss' } })).toEqual({
      problems: [`No widget draws it: it needs what "gains"'s match takes.`],
    })
    const first = { ...asked, widgets: [everything, gains] }
    expect(checkSample(first, { sample: { id: 'g1', type: 'gain' } })).toEqual({
      problems: [`"everything" comes first and draws it: give it what "gains"'s match takes and "everything"'s doesn't.`],
    })
  })

  it('is asked again with the answer that didn’t fit and what was wrong with it', () => {
    const attempt = { answer: { sample: { id: 's1', type: 'gain' } }, problems: ['Another sample has the id "s1": give it a new one.'] }
    expect(sampleRequest(asked)).not.toHaveProperty('attempt')
    expect(sampleRequest({ ...asked, attempt }).attempt).toEqual(attempt)
  })
})
