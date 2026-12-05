/**
 * Reading a route's answer as it's made, from a web page: nothing here needs Node, so a page's bundle takes it as it
 * is. A request that accepts `NDJSON` is answered a JSON object a line: `{ progress }` as each thing happens, then
 * `{ answer }` or `{ error }` on the last (`jsonRoutes` and `streamAnswer` write it).
 */

/** The type a request accepts to hear progress, a JSON object a line. */
export const NDJSON = 'application/x-ndjson'

/** What a request sends as `Accept` to hear progress where the server gives it, and the answer alone where it doesn't. */
export const ACCEPT_PROGRESS = `${NDJSON}, application/json`

/** Whether a response is a progress stream, to read with `readAnswer`: one from an older server is plain JSON. */
export const isProgressStream = (response) => !!response.headers.get('content-type')?.startsWith(NDJSON)

/**
 * The answer of a progress stream: `onProgress(fields)` hears each `{ progress }` line as it arrives, and the
 * `{ answer }` line settles it. An `{ error }` line throws its message; a stream that ends with neither throws
 * `stopped`.
 */
export async function readAnswer(response, onProgress, stopped = 'It stopped before it answered.') {
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (;;) {
    const { value, done } = await reader.read()
    const lines = (rest + (value ?? '')).split('\n')
    rest = done ? '' : lines.pop()
    for (const line of lines.filter((text) => text.trim())) {
      const message = JSON.parse(line)
      if (message.progress) onProgress?.(message.progress)
      else if (message.error) throw new Error(message.error)
      else if ('answer' in message) return message.answer
    }
    if (done) throw new Error(stopped)
  }
}
