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

export interface ServiceToken {
  id: string
  secret: string
}

const sentToAccess = (response: Response) => /cloudflareaccess\.com/.test(response.headers.get('location') ?? '')

const serviceHeaders = ({ id, secret }: ServiceToken) => ({ 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret })

// A new address is Cloudflare's own 404 for its first few seconds, which a check would take for a studio with no lock.
export async function untilItsUp(studioUrl: string): Promise<void> {
  const reach = () => fetch(`${studioUrl}/api/health`, { redirect: 'manual' }).catch(() => undefined)
  const answer = await retry(reach, (response) => Boolean(response) && response?.status !== 404, { tries: 24, wait: 5000 })
  if (!answer || answer.status === 404)
    stop(`${studioUrl} still isn't answering after two minutes: it's deployed, so try the address in a browser, then run this again.`)
}

export async function checkLocked(studioUrl: string, lockName: string): Promise<void> {
  const api = await fetch(`${studioUrl}/api/health`, { redirect: 'manual' })
  const locked = api.status >= 300 && api.status < 400 && sentToAccess(api)
  console.log(`  /api/health: ${locked ? `asks for a login ${tick()}` : `answered ${api.status} ${cross()}`}`)
  const published = await fetch(`${studioUrl}/published/`, { redirect: 'manual' })
  console.log(
    `  /published/: ${sentToAccess(published) ? `asks for a login ${cross()} (check the published application)` : `open to apps ${tick()}`}`,
  )
  if (!locked) stop(`The studio's API isn't locked: open Zero Trust → Access → Applications and check "${lockName}".`)
  if (sentToAccess(published)) stop(`/published/ asks for a login, so apps can't read it: check "${lockName}: published" in Zero Trust.`)
}

export async function checkServiceToken(studioUrl: string, lockName: string, serviceToken: ServiceToken): Promise<void> {
  const signedIn = () => fetch(`${studioUrl}/api/health`, { headers: serviceHeaders(serviceToken), redirect: 'manual' })
  // A policy just changed takes Access a moment to apply.
  const answer = await retry(signedIn, (response) => response.ok, { tries: 6, wait: 5000 })
  if (!answer.ok) stop(`/api/health with the service token answered ${answer.status}: check "${lockName}: its scripts" in Zero Trust.`)
  console.log(`  /api/health with it: answers ${tick()}`)
}

/** Publishes a file with the service token and reads it back with no login: the whole way through. */
export async function checkPublishing(studioUrl: string, serviceToken: ServiceToken): Promise<void> {
  const check = { deployedAt: new Date().toISOString() }
  const put = await fetch(`${studioUrl}/api/published/deploy-check.json`, {
    method: 'PUT',
    headers: { ...serviceHeaders(serviceToken), 'content-type': 'application/json' },
    body: JSON.stringify(check),
  })
  console.log(`  publishing deploy-check.json: ${put.status === 201 ? `stored ${tick()}` : `answered ${put.status} ${cross()}`}`)
  // Just after a first deploy, an address's new Access rules take a moment to reach every edge, and until they do,
  // /published/ can answer with Access's login page.
  const readOnce = async () => {
    const read = await fetch(`${studioUrl}/published/deploy-check.json`, { redirect: 'manual' })
    const isJson = read.ok && /json/.test(read.headers.get('content-type') ?? '')
    return { status: read.status, same: isJson && (await read.json()).deployedAt === check.deployedAt }
  }
  const read = await retry(readOnce, (answer) => answer.same, { tries: 6, wait: 5000 })
  const readBack = read.same
  console.log(`  reading it with no login: ${readBack ? `the same ${tick()}` : `answered ${read.status} ${cross()}`}`)
  if (put.status !== 201) stop("The studio couldn't publish: check the Pages project's R2 binding (LIBRARIES) in its settings.")
  if (!readBack) stop("What the studio published doesn't read back from /published/.")
}
