import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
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

describe('a picture with other sizes, in a browser', () => {
  const sized = createKit({
    srcsetFor: (src, data) => [480, 960].map((width) => `${src}?w=${width}&for=${(data as { id: string }).id} ${width}w`).join(', '),
  })
  const photo: Definition = { version: 2, id: 'photo', root: { id: 'photo', type: 'Image', props: { src: picture, alt: 'A photo' } } }
  const drawAt = (width: number, kit = sized) =>
    render({ render: () => h('div', { style: `width: ${width}px` }, [h(Widget, { kit, definition: photo, data: { id: 'story-1' } })]) })

  it('asks the kit for its sizes and loads the one that fits the width it’s drawn at, never drawn before it’s measured', async () => {
    const drawnWith: (string | null)[] = []
    const watching = new MutationObserver((changes) => {
      for (const added of changes.flatMap((change) => [...change.addedNodes]))
        if (added instanceof HTMLImageElement) drawnWith.push(added.getAttribute('sizes'))
    })
    watching.observe(document.body, { childList: true, subtree: true })
    const screen = await drawAt(320)
    await expect.poll(() => screen.container.querySelector('img')).toBeTruthy()
    watching.disconnect()
    expect(drawnWith).toEqual(['320px'])
    const img = screen.container.querySelector('img')!
    expect(img.getAttribute('srcset')).toBe(`${picture}?w=480&for=story-1 480w, ${picture}?w=960&for=story-1 960w`)
    expect(img.getAttribute('sizes')).toBe('320px')
  })

  it('says its new width as it’s drawn wider', async () => {
    const screen = await drawAt(320)
    await expect.poll(() => screen.container.querySelector('img')?.getAttribute('sizes')).toBe('320px')
    screen.container.querySelector<HTMLElement>('div')!.style.width = '600px'
    await expect.poll(() => screen.container.querySelector('img')?.getAttribute('sizes')).toBe('600px')
  })

  it('has neither where the kit can’t say its sizes', async () => {
    const screen = await drawAt(320, kit)
    await expect.poll(() => screen.container.querySelector('img')).toBeTruthy()
    const img = screen.container.querySelector('img')!
    expect([img.hasAttribute('srcset'), img.hasAttribute('sizes')]).toEqual([false, false])
  })
})
