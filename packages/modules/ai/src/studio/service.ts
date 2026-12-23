import { computed, reactive, ref } from 'vue'
import type { Host } from '@curlytail/editor/host'
import type { FontUpload } from '@curlytail/sdk/client'
import { morph } from '@curlytail/pegboard'
import type { CallName } from '../calls'
import { checkedGuide } from '../requests/guide'
import type { AiCall } from '../types/index'
import { createAiClient } from './connect/aiClient'
import { useAiConnection } from './connect/connection'

type OwnStatus = 'checking' | 'on' | 'off'

// The `ai` service, made once as the studio starts: what answers each call (a Curlytail AI connected in Settings, else
// the studio's own server, when it runs one), the prompt bar's state, and the app's examples for the rules.
export function aiService(host: Host) {
  const connection = useAiConnection()
  const own = createAiClient({ url: host.client.base })
  const ownStatus = ref<OwnStatus>('checking')
  let pinged: Promise<void> | undefined
  // Asked once, the first time anything wants to know: a deployed studio's server runs no model, and answers no ping.
  const checkOwn = () =>
    (pinged ??= own.ping().then(
      () => void (ownStatus.value = 'on'),
      () => void (ownStatus.value = 'off'),
    ))

  const call = (name: CallName): AiCall | undefined => connection.calls.value?.[name] ?? (ownStatus.value === 'on' ? own.calls[name] : undefined)
  // Whether anything answers: nothing is known till the studio's own has been asked, unless a connection answers first.
  const answering = computed(() => (connection.calls.value || ownStatus.value === 'on' ? 'yes' : ownStatus.value === 'checking' ? 'checking' : 'no'))

  const bar = reactive({ open: false, draft: '' })

  return {
    connection,
    ownStatus,
    checkOwn,
    call,
    answering,
    bar,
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
