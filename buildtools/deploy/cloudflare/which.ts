import { fileURLToPath } from 'node:url'
import { manifestOf } from '../../script.ts'
import { SITES } from '../sites.ts'

export const STUDIO_FOLDER_ON_DISK = fileURLToPath(new URL('../../../apps/studio', import.meta.url))
export const API_FOLDER_ON_DISK = fileURLToPath(new URL('../../../apps/api', import.meta.url))
const STUDIO_PACKAGE_ON_DISK = fileURLToPath(new URL('../../../packages/studio', import.meta.url))

/** `vp`'s arguments building `@curlytail/studio` and its peers of the repo: what the Worker bundles and the page imports. */
export function studioPackagesBuild(): string[] {
  const peers = Object.keys(manifestOf(STUDIO_PACKAGE_ON_DISK).peerDependencies ?? {}).filter((name) => name.startsWith('@curlytail/'))
  return ['run', ...['@curlytail/studio', ...peers].flatMap((name) => ['--filter', name]), '--cache', 'build']
}

/** Every preview shares `previewBucket`, each in a folder of its own. */
export const STUDIO = { project: 'curlytail', output: 'dist', bucket: 'curlytail-studio', previewBucket: 'curlytail-studio-previews' }

/** The live API's Worker; a branch's is named for its branch beside it. */
export const API = { worker: 'curlytail-api' }

/** A branch as Pages names its previews' alias: lower case, a dash for any run of other characters, 28 at most. */
export const branchSlug = (branch: string): string =>
  branch
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 28)
    .replace(/^-+|-+$/g, '')

/** The live studio (`main`, Pages' production), or `branch`'s preview, each with its bucket. */
export function whichStudio({ branch }: { branch?: string } = {}) {
  const isLive = !branch || branch === 'main'
  return {
    ...STUDIO,
    branch: isLive ? 'main' : (branch as string),
    isLive,
    bucket: isLive ? STUDIO.bucket : STUDIO.previewBucket,
  }
}

/** The live API, or `branch`'s: a Worker of its own on the previews bucket, in a folder named as its studio's alias. */
export function whichApi({ branch }: { branch?: string } = {}) {
  const studio = whichStudio({ branch })
  const folder = studio.isLive ? '' : branchSlug(studio.branch)
  return { ...studio, worker: studio.isLive ? API.worker : `${API.worker}-${folder}`, folder }
}

/** Where the studio a deploy is for answers: the live address, or the branch's alias under it. */
export const studioAddressOf = (api: { isLive: boolean; folder: string }, liveAddress: string): string =>
  `https://${api.isLive ? liveAddress : `${api.folder}.${liveAddress}`}`

/** The server's sign-in settings (`oidcFromEnv()`, `@curlytail/server`), each the API's when it's set here. */
const SERVER_SIGN_IN = [
  'OIDC_ISSUER',
  'OIDC_AUDIENCE',
  'OIDC_CLIENT_ID',
  'OIDC_ALLOW_EMAILS',
  'OIDC_ALLOW_DOMAINS',
  'OIDC_ALLOW_GROUPS',
  'OIDC_ALLOW_CLIENTS',
  'OIDC_EMAIL_CLAIM',
  'OIDC_GROUPS_CLAIM',
  'OIDC_TRUST_UNVERIFIED_EMAIL',
  'OIDC_PERSON_CLAIM',
  'OIDC_ROLE_CLAIM',
  'OIDC_ADMINS',
]

/** The AI module's settings of the API's: the tokens each person may spend a day on its own AI. */
export const AI_SETTINGS = ['AI_DAILY_LIMIT']

type Environment = Record<string, string | undefined>

/** The API's settings: its studio's address for CORS, a preview's folder, its sign-in and its AI's, each that's set here. */
export function apiVars(api: { folder: string }, studioAddress: string, env: Environment = process.env): Record<string, string> {
  const signIn = [...SERVER_SIGN_IN, ...AI_SETTINGS].filter((name) => env[name]?.trim()).map((name) => [name, env[name]!.trim()])
  return { STUDIO_ORIGINS: studioAddress, ...(api.folder && { STUDIO_FOLDER: api.folder }), ...Object.fromEntries(signIn) }
}

/** The page's: the app built in for a library naming none. Its API and sign-in are its `studio.json`'s. */
export const studioBuildEnv = (): Record<string, string> => ({ VITE_APP_ADDRESS: `https://${SITES.app.project}.pages.dev/curlytail` })
