import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { keysFromEvent, sameKeys, useKeyBindings } from '@/composables/useKeyBindings'
import { matches, shortcutGroups, useShortcuts } from '@/composables/useShortcuts'
import { undoControls } from '@/utils/undoControls'
import type { Shortcut } from '@/types/keys'

const press = (key: string, init: KeyboardEventInit = {}) => new KeyboardEvent('keydown', { key, cancelable: true, ...init })

afterEach(() => useKeyBindings().resetAll())

describe('keysFromEvent', () => {
  it('writes a key press as matches takes it, and as what matches hears', () => {
    const presses: [KeyboardEvent, string[]][] = [
      [press('z', { metaKey: true, code: 'KeyZ' }), ['meta', 'z']],
      [press('Z', { ctrlKey: true, shiftKey: true, code: 'KeyZ' }), ['shift', 'meta', 'z']],
      [press('?', { shiftKey: true, code: 'Slash' }), ['?']],
      [press('!', { shiftKey: true, code: 'Digit1' }), ['shift', '1']],
      [press('Ω', { altKey: true, code: 'KeyZ' }), ['alt', 'z']],
      [press(' ', { code: 'Space' }), ['space']],
      [press('ArrowUp', { code: 'ArrowUp' }), ['arrowup']],
    ]
    for (const [event, keys] of presses) {
      expect(keysFromEvent(event)).toEqual(keys)
      expect(matches(event, keys)).toBe(true)
    }
  })

  it('waits while only a modifier is held', () => {
    expect(keysFromEvent(press('Meta', { metaKey: true }))).toBeUndefined()
    expect(keysFromEvent(press('Shift', { shiftKey: true }))).toBeUndefined()
  })
})

describe('sameKeys', () => {
  it('is the same combination whatever the order, Ctrl as meta', () => {
    expect(sameKeys(['shift', 'meta', 'z'], ['meta', 'shift', 'Z'])).toBe(true)
    expect(sameKeys(['ctrl', 'k'], ['meta', 'k'])).toBe(true)
    expect(sameKeys(['meta', 'z'], ['shift', 'meta', 'z'])).toBe(false)
  })
})

describe('useKeyBindings', () => {
  it('gives a shortcut other keys, kept in this browser, and puts its own back', () => {
    const bindings = useKeyBindings()
    const undo = { id: 'undo', keys: ['meta', 'z'] }
    bindings.rebind('undo', ['meta', 'u'])
    expect([bindings.keysOf(undo), bindings.isRebound('undo')]).toEqual([['meta', 'u'], true])
    expect(JSON.parse(localStorage.getItem('pegboard:shortcuts')!)).toEqual({ undo: ['meta', 'u'] })
    expect(useKeyBindings()).toBe(bindings)
    bindings.reset('undo')
    expect([bindings.keysOf(undo), bindings.isRebound('undo')]).toEqual([['meta', 'z'], false])
  })

  it('leaves one with no id as it is', () => {
    expect(useKeyBindings().keysOf({ keys: ['v'] })).toEqual(['v'])
  })
})

describe('Rebound shortcuts', () => {
  const mountWith = (shortcuts: Shortcut[]) =>
    mount(
      defineComponent({
        setup() {
          useShortcuts(shortcuts)
          return () => h('div')
        },
      }),
    )

  it('are heard on their new keys, and no longer on their own or their others', () => {
    const redo = vi.fn()
    const wrapper = mountWith([{ id: 'redo', keys: ['shift', 'meta', 'z'], also: [['meta', 'y']], run: redo }])
    useKeyBindings().rebind('redo', ['meta', 'r'])
    window.dispatchEvent(press('Z', { metaKey: true, shiftKey: true }))
    window.dispatchEvent(press('y', { metaKey: true }))
    expect(redo).not.toHaveBeenCalled()
    window.dispatchEvent(press('r', { metaKey: true }))
    expect(redo).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('show their new keys in undoControls’ menu and buttons, and carry their ids to the sheet', () => {
    const controls = undoControls({ undo: vi.fn(), redo: vi.fn(), canUndo: true, canRedo: true })
    useKeyBindings().rebind('undo', ['alt', 'z'])
    expect(controls.buttons.value[0].kbds).toEqual(['alt', 'z'])
    expect(controls.menu.value[1].kbds).toEqual(['shift', 'meta', 'z'])
    expect(shortcutGroups(controls.shortcuts)[0].items.map((item) => item.id)).toEqual(['undo', 'redo'])
  })
})
