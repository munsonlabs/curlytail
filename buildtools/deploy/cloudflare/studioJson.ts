// The studio's `studio.json`, written into its build from the settings its API deploys with.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

export interface StudioJson {
  api: string
  oidc: { issuer: string; clientId: string; audience?: string }
}

type Environment = Record<string, string | undefined>

const text = (value: string | undefined) => value?.trim() ?? ''

/**
 * The page's API, and the provider it signs in with as its client: the API's own `OIDC_ISSUER`, `OIDC_CLIENT_ID` and
 * `OIDC_AUDIENCE`, so the two never differ. Without a provider, why it mustn't deploy.
 */
export function studioJsonFrom(api: string, env: Environment): StudioJson | string {
  const [issuer, clientId, audience] = [text(env.OIDC_ISSUER), text(env.OIDC_CLIENT_ID), text(env.OIDC_AUDIENCE)]
  if (!issuer || !clientId)
    return `The studio signs in with OIDC_ISSUER's provider, as its client OIDC_CLIENT_ID: set both. It never deploys with nobody to sign in.`
  return { api, oidc: { issuer, clientId, ...(audience && { audience }) } }
}

export function writeStudioJson(file: StudioJson, folder: string): void {
  writeFileSync(join(folder, 'studio.json'), `${JSON.stringify(file, null, 2)}\n`)
}
