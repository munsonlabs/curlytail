import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

const kit = createKit()
const picture = `${location.origin}/picture.jpg`

const story: Definition = {
  version: 2,
  id: 'story',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'photo', type: 'Image', props: { src: picture, alt: 'A photo' } },
      { id: 'writer', type: 'Avatar', props: { src: picture, name: 'Ada Example' } },
      { id: 'more', type: 'Widget', props: { widget: 'byline' } },
    ],
  },
}
const byline: Definition = { version: 2, id: 'byline', root: { id: 'face', type: 'Avatar', props: { src: picture, name: 'Bo Example' } } }

const loadingOf = (img: HTMLImageElement) => [img.getAttribute('loading'), img.getAttribute('fetchpriority')]

async function pictures(eager?: boolean) {
  const screen = await render(Widget, { props: { kit, definition: story, definitions: [story, byline], eager } })
  await expect.poll(() => screen.container.querySelectorAll('img').length).toBe(3)
  return [...screen.container.querySelectorAll('img')].map(loadingOf)
}

describe('a widget’s pictures, in a browser', () => {
  it('load at once and first in an eager widget, a widget drawn inside it too', async () => {
    expect(await pictures(true)).toEqual([
      ['eager', 'high'],
      ['eager', 'high'],
      ['eager', 'high'],
    ])
  })

  it('load lazily, as they near the screen, in any other', async () => {
    expect(await pictures()).toEqual([
      ['lazy', null],
      ['lazy', null],
      ['lazy', null],
    ])
  })
})
