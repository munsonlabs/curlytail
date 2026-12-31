import { computed, reactive, ref } from 'vue'
import type { Host } from '@curlytail/editor/host'
import { libraryAi } from './libraryAi'
import type { FontUpload } from '@curlytail/sdk/client'
import { morph } from '@curlytail/pegboard'
import { type CallName, HOSTED_CALLS } from '../calls'
import { checkedGuide } from '../requests/guide'
import type { AiCall, AiStudioOptions, HostedToday } from '../types/index'
import { createAiClient } from './connect/aiClient'
import { useAiConnection } from './connect/connection'

// `hosted`: the studio's API answers the AI itself, on the Claude API with a key of its own.
type OwnStatus = 'checking' | 'hosted' | 'off'

// The `ai` service, made once as the studio starts: what answers each call (a Curlytail AI connected in Settings, else
// the studio's API when that answers the AI itself), the prompt bar's state, and the app's examples for the rules.
export function aiService(host: Host, { localAi }: AiStudioOptions = {}) {
  const connection = useAiConnection()
  if (localAi) void connection.connectLocal(localAi)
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
  let asked: Promise<void> | undefined
  // Asked once, the first time anything wants to know.
  const checkOwn = () => (asked ??= isHosted().then((answers) => void (ownStatus.value = answers ? 'hosted' : 'off')))

  const ownCalls = () => (ownStatus.value === 'hosted' ? hosted.calls : undefined)
  const call = (name: CallName): AiCall | undefined => connection.calls.value?.[name] ?? ownCalls()?.[name]
  // Whether anything answers: nothing is known till the API has been asked and a connection checked, unless one answers.
  const answering = computed(() => {
    if (connection.calls.value || ownStatus.value === 'hosted') return 'yes'
    return ownStatus.value === 'checking' || connection.state.status === 'checking' ? 'checking' : 'no'
  })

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
    // The examples for the AI's rules (`ai.guide`) the open library gives: its app's, a webview's over them.
    get guide() {
      return checkedGuide(libraryAi(host, host.openLibrary()).guide)
    },
    // What a library tells the AI: its guide's examples and its ideas.
    libraryAi: (library?: string) => libraryAi(host, library),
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
