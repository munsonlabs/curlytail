// @vitest-environment node
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vite-plus/test'
import { openTunnel, type Tunnel, tunnelAddress } from '../../src/own-login'

describe('tunnelAddress', () => {
  it('finds the quick tunnel’s address among what cloudflared says, and nothing else', () => {
    const said = `INF Requesting new quick Tunnel on trycloudflare.com...
INF |  Your quick Tunnel has been created! Visit it at (it may take some time to be reachable):  |
INF |  https://calm-river-stone-day.trycloudflare.com                                            |
INF See https://www.cloudflare.com/website-terms/`
    expect(tunnelAddress(said)).toBe('https://calm-river-stone-day.trycloudflare.com')
    expect(tunnelAddress('INF See https://www.cloudflare.com/website-terms/')).toBeUndefined()
  })
})

describe('openTunnel', () => {
  const path = process.env.PATH
  let folder: string
  let opened: Tunnel | undefined
  // The stand-in says its address on stderr as cloudflared does, unless the address it's asked for says otherwise.
  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'cloudflared-bin-'))
    const script = join(folder, 'cloudflared')
    writeFileSync(
      script,
      `#!/usr/bin/env node
const url = process.argv[process.argv.indexOf('--url') + 1]
if (url.includes('broken')) { console.error('ERR failed to request quick Tunnel'); process.exit(1) }
if (url.includes('quiet')) setInterval(() => {}, 1000)
else {
  console.error('INF Requesting new quick Tunnel on trycloudflare.com...')
  setTimeout(() => console.error('INF |  https://calm-river-stone-day.trycloudflare.com  |'), 50)
  if (url.includes('drops')) setTimeout(() => process.exit(3), 150)
  else setInterval(() => {}, 1000)
}
`,
    )
    chmodSync(script, 0o755)
    process.env.PATH = `${folder}${delimiter}${path}`
  })
  afterEach(() => opened?.close())
  afterAll(() => {
    process.env.PATH = path
    rmSync(folder, { recursive: true, force: true })
  })

  it('resolves with the public address once cloudflared has one', async () => {
    opened = await openTunnel('http://127.0.0.1:4317')
    expect(opened.url).toBe('https://calm-river-stone-day.trycloudflare.com')
  })

  it('tells when an open tunnel stops by itself', async () => {
    const stopped = new Promise((resolve) => openTunnel('http://drops', { onStop: resolve }).then((t) => (opened = t)))
    expect(await stopped).toBe(3)
  })

  it('rejects with what went wrong when it can’t open one', async () => {
    await expect(openTunnel('http://broken')).rejects.toThrow('ERR failed to request quick Tunnel')
    await expect(openTunnel('http://quiet', { timeout: 300 })).rejects.toThrow('cloudflared gave no address in 0.3s')
  })

  it('runs cloudflared through npx when it isn’t installed, saying it’s fetching it', async () => {
    const npxOnly = mkdtempSync(join(tmpdir(), 'npx-bin-'))
    writeFileSync(
      join(npxOnly, 'npx'),
      `#!/usr/bin/env node
const args = process.argv.slice(2)
if (args[0] !== '-y' || args[1] !== 'cloudflared@0.9.0' || args[2] !== 'tunnel') process.exit(9)
console.error('INF |  https://fetched-by-npx-here.trycloudflare.com  |')
setInterval(() => {}, 1000)
`,
    )
    chmodSync(join(npxOnly, 'npx'), 0o755)
    // Node itself, for the stand-in to run; no cloudflared.
    process.env.PATH = `${npxOnly}${delimiter}${dirname(process.execPath)}`
    let fetching = false
    opened = await openTunnel('http://127.0.0.1:4317', { onFetch: () => (fetching = true) })
    expect([opened.url, fetching]).toEqual(['https://fetched-by-npx-here.trycloudflare.com', true])
    process.env.PATH = `${folder}${delimiter}${path}`
    rmSync(npxOnly, { recursive: true, force: true })
  })

  it('says how to get cloudflared when there’s neither it nor npx', async () => {
    process.env.PATH = folder.replace(/cloudflared-bin-.*/, 'nowhere')
    await expect(openTunnel('http://127.0.0.1:4317')).rejects.toThrow("A tunnel needs cloudflared, or Node's npx to fetch it")
    process.env.PATH = `${folder}${delimiter}${path}`
  })
})
