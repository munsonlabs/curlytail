import { describe, expect, it } from 'vite-plus/test'
import { withComponents } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import { addBeside, hintFor, nameSlot, setSlot, slotCalled, slotChoices, slotNameProblem } from '@curlytail/inspector'
import { kit, widget } from './fixtures'

const panel = (): Definition => ({
  version: 2,
  kind: 'component',
  id: 'panel',
  root: {
    id: 'frame',
    type: 'Stack',
    children: [
      { id: 'content', type: 'Slot' },
      { id: 'actions', type: 'Slot', props: { name: 'actions' } },
    ],
  },
})
const withPanel = (): Definition => ({
  version: 2,
  id: 'page',
  root: { id: 'page', type: 'Stack', children: [{ id: 'use', type: 'panel', children: [{ id: 'go', type: 'Button' }] }] },
})
const slotOf = (definition: Definition, id: string) => definition.root.children!.find((child) => child.id === id)!

describe('naming a Slot', () => {
  it('names it, renames it and clears it back to the default, leaving the one it was given as it was', () => {
    const before = panel()
    const named = nameSlot(before, 'content', ' body ')
    expect(slotOf(named, 'content').props).toEqual({ name: 'body' })
    expect(slotOf(nameSlot(named, 'content', 'main'), 'content').props).toEqual({ name: 'main' })
    expect(slotOf(nameSlot(named, 'content', ''), 'content').props).toBeUndefined()
    expect(before).toEqual(panel())
  })

  it('refuses a name with a space, the default’s, or one another Slot has, saying why', () => {
    expect(slotNameProblem(panel(), 'content', 'big actions')).toBe("A slot's name has no spaces: try “big-actions”.")
    expect(slotNameProblem(panel(), 'content', 'default')).toBe('“default” is the slot with no name: leave the name blank for it.')
    expect(slotNameProblem(panel(), 'content', 'actions')).toBe('#actions is the “actions” slot already: give this one another name.')
    expect(slotNameProblem(panel(), 'actions', 'actions')).toBeUndefined()
    expect(slotNameProblem(panel(), 'content', '')).toBeUndefined()
    const before = panel()
    expect(nameSlot(before, 'content', 'actions')).toBe(before)
    expect(nameSlot(before, 'content', 'two words')).toBe(before)
  })

  it('names only a Slot, and gives back the same definition when the name is the one it has', () => {
    const before = panel()
    expect(nameSlot(before, 'frame', 'body')).toBe(before)
    expect(nameSlot(before, 'actions', 'actions')).toBe(before)
  })

  it('calls a Slot by its name, or the default, beside its id rather than as its hint', () => {
    expect(slotCalled(slotOf(panel(), 'content'))).toBe('default')
    expect(slotCalled(slotOf(panel(), 'actions'))).toBe('actions')
    expect(slotCalled(panel().root)).toBeUndefined()
    expect(hintFor(slotOf(panel(), 'actions'))).toBeUndefined()
  })
})

describe('a child of a use put in one of its component’s slots', () => {
  const blocks = withComponents(kit, [panel()])

  it('offers the default and each named slot of the component', () => {
    expect(slotChoices(blocks, withPanel(), 'go')).toEqual([undefined, 'actions'])
    expect(slotChoices(blocks, withPanel(), 'use')).toEqual([])
  })

  it('is put in the slot picked, and back in the default', () => {
    const put = setSlot(withPanel(), 'go', 'actions')
    expect(put.root.children![0]!.children![0]).toEqual({ id: 'go', type: 'Button', slot: 'actions' })
    expect(setSlot(put, 'go', undefined).root.children![0]!.children![0]).toEqual({ id: 'go', type: 'Button' })
    expect(setSlot(put, 'go', 'actions')).toBe(put)
  })

  it('is added inside a use in the slot asked for', () => {
    const { definition, id } = addBeside(blocks, withPanel(), 'use', 'Text', 'inside', 'actions')
    expect(definition.root.children![0]!.children!.find((child) => child.id === id)).toEqual({ id, type: 'Text', slot: 'actions' })
  })

  it('offers a built-in’s slots the same way', () => {
    expect(slotChoices(kit, widget(), 'kicker')).toEqual([undefined, 'header', 'media', 'footer'])
  })
})
