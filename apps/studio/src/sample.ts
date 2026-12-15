import type { Definition } from '@curlytail/core'

export const sample: Definition = {
  id: 'sample',
  root: {
    id: 'card',
    type: 'Box',
    props: { gap: '12px' },
    children: [
      { id: 'photo', type: 'Image', props: { src: '/sample.svg', alt: 'A green circle' } },
      { id: 'title', type: 'Text', props: { text: 'Hello from the studio', variant: 'title' } },
      { id: 'summary', type: 'Text', props: { text: 'This widget is JSON, drawn by @curlytail/core and published as it is.', lines: 2 } },
      { id: 'divider', type: 'Divider' },
      {
        id: 'footer',
        type: 'Stack',
        props: { direction: 'row', justify: 'space-between', align: 'center' },
        children: [
          { id: 'more', type: 'Link', props: { text: 'Read it published', href: '/published/sample.json' } },
          { id: 'follow', type: 'Button', props: { label: 'Follow', variant: 'outline' } },
        ],
      },
    ],
  },
}
