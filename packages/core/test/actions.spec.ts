import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Widget, createKit, extendKit } from '@curlytail/core'
import type { ActionBinding, KitOptions, TrackEvent, TreeNode } from '@curlytail/core'

const story = { id: 's1', title: 'Rail strike called off' }

function kitWithActions(options: KitOptions = {}) {
  const actions = { open: vi.fn(), save: vi.fn() }
  const kit = createKit({
    sources: [
      { id: 'story', setup: ({ data }) => data.value },
      { id: 'actions', fields: { open: { type: 'action' }, save: { type: 'action' } }, setup: () => actions },
    ],
    ...options,
  })
  return { kit, actions }
}

const saveButton = (click: ActionBinding = 'actions.save'): TreeNode => ({ id: 'save', type: 'Button', props: { label: 'Save' }, on: { click } })

const drawn = (kit: ReturnType<typeof createKit>, root: TreeNode) =>
  mount(Widget, { props: { kit, definition: { version: 2, id: 'card', root }, data: story } })

describe('a tap', () => {
  it('runs the action its node’s on.click names, with no arguments at all when it names none, never the DOM event', async () => {
    const { kit, actions } = kitWithActions()
    await drawn(kit, saveButton()).get('button').trigger('click')
    expect(actions.save).toHaveBeenCalledTimes(1)
    expect(actions.save.mock.calls[0]).toEqual([])
  })

  it('hands the action the value its arg reads', async () => {
    const { kit, actions } = kitWithActions()
    await drawn(kit, saveButton({ action: 'actions.save', arg: 'story.id' }))
      .get('button')
      .trigger('click')
    expect(actions.save).toHaveBeenCalledWith('s1')
  })

  it('does nothing, rather than throwing, when its action reads no function', async () => {
    const failed = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { kit } = kitWithActions()
    await drawn(kit, saveButton('actions.share')).get('button').trigger('click')
    expect(failed).not.toHaveBeenCalled()
    failed.mockRestore()
  })

  it('tells the track and the console of an action that fails, thrown or rejected', async () => {
    const failed = vi.spyOn(console, 'error').mockImplementation(() => {})
    const track = vi.fn()
    const { kit, actions } = kitWithActions({ track })
    actions.save.mockRejectedValueOnce(new Error('Offline'))
    await drawn(kit, saveButton()).get('button').trigger('click')
    await flushPromises()
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ type: 'error', error: new Error('Offline'), drawing: false, node: 'save' }))
    expect(failed).toHaveBeenCalled()
    failed.mockRestore()
  })

  it('stays with the clickable node it landed on, never running a clickable one’s around it', async () => {
    const { kit, actions } = kitWithActions()
    const wrapper = drawn(kit, { id: 'card', type: 'Box', on: { click: 'actions.open' }, children: [saveButton()] })
    await wrapper.get('button').trigger('click')
    expect([actions.save.mock.calls.length, actions.open.mock.calls.length]).toEqual([1, 0])
    await wrapper.get('[data-node-id="card"]').trigger('click')
    expect(actions.open).toHaveBeenCalledTimes(1)
  })
})

describe('a tap on a block that isn’t a control of its own', () => {
  const tappableCard: TreeNode = { id: 'card', type: 'Card', on: { click: 'actions.open' }, children: [saveButton()] }

  it('makes it a button the keyboard reaches, run by Enter or Space', async () => {
    const { kit, actions } = kitWithActions()
    const card = drawn(kit, tappableCard).get('[data-node-id="card"]')
    expect([card.attributes('role'), card.attributes('tabindex')]).toEqual(['button', '0'])
    await card.trigger('keydown', { key: 'Enter' })
    await card.trigger('keydown', { key: ' ' })
    await card.trigger('keydown', { key: 'a' })
    expect(actions.open).toHaveBeenCalledTimes(2)
  })

  it('leaves a button or a link as it is, and a key pressed on one inside to that one', async () => {
    const { kit, actions } = kitWithActions()
    const save = drawn(kit, tappableCard).get('button')
    expect([save.attributes('role'), save.attributes('tabindex')]).toEqual([undefined, undefined])
    await save.trigger('keydown', { key: 'Enter' })
    expect(actions.open).not.toHaveBeenCalled()
  })
})

