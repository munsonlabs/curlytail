// What the browser specs' studio serves as a static host would, written in Node before they run: the example
// extension's kept copy where its fingerprint puts it, and the same module as a dev server would serve it.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { EXTENSION_MANIFEST } from '@curlytail/core/extensions'
import { EXAMPLE_FILES } from '../../src/studio/extensionExample'
import { fingerprint } from '../../src/server/fingerprint'

const SERVED = fileURLToPath(new URL('../served/', import.meta.url))

function write(path: string, text: string) {
  mkdirSync(dirname(join(SERVED, path)), { recursive: true })
  writeFileSync(join(SERVED, path), text)
}

export default async function setup() {
  const source = EXAMPLE_FILES['index.js']
  const id = `extension-example.${await fingerprint({ 'index.js': new TextEncoder().encode(source) })}`
  write(`published/news/extensions/${id}/index.js`, source)
  write(`published/news/extensions/${id}/${EXTENSION_MANIFEST}`, JSON.stringify({ entry: 'index.js', styles: [] }))
  write('dev/sparkline.js', source)
  return () => rmSync(SERVED, { recursive: true, force: true })
}
