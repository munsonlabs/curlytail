#!/usr/bin/env node
// `vp run deploy`: what's deployed comes from the command, every setting and secret from the environment, never a flag.
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { paint, stop } from '../script.ts'
import { deployApi, pruneApi } from './cloudflare/api.ts'
import { deploySites, pruneSites } from './cloudflare/sites.ts'
import { deployStudio, pruneStudio } from './cloudflare/studio.ts'
import { deployAddresses } from './cloudflare/which.ts'

/** Each `[names, when they're needed]`, for the help. */
const SETTINGS = [
  ['CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID', 'every command'],
  ['OIDC_ISSUER, OIDC_AUDIENCE', 'api and studio: the provider people sign in with, and the API its tokens are for'],
  ['OIDC_CLIENT_ID', 'studio: the page’s client of that provider; api too, for tokens that carry no audience'],
  ['OIDC_ALLOW_EMAILS, OIDC_ALLOW_DOMAINS, OIDC_ALLOW_GROUPS, OIDC_ALLOW_CLIENTS', 'api, optional: who of the provider’s may in'],
  ['OIDC_ROLE_CLAIM, OIDC_ADMINS', 'api, optional: the claim each one’s role is in, and who’s an admin whatever it says'],
  ['OIDC_*', 'api, optional: every other OIDC_ setting the server reads, OIDC_EMAIL_CLAIM among them'],
  ['CURLYTAIL_CLIENT_ID, CURLYTAIL_CLIENT_SECRET', 'api, optional: the deploy’s own client of the provider, for the publishing check'],
  ['ANTHROPIC_API_KEY', 'api, optional: a secret of the API’s, so it answers the AI itself on the Claude API'],
  ['AI_DAILY_LIMIT', 'api, optional: the tokens each person may spend a day on the API’s own AI'],
  ['DEPLOY_PREVIEWS', 'sites, optional: true for a branch’s sites to call that branch’s own API, not the live one'],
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
    'A deploy is for the branch checked out, or the one --branch names: main is what’s live, any other branch its\npreview. prune always names its branch.',
    section('Commands, after vp run deploy', [
      ['api', "the API, letting in its provider's tokens: deploy it before the studio"],
      ['api --branch feat/x', "that branch's preview API, beside the live one"],
      ['studio', "the studio, its page calling the branch's API"],
      ['studio --branch feat/x', "that branch's preview studio, calling that branch's API"],
      ['sites', 'every static site'],
      ['addresses --branch feat/x', "where that branch's API, studio and app answer, from cloudflare/addresses.ts"],
      ['sites pegboard --branch main', 'one site, as a branch'],
      ['prune --branch feat/x', "a branch's previews: its API (and what it published), its studio and its sites; never what's live"],
      ['prune api --branch feat/x', 'only its API (or prune studio, or prune sites, only those)'],
    ]),
    section('Options', [
      ['--branch <name>', 'the branch to deploy as, in place of the one checked out'],
      ['-h, --help', 'this'],
    ]),
    section('From the environment, for Cloudflare', SETTINGS),
    paint(
      'dim',
      'Where the API, studio and app answer is in buildtools/deploy/cloudflare/addresses.ts; the static sites are in\nbuildtools/deploy/sites.ts.',
    ),
  ].join('\n\n')

function currentBranch(): string {
  const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim()
  return branch === 'HEAD' ? stop('No branch is checked out: name the one to deploy as with --branch.') : branch
}

// Each stops the script, saying why, when it can't.
type Command = (rest: string[], options: { branch?: string }) => Promise<void>

const COMMANDS: Record<string, Command> = {
  api: (_, { branch }) => deployApi({ branch: branch ?? currentBranch() }),
  studio: (_, { branch }) => deployStudio({ branch: branch ?? currentBranch() }),
  sites: ([site], { branch }) => deploySites({ site, branch: branch ?? currentBranch() }),
  addresses: async (_, { branch }) => {
    const addresses = deployAddresses({ branch: branch ?? currentBranch() })
    console.log(`STUDIO_API=${addresses.api}\nSTUDIO_ORIGINS=${addresses.studio}\nSTUDIO_FOLDER=${addresses.folder}\nSTUDIO_APP=${addresses.app}`)
  },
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
  console.log(`${paint('green', MARK)}\n${help()}`)
  process.exit(0)
}
if (!COMMANDS[command]) stop(`No command "${command}".\n\n${help()}`)
await COMMANDS[command](rest, { branch: values.branch?.trim() || undefined })
