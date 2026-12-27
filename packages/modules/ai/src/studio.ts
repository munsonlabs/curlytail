import { defineModule } from '@curlytail/editor/host'
import { AI_ROUTES } from './routeList'
import { aiPlugin } from './studio/plugin'
import { aiOf, aiService } from './studio/service'
import type { AiStudioOptions } from './types/index'

export type { AiService } from './studio/service'
export type { AiStudioOptions } from './types/index'

// The AI in the studio: the editor's prompt and Match a website, the ask boxes, and Settings → AI.
export function aiStudio(options: AiStudioOptions = {}) {
  return defineModule({
    name: 'ai',
    settings: () => import('./studio/connect/AiSettings.vue'),
    parts: {
      'home-ask': () => import('./studio/ask/HomeAsk.vue'),
      'library-ask': () => import('./studio/ask/LibraryAsk.vue'),
      'draft-card': () => import('./studio/ask/DraftAsk.vue'),
      'draft-card-empty': () => import('./studio/ask/SampleAsk.vue'),
      'drafts-end': () => import('./studio/ask/MakingCard.vue'),
      'layouts-ask': () => import('./studio/ask/NewLayoutAsk.vue'),
      'layout-top': () => import('./studio/ask/LayoutAsk.vue'),
      'extensions-ask': () => import('./studio/ask/BlockAsk.vue'),
    },
    routes: AI_ROUTES,
    provides: (host) => ({ ai: aiService(host, options) }),
    plugin: (context) => aiPlugin(aiOf(context), context),
  })
}

export default aiStudio()
