import { computed } from 'vue'
import { vi } from 'vite-plus/test'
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

export type Reader = {
  subscriber: boolean
  read(id: string): void
  answer?(): string
}
const app = (context: unknown) => context as Reader
export const track = vi.fn()
export const readerKit = createKit({
  sources: [
    {
      id: 'reader',
      fields: { subscriber: { type: 'boolean' }, read: { type: 'action' }, answer: { type: 'string' } },
      setup: ({ data, context }) => ({
        subscriber: computed(() => app(context).subscriber),
        answer: computed(() => app(context).answer?.() ?? 'No answer'),
        read: () => app(context).read((data.value as { id: string }).id),
      }),
    },
  ],
  guard: ({ context }) => app(context).subscriber,
  track,
})
export const story: Definition = {
  version: 2,
  id: 'story',
  root: {
    id: 'card',
    type: 'Card',
    on: { click: 'reader.read' },
    children: [
      { id: 'words', type: 'Text', props: { text: 'For everyone' } },
      { id: 'answer', type: 'Text', bind: { text: 'reader.answer' } },
    ],
  },
  variants: [{ id: 'subscribers', when: { if: 'reader.subscriber' }, overrides: { words: { props: { text: 'For subscribers' } } } }],
}
