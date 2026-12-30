import { extendKit } from '@curlytail/core'
import type { Definition, Kit } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { samples } from '../samples'
import { clipAreaBlock } from './area'
import { clipChoicesOf, clipSource } from './source'
import aboveInfo from './widgets/clip-above-info.json'
import extra from './widgets/clip-extra.json'
import info from './widgets/clip-info.json'
import rail from './widgets/clip-rail.json'

export const clipsWidgets = [rail, info, aboveInfo, extra] as Definition[]

export const clipsParts = { rail: rail.id, info: info.id, aboveInfo: aboveInfo.id, extra: extra.id }

export const clipsIn = (stories: readonly Story[]): Story[] =>
  stories.flatMap((story) => (story.kind === 'video' ? [story] : (story.stories ?? []).filter((each) => each.kind === 'video')))

export const clipsSamples = clipsIn(samples)

export const withClips = (kit: Kit): Kit => extendKit(kit, { sources: [clipSource], blocks: [clipAreaBlock] })

export { clipChoicesOf }
