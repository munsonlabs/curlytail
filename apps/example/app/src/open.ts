import { installedSettings, webviewPageAt } from '@curlytail/studio/channels'
import { INSTALL, LIBRARY } from './library'

// What the native side does with a story tapped, in a browser: its story page, from the install beside this page, for
// the library and channel this page draws.
export async function openStory(
  story: string,
  {
    publication,
    search = location.search,
    open = (page: string) => location.assign(page),
  }: { publication?: string; search?: string; open?: (page: string) => void } = {},
) {
  const { library, channel } = await installedSettings({ install: INSTALL, search, library: () => publication, fallback: LIBRARY })
  const page = webviewPageAt('story-page', { install: INSTALL, library, params: { story }, preview: channel === 'preview' })
  if (page) open(page)
}
