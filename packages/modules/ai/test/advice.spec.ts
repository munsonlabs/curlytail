import { describe, expect, it } from 'vite-plus/test'
import type { Definition, TreeNode, Variant } from '@curlytail/core'
import { narrowAdvice, pixelsOf, spacingAdvice } from '@curlytail/ai/requests'
import { kit } from './fixtures'

const look = { kit }

// A story: a thumbnail of `width` beside its copy, and `variants`.
const story = (width = 'var(--w-thumb-width)', variants?: Variant[]): Definition => ({
  version: 2,
  id: 'story',
  name: 'Story',
  root: {
    id: 'body',
    type: 'Stack',
    props: { direction: 'row', gap: 'var(--w-space-4)' },
    children: [
      { id: 'image', type: 'Image', style: { width, 'flex-shrink': '0' } },
      { id: 'copy', type: 'Stack', style: { flex: '1', 'min-width': '0' } },
    ],
  },
  ...(variants && { variants }),
})

describe('a size, in pixels', () => {
  it('reads pixels, rems, and tokens holding either, the answer’s look first', () => {
    expect([pixelsOf('104px', look), pixelsOf('10rem', look), pixelsOf('var(--w-thumb-width)', look)]).toEqual([104, 160, 160])
    expect(pixelsOf('var(--w-thumb-width)', { kit, look: { '--w-thumb-width': '90px' } })).toBe(90)
  })

  it('is nothing for a size that isn’t fixed', () => {
    expect([pixelsOf('50%', look), pixelsOf('auto', look), pixelsOf('var(--w-nope)', look)]).toEqual([undefined, undefined, undefined])
  })
})

describe('a widget drawn narrow', () => {
  it('is flagged when a fixed-width thumbnail beside its text leaves it too little room, with the variant to add', () => {
    const [advice] = narrowAdvice([story()], look)
    expect(advice).toMatch(/^"story": at 280px wide .* its row "body" leaves about \d+px beside "image": add a variant for narrow widths/)
    expect(advice).toContain('"maxWidth": 360')
  })

  it('is left alone with a narrow variant rearranging that row, a piece small enough, or one that isn’t fixed', () => {
    const stacked: Variant = { id: 'stacked', when: { maxWidth: 360 }, overrides: { body: { props: { direction: 'column' } } } }
    expect(narrowAdvice([story(undefined, [stacked]), story('72px'), story('40%')], look)).toEqual([])
  })

  it('still flagged with only a wide variant, which isn’t picked narrow', () => {
    const wide: Variant = { id: 'wide', when: { minWidth: 640 }, overrides: { body: { props: { gap: '2rem' } } } }
    expect(narrowAdvice([story(undefined, [wide])], look)).toHaveLength(1)
  })
})

describe('the room between a widget’s parts', () => {
  const card = (root: TreeNode): Definition => ({ version: 2, id: 'card', root })
  const said = (widgets: Definition[]) =>
    spacingAdvice(widgets, { kit, look: { '--w-space-2': '8px' } }).map((line) => line.split(':').slice(0, 2).join(':'))

  it('says when two pieces touch with no gap, flags of a component in a row too', () => {
    const flag: Definition = {
      version: 2,
      id: 'flag',
      kind: 'component',
      root: { id: 'root', type: 'Stack', style: { padding: '2px 6px', background: 'red' } },
    }
    const flags: TreeNode = {
      id: 'flags',
      type: 'Stack',
      props: { direction: 'row', gap: '0px' },
      children: [
        { id: 'a', type: 'flag' },
        { id: 'b', type: 'flag' },
      ],
    }
    const stacked: TreeNode = {
      id: 'body',
      type: 'Stack',
      props: { gap: '0' },
      children: [
        { id: 'pic', type: 'Image' },
        { id: 'title', type: 'Text' },
      ],
    }
    expect(said([flag, card({ id: 'root', type: 'Card', children: [flags, stacked] })])).toEqual([
      '"card": "flags" sets pieces touching, with no room between them (a gap of "0px")',
      '"card": "body" sets pieces touching, with no room between them (a gap of "0")',
    ])
  })

  it('leaves words beside words, a piece keeping room of its own, and a gap of a few pixels', () => {
    const words: TreeNode = {
      id: 'date',
      type: 'Stack',
      props: { gap: '0' },
      children: [
        { id: 'm', type: 'Time' },
        { id: 'd', type: 'Text' },
      ],
    }
    const margined: TreeNode = {
      id: 'row',
      type: 'Stack',
      props: { gap: '0' },
      children: [
        { id: 'i', type: 'Icon', style: { 'margin-inline-end': '10px' } },
        { id: 't', type: 'Text' },
      ],
    }
    const spaced: TreeNode = {
      id: 'more',
      type: 'Stack',
      props: { gap: 'var(--w-space-2)' },
      children: [
        { id: 'p', type: 'Image' },
        { id: 'q', type: 'Text' },
      ],
    }
    expect(said([card({ id: 'root', type: 'Card', children: [words, margined, spaced] })])).toEqual([])
  })

  it('says when something laid over a picture is flush against its edge, or a label’s words touch its sides', () => {
    const over: TreeNode = { id: 'tag', type: 'Text', style: { position: 'absolute', top: '0', left: '0' } }
    const label: TreeNode = { id: 'chip', type: 'Text', style: { background: 'black' } }
    expect(said([card({ id: 'root', type: 'Box', children: [over, label] })])).toEqual([
      '"card": "tag" is laid over the picture flush against its edge',
      '"card": "chip" has a background its words touch at the sides',
    ])
  })
})
