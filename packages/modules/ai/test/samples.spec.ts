import { describe, expect, it, vi } from 'vite-plus/test'
import { askForSample, checkSample, sampleRequest } from '@curlytail/ai/requests'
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

  it('is asked again with what was wrong, and given up on in a sentence when no try draws it', async () => {
    const generate = vi
      .fn()
      .mockResolvedValueOnce({ sample: { id: 's1', type: 'gain' } })
      .mockResolvedValueOnce({ sample: { id: 'g1', type: 'gain' } })
    expect(await askForSample(generate, asked)).toEqual({ id: 'g1', type: 'gain' })
    expect(generate.mock.calls[1]![0].attempt).toEqual({
      answer: { sample: { id: 's1', type: 'gain' } },
      problems: ['Another sample has the id "s1": give it a new one.'],
    })
    const wrong = vi.fn().mockResolvedValue({ sample: { id: 'x', type: 'loss' } })
    await expect(askForSample(wrong, asked)).rejects.toThrow(`The AI couldn't make a sample this widget draws. No widget draws it`)
    expect(wrong).toHaveBeenCalledTimes(3)
  })
})
