import { ServerError } from '@curlytail/sdk/server'
import type { AiRouteContext, AiStore, HostedToday } from '../types/index'
import { MAX_TOKENS, type Spent } from './askClaudeApi'

// What the API's own AI has spent, by day, person and job, in the studio's storage (`usage/<day>.json` of the module's
// own folder), and a person's limit a day (`AI_DAILY_LIMIT`, in tokens; unset, none). A day is UTC's.

interface JobUsage {
  answers: number
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
}

// A day's use: by who asked, then by job.
type DayUsage = Record<string, Record<string, JobUsage>>

// The answers being written, by who asked: when each started.
type Asking = Record<string, number[]>

const DAY = /^\d{4}-\d{2}-\d{2}$/
const ASKING_FILE = 'usage/asking.json'

// An answer being written holds the most it can write against its asker's limit. One held longer than this ended
// without being counted (its Worker stopped), so it's let go.
const HELD_AT_MOST_MS = 60 * 60_000

export const dayOf = (now: Date) => now.toISOString().slice(0, 10)

const fileOf = (day: string) => `usage/${day}.json`

const nextMidnight = (now: Date) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1))

// Who's counted: the person the sign-in let in, a script by its client, else everyone let in as one.
const whoAsked = ({ person, access }: Pick<AiRouteContext, 'person' | 'access'>) => person ?? access?.client ?? 'anyone'

// Every token an answer read or wrote, cached or not.
const tokensOf = (job: JobUsage) => job.input + job.output + job.cacheRead + job.cacheWrite

const usedBy = (day: DayUsage, who: string) => Object.values(day[who] ?? {}).reduce((sum, job) => sum + tokensOf(job), 0)

const dayUsage = (store: AiStore, day: string) => store.studio.readJson<DayUsage>(fileOf(day), {})

// A limit set wrong is the admin's mistake, said on every call rather than read as no limit.
function limitIn({ env }: Pick<AiRouteContext, 'env'>): { limit?: number; problem?: string } {
  const set = String(env?.AI_DAILY_LIMIT ?? '').trim()
  if (!set) return {}
  if (/^[1-9]\d*$/.test(set)) return { limit: Number(set) }
  return {
    problem: `AI_DAILY_LIMIT is "${set}": it's a whole number of tokens above 0, such as 500000, or unset for no limit. The API's own AI answers nothing until it's put right.`,
  }
}

export async function today(context: AiRouteContext, now = new Date()): Promise<HostedToday> {
  const { limit, problem } = limitIn(context)
  return {
    used: usedBy(await dayUsage(context.store, dayOf(now)), whoAsked(context)),
    ...(limit && { limit }),
    ...(problem && { problem }),
    resetsAt: nextMidnight(now).toISOString(),
  }
}

function untilIn(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000))
  return minutes < 60
    ? `${minutes} minute${minutes === 1 ? '' : 's'}`
    : `${Math.round(minutes / 60)} hour${Math.round(minutes / 60) === 1 ? '' : 's'}`
}

function pastLimit(used: number, limit: number, now: Date): Response {
  const resetsAt = nextMidnight(now).toISOString()
  const ms = Date.parse(resetsAt) - now.getTime()
  const error = `You’ve used today’s AI: ${used.toLocaleString('en')} of ${limit.toLocaleString('en')} tokens. It resets at midnight UTC, in ${untilIn(ms)}.`
  return Response.json({ error, resetsAt }, { status: 429, headers: { 'retry-after': String(Math.ceil(ms / 1000)) } })
}

const stillAsking = () =>
  Response.json(
    { error: 'Your other answers still being written could use the rest of today’s AI: ask again once they’re done.' },
    { status: 429, headers: { 'retry-after': '60' } },
  )

const heldNow = (asking: Asking, now: Date): Asking =>
  Object.fromEntries(Object.entries(asking).map(([who, started]) => [who, started.filter((at) => now.getTime() - at < HELD_AT_MOST_MS)]))

/**
 * Lets an answer start while its asker is under their limit, counting the most each of their answers still being
 * written can spend, and holds as much for this one until it's counted: `started` says when, for `finishAnswer`. Past
 * the limit, a 429 saying when it resets. With no limit, nothing is held.
 */
export async function startAnswer(context: AiRouteContext, now = new Date()): Promise<Response | { started?: number }> {
  const { limit, problem } = limitIn(context)
  if (problem) {
    console.error(`[curlytail-ai] ${problem}`)
    throw new ServerError(problem, 503)
  }
  if (limit === undefined) return {}
  const who = whoAsked(context)
  const started = now.getTime()
  return context.store.oneAtATime(async () => {
    const used = usedBy(await dayUsage(context.store, dayOf(now)), who)
    if (used >= limit) return pastLimit(used, limit, now)
    const asking = heldNow(await context.store.studio.readJson<Asking>(ASKING_FILE, {}), now)
    const mine = asking[who] ?? []
    if (used + mine.length * MAX_TOKENS >= limit) return stillAsking()
    await context.store.studio.writeJson(ASKING_FILE, { ...asking, [who]: [...mine, started] })
    return { started }
  })()
}

function added(kept: JobUsage | undefined, { usage }: Spent): JobUsage {
  const was = kept ?? { answers: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
  return {
    answers: was.answers + 1,
    input: was.input + usage.input_tokens,
    output: was.output + usage.output_tokens,
    cacheRead: was.cacheRead + (usage.cache_read_input_tokens ?? 0),
    cacheWrite: was.cacheWrite + (usage.cache_creation_input_tokens ?? 0),
  }
}

/** Adds what an answer spent to today's use, and lets go of what it held, a change at a time. */
export async function finishAnswer(context: AiRouteContext, { started }: { started?: number }, spent: readonly Spent[], now = new Date()) {
  if (started === undefined && !spent.length) return
  const who = whoAsked(context)
  const file = fileOf(dayOf(now))
  await context.store.oneAtATime(async () => {
    if (spent.length) {
      const day = await context.store.studio.readJson<DayUsage>(file, {})
      const jobs = { ...day[who] }
      for (const each of spent) jobs[each.job] = added(jobs[each.job], each)
      await context.store.studio.writeJson(file, { ...day, [who]: jobs })
    }
    if (started !== undefined) {
      const asking = await context.store.studio.readJson<Asking>(ASKING_FILE, {})
      const mine = [...(asking[who] ?? [])]
      const at = mine.indexOf(started)
      if (at !== -1) mine.splice(at, 1)
      await context.store.studio.writeJson(ASKING_FILE, { ...asking, [who]: mine })
    }
  })()
}

/** A day's use as the studio reads it: everyone's for an admin, else only the asker's own. */
export async function usageFor(context: AiRouteContext, day: string): Promise<DayUsage> {
  if (!DAY.test(day)) throw new ServerError(`A day is written 2026-01-31: not "${day}".`)
  const usage = await dayUsage(context.store, day)
  if (!context.access || context.access.admin) return usage
  const who = whoAsked(context)
  return usage[who] ? { [who]: usage[who] } : {}
}
