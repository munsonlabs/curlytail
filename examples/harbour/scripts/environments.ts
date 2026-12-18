import { execFileSync } from 'node:child_process'

export interface Environment {
  name: string
  studio?: string
}

// Each deployment's own variable in a CI service, here one each: `CURLYTAIL_STUDIO_STAGING`, `CURLYTAIL_STUDIO_PRODUCTION`.
export const studioVariable = (name: string) => `CURLYTAIL_STUDIO_${name.toUpperCase()}`

export function environmentsFrom(env: Record<string, string | undefined> = process.env): Environment[] {
  return (env.ENVIRONMENTS ?? 'staging production')
    .split(/\s+/)
    .filter(Boolean)
    .map((name) => ({ name, studio: env[studioVariable(name)]?.trim() || undefined }))
}

function git(folder: string, ...args: string[]): string | undefined {
  try {
    return (
      execFileSync('git', args, { cwd: folder, stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim() || undefined
    )
  } catch {
    return undefined
  }
}

// What a build is deployed under, rolled back to, and shown as in the studio: its commit's tag, else the last tag with
// `-dev`, else the commit.
export function versionOf(folder: string): string {
  const tag = git(folder, 'describe', '--tags', '--exact-match')
  const lastTag = git(folder, 'describe', '--tags', '--abbrev=0')
  return (tag ?? (lastTag && `${lastTag}-dev`) ?? git(folder, 'rev-parse', '--short', 'HEAD') ?? 'unversioned').replace(/^v/, '')
}
