import { computed, reactive } from 'vue'
import { useStored } from '@curlytail/pegboard'
import { CALLS, type CallName } from '../../calls'
import type { AiAddress, AiCall, ConnectionStatus } from '../../types/index'
import { createAiClient } from './aiClient'

const KEPT = 'curlytail-ai:connection'

// One connection per browser, every studio on the page sharing it, kept between visits: the token is the person's own,
// never the studio's.
const kept = useStored<AiAddress | null>(KEPT, null)
const state = reactive({
  url: kept.value?.url ?? '',
  token: kept.value?.token ?? '',
  status: (kept.value ? 'saved' : 'off') as ConnectionStatus,
  error: '',
})
const notAnswering = () => `Your AI at ${state.url} isn’t answering. Is it still running?`

// A request that finds the machine gone says so, and marks it, so the next goes to the API's own AI if it has one.
function guarded(call: AiCall): AiCall {
  return (request, options) =>
    call(request, options).catch((error: unknown) => {
      if (!(error instanceof TypeError)) throw error
      state.status = 'error'
      state.error = notAnswering()
      throw new Error(state.error)
    })
}

// The browser's connection to a Curlytail AI on someone's machine: connecting checks it answers before keeping it. One
// kept from an earlier visit answers too, before it's checked again.
export function useAiConnection() {
  const calls = computed(() => {
    if (state.status !== 'on' && state.status !== 'saved') return undefined
    const { calls: remote } = createAiClient(state)
    return Object.fromEntries(Object.keys(CALLS).map((name) => [name, guarded(remote[name as CallName])])) as Record<CallName, AiCall>
  })

  async function connect(url: string, token: string) {
    Object.assign(state, { status: 'checking', error: '' })
    try {
      await createAiClient({ url, token }).ping()
      Object.assign(state, { url, token, status: 'on' })
      kept.value = { url, token }
    } catch (error) {
      state.status = 'error'
      state.error =
        error instanceof TypeError
          ? `Nothing answered at ${url}. Is it running, and did the browser let this page reach it?`
          : (error as Error).message
    }
  }

  // The AI beside a studio on this machine is connected to unless this browser has another. One kept at its address is
  // connected to again, as its token is new each run.
  async function connectLocal({ url, token }: AiAddress) {
    if (state.status === 'off' || (state.url === url && state.token !== token)) await connect(url, token)
  }

  function disconnect() {
    Object.assign(state, { url: '', token: '', status: 'off', error: '' })
    kept.value = null
  }

  async function check() {
    if (state.status !== 'saved') return
    const answered = await createAiClient(state)
      .ping()
      .then(() => true)
      .catch(() => false)
    Object.assign(state, answered ? { status: 'on' } : { status: 'error', error: notAnswering() })
  }

  return { state, calls, connect, connectLocal, disconnect, check }
}
