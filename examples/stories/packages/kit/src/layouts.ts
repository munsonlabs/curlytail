import type { LayoutDefinition } from '@curlytail/core'

const isType = (type: string) => [{ path: 'type', op: 'equals' as const, value: type }]

export const homeLayout: LayoutDefinition = {
  version: 1,
  id: 'home',
  kind: 'layout',
  name: 'Home',
  columns: 12,
  sections: [
    {
      id: 'top',
      slots: [
        { id: 'lead', span: { md: 12, lg: 8 }, rows: { lg: 2 }, fill: { take: 1, where: [{ path: 'breaking', op: 'equals', value: true }] } },
        { id: 'briefing', span: { md: 6, lg: 4 }, fill: { take: 1, where: isType('briefing') } },
        { id: 'quote', span: { md: 6, lg: 4 }, fill: { take: 1, where: isType('quote') } },
      ],
    },
    {
      id: 'subscribers',
      style: { background: 'var(--w-surface)', padding: 'var(--w-space-4)', 'border-radius': 'var(--w-radius-lg)' },
      slots: [{ id: 'premium', hidden: true, span: { md: 6, lg: 6 }, fill: { take: 2, where: [{ path: 'premium', op: 'equals', value: true }] } }],
    },
    {
      id: 'more',
      repeat: true,
      slots: [
        { id: 'feature', span: { md: 12, lg: 8 }, fill: { take: 1, where: [{ path: 'image', op: 'exists' }] } },
        { id: 'pair', span: { md: 6, lg: 4 }, fill: { take: 2 } },
      ],
    },
  ],
  variants: [
    {
      id: 'subscriber',
      label: 'Subscribers',
      when: { if: 'app.subscriber' },
      overrides: {
        lead: { span: { md: 12, lg: 12 }, rows: { lg: 1 } },
        briefing: { span: { md: 6, lg: 6 } },
        quote: { span: { md: 6, lg: 6 } },
        premium: { hidden: false },
      },
    },
    {
      id: 'test-b',
      label: 'Home test B',
      when: { if: { path: 'app.homeTest', op: 'equals', value: 'b' } },
      order: ['briefing', 'lead', 'quote'],
    },
  ],
}

export const layouts: LayoutDefinition[] = [homeLayout]
