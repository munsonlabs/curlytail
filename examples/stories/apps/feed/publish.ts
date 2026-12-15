import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createPublication, hasErrors, validateDefinition } from '@curlytail/core/editing'
import { storiesKit, widgets } from 'stories-kit'

// A widget the kit can't draw would be skipped by every reader: say why, and publish nothing.
const broken = widgets
  .map((widget) => ({ id: widget.id, problems: validateDefinition(storiesKit, widget) }))
  .filter(({ problems }) => hasErrors(problems))
if (broken.length) {
  for (const { id, problems } of broken) console.error(`${id}: ${problems.map((problem) => problem.message).join('; ')}`)
  throw new Error(`Not published: ${broken.map(({ id }) => id).join(', ')} doesn't draw with the stories kit`)
}

const folder = fileURLToPath(new URL('./public/published/', import.meta.url))
const { index, files } = createPublication(storiesKit, widgets, { publishedAt: new Date() })

rmSync(folder, { recursive: true, force: true })
// In the order createPublication gives them: the index last.
for (const [name, text] of Object.entries(files)) {
  mkdirSync(dirname(join(folder, name)), { recursive: true })
  writeFileSync(join(folder, name), text)
}
console.log(`Published ${index.widgets.length} widgets to ${folder}`)
