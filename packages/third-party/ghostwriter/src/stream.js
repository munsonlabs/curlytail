import { stream } from 'hono/streaming'
import { NDJSON } from './client.js'

/** Whether a request (Hono's context) asked to hear progress as its answer is made. */
export const wantsProgress = (c) => !!c.req.header('accept')?.includes(NDJSON)

/**
 * Answers a request (Hono's context) as a progress stream, for `readAnswer` (`./client`) to read: `run(progress)`
 * makes the answer, `progress(fields)` writing a `{ progress }` line as it goes, and what it resolves is the last
 * line, `{ answer }` or `{ error }` (nothing, and the stream just ends). Only Hono's streaming, so it runs in a Worker
 * as in Node.
 */
export function streamAnswer(c, run) {
  c.header('Content-Type', NDJSON)
  return stream(c, async (out) => {
    const line = (fields) => out.write(`${JSON.stringify(fields)}\n`)
    const last = await run((fields) => line({ progress: fields }))
    if (last) await line(last)
  })
}
