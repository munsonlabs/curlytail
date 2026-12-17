import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fontFaces, outlinePage, summariseCss } from '@munsonlabs/sitereader'
import { NDJSON } from '@munsonlabs/ghostwriter/client'
import type { AiTools, Ask } from '@curlytail/ai/node'

// A stand-in for the model: answers what `answers` gives for each request, and keeps what it was asked.
export function standIn(answers: (asked: Parameters<Ask>[0]) => unknown) {
  const asked: Parameters<Ask>[0][] = []
  const ask: Ask = async (options) => {
    asked.push(options)
    options.onProgress?.({ stage: 'thinking' })
    options.onProgress?.({ stage: 'writing', written: '{"widgets":[{"id":"x","name":"Seat"' })
    return answers(options)
  }
  return { ask, asked }
}

// A website served on this machine: a page, its stylesheet, and its font's file.
export async function localSite(): Promise<{ url: string; close: () => Promise<void> }> {
  const files: Record<string, [string, string | Uint8Array]> = {
    '/': [
      'text/html',
      '<html><head><link rel="stylesheet" href="/site.css"></head><body><main><article class="card"><h2>Rail strike called off</h2></article></main></body></html>',
    ],
    '/site.css': [
      'text/css',
      '@font-face { font-family: "Inter"; font-weight: 400; src: url(/fonts/inter.woff2) format("woff2") } body { font-family: Inter, sans-serif; color: #111; background: #fff } a { color: #b91c1c } .card { border-radius: 6px }',
    ],
    '/fonts/inter.woff2': ['font/woff2', new Uint8Array([0x77, 0x4f, 0x46, 0x32, 1, 2, 3])],
  }
  const server: Server = createServer((request, response) => {
    const file = files[request.url ?? '']
    if (!file) return void response.writeHead(404).end('Not here')
    response.writeHead(200, { 'content-type': file[0] }).end(file[1])
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise((resolve) => server.close(() => resolve())) }
}

async function text(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.text()
}

// Sitereader's own reading of a page, its CSS and its fonts, fetching from the site on this machine, which sitereader
// itself would never: it reads only public addresses.
export const readerOfLocalSites = (): AiTools['site'] => ({
  async pageCss(url) {
    const html = await text(url)
    const css = await text(new URL('/site.css', url).href)
    return { page: { url: new URL(url), text: html }, css, fonts: fontFaces(css, new URL('/site.css', url)) }
  },
  async readSite(url, _signal, onStep = () => {}) {
    onStep('Reading its styles')
    const html = await text(url)
    const css = await text(new URL('/site.css', url).href)
    return { url, outline: outlinePage(html), drawn: false, look: summariseCss(html, css), shots: [] }
  },
  async publicBytes(url) {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${url} answered ${response.status}`)
    return { url: new URL(url), bytes: new Uint8Array(await response.arrayBuffer()) }
  },
})

// The site reader as it is, but reading a feed served on this machine, which it itself never would.
export const feedsOnThisMachine = (): AiTools['site'] => ({ readSite, pageCss, publicBytes: readerOfLocalSites().publicBytes })

// Each line of a progress stream, as JSON.
export async function linesOf(response: Response): Promise<unknown[]> {
  if (!response.headers.get('content-type')?.startsWith(NDJSON)) throw new Error(`Not a progress stream: ${response.headers.get('content-type')}`)
  return (await response.text())
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as unknown)
}

// A `claude` and a `codex` of this test's own, alone on the PATH, so nothing else is ever run: each answers
// `STUB_ANSWER` and writes what it was run with to `STUB_ARGS`.
export function stubCommands(): string {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-ai-'))
  const drain = 'while IFS= read -r line; do :; done'
  const claude = `#!/bin/sh\nprintf '%s\\n' claude "$@" > "$STUB_ARGS"\n${drain}\nprintf '%s\\n' "{\\"type\\":\\"result\\",\\"is_error\\":false,\\"structured_output\\":$STUB_ANSWER}"\n`
  const codex = `#!/bin/sh\nprintf '%s\\n' codex "$@" > "$STUB_ARGS"\nout=''\nwhile [ $# -gt 0 ]; do\n  if [ "$1" = --output-last-message ]; then out="$2"; fi\n  shift\ndone\n${drain}\nprintf '%s' "$STUB_ANSWER" > "$out"\n`
  for (const [name, script] of [
    ['claude', claude],
    ['codex', codex],
  ] as const) {
    writeFileSync(join(folder, name), script)
    chmodSync(join(folder, name), 0o755)
  }
  return folder
}
