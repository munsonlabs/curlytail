import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { APP_JSON_FORMAT } from '../appJson.js'

const filesUnder = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))

/**
 * Writes what's installed in `folder` as its `app.json`: `{ format, id, name, version, files }`, `files` every file
 * there, `version` a hash of them, so the same files are always the same version, and changed ones a new one.
 */
export function writeAppJson(folder, { id, name }) {
  const files = filesUnder(folder)
    .filter((path) => path !== 'app.json')
    .sort()
  const hash = createHash('sha256')
  for (const path of files) hash.update(path).update(readFileSync(join(folder, path)))
  const appJson = { format: APP_JSON_FORMAT, id, name, version: hash.digest('hex').slice(0, 12), files }
  writeFileSync(join(folder, 'app.json'), `${JSON.stringify(appJson, null, 2)}\n`)
  return appJson
}
