/**
 * Reading a route's answer as it's made, from a web page: nothing here needs Node, so a page's bundle takes it as it
 * is. A request that accepts `NDJSON` is answered a JSON object a line: `{ progress }` as each thing happens, then
 * `{ answer }` or `{ error }` on the last (`jsonRoutes` and `streamAnswer` write it). Its types are here too, so a
 * page's types need nothing of Node's.
 */

/** What a progress line holds: whatever the route says of how far it's got. */
export type ProgressFields = Record<string, unknown>

/** The last line of a progress stream: the answer, or what went wrong. */
export type LastLine = { answer: unknown } | { error: string }

/** A line of a progress stream: progress as it goes, then the last line. */
export type StreamLine = { progress: ProgressFields } | LastLine

/** The type a request accepts to hear progress, a JSON object a line. */
export const NDJSON = 'application/x-ndjson'

/** What a request sends as `Accept` to hear progress where the server gives it, and the answer alone where it doesn't. */
export const ACCEPT_PROGRESS = `${NDJSON}, application/json`

/** Whether a response is a progress stream, to read with `readAnswer`: one from an older server is plain JSON. */
export const isProgressStream = (response: Response) => !!response.headers.get('content-type')?.startsWith(NDJSON)

/** A line as it's read: any of a stream line's fields, so a line holding none of them is passed over. */
interface ReadLine {
  progress?: ProgressFields
  error?: string
  answer?: unknown
}

/**
 * The answer of a progress stream: `onProgress(fields)` hears each `{ progress }` line as it arrives, and the
 * `{ answer }` line settles it. An `{ error }` line throws its message; a stream that ends with neither throws
 * `stopped`.
 */
export async function readAnswer<Answer = unknown>(
  response: Response,
  onProgress?: (fields: ProgressFields) => void,
  stopped = 'It stopped before it answered.',
): Promise<Answer> {
  if (!response.body) throw new Error(stopped)
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (;;) {
    const { value, done } = await reader.read()
    const lines = (rest + (value ?? '')).split('\n')
    rest = done ? '' : (lines.pop() ?? '')
    for (const line of lines.filter((text) => text.trim())) {
      const message: ReadLine = JSON.parse(line)
      if (message.progress) onProgress?.(message.progress)
      else if (message.error) throw new Error(message.error)
      else if ('answer' in message) return message.answer as Answer
    }
    if (done) throw new Error(stopped)
  }
}
