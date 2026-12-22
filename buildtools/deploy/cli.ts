#!/usr/bin/env node
// `vp run deploy`: what's deployed comes from the command, every setting and secret from the environment, never a flag.
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { paint, stop } from '../script.ts'
import { deployApi, pruneApi } from './cloudflare/apiApp.ts'
import { deploySites, pruneSites } from './cloudflare/pages.ts'
import { deployStudio, pruneStudio } from './cloudflare/studio.ts'

/** Each `[names, when they're needed]`, for the help. */
const SETTINGS = [
  ['CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID', 'every command'],
  ['OIDC_ISSUER, OIDC_AUDIENCE', 'api and studio: the provider people sign in with, and the API its tokens are for'],
  ['API_ADDRESS', 'api, studio and sites, optional: the live API’s own domain, in place of its workers.dev address'],
  ['OIDC_ALLOW_EMAILS, OIDC_ALLOW_DOMAINS, OIDC_ALLOW_GROUPS, OIDC_ALLOW_CLIENTS', 'api, optional: who of the provider’s may in'],
  ['OIDC_ROLE_CLAIM, OIDC_ADMINS', 'api, optional: the claim each one’s role is in, and who’s an admin whatever it says'],
  ['CURLYTAIL_CLIENT_ID, CURLYTAIL_CLIENT_SECRET', 'api, optional: the deploy’s own client of the provider, for the publishing check'],
]

// buildtools/brand/marks/curlytail.svg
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

const help = (): string =>
  [
    "Deploys Curlytail to Cloudflare, and takes a branch's previews down.",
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
      ['-h, --help', 'this'],
    ]),
    section('From the environment, for Cloudflare', SETTINGS),
    paint('dim', 'The static sites are listed in buildtools/deploy/sites.ts.'),
  ].join('\n\n')

const currentBranch = () => execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim()

// Each stops the script, saying why, when it can't.
type Command = (rest: string[], options: { branch?: string }) => Promise<void>

const COMMANDS: Record<string, Command> = {
  api: (_, { branch }) => deployApi({ branch }),
  studio: (_, { branch }) => deployStudio({ branch }),
  sites: ([site], { branch }) => deploySites({ site, branch: branch ?? currentBranch() }),
  prune: async ([which, site], { branch }) => {
    if (which && !['api', 'studio', 'sites'].includes(which)) stop(`prune takes api, studio or sites, not "${which}".`)
    if (branch === 'main') stop("main is what's live: prune only takes down another branch's previews.")
    if (!which || which === 'api') await pruneApi({ branch })
    if (!which || which === 'studio') await pruneStudio({ branch })
    if (!which || which === 'sites') await pruneSites({ site, branch })
  },
}

function readCommand(args: string[]) {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      options: { branch: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
    })
  } catch (error) {
    return stop(`${(error as Error).message}\n\nvp run deploy help says how it's used.`)
  }
}

const { positionals, values } = readCommand(process.argv.slice(2))
const [command, ...rest] = positionals
if (!command || command === 'help' || values.help) {
  console.log(`${paint('#2e9460' as Parameters<typeof paint>[0], MARK)}\n${help()}`)
  process.exit(0)
}
if (!COMMANDS[command]) stop(`No command "${command}".\n\n${help()}`)
await COMMANDS[command](rest, { branch: values.branch?.trim() || undefined })
