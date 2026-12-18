const minutesAgo = (m) => new Date(Date.now() - m * 60_000).toISOString()

/** Stories to draw widgets with, in the feed and the studio. The video has no widget, on purpose. */
export const samples = [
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
  },
  {
    id: 'harbour',
    type: 'article',
    section: 'City',
    title: 'Harbour redevelopment clears its final hurdle',
    summary: 'Councillors approved the scheme 9–2 after a six-hour meeting.',
    published: minutesAgo(180),
  },
  { id: 'king-tide', type: 'video', title: 'Watch: the king tide floods the promenade' },
]
