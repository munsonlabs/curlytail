export interface FollowDevLinks {
  links(): string[]
  rebuilt(): Promise<void>
  read?: (url: string) => Promise<string | undefined>
  every?: number
}

const readModule = (url: string) =>
  fetch(url, { cache: 'no-store' }).then(
    (answer) => (answer.ok ? answer.text() : undefined),
    () => undefined,
  )

// Every couple of seconds while the page is in view, each dev link's module as its dev server has it now; once one's
// another, they're loaded again. What a module looked like first is only remembered, never acted on.
export function followDevLinks({ links, rebuilt, read = readModule, every = 2000 }: FollowDevLinks): () => void {
  const seen = new Map<string, string>()
  let checking = false
  async function check() {
    if (checking || globalThis.document?.visibilityState === 'hidden') return
    checking = true
    try {
      let changed = false
      for (const url of links()) {
        const now = await read(url)
        if (now === undefined) continue
        changed ||= seen.has(url) && seen.get(url) !== now
        seen.set(url, now)
      }
      if (changed) await rebuilt()
    } finally {
      checking = false
    }
  }
  const timer = setInterval(() => void check(), every)
  return () => clearInterval(timer)
}
