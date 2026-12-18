import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition, IconSet, TreeNode } from '@curlytail/core'
import { iconBlock, iconButtonBlock } from '@curlytail/core/icon'
import { describeKit, iconAdvice, iconNamesFor, nearestIcons, ownIconSet, sureIcon } from '@curlytail/sdk/checks'

const kitWith = (icons?: IconSet) => createKit({ id: 'shop', blocks: [iconBlock, iconButtonBlock], ...(icons && { icons }) })
const names = new Set(['circle-chevron-right', 'chevron-right', 'share-2', 'bookmark', 'bird', 'play'])
const widget = (...children: TreeNode[]): Definition => ({ version: 2, id: 'card', root: { id: 'root', type: 'Stack', children } })
const icon = (id: string, props: Record<string, unknown>, more: Partial<TreeNode> = {}): TreeNode => ({ id, type: 'Icon', props, ...more })

describe("the kit's icons, for a model", () => {
  it("says the kit's set, the library's own icons, and which props are icons", () => {
    const described = describeKit(kitWith({ base: 'lucide', custom: { logo: '<svg/>' } }))
    expect(described.icons).toEqual({ set: 'lucide', own: ['logo'] })
    expect(described.blocks.find((block) => block.type === 'Icon')!.props.name!.format).toBe('icon')
    expect(described.blocks.find((block) => block.type === 'IconButton')!.props.activeName!.format).toBe('icon')
    expect(describeKit(kitWith()).icons).toBeUndefined()
  })

  it("has a set's names to check against, and none for a kit with no set or a list that won't load", async () => {
    const listed = async () => new Response(JSON.stringify({ play: ['video'], 'share-2': [] }))
    expect([...(await iconNamesFor(kitWith({ base: 'lucide' }), listed))!]).toEqual(['play', 'share-2'])
    expect(await iconNamesFor(kitWith(), listed)).toBeUndefined()
    const failing = async () => new Response('', { status: 500 })
    expect(await iconNamesFor(kitWith({ base: 'tabler' }), failing)).toBeUndefined()
  })
})

describe('the icon advice', () => {
  const kit = kitWith({ base: 'lucide', custom: { logo: '<svg/>' }, map: { save: 'bookmark' } })

  it("says each icon the set hasn't got, with the names nearest it", () => {
    const share = { id: 'share', type: 'IconButton', props: { name: 'share2' } }
    const said = iconAdvice([widget(icon('next', { name: 'chevron-circle-right' }), icon('eagle', { name: 'eagle' }), share)], {
      kit,
      iconNames: names,
    })
    expect(said).toEqual([
      `"card": "next" names the icon "chevron-circle-right" (name), which lucide hasn't got, so it draws nothing: "circle-chevron-right"`,
      `"card": "eagle" names the icon "eagle" (name), which lucide hasn't got, so it draws nothing: name one it has`,
      `"card": "share" names the icon "share2" (name), which lucide hasn't got, so it draws nothing: "share-2"`,
    ])
  })

  it("takes the set's names, the library's own and its map's, and a bound name, and says nothing without the set's names", () => {
    const fine = widget(
      icon('a', { name: 'play' }),
      icon('b', { name: 'logo' }),
      icon('c', { name: 'save' }),
      icon('d', { name: 'nope' }, { bind: { name: 'story.icon' } }),
    )
    expect(iconAdvice([fine], { kit, iconNames: names })).toEqual([])
    expect(iconAdvice([widget(icon('x', { name: 'nope' }))], { kit, iconNames: undefined })).toEqual([])
  })

  it('leaves out a node drawing from a set of its own, which the library’s names don’t hold', () => {
    const own = icon('a', { name: 'heart-straight', library: 'phosphor' })
    const same = icon('b', { name: 'nope', library: 'lucide' })
    expect([ownIconSet(own, kit), ownIconSet(same, kit)]).toEqual(['phosphor', undefined])
    expect(iconAdvice([widget(own, same)], { kit, iconNames: names })).toEqual([
      `"card": "b" names the icon "nope" (name), which lucide hasn't got, so it draws nothing: name one it has`,
    ])
  })

  it('finds the nearest names: the same words in another order, else a few letters off', () => {
    expect(nearestIcons('chevron-circle-right', names)).toEqual(['circle-chevron-right'])
    expect(nearestIcons('bookmarks', names)).toEqual(['bookmark'])
    expect(nearestIcons('zzzzzz', names)).toEqual([])
  })

  it('is sure of a name only when it’s the same word another way, never when it’s merely near', () => {
    const set = ['bookmark', 'player-play', 'quotes', 'heart-simple', 'circle-chevron-right', 'bird']
    expect(sureIcon('bookmarks', set)).toBe('bookmark')
    expect(sureIcon('quote', set)).toBe('quotes')
    expect(sureIcon('play', set)).toBe('player-play')
    expect(sureIcon('heart', set)).toBe('heart-simple')
    expect(sureIcon('chevron-circle-right', set)).toBe('circle-chevron-right')
    expect(sureIcon('birds-eye', set)).toBeUndefined()
    expect(sureIcon('bard', set)).toBeUndefined()
  })
})
