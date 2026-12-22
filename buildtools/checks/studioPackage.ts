#!/usr/bin/env node
// The published @curlytail/studio: an entry each, each module's one for both its halves; only its build shipped; and
// every other public package of the repo's a peer, never carried in, so an app has one copy of each.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { report } from '../script.ts'

const STUDIO = 'packages/studio'
const MODULES = 'packages/modules'

type Exported = string | { [condition: string]: Exported }

interface Manifest {
  name: string
  private?: boolean
  files?: string[]
  exports: Record<string, Exported>
  peerDependencies?: Record<string, string>
}

const manifestOf = (folder: string): Manifest => JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))

const foldersIn = (parent: string) =>
  readdirSync(parent, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(parent, entry.name, 'package.json')))
    .map((entry) => join(parent, entry.name))

const studio = manifestOf(STUDIO)
const modules = readdirSync(MODULES).filter((name) => existsSync(join(MODULES, name, 'package.json')))

// Each module's one entry and its server half's, beside the studio's own.
const SIDED = ['./modules', ...modules.map((name) => `./modules/${name}`)]
// An app's own side: its studio entry (`app`), its pages (`channels`), its Vite config (`vite`, `element` for the build
// that makes), and its deploy step (`deploy`).
const APP_SIDE = ['./app', './channels', './deploy', './element', './vite']
const PLAIN = ['.', './editor', './module', './server', './server/node', ...APP_SIDE, ...modules.map((name) => `./modules/${name}/server`)]

/** `./bundle/modules/ai/studio.ts` is built to `./dist/modules/ai/studio.mjs`, its types beside it. */
function plainProblems(entry: string, exported: Exported): string[] {
  if (typeof exported === 'string') return [`${entry} names no source`]
  const source = exported['curlytail-source']
  if (typeof source !== 'string' || !existsSync(join(STUDIO, source))) return [`${entry}'s source, ${JSON.stringify(source)}, isn't there`]
  const built = `./dist/${source.replace(/^\.\/(src|bundle)\/|\.ts$/g, '')}`
  const expected = { 'curlytail-source': source, import: `${built}.mjs`, types: `${built}.d.mts` }
  return JSON.stringify(exported) === JSON.stringify(expected) ? [] : [`${entry} should be ${JSON.stringify(expected)}`]
}

/** On a server (Node, a Worker) the module's server half; anywhere else, a page, its studio half. */
function sidedProblems(entry: string, exported: Exported): string[] {
  const folder = entry === './modules' ? './bundle/modules' : `./bundle${entry.slice(1)}`
  const half = (name: string) => ({ 'curlytail-source': `${folder}/${name}.ts` })
  if (typeof exported === 'string' || Object.keys(exported).join() !== 'node,worker,default') return [`${entry} has node, worker and default halves`]
  const halves = { node: half('server'), worker: half('server'), default: half('studio') }
  return Object.entries(halves).flatMap(([condition, { 'curlytail-source': source }]) => {
    const inner = exported[condition]
    if (typeof inner === 'string' || inner['curlytail-source'] !== source) return [`${entry}'s ${condition} half is ${source}`]
    return plainProblems(`${entry}'s ${condition} half`, inner)
  })
}

function entryProblems(): string[] {
  const listed = Object.keys(studio.exports)
  const missing = [...PLAIN, ...SIDED].filter((entry) => !listed.includes(entry)).map((entry) => `It has no ${entry} entry`)
  const unknown = listed.filter((entry) => ![...PLAIN, ...SIDED].includes(entry)).map((entry) => `${entry} is an entry it shouldn't have`)
  const shapes = listed.flatMap((entry) =>
    SIDED.includes(entry) ? sidedProblems(entry, studio.exports[entry]) : PLAIN.includes(entry) ? plainProblems(entry, studio.exports[entry]) : [],
  )
  return [...missing, ...unknown, ...shapes]
}

function shipsProblems(): string[] {
  const problems = JSON.stringify(studio.files) === '["dist"]' ? [] : ['It ships its build alone: its files are ["dist"]']
  return studio.private ? [...problems, 'It’s published, so it isn’t private'] : problems
}

function peerProblems(): string[] {
  const peers = Object.keys(studio.peerDependencies ?? {})
  const published = foldersIn('packages')
    .map(manifestOf)
    .filter((pkg) => !pkg.private && pkg.name !== studio.name)
  return published.filter((pkg) => !peers.includes(pkg.name)).map((pkg) => `${pkg.name} is published, so it's a peer, never carried in`)
}

report([...entryProblems(), ...shipsProblems(), ...peerProblems()], {
  failed: '@curlytail/studio wouldn’t publish as it should',
  passed: `@curlytail/studio has ${PLAIN.length + SIDED.length} entries, ships its build alone, and carries none of its peers.`,
})
