import type { Definition } from '@curlytail/core'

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

export async function publishSample(definition: Definition, now = new Date()): Promise<string> {
  const answer = await fetch('/api/published/sample.json', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(definition),
  }).catch(() => undefined)
  if (!answer) return 'Not published: the server doesn’t answer.'
  return answer.ok ? `Published at ${now.toISOString()}: /published/sample.json` : `Not published: the server answered ${answer.status}.`
}
