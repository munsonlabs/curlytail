import { NDJSON, type StreamLine } from '../own-login/readAnswer'

// An answer that takes a minute, sent as it's made: to a request that accepts NDJSON, a `{ progress }` line as each
// step happens, then `{ answer }` or `{ error }` (`readAnswer` reads it), and a blank line while nothing's happened,
// so no proxy between takes a quiet connection for a dead one. Only `fetch`'s own streams, so it runs in a Worker as
// on Node. A request that doesn't accept NDJSON waits for its JSON.

export type Run = (progress: (fields: { step: string }) => void, signal: AbortSignal) => Promise<unknown>

// How long the stream stays quiet before it says it's still there.
const STILL_HERE_MS = 15_000

const refusedWith = (error: unknown): number | undefined => {
  const status = (error as { status?: unknown } | undefined)?.status
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined
}

function failed(error: unknown): { error: string } {
  const message = error instanceof Error ? error.message : String(error)
  if (!refusedWith(error)) console.error(`[curlytail-ai] ${message}`)
  return { error: message }
}

function streamed(run: Run, given: AbortSignal): Response {
  const closed = new AbortController()
  const signal = AbortSignal.any([given, closed.signal])
  const encoder = new TextEncoder()
  let stillHere: ReturnType<typeof setInterval> | undefined
  const body = new ReadableStream<Uint8Array>({
    async start(out) {
      const send = (text: string) => !signal.aborted && out.enqueue(encoder.encode(text))
      const line = (fields: StreamLine) => send(`${JSON.stringify(fields)}\n`)
      stillHere = setInterval(() => send('\n'), STILL_HERE_MS)
      const last = await run((fields) => line({ progress: fields }), signal).then(
        (answer) => ({ answer }),
        (error) => (signal.aborted ? undefined : failed(error)),
      )
      clearInterval(stillHere)
      if (last) line(last)
      if (!signal.aborted) out.close()
    },
    // The studio stopped listening: so does the model.
    cancel() {
      clearInterval(stillHere)
      closed.abort()
    },
  })
  return new Response(body, { headers: { 'content-type': NDJSON, 'cache-control': 'no-store' } })
}

export async function answered(request: Request, run: Run): Promise<Response> {
  if (request.headers.get('accept')?.includes(NDJSON)) return streamed(run, request.signal)
  try {
    return Response.json(await run(() => {}, request.signal))
  } catch (error) {
    return Response.json(failed(error), { status: refusedWith(error) ?? 500 })
  }
}
