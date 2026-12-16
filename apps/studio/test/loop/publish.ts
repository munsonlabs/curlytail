import type { Definition } from '@curlytail/core'
import type { Loop } from './devServers'

type Publishing = typeof import('@curlytail/core/editing')
type StoriesKit = typeof import('stories-kit')

async function asked(url: string, init?: RequestInit) {
  const answer = await fetch(url, init)
  if (!answer.ok) throw new Error(`${init?.method ?? 'GET'} ${url} answered ${answer.status}: ${await answer.text()}`)
  return answer
}

/**
 * A library's drafts published through the studio's server, file by file, the index last: what Publish in the studio
 * will send. The kit's blocks are `.vue`, which Node can't import, so it's read through the feed's Vite.
 */
export async function publishLibrary({ studio, feedServer }: Loop, library: string) {
  const { createPublication } = (await feedServer.ssrLoadModule('@curlytail/core/editing')) as Publishing
  const { storiesKit } = (await feedServer.ssrLoadModule('stories-kit')) as StoriesKit
  const { widgets } = (await (await asked(`${studio}/api/libraries/${library}/drafts`)).json()) as { widgets: Definition[] }
  const { files } = createPublication(storiesKit, widgets, { publishedAt: new Date() })
  for (const [name, text] of Object.entries(files))
    await asked(`${studio}/api/published/${library}/${name}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: text })
}
