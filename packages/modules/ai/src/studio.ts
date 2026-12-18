import { defineModule } from '@curlytail/editor/host'
import { AI_ROUTES } from './routeList'
import { aiPlugin } from './studio/plugin'
import { type AiService, aiService } from './studio/service'

export type { AiService } from './studio/service'

// The AI in the studio: the editor's prompt and Match a website; an ask box at each of the studio's places (home, a
// library's overview, its Layouts page, the layout editor, its Extensions page), each there only where its place is; a
// widget's card on the overview asking for a change to it, or for a sample to draw one that has none; and Settings → AI, connecting a Curlytail AI running on
// someone's own machine when the studio's server runs none.
export default defineModule({
  name: 'ai',
  settings: () => import('./studio/connect/AiSettings.vue'),
  parts: {
    'home-ask': () => import('./studio/ask/HomeAsk.vue'),
    'library-ask': () => import('./studio/ask/LibraryAsk.vue'),
    'draft-card': () => import('./studio/ask/DraftAsk.vue'),
    'draft-card-empty': () => import('./studio/ask/SampleAsk.vue'),
    'layouts-ask': () => import('./studio/ask/NewLayoutAsk.vue'),
    'layout-top': () => import('./studio/ask/LayoutAsk.vue'),
    'extensions-ask': () => import('./studio/ask/BlockAsk.vue'),
  },
  routes: AI_ROUTES,
  provides: (host) => ({ ai: aiService(host) }),
  plugin: (context) => aiPlugin(context.service<AiService>('ai')!, context),
})