describe('the kit’s guard', () => {
  it('is asked first, with what is about to run, and stops the action by answering false', async () => {
    const guard = vi.fn(() => false)
    const { kit, actions } = kitWithActions({ guard })
    await drawn(kit, saveButton({ action: 'actions.save', arg: 'story.id' }))
      .get('button')
      .trigger('click')
    expect(guard).toHaveBeenCalledWith({ action: 'actions.save', arg: 's1', node: 'save', data: story, index: 0, context: undefined })
    expect(actions.save).not.toHaveBeenCalled()
  })

  it('lets an action through when it answers nothing', async () => {
    const { kit, actions } = kitWithActions({ guard: () => {} })
    await drawn(kit, saveButton()).get('button').trigger('click')
    expect(actions.save).toHaveBeenCalledTimes(1)
  })

  it('may answer a promise, and the action runs only when it comes back true', async () => {
    let answer = false
    const { kit, actions } = kitWithActions({ guard: () => Promise.resolve(answer) })
    const button = drawn(kit, saveButton()).get('button')
    await button.trigger('click')
    await flushPromises()
    expect(actions.save).not.toHaveBeenCalled()
    answer = true
    await button.trigger('click')
    await flushPromises()
    expect(actions.save).toHaveBeenCalledTimes(1)
  })

  it('lets nothing through when its promise fails, telling the track and the console why', async () => {
    const failed = vi.spyOn(console, 'error').mockImplementation(() => {})
    const track = vi.fn()
    const { kit, actions } = kitWithActions({ guard: () => Promise.reject(new Error('Signed out')), track })
    await drawn(kit, saveButton()).get('button').trigger('click')
    await flushPromises()
    expect(actions.save).not.toHaveBeenCalled()
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ type: 'error', error: new Error('Signed out'), drawing: false, node: 'save' }))
    expect(failed).toHaveBeenCalled()
    failed.mockRestore()
  })

  it('tells the track of an action that throws after its promise lets it through', async () => {
    const failed = vi.spyOn(console, 'error').mockImplementation(() => {})
    const track = vi.fn()
    const { kit, actions } = kitWithActions({ guard: async () => true, track })
    actions.save.mockImplementationOnce(() => {
      throw new Error('Full')
    })
    await drawn(kit, saveButton()).get('button').trigger('click')
    await flushPromises()
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ type: 'error', error: new Error('Full'), drawing: false, node: 'save' }))
    failed.mockRestore()
  })

  it('is kept on the kit with the track, and on a kit extended from it', () => {
    const guard = () => true
    const track = () => {}
    const kit = createKit({ guard, track })
    expect(kit).toMatchObject({ guard, track })
    expect(extendKit(kit)).toMatchObject({ guard, track })
  })
})

describe('the kit’s track', () => {
  it('hears each action after the guard, and whether the guard blocked it', async () => {
    const track = vi.fn()
    let allowed = true
    const { kit } = kitWithActions({ guard: () => allowed, track })
    const button = drawn(kit, saveButton()).get('button')
    await button.trigger('click')
    allowed = false
    await button.trigger('click')
    expect(track.mock.calls.map(([event]) => [event.type, event.widget, event.action, event.blocked])).toEqual([
      ['action', 'card', 'actions.save', false],
      ['action', 'card', 'actions.save', true],
    ])
  })
})

class FakeIntersectionObserver {
  static watching: FakeIntersectionObserver[] = []
  element?: Element
  constructor(public answer: (entries: { isIntersecting: boolean }[]) => void) {}
  observe(element: Element) {
    this.element = element
    FakeIntersectionObserver.watching.push(this)
  }
  disconnect() {
    FakeIntersectionObserver.watching = FakeIntersectionObserver.watching.filter((each) => each !== this)
  }
}

const scrollIntoView = () => [...FakeIntersectionObserver.watching].forEach((observer) => observer.answer([{ isIntersecting: true }]))

describe('the kit’s track, as widgets come into view', () => {
  afterEach(() => {
    FakeIntersectionObserver.watching = []
    vi.unstubAllGlobals()
  })

  it('hears a widget once, the first time it comes into view', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const track = vi.fn<(event: TrackEvent) => void>()
    const { kit } = kitWithActions({ track })
    const wrapper = mount(Widget, { props: { kit, definition: { version: 2, id: 'card', root: saveButton() }, data: story, index: 3 } })
    await flushPromises()
    expect(track).not.toHaveBeenCalled()
    scrollIntoView()
    scrollIntoView()
    expect(track.mock.calls).toEqual([[{ type: 'view', widget: 'card', data: story, index: 3, context: undefined }]])
    expect(FakeIntersectionObserver.watching).toHaveLength(0)
    wrapper.unmount()
  })

  it('watches nothing for a kit without a track', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const { kit } = kitWithActions()
    mount(Widget, { props: { kit, definition: { version: 2, id: 'card', root: saveButton() }, data: story } })
    await flushPromises()
    expect(FakeIntersectionObserver.watching).toHaveLength(0)
  })

  it('hears only the outermost widget, not one drawn inside it', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const track = vi.fn<(event: TrackEvent) => void>()
    const { kit } = kitWithActions({ track })
    const Inner = defineComponent({ setup: () => () => h(Widget, { kit, definition: { version: 2, id: 'inner', root: saveButton() } }) })
    const outer = createKit({ blocks: [{ type: 'Inner', container: false, props: {}, component: Inner }], track })
    mount(Widget, { props: { kit: outer, definition: { version: 2, id: 'outer', root: { id: 'inner', type: 'Inner' } } } })
    await flushPromises()
    scrollIntoView()
    expect(track.mock.calls.map(([event]) => event.widget)).toEqual(['outer'])
  })
})
