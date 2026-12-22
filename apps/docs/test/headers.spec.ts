// @vitest-environment node
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vite-plus/test'
import { EXAMPLE_APP } from '../src/exampleApp'

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')
const policy = read('../public/_headers').match(/Content-Security-Policy: (.*)/)![1]
const hashOf = (script: string) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`

describe('the policy every page is sent with', () => {
  it('runs each script index.html has inline, by its hash', () => {
    const inline = [...read('../index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, script]) => script)
    expect(inline.length).toBeGreaterThan(0)
    for (const script of inline) expect(policy).toContain(hashOf(script))
  })

  it('lets the home page’s phone frame the example app', () => {
    expect(policy).toContain(`frame-src ${new URL(EXAMPLE_APP).origin};`)
  })
})
