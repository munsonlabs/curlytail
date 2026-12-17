import { computed } from 'vue'

const timeAgo = (iso) => {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  return minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.round(minutes / 60)}h ago` : `${Math.round(minutes / 1440)}d ago`
}

/**
 * A source is what bindings read. `fields` say what it offers (validation checks bindings against them); `setup` gets
 * the data (a ref: the story), its index and the app's context, and returns the values. A binding `"story.title"`
 * reads `title` from the `story` source.
 */
export const storySource = {
  id: 'story',
  fields: {
    title: { type: 'string', description: 'Headline' },
    summary: { type: 'string', description: 'Summary' },
    section: { type: 'string', description: 'Section' },
    ago: { type: 'string', description: 'When it was published: "12m ago"' },
    quote: { type: 'string', description: "A quote story's words" },
    by: { type: 'string', description: 'Who said it' },
    items: { type: 'list', description: "A briefing's items", item: { type: 'object', fields: { title: { type: 'string' } } } },
    isBreaking: { type: 'boolean', description: 'Breaking news' },
    isSaved: { type: 'boolean', description: 'The reader saved it' },
  },
  setup: ({ data, context }) => ({
    title: computed(() => data.value.title),
    summary: computed(() => data.value.summary),
    section: computed(() => data.value.section),
    ago: computed(() => (data.value.published ? timeAgo(data.value.published) : '')),
    quote: computed(() => data.value.quote),
    by: computed(() => data.value.by),
    items: computed(() => data.value.items ?? []),
    isBreaking: computed(() => !!data.value.breaking),
    isSaved: computed(() => !!context?.saved?.has(data.value.id)),
  }),
}

/** What a reader can do. An action is a field of type `action`, bound with `on: { click: "actions.toggleSave" }`. */
export const actionsSource = {
  id: 'actions',
  fields: {
    open: { type: 'action', description: 'Open the story' },
    toggleSave: { type: 'action', description: 'Save or unsave the story' },
  },
  setup: ({ data, context }) => ({
    open: () => context?.viewArticle(data.value.id),
    toggleSave: () => context?.toggleSave(data.value.id),
  }),
}
