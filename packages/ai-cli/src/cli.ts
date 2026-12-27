import { parseArgs } from 'node:util'
import { AIS, type AiTools, type Tunnel, chooseAi, editWidget, evaluate, openTunnel } from '@curlytail/ai/node'
import { agentTools, appOfOption, editSchema, machineFiles, readJson, serveAgent } from './agent'
import { scoredInWords, totalInWords } from './scores'
import { serveAi } from './serve'
import { USAGE } from './usage'

export interface Running {
  out?: (line: string) => void
  err?: (line: string) => void
  tunnel?: typeof openTunnel
  tools?: Partial<AiTools>
  env?: Record<string, string | undefined>
  // Stops what's running: `serve`'s server, as Ctrl+C would.
  signal?: AbortSignal
  // `mcp`'s protocol, and `edit`'s edits given as `-`: stdin and stdout.
  input?: NodeJS.ReadableStream
  output?: NodeJS.WritableStream
}

// A token of its own is long and random; a kept one shorter could be guessed, and --tunnel puts it on the internet.
const SHORTEST_TOKEN = 24

// What the person typed wrong, said in a sentence: the command ends with 1.
class Mistyped extends Error {}

const isWebAddress = (given: string) => URL.canParse(given) && /^https?:$/.test(new URL(given).protocol)
const isAi = (given: string) => Object.hasOwn(AIS, given)

function originOf(given: string, option: string): string {
  if (!isWebAddress(given)) throw new Mistyped(`${option} is the studio's address, http or https: ${given} isn't one.`)
  return new URL(given).origin
}

// As a build names it: no trailing slash.
function appOf(given: string): string {
  if (!isWebAddress(given)) throw new Mistyped(`--app is where an app is installed, http or https: ${given} isn't one.`)
  return given.trim().replace(/\/+$/, '')
}

function portOf(given: string): number {
  const port = Number(given)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Mistyped(`--port is a number from 0 to 65535: ${given} isn't one.`)
  return port
}

function keptToken(env: Running['env'] & object): string | undefined {
  const token = env.CURLYTAIL_AI_TOKEN || undefined
  if (token !== undefined && token.length < SHORTEST_TOKEN)
    throw new Mistyped(`CURLYTAIL_AI_TOKEN is at least ${SHORTEST_TOKEN} characters, so it can't be guessed: make a longer one.`)
  return token
}

// `--ai` and `--model`, else what the environment says, told to the AI module (`chooseAi`) as it is: the environment's left alone.
function checkedAiChoice(env: Running['env'] & object, given: { ai?: string; model?: string }) {
  if (given.ai !== undefined && !isAi(given.ai)) throw new Mistyped(`--ai is claude or codex: ${given.ai} isn't one.`)
  const ai = given.ai || env.CURLYTAIL_AI
  if (ai && !isAi(ai)) throw new Mistyped(`CURLYTAIL_AI is claude or codex: ${ai} isn't one.`)
  const chosen = { ai, model: given.model || env.CURLYTAIL_AI_MODEL }
  chooseAi(chosen)
  return chosen
}

const SERVE_OPTIONS = {
  origin: { type: 'string', multiple: true },
  studio: { type: 'string' },
  app: { type: 'string', multiple: true },
  port: { type: 'string', default: '4317' },
  'on-this-machine': { type: 'boolean' },
  tunnel: { type: 'boolean' },
  ai: { type: 'string' },
  model: { type: 'string' },
} as const

async function serve(
  args: string[],
  { out, err, tunnel = openTunnel, tools, env, signal }: Required<Pick<Running, 'out' | 'err' | 'env'>> & Running,
) {
  const { values } = parseArgs({ args, options: SERVE_OPTIONS, strict: true })
  const { ai, model } = checkedAiChoice(env, values)
  const studio = values.studio === undefined ? undefined : originOf(values.studio, '--studio')
  const origins = [...new Set([...(values.origin ?? []).map((given) => originOf(given, '--origin')), ...(studio ? [studio] : [])])]
  if (!origins.length) throw new Mistyped('Name the studio whose pages it answers: --origin https://studio.example.com. It answers no other site.')
  const apps = (values.app ?? []).map(appOf)
  if (studio && !apps.length)
    throw new Mistyped('A build runs its app’s code on this machine: name each app it may load, --app https://app.example.com/curlytail.')
  const onThisMachine = values['on-this-machine']
  if (onThisMachine && values.tunnel)
    throw new Mistyped('--on-this-machine lets a build read feeds on this machine, so it never runs with --tunnel, open to the internet.')
  const port = portOf(values.port)
  const token = keptToken(env)
  const served = await serveAi({ port, token, origins, studio, apps, onThisMachine, log: out, tools }).catch((error: NodeJS.ErrnoException) => {
    throw error.code === 'EADDRINUSE' ? new Mistyped(`Port ${port} is taken: stop what's on it, or pick another with --port.`) : error
  })
  let code = 0
  const stopped = new Promise<number>((resolve) => served.server.once('close', () => resolve(code)))
  signal?.addEventListener('abort', () => served.server.close())
  let open: Tunnel | undefined
  if (values.tunnel) {
    out('Opening a tunnel…')
    open = await tunnel(served.url, {
      onFetch: () => out('No cloudflared here: fetching Cloudflare’s, through npx, the first time…'),
      onStop: (exit) => {
        err(`The tunnel stopped (${exit}): the studio can't reach this any more. Start it again for a new address.`)
        code = 1
        served.server.close()
      },
    }).catch((error: Error) => {
      served.server.close()
      throw new Mistyped(error.message)
    })
  }
  const login = ai === 'codex' ? 'Codex (ChatGPT)' : 'Claude Code'
  out(`Curlytail AI is running on your ${login} login${model ? `, asking ${model} for everything` : ''}.

  URL    ${open?.url ?? served.url}
  Token  ${served.token}

Paste both into the studio's Settings → AI. It answers only ${origins.join(' and ')}, and only while this runs.${
    studio
      ? `\nIt builds libraries for ${studio} too: /api/ai/build there, naming this AI ("ai": { "url", "token" }), with only the apps at ${apps.join(' and ')}${onThisMachine ? ', reading feeds on this machine too' : ''}.`
      : ''
  }${open ? '\nIt’s reachable from the internet through a Cloudflare quick tunnel, a new address each run: keep the token to yourself.' : ''}

What it's doing shows below. Stop with Ctrl+C.
`)
  return stopped
}

