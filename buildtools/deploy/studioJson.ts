// The studio's `studio.json`, written into its build: the API it calls, and the provider it signs in with, the API's own.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

type Environment = Record<string, string | undefined>

export interface StudioJson {
  api: string
  oidc: { issuer: string; clientId: string; audience?: string }
}

const setting = (value: string | undefined): string => value?.trim() ?? ''

/** The sign-in is the API's own `OIDC_ISSUER`, `OIDC_CLIENT_ID` and `OIDC_AUDIENCE`. Without one, why it mustn't deploy. */
export function studioJsonFrom(api: string, env: Environment = process.env): StudioJson | string {
  const [issuer, clientId, audience] = [setting(env.OIDC_ISSUER), setting(env.OIDC_CLIENT_ID), setting(env.OIDC_AUDIENCE)]
  if (!issuer || !clientId)
    return 'A studio signs in with OIDC_ISSUER’s provider, as its client OIDC_CLIENT_ID: set both. It never deploys with nobody to sign in.'
  return { api, oidc: { issuer, clientId, ...(audience && { audience }) } }
}

export function writeStudioJson(file: StudioJson, folder: string): void {
  writeFileSync(join(folder, 'studio.json'), `${JSON.stringify(file, null, 2)}\n`)
}
