import { computed } from 'vue'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

interface Story {
  type?: string
  title?: string
}

export const opened: string[] = []

export const kit = createKit({
  sources: [
    { id: 'story', fields: { title: { type: 'string' } }, setup: ({ data }) => ({ title: computed(() => (data.value as Story).title) }) },
    { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open: () => opened.push('open') }) },
  ],
})

export const card: Definition = {
  version: 2,
  id: 'card',
  match: [{ path: 'type', op: 'equals', value: 'article' }],
  root: {
    id: 'card',
    type: 'Card',
    on: { click: 'actions.open' },
    children: [
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', props: { text: 'Words' } },
    ],
  },
}

export const quote: Definition = { version: 2, id: 'quote', root: { id: 'words', type: 'Text', props: { text: 'Quoted' } } }

export const samples = [{ type: 'quote' }, { type: 'article', title: 'Rail strike called off' }]
