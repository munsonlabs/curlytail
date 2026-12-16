import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { createStudio } from '@curlytail/editor'
import { card, kit, quote, samples } from './fixtures'

const briefing: Definition = {
  version: 2,
  id: 'briefing',
  match: [{ path: 'type', op: 'equals', value: 'briefing' }],
  root: { id: 'r', type: 'Text' },
}
const morning = {
  id: 'morning',
  type: 'briefing',
  title: 'Your briefing',
  image: 'https://example.com/a.jpg',
  published: '2026-11-06T08:00:00Z',
  items: [{ title: 'Rail strike off' }],
}
const studioOf = (widgets: Definition[], given: readonly unknown[] = samples) => createStudio({ kit, widgets, samples: given })
const framesOf = (studio: ReturnType<typeof createStudio>) =>
  studio.frames.map(({ label, width, scheme, focused }) => ({ label, width, scheme, focused }))
const edgesOf = (data: unknown) => {
  const studio = studioOf([briefing], [data])
  studio.frameMode = 'edges'
  return Object.fromEntries(studio.frames.map((frame) => [frame.key, frame.data as Record<string, any>]))
}

describe('the canvas’s frames', () => {
  it('are one, on the first sample the open widget takes, until another sample is picked', () => {
    const studio = studioOf([quote])
    expect(studio.frameMode).toBe('one')
    expect(framesOf(studio)).toEqual([{ label: 'Sample 1', width: 360, scheme: 'light', focused: true }])
    studio.focusSample(samples[1])
    expect(studio.frames.map(({ label, data }) => [label, data])).toEqual([['Rail strike called off', samples[1]]])
  })

  it('draw the open widget once for each sample its match takes, the first focused, as Samples', () => {
    const samplesOf = (widgets: Definition[]) => {
      const studio = studioOf(widgets)
      studio.frameMode = 'samples'
      return studio
    }
    expect(framesOf(samplesOf([quote, card]))).toEqual([
      { label: 'Sample 1', width: 360, scheme: 'light', focused: true },
      { label: 'Rail strike called off', width: 360, scheme: 'light', focused: false },
    ])
    expect(samplesOf([card]).frames.map((frame) => frame.data)).toEqual([samples[1]])
  })

  it('focus the sample whose frame is picked, at the width and in the scheme chosen', () => {
    const studio = studioOf([quote])
    studio.frameMode = 'samples'
    studio.frames[1]!.focus()
    studio.width = 280
    studio.scheme = 'dark'
    expect(framesOf(studio)).toEqual([
      { label: 'Sample 1', width: 280, scheme: 'dark', focused: false },
      { label: 'Rail strike called off', width: 280, scheme: 'dark', focused: true },
    ])
  })

  it('are none for a widget no sample matches, until one’s added', () => {
    const studio = studioOf([{ ...card, match: [{ path: 'type', op: 'equals', value: 'video' }] }])
    expect(studio.frames).toEqual([])
    studio.setSamples([...studio.samples, { type: 'video' }])
    expect(studio.frames.map((frame) => frame.data)).toEqual([{ type: 'video' }])
  })

  it('draw the open sample at each width, or light and dark, focusing what’s picked', () => {
    const studio = studioOf([card])
    studio.frameMode = 'widths'
    expect(framesOf(studio).map(({ label, width, focused }) => [label, width, focused])).toEqual([
      ['Narrow · 280px', 280, false],
      ['Medium · 360px', 360, true],
      ['Wide · 520px', 520, false],
    ])
    studio.frameMode = 'schemes'
    studio.frames[1]!.focus()
    expect([studio.scheme, framesOf(studio).map(({ scheme, focused }) => [scheme, focused])]).toEqual([
      'dark',
      [
        ['light', false],
        ['dark', true],
      ],
    ])
  })

  it('draw a pinned variant at a width where its width rules hold, and say which they draw', () => {
    const studio = studioOf([{ ...card, variants: [{ id: 'wide', when: { size: ['wide'] }, overrides: {} }] }])
    studio.variant = 'wide'
    expect(studio.frames.map(({ width, variant }) => [width, variant])).toEqual([[520, 'wide']])
    studio.variant = 'base'
    expect(studio.frames.map(({ width, variant }) => [width, variant])).toEqual([[360, 'base']])
  })
})

describe('the edge cases a sample is bent into', () => {
  it('lengthen words, through lists, but not links, dates or what the match tests', () => {
    const { 'edge-long': long } = edgesOf(morning)
    expect(long!.title).toBe('Your briefing Your briefing Your briefing')
    expect(long!.items[0].title).toBe('Rail strike off Rail strike off Rail strike off')
    expect([long!.type, long!.image, long!.published, long!.id]).toEqual(['briefing', morning.image, morning.published, 'morning'])
  })

  it('keep only what the match tests and the id, or empty the lists, the sample as it is first', () => {
    const cases = edgesOf(morning)
    expect(Object.keys(cases)).toEqual(['edge-as-is', 'edge-long', 'edge-sparse', 'edge-empty-lists'])
    expect(cases['edge-sparse']).toEqual({ id: 'morning', type: 'briefing' })
    expect(cases['edge-empty-lists']!.items).toEqual([])
    expect(cases['edge-as-is']).toBe(morning)
  })

  it('leave out a case that changes nothing', () => {
    expect(Object.keys(edgesOf({ id: 'x', type: 'briefing' }))).toEqual(['edge-as-is'])
  })
})
