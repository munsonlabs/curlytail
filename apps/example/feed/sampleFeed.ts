import type { Plugin } from 'vite'

export interface FeedPage {
  stories: unknown[]
  next?: string
}

export interface SampleFeedOptions {
  stories: unknown[]
  editions: unknown[]
  pageSize?: number
  // Where the live domain is on the site: what the bridge reads in a browser when its address names none.
  at?: string
}

const pageName = (page: number) => (page === 1 ? 'feed.json' : `feed-${page}.json`)

// `feed.json`, then `feed-2.json` and on, each naming the next, relative to itself; the last names none.
export function feedPages(stories: unknown[], pageSize: number): Record<string, FeedPage> {
  const count = Math.max(1, Math.ceil(stories.length / pageSize))
  return Object.fromEntries(
    Array.from({ length: count }, (_, index) => {
      const page = index + 1
      const next = page < count ? { next: pageName(page + 1) } : {}
      return [pageName(page), { stories: stories.slice(index * pageSize, page * pageSize), ...next }]
    }),
  )
}

// The kit's samples as a live domain: the feed in pages and the editions, served as the page asks and written into the build.
export function sampleFeed({ stories, editions, pageSize = 15, at = '/samples/' }: SampleFeedOptions): Plugin {
  const files: Record<string, unknown> = { ...feedPages(stories, pageSize), 'editions.json': { editions } }
  return {
    name: 'example-sample-feed',
    configureServer(server) {
      server.middlewares.use((request, answer, next) => {
        const path = request.url?.split('?')[0] ?? ''
        const file = path.startsWith(at) ? files[path.slice(at.length)] : undefined
        if (!file) return next()
        answer.setHeader('content-type', 'application/json')
        answer.end(JSON.stringify(file))
      })
    },
    generateBundle() {
      for (const [name, file] of Object.entries(files))
        this.emitFile({ type: 'asset', fileName: `${at.slice(1)}${name}`, source: `${JSON.stringify(file, null, 2)}\n` })
    },
  }
}
