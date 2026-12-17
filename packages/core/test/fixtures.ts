import type { Definition } from '@curlytail/core'

export const productCard: Definition = {
  version: 2,
  id: 'product-card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: '12px' },
    children: [
      { id: 'photo', type: 'Image', props: { src: 'https://example.com/kettle.jpg', alt: 'A copper kettle', ratio: '1/1' } },
      { id: 'name', type: 'Text', props: { text: 'Copper kettle', variant: 'title' } },
      {
        id: 'footer',
        type: 'Stack',
        props: { direction: 'row', justify: 'space-between' },
        children: [
          { id: 'price', type: 'Text', props: { text: '£24' } },
          { id: 'buy', type: 'Button', props: { label: 'Add to basket' } },
        ],
      },
    ],
  },
}
