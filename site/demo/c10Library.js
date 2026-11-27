import { reactive } from 'vue'
import { createKit, darkTheme, lightTheme } from '@solutions/m10/packages/core/src/index.js'
import { createPublication } from '@solutions/m10/packages/core/src/editing.js'
import { actionsSource, storySource } from '@solutions/m10/examples/stories/packages/kit/src/sources.js'
import { samples } from '@solutions/m10/examples/stories/packages/kit/src/samples.js'
import { widgets } from '@solutions/m10/examples/stories/packages/kit/src/widgets/index.js'

/**
 * Chapter 10's demo: the stories kit made with milestone 10's solution, its widgets published by `createPublication`,
 * and a pretend server that answers a loader's requests from those files, with a browser's cache in front of it.
 */

export const storiesKit = createKit({ id: 'stories', sources: [storySource, actionsSource], themes: [lightTheme, darkTheme] })
export { samples, widgets }

const SERVER = 'https://news.test/published/'
export const INDEX_URL = `${SERVER}index.json`

/** The stories' widgets with the article card's headline drawn small, or as it was: an edit to publish again. */
export function withSmallHeadline(small) {
  if (!small) return widgets
  return widgets.map((widget) => {
    if (widget.id !== 'article-card') return widget
    const children = widget.root.children.map((node) => (node.id === 'title' ? { ...node, props: { variant: 'body' } } : node))
    return { ...widget, root: { ...widget.root, children } }
  })
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const isHashed = (name) => name !== 'index.json'

/**
 * A server holding what was published (`files`, the last publication's), and the browser's cache in front of it: a
 * hashed file, once fetched, is answered from the cache for good, as its name changes whenever what's in it does.
 * `log` lists each request.
 */
export function createPretendServer() {
  const state = reactive({ files: {}, log: [] })
  const cache = new Map()
  // Every file ever published, as a server keeps them: an app still loading the last index finds its files.
  const stored = new Map()

  function publish(definitions) {
    const { index, files } = createPublication(storiesKit, definitions, { publishedAt: new Date() })
    const again = Object.keys(state.files).length > 0
    state.files = files
    for (const [name, text] of Object.entries(files)) stored.set(name, text)
    state.log.push({ note: again ? 'Published again, and the feed opened again' : 'Published, and the feed opened' })
    return index
  }

  async function fetch(url) {
    const name = String(url).replace(SERVER, '')
    const fromCache = cache.has(name)
    if (!fromCache) await pause(350)
    const text = fromCache ? cache.get(name) : stored.get(name)
    state.log.push({ name, from: text === undefined ? 'missing' : fromCache ? 'cache' : 'server' })
    if (text === undefined) return { ok: false, status: 404, json: async () => ({}) }
    if (isHashed(name)) cache.set(name, text)
    return { ok: true, status: 200, json: async () => JSON.parse(text) }
  }

  return { state, publish, fetch }
}
