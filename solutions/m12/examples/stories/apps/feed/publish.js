/**
 * Publishes the kit's widgets as the feed loads them: each widget's file and the index, into `public/published/`, which
 * Vite serves at `/published/`. Run through Vite, as the kit holds .vue blocks: `node scripts/run.js <this file>`, which
 * `npm run app feed` does before it starts the feed.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createPublication, hasErrors, validateDefinition } from '@curlytail/core/editing'
import { storiesKit, widgets } from 'stories-kit'

// A widget that doesn't draw with the kit would be skipped by every reader: say why, and publish nothing.
const broken = widgets.map((widget) => ({ id: widget.id, issues: validateDefinition(storiesKit, widget) })).filter(({ issues }) => hasErrors(issues))
if (broken.length) {
  for (const { id, issues } of broken) console.error(`${id}: ${issues.map((issue) => issue.message).join('; ')}`)
  process.exit(1)
}

const folder = fileURLToPath(new URL('./public/published/', import.meta.url))
const { index, files } = createPublication(storiesKit, widgets, { publishedAt: new Date() })

rmSync(folder, { recursive: true, force: true })
// In the order `createPublication` gives them: the index last.
for (const [name, text] of Object.entries(files)) {
  mkdirSync(dirname(join(folder, name)), { recursive: true })
  writeFileSync(join(folder, name), text)
}
console.log(`Published ${index.widgets.length} widgets to ${folder}`)
