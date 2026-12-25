#!/usr/bin/env node
// The published @curlytail/studio's entries, what it ships, and its peers, never carried in.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { type Exported, manifestOf, publicPackages, report } from '../script.ts'

const STUDIO = 'packages/studio'
const MODULES = 'packages/modules'

const studio = manifestOf(STUDIO)
const studioExports = studio.exports ?? {}
const modules = readdirSync(MODULES).filter((name) => existsSync(join(MODULES, name, 'package.json')))

// Entries with a server half and a studio half: every module at once, and each module.
const HALVED = ['./modules', ...modules.map((name) => `./modules/${name}`)]
// An app's own side: its studio entry (`app`), its pages (`channels`), its Vite config (`vite`, and `element`, what that
// config builds), and its deploy step (`deploy`).
const APP_SIDE = ['./app', './channels', './deploy', './element', './vite']
// Entries with one build each, each module's server entry among them.
const SINGLE = ['.', './editor', './module', './server', './server/node', ...APP_SIDE, ...modules.map((name) => `./modules/${name}/server`)]

/** `./bundle/modules/ai/studio.ts` is built to `./dist/modules/ai/studio.mjs`, its types beside it. */
function singleProblems(entry: string, exported: Exported): string[] {
  if (typeof exported === 'string') return [`${entry} names no source`]
  const source = exported['workspace-source']
  if (typeof source !== 'string' || !existsSync(join(STUDIO, source))) return [`${entry}'s source, ${JSON.stringify(source)}, isn't there`]
  const built = `./dist/${source.replace(/^\.\/(src|bundle)\/|\.ts$/g, '')}`
  const expected = { 'workspace-source': source, import: `${built}.mjs`, types: `${built}.d.mts` }
  return JSON.stringify(exported) === JSON.stringify(expected) ? [] : [`${entry} should be ${JSON.stringify(expected)}`]
}

/**
 * In a Worker the module's server half, a Worker's bundler setting `browser` too; in a browser its studio half, before
 * `node`, so a test drawing a page in Node reads it; in Node its server half; anywhere else its studio half.
 */
function halvedProblems(entry: string, exported: Exported): string[] {
  const folder = entry === './modules' ? './bundle/modules' : `./bundle${entry.slice(1)}`
  const half = (name: string) => ({ 'workspace-source': `${folder}/${name}.ts` })
  if (typeof exported === 'string' || Object.keys(exported).join() !== 'worker,browser,node,default')
    return [`${entry} has worker, browser, node and default halves`]
  const halves = { worker: half('server'), browser: half('studio'), node: half('server'), default: half('studio') }
  return Object.entries(halves).flatMap(([condition, { 'workspace-source': source }]) => {
    const inner = exported[condition]
    if (typeof inner === 'string' || inner['workspace-source'] !== source) return [`${entry}'s ${condition} half is ${source}`]
    return singleProblems(`${entry}'s ${condition} half`, inner)
  })
}

function entryProblems(): string[] {
  const listed = Object.keys(studioExports)
  const missing = [...SINGLE, ...HALVED].filter((entry) => !listed.includes(entry)).map((entry) => `It has no ${entry} entry`)
  const unknown = listed.filter((entry) => ![...SINGLE, ...HALVED].includes(entry)).map((entry) => `${entry} is an entry it shouldn't have`)
  const shapes = listed.flatMap((entry) =>
    HALVED.includes(entry) ? halvedProblems(entry, studioExports[entry]) : SINGLE.includes(entry) ? singleProblems(entry, studioExports[entry]) : [],
  )
  return [...missing, ...unknown, ...shapes]
}

function shipsProblems(): string[] {
  const problems = JSON.stringify(studio.files) === '["dist"]' ? [] : ['It ships its build alone: its files are ["dist"]']
  return studio.private ? [...problems, 'It’s published, so it isn’t private'] : problems
}

function peerProblems(): string[] {
  const peers = Object.keys(studio.peerDependencies ?? {})
  // A package an app imports (one with entries) is a peer; a command (`@curlytail/ai-cli`) is installed apart.
  const published = publicPackages()
    .map(manifestOf)
    .filter((pkg) => pkg.exports && pkg.name !== studio.name)
  return published.filter((pkg) => !peers.includes(pkg.name)).map((pkg) => `${pkg.name} is published, so it's a peer, never carried in`)
}

report([...entryProblems(), ...shipsProblems(), ...peerProblems()], {
  failed: '@curlytail/studio wouldn’t publish as it should',
  passed: `@curlytail/studio has ${SINGLE.length + HALVED.length} entries, ships its build alone, and carries none of its peers.`,
})
