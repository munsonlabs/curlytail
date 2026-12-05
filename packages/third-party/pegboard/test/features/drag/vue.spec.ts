import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick, ref, type Component } from 'vue'
import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { DragHandle, DropIndicator, indicatorFor, useDraggables, useDragging } from '@/features/drag'
import { landingCallbacks } from '@/features/drag/scripts/landing'
import type { DragItem, DropAt } from '@/types/drag'

// A drop as the drag library reports it, with only what these tests read.
const at = (point: { y: number; item?: unknown }) => point as unknown as DropAt

const rect = { top: 100, left: 20, width: 200, height: 40, bottom: 140, right: 220 }

describe('indicatorFor', () => {
  it('draws a line along the edge an item lands before or after, centred on it', () => {
    expect(indicatorFor(rect, 'before')).toEqual({ kind: 'line', top: 99, left: 20, width: 200, height: 2 })
    expect(indicatorFor(rect, 'after')).toEqual({ kind: 'line', top: 139, left: 20, width: 200, height: 2 })
  })
  it('draws the line down the side, across a row', () => {
    expect(indicatorFor(rect, 'before', { axis: 'x', thickness: 4 })).toEqual({ kind: 'line', top: 100, left: 18, width: 4, height: 40 })
    expect(indicatorFor(rect, 'after', { axis: 'x', thickness: 4 })).toEqual({ kind: 'line', top: 100, left: 218, width: 4, height: 40 })
  })
  it('boxes the element an item lands inside', () => {
    expect(indicatorFor(rect, 'inside')).toEqual({ kind: 'box', top: 100, left: 20, width: 200, height: 40 })
  })
})

describe('landingCallbacks', () => {
  it('holds where a drag would land while it’s over, and forgets it when it leaves', () => {
    const target = ref<{ y: number }>()
    const { over, leave } = landingCallbacks({ find: ({ y }) => (y > 0 ? { y } : undefined), drop: () => {} }, target)
    over(at({ y: 5 }))
    expect(target.value).toEqual({ y: 5 })
    over(at({ y: -1 }))
    expect(target.value).toBeUndefined()
    over(at({ y: 5 }))
    leave()
    expect(target.value).toBeUndefined()
  })
  it('drops where it’s let go, worked out there, and not where it can’t land', () => {
    const drop = vi.fn()
    const { drop: onDrop } = landingCallbacks({ find: ({ y }) => (y > 0 ? { y } : undefined), drop }, ref())
    onDrop(at({ y: -1 }))
    onDrop(at({ y: 7, item: 'a' }))
    expect(drop.mock.calls).toEqual([[{ y: 7 }, { y: 7, item: 'a' }]])
  })
})

describe('useDraggables', () => {
  it('makes what matches draggable, and asks what it carries as a drag starts: nothing, and it doesn’t', async () => {
    const root = ref<HTMLElement>()
    const fixed = ref('root')
    const Lister = defineComponent({
      setup() {
        useDraggables(root, '[data-id]', (element) => (element.dataset.id !== fixed.value ? { id: element.dataset.id } : undefined))
        return () => h('ul', { ref: root }, [h('li', { 'data-id': 'root' }), h('li', { 'data-id': 'a' })])
      },
    })
    const wrapper = mount(Lister, { attachTo: document.body })
    await nextTick()
    const [first, second] = wrapper.findAll('li')
    expect(second.attributes('draggable')).toBe('true')
    const start = (el: DOMWrapper<Element>) => {
      const event = new Event('dragstart', { bubbles: true, cancelable: true })
      // What Pragmatic reads to tell an element's drag from a text selection's.
      Object.defineProperty(event, 'dataTransfer', { value: { types: [], setData() {}, getData: () => '' } })
      el.element.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(start(first)).toBe(true)
    fixed.value = 'a'
    expect(start(second)).toBe(true)
    wrapper.unmount()
  })
})

describe('useDragging', () => {
  it('is nothing between drags', () => {
    let dragging: ReturnType<typeof useDragging> | undefined
    mount(defineComponent({ setup: () => ((dragging = useDragging((item: DragItem) => item.id)), () => h('div')) }))
    expect(dragging!.value).toBeUndefined()
  })
})

describe('DropIndicator', () => {
  it('draws a line or a box where it’s told, and nothing without', async () => {
    // As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
    const wrapper = mount(DropIndicator as Component, { props: { at: { kind: 'line', top: 99, left: 20, width: 200, height: 2 }, fixed: true } })
    const el = wrapper.find('div')
    expect(el.attributes()).toMatchObject({ 'data-kind': 'line', 'data-fixed': 'true' })
    expect(el.attributes('style')).toContain('top: 99px')
    await wrapper.setProps({ at: { kind: 'box', top: 0, left: 0, width: 10, height: 10 } })
    expect(wrapper.find('div').attributes('data-kind')).toBe('box')
    await wrapper.setProps({ at: undefined })
    expect(wrapper.find('div').exists()).toBe(false)
  })
})

describe('DragHandle', () => {
  const press = (wrapper: VueWrapper, x = 10, y = 10) => wrapper.trigger('pointerdown', { button: 0, clientX: x, clientY: y })
  const pointer = (type: string, x: number, y: number) => window.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }))

  it('reports a press, how far it’s dragged, and its end, lit while it lasts', async () => {
    const wrapper = mount(DragHandle, {
      props: { axis: 'x', label: 'Resize' },
      slots: { default: ({ lit }: { lit: boolean }) => h('i', lit ? 'lit' : 'dim') },
    })
    await press(wrapper)
    expect(wrapper.emitted('start')).toHaveLength(1)
    expect(wrapper.text()).toBe('lit')
    pointer('pointermove', 25, 12)
    pointer('pointerup', 30, 12)
    await nextTick()
    expect(wrapper.emitted('move')![0][0]).toEqual({ dx: 15, dy: 2 })
    expect(wrapper.emitted('end')![0][0]).toEqual({ dx: 20, dy: 2 })
    expect(wrapper.text()).toBe('dim')
  })

  it('is a separator across its axis, marked with it for its cursor', () => {
    const wrapper = mount(DragHandle, { props: { axis: 'y', label: 'Share the height' } })
    expect(wrapper.attributes()).toMatchObject({
      role: 'separator',
      'aria-orientation': 'horizontal',
      'aria-label': 'Share the height',
      'data-axis': 'y',
    })
  })

  it('leaves a press with another button be', async () => {
    const wrapper = mount(DragHandle, { props: { axis: 'x' } })
    await wrapper.trigger('pointerdown', { button: 2 })
    expect(wrapper.emitted('start')).toBeUndefined()
  })

  it('takes the arrow keys along its axis, by its step, only when it has one', async () => {
    const quiet = mount(DragHandle, { props: { axis: 'x' } })
    expect(quiet.attributes('tabindex')).toBeUndefined()
    const wrapper = mount(DragHandle, { props: { axis: 'x', step: 16 } })
    expect(wrapper.attributes('tabindex')).toBe('0')
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    await wrapper.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('nudge')).toEqual([[16], [-16]])
  })
})
