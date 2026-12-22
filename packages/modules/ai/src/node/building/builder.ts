import { randomUUID } from 'node:crypto'
import type { JsonHandlers } from '../../own-login'
import type { SentHeaders } from '@curlytail/sdk/client'
import type { BuildApp, BuildJob, BuildRequest, BuildStudio, Built, OrProblem } from '../../types/index'
import { refused } from '../refused'
import { type AiTools, defaultTools } from '../tools'
import { type OnBuildStep, build } from './build'

// Builds a studio asks for with no page open: each answers at once with a job, then runs in the background.

export interface BuilderOptions<App extends BuildApp> {
  // The studio's address, or a function answering it once it's known (a dev server's own).
  studio: string | (() => string | undefined)
  // The app installed at an address, loaded here.
  load: (address: string) => Promise<OrProblem<{ app: App }>>
  // The studio as a build reads it and saves to it, signed in with `headers`.
  studioFor: (at: { base: string; headers: SentHeaders }, app?: App) => BuildStudio
  // What it saves with when the request brings no login: this machine's own.
  headers?: SentHeaders
  tools?: Partial<AiTools>
  // Reads a feed on this machine too: only for a builder on this machine, whose studio is too (a dev server's).
  onThisMachine?: boolean
  log?: (line: string) => void
}

// Jobs kept to be asked about, the oldest forgotten first.
const KEPT = 50

// Builds run at once, each a model and a browser on this machine: one more is refused until one's done.
const MOST_RUNNING = 3

const libraryOf = ({ library }: Partial<BuildRequest>) =>
  typeof library === 'string' ? { id: library } : library && typeof library.id === 'string' ? library : undefined

function refusal(request: Partial<BuildRequest>, studio: string | undefined): string | undefined {
  if (typeof request.prompt !== 'string' || !request.prompt.trim()) return 'Say what to build: "prompt".'
  if (!libraryOf(request)?.id.trim()) return 'Name the library to build: "library", its id, or { "id", "name" }.'
  if (request.samples !== undefined && !Array.isArray(request.samples)) return '"samples" is a list of the app’s data to build for.'
  if (request.app !== undefined && (typeof request.app !== 'string' || !/^https?:\/\//.test(request.app.trim())))
    return '"app" is the address the library’s app is installed at, its app.json’s folder.'
  if (!studio) return 'This AI knows no studio to build for.'
  return undefined
}

export function createBuilder<App extends BuildApp>({ studio, load, studioFor, headers = {}, tools, onThisMachine, log }: BuilderOptions<App>) {
  const jobs = new Map<string, BuildJob>()
  const using = { ...defaultTools, ...tools }
  const studioNow = () => (typeof studio === 'function' ? studio() : studio)?.replace(/\/+$/, '')

  // The app is found and loaded before anything's saved, so a build that can't start leaves no library behind.
  async function run(request: BuildRequest, base: string, saving: SentHeaders, step: OnBuildStep): Promise<OrProblem<Built>> {
    const library = libraryOf(request)!
    const client = studioFor({ base, headers: saving })
    const isNew = !(await client.libraries()).some((each) => each.id === library.id)
    const named = isNew ? undefined : await client.appAddress(library.id)
    const address = request.app?.trim().replace(/\/+$/, '') ?? named
    // The app's code runs here, so a build only takes an app for a library that names none yet.
    if (named && address !== named) return { problem: `${library.id}'s app is ${named}: change it in the studio, not by a build.` }
    if (!address) return { problem: `${library.id} names no app: say where its app is installed, "app", the folder its app.json is in.` }
    step(`Loading the app installed at ${address}`, { phase: 'site' })
    const loaded = await load(address)
    if (loaded.problem !== undefined) return loaded
    if (isNew) {
      await client.createLibrary(library.id, library.name)
      await client.saveLayouts(library.id, [])
    }
    if (address !== named) await client.setAppAddress(library.id, address)
    return build({ request, library, app: loaded.app, studio: studioFor({ base, headers: saving }, loaded.app), tools: using, onThisMachine, step })
  }

  function start({ login, ...request }: BuildRequest): OrProblem<{ job: BuildJob }> {
    const base = studioNow()
    const problem = refusal(request, base)
    if (problem) return { problem }
    if ([...jobs.values()].filter((each) => each.status === 'running').length >= MOST_RUNNING)
      return { problem: `This AI is running ${MOST_RUNNING} builds already: ask again once one’s done.` }
    const job: BuildJob = { job: randomUUID(), status: 'running', library: libraryOf(request)!.id, startedAt: new Date().toISOString(), steps: [] }
    const step: OnBuildStep = (text, fields) => {
      job.steps.push({ at: new Date().toISOString(), text, ...fields })
      log?.(`    [${job.library}] ${text}`)
    }
    jobs.set(job.job, job)
    if (jobs.size > KEPT) jobs.delete(jobs.keys().next().value!)
    const saving = login ? { Authorization: login } : headers
    const fail = (error: string) => {
      Object.assign(job, { status: 'failed', error })
      log?.(`✗ ${job.library} didn't build: ${error}`)
    }
    run(request, base!, saving, step)
      .then(
        (made) => {
          if (made.problem !== undefined) return fail(made.problem)
          Object.assign(job, { status: 'done', ...made })
          log?.(`✓ built ${job.library}`)
        },
        (error: Error) => fail(error.message),
      )
      .finally(() => (job.endedAt = new Date().toISOString()))
    return { job }
  }

  function status({ job }: { job?: string }): OrProblem<{ job: BuildJob }> {
    const found = typeof job === 'string' ? jobs.get(job) : undefined
    return found ? { job: found } : { problem: `No build ${job}: it isn’t one of the last ${KEPT} this AI started.` }
  }

  return { start, status }
}

export type Builder = ReturnType<typeof createBuilder>

// A builder's two routes, at the paths the studio's own hand a build to: each answers the job, or refuses in a sentence.
export function buildRoutes(builder: Pick<Builder, 'start' | 'status'>, paths = { start: '/api/build', status: '/api/build/status' }): JsonHandlers {
  const answer = (made: OrProblem<{ job: BuildJob }>) => {
    if (made.problem !== undefined) throw refused(made.problem)
    return made.job
  }
  return {
    [paths.start]: (body: BuildRequest) => answer(builder.start(body)),
    [paths.status]: (body: { job?: string }) => answer(builder.status(body)),
  }
}
