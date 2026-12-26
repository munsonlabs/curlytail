import { vi } from 'vite-plus/test'
import { bytesAsBase64 } from '@curlytail/sdk/api'
import { type Client, createClient } from '@curlytail/sdk/client'
import { createHandler, memoryStorage } from '../src/index'
import { tokenAuth } from './tokenAuth'

// A PNG's and a WOFF2's first bytes, which is what a studio checks of an image and a font file.
export const PNG = bytesAsBase64(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]))
export const WOFF2 = bytesAsBase64(new Uint8Array([0x77, 0x4f, 0x46, 0x32, 4, 5, 6]))

interface Studio {
  address: string
  token: string
}

// Two studios on one `fetch`, each answering its own address, signed in to with a token of its own. Answers a client
// of each, by the name it's given.
export function twoStudios<Name extends string>(studios: Record<Name, Studio>): Record<Name, Client> {
  const served = new Map(
    Object.values<Studio>(studios).map(({ address, token }) => [
      address,
      { handler: createHandler({ auth: tokenAuth(token) }), storage: memoryStorage() },
    ]),
  )
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const { handler, storage } = served.get(new URL(url).origin)!
    return (await handler.fetch(new Request(url, init), { storage }))!
  })
  const clientOf = ({ address, token }: Studio) => createClient({ base: address, headers: { Authorization: `Bearer ${token}` } })
  return Object.fromEntries(Object.entries<Studio>(studios).map(([name, studio]) => [name, clientOf(studio)])) as Record<Name, Client>
}

// What a run of the command says, to `out` and `err` alike, in order, beside its exit code.
export async function said(run: (say: (line: string) => void) => Promise<number>) {
  const lines: string[] = []
  const exitCode = await run((line) => lines.push(line))
  return { exitCode, said: lines }
}
