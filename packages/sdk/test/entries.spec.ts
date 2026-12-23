// @vitest-environment node
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

const SOURCE = fileURLToPath(new URL('../src', import.meta.url))
// An `import type` is gone once it's compiled, so it may name core's types.
const RUN_TIME_IMPORT = /^(?:import|export) (?!type )[\w\s{},*]*?from '([^']+)'/gm

const importsIn = (folder: string) =>
  readdirSync(join(SOURCE, folder))
    .filter((file) => file.endsWith('.ts'))
    .flatMap((file) => [...readFileSync(join(SOURCE, folder, file), 'utf8').matchAll(RUN_TIME_IMPORT)].map((found) => found[1]))

describe('the sdk’s ./api, ./server, ./login, ./oidc and ./addresses entries', () => {
  it('import nothing but each other and jose as they run, on web standards alone, so a browser, Node or a Worker runs them alike, with no Vue', () => {
    const elsewhere = (from: string) => !from.startsWith('.') && from !== 'jose'
    for (const folder of ['api', 'server', 'login', 'oidc', 'addresses']) expect(importsIn(folder).filter(elsewhere)).toEqual([])
  })
})
