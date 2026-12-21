import { defineComponent, h } from 'vue'
import { describe, expect, it } from 'vite-plus/test'
import { createKit, defineBlock } from '@curlytail/core'
import type { Block, Definition } from '@curlytail/core'
import { hasErrors, retiredUses, validateDefinition } from '@curlytail/core/editing'

const Drawn = defineComponent({ setup: () => () => h('div') })
const block = (type: string, extra: Partial<Block> = {}): Block => defineBlock({ type, component: Drawn, props: {}, ...extra })

const kit = createKit({
  blocks: [
    block('Promo', { label: 'Promotion', retired: 'PromoCard' }),
    block('PromoCard', { label: 'Promotion card' }),
    block('Poll', { label: 'Poll', retired: 'PollTwo' }),
    block('PollTwo', { label: 'Poll' }),
    block('Ticker', { retired: true }),
  ],
})

const story: Definition = {
  version: 2,
  id: 'story',
  name: 'Story',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'promo', type: 'Promo' },
      { id: 'poll', type: 'Poll' },
    ],
  },
}
const header: Definition = { version: 2, kind: 'component', id: 'header', root: { id: 'ticker', type: 'Ticker' } }

describe('retired blocks', () => {
  it('are listed for each widget and component using one, with what replaces it as an editor names it', () => {
    expect(retiredUses(kit, [story, header])).toEqual([
      { id: 'story', name: 'Story', nodeId: 'promo', type: 'Promo', block: 'Promotion', replacement: 'Promotion card' },
      { id: 'story', name: 'Story', nodeId: 'poll', type: 'Poll', block: 'Poll', replacement: 'the newer Poll' },
      { id: 'header', name: 'header', nodeId: 'ticker', type: 'Ticker', block: 'Ticker' },
    ])
  })

  it('are a warning where each is used, never an error', () => {
    const problems = validateDefinition(kit, story)
    expect(problems.map(({ nodeId, message }) => ({ nodeId, message }))).toEqual([
      { nodeId: 'promo', message: 'Promotion is retired: it still draws, but use Promotion card instead.' },
      { nodeId: 'poll', message: 'Poll is retired: it still draws, but use the newer Poll instead.' },
    ])
    expect(hasErrors(problems)).toBe(false)
  })

  it('say they’re retired with true or a block’s type, else in a sentence', () => {
    expect(() => block('Odd', { retired: 'not a type' })).toThrow(
      'block "Odd" says it’s retired with true, or the type of the block that replaces it',
    )
  })
})
