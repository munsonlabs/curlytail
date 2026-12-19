#!/usr/bin/env node
// `vp run deploy`: what's deployed comes from the command, where from the provider (`--provider` or DEPLOY_PROVIDER,
// Cloudflare when neither says), every setting and secret from the environment, never a flag.
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { paint, stop } from '../script.ts'

/** Each function stops the script, saying why, when it can't. */
export interface Provider {
  name: string
  /** Each `[names, when they're needed]`, for the help. */
  settings: string[][]
  deployApi: (which: { branch?: string }) => Promise<void>
  pruneApi: (which: { branch?: string }) => Promise<void>
  deployStudio: (which: { branch?: string }) => Promise<void>
  pruneStudio: (which: { branch?: string }) => Promise<void>
  deploySites: (options: { site?: string; branch: string }) => Promise<void>
  pruneSites: (options: { site?: string; branch?: string }) => Promise<void>
}

// Loaded only when chosen: AWS's needs its packages installed, Cloudflare's nothing, so Prune previews runs it on a bare Node.
const PROVIDERS: Record<string, () => Promise<{ default: Provider }>> = {
  cloudflare: () => import('./cloudflare/index.ts'),
  aws: () => import('./aws/index.ts'),
}

// docs/public/brand/marks/curlytail.svg
const MARK = `
           ⠿⣿⣦⡀
    ⢀⣠⣤⣤⣤⣄⡀ ⠈⠻⣿⣆
  ⢀⣼⣿⠟⠛⠛⠛⠿⣿⣷⣄ ⣿⣿
  ⢸⣿⣿     ⠈⢿⣿⣧⢹⡿
   ⠻⣿⣷⣤⣀⣀⣀⡀⢸⣿⣿ ⠁
 ⢄⡀ ⠈⠙⠛⠿⠿⠿⢃⣾⣿⡏
  ⠉⠳⣦⣤⣤⣤⣴⣾⣿⣿⠟
    ⠈⠻⣿⣿⠿⠟⠋
`

function section(heading: string, rows: string[][]): string {
  const width = Math.max(...rows.map(([left]) => left.length)) + 2
  return [paint('bold', heading), ...rows.map(([left, right]) => `  ${paint('cyan', left.padEnd(width))}${right}`)].join('\n')
}

const helpFor = (provider: Provider): string =>
  [
    `Deploys Curlytail to ${provider.name}, and takes a branch's previews down.`,
    section('Commands, after vp run deploy', [
      ['api', "the live API, letting in its provider's tokens: deploy it before the studio"],
      ['api --branch feat/x', "that branch's preview API, beside the live one"],
      ['studio', 'the live studio, its page calling the live API'],
      ['studio --branch feat/x', "that branch's preview studio, calling that branch's API"],
      ['sites', 'every static site, as this branch (main is the live sites)'],
      ['sites pegboard --branch main', 'one site, as a branch'],
      ['prune --branch feat/x', "a branch's previews: its API (and what it published), its studio and its sites; never what's live"],
      ['prune api --branch feat/x', 'only its API (or prune studio, or prune sites, only those)'],
    ]),
    section('Options', [
      ['--branch <name>', 'the branch a preview is for, or main for the live sites'],
      ['--provider <name>', `where to deploy: ${Object.keys(PROVIDERS).join(' or ')} (cloudflare unless DEPLOY_PROVIDER says)`],
      ['-h, --help', 'this'],
    ]),
    section(`From the environment, for ${provider.name}`, provider.settings),
    paint('dim', 'The static sites are listed in buildtools/deploy/sites.ts.'),
  ].join('\n\n')

const currentBranch = () => execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim()

type Command = (provider: Provider, rest: string[], options: { branch?: string }) => Promise<void>

const COMMANDS: Record<string, Command> = {
  api: (provider, _, { branch }) => provider.deployApi({ branch }),
  studio: (provider, _, { branch }) => provider.deployStudio({ branch }),
  sites: (provider, [site], { branch }) => provider.deploySites({ site, branch: branch ?? currentBranch() }),
  prune: async (provider, [which, site], { branch }) => {
    if (which && !['api', 'studio', 'sites'].includes(which)) stop(`prune takes api, studio or sites, not "${which}".`)
    if (branch === 'main') stop("main is what's live: prune only takes down another branch's previews.")
    if (!which || which === 'api') await provider.pruneApi({ branch })
    if (!which || which === 'studio') await provider.pruneStudio({ branch })
    if (!which || which === 'sites') await provider.pruneSites({ site, branch })
  },
}

function readCommand(args: string[]) {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: { branch: { type: 'string' }, provider: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
    })
  } catch (error) {
    return stop(`${(error as Error).message}\n\nvp run deploy help says how it's used.`)
  }
}

async function chosenProvider(named = process.env.DEPLOY_PROVIDER?.trim() || 'cloudflare'): Promise<Provider> {
  if (!PROVIDERS[named]) stop(`No provider called "${named}": the providers are ${Object.keys(PROVIDERS).join(', ')}.`)
  return (await PROVIDERS[named]()).default
}

const { positionals, values } = readCommand(process.argv.slice(2))
const [command, ...rest] = positionals
const provider = await chosenProvider(values.provider?.trim() || undefined)
if (!command || command === 'help' || values.help) {
  console.log(`${paint('#2e9460' as Parameters<typeof paint>[0], MARK)}\n${helpFor(provider)}`)
  process.exit(0)
}
if (!COMMANDS[command]) stop(`No command "${command}".\n\n${helpFor(provider)}`)
await COMMANDS[command](provider, rest, { branch: values.branch?.trim() || undefined })
