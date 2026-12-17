import { defineComponent, h } from 'vue'
import { describe, expect, it } from 'vite-plus/test'
import { createKit, defineBlock } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { addableBlocks } from '@curlytail/inspector'

const Drawn = defineComponent({ setup: () => () => h('div') })
const kit = createKit({
  blocks: [
    defineBlock({ type: 'Promo', component: Drawn, props: {}, retired: 'PromoCard' }),
    defineBlock({ type: 'PromoCard', label: 'Promotion card', component: Drawn, props: {} }),
  ],
})
const story: Definition = { version: 2, id: 'story', root: { id: 'card', type: 'Stack' } }

describe('the blocks that can be added', () => {
  it('leave out a block its kit has retired, and offer what replaces it', () => {
    const types = addableBlocks(kit, story).map(({ type }) => type)
    expect(types).toContain('PromoCard')
    expect(types).not.toContain('Promo')
  })
})
