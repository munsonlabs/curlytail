// The story page's words for the AI, over the app's: its guide in the story and page sources' words, a widget to make
// for its related layout's slots, and a change to its parts.
export const storyPageAi = {
  guide: {
    bindPath: 'story.headline',
    truthyPath: 'page.largeText',
    one: 'story',
    many: 'stories',
    widgetNames: 'a header, a body, a related card',
    widgetNameExamples: '"Story header", "Related card"',
  },
  suggestions: [
    {
      id: 'related-row',
      title: 'A related row',
      description: 'A small picture beside a headline',
      prompt: 'A related story as a row: a small picture on the left, its section and headline beside it',
      icon: 'i-lucide-rows-3',
    },
  ],
  changes: [{ id: 'larger', title: 'Larger text', prompt: 'Make the body larger when the reader asks for larger text', icon: 'i-lucide-type' }],
}
