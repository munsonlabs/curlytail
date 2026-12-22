import type { Context } from 'hono'
import { stream } from 'hono/streaming'
import { type LastLine, NDJSON, type ProgressFields, type StreamLine } from './readAnswer'

export type { LastLine, ProgressFields, StreamLine } from './readAnswer'

/** Whether a request (Hono's context) asked to hear progress as its answer is made. */
export const wantsProgress = (c: Context) => !!c.req.header('accept')?.includes(NDJSON)

/**
 * Answers a request (Hono's context) as a progress stream, for `readAnswer` (`./readAnswer`) to read: `run(progress)`
 * makes the answer, `progress(fields)` writing a `{ progress }` line as it goes, and what it resolves is the last
 * line, `{ answer }` or `{ error }` (nothing, and the stream just ends). Only Hono's streaming, so it runs in a Worker
 * as in Node.
 */
export function streamAnswer(c: Context, run: (progress: (fields: ProgressFields) => Promise<unknown>) => Promise<LastLine | undefined>) {
  c.header('Content-Type', NDJSON)
  return stream(c, async (out) => {
    const line = (fields: StreamLine) => out.write(`${JSON.stringify(fields)}\n`)
    const last = await run((fields) => line({ progress: fields }))
    if (last) await line(last)
  })
}
