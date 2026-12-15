import type { Definition } from '../src/types'

export const productCard: Definition = {
  id: 'product-card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '12px' },
    children: [
      { id: 'name', type: 'Text', props: { text: 'Copper kettle', variant: 'title' } },
      {
        id: 'footer',
        type: 'Stack',
        props: { direction: 'row', justify: 'space-between' },
        children: [
          { id: 'price', type: 'Text', props: { text: '£24' } },
          { id: 'stock', type: 'Text', props: { text: 'In stock', variant: 'caption' } },
        ],
      },
    ],
  },
}
