import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Widget, createKit, defineBlock, extendKit } from '@curlytail/core'
import type { Block, Definition, TreeNode } from '@curlytail/core'
import { validateDefinition } from '@curlytail/core/editing'

const Stub = defineComponent({ setup: () => () => h('div') })

const promo = (more: Partial<Block> & Record<string, unknown> = {}): Block => ({
  type: 'Promo',
  container: false,
  props: {},
  component: Stub,
  ...more,
})

// A poll that says which answer was picked, as a block's own event.
const Poll = defineComponent({
  emits: ['vote'],
  setup:
    (_, { emit }) =>
    () =>
      h('button', { class: 'poll', onClick: () => emit('vote', 'Yes') }),
})
const poll = defineBlock({ type: 'Poll', container: false, props: {}, component: Poll, events: { vote: { description: 'The answer picked' } } })

const widget = (root: TreeNode): Definition => ({ version: 2, id: 'w', root })

describe('defineBlock', () => {
  it('answers the block it’s given, checked as createKit checks every block', () => {
    const block = promo()
    expect(defineBlock(block)).toBe(block)
  })

  it('refuses a key a block hasn’t, in a sentence naming it, there and at createKit', () => {
    expect(() => defineBlock(promo({ slot: {} }))).toThrow('[curlytail] block "Promo" has "slot", which a block hasn\'t (it has type, label')
    expect(() => createKit({ blocks: [promo({ slotRules: {} })] })).toThrow('block "Promo" has "slotRules"')
  })

  it('keeps the words an editor shows it by, and refuses them when they aren’t words', () => {
    const named = promo({ label: 'Promotion', description: 'A paid spot', icon: 'i-lucide-megaphone', group: 'Ads' })
    expect(createKit({ blocks: [named] }).blocks.Promo).toMatchObject({
      label: 'Promotion',
      description: 'A paid spot',
      icon: 'i-lucide-megaphone',
      group: 'Ads',
    })
    expect(() => defineBlock(promo({ description: 3 } as never))).toThrow('[curlytail] block "Promo" has a description that isn\'t words')
    expect(() => defineBlock(promo({ group: 3 } as never))).toThrow('[curlytail] block "Promo" has a group that isn\'t words')
  })

  it('keeps what an editor’s Simple mode offers on it, for the editor to read', () => {
    const offered = promo({
      props: { title: { type: 'string', default: '' } },
      inspector: { simple: { props: ['title'], style: ['color', 'spacing'] } },
    })
    expect(createKit({ blocks: [offered] }).blocks.Promo!.inspector).toEqual({ simple: { props: ['title'], style: ['color', 'spacing'] } })
  })

  it('refuses a slot without a name, and a slot rule that isn’t one', () => {
    expect(() => createKit({ blocks: [promo({ container: true, slots: { '': {} } })] })).toThrow(
      '[curlytail] block "Promo" has a slot without a name',
    )
    expect(() => createKit({ blocks: [promo({ container: true, slots: { rail: { max: -1 } } })] })).toThrow(
      'slot "rail" whose max isn\'t a whole number',
    )
    expect(() => createKit({ blocks: [promo({ container: true, slots: { rail: { accepts: 'Text' } } as never })] })).toThrow(
      'slot "rail" whose accepts isn\'t a list of block types',
    )
  })

  it('refuses a type that isn’t a name, a prop with no type, and an enum with no options', () => {
    expect(() => defineBlock(promo({ type: 'my-promo' }))).toThrow('[curlytail] a block needs a type, a name of letters and digits')
    expect(() => defineBlock(promo({ props: { size: { default: 1 } } as never }))).toThrow('has a prop "size" with no type')
    expect(() => defineBlock(promo({ props: { tone: { type: 'enum', default: 'loud' } } }))).toThrow('has an enum prop "tone" with no options')
  })

  it('refuses an event named click, or not as its component emits it', () => {
    expect(() => defineBlock(promo({ events: { click: {} } }))).toThrow('has "click" among its events')
    expect(() => defineBlock(promo({ events: { 'on-vote': {} } }))).toThrow('has an event "on-vote"')
  })
})

describe('a block’s own events', () => {
  const app = { id: 'app', fields: { vote: { type: 'action' as const } }, setup: () => ({ vote: voted }) }
  const voted = vi.fn()

  it('run the action the node binds, handed what the block emitted, past the guard and heard by the track', async () => {
    voted.mockClear()
    const guard = vi.fn(() => true)
    const track = vi.fn()
    const kit = createKit({ sources: [app], blocks: [poll], guard, track })
    await mount(Widget, { props: { kit, definition: widget({ id: 'poll', type: 'Poll', on: { vote: 'app.vote' } }) } })
      .get('.poll')
      .trigger('click')
    expect(voted).toHaveBeenCalledWith('Yes')
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ action: 'app.vote', arg: 'Yes', node: 'poll' }))
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ type: 'action', action: 'app.vote', arg: 'Yes', blocked: false }))
  })

  it('are stopped by the guard as a tap is', async () => {
    voted.mockClear()
    const kit = createKit({ sources: [app], blocks: [poll], guard: () => false })
    await mount(Widget, { props: { kit, definition: widget({ id: 'poll', type: 'Poll', on: { vote: 'app.vote' } }) } })
      .get('.poll')
      .trigger('click')
    expect(voted).not.toHaveBeenCalled()
  })

  it('are bound only where the block has them, as a click only where it can be tapped', () => {
    const kit = createKit({ sources: [app], blocks: [poll] })
    const messages = (on: TreeNode['on']) => validateDefinition(kit, widget({ id: 'poll', type: 'Poll', on })).map((problem) => problem.message)
    expect(messages({ vote: 'app.vote' })).toEqual([])
    expect(messages({ pick: 'app.vote' })).toEqual(['Poll has no "pick" event (it has vote)'])
    expect(messages({ click: 'app.vote' })).toEqual(["Poll can't be tapped"])
  })
})

describe('a block’s own tokens', () => {
  const own = { name: 'promo-bg', default: 'gold', description: 'Behind a promo' }

  it('are listed with the kit’s, after its own', () => {
    const kit = createKit({ tokens: [{ name: 'brand', default: 'teal' }], blocks: [promo({ tokens: [own] })] })
    expect(kit.tokens).toEqual([{ name: 'brand', default: 'teal' }, own])
    expect(extendKit(createKit(), { blocks: [promo({ tokens: [own] })] }).tokens).toEqual([own])
  })

  it('default on the widget’s root from the block’s spec', () => {
    const kit = createKit({ blocks: [promo({ tokens: [own] })] })
    const root = mount(Widget, { props: { kit, definition: widget({ id: 'promo', type: 'Promo' }) } }).get('.w-root')
    expect(root.attributes('style')).toContain('--w-promo-bg: gold')
  })

  it('are checked as a kit’s are: a default each, never a built-in’s name or one taken', () => {
    expect(() => createKit({ blocks: [promo({ tokens: [{ name: 'promo-bg' }] as never })] })).toThrow('token "promo-bg" needs a default')
    expect(() => createKit({ blocks: [promo({ tokens: [{ name: 'accent', default: 'red' }] })] })).toThrow('"accent" is a built-in token')
    expect(() => createKit({ tokens: [own], blocks: [promo({ tokens: [own] })] })).toThrow('two tokens share the name "promo-bg"')
  })
})
