import { createKit, defineContextSource } from '@curlytail/core'
import type { LayoutDefinition } from '@curlytail/core'

export const kit = createKit({
  sources: [defineContextSource({ fields: { isActive: { type: 'boolean' }, edition: { type: 'string' } } })],
})

export const definitions = [
  { id: 'story-card', name: 'Story card' },
  { id: 'advert', name: 'Advert' },
]

export const layout = (): LayoutDefinition => ({
  version: 1,
  id: 'home',
  kind: 'layout',
  sections: [
    {
      slots: [
        { id: 'lead', span: { md: 12, lg: 8 }, pin: 'first' },
        { id: 'side', span: { lg: 4 }, fill: { take: 1 } },
      ],
    },
    { repeat: true, slots: [{ id: 'feature', fill: { take: 1 } }] },
  ],
  variants: [{ id: 'sub', overrides: { side: { hidden: true } }, order: ['side', 'lead', 'feature'] }],
})

export const ids = (edited: LayoutDefinition, section: number) => edited.sections[section]!.slots.map((slot) => slot.id)
