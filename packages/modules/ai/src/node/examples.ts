import type { AiGuide } from '../types/index'

// The examples the AI's rules are written with, by name. The rules are the same for any app; their examples are its
// own (`ai.guide`), so an app's words reach the model where the rules give one.
const DEFAULT_EXAMPLES = {
  // Paths, as a binding or a test reads them: a source named `post`, never `item`, a Repeat's current item.
  bindPath: 'post.title',
  openPath: 'post.raw.author_image',
  truthyPath: 'post.author',
  readPath: 'post.isRead',
  featuredPath: 'post.featured',
  imagePath: 'post.image',
  firstPath: 'post.isFirst',
  tagsPath: 'post.tags',
  itemPath: 'item.name',
  largeTag: 'large',
  one: 'item',
  many: 'items',
  // A library's widgets, named for what they draw.
  widgetNames: 'a card, a video card, a list',
  widgetNameExamples: '"Card", "Compact row"',
  leadOne: 'a large card',
  leadOnes: "a large card's",
  emphasis: 'featured or urgent',
  marker: 'data',
  markedKind:
    'an item that\'s a video or a live event shows other things (a play button and a length, a live dot), so it\'s a widget of its own ("Video card")',
  sharedLabel: 'a label beside a time',
  markLabels: 'a status flag, a category chip, a label',
  heldExample: "a group's items, a list's entries",
  // A website's page and its look.
  siteCards: 'cards',
  siteOwner: "a site's",
  pieces: 'cards',
  // A site's own feed: what its summary's fields are, how it marks a layout or another thing, and what lists others.
  feedFields: '',
  feedTags: '',
  feedLayouts: 'with (a word among "tags", or a field), and drawn as the way of drawing it on the page that it most plainly is, from the pictures.',
  feedMark: 'a word or a field only some have',
  feedLists:
    "each of them by the library's widget for it (a Widget block), through the kit's source for what it lists, not by repeating that widget's nodes.",
  feedMore: '',
  // The kinds an app can send that a feed hasn't, and the layouts it can ask for.
  coverKinds: '',
  layoutsList: '',
  layoutsMark: '',
  layoutsDrawn: '',
}

export type Examples = typeof DEFAULT_EXAMPLES

// The app's `ai.guide` over the defaults; a name the rules don't use is left out.
export function examplesFor(guide: AiGuide | undefined = {}): Examples {
  const given = Object.entries(guide ?? {}).filter(([name, text]) => name in DEFAULT_EXAMPLES && typeof text === 'string')
  return { ...DEFAULT_EXAMPLES, ...Object.fromEntries(given) }
}
