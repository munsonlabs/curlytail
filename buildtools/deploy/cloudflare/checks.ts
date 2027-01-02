// The deploy's checks from outside, against the deployed address.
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
export async function untilItsUp(apiUrl: string): Promise<void> {
  const reach = () => fetch(`${apiUrl}/api/health`, { redirect: 'manual' }).catch(() => undefined)
  const answer = await retry(reach, (response) => Boolean(response) && response?.status !== 404, { tries: 24, wait: 5000 })
  if (!answer || answer.status === 404)
    stop(`${apiUrl} still isn't answering after two minutes: it's deployed, so try the address in a browser, then run this again.`)
}

/** A page answers, the studio's or a site's, once its new address has reached the edge. */
export async function untilThePageAnswers(pageUrl: string): Promise<void> {
  const reach = () => fetch(pageUrl).catch(() => undefined)
  const answer = await retry(reach, (response) => Boolean(response?.ok), { tries: 24, wait: 5000 })
  console.log(`  ${pageUrl}: ${answer?.ok ? `answers ${tick()}` : `answered ${answer?.status ?? 'nothing'} ${cross()}`}`)
  if (!answer?.ok) stop(`${pageUrl} still isn't answering after two minutes: it's deployed, so try the address in a browser.`)
}

/** The API asks for a bearer token, signed out; what's published answers anyone. */
export async function checkLocked(apiUrl: string): Promise<void> {
  // A new Worker's edge can still answer 404 for a moment after its health check got through.
  const api = await retry(
    () => fetch(`${apiUrl}/api/libraries`, { redirect: 'manual' }),
    (answer) => answer.status !== 404,
    { tries: 12, wait: 5000 },
  )
  const locked = api.status === 401 && /^bearer/i.test(api.headers.get('www-authenticate') ?? '')
  console.log(`  /api/libraries: ${locked ? `asks to sign in ${tick()}` : `answered ${api.status} ${cross()}`}`)
  const published = await fetch(`${apiUrl}/published/`, { redirect: 'manual' })
  const open = published.status !== 401 && published.status !== 403
  console.log(`  /published/: ${open ? `open to apps ${tick()}` : `answered ${published.status} ${cross()}`}`)
  if (!locked) stop("The studio's API isn't locked: it should answer 401, asking for a bearer token.")
  if (!open) stop("/published/ asks for a login, so apps can't read it.")
}

/** `headers`, what a script sends (`serverHeaders()`, `@curlytail/sdk/login`), let in. */
export async function checkSignedIn(apiUrl: string, headers: Record<string, string>): Promise<void> {
  const answer = await fetch(`${apiUrl}/api/me`, { headers, redirect: 'manual' })
  if (!answer.ok)
    stop(`/api/me signed in as a script answered ${answer.status}: check the project's OIDC_* settings, and that they allow the deploy's client.`)
  console.log(`  /api/me signed in as a script: answers ${tick()}`)
}

/** Publishes a file signed in as a script and reads it back with no login: the whole way through. */
export async function checkPublishing(apiUrl: string, headers: Record<string, string>): Promise<void> {
  const check = { deployedAt: new Date().toISOString() }
  const put = await fetch(`${apiUrl}/api/published/deploy-check.json`, {
    method: 'PUT',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify(check),
  })
  console.log(`  publishing deploy-check.json: ${put.status === 201 ? `stored ${tick()}` : `answered ${put.status} ${cross()}`}`)
  // Just after a first deploy, a new address takes a moment to reach every edge.
  const readOnce = async () => {
    const read = await fetch(`${apiUrl}/published/deploy-check.json`, { redirect: 'manual' })
    const isJson = read.ok && /json/.test(read.headers.get('content-type') ?? '')
    return { status: read.status, same: isJson && (await read.json()).deployedAt === check.deployedAt }
  }
  const read = await retry(readOnce, (answer) => answer.same, { tries: 6, wait: 5000 })
  console.log(`  reading it with no login: ${read.same ? `the same ${tick()}` : `answered ${read.status} ${cross()}`}`)
  if (put.status === 403)
    stop(
      "The deploy's client isn't a publisher: give it the publisher role in its token's OIDC_ROLE_CLAIM, or name its client id in the API's OIDC_ADMINS.",
    )
  if (put.status !== 201) stop("The studio couldn't publish: check the API Worker's R2 binding (LIBRARIES) in its settings.")
  if (!read.same) stop("What the studio published doesn't read back from /published/.")
}
