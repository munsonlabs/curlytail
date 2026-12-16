import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit, defineBlock } from '@curlytail/core'
import { admit, admitLayout } from '@curlytail/core/editing'

// A Curlytail with a step (a widget's `label` became its `name`, 2 to 3) that an editor writes already.
vi.mock('../../src/formats/definitionSteps', () => ({
  FIRST_DEFINITION_VERSION: 2,
  WRITE_DEFINITION_VERSION: 3,
  DEFINITION_STEPS: [
    {
      from: 2,
      to: 3,
      changes: [{ describe: 'A label is a name', upgrade: ({ label, ...rest }: Record<string, unknown>) => ({ ...rest, name: label }) }],
    },
  ],
}))

// A note whose `words` were renamed `text` since it was written.
const note = defineBlock({
  type: 'Note',
  props: { text: { type: 'string', default: '', accepts: ['string'], renamedFrom: 'words' } },
  component: { render: () => null },
})
const kit = createKit({ blocks: [note] })
const root = { id: 'words', type: 'Note', props: { words: 'Hi' } }

describe('a widget from outside the studio', () => {
  it('is brought up through Curlytail’s steps and its kit’s renames to the version an editor writes, and checked', () => {
    const { definition, changes, problems } = admit(kit, { version: 2, id: 'note', label: 'Note', root })
    expect(definition).toMatchObject({ version: 3, name: 'Note', root: { props: { text: 'Hi' } } })
    expect(changes).toEqual(['A label is a name', 'Note\'s "words" is "text"'])
    expect(problems).toEqual([])
  })

  it('that says no version is read as the first there was, never as the newest', () => {
    const { definition, changes } = admit(kit, { id: 'note', label: 'Note', root })
    expect(definition).toMatchObject({ version: 3, name: 'Note' })
    expect(changes[0]).toBe('It said no version: read as version 2')
  })

  it('comes with its problems, and none at all with check: false', () => {
    const broken = { version: 2, id: 'note', root: { id: 'words', type: 'Gizmo' } }
    expect(admit(kit, broken).problems.map((problem) => problem.message)).toEqual(['Unknown block "Gizmo"'])
    expect(admit(kit, broken, { check: false }).problems).toEqual([])
  })

  it('comes in before a kit is in, brought up by the format’s steps alone', () => {
    expect(admit(undefined, { id: 'note', label: 'Note', root }, { check: false })).toMatchObject({
      definition: { version: 3, name: 'Note', root: { props: { words: 'Hi' } } },
      problems: [],
    })
  })

  it('says, unchecked too, when it’s newer than this Curlytail reads', () => {
    const newer = { version: 9, id: 'note', root }
    const said = 'This widget is version 9, newer than this Curlytail reads (3)'
    expect(admit(kit, newer, { check: false }).problems).toEqual([{ message: said }])
    expect(admit(undefined, newer).problems).toEqual([{ message: said }])
  })

  it('that isn’t a widget says so', () => {
    expect(admit(kit, { id: 'nothing' }).problems).toEqual([{ message: 'Not a widget: a widget needs a root' }])
  })
})

describe('a layout from outside the studio', () => {
  const sections = [{ slots: [{ id: 'lead' }] }]

  it('is admitted the same way: a missing version read as the first, and checked', () => {
    const { layout, changes, problems } = admitLayout(kit, { id: 'home', sections })
    expect(layout).toMatchObject({ version: 1, id: 'home' })
    expect(changes).toEqual(['It said no version: read as version 1'])
    expect(problems).toEqual([])
  })

  it('comes with its problems, the library’s widgets checked when it’s given them, and none with check: false', () => {
    const pinned = { version: 1, id: 'home', sections: [{ slots: [{ id: 'lead', widget: 'story-card', span: { lg: 30 } }] }] }
    expect(admitLayout(kit, pinned, { definitions: [] }).problems.map((problem) => problem.message)).toEqual([
      'Span at lg must be 1 to 12',
      'Unknown widget "story-card"',
    ])
    expect(admitLayout(kit, pinned, { check: false }).problems).toEqual([])
  })

  it('says, unchecked too, when it’s newer than this Curlytail reads', () => {
    expect(admitLayout(kit, { version: 99, id: 'home', sections }, { check: false }).problems).toEqual([
      { message: 'This layout is version 99, newer than this Curlytail reads (1)' },
    ])
  })

  it('that isn’t a layout says so', () => {
    expect(admitLayout(kit, { id: 'nothing' }).problems).toEqual([{ message: 'Not a layout: a layout needs sections' }])
  })
})
