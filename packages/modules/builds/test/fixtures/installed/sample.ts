import type { Definition } from '@curlytail/core'
import type { Story } from './kit'

export const sample: Definition = {
  version: 2,
  id: 'sample',
  root: {
    id: 'card',
    type: 'Card',
    props: { gap: '12px' },
    children: [
      { id: 'photo', type: 'Image', slot: 'media', props: { src: 'https://example.com/photo.svg', alt: 'A green circle' } },
      { id: 'breaking', type: 'Text', if: 'story.isBreaking', props: { text: 'Breaking', variant: 'caption' } },
      { id: 'title', type: 'Text', props: { text: 'Loading…', variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', props: { text: 'This widget is JSON, drawn by @curlytail/core and published as it is.', lines: 2 } },
      {
        id: 'related',
        type: 'Repeat',
        props: { gap: '4px' },
        bind: { items: 'story.related' },
        children: [{ id: 'related-story', type: 'Link', bind: { text: 'item.title', href: 'item.href' } }],
      },
      { id: 'more', type: 'Link', slot: 'footer', props: { text: 'Read it published', href: '/published/sample/index.json' } },
      {
        id: 'follow',
        type: 'Button',
        slot: 'footer',
        props: { label: 'Follow', activeLabel: 'Following', variant: 'outline' },
        bind: { active: 'topic.followed' },
        on: { click: 'topic.toggleFollow' },
      },
    ],
  },
  variants: [
    {
      id: 'narrow',
      when: { size: ['narrow'] },
      overrides: {
        photo: { hidden: true },
        summary: { hidden: true },
        related: { props: { limit: 1 } },
        more: { props: { text: 'Read it' } },
      },
    },
  ],
}

export const quoteSample: Definition = {
  version: 2,
  id: 'quote',
  match: [{ path: 'type', op: 'equals', value: 'quote' }],
  root: {
    id: 'quote-card',
    type: 'Box',
    props: { gap: '8px' },
    children: [
      { id: 'quote', type: 'Text', props: { variant: 'subtitle' }, bind: { text: 'story.title' } },
      { id: 'by', type: 'Text', if: 'story.by', props: { variant: 'caption' }, bind: { text: 'story.by' } },
    ],
  },
}

export const sampleStory: Story = {
  type: 'article',
  title: 'Hello from the studio',
  breaking: false,
  related: [
    { title: 'How a widget is drawn', href: '/stories/drawn' },
    { title: 'What a kit gives a widget', href: '/stories/kits' },
  ],
}

export const quoteStory: Story = { type: 'quote', title: 'Trains are back', by: 'A made-up reader' }
