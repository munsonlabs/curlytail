// The live studio's `studio.json`, committed beside it, checked against its API's settings and written into its build.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { STUDIO_FOLDER_ON_DISK } from './which.ts'

export const COMMITTED_STUDIO_JSON = join(STUDIO_FOLDER_ON_DISK, 'studio.json')

export interface StudioJson {
  api?: string
  oidc?: { issuer?: string; clientId?: string; audience?: string; audienceParameter?: string; scope?: string }
}

type Environment = Record<string, string | undefined>

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export function readStudioJson(path = COMMITTED_STUDIO_JSON): StudioJson | string {
  try {
    const file = JSON.parse(readFileSync(path, 'utf8'))
    return typeof file === 'object' && file !== null && !Array.isArray(file) ? file : `${path} isn't a JSON object.`
  } catch (error) {
    return `${path} can't be read: ${(error as Error).message}`
  }
}

/**
 * Why the studio mustn't deploy with it: a provider not filled in (so it never deploys open), one that isn't the API's
 * (so nobody it signs in could reach it), or, for the live studio, an `api` that isn't the live API's address.
 */
export function studioJsonProblems(file: StudioJson, { liveApi, isLive, env }: { liveApi: string; isLive: boolean; env: Environment }): string[] {
  const named = 'apps/studio/studio.json'
  const [issuer, audience, clientId] = [text(file.oidc?.issuer), text(file.oidc?.audience), text(file.oidc?.clientId)]
  if (!issuer || !clientId)
    return [
      `${named} names no oidc.issuer or oidc.clientId yet: fill in the live provider and commit it. The studio never deploys with nobody to sign in.`,
    ]
  const problems: string[] = []
  const apiIssuer = text(env.OIDC_ISSUER)
  if (issuer !== apiIssuer) problems.push(`${named}'s oidc.issuer is ${issuer}, but the API's OIDC_ISSUER is ${apiIssuer || 'not set'}.`)
  if (audience && audience !== text(env.OIDC_AUDIENCE))
    problems.push(`${named}'s oidc.audience is ${audience}, but the API's OIDC_AUDIENCE is ${text(env.OIDC_AUDIENCE) || 'not set'}.`)
  if (!audience && clientId !== text(env.OIDC_CLIENT_ID))
    problems.push(
      `${named} names no oidc.audience, so the API checks its client: oidc.clientId is ${clientId}, but OIDC_CLIENT_ID is ${text(env.OIDC_CLIENT_ID) || 'not set'}.`,
    )
  if (isLive && text(file.api).replace(/\/+$/, '') !== liveApi)
    problems.push(`${named}'s api is ${text(file.api) || 'empty'}, but the live API is at ${liveApi}.`)
  return problems
}

/** Into the build: the committed file as it is for the live studio, a preview's with its own API's address. */
export function writeStudioJson(file: StudioJson, folder: string, api: string): void {
  writeFileSync(join(folder, 'studio.json'), `${JSON.stringify({ ...file, api }, null, 2)}\n`)
}
