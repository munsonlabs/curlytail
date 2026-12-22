import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory } from 'vue-router'
import { site } from 'virtual:docs-site'
import { createSite } from './createSite'

export { site }
export { titleOf } from './pageTitle'

/** The page at `path` as HTML, for the build to write as its file: what a reader sees before any script runs. */
export async function renderPage(path: string): Promise<string> {
  const { app, router } = createSite(createMemoryHistory(), { ssr: true })
  await router.push(path)
  await router.isReady()
  return renderToString(app)
}
