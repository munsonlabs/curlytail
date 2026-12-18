import type { HeraldStory } from 'harbour-bridge'

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const photo = (seed: string) => `https://picsum.photos/seed/herald-${seed}/800/500`

// Made-up stories from a made-up harbour town, one of each kind and a locked one, for the studio to draw widgets on.
export const samples: HeraldStory[] = [
  {
    id: 'night-ferry',
    kind: 'news',
    section: 'Harbour',
    headline: 'Night ferry returns for the summer after a two-year gap',
    standfirst: 'The last sailing leaves the north quay at 11.40pm, Thursday to Sunday.',
    body: 'The operator said bookings opened on Monday and the first weekend had already sold out.',
    image: photo('ferry'),
    publishedAt: minutesAgo(25),
  },
  {
    id: 'storm-watch',
    kind: 'live',
    section: 'Weather',
    headline: 'Storm watch: gusts of 60mph expected along the bay tonight',
    standfirst: 'The sea wall at Long Steps is closed; follow the latest here.',
    publishedAt: minutesAgo(4),
  },
  {
    id: 'lighthouse-view',
    kind: 'opinion',
    byline: 'Mara Quill',
    headline: 'The lighthouse is worth more than the flats they want to build beside it',
    standfirst: 'A town that sells its landmarks has nothing left to show its visitors.',
    publishedAt: minutesAgo(140),
  },
  {
    id: 'fish-market',
    kind: 'news',
    section: 'Business',
    headline: 'Fish market hall reopens with twelve new stalls',
    standfirst: 'Traders moved back in on Saturday after an eighteen-month refit.',
    image: photo('market'),
    publishedAt: minutesAgo(210),
  },
  {
    id: 'rowing-club',
    kind: 'news',
    section: 'Sport',
    headline: 'Rowing club wins the estuary race for the third year running',
    standfirst: 'A crew of six beat the favourites by two lengths in choppy water.',
    image: photo('rowing'),
    publishedAt: minutesAgo(300),
  },
  {
    id: 'council-budget',
    kind: 'news',
    section: 'Politics',
    locked: true,
    headline: 'Inside the council’s plan to close the parking budget gap',
    standfirst: 'What the new charges on the seafront would raise, and who pays them.',
    image: photo('council'),
    publishedAt: minutesAgo(380),
  },
  {
    id: 'tide-tables',
    kind: 'news',
    section: 'Harbour',
    headline: 'This week’s tide tables, and the best times to launch',
    standfirst: 'Spring tides on Wednesday and Thursday: high water at 7.12am.',
    publishedAt: minutesAgo(460),
  },
  {
    id: 'regatta-film',
    kind: 'video',
    section: 'Sport',
    headline: 'Watch: the regatta’s closing race, from the harbour wall',
    image: photo('regatta'),
    video: 'https://media.example.com/herald/regatta.mp4',
    publishedAt: minutesAgo(520),
  },
  {
    id: 'harbour-cam',
    kind: 'webcam',
    section: 'Harbour',
    headline: 'The harbour mouth, live',
    embed: 'https://cams.example.com/harbour-mouth',
  },
  {
    id: 'harbour-notice',
    kind: 'notice',
    headline: 'Notice to mariners',
    html: '<p>The <strong>north quay</strong> is closed to moorings until Friday.</p><p><a href="https://herald.example.com/notices">Every notice</a></p>',
  },
  {
    id: 'tides-today',
    kind: 'tides',
    headline: 'Tides today',
    tides: 'https://tides.example.com/harbour/today.json',
  },
]
