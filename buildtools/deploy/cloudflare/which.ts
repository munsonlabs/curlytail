import { fileURLToPath } from 'node:url'
import { SITES } from '../sites.ts'

export const STUDIO_FOLDER_ON_DISK = fileURLToPath(new URL('../../../apps/studio', import.meta.url))

/** Every preview shares `previewBucket`, each in a folder of its own. */
export const STUDIO = { project: 'curlytail', output: 'dist', bucket: 'curlytail-studio', previewBucket: 'curlytail-studio-previews' }

export type Studio = ReturnType<typeof whichStudio>

/** The live studio (`main`, Pages' production), or `branch`'s preview, each environment with its bucket and lock. */
export function whichStudio({ branch }: { branch?: string } = {}) {
  const isLive = !branch || branch === 'main'
  return {
    ...STUDIO,
    branch: isLive ? 'main' : (branch as string),
    isLive,
    environment: (isLive ? 'production' : 'preview') as 'production' | 'preview',
    bucket: isLive ? STUDIO.bucket : STUDIO.previewBucket,
    lockName: isLive ? 'Curlytail studio' : 'Curlytail studio previews',
  }
}

/** One lock covers every preview: `*.curlytail.pages.dev`. */
export const lockedHost = (studio: { isLive: boolean }, liveAddress: string): string => (studio.isLive ? liveAddress : `*.${liveAddress}`)

const plain = (value: string) => ({ type: 'plain_text', value })

/** A preview's `STUDIO_PREVIEW` keeps it to its own folder; set to null, it's removed from the live studio's. */
export function projectSettings(studio: { bucket: string; isLive: boolean }, { teamDomain, audience }: { teamDomain: string; audience: string }) {
  return {
    r2_buckets: { LIBRARIES: { name: studio.bucket } },
    env_vars: { ACCESS_TEAM_DOMAIN: plain(teamDomain), ACCESS_AUD: plain(audience), STUDIO_PREVIEW: studio.isLive ? null : plain('true') },
  }
}

export const studioBuildEnv = () => ({ VITE_APP_ADDRESS: `https://${SITES.app.project}.pages.dev/curlytail` })
