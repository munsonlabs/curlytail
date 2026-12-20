import type { LayoutDefinition } from '@curlytail/core'

const isKind = (kind: string) => [{ path: 'kind', op: 'equals' as const, value: kind }]
const isAnyOf = (...kinds: string[]) => [{ path: 'kind', op: 'in' as const, value: kinds }]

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

// The page as a timeline, the app's other way of showing it: one story under another on a phone, and on a desktop a
// main column with the shorter ones beside it, the day's edition and live coverage up top, and a catch-up strip.
export const timelineLayout: LayoutDefinition = {
  version: 1,
  id: 'timeline',
  kind: 'layout',
  name: 'Timeline',
  columns: 12,
  match: [{ path: 'app.view', op: 'equals', value: 'timeline' }],
  sections: [
    {
      id: 'opening',
      slots: [
        { id: 'search', span: { md: 12 }, fill: { take: 1, where: isKind('search') } },
        { id: 'lead', span: { md: 12, lg: 8 }, rows: { lg: 2 }, fill: { take: 1, where: [{ path: 'image', op: 'exists' }] } },
        { id: 'edition', span: { md: 6, lg: 4 }, fill: { take: 1, where: isKind('edition') } },
        { id: 'live', span: { md: 6, lg: 4 }, fill: { take: 1, where: isKind('live') } },
        { id: 'catch-up', span: { md: 12 }, fill: { take: 1, where: isKind('catch-up') } },
      ],
    },
    {
      id: 'stream',
      repeat: true,
      slots: [
        { id: 'main', span: { md: 12, lg: 8 }, fill: { take: 1 } },
        {
          id: 'aside',
          span: { md: 12, lg: 4 },
          fill: { take: 1, where: isAnyOf('quote', 'podcast', 'term', 'follow', 'photo', 'tides', 'notice', 'social', 'advert') },
        },
      ],
    },
  ],
  variants: [
    {
      id: 'subscriber',
      label: 'Subscribers',
      when: { if: 'app.subscriber' },
      order: ['search', 'edition', 'lead', 'live', 'catch-up'],
    },
  ],
}

// The timeline first: it's for the page the app shows as one, and the front page for every other.
export const layouts: LayoutDefinition[] = [timelineLayout, frontLayout]
