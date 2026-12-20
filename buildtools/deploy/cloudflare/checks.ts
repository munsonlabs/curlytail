// The deploy's checks from outside, against the live address.
import { cross, stop, tick } from '../../script.ts'

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The last answer, once `isDone` or out of tries. */
async function retry<T>(attempt: () => Promise<T>, isDone: (answer: T) => boolean, { tries, wait }: { tries: number; wait: number }): Promise<T> {
  for (let tried = 1; ; tried++) {
    const answer = await attempt()
    if (isDone(answer) || tried === tries) return answer
    await pause(wait)
  }
}

// A new address is Cloudflare's own 404 for its first few seconds, which a check would take for an API with no lock.
export async function untilItsUp(studioUrl: string): Promise<void> {
  const reach = () => fetch(`${studioUrl}/api/health`, { redirect: 'manual' }).catch(() => undefined)
  const answer = await retry(reach, (response) => Boolean(response) && response?.status !== 404, { tries: 24, wait: 5000 })
  if (!answer || answer.status === 404)
    stop(`${studioUrl} still isn't answering after two minutes: it's deployed, so try the address in a browser, then run this again.`)
}

/** The studio's page answers, once its new address has reached the edge. */
export async function untilThePageAnswers(studioUrl: string): Promise<void> {
  const reach = () => fetch(studioUrl).catch(() => undefined)
  const answer = await retry(reach, (response) => Boolean(response?.ok), { tries: 24, wait: 5000 })
  console.log(`  ${studioUrl}: ${answer?.ok ? `answers ${tick()}` : `answered ${answer?.status ?? 'nothing'} ${cross()}`}`)
  if (!answer?.ok) stop(`${studioUrl} still isn't answering after two minutes: it's deployed, so try the address in a browser.`)
}

/** The API asks for a bearer token, signed out; what's published answers anyone. */
export async function checkLocked(studioUrl: string): Promise<void> {
  const api = await fetch(`${studioUrl}/api/health`, { redirect: 'manual' })
  const locked = api.status === 401 && /^bearer/i.test(api.headers.get('www-authenticate') ?? '')
  console.log(`  /api/health: ${locked ? `asks to sign in ${tick()}` : `answered ${api.status} ${cross()}`}`)
  const published = await fetch(`${studioUrl}/published/`, { redirect: 'manual' })
  const open = published.status !== 401 && published.status !== 403
  console.log(`  /published/: ${open ? `open to apps ${tick()}` : `answered ${published.status} ${cross()}`}`)
  if (!locked) stop("The studio's API isn't locked: it should answer 401, asking for a bearer token.")
  if (!open) stop("/published/ asks for a login, so apps can't read it.")
}

/** `headers`, what a script sends (`serverHeaders()`, `@curlytail/sdk/login`), let in. */
export async function checkSignedIn(studioUrl: string, headers: Record<string, string>): Promise<void> {
  const answer = await fetch(`${studioUrl}/api/health`, { headers, redirect: 'manual' })
  if (!answer.ok)
    stop(`/api/health signed in as a script answered ${answer.status}: check the project's OIDC_* settings, and that they allow the deploy's client.`)
  console.log(`  /api/health signed in as a script: answers ${tick()}`)
}

/** Publishes a file signed in as a script and reads it back with no login: the whole way through. */
export async function checkPublishing(studioUrl: string, headers: Record<string, string>): Promise<void> {
  const check = { deployedAt: new Date().toISOString() }
  const put = await fetch(`${studioUrl}/api/published/deploy-check.json`, {
    method: 'PUT',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify(check),
  })
  console.log(`  publishing deploy-check.json: ${put.status === 201 ? `stored ${tick()}` : `answered ${put.status} ${cross()}`}`)
  // Just after a first deploy, a new address takes a moment to reach every edge.
  const readOnce = async () => {
    const read = await fetch(`${studioUrl}/published/deploy-check.json`, { redirect: 'manual' })
    const isJson = read.ok && /json/.test(read.headers.get('content-type') ?? '')
    return { status: read.status, same: isJson && (await read.json()).deployedAt === check.deployedAt }
  }
  const read = await retry(readOnce, (answer) => answer.same, { tries: 6, wait: 5000 })
  const readBack = read.same
  console.log(`  reading it with no login: ${readBack ? `the same ${tick()}` : `answered ${read.status} ${cross()}`}`)
  if (put.status === 403)
    stop(
      "The deploy's client isn't a publisher: give it the publisher role in its token's OIDC_ROLE_CLAIM, or name its client id in the API's OIDC_ADMINS.",
    )
  if (put.status !== 201) stop("The studio couldn't publish: check the Pages project's R2 binding (LIBRARIES) in its settings.")
  if (!readBack) stop("What the studio published doesn't read back from /published/.")
}
