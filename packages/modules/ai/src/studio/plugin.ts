import { definePlugin, lazy } from '@curlytail/editor'
import type { PluginContext } from '@curlytail/editor/host'
import { tourTarget } from '@curlytail/pegboard/tour'
import type { FontUpload } from '@curlytail/sdk/client'
import type { AiService } from './service'

// Its parts load with the editor, not the studio.
const AiPrompt = lazy(() => import('./prompt/AiPrompt.vue'))
const AskButton = lazy(() => import('./prompt/AskButton.vue'))
const MatchSite = lazy(() => import('./match-site/MatchSite.vue'))

// The AI in the editor: Ask AI first in the bottom bar, the prompt growing up out of it, and Match a website in the Theme
// tab, each asking whatever answers now (a connected AI, else the studio's own). It provides the `ai` service others reach.
export function aiPlugin(ai: AiService, { library, workspace }: PluginContext) {
  return definePlugin({
    name: 'ai',
    provides: { ai },
    setup: () => void ai.checkOwn(),
    bottomBar: [AskButton],
    bottom: [{ component: AiPrompt, props: { library, workspace, keepFonts: (fonts: FontUpload[]) => ai.keepFonts(library, fonts) } }],
    widgetMarks: () => ({ marked: ai.waitingWidgets[library] ?? [], label: 'Not kept yet' }),
    themeTools: [{ component: MatchSite, show: () => !!ai.call('extractTheme') }],
    shortcuts: [{ label: 'The AI', items: [{ keys: ['meta', 'j'], label: 'Ask AI about this widget' }] }],
    tour: () => [
      {
        target: tourTarget('prompt'),
        side: 'top',
        title: 'Describe a change',
        body: 'Say what to change, or paste or drop in a design to copy, then Generate: quick commands land at once, anything else goes to the AI, checked against your kit. Then Keep it, Discard it or Try another.',
        tips: ['“title 2 lines”, “hide summary” and “accent #b91c1c” need no AI', 'Right-click an element to ask about it'],
      },
    ],
  })
}
