// @vitest-environment node
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

const SOURCE = fileURLToPath(new URL('../src', import.meta.url))

const importsIn = (folder: string) =>
  readdirSync(join(SOURCE, folder))
    .filter((file) => file.endsWith('.ts'))
    .flatMap((file) => [...readFileSync(join(SOURCE, folder, file), 'utf8').matchAll(/from '([^']+)'/g)].map((found) => found[1]))

describe('the sdk’s ./api, ./server and ./login entries', () => {
  it('import nothing but each other, so a browser, Node or a Worker runs them alike, with no Vue', () => {
    for (const folder of ['api', 'server', 'login']) expect(importsIn(folder).filter((from) => !from.startsWith('.'))).toEqual([])
  })
})
