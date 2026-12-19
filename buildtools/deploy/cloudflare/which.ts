import { fileURLToPath } from 'node:url'
import { SITES } from '../sites.ts'

export const STUDIO_FOLDER_ON_DISK = fileURLToPath(new URL('../../../apps/studio', import.meta.url))

/** Every preview shares `previewBucket`, each in a folder of its own. */
export const STUDIO = { project: 'curlytail', output: 'dist', bucket: 'curlytail-studio', previewBucket: 'curlytail-studio-previews' }

export type Studio = ReturnType<typeof whichStudio>

/** The live studio (`main`, Pages' production), or `branch`'s preview, each environment with its bucket. */
export function whichStudio({ branch }: { branch?: string } = {}) {
  const isLive = !branch || branch === 'main'
  return {
    ...STUDIO,
    branch: isLive ? 'main' : (branch as string),
    isLive,
    environment: (isLive ? 'production' : 'preview') as 'production' | 'preview',
    bucket: isLive ? STUDIO.bucket : STUDIO.previewBucket,
  }
}

const plain = (value: string) => ({ type: 'plain_text', value })

/** The server's sign-in settings (`oidcFromEnv()`, `@curlytail/server`), each the project's when it's set here. */
export const SERVER_SIGN_IN = [
  'OIDC_ISSUER',
  'OIDC_AUDIENCE',
  'OIDC_CLIENT_ID',
  'OIDC_ALLOW_EMAILS',
  'OIDC_ALLOW_DOMAINS',
  'OIDC_ALLOW_GROUPS',
  'OIDC_ALLOW_CLIENTS',
  'OIDC_EMAIL_CLAIM',
  'OIDC_GROUPS_CLAIM',
  'OIDC_PERSON_CLAIM',
]

type Environment = Record<string, string | undefined>

/** A preview's `STUDIO_PREVIEW` keeps it to its own folder; set to null, a setting is removed from the project. */
export function projectSettings(studio: { bucket: string; isLive: boolean }, env: Environment = process.env) {
  const signIn = Object.fromEntries(SERVER_SIGN_IN.map((name) => [name, env[name]?.trim() ? plain(env[name]!.trim()) : null]))
  return {
    r2_buckets: { LIBRARIES: { name: studio.bucket } },
    env_vars: { ...signIn, STUDIO_PREVIEW: studio.isLive ? null : plain('true') },
  }
}

/** The page's: the app built in for a library naming none, and the provider it signs people in with, when there is one. */
export function studioBuildEnv(env: Environment = process.env): Record<string, string> {
  const page = {
    VITE_OIDC_ISSUER: env.OIDC_ISSUER,
    VITE_OIDC_CLIENT_ID: env.OIDC_STUDIO_CLIENT_ID,
    VITE_OIDC_AUDIENCE: env.OIDC_AUDIENCE,
    VITE_OIDC_AUDIENCE_PARAMETER: env.OIDC_AUDIENCE_PARAMETER,
    VITE_OIDC_SCOPE: env.OIDC_SCOPE,
  }
  const set = Object.entries(page).filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()))
  return { VITE_APP_ADDRESS: `https://${SITES.app.project}.pages.dev/curlytail`, ...Object.fromEntries(set) }
}
