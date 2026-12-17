import type { InstallCheck, InstallChecked, OrProblem } from '../types/index'
import { installReader } from './installReader'

// The releases module's check, on the studio.
const INSTALL_CHECK = '/api/releases/installs/check'

const errorIn = (json: unknown) => {
  const error = (json as { error?: unknown } | undefined)?.error
  return typeof error === 'string' ? `: ${error}` : '.'
}

async function asked(studio: string, body: object, headers: Record<string, string>): Promise<OrProblem<InstallChecked>> {
  const answer = await fetch(`${studio.replace(/\/+$/, '')}${INSTALL_CHECK}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  }).catch((error: Error) => error)
  if (answer instanceof Error) return { problem: `The studio at ${studio} couldn't be asked: ${answer.message}.` }
  const json: unknown = await answer.json().catch(() => undefined)
  if (!answer.ok) return { problem: `The studio at ${studio} answered ${answer.status} to the install check${errorIn(json)}` }
  return json as InstallChecked
}

// Whether every library running this build's app still draws what's live and in preview with it, before it goes out.
export async function checkInstall({ studio, address, folder, from, headers = {} }: InstallCheck): Promise<OrProblem<InstallChecked>> {
  const read = installReader({ folder, from })
  let body: object
  try {
    const app = (await read('app.json')) as { id: string; version: string; label?: string; base?: string }
    const kit = await read(`${app.base ?? ''}studio/kit.json`)
    body = { ...(address ? { address } : { app: app.id }), version: app.version, ...(app.label && { label: app.label }), kit }
  } catch (error) {
    return { problem: (error as Error).message }
  }
  return asked(studio, body, headers)
}
