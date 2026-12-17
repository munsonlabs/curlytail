import type { Story } from './types'

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

export const samples: Story[] = [
  {
    id: 'rail-strike',
    type: 'article',
    breaking: true,
    section: 'Transport',
    title: 'Rail strike called off after late-night talks',
    summary: 'Unions accepted a revised offer just after 2am.',
    published: minutesAgo(12),
  },
  { id: 'mayor', type: 'quote', quote: 'We will not be building on the green belt.', by: 'The mayor' },
  {
    id: 'morning',
    type: 'briefing',
    title: 'Your morning briefing',
    items: [{ title: 'Rail strike off' }, { title: 'Harbour scheme approved' }, { title: 'Sun all week' }],
    highlight: { id: 'forecast', type: 'quote', quote: 'Not a cloud in sight until Sunday.', by: 'The forecaster' },
  },
  {
    id: 'harbour',
    type: 'article',
    section: 'City',
    premium: true,
    title: 'Harbour redevelopment clears its final hurdle',
    summary: 'Councillors approved the scheme 9–2 after a six-hour meeting.',
    published: minutesAgo(180),
  },
  // No widget matches a video, on purpose: it draws nothing, and nothing is fetched for it.
  { id: 'king-tide', type: 'video', title: 'Watch: the king tide floods the promenade' },
]
