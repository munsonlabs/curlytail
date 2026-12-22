// @vitest-environment node
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { askClaude } from '../../src/own-login/claude/askClaude'
import { askCodex } from '../../src/own-login/codex/askCodex'

// A `claude` and a `codex` that leave at once, reading nothing: as one stopped mid-request, or one that fails to start.
let folder: string
let path: string | undefined
beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'curlytail-ai-'))
  for (const name of ['claude', 'codex']) {
    writeFileSync(join(folder, name), '#!/bin/sh\necho "gone" >&2\nexit 3\n')
    chmodSync(join(folder, name), 0o755)
  }
  path = process.env.PATH
  process.env.PATH = `${folder}${delimiter}${path}`
})
afterAll(() => {
  process.env.PATH = path
  rmSync(folder, { recursive: true, force: true })
})

// Bigger than a pipe holds, so the write is still going when the process has left.
const content = 'x'.repeat(4 * 1024 * 1024)

describe('a model that leaves before it reads what it was asked', () => {
  it("is a failed answer for askClaude, never a crash of what's serving it", async () => {
    await expect(askClaude({ system: 's', content, schema: { type: 'object' }, model: 'm', effort: 'low' })).rejects.toThrow(/gone|exited/)
  })

  it('is a failed answer for askCodex too', async () => {
    await expect(askCodex({ system: 's', content, schema: { type: 'object' } })).rejects.toThrow()
  })
})
