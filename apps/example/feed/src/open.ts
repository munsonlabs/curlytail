import { webviewPageAt } from '@curlytail/studio/channels'
import { INSTALL, libraryAsked } from './library'

// What the native side does with a story tapped, in a browser: its story page, from the install beside the feed.
export function openStory(
  story: string,
  {
    publication,
    search = location.search,
    open = (page: string) => location.assign(page),
  }: { publication?: string; search?: string; open?: (page: string) => void } = {},
) {
  const { library, preview } = libraryAsked({ publication }, search)
  const page = webviewPageAt('story-page', { install: INSTALL, library, params: { story }, preview })
  if (page) open(page)
}
