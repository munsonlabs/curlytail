import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import ContextMenu from '@/components/shell/ContextMenu/ContextMenu.vue'

// The popover draws its content only while it's open; where it sits is Reka UI's.
const stubs = {
  BasePopover: defineComponent({
    props: ['open'],
    setup:
      (props, { slots }) =>
      () =>
        props.open ? h('div', slots.content?.()) : null,
  }),
  BaseIcon: true,
  BaseKbd: true,
}

let area: HTMLElement
beforeEach(() => {
  area = document.createElement('div')
  document.body.append(area)
})
afterEach(() => area.remove())

function rightClick(element: Element) {
  const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 60 })
  element.dispatchEvent(event)
  return event
}

describe('ContextMenu', () => {
  it('opens where its target is right-clicked, and runs the item picked', async () => {
    const duplicate = vi.fn()
    const items = [[{ label: 'Duplicate', onSelect: duplicate }], [{ label: 'Delete', color: 'error', disabled: true, onSelect: vi.fn() }]]
    const menu = mount(ContextMenu, { props: { target: area, items }, global: { stubs } })
    expect(menu.find('[role="menu"]').exists()).toBe(false)

    expect(rightClick(area).defaultPrevented).toBe(true)
    await nextTick()
    expect(menu.findAll('[role="menuitem"]').map((item) => item.text())).toEqual(['Duplicate', 'Delete'])
    expect(menu.find('[role="separator"]').exists()).toBe(true)

    await menu.find('[role="menuitem"]').trigger('click')
    expect(duplicate).toHaveBeenCalledOnce()
    expect(menu.find('[role="menu"]').exists()).toBe(false)
  })

  it('leaves the browser’s own menu where `when` says no', async () => {
    const menu = mount(ContextMenu, { props: { target: () => area, items: [[{ label: 'Duplicate' }]], when: () => false }, global: { stubs } })
    expect(rightClick(area).defaultPrevented).toBe(false)
    await nextTick()
    expect(menu.find('[role="menu"]').exists()).toBe(false)
  })
})
