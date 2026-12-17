import type { PromptStarter } from '@curlytail/pegboard'
import { typedSite } from '@munsonlabs/sitereader/names'
import { layoutFrom } from '../../requests/index'

export interface Starter extends PromptStarter {
  // What it asks, in words.
  prompt: string
}

// What building widgets from a website asks the AI, in words.
export const basedOn = (site: string) => `Go to ${site}, look at their page and build widgets based on their site`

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

// The app's own ideas for its kit (`ai.suggestions`), each a starter, where it has some.
export function appStarters(app: unknown): Starter[] | undefined {
  const given = (app as { ai?: { suggestions?: unknown } } | undefined)?.ai?.suggestions
  if (!Array.isArray(given)) return undefined
  const starters = given.filter(
    (each): each is Starter => typeof each?.id === 'string' && typeof each.title === 'string' && typeof each.prompt === 'string',
  )
  return starters.length ? starters : undefined
}
