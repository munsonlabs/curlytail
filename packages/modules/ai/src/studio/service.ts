import { computed, reactive, ref } from 'vue'
import type { Host } from '@curlytail/editor/host'
import type { FontUpload } from '@curlytail/sdk/client'
import { morph } from '@curlytail/pegboard'
import { type CallName, HOSTED_CALLS } from '../calls'
import { checkedGuide } from '../requests/guide'
import type { AiCall, HostedToday } from '../types/index'
import { createAiClient } from './connect/aiClient'
import { useAiConnection } from './connect/connection'

// `on`: the studio's own server runs the AI on whoever's login runs it (a dev server's); `hosted`: its API answers the
// AI itself, on the Claude API with a key of its own.
type OwnStatus = 'checking' | 'on' | 'hosted' | 'off'

// The `ai` service, made once as the studio starts: what answers each call (a Curlytail AI connected in Settings, else
// the studio's own server when it runs one, else its API when that answers the AI itself), the prompt bar's state, and
// the app's examples for the rules.
export function aiService(host: Host) {
  const connection = useAiConnection()
  const own = createAiClient({ url: host.client.base })
  const hosted = createAiClient({ send: host.client.requests.raw, paths: HOSTED_CALLS })
  const ownStatus = ref<OwnStatus>('checking')
  // Where the person stands today with the API's own AI, as it last said.
  const hostedToday = ref<HostedToday>()
  const isHosted = () =>
    host.client.requests.api<{ hosted?: boolean; today?: HostedToday }>('GET', '/api/ai/hosted').then(
      (answer) => {
        hostedToday.value = answer.today
        return answer.hosted === true
      },
      () => false,
    )
  let pinged: Promise<void> | undefined
  // Asked once, the first time anything wants to know: a deployed studio's server runs no model, and answers no ping.
  const checkOwn = () =>
    (pinged ??= own.ping().then(
      () => void (ownStatus.value = 'on'),
      async () => void (ownStatus.value = (await isHosted()) ? 'hosted' : 'off'),
    ))

  const ownCalls = () => (ownStatus.value === 'on' ? own.calls : ownStatus.value === 'hosted' ? hosted.calls : undefined)
  const call = (name: CallName): AiCall | undefined => connection.calls.value?.[name] ?? ownCalls()?.[name]
  // Whether anything answers: nothing is known till the studio's own has been asked, unless a connection answers first.
  const answering = computed(() =>
    connection.calls.value || ownStatus.value === 'on' || ownStatus.value === 'hosted' ? 'yes' : ownStatus.value === 'checking' ? 'checking' : 'no',
  )

  const bar = reactive({ open: false, draft: '' })
  // New widgets waiting to be kept, by library, for its overview's cards to mark.
  const waitingWidgets = reactive<Record<string, readonly string[]>>({})
  // The libraries new widgets are being made in, for a card to stand in for them at the end of the overview's.
  const makingWidgetsIn = reactive(new Set<string>())

  return {
    connection,
    ownStatus,
    hostedToday,
    // Asks the API again where the person stands today, as Settings → AI opens.
    async checkToday() {
      if (ownStatus.value === 'hosted') await isHosted()
    },
    checkOwn,
    call,
    answering,
    bar,
    waitingWidgets,
    makingWidgetsIn,
    // The app's examples for the AI's rules (its `ai.guide`), for the open library's app.
    get guide() {
      return checkedGuide((host.appOf(host.openLibrary()) as { ai?: { guide?: unknown } } | undefined)?.ai?.guide)
    },
    // Opens the prompt, growing out of Ask AI, starting with `draft`: `#title: ` to ask about an element.
    ask(draft = '') {
      void checkOwn()
      bar.draft = draft
      void morph(() => (bar.open = true))
    },
    close() {
      bar.open = false
    },
    // A website's font files, kept with the library whose look was matched to it (a webview's, its library's).
    keepFonts: (library: string, fonts: readonly FontUpload[]) => host.fonts.of(library).add(fonts),
    connectInSettings: () => host.go({ name: 'settings' }),
  }
}

export type AiService = ReturnType<typeof aiService>

// Its own parts read all of it, where the map types it only as far as other modules may rely on it.
export const aiOf = (host: Pick<Host, 'service'>) => host.service('ai') as AiService
