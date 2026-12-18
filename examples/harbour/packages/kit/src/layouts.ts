import type { LayoutDefinition } from '@curlytail/core'

const isKind = (kind: string) => [{ path: 'kind', op: 'equals' as const, value: kind }]

export const frontLayout: LayoutDefinition = {
  version: 1,
  id: 'front',
  kind: 'layout',
  name: 'Front page',
  columns: 12,
  sections: [
    {
      id: 'top',
      slots: [
        { id: 'lead', span: { md: 12, lg: 8 }, rows: { lg: 2 }, fill: { take: 1, where: [{ path: 'image', op: 'exists' }] } },
        { id: 'live', span: { md: 6, lg: 4 }, fill: { take: 1, where: isKind('live') } },
        { id: 'opinion', span: { md: 6, lg: 4 }, fill: { take: 1, where: isKind('opinion') } },
      ],
    },
    {
      id: 'more',
      repeat: true,
      slots: ['left', 'middle', 'right'].map((id) => ({ id, span: { md: 6, lg: 4 }, fill: { take: 1 } })),
    },
  ],
  variants: [
    {
      id: 'subscriber',
      label: 'Subscribers',
      when: { if: 'app.subscriber' },
      order: ['opinion', 'lead', 'live'],
    },
  ],
}

export const layouts: LayoutDefinition[] = [frontLayout]
