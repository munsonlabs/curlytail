import type { ServerRoute } from '@curlytail/sdk/api'

const partsFor = (library: string): Record<string, string> => ({
  library,
  entry: '<snapshot>',
  n: '1',
  channel: 'live',
  widget: '<widget>',
  version: '<version>',
  file: '<file>',
  name: 'feed.json',
})

export function addressOf(route: ServerRoute & { example?: string }, library = 'news') {
  const parts = partsFor(library)
  return (route.example ?? route.path).replace(/:(\w+)/g, (part, name: string) => parts[name] ?? part).replace(/…$/, '<file>')
}

// For a shell's single quotes: one in the body closes and reopens them round it.
const quoted = (body: unknown) => `'${JSON.stringify(body).replaceAll("'", "'\\''")}'`

export function curlFor(route: ServerRoute & { example?: string }, { base, library, locked }: { base: string; library: string; locked: boolean }) {
  const parts = ['curl']
  if (route.method !== 'GET') parts.push(`-X ${route.method}`)
  if (locked) parts.push('-H "Authorization: Bearer $CURLYTAIL_TOKEN"')
  if (route.body !== undefined) parts.push("-H 'content-type: application/json'", `-d ${quoted(route.body)}`)
  parts.push(`"${base}${addressOf(route, library)}"`)
  return parts.join(' ')
}
