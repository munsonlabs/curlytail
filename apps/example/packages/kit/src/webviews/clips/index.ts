import { pageStateOf } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { defineWebview } from '@curlytail/studio/entry'
import type { Story } from 'example-bridge'
import { samples } from '../../samples'
import { clipAreaBlock } from './area'
import { clipSource } from './source'
import aboveInfo from './widgets/clip-above-info.json'
import extra from './widgets/clip-extra.json'
import info from './widgets/clip-info.json'
import rail from './widgets/clip-rail.json'

export const clipsWidgets = [rail, info, aboveInfo, extra] as Definition[]

export const clipsWebview = defineWebview({
  id: 'clips',
  sources: [clipSource],
  blocks: [clipAreaBlock],
  parts: { rail: rail.id, info: info.id, aboveInfo: aboveInfo.id, extra: extra.id },
})

export const clipsIn = (stories: readonly Story[]): Story[] =>
  stories.flatMap((story) => (story.kind === 'video' ? [story] : (story.stories ?? []).filter((each) => each.kind === 'video')))

export const clipsSamples = clipsIn(samples)

// What the page's clips share, read by the page too: whether its videos play muted.
export const clipChoicesOf = (context: unknown) => pageStateOf(clipSource, context)!

export { clipsAi } from './ai'
