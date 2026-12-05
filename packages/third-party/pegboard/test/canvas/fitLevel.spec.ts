// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { computed, defineComponent, h, nextTick, type VNode } from 'vue'
import { offEdge, overlapping, useFitLevel } from '@/composables/useFitLevel'

// Only the edges `useFitLevel` reads of a bar's rect.
const rect = (left: number, right: number, top = 0, bottom = 40) => ({ left, right, top, bottom }) as DOMRect

describe('overlapping', () => {
  it('is bars in a row that overlap or come closer than the gap', () => {
    expect(overlapping([rect(0, 100), rect(120, 200)])).toBe(false)
    expect(overlapping([rect(0, 100), rect(105, 200)])).toBe(true)
    expect(overlapping([rect(0, 100), rect(50, 200)])).toBe(true)
    expect(overlapping([rect(0, 100), rect(105, 200)], 2)).toBe(false)
  })

  it('isn’t bars on rows of their own, however they line up', () => {
    expect(overlapping([rect(0, 100), rect(50, 200, 60, 100)])).toBe(false)
  })
})

describe('offEdge', () => {
  it('is a bar that runs past either side of the window', () => {
    expect(offEdge([rect(10, 300)], 320)).toBe(false)
    expect(offEdge([rect(-4, 300)], 320)).toBe(true)
    expect(offEdge([rect(10, 330)], 320)).toBe(true)
  })
})

describe('useFitLevel', () => {
  // Two bars, each `width` wide less 40 a level, side by side in a window 300 wide: a happy-dom element has no
  // layout, so each says where it is.
  const Bars = defineComponent({
    props: { width: Number },
    setup(props) {
      let root: Element | undefined
      const { level } = useFitLevel({ levels: 3, root: () => root })
      const right = computed(() => props.width! - level.value * 40)
      const bar = (left: number) => ({
        'data-fit-bar': '',
        onVnodeMounted: ({ el }: VNode) => ((el as Element).getBoundingClientRect = () => rect(left, left + right.value)),
        onVnodeUpdated: ({ el }: VNode) => ((el as Element).getBoundingClientRect = () => rect(left, left + right.value)),
      })
      return () => h('div', { ref: (el) => (root = el as Element), 'data-level': level.value }, [h('span', bar(0)), h('span', bar(150))])
    },
  })
  const settle = async () => {
    for (let i = 0; i < 6; i++) await nextTick()
  }

  it('collapses as little as fits, and not at all when everything does', async () => {
    const roomy = mount(Bars, { props: { width: 100 } })
    await settle()
    expect(roomy.get('div').attributes('data-level')).toBe('0')
    const tight = mount(Bars, { props: { width: 240 } })
    await settle()
    // 240, 200 and 160 wide reach the bar at 150; 120 leaves room.
    expect(tight.get('div').attributes('data-level')).toBe('3')
    const middling = mount(Bars, { props: { width: 170 } })
    await settle()
    expect(middling.get('div').attributes('data-level')).toBe('1')
  })

  it('works it out again in the frame after the window resizes, and stops listening once it’s gone', async () => {
    const bars = mount(Bars, { props: { width: 240 } })
    await settle()
    await bars.setProps({ width: 100 })
    await settle()
    expect(bars.get('div').attributes('data-level')).toBe('3')
    window.dispatchEvent(new Event('resize'))
    await new Promise(requestAnimationFrame)
    await settle()
    expect(bars.get('div').attributes('data-level')).toBe('0')

    const removed = vi.spyOn(window, 'removeEventListener')
    bars.unmount()
    expect(removed.mock.calls.some(([type]) => type === 'resize')).toBe(true)
    removed.mockRestore()
  })
})
