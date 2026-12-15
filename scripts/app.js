#!/usr/bin/env node
/**
 * Runs one of the apps your Curlytail draws, with Vite, on http://localhost:5310:
 *
 *   npm run app feed                     your feed, in workspace/ (milestone 10 on)
 *   npm run app feed -- --solution       the newest solution's
 *   npm run app studio -- --solution 12  milestone 12's studio
 *
 * An app that needs its files made first has them made first: the feed publishes its library.
 */
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { sourceIn } from '../aliases.js'
import { runModule } from './run.js'
import { tutorial, viteFor } from './vite.js'

const APPS = {
  feed: { folder: 'examples/stories/apps/feed', before: 'publish', from: 10 },
  studio: { folder: 'apps/studio', from: 12 },
}

const args = process.argv.slice(2)
const name = args.find((arg) => !arg.startsWith('-') && !/^\d+$/.test(arg))
const app = APPS[name]
if (!app) {
  console.error(`Which app? npm run app <name>, one of: ${Object.keys(APPS).join(', ')}.`)
  process.exit(1)
}

/** The solution to run: the one asked for, else the newest that has the app. */
function solutionTree() {
  const asked = args.find((arg) => /^\d+$/.test(arg))
  const milestones = readdirSync(join(tutorial, 'solutions'))
    .filter((folder) => /^m\d+$/.test(folder) && existsSync(join(tutorial, 'solutions', folder, app.folder)))
    .sort()
  const folder = asked ? `m${asked.padStart(2, '0')}` : milestones.at(-1)
  return folder && milestones.includes(folder) ? `solutions/${folder}` : undefined
}

const asSolution = args.includes('--solution')
const tree = asSolution ? solutionTree() : 'workspace'
const root = tree && join(tutorial, tree, app.folder)
if (!root || !existsSync(root)) {
  const where = asSolution ? 'that solution' : 'workspace/'
  console.error(`There's no ${name} in ${where} yet: it's ${app.folder}, from milestone ${app.from}.`)
  process.exit(1)
}

if (app.before) await runModule(sourceIn(tree, join(app.folder, app.before)))
const server = await viteFor(tree, { root, server: { port: 5310, strictPort: true } })
await server.listen()
console.log(`\n▸ The ${name}, from ${tree}: ${server.resolvedUrls.local[0]}\n`)
