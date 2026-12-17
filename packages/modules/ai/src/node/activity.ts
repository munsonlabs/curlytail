import type { JsonHandler, JsonHandlers } from '@munsonlabs/ghostwriter'

// What the AI's server is doing, a line at a time, for the terminal it runs in: each request as it comes, the steps
// the studio is shown, and how it ended.

export type Log = (line: string) => void

// Asked over and over while a build runs: said by the build itself, not each time it's asked.
const QUIET = new Set(['/api/build/status', '/api/ai/build/status'])
const MOST = 80

const clock = () => new Date().toTimeString().slice(0, 8)
const short = (text: string) => (text.length > MOST ? `${text.slice(0, MOST - 1)}…` : text)
const seconds = (since: number) => `${((Date.now() - since) / 1000).toFixed(1)}s`

// What a request asks for, in a few words: its prompt, else the site it reads, else the library it's for.
export function askedFor(body: unknown): string {
  const { prompt, site, url, library } = (body ?? {}) as Record<string, unknown>
  const words = [prompt, site, url, typeof library === 'string' ? library : (library as { id?: unknown } | undefined)?.id].find(
    (each) => typeof each === 'string' && each.trim(),
  ) as string | undefined
  return words ? short(words.trim().replace(/\s+/g, ' ')) : ''
}

// A line, with the time it's said at.
export const timed =
  (log: Log): Log =>
  (line) =>
    log(`${clock()}  ${line}`)

// `handle` saying what it does to `log`: that it's begun, each step it sends the studio, and how it ended.
export function loggedRoute(path: string, handle: JsonHandler, log: Log): JsonHandler {
  return async (body, signal, progress) => {
    const since = Date.now()
    const asked = askedFor(body)
    log(`→ ${path}${asked ? `  "${asked}"` : ''}`)
    const said = (fields: Record<string, unknown>) => {
      if (typeof fields.step === 'string') log(`    ${fields.step}`)
      progress(fields)
    }
    try {
      const answer = await handle(body, signal, said)
      log(`✓ ${path}  ${seconds(since)}`)
      return answer
    } catch (error) {
      log(signal.aborted ? `· ${path}  stopped by the studio, ${seconds(since)}` : `✗ ${path}  ${(error as Error).message}`)
      throw error
    }
  }
}

export const loggedRoutes = (routes: JsonHandlers, log: Log): JsonHandlers =>
  Object.fromEntries(Object.entries(routes).map(([path, handle]) => [path, QUIET.has(path) ? handle : loggedRoute(path, handle, log)]))
