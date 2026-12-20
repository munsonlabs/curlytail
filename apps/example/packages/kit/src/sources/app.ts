import { defineSource } from '@curlytail/core'
import { computed } from 'vue'
import { bridgeOf } from './context'

// The reader and the app, rather than one story: open, so a layout's rules, which read no story, read it too.
export const appSource = defineSource({
  id: 'app',
  label: 'App',
  open: true,
  fields: {
    subscriber: { type: 'boolean', description: 'The reader subscribes' },
    publication: { type: 'string', description: 'Which publication: its library' },
    view: { type: 'string', options: ['front', 'timeline'], description: 'How the app shows the page: the front page’s grid, or a timeline' },
    edition: { type: 'string', description: 'The newest edition the app has, by id' },
    savedIds: { type: 'list', description: 'The ids of the stories the reader saved', item: { type: 'string' } },
    savedCount: { type: 'number', description: 'How many stories the reader saved' },
    savedStories: {
      type: 'list',
      description: 'The reader’s saved stories this page has',
      item: {
        type: 'object',
        fields: { id: { type: 'string' }, headline: { type: 'string' }, section: { type: 'string' }, image: { type: 'string' } },
      },
    },
  },
  setup: ({ context }) => {
    const bridge = bridgeOf(context)
    return {
      subscriber: computed(() => bridge?.subscriber ?? false),
      publication: computed(() => bridge?.publication),
      view: computed(() => bridge?.view ?? 'front'),
      edition: computed(() => bridge?.editions[0]?.id),
      savedIds: computed(() => [...(bridge?.saved ?? [])]),
      savedCount: computed(() => bridge?.saved.size ?? 0),
      savedStories: computed(() =>
        (bridge?.stories ?? [])
          .filter((story) => bridge?.saved.has(story.id))
          .map(({ id, headline, section, image }) => ({ id, headline, section, image })),
      ),
    }
  },
})
