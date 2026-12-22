import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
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
  /** Set for the build, over the environment it's run in: what a Vite app reads as `import.meta.env`; `LIVE_API` is the live API's address. */
  env?: Record<string, string>
  /** Paths beside its first page that answer once it's deployed, checked from outside where the host has an address. */
  checks?: string[]
}

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url))

/** Stands for the live API's address in a site's `env`, known only once its provider says where it's deployed. */
export const LIVE_API = '{live-api}'

/** The static sites, open to anyone: `main` live, any other branch a preview. Every command and workflow deploys and prunes each one listed. */
export const SITES: Record<string, Site> = {
  pegboard: {
    folder: 'packages/pegboard',
    build: ['vp', 'build', '--config', 'playground/vite.config.ts'],
    output: 'playground/dist',
    project: 'curlytail-pegboard',
  },
  app: {
    folder: 'apps/example/feed',
    build: ['vp', 'build'],
    output: 'dist',
    project: 'curlytail-app',
    env: { STUDIO: LIVE_API },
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

/** `liveApi`, where the provider deployed the live API, for a site whose `env` names it. */
export function buildSite({ name, folder, build: [command, ...args], env = {} }: ChosenSite, liveApi = ''): void {
  const needsApi = Object.values(env).includes(LIVE_API)
  if (needsApi && !liveApi) stop(`${name} is built with the live API's address, and there's none: deploy the API first.`)
  const given = Object.fromEntries(Object.entries(env).map(([setting, value]) => [setting, value === LIVE_API ? liveApi : value]))
  execFileSync(command, args, { cwd: folder, stdio: 'inherit', env: { ...process.env, ...given } })
}

export function siteProblems(sites: Record<string, Site> = SITES): string[] {
  const projects = Object.values(sites).map((site) => site.project)
  return [
    ...Object.entries(sites)
      .filter(([, site]) => !existsSync(`${REPO_ROOT}${site.folder}`))
      .map(([name, site]) => `${name}: no folder ${site.folder}`),
    ...projects.filter((project, index) => projects.indexOf(project) !== index).map((project) => `two sites share the project ${project}`),
  ]
}
