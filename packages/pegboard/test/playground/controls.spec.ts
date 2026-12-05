import { describe, expect, it } from 'vite-plus/test'
import { controlsFor, defaultValue, literal, markupFor, startingValues } from '../../playground/lib/controls'
import type { ComponentReference } from '../../playground/lib/api'

type Part = Pick<ComponentReference, 'props' | 'models'>

const CONFIRM: Part = {
  models: [],
  props: [
    { name: 'label', type: 'string', default: '', required: true, text: '' },
    { name: 'question', type: 'string', default: '', required: false, text: '' },
    { name: 'color', type: 'string', default: "'error'", required: false, text: '' },
    { name: 'wait', type: 'number', default: '4000', required: false, text: '' },
    { name: 'busy', type: 'boolean', default: 'false', required: false, text: '' },
    { name: 'onPick', type: '(value: string) => void', default: '', required: false, text: '' },
  ],
}
const SEGMENTED: Part = {
  models: [{ name: 'v-model', type: 'string', text: '' }],
  props: [
    { name: 'items', type: 'SegmentedItem[]', default: '', required: true, text: '' },
    { name: 'label', type: 'string', default: '', required: true, text: '' },
    { name: 'fill', type: 'boolean', default: 'false', required: false, text: '' },
  ],
}

describe('The playground’s Props panel', () => {
  it('reads what a prop’s default stands for', () => {
    expect([defaultValue("'error'"), defaultValue('4000'), defaultValue('false'), defaultValue('undefined'), defaultValue('(v) => v')]).toEqual([
      'error',
      4000,
      false,
      undefined,
      undefined,
    ])
  })

  it('has a switch for a boolean, a field for a string, a number field for a number, and a menu where there are choices', () => {
    const controls = controlsFor(CONFIRM, { choices: { color: ['error', 'primary'] } })
    expect(controls.map(({ prop, kind }) => [prop, kind])).toEqual([
      ['label', 'text'],
      ['question', 'text'],
      ['color', 'select'],
      ['wait', 'number'],
      ['busy', 'switch'],
    ])
  })

  it('sets a v-model from a menu of its items’ values', () => {
    const values = { items: [{ value: 'sm' }, { value: 'lg' }] }
    expect(controlsFor(SEGMENTED, { values })[0]).toMatchObject({ prop: 'modelValue', label: 'v-model', kind: 'select', choices: ['sm', 'lg'] })
  })

  it('starts from each prop’s default, with the catalogue’s values over them', () => {
    expect(startingValues(CONFIRM, { values: { label: 'Delete', wait: 2000 } })).toEqual({ color: 'error', wait: 2000, busy: false, label: 'Delete' })
  })

  it('writes the live part as markup, leaving out what it would be anyway', () => {
    expect(markupFor('ConfirmButton', CONFIRM, { label: 'Delete', color: 'error', wait: 2000, busy: true, question: '' })).toBe(
      '<ConfirmButton label="Delete" :wait="2000" busy />',
    )
  })

  it('writes a v-model, and breaks a long tag onto lines', () => {
    const values = { modelValue: 'sm', label: 'Size', items: [{ value: 'sm', label: 'S' }], fill: false }
    expect(markupFor('EditorSegmented', SEGMENTED, values)).toBe(`<EditorSegmented
  v-model="value"
  :items="[{ value: 'sm', label: 'S' }]"
  label="Size"
/>`)
  })

  it('writes values as JavaScript does', () => {
    expect(literal({ value: "it's", 'data-x': [1, true] })).toBe("{ value: 'it\\'s', 'data-x': [1, true] }")
  })
})
