import type { Story } from './types'

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const photo = (seed: string) => `https://picsum.photos/seed/${seed}/800/450`

export const samples: Story[] = [
  {
    id: 'rail-strike',
    type: 'article',
    breaking: true,
    section: 'Transport',
    title: 'Rail strike called off after late-night talks',
    summary: 'Unions accepted a revised offer just after 2am.',
    image: photo('rail'),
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
    image: photo('harbour'),
    published: minutesAgo(180),
  },
  // No widget matches a video, on purpose: it draws nothing, and nothing is fetched for it.
  { id: 'king-tide', type: 'video', title: 'Watch: the king tide floods the promenade' },
  {
    id: 'cup-final',
    type: 'article',
    section: 'Sport',
    title: 'City through to the cup final on penalties',
    summary: 'A late equaliser forced extra time before the shoot-out.',
    image: photo('football'),
    published: minutesAgo(95),
  },
  {
    id: 'rates',
    type: 'article',
    section: 'Business',
    premium: true,
    title: 'Why rates are likely to hold this winter',
    summary: 'Three economists on what the bank does next.',
    image: photo('bank'),
    published: minutesAgo(240),
  },
  {
    id: 'festival',
    type: 'article',
    section: 'Culture',
    title: 'The festival line-up, ranked',
    summary: 'From the headliners to the late-night tents.',
    image: photo('festival'),
    published: minutesAgo(320),
  },
  {
    id: 'allotments',
    type: 'article',
    section: 'City',
    title: 'Allotment waiting list falls for the first time in a decade',
    summary: 'Forty new plots open on the old depot site in spring.',
    published: minutesAgo(410),
  },
]
