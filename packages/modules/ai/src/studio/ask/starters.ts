import type { PromptStarter } from '@curlytail/pegboard'
import { typedSite } from '@curlytail/sdk/addresses'
import { layoutFrom } from '../../requests/newLayout'
import { basedOn } from '../../requests/newWidgets'
import type { LibraryAi } from '../libraryAi'

export interface Starter extends PromptStarter {
  // What it asks, in words.
  prompt: string
}

// What's typed, as the AI's asked it: a site's address alone builds from that site, anything else is asked as it is.
export const widgetsPrompt = (typed: string) => {
  const site = typedSite(typed)
  return site ? basedOn(site) : typed.trim()
}

// And as a layout's asked for: a site's address lays out like its front page.
export const layoutPrompt = (typed: string) => {
  const site = typedSite(typed)
  return site ? layoutFrom(site) : typed.trim()
}

// Widgets to start from, where the app suggests none of its own (`ai.suggestions`).
export const WIDGET_STARTERS: Starter[] = [
  {
    id: 'scores',
    icon: 'i-lucide-trophy',
    color: '#1fa971',
    title: 'Live scores',
    description: 'A card for live football scores',
    prompt: 'A card for live football scores: both teams, the score, and the minute',
  },
  {
    id: 'podcast',
    icon: 'i-lucide-mic',
    color: '#a26bff',
    title: 'A podcast',
    description: 'A card for the newest episode, with a play button',
    prompt: 'A card for the newest podcast episode, with its artwork and a play button',
  },
  {
    id: 'newest',
    icon: 'i-lucide-list',
    color: '#4f7bff',
    title: 'The newest five',
    description: 'A list of the five newest, each with its image',
    prompt: 'A list of the five newest stories, each with its image',
  },
  {
    id: 'quote-video',
    icon: 'i-lucide-quote',
    color: '#a26bff',
    title: 'Quote + video',
    description: 'A quote card and a video card',
    prompt: 'Two widgets: a card for a pull quote with who said it, and a card for a video with its poster and a play button',
  },
]

export const LAYOUT_STARTERS: Starter[] = [
  {
    id: 'lead-grid',
    icon: 'i-lucide-layout-dashboard',
    color: '#e8590c',
    title: 'A lead and a grid',
    description: 'The top story big, the rest three across',
    prompt: 'The top story big across the page, then the rest three across, going round until they run out',
  },
  {
    id: 'list',
    icon: 'i-lucide-list',
    color: '#1fa971',
    title: 'A list',
    description: 'One story under another, in order',
    prompt: 'One story under another, full width, in the order they come',
  },
  {
    id: 'two-up',
    icon: 'i-lucide-columns-2',
    color: '#a26bff',
    title: 'Two across',
    description: 'Pairs of stories, side by side',
    prompt: 'Two stories side by side, going round until they run out; one across on a phone',
  },
]

export const BLOCK_STARTERS: Starter[] = [
  {
    id: 'gauge',
    icon: 'i-lucide-gauge',
    color: '#e8590c',
    title: 'A gauge',
    description: 'A ring filling to a share, like turnout',
    prompt: 'A gauge: a ring filling to a percentage, the figure in the middle, with an earlier value marked for comparison',
  },
  {
    id: 'countdown',
    icon: 'i-lucide-timer',
    color: '#1fa971',
    title: 'A countdown',
    description: 'Days, hours and minutes to a moment',
    prompt:
      'A countdown to a date and time: days, hours, minutes and seconds ticking down, with what it counts down to, and a line once it has passed',
  },
  {
    id: 'ticker',
    icon: 'i-lucide-radio',
    color: '#4f7bff',
    title: 'A ticker',
    description: 'Headlines sliding past, live',
    prompt: 'A live ticker: a LIVE label and headlines sliding past one after another',
  },
]

// The ideas given (`ai.suggestions`, `ai.changes`), each a starter, where there are any.
function startersIn(given: unknown): Starter[] | undefined {
  if (!Array.isArray(given)) return undefined
  const starters = given.filter(
    (each): each is Starter => typeof each?.id === 'string' && typeof each.title === 'string' && typeof each.prompt === 'string',
  )
  return starters.length ? starters : undefined
}

// Widgets to make: the library's own ideas, else the ones built in. A list it gives that's empty offers none.
export const newWidgetStarters = ({ suggestions }: LibraryAi): Starter[] =>
  startersIn(suggestions) ?? (Array.isArray(suggestions) ? [] : WIDGET_STARTERS)

// What a library's ask box says before anything's typed: an example from the ideas it offers, where it offers some.
export const askPlaceholder = (library: string, starters: readonly Starter[]) =>
  `What should ${library} get next? ${starters[0] ? `“${starters[0].title}”` : 'Describe a widget to add'}`

// Changes to offer as a widget's edited, where the library gives none of its own.
export const CHANGE_IDEAS = [
  { icon: 'i-lucide-panel-left-dashed', text: 'A compact version for a sidebar, the title on two lines' },
  { icon: 'i-lucide-moon', text: 'Add a variant for dark mode' },
  { icon: 'i-lucide-accessibility', text: 'Fix what a screen reader would miss' },
  { icon: 'i-lucide-zap', text: 'A louder treatment for breaking news' },
]

export const changeIdeas = ({ changes }: LibraryAi) =>
  startersIn(changes)?.map(({ icon, prompt }) => ({ icon: icon ?? 'i-lucide-sparkles', text: prompt })) ?? CHANGE_IDEAS
