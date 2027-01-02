import { describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { createKit, Widget } from '@curlytail/core'
import { createPublication, readDefinition, validateDefinition } from '@curlytail/core/editing'
import { FORMATS } from '@curlytail/core/definitions'
import type { Definition } from '@curlytail/core'
import { loadPublished } from '../fixtures'

// A Curlytail a step on from this one: a widget's `label` became its `name` (2 to 3), and the editor still writes 2.
vi.mock('../../src/formats/definitionSteps', () => ({
  FIRST_DEFINITION_VERSION: 2,
  WRITE_DEFINITION_VERSION: 2,
  DEFINITION_STEPS: [
    {
      from: 2,
      to: 3,
      changes: [{ describe: 'A label is a name', upgrade: ({ label, ...rest }: Record<string, unknown>) => ({ ...rest, name: label }) }],
    },
  ],
}))

const kit = createKit()
const written = { version: 2, id: 'note', label: 'Note', root: { id: 'words', type: 'Text', props: { text: 'Hello' } } } as Definition

describe('reading a widget written before a format step', () => {
  it('reads the newer version, and goes on writing the older until apps read it', () => {
    expect(FORMATS.definition).toEqual({ read: 3, write: 2 })
  })

  it('brings it up through the step, saying what changed, and leaves what it was given as it was', () => {
    const before = structuredClone(written)
    const { definition, changes } = readDefinition(kit, written)
    expect(definition).toMatchObject({ version: 3, name: 'Note' })
    expect(definition).not.toHaveProperty('label')
    expect(changes).toEqual(['A label is a name'])
    expect(written).toEqual(before)
  })

  it('brings it up only to the version written, for an editor', () => {
    expect(readDefinition(kit, written, { to: FORMATS.definition.write }).definition).toBe(written)
  })

  it('draws it, and checks it, as it reads it', () => {
    expect(mount(Widget, { props: { kit, definition: written } }).text()).toBe('Hello')
    expect(validateDefinition(kit, written)).toEqual([])
  })

  it('loads it from a library brought up', async () => {
    expect((await loadPublished(kit, createPublication(kit, [written]))).widgets[0]).toMatchObject({ version: 3, name: 'Note' })
  })

  it('refuses one from a newer Curlytail, in a sentence', () => {
    expect(validateDefinition(kit, { ...written, version: 4 })[0]?.message).toBe(
      'Made with a newer Curlytail (widget version 4): this one reads up to version 3',
    )
  })
})
