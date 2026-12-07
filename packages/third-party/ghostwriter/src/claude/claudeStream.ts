import type { AskProgress } from '../types'

/** The fields of a `claude -p --output-format stream-json` event read here. */
export interface ClaudeEvent {
  type?: string
  event?: {
    type?: string
    content_block?: { type?: string }
    delta?: { type?: string; partial_json?: string }
  }
  is_error?: boolean
  result?: string
  structured_output?: unknown
}

/**
 * Reading `claude -p --output-format stream-json --include-partial-messages` as it comes: each line is an event, and
 * a few say how far the answer has got. `createProgress(onProgress)` takes the events in turn and calls `onProgress`
 * with `{ stage }` when the stage moves on (`'thinking'`, `'writing'`), and with `{ stage: 'writing', written }` as the
 * structured answer's JSON grows (cut short, so not yet parseable).
 */
export function createProgress(onProgress: (progress: AskProgress) => void) {
  let stage: AskProgress['stage'] | undefined
  let written = ''
  const enter = (next: AskProgress['stage']) => {
    if (next === stage) return
    stage = next
    onProgress({ stage })
  }
  return (event: ClaudeEvent | undefined) => {
    if (event?.type !== 'stream_event') return
    const { type, content_block: block, delta } = event.event ?? {}
    // Thinking after the answer's begun is Claude's turn after it: the answer's still what's being done.
    if (type === 'content_block_start' && block?.type === 'thinking' && stage !== 'writing') enter('thinking')
    if (type === 'content_block_start' && block?.type === 'tool_use') enter('writing')
    if (type === 'content_block_delta' && delta?.type === 'input_json_delta') {
      written += delta.partial_json ?? ''
      onProgress({ stage: 'writing', written })
    }
  }
}
