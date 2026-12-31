import { createKit, defineBlock, defineSource, extendKit } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'
import { defineComponent } from 'vue'

const Swing = defineBlock({
  type: 'Swing',
  label: 'Swing',
  clickable: true,
  props: {
    seats: { type: 'number', default: 0, accepts: ['number'] },
    party: { type: 'enum', default: 'red', options: ['red', 'blue'] },
    caption: { type: 'string', default: '', accepts: ['string'] },
  },
  component: defineComponent({ render: () => null }),
})

export const kit = createKit({
  id: 'votes',
  blocks: [Swing],
  sources: [defineSource({ id: 'seat', fields: { name: { type: 'string' }, gain: { type: 'boolean' } }, setup: ({ data }) => data })],
  tokens: [{ name: 'thumb-width', default: '160px' }],
})

// A webview's own kit: the app's, and a source only its page has.
export const reelKit = extendKit(kit, {
  sources: [defineSource({ id: 'reel', fields: { caption: { type: 'string' } }, setup: ({ data }) => data })],
})

export const ofType = (type: string) => [{ path: 'type', op: 'equals' as const, value: type }]

export const text = (id: string, path: string): TreeNode => ({ id, type: 'Text', bind: { text: path } })

export const widget = (id: string, type: string, children: TreeNode[]): Definition => ({
  version: 2,
  id,
  name: id,
  match: ofType(type),
  root: { id: `${id}-root`, type: 'Stack', children },
})
