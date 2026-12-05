import { describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { matches, shortcutGroups, useShortcuts } from '@/composables/useShortcuts'
import { closeThenRun } from '@/utils/closeThenRun'
import type { Shortcut } from '@/types/keys'

const press = (key: string, init: KeyboardEventInit = {}) => new KeyboardEvent('keydown', { key, cancelable: true, ...init })

describe('matches', () => {
  it('takes meta as ⌘ or Ctrl, and Shift as part of a letter’s combination', () => {
    expect(matches(press('z', { metaKey: true }), ['meta', 'z'])).toBe(true)
    expect(matches(press('z', { ctrlKey: true }), ['meta', 'z'])).toBe(true)
    expect(matches(press('z', { metaKey: true, shiftKey: true }), ['meta', 'z'])).toBe(false)
    expect(matches(press('Z', { metaKey: true, shiftKey: true }), ['shift', 'meta', 'z'])).toBe(true)
    expect(matches(press('z'), ['meta', 'z'])).toBe(false)
  })

  it('lets a symbol need Shift without saying so, and finds a digit by its key’s place', () => {
    expect(matches(press('?', { shiftKey: true }), ['?'])).toBe(true)
    expect(matches(press('!', { shiftKey: true, code: 'Digit1' }), ['shift', '1'])).toBe(true)
    expect(matches(press(' '), ['space'])).toBe(true)
  })
})

describe('useShortcuts', () => {
  const mountWith = (shortcuts: Shortcut[]) =>
    mount(
      defineComponent({
        setup() {
          useShortcuts(shortcuts)
          return () => h('input')
        },
      }),
      { attachTo: document.body },
    )

  it('runs the first that matches, stopping the browser’s own, and not while typing unless it may', () => {
    const undo = vi.fn()
    const palette = vi.fn()
    const wrapper = mountWith([
      { keys: ['meta', 'z'], run: undo },
      { keys: ['meta', 'k'], run: palette, whileTyping: true },
    ])
    const event = press('z', { metaKey: true })
    window.dispatchEvent(event)
    expect([undo.mock.calls.length, event.defaultPrevented]).toEqual([1, true])

    wrapper.find('input').element.dispatchEvent(press('z', { metaKey: true, bubbles: true }))
    wrapper.find('input').element.dispatchEvent(press('k', { metaKey: true, bubbles: true }))
    expect([undo.mock.calls.length, palette.mock.calls.length]).toEqual([1, 1])
    wrapper.unmount()
  })

  it('hears its other combinations too, and skips one whose when() is false', () => {
    const zoomIn = vi.fn()
    const wrapper = mountWith([
      { keys: ['meta', '+'], also: [['meta', '=']], run: zoomIn, when: () => true },
      { keys: ['x'], run: zoomIn, when: () => false },
    ])
    window.dispatchEvent(press('=', { metaKey: true }))
    window.dispatchEvent(press('x'))
    expect(zoomIn).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('leaves a one-key shortcut to an open menu, list or dialog, where a letter is the part’s own', () => {
    const panel = vi.fn()
    const palette = vi.fn()
    const wrapper = mountWith([
      { keys: ['j'], run: panel },
      { keys: ['meta', 'k'], run: palette },
    ])
    for (const role of ['menu', 'listbox', 'dialog']) {
      const layer = document.body.appendChild(Object.assign(document.createElement('div'), { tabIndex: 0 }))
      layer.setAttribute('role', role)
      layer.dispatchEvent(press('j', { bubbles: true }))
      layer.dispatchEvent(press('k', { metaKey: true, bubbles: true }))
      layer.remove()
    }
    expect([panel.mock.calls.length, palette.mock.calls.length]).toEqual([0, 3])
    window.dispatchEvent(press('j'))
    expect(panel).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })

  it('runs nothing for a key a part has handled already', () => {
    const remove = vi.fn()
    const wrapper = mountWith([{ keys: ['delete'], run: remove }])
    const handled = press('Delete')
    handled.preventDefault()
    window.dispatchEvent(handled)
    expect(remove).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('shortcutGroups', () => {
  it('lists shortcuts by group, in the order each first appears, leaving out those with no label', () => {
    expect(
      shortcutGroups([
        { keys: ['meta', 'z'], label: 'Undo' },
        { keys: ['meta', '+'], label: 'Zoom in', group: 'View' },
        { keys: ['v'] },
        { keys: ['meta', 'k'], label: 'Every command' },
      ]),
    ).toEqual([
      {
        label: 'Everything',
        items: [
          { keys: ['meta', 'z'], label: 'Undo' },
          { keys: ['meta', 'k'], label: 'Every command' },
        ],
      },
      { label: 'View', items: [{ keys: ['meta', '+'], label: 'Zoom in' }] },
    ])
  })
})

describe('closeThenRun', () => {
  it('closes the menu first, and runs the command once it has closed', () => {
    const order: string[] = []
    const commands = closeThenRun(() => order.push('closed'))
    const [group] = commands.wrap([{ label: 'Commands', items: [{ label: 'Export', onSelect: () => order.push('export') }] }])
    group.items[0].onSelect!()
    expect(order).toEqual(['closed'])
    // Only what `closed` calls of a menu's close event.
    const event = { preventDefault: vi.fn() }
    commands.closed(event as unknown as Event)
    commands.closed(event as unknown as Event)
    expect(order).toEqual(['closed', 'export'])
    expect(event.preventDefault).toHaveBeenCalled()
  })
})
