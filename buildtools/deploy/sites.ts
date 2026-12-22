import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { stop } from '../script.ts'

export interface Site {
  /** The package it's built in, from the repo's root. */
  folder: string
  /** Run in that folder. */
  build: string[]
  /** What the build writes, in that folder: what's deployed. */
  output: string
  /** Its project on the host, and so its address (on Pages, `<project>.pages.dev`). */
  project: string
  /** Set for the build, over the environment it's run in: what a Vite app reads as `import.meta.env`; `SITES_API` is the address of the API the sites call. */
  env?: Record<string, string>
  /** Paths beside its first page that answer once it's deployed, checked from outside where the host has an address. */
  checks?: string[]
}

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url))

/**
 * Stands in a site's `env` for the address of the API this deploy's sites call: a branch's own with studio previews
 * on, else the live one. It's known only once the provider says where that API is deployed.
 */
export const SITES_API = '{sites-api}'

/** The static sites, open to anyone: `main` live, any other branch a preview. Every command and workflow deploys and prunes each one listed. */
export const SITES: Record<string, Site> = {
  pegboard: {
    folder: 'packages/pegboard',
    build: ['vp', 'build', '--config', 'playground/vite.config.ts'],
    output: 'playground/dist',
    project: 'curlytail-pegboard',
  },
  app: {
    folder: 'apps/example/app',
    build: ['vp', 'build'],
    output: 'dist',
    project: 'curlytail-app',
    env: { STUDIO: SITES_API },
    checks: ['curlytail/app.json'],
  },
  docs: {
    folder: 'apps/docs',
    build: ['npm', 'run', 'build'],
    output: 'dist',
    project: 'curlytail-docs',
    env: { DOCS_SITE_URL: 'https://curlytail-docs.pages.dev' },
    checks: ['guide/getting-started/introduction', 'llms.txt'],
  },
}

export type ChosenSite = Site & { name: string }

/** The one named, or every one; `folder` made absolute. */
export function chosenSites(name?: string): ChosenSite[] {
  if (name && !SITES[name]) stop(`No site called "${name}": the sites are ${Object.keys(SITES).join(', ')} (buildtools/deploy/sites.ts).`)
  const names = name ? [name] : Object.keys(SITES)
  return names.map((each) => ({ name: each, ...SITES[each], folder: `${REPO_ROOT}${SITES[each].folder}` }))
}

export const callsTheApi = ({ env = {} }: Pick<Site, 'env'>) => Object.values(env).includes(SITES_API)

/** `apiAddress` asks the provider where it deployed the API this deploy's sites call, only for a site whose `env` names it. */
export async function buildSite({ name, folder, build: [command, ...args], env = {} }: ChosenSite, apiAddress: () => Promise<string>): Promise<void> {
  const needsApi = callsTheApi({ env })
  const address = needsApi ? await apiAddress() : ''
  if (needsApi && !address) stop(`${name} is built with the address of the API the sites call, and there's none: deploy the API first.`)
  const given = Object.fromEntries(Object.entries(env).map(([setting, value]) => [setting, value === SITES_API ? address : value]))
  execFileSync(command, args, { cwd: folder, stdio: 'inherit', env: { ...process.env, ...given } })
}
