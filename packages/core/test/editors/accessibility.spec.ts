import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition, TreeNode } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { iconBlock, iconButtonBlock } from '@curlytail/core/icon'

const kit = createKit({
  sources: [
    { id: 'story', fields: { title: { type: 'string' }, image: { type: 'string' } }, setup: ({ data }) => data.value },
    { id: 'app', fields: { close: { type: 'action' } }, setup: () => ({ close: () => undefined }) },
  ],
  blocks: [iconBlock, iconButtonBlock],
})

const widgetOf = (...children: TreeNode[]): Definition => ({ version: 2, id: 'story', root: { id: 'card', type: 'Stack', children } })

const warningsAt = (definition: Definition) =>
  validateDefinition(kit, definition).map(({ nodeId, severity, variant }) => ({ nodeId, severity, ...(variant && { variant }) }))

describe('accessibility warnings', () => {
  it('warn of an image with no alt text, fixed or bound, and never of one left empty on purpose', () => {
    const definition = widgetOf(
      { id: 'none', type: 'Image', bind: { src: 'story.image' } },
      { id: 'decoration', type: 'Image', props: { src: 'https://example.com/rule.png', alt: '' } },
      { id: 'fixed', type: 'Image', props: { src: 'https://example.com/a.jpg', alt: 'A kettle' } },
      { id: 'bound', type: 'Image', bind: { src: 'story.image', alt: 'story.title' } },
    )
    expect(warningsAt(definition)).toEqual([{ nodeId: 'none', severity: 'warning' }])
    expect(validateDefinition(kit, definition)[0]!.message).toContain('no alt text')
  })

  it('warn of an icon button with no label, and an icon tapped with none', () => {
    const definition = widgetOf(
      { id: 'save', type: 'IconButton', props: { name: 'bookmark' } },
      { id: 'share', type: 'IconButton', props: { name: 'share', label: 'Share' } },
      { id: 'close', type: 'Icon', props: { name: 'x' }, on: { click: 'app.close' } },
      { id: 'mark', type: 'Icon', props: { name: 'star' } },
    )
    expect(warningsAt(definition).map(({ nodeId }) => nodeId)).toEqual(['save', 'close'])
  })

  it('warn of a button or a link whose words are set empty', () => {
    const definition = widgetOf(
      { id: 'go', type: 'Button', props: { label: '  ' } },
      { id: 'more', type: 'Link', props: { text: '', href: '/more' } },
      { id: 'buy', type: 'Button', props: { label: 'Buy' } },
      { id: 'read', type: 'Link', bind: { text: 'story.title' }, props: { text: '' } },
    )
    expect(warningsAt(definition).map(({ nodeId }) => nodeId)).toEqual(['go', 'more'])
  })

  it('warn of a variant that takes an image’s alt text away, at that variant', () => {
    const definition: Definition = {
      ...widgetOf({ id: 'photo', type: 'Image', props: { src: 'https://example.com/a.jpg', alt: 'A kettle' } }),
      variants: [{ id: 'bare', when: { size: ['narrow'] }, overrides: { photo: { props: { alt: null } } } }],
    }
    expect(warningsAt(definition)).toEqual([{ nodeId: 'photo', severity: 'warning', variant: 'bare' }])
  })

  it('are never errors', () => {
    expect(hasErrors(validateDefinition(kit, widgetOf({ id: 'none', type: 'Image' }, { id: 'save', type: 'IconButton' })))).toBe(false)
  })
})
