import type { FollowInstalls } from '../types/index'

// An address whose app didn't load is behind once it has a version it hadn't when first asked, or one at all.
export function followInstalls({ loaded, versionAt, canReload, reload, every = 2000 }: FollowInstalls): () => void {
  const firstSeen = new Map<string, string | undefined>()
  function isBehind({ address, version }: { address: string; version?: string }, now: string | undefined) {
    if (version === undefined && !firstSeen.has(address)) firstSeen.set(address, now)
    return now !== undefined && now !== (version ?? firstSeen.get(address))
  }
  // One look at a time: a slow install isn't asked again while it's still answering.
  let looking = false
  let reloading = false
  async function look() {
    const apps = loaded()
    const now = await Promise.all(apps.map((app) => versionAt(app.address)))
    if (!apps.some((app, at) => isBehind(app, now[at])) || !canReload()) return
    reloading = true
    clearInterval(timer)
    reload()
  }
  const timer = setInterval(() => {
    if (looking || reloading) return
    looking = true
    void look().finally(() => (looking = false))
  }, every)
  return () => clearInterval(timer)
}
