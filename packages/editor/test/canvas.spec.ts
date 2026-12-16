import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { createEditor } from '@curlytail/editor'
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
const editorOf = (widgets: Definition[], given: readonly unknown[] = samples) => createEditor({ kit, widgets, samples: given })
const framesOf = (editor: ReturnType<typeof createEditor>) =>
  editor.frames.map(({ label, width, scheme, focused }) => ({ label, width, scheme, focused }))
const edgesOf = (data: unknown) => {
  const editor = editorOf([briefing], [data])
  editor.frameMode = 'edges'
  return Object.fromEntries(editor.frames.map((frame) => [frame.key, frame.data as Record<string, any>]))
}

describe('the canvas’s frames', () => {
  it('are one, on the first sample the open widget takes, until another sample is picked', () => {
    const editor = editorOf([quote])
    expect(editor.frameMode).toBe('one')
    expect(framesOf(editor)).toEqual([{ label: 'Sample 1', width: 360, scheme: 'light', focused: true }])
    editor.focusSample(samples[1])
    expect(editor.frames.map(({ label, data }) => [label, data])).toEqual([['Rail strike called off', samples[1]]])
  })

  it('draw the open widget once for each sample its match takes, the first focused, as Samples', () => {
    const samplesOf = (widgets: Definition[]) => {
      const editor = editorOf(widgets)
      editor.frameMode = 'samples'
      return editor
    }
    expect(framesOf(samplesOf([quote, card]))).toEqual([
      { label: 'Sample 1', width: 360, scheme: 'light', focused: true },
      { label: 'Rail strike called off', width: 360, scheme: 'light', focused: false },
    ])
    expect(samplesOf([card]).frames.map((frame) => frame.data)).toEqual([samples[1]])
  })

  it('focus the sample whose frame is picked, at the width and in the scheme chosen', () => {
    const editor = editorOf([quote])
    editor.frameMode = 'samples'
    editor.frames[1]!.focus()
    editor.width = 280
    editor.scheme = 'dark'
    expect(framesOf(editor)).toEqual([
      { label: 'Sample 1', width: 280, scheme: 'dark', focused: false },
      { label: 'Rail strike called off', width: 280, scheme: 'dark', focused: true },
    ])
  })

  it('are none for a widget no sample matches, until one’s added', () => {
    const editor = editorOf([{ ...card, match: [{ path: 'type', op: 'equals', value: 'video' }] }])
    expect(editor.frames).toEqual([])
    editor.setSamples([...editor.samples, { type: 'video' }])
    expect(editor.frames.map((frame) => frame.data)).toEqual([{ type: 'video' }])
  })

  it('draw the open sample at each width, or light and dark, focusing what’s picked', () => {
    const editor = editorOf([card])
    editor.frameMode = 'widths'
    expect(framesOf(editor).map(({ label, width, focused }) => [label, width, focused])).toEqual([
      ['Narrow · 280px', 280, false],
      ['Medium · 360px', 360, true],
      ['Wide · 520px', 520, false],
    ])
    editor.frameMode = 'schemes'
    editor.frames[1]!.focus()
    expect([editor.scheme, framesOf(editor).map(({ scheme, focused }) => [scheme, focused])]).toEqual([
      'dark',
      [
        ['light', false],
        ['dark', true],
      ],
    ])
  })

  it('draw a pinned variant at a width where its width rules hold, and say which they draw', () => {
    const editor = editorOf([{ ...card, variants: [{ id: 'wide', when: { size: ['wide'] }, overrides: {} }] }])
    editor.variant = 'wide'
    expect(editor.frames.map(({ width, variant }) => [width, variant])).toEqual([[520, 'wide']])
    editor.variant = 'base'
    expect(editor.frames.map(({ width, variant }) => [width, variant])).toEqual([[360, 'base']])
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
