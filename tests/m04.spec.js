import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createKit, Widget } from '@curlytail/core'
import { parseAction } from '@curlytail/core/editing'

const story = { id: 's1', title: 'Rail strike called off' }

/** A kit whose `actions` source gives `open` and `save`, each a spy, and whatever else `options` adds (a guard, a track). */
function kitWithActions(options = {}) {
  const actions = { open: vi.fn(), save: vi.fn() }
  const kit = createKit({
    sources: [
      { id: 'story', fields: { id: { type: 'string' } }, setup: ({ data }) => ({ id: data.value.id }) },
      { id: 'actions', fields: { open: { type: 'action' }, save: { type: 'action' } }, setup: () => actions },
    ],
    ...options,
  })
  return { kit, actions }
}

const drawn = (kit, root) => mount(Widget, { props: { kit, definition: { id: 'card', root }, data: story } })
const saveButton = { id: 'save', type: 'Button', props: { label: 'Save' }, on: { click: 'actions.save' } }

describe('milestone 4: a Button', () => {
  it('draws its label, and says whether it is active', () => {
    const { kit } = kitWithActions()
    const button = drawn(kit, { id: 'save', type: 'Button', props: { label: 'Saved', active: true } }).get('button')
    expect(button.text()).toBe('Saved')
    expect(button.attributes('aria-pressed')).toBe('true')
  })
})

describe('milestone 4: actions', () => {
  it('reads an on binding as { action, arg }, a path alone being an action with no argument', () => {
    expect(parseAction('actions.open')).toEqual({ action: 'actions.open' })
    expect(parseAction({ action: 'actions.open', arg: 'story.id' })).toEqual({ action: 'actions.open', arg: 'story.id' })
  })

  it('runs the action a click names, with no arguments at all when it names none', async () => {
    const { kit, actions } = kitWithActions()
    await drawn(kit, saveButton).get('button').trigger('click')
    expect(actions.save).toHaveBeenCalledTimes(1)
    expect(actions.save.mock.calls[0]).toEqual([])
  })

  it('hands the action the value its arg reads', async () => {
    const { kit, actions } = kitWithActions()
    await drawn(kit, { ...saveButton, on: { click: { action: 'actions.save', arg: 'story.id' } } }).get('button').trigger('click')
    expect(actions.save).toHaveBeenCalledWith('s1')
  })

  it('keeps a click to the node that handled it, not a clickable one around it', async () => {
    const { kit, actions } = kitWithActions()
    const card = { id: 'card', type: 'Stack', on: { click: 'actions.open' }, children: [saveButton] }
    const wrapper = drawn(kit, card)
    await wrapper.get('button').trigger('click')
    expect(actions.save).toHaveBeenCalledTimes(1)
    expect(actions.open).not.toHaveBeenCalled()
    await wrapper.get('[data-node-id="card"]').trigger('click')
    expect(actions.open).toHaveBeenCalledTimes(1)
  })
})

describe('milestone 4: the guard and the track', () => {
  it('asks the guard first, with what is about to run, and stops the action when it answers false', async () => {
    const guard = vi.fn(() => false)
    const { kit, actions } = kitWithActions({ guard })
    await drawn(kit, { ...saveButton, on: { click: { action: 'actions.save', arg: 'story.id' } } }).get('button').trigger('click')
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ action: 'actions.save', arg: 's1', node: 'save' }))
    expect(actions.save).not.toHaveBeenCalled()
  })

  it('waits for a guard that answers a promise, and runs the action only when it comes back true', async () => {
    let answer = false
    const { kit, actions } = kitWithActions({ guard: () => Promise.resolve(answer) })
    const button = drawn(kit, saveButton).get('button')
    await button.trigger('click')
    await flushPromises()
    expect(actions.save).not.toHaveBeenCalled()
    answer = true
    await button.trigger('click')
    await flushPromises()
    expect(actions.save).toHaveBeenCalledTimes(1)
  })

  it('tells the track of every action, and whether the guard blocked it', async () => {
    const track = vi.fn()
    let allowed = true
    const { kit } = kitWithActions({ guard: () => allowed, track })
    const button = drawn(kit, saveButton).get('button')
    await button.trigger('click')
    allowed = false
    await button.trigger('click')
    expect(track.mock.calls.map(([event]) => [event.type, event.widget, event.action, event.blocked])).toEqual([
      ['action', 'card', 'actions.save', false],
      ['action', 'card', 'actions.save', true],
    ])
  })

  it('keeps the guard and the track on the kit', () => {
    const guard = () => true
    const track = () => {}
    expect(createKit({ guard, track })).toMatchObject({ guard, track })
  })
})
