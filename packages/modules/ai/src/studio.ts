import { defineModule } from '@curlytail/editor/host'
import { AI_ROUTES } from './routeList'
import { aiPlugin } from './studio/plugin'
import { type AiService, aiService } from './studio/service'

export type { AiService } from './studio/service'

// The AI in the studio: the editor's prompt and Match a website, and Settings → AI, connecting a Curlytail AI running on
// someone's own machine when the studio's server runs none.
export default defineModule({
  name: 'ai',
  settings: () => import('./studio/connect/AiSettings.vue'),
  routes: AI_ROUTES,
  provides: (host) => ({ ai: aiService(host) }),
  plugin: (context) => aiPlugin(context.service<AiService>('ai')!, context),
})
