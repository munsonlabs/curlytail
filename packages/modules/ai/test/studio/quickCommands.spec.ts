import { describe, expect, it } from 'vite-plus/test'
import { quickCommandFor } from '../../src/studio/prompt/quickCommands'
import { kit, text, widget } from '../fixtures'

const card = widget('card', 'story', [text('title', 'story.title'), text('byline-name', 'story.by')])
const on = (variant = 'base') => ({ definition: card, kit, variant })

describe('quick commands', () => {
  it('are edits made without the AI: a node removed, an accent, a rename, a variant added', () => {
    expect(quickCommandFor('remove byline name', on())).toEqual([{ op: 'remove', node: 'byline-name' }])
    expect(quickCommandFor('accent #b91c1c', on())).toEqual([{ op: 'set', path: 'vars.--w-accent', value: '#b91c1c' }])
    expect(quickCommandFor('rename to Columnist card', on())).toEqual([{ op: 'set', path: 'name', value: 'Columnist card' }])
    expect(quickCommandFor('add variant Compact', on())).toEqual([{ op: 'add-variant', variant: { id: 'compact', overrides: {} } }])
  })

  it('hide rather than remove in a variant, whose structure is the base’s', () => {
    expect(quickCommandFor('remove title', on('compact'))).toEqual([{ op: 'set', variant: 'compact', path: 'overrides.title.hidden', value: true }])
    expect(quickCommandFor('show title', on('compact'))).toEqual([{ op: 'set', variant: 'compact', path: 'overrides.title.hidden', value: null }])
    expect(quickCommandFor('hide title', on())).toBeUndefined()
  })

  it('leave anything else to the AI', () => {
    expect(quickCommandFor('a louder treatment for breaking news', on())).toBeUndefined()
    expect(quickCommandFor('remove nothing-here', on())).toBeUndefined()
  })
})