const KIT_OPTIONS = { app: { type: 'string' }, studio: { type: 'string' }, 'allow-live': { type: 'boolean' } } as const

type KitCommand = 'mcp' | 'schema' | 'edit'

// The kit's commands, which ask no AI: the kit's tools for an agent over MCP (`mcp`), and from a terminal the edits the
// kit allows (`schema`) and edits applied to a widget's file (`edit`).
async function kitCommand(
  command: KitCommand,
  args: string[],
  { out, input = process.stdin, output = process.stdout }: Running & { out: (line: string) => void },
) {
  const { values, positionals } = parseArgs({ args, options: KIT_OPTIONS, allowPositionals: true, strict: true })
  const studio = values.studio === undefined ? undefined : originOf(values.studio, '--studio')
  const loaded = await appOfOption(values.app)
  if (loaded.problem !== undefined) throw new Mistyped(loaded.problem)
  if (command === 'schema') {
    out(editSchema(loaded.app))
    return 0
  }
  const tools = agentTools(loaded.app, studio, values['allow-live'])
  if (command === 'mcp') {
    // stdout carries the protocol: anything else printed goes to stderr.
    if (output === process.stdout) console.log = console.info = console.error
    await serveAgent(tools, { input, output })
    return 0
  }
  const [path, edits = '-'] = positionals
  if (!path) throw new Mistyped('Name the widget file to edit, then the edits: a file, or - for stdin.')
  const read = await readJson(edits, input)
  if (read.problem !== undefined) throw new Mistyped(read.problem)
  const answer = await editWidget(loaded.app.kit, { path, edits: read.json }, machineFiles)
  const { text, isError } = typeof answer === 'string' ? { text: answer, isError: false } : answer
  if (isError) throw new Mistyped(text)
  out(text)
  return 0
}

const EVAL_OPTIONS = {
  app: { type: 'string' },
  site: { type: 'string' },
  cover: { type: 'string' },
  json: { type: 'boolean' },
  ai: { type: 'string' },
  model: { type: 'string' },
} as const

// A library built for each feed with the app's kit and the AI's settings, nothing saved, each scored as it's done and
// then a total: 1 when any failed.
async function evalFeeds(args: string[], { out, tools, env }: Running & { out: (line: string) => void; env: NonNullable<Running['env']> }) {
  const { values, positionals: feeds } = parseArgs({ args, options: EVAL_OPTIONS, allowPositionals: true, strict: true })
  checkedAiChoice(env, values)
  if (!feeds.length) throw new Mistyped('Name a feed to build for: curlytail-ai eval <feed address>… --app <address>.')
  const bad = feeds.find((feed) => !isWebAddress(feed))
  if (bad) throw new Mistyped(`A feed is an http or https address: ${bad} isn't one.`)
  if (values.cover !== undefined && values.cover !== 'kit') throw new Mistyped(`--cover is kit: ${values.cover} isn't it.`)
  const loaded = await appOfOption(values.app)
  if (loaded.problem !== undefined) throw new Mistyped(loaded.problem)
  const onScored = values.json ? undefined : (scored: Parameters<typeof scoredInWords>[0]) => out(scoredInWords(scored))
  const evaluated = await evaluate({
    feeds,
    app: loaded.app,
    site: values.site,
    cover: values.cover ? 'kit' : undefined,
    tools,
    onThisMachine: true,
    onScored,
  })
  out(values.json ? JSON.stringify(evaluated, null, 2) : totalInWords(evaluated))
  return evaluated.total.built === evaluated.total.feeds ? 0 : 1
}

const KIT_COMMANDS: string[] = ['mcp', 'schema', 'edit'] satisfies KitCommand[]

// The command's run: what it prints goes to `out` and `err`, and it resolves the exit code once it's done (`serve` once
// its server stops).
export async function run(argv: string[], running: Running = {}): Promise<number> {
  const { out = console.log, err = console.error, env = process.env } = running
  const [command, ...args] = argv
  try {
    if (command === 'serve') return await serve(args, { ...running, out, err, env })
    if (command === 'eval') return await evalFeeds(args, { ...running, out, env })
    if (KIT_COMMANDS.includes(command!)) return await kitCommand(command as KitCommand, args, { ...running, out })
    out(USAGE)
    return command === undefined || command === '--help' || command === 'help' ? 0 : 1
  } catch (error) {
    if (!(error instanceof Mistyped) && !((error as NodeJS.ErrnoException).code ?? '').startsWith('ERR_PARSE_ARGS')) throw error
    err((error as Error).message)
    return 1
  }
}
