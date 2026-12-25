import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { TreeNode } from '@curlytail/core'
import { carouselBlock } from '@curlytail/core/carousel'
// Which slide is nearest and which arrows show, as numbers: geometry a browser's layout would only blur.
import { carouselControls, nearestSlide } from '../../src/blocks/carousel/carousel'

const kit = createKit({ blocks: [carouselBlock] })
const draw = (root: TreeNode) => mount(Widget, { props: { kit, definition: { version: 2, id: 'test', root } } })
const text = (id: string, words: string): TreeNode => ({ id, type: 'Text', props: { text: words } })

describe('the Grid block', () => {
  const columns = (props: Record<string, unknown>) =>
    draw({ id: 'grid', type: 'Grid', props, children: [text('a', 'A')] })
      .get('.w-grid')
      .attributes('style')

  it('lays its children in the columns it’s given, two by default', () => {
    expect(columns({})).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')
    expect(columns({ columns: 3 })).toContain('repeat(3, minmax(0, 1fr))')
    expect(columns({ columns: 0 })).toContain('repeat(1, minmax(0, 1fr))')
  })

  it('fits as many columns as a minimum width allows, when it’s given one', () => {
    expect(columns({ minWidth: '160px' })).toContain('repeat(auto-fill, minmax(min(160px, 100%), 1fr))')
  })
})

describe('the Card block', () => {
  it('draws each child in the slot it names, the rest in its body', () => {
    const card = draw({
      id: 'card',
      type: 'Card',
      children: [text('title', 'Title'), { ...text('more', 'More'), slot: 'footer' }, { ...text('kicker', 'News'), slot: 'header' }],
    })
    expect(card.get('.w-card-header').text()).toBe('News')
    expect(card.get('.w-card-body').text()).toBe('Title')
    expect(card.get('.w-card-footer').text()).toBe('More')
    expect(card.find('.w-card-media').exists()).toBe(false)
  })
})

describe('the Carousel block', () => {
  const carousel = (props: Record<string, unknown>) => draw({ id: 'row', type: 'Carousel', props, children: [text('a', 'A'), text('b', 'B')] })

  it('draws its children in a row that snaps to each, the node’s own marks on the whole carousel', () => {
    const drawn = carousel({})
    expect(drawn.get('[data-node-id="row"]').classes()).toContain('w-carousel')
    expect(drawn.get('.w-carousel-row').classes()).toContain('is-snapping')
    expect(drawn.get('.w-carousel-row').attributes('style')).toContain('--curlytail-item-width: var(--w-carousel-item-width)')
    expect(drawn.findAll('.w-carousel-row > .w-text')).toHaveLength(2)
  })

  it('draws arrows only when it’s asked for them', () => {
    expect(carousel({}).find('.w-carousel-arrow').exists()).toBe(false)
    expect(carousel({ arrows: true }).findAll('.w-carousel-arrow')).toHaveLength(2)
  })
})

describe('what draws around a carousel’s row', () => {
  it('is arrows over the row, alone', () => {
    expect(carouselControls({ arrows: true })).toEqual({ overRow: true, bar: false, arrowsInBar: false, dots: false })
  })

  it('is a bar of dots under it, with the arrows in it when there are dots, unless they’re put over the row', () => {
    expect(carouselControls({ dots: true })).toEqual({ overRow: false, bar: true, arrowsInBar: false, dots: true })
    expect(carouselControls({ arrows: true, dots: true })).toEqual({ overRow: false, bar: true, arrowsInBar: true, dots: true })
    expect(carouselControls({ arrows: true, dots: true, arrowsAt: 'row' })).toEqual({ overRow: true, bar: true, arrowsInBar: false, dots: true })
  })

  it('is a bar of arrows alone when they’re put in it with no dots', () => {
    expect(carouselControls({ arrows: true, arrowsAt: 'bar' })).toEqual({ overRow: false, bar: true, arrowsInBar: true, dots: false })
  })

  it('is nothing with neither', () => {
    expect(carouselControls({ arrowsAt: 'bar' })).toEqual({ overRow: false, bar: false, arrowsInBar: false, dots: false })
  })
})

describe('the slide a carousel is at', () => {
  it('is the one starting nearest the row’s start, or the last at its end', () => {
    expect(nearestSlide([0, 200, 400], 0, false)).toBe(0)
    expect(nearestSlide([-190, 10, 210], 0, false)).toBe(1)
    expect(nearestSlide([-400, -200, 0], 0, true)).toBe(2)
    expect(nearestSlide([], 0, false)).toBe(0)
  })
})
