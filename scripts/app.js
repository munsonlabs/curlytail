#!/usr/bin/env node
/**
 * Runs one of the apps your Curlytail draws, with Vite, on http://localhost:5310:
 *
 *   npm run app feed                     your feed, in workspace/ (milestone 10 on)
 *   npm run app feed -- --solution       the newest solution's
 *   npm run app studio -- --solution 12  milestone 12's studio
 *   npm run app live                     the whole loop (milestone 13 on): the feed built with its kit installed, on
 *                                        http://localhost:5311, and the studio on 5310 opening it, publishing to it
 *   npm run app local                    the same loop as you work on it (milestone 14 on): the feed in Vite's dev
 *                                        server on 5311, its kit served at /curlytail/ and rebuilt as you save
 *
 * An app that needs its files made first has them made first: the feed publishes its library. A studio with a server
 * (`packages/server`, milestone 13 on) runs it too, for `/api/` and `/published/`: from milestone 14, the tree's own
 * `curlytailServer()` (`@curlytail/server/node`), else the tutorial's; from milestone 16, mounting the modules the tree
 * lists.
 */
import { existsSync, readdirSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { preview } from 'vite'
import { sourceIn } from '../aliases.js'
import { buildFeed, FEED } from './build.js'
import { runModule } from './run.js'
import { studioServer } from './server.js'
import { tutorial, viteFor } from './vite.js'

// The feed's install: its own `install/` (chapter 13), then the builds module's `curlytail()` (chapter 14).
const PLUGIN = 'packages/modules/builds/src/vite/index'
const INSTALLS = [`${FEED}/install/installApp`, PLUGIN]

const APPS = {
  feed: { folder: FEED, before: 'publish', from: 10 },
  studio: { folder: 'apps/studio', from: 12 },
  live: { folder: 'apps/studio', from: 13, feed: 'built', needs: INSTALLS },
  local: { folder: 'apps/studio', from: 14, feed: 'dev', needs: [PLUGIN] },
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

/** Whether `tree` has the app: its folder, and one of the files it can't run without when it names them. */
const hasApp = (tree) => existsSync(join(tutorial, tree, app.folder)) && (!app.needs || app.needs.some((file) => existsSync(sourceIn(tree, file))))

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

// The tree's own code a script runs in Node (its plugins), loaded through Vite as it may be TypeScript. Kept open while
// they run, as they may import more as they go.
let loader
async function loadFromTree(file) {
  loader ??= await viteFor(tree, {
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true, hmr: false },
  })
  return loader.ssrLoadModule(file)
}

/** The feed in Vite's dev server, as you work on it: its kit served at /curlytail/ by `curlytail()`, rebuilt as you save. */
async function serveFeedInDev() {
  process.env.VITE_PUBLISHED = `${STUDIO}/published/stories/`
  const { curlytail } = await loadFromTree(sourceIn(tree, PLUGIN))
  const entry = sourceIn(tree, 'examples/stories/packages/kit/src/studio')
  const feed = await viteFor(tree, {
    root: realpathSync(join(tutorial, tree, FEED)),
    plugins: [curlytail({ id: 'stories', name: 'Stories', entry })],
    server: { port: 5311, strictPort: true },
  })
  await feed.listen()
  console.log(`\n▸ The feed, from ${tree}: ${FEED_SITE}, its kit served at ${FEED_SITE}/curlytail as it builds`)
}

// Where a studio lists its modules' server parts (milestone 16 on): your repo's Pages Function, or the solution's list.
const SERVER_MODULES = ['apps/studio/functions/[[path]]', 'apps/studio/server/modules']

/** The modules the studio's server mounts, as the tree lists them; none before it has any. */
async function serverModulesOf() {
  const list = SERVER_MODULES.find((file) => existsSync(sourceIn(tree, file)))
  return list ? (await loadFromTree(sourceIn(tree, list))).serverModules : []
}

/** The studio's server in its dev server: the tree's own `curlytailServer()` once it has one, with its modules, else the tutorial's. */
async function studioServerFor() {
  if (!existsSync(sourceIn(tree, 'packages/server/src/index'))) return []
  if (!existsSync(sourceIn(tree, 'packages/server/src/node/index'))) return [studioServer(tree)]
  const { curlytailServer } = await loadFromTree('@curlytail/server/node')
  return [curlytailServer({ folder: join(tutorial, '.live', tree, 'storage'), modules: await serverModulesOf() })]
}

if (app.before) await runModule(sourceIn(tree, join(app.folder, app.before)))
if (app.feed) {
  await (app.feed === 'dev' ? serveFeedInDev() : serveFeed())
  // The studio opens the feed's install first, as a deployed studio is built knowing its app's address.
  process.env.VITE_APP_ADDRESS = `${FEED_SITE}/curlytail`
}
const server = await viteFor(tree, {
  root,
  plugins: await studioServerFor(),
  server: { port: 5310, strictPort: true },
})
await server.listen()
console.log(`\n▸ The ${app.feed ? 'studio' : name}, from ${tree}: ${server.resolvedUrls.local[0]}\n`)
