import { ServerError } from '@curlytail/sdk/server'

// What a bucket that writes on a condition gives, which a lease is made of: R2's, or S3's.
interface ConditionalObjects {
  // Its text and etag, or nothing when there's none.
  read(key: string): Promise<{ text: string; etag: string } | undefined>
  // Written only where there's none yet; nothing happens where there is.
  create(key: string, text: string): Promise<void>
  // Written only over the very object `etag` names: its new etag, or nothing when it's changed since.
  replace(key: string, text: string, etag: string): Promise<string | undefined>
}

// A lease older than this is one whose process is gone without letting go, and another may take it.
export const LEASE_MS = 60_000

// Renewed this often while it's held, so a long change (a library copied to the trash) keeps it however long it takes.
export const RENEW_MS = LEASE_MS / 3

const WAIT_MS = 60_000

const RETRY_MS = 100

const FREE = JSON.stringify({ until: 0 })

const leaseFromNow = () => JSON.stringify({ until: Date.now() + LEASE_MS })

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function leaseEnd(text: string): number {
  try {
    return Number(JSON.parse(text).until) || 0
  } catch {
    return 0
  }
}

/** Asks `take` until it answers, a moment apart, and gives up after a minute with a 503 in a sentence. */
export async function waitForTurn<Held>(take: () => Promise<Held | undefined>): Promise<Held> {
  const giveUp = Date.now() + WAIT_MS
  for (;;) {
    const held = await take()
    if (held) return held
    if (Date.now() > giveUp) throw new ServerError('Another change has held the studio for a minute: try again.', 503)
    await pause(RETRY_MS + Math.random() * RETRY_MS)
  }
}

/** A Storage's `lock`, over objects written on a condition: of two processes asking at once, one gets it. */
export function leaseLock(objects: ConditionalObjects): (key: string) => Promise<() => Promise<void>> {
  // Made only where there's none: made at once by two, the second would free the first's lease.
  async function lockObject(key: string) {
    const found = await objects.read(key)
    if (found) return found
    await objects.create(key, FREE)
    return objects.read(key)
  }

  // Renewed while held, each renewal waited for before letting go, so letting go frees the lease that's there.
  function holding(key: string, etag: string): () => Promise<void> {
    let current = etag
    let renewal = Promise.resolve()
    const renew = async () => {
      const renewed = await objects.replace(key, leaseFromNow(), current).catch(() => undefined)
      if (renewed) current = renewed
    }
    const renewing = setInterval(() => (renewal = renewal.then(renew)), RENEW_MS)
    // Let go only while it's still this lease: one taken over since is another's now. One that fails to let go lapses.
    return async () => {
      clearInterval(renewing)
      await renewal
      await objects.replace(key, FREE, current).catch(() => undefined)
    }
  }

  return (key) =>
    waitForTurn(async () => {
      const held = await lockObject(key)
      if (!held || leaseEnd(held.text) > Date.now()) return undefined
      const taken = await objects.replace(key, leaseFromNow(), held.etag)
      return taken ? holding(key, taken) : undefined
    })
}
