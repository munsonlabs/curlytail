import { offerOptional } from '../../sharedOptional'
import type { Block } from '../../types'
import Video, { spec } from './Video.vue'

export const videoBlock: Block = { ...spec, component: Video }

// Shared with code built without it once the page has loaded it: before, its player may not be there to load.
offerOptional('@curlytail/core/video', () => import('./index'))
