import { nextTick, shallowReactive } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { createStudio } from '@curlytail/editor'
import { card, kit, quote, samples } from './fixtures'

const studio = () => createStudio({ kit, widgets: [card, quote] })
const ids = (widgets: readonly Definition[]) => widgets.map((widget) => widget.id)
const anything: Definition = { version: 2, id: 'anything', root: { id: 'any', type: 'Text' } }

describe('a studio’s state', () => {
  it('opens the first widget with nothing picked, or the one it’s asked to', () => {
    const state = studio()
    expect([state.selected, state.selectedNode]).toEqual([card, undefined])
    expect(createStudio({ kit, widgets: [card, quote], selectedId: 'quote' }).selected).toBe(quote)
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
    expect([state.selectedId, ids(state.widgets)]).toEqual(['renamed', ['renamed', 'quote']])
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

  it('tells the app each list of widgets, and samples a part adds', () => {
    const emit = vi.fn()
    const state = createStudio({ kit, widgets: [card, quote] }, { emit })
    state.apply({ ...card, name: 'Card' })
    expect(emit).toHaveBeenLastCalledWith('update:widgets', [{ ...card, name: 'Card' }, quote])
    state.setSamples([{ type: 'quote' }])
    expect(emit).toHaveBeenLastCalledWith('update:samples', [{ type: 'quote' }])
  })

  it('throws a sentence for an edit with no widget open', () => {
    expect(() => createStudio({ kit }).apply(card)).toThrow('[curlytail]')
  })
})

describe('a studio’s widgets, changed by the app', () => {
  it('takes the app’s widgets as they are, the open one too, with no undo step', async () => {
    const props = shallowReactive({ kit, widgets: [card, quote] as readonly Definition[] })
    const state = createStudio(props)
    state.apply({ ...card, name: 'Mine' })
    props.widgets = [{ ...card, name: 'Saved elsewhere' }, quote]
    await nextTick()
    expect([state.selected?.name, state.canUndo]).toEqual(['Saved elsewhere', false])
  })

  it('keeps undo when what the app passes back is the open widget as it is', async () => {
    const props = shallowReactive({ kit, widgets: [card, quote] as readonly Definition[] })
    const state = createStudio(props)
    state.apply({ ...card, name: 'Mine' })
    props.widgets = state.widgets.map((widget) => ({ ...widget }))
    await nextTick()
    expect(state.canUndo).toBe(true)
  })

  it('opens the first widget when the open one is gone', async () => {
    const props = shallowReactive({ kit, widgets: [card, quote] as readonly Definition[], selectedId: 'quote' })
    const state = createStudio(props)
    props.widgets = [card]
    await nextTick()
    expect(state.selectedId).toBe('card')
  })
})

describe('a studio’s list of widgets', () => {
  it('moves the open widget in the order they’re tried, stopping at either end', () => {
    const state = studio()
    state.moveWidget(1)
    expect(ids(state.widgets)).toEqual(['quote', 'card'])
    state.moveWidget(1)
    expect(ids(state.widgets)).toEqual(['quote', 'card'])
  })

  it('deletes the open widget and opens its neighbour: the next, else the one before', () => {
    const state = createStudio({ kit, widgets: [card, anything, quote], selectedId: 'anything' })
    state.removeWidget()
    expect([ids(state.widgets), state.selectedId]).toEqual([['card', 'quote'], 'quote'])
    state.removeWidget()
    expect([ids(state.widgets), state.selectedId]).toEqual([['card'], 'card'])
    state.removeWidget()
    expect([ids(state.widgets), state.selectedId]).toEqual([[], undefined])
  })
})

describe('a studio’s issues', () => {
  it('says what’s wrong with the open widget as it changes', () => {
    const state = studio()
    expect(state.issues).toEqual([])
    state.apply((draft) => (draft.root.children![0]!.type = 'Hologram'))
    expect(state.issues).toEqual([{ nodeId: 'title', message: 'Unknown block "Hologram"' }])
  })

  it('knows the library’s own components as blocks', () => {
    const byline: Definition = { version: 2, kind: 'component', id: 'byline', root: { id: 'name', type: 'Text', props: { text: 'By us' } } }
    const credit: Definition = { version: 2, id: 'credit', root: { id: 'credit', type: 'byline' } }
    const state = createStudio({ kit, widgets: [credit, byline], selectedId: 'credit' })
    expect(state.issues).toEqual([])
  })

  it('warns that a widget behind one taking all the same data is never picked', () => {
    const state = createStudio({ kit, widgets: [anything, card], selectedId: 'card' })
    expect(state.shadowed.get('card')?.id).toBe('anything')
    expect(state.issues).toEqual([expect.objectContaining({ severity: 'warning', message: expect.stringContaining('Never picked: “anything”') })])
  })
})

describe('a studio’s JSON', () => {
  it('applies JSON typed as it parses, with undo, and follows the widget as it changes', async () => {
    const state = studio()
    expect(JSON.parse(state.text)).toEqual(card)
    state.edit(JSON.stringify({ ...card, name: 'Typed' }))
    expect([state.selected?.name, state.parseError, state.canUndo]).toEqual(['Typed', '', true])
    await nextTick()
    state.undo()
    await nextTick()
    expect(JSON.parse(state.text)).toEqual(card)
  })

  it('says why JSON isn’t applied, and keeps the widget as it was', () => {
    const state = studio()
    state.edit('{ "id": "card"')
    expect(state.parseError).not.toBe('')
    state.edit(JSON.stringify({ id: 'card' }))
    expect(state.parseError).toBe('A widget needs a root')
    state.edit(JSON.stringify({ ...card, id: 'quote' }))
    expect(state.parseError).toBe('Another widget is “quote”')
    expect(state.selected).toBe(card)
  })
})

describe('a studio’s variant', () => {
  it('pins a variant the open widget has, and none for the rules, the base or one it hasn’t', () => {
    const state = createStudio({ kit, widgets: [{ ...card, variants: [{ id: 'wide', overrides: {} }] }] })
    expect(state.pinned).toBeUndefined()
    state.variant = 'wide'
    expect(state.pinned).toBe('wide')
    state.variant = 'missing'
    expect(state.pinned).toBeUndefined()
    state.variant = 'wide'
    state.select('card')
    expect(state.variant).toBe('auto')
  })
})

describe('a studio’s mode', () => {
  const panels = [
    { id: 'props', label: 'Props' },
    { id: 'json', label: 'JSON', full: true },
  ]
  const shownIds = (state: ReturnType<typeof createStudio>) => state.docks.panelList.value.map((panel) => panel.id)

  it('is Full until Simple is picked, which is remembered in this browser', () => {
    const state = createStudio({ kit, widgets: [card] })
    expect([state.mode, state.simple]).toEqual(['full', false])
    state.mode = 'simple'
    expect(createStudio({ kit, widgets: [card] }).simple).toBe(true)
  })

  it('opens in the mode the page picks, leaving the one remembered in this browser as it was', () => {
    const picked = createStudio({ kit, widgets: [card], mode: 'simple' })
    expect(picked.simple).toBe(true)
    picked.mode = 'full'
    expect(createStudio({ kit, widgets: [card], mode: 'simple' }).simple).toBe(true)
    expect(createStudio({ kit, widgets: [card] }).simple).toBe(false)
  })

  it('leaves out Full’s panels while Simple, and edits the base again', async () => {
    const state = createStudio({ kit, widgets: [{ ...card, variants: [{ id: 'wide', overrides: {} }] }] }, { panels })
    state.variant = 'wide'
    expect(shownIds(state)).toEqual(['props', 'json'])
    state.mode = 'simple'
    await nextTick()
    expect([shownIds(state), state.pinned]).toEqual([['props'], undefined])
  })
})

describe('following the drawn variant', () => {
  it('sends edits to the variant the focused frame draws, and to the base while it draws none', () => {
    const state = createStudio({ kit, widgets: [{ ...card, variants: [{ id: 'wide', overrides: {} }] }], samples })
    state.variant = 'follow'
    const focused = state.frames.find((frame) => frame.focused)!.key
    state.drawnWith[focused] = 'wide'
    expect([state.following, state.drawnIds, state.pinned]).toEqual([true, ['wide'], 'wide'])
    state.drawnWith[focused] = 'base'
    expect([state.drawnIds, state.pinned]).toEqual([[], undefined])
  })
})

describe('a tried fetch', () => {
  const photos: Definition = {
    version: 2,
    id: 'photos',
    fetch: { gallery: { url: 'https://example.com/photos.json' } },
    root: { id: 'list', type: 'Repeat', bind: { items: 'fetch.gallery.data.items' }, children: [{ id: 'caption', type: 'Text' }] },
  }
  const answered = [
    { label: 'fetch.gallery.data.items', value: 'a list of 2', type: 'list' as const },
    { label: 'fetch.gallery.data.items.0.title', value: 'Harbour', type: 'string' as const },
  ]
  const paths = (state: ReturnType<typeof createStudio>, nodeId: string) => state.valuesAt(kit, photos, nodeId).map((value) => value.path)

  it('offers what it answered to bind, and a repeat’s item’s fields as the first item had them, for a fetch the widget still has', () => {
    const state = createStudio({ kit, widgets: [photos] })
    expect(paths(state, 'caption')).not.toContain('item.title')
    state.setTried('photos', 'gallery', answered)
    state.setTried('photos', 'gone', [{ label: 'fetch.gone.data.title', value: 'Old', type: 'string' }])
    expect(paths(state, 'caption')).toEqual(expect.arrayContaining(['item.title', 'fetch.gallery.data.items', 'fetch.gallery.data.items.0.title']))
    expect(paths(state, 'list')).not.toContain('item.title')
    expect(paths(state, 'caption')).not.toContain('fetch.gone.data.title')
    expect(state.valuesAt(kit, photos, 'caption').find((value) => value.path === 'item.title')).toMatchObject({
      type: 'string',
      description: 'e.g. Harbour',
    })
  })
})
