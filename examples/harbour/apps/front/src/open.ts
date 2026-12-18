import { webviewPageAt } from '@curlytail/releases/channels'

// What the native side does with a story tapped, in a browser: its story page, from the install beside the front page.
export function openStory(story: string, { search = location.search, open = (page: string) => location.assign(page) } = {}) {
  const asked = new URLSearchParams(search)
  const library = (asked.has('preview') && asked.get('library')) || asked.get('publication') || 'herald'
  const page = webviewPageAt('story-page', { install: 'front/curlytail/', library, params: { story }, preview: asked.get('channel') === 'preview' })
  if (page) open(page)
}
