import { definePlugin, lazy } from '@curlytail/editor'
import type { PluginContext } from '@curlytail/editor/host'
import { tourTarget } from '@curlytail/pegboard/tour'
import type { AiService } from './service'

// Its parts load with the editor, not the studio.
const AiPrompt = lazy(() => import('./prompt/AiPrompt.vue'))
const AskButton = lazy(() => import('./prompt/AskButton.vue'))
const MatchSite = lazy(() => import('./match-site/MatchSite.vue'))

// The AI in the editor: Ask AI top centre, the prompt growing out of it, and Match a website in the Theme tab, each asking
// whatever answers now (a connected AI, else the studio's own). It provides the `ai` service other plugins reach.
export function aiPlugin(ai: AiService, { library, workspace }: PluginContext) {
  // A webview's look is its library's, so a site's fonts go there.
  const fontsOf = workspace?.owner ?? library
  return definePlugin({
    name: 'ai',
    provides: { ai },
    setup: () => void ai.checkOwn(),
    top: [AskButton],
    overlays: [{ component: AiPrompt, props: { workspace } }],
    themeTools: [
      {
        component: MatchSite,
        props: () => ({ extractTheme: ai.call('extractTheme'), keepFonts: (fonts: never[]) => ai.keepFonts(fontsOf, fonts) }),
        show: () => !!ai.call('extractTheme'),
      },
    ],
    shortcuts: [{ label: 'The AI', items: [{ keys: ['meta', 'j'], label: 'Ask AI about this widget' }] }],
    tour: () => [
      {
        target: tourTarget('prompt'),
        side: 'bottom',
        title: 'Describe a change',
        body: 'Say what to change, or paste a design to copy: quick commands land at once, anything else goes to the AI, and its edits are checked against your kit before you keep them.',
        tips: ['“title 2 lines”, “hide summary” and “accent #b91c1c” need no AI', 'Right-click an element to ask about it'],
      },
    ],
  })
}
