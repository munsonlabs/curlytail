import { defineAsyncComponent } from 'vue'

/**
 * Every chapter, in order, by part, each with its page. `milestone` is the number `npm run check` takes; a chapter
 * with no `page` would show as coming soon.
 */
export const PARTS = [
  {
    title: 'Getting started',
    chapters: [
      {
        slug: 'setup',
        milestone: 0,
        title: 'Setting up',
        summary: 'What you’re building, how this works, and your first green check.',
        minutes: 10,
        page: defineAsyncComponent(() => import('./C00Setup.vue')),
      },
    ],
  },
  {
    title: 'Drawing a widget',
    chapters: [
      {
        slug: 'json',
        milestone: 1,
        title: 'A widget is JSON',
        summary: 'A tree of nodes in, components out: the renderer in two files.',
        minutes: 25,
        page: defineAsyncComponent(() => import('./C01Json.vue')),
      },
      {
        slug: 'values',
        milestone: 2,
        title: 'Reading values',
        summary: '“story.title”: value paths, refs, a leading ! and the line a path never crosses.',
        minutes: 20,
        page: defineAsyncComponent(() => import('./C02Values.vue')),
      },
      {
        slug: 'kits',
        milestone: 3,
        title: 'Kits and sources',
        summary: 'Where “story” comes from: your app’s composables, plugged in and set up lazily.',
        minutes: 30,
        page: defineAsyncComponent(() => import('./C03Kits.vue')),
      },
    ],
  },
  {
    title: 'Making it interactive',
    chapters: [
      {
        slug: 'actions',
        milestone: 4,
        title: 'Actions and the guard',
        summary: 'One path for every tap, and the paywall in one place.',
        minutes: 30,
        page: defineAsyncComponent(() => import('./C04Actions.vue')),
      },
      {
        slug: 'conditions',
        milestone: 5,
        title: 'Conditions',
        summary: 'if, any, all, and which widget draws which data.',
        minutes: 30,
        page: defineAsyncComponent(() => import('./C05Conditions.vue')),
      },
      {
        slug: 'variants',
        milestone: 6,
        title: 'Variants',
        summary: 'One widget, many looks: diffs by node id, picked by width and data.',
        minutes: 30,
        page: defineAsyncComponent(() => import('./C06Variants.vue')),
      },
      {
        slug: 'repeat',
        milestone: 7,
        title: 'Repeat and slots',
        summary: 'A list drawn once per item, read as item and repeat, and children in named slots.',
        minutes: 30,
        page: defineAsyncComponent(() => import('./C07Repeat.vue')),
      },
    ],
  },
  {
    title: 'Making it safe',
    chapters: [
      {
        slug: 'validation',
        milestone: 8,
        title: 'Validation',
        summary: 'Problems returned, never thrown: every issue at its node, errors and warnings.',
        minutes: 35,
        page: defineAsyncComponent(() => import('./C08Validation.vue')),
      },
      {
        slug: 'themes',
        milestone: 9,
        title: 'Tokens and themes',
        summary: 'Blocks read only tokens; a theme and its dark partner set them, under the widget’s own.',
        minutes: 30,
        page: defineAsyncComponent(() => import('./C09Themes.vue')),
      },
    ],
  },
  {
    title: 'Shipping it',
    chapters: [
      {
        slug: 'libraries',
        milestone: 10,
        title: 'Publishing a library',
        summary: 'An index, a hashed file per widget, loaded only when needed, and your first app.',
        minutes: 35,
        page: defineAsyncComponent(() => import('./C10Libraries.vue')),
      },
      {
        slug: 'versions',
        milestone: 11,
        title: 'Versions',
        summary: 'Old JSON brought up as it’s read: format steps, renamedFrom, and newer refused.',
        minutes: 25,
        page: defineAsyncComponent(() => import('./C11Versions.vue')),
      },
      {
        slug: 'editor',
        milestone: 12,
        title: 'A tiny editor',
        summary: 'One studio state, every edit through apply: click, change, undo.',
        minutes: 35,
        page: defineAsyncComponent(() => import('./C12Editor.vue')),
      },
      {
        slug: 'live',
        milestone: 13,
        title: 'Going live',
        summary: 'The kit installed beside the app, loaded by the studio; the widgets published back: two sites, one loop.',
        minutes: 40,
        page: defineAsyncComponent(() => import('./C13Live.vue')),
      },
      {
        slug: 'local',
        milestone: 14,
        title: 'Working locally',
        summary: 'The server in Node, the install a module, and one command: the kit served as you save it, the studio beside it.',
        minutes: 40,
        page: defineAsyncComponent(() => import('./C14Local.vue')),
      },
      {
        slug: 'saving',
        milestone: 15,
        title: 'Saving work',
        summary: 'Storage of six functions, a store whose changes take turns, revisions so no save is lost, history, a trash, locks, and a client.',
        minutes: 50,
        page: defineAsyncComponent(() => import('./C15Saving.vue')),
      },
    ],
  },
  {
    title: 'The whole studio',
    chapters: [
      {
        slug: 'studio',
        milestone: 16,
        title: 'The studio app',
        summary: 'The kit grown, the editor grown up, and the studio an app of modules: a module’s two halves, the host, createStudioApp.',
        minutes: 60,
        page: defineAsyncComponent(() => import('./C16Studio.vue')),
      },
      {
        slug: 'layouts',
        milestone: 17,
        title: 'Inspector and layouts',
        summary: 'A node’s looks and a widget’s state, items placed on a page by a layout, JSON brought in by admit, and the inspector’s model.',
        minutes: 55,
        page: defineAsyncComponent(() => import('./C17Layouts.vue')),
      },
    ],
  },
  {
    title: 'Finishing core',
    chapters: [
      {
        slug: 'core',
        milestone: 18,
        title: 'Core, complete',
        summary: 'Variants in groups with a scheme rule and style overrides, a widget inside another, format features, and a block that fails stopping only itself.',
        minutes: 55,
        page: defineAsyncComponent(() => import('./C18Core.vue')),
      },
    ],
  },
  {
    title: 'Releases, builds and extensions',
    chapters: [
      {
        slug: 'releases',
        milestone: 19,
        title: 'Releases',
        summary: 'Each publish a release that never changes, Live and Preview pointing at one, and rolling back by pointing back.',
        minutes: 45,
        page: defineAsyncComponent(() => import('./C19Releases.vue')),
      },
    ],
  },
  {
    title: 'The AI',
    chapters: [
      {
        slug: 'ai',
        milestone: 20,
        title: 'The AI',
        summary: 'A model told what the kit has, its answer held to the kit’s own checks, and asked again, told what was wrong, until it fits.',
        minutes: 40,
        page: defineAsyncComponent(() => import('./C20Ai.vue')),
      },
    ],
  },
  {
    title: 'Shipping',
    chapters: [
      {
        slug: 'shipping',
        milestone: 21,
        title: 'Shipping',
        summary: 'The studio served whole from one Node process, behind a password the browser asks for, its page as locked as its API, and the road’s end.',
        minutes: 45,
        page: defineAsyncComponent(() => import('./C21Shipping.vue')),
      },
    ],
  },
]

export const CHAPTERS = PARTS.flatMap((part) => part.chapters.map((chapter) => ({ ...chapter, part: part.title })))
export const WRITTEN = CHAPTERS.filter((chapter) => chapter.page)
export const chapterBySlug = (slug) => CHAPTERS.find((chapter) => chapter.slug === slug)

/** The written chapters either side of `slug`, for Previous and Next. */
export function neighbours(slug) {
  const at = WRITTEN.findIndex((chapter) => chapter.slug === slug)
  return { previous: WRITTEN[at - 1], next: WRITTEN[at + 1] ?? CHAPTERS.find((chapter) => !chapter.page) }
}
