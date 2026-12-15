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
}

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url))

/** The static sites, open to anyone: `main` live, any other branch a preview. Every command and workflow deploys and prunes each one listed. */
export const SITES: Record<string, Site> = {
  pegboard: {
    folder: 'packages/pegboard',
    build: ['vp', 'build', '--config', 'playground/vite.config.ts'],
    output: 'playground/dist',
    project: 'curlytail-pegboard',
  },
}

export type ChosenSite = Site & { name: string }

/** The one named, or every one; `folder` made absolute. */
export function chosenSites(name?: string): ChosenSite[] {
  if (name && !SITES[name]) stop(`No site called "${name}": the sites are ${Object.keys(SITES).join(', ')} (buildtools/deploy/sites.ts).`)
  const names = name ? [name] : Object.keys(SITES)
  return names.map((each) => ({ name: each, ...SITES[each], folder: `${REPO_ROOT}${SITES[each].folder}` }))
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
