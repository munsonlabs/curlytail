import type { AskProgress } from '../types'

/** The fields of a `codex exec --json` event read here. */
export interface CodexEvent {
  type?: string
  item?: { type?: string; text?: string }
  error?: { message?: string }
  message?: string
}

/**
 * Reading `codex exec --json` as it comes: a line an event (`thread.started`, `turn.started`, `item.started`,
 * `item.completed`, `turn.completed`, `turn.failed`, `error`), the items reasoning or the agent's message. Heard as
 * `claudeStream.ts` hears Claude, so what listens can't tell them apart: `{ stage: 'thinking' }`, `{ stage: 'writing' }`,
 * then the whole answer as `written` once it's there (Codex doesn't send it in pieces).
 */
export function createCodexProgress(onProgress: (progress: AskProgress) => void) {
  let stage: AskProgress['stage'] | undefined
  const enter = (next: AskProgress['stage']) => {
    if (next === stage) return
    stage = next
    onProgress({ stage })
  }
  return (event: CodexEvent | undefined) => {
    const item = event?.item
    if (!item || !['item.started', 'item.completed'].includes(event.type ?? '')) return
    // Thinking after the answer's begun is its turn after it: the answer's still what's being done.
    if (item.type === 'reasoning' && stage !== 'writing') enter('thinking')
    if (item.type === 'agent_message') {
      enter('writing')
      if (event.type === 'item.completed' && item.text) onProgress({ stage: 'writing', written: item.text })
    }
  }
}

/** What went wrong, when an event says the turn failed: its message, or nothing. */
export function codexFailure(event: CodexEvent | undefined): string | undefined {
  if (event?.type === 'turn.failed') return event.error?.message ?? 'Codex failed.'
  if (event?.type === 'error') return event.message ?? 'Codex failed.'
  return undefined
}
