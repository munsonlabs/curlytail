import { describe, expect, it } from 'vite-plus/test'
import { createKit, defineBlock } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { describeKit, formatProblem } from '@curlytail/sdk/checks'
import { defineComponent } from 'vue'

const Swing = defineBlock({
  type: 'Swing',
  label: 'Swing',
  group: 'Elections',
  props: { seats: { type: 'number', default: 0, accepts: ['number'] }, party: { type: 'enum', default: 'red', options: ['red', 'blue'] } },
  component: defineComponent({ render: () => null }),
})
const kit = createKit({ id: 'votes', blocks: [Swing], tokens: [{ name: 'party-red', default: '#c00', description: 'The red party’s colour' }] })
const byline: Definition = {
  version: 2,
  kind: 'component',
  id: 'byline',
  name: 'Byline',
  props: { author: { type: 'string', default: '', description: 'Who wrote it' } },
  root: { id: 'byline', type: 'Text', props: { text: 'By' } },
}

describe('describeKit', () => {
  it('says each of the kit’s blocks with its props, in a fixed order, and the library’s components last', () => {
    const described = describeKit(kit, { components: [byline] })
    const swing = described.blocks.find((block) => block.type === 'Swing')
    expect(swing).toEqual({
      type: 'Swing',
      label: 'Swing',
      group: 'Elections',
      props: { party: { type: 'enum', default: 'red', options: ['red', 'blue'] }, seats: { type: 'number', default: 0, accepts: ['number'] } },
    })
    const types = described.blocks.map((block) => block.type)
    expect(types).toEqual([...types].sort())
    expect(described.components).toEqual([
      { type: 'byline', label: 'Byline', props: { author: { type: 'string', default: '', description: 'Who wrote it' } } },
    ])
  })

  it('says Curlytail’s tokens, then the kit’s own, each as a CSS variable, the kit’s marked with what it’s for', () => {
    const { tokens } = describeKit(kit)
    expect(tokens.find((token) => token.name === '--w-accent')).toEqual({ name: '--w-accent', default: expect.any(String) })
    expect(tokens.at(-1)).toEqual({ name: '--w-party-red', default: '#c00', kit: true, description: 'The red party’s colour' })
  })
})

describe('formatProblem', () => {
  it('says where a problem is, then what’s wrong', () => {
    expect(formatProblem({ message: 'Unknown block "Hologram"', nodeId: 'odd', variant: 'wide' }, { prefix: '"card"', severity: true })).toBe(
      '"card" error (variant wide) #odd: Unknown block "Hologram"',
    )
    expect(formatProblem({ message: 'No root' })).toBe('No root')
  })
})
