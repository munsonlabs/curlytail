import { describe, expect, it } from 'vite-plus/test'
import { createStudio } from '@curlytail/editor'
import { card, kit, quote } from './fixtures'

const studio = () => createStudio({ kit, widgets: [card, quote] })

describe('a studio’s state', () => {
  it('opens the first widget with nothing picked, or the one it’s asked to', () => {
    const state = studio()
    expect([state.selected, state.selectedNode]).toEqual([card, undefined])
    expect(createStudio({ kit, widgets: [card, quote], selectedId: 'quote' }).selected).toBe(quote)
  })

  it('opens the first widget when asked for one it hasn’t got, saying so', () => {
    const emit = vi.fn()
    const state = createStudio({ kit, widgets: [card, quote], selectedId: 'renamed-since' }, { emit })
    expect(state.selected).toBe(card)
    expect(emit).toHaveBeenCalledWith('update:selectedId', 'card')
  })

  it('picks a node of the open widget, and opens another with nothing picked and nothing to undo', () => {
    const state = studio()
    state.selectNode('title')
    expect(state.selectedNode?.id).toBe('title')
    state.apply({ ...card, name: 'Card' })
    state.select('quote')
    expect([state.selected, state.node, state.canUndo]).toEqual([quote, undefined, false])
  })

  it('applies an edit to a copy, never to the widgets it was given, the widgets a new list each time', () => {
    const state = studio()
    const given = state.widgets
    state.apply((draft) => (draft.root.children![1]!.props = { text: 'Changed' }))
    expect(state.selected?.root.children![1]!.props).toEqual({ text: 'Changed' })
    expect(card.root.children![1]!.props).toEqual({ text: 'Words' })
    expect(state.widgets).not.toBe(given)
    expect(state.widgets[1]).toBe(quote)
  })

  it('applies the next widget whole, following its id when it has a new one', () => {
    const state = studio()
    state.apply({ ...card, id: 'renamed' })
    expect([state.selectedId, state.widgets.map((widget) => widget.id)]).toEqual(['renamed', ['renamed', 'quote']])
  })

  it('undoes each applied version in turn, redoes them, and forgets what was undone on a new edit', () => {
    const state = studio()
    state.apply({ ...card, name: 'One' })
    state.apply({ ...card, name: 'Two' })
    state.undo()
    expect(state.selected?.name).toBe('One')
    state.undo()
    expect([state.selected, state.canUndo, state.canRedo]).toEqual([card, false, true])
    state.redo()
    expect(state.selected?.name).toBe('One')
    state.apply({ ...card, name: 'Three' })
    expect(state.canRedo).toBe(false)
  })

  it('says what’s wrong with the open widget as it changes', () => {
    const state = studio()
    expect(state.issues).toEqual([])
    state.apply((draft) => (draft.root.children![0]!.type = 'Hologram'))
    expect(state.issues).toEqual([{ nodeId: 'title', message: 'Unknown block "Hologram"' }])
  })

  it('throws a sentence for an edit with no widget open', () => {
    expect(() => createStudio({ kit }).apply(card)).toThrow('[curlytail]')
  })
})
