import type { Publication } from '@curlytail/core'

export interface Health {
  ok: boolean
  storage: boolean
}

export async function serverHealth(): Promise<Health | undefined> {
  const answer = await fetch('/api/health').catch(() => undefined)
  return answer?.ok ? answer.json() : undefined
}

export function healthSentence(health: Health | undefined): string {
  if (!health) return 'The studio’s server doesn’t answer yet.'
  return health.storage ? 'The studio’s server and its storage answer.' : 'The studio’s server answers; its storage doesn’t.'
}

export const PUBLISHED_LIBRARY = '/published/sample/'

// One file at a time, in the publication's order, so the index goes last and never names a file not there yet.
export async function publishLibrary({ files }: Publication, now = new Date()): Promise<string> {
  for (const [name, text] of Object.entries(files)) {
    const answer = await fetch(`/api${PUBLISHED_LIBRARY}${name}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: text,
    }).catch(() => undefined)
    if (!answer) return 'Not published: the server doesn’t answer.'
    if (!answer.ok) return `Not published: the server answered ${answer.status}.`
  }
  return `Published at ${now.toISOString()}: the feed reads ${PUBLISHED_LIBRARY}index.json`
}
