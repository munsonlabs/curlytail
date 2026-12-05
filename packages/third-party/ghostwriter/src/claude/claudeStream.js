/**
 * Reading `claude -p --output-format stream-json --include-partial-messages` as it comes: each line is an event, and
 * a few say how far the answer has got. `createProgress(onProgress)` takes the events in turn and calls `onProgress`
 * with `{ stage }` when the stage moves on (`'thinking'`, `'writing'`), and with `{ stage: 'writing', written }` as the
 * structured answer's JSON grows (cut short, so not yet parseable).
 */
export function createProgress(onProgress) {
  let stage
  let written = ''
  const enter = (next) => next !== stage && onProgress({ stage: (stage = next) })
  return (event) => {
    if (event?.type !== 'stream_event') return
    const { type, content_block: block, delta } = event.event ?? {}
    // Thinking after the answer's begun is Claude's turn after it: the answer's still what's being done.
    if (type === 'content_block_start' && block?.type === 'thinking' && stage !== 'writing') enter('thinking')
    if (type === 'content_block_start' && block?.type === 'tool_use') enter('writing')
    if (type === 'content_block_delta' && delta?.type === 'input_json_delta') {
      written += delta.partial_json
      onProgress({ stage: 'writing', written })
    }
  }
}

/** A line of the stream as an event, or nothing when it isn't one. */
export function parseLine(line) {
  try {
    return JSON.parse(line)
  } catch {
    return undefined
  }
}

/** Splits text arriving in chunks into whole lines, `onLine` for each: the stream's events are a line each. */
export function lineReader(onLine) {
  let rest = ''
  return {
    push(chunk) {
      const lines = (rest + chunk).split('\n')
      rest = lines.pop()
      lines.forEach(onLine)
    },
    end: () => rest && onLine(rest),
  }
}
