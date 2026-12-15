#!/usr/bin/env node
/**
 * Runs one of the apps your Curlytail draws, with Vite, on http://localhost:5310:
 *
 *   npm run app feed                     your feed, in workspace/ (milestone 10 on)
 *   npm run app feed -- --solution       the newest solution's
 *   npm run app studio -- --solution 12  milestone 12's studio
 *   npm run app live                     the whole loop (milestone 13 on): the feed built with its kit installed, on
 *                                        http://localhost:5311, and the studio on 5310 opening it, publishing to it
 *
 * An app that needs its files made first has them made first: the feed publishes its library. A studio with a server
 * (`packages/server`, milestone 13 on) runs it too, for `/api/` and `/published/`.
 */
import { existsSync, readdirSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { preview } from 'vite'
import { sourceIn } from '../aliases.js'
import { buildFeed, FEED } from './build.js'
import { runModule } from './run.js'
import { studioServer } from './server.js'
import { tutorial, viteFor } from './vite.js'

const APPS = {
  feed: { folder: FEED, before: 'publish', from: 10 },
  studio: { folder: 'apps/studio', from: 12 },
  live: { folder: 'apps/studio', from: 13, feed: true, needs: `${FEED}/install/installApp` },
}
const STUDIO = 'http://localhost:5310'
const FEED_SITE = 'http://localhost:5311'

const args = process.argv.slice(2)
const name = args.find((arg) => !arg.startsWith('-') && !/^\d+$/.test(arg))
const app = APPS[name]
if (!app) {
  console.error(`Which app? npm run app <name>, one of: ${Object.keys(APPS).join(', ')}.`)
  process.exit(1)
}

/** Whether `tree` has the app: its folder, and the file it can't run without when it names one. */
const hasApp = (tree) => existsSync(join(tutorial, tree, app.folder)) && (!app.needs || existsSync(sourceIn(tree, app.needs)))

/** The solution to run: the one asked for, else the newest that has the app. */
function solutionTree() {
  const asked = args.find((arg) => /^\d+$/.test(arg))
  const milestones = readdirSync(join(tutorial, 'solutions'))
    .filter((folder) => /^m\d+$/.test(folder) && hasApp(`solutions/${folder}`))
    .sort()
  const folder = asked ? `m${asked.padStart(2, '0')}` : milestones.at(-1)
  return folder && milestones.includes(folder) ? `solutions/${folder}` : undefined
}

const asSolution = args.includes('--solution')
const tree = asSolution ? solutionTree() : 'workspace'
const root = tree && join(tutorial, tree, app.folder)
if (!root || !hasApp(tree)) {
  const where = asSolution ? 'that solution' : 'workspace/'
  console.error(`There's no ${name} in ${where} yet: it's ${app.folder}, from milestone ${app.from}.`)
  process.exit(1)
}

/** The feed as it's deployed, reading what the studio publishes, served with its install beside it. */
async function serveFeed() {
  const outDir = join(tutorial, '.live', tree, 'feed')
  await buildFeed(tree, outDir, `${STUDIO}/published/stories/`)
  await preview({
    configFile: false,
    logLevel: 'warn',
    root: realpathSync(join(tutorial, tree, FEED)),
    build: { outDir },
    preview: { port: 5311, strictPort: true },
  })
  console.log(`\n▸ The feed, built from ${tree}: ${FEED_SITE}, its kit installed at ${FEED_SITE}/curlytail`)
}

if (app.before) await runModule(sourceIn(tree, join(app.folder, app.before)))
if (app.feed) {
  await serveFeed()
  // The studio opens the feed's install first, as a deployed studio is built knowing its app's address.
  process.env.VITE_APP_ADDRESS = `${FEED_SITE}/curlytail`
}
const hasServer = existsSync(sourceIn(tree, 'packages/server/src/index'))
const server = await viteFor(tree, {
  root,
  plugins: hasServer ? [studioServer(tree)] : [],
  server: { port: 5310, strictPort: true },
})
await server.listen()
console.log(`\n▸ The ${app.feed ? 'studio' : name}, from ${tree}: ${server.resolvedUrls.local[0]}\n`)
