import { h, ref } from 'vue'
import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit, darkTheme, lightTheme } from '@curlytail/core'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { Layout } from '@curlytail/core/layout'

const kit = createKit({ sources: [], themes: [lightTheme, darkTheme] })
const stories = ['s1', 's2', 's3'].map((id) => ({ id }))
const storyIds = { item: ({ item }: { item: unknown }) => h('span', (item as { id: string }).id) }

const home: LayoutDefinition = {
  version: 1,
  id: 'home',
  sections: [
    { slots: [{ id: 'lead', span: { sm: 12, md: 6, lg: 8 } }] },
    { id: 'more', style: { background: 'var(--w-surface)', padding: '12px' }, slots: [{ id: 'rest', span: { sm: 12, lg: 4 }, fill: { take: 2 } }] },
  ],
}

const drawnAt = (width: number, scheme: 'light' | 'dark' = 'light') =>
  render(Layout, { props: { kit, layout: home, items: stories, scheme }, slots: storyIds, attrs: { style: `width: ${width}px` } })

const widthOf = (container: Element, slot: string) => container.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect().width

describe('<Layout>, in a browser', () => {
  it('spans each slot its sm columns at a phone’s width, and its lg at a desktop’s', async () => {
    const phone = (await drawnAt(390)).container
    await expect.poll(() => phone.querySelector('.w-layout')!.getAttribute('data-breakpoint')).toBe('sm')
    expect(widthOf(phone, 'lead')).toBeCloseTo(390, 0)

    const desktop = (await drawnAt(1200)).container
    await expect.poll(() => desktop.querySelector('.w-layout')!.getAttribute('data-breakpoint')).toBe('lg')
    expect(widthOf(desktop, 'lead')).toBeGreaterThan(widthOf(desktop, 'rest') * 1.5)
  })

  it('places its items again when it’s resized across a breakpoint', async () => {
    const frame = ref(1200)
    const { container } = await render(() =>
      h('div', { style: { width: `${frame.value}px` } }, [h(Layout, { kit, layout: home, items: stories }, storyIds)]),
    )
    const layout = container.querySelector<HTMLElement>('.w-layout')!
    await expect.poll(() => layout.dataset.breakpoint).toBe('lg')
    frame.value = 800
    await expect.poll(() => layout.dataset.breakpoint).toBe('md')
    expect(widthOf(container, 'lead')).toBeLessThan(420)
    frame.value = 390
    await expect.poll(() => layout.dataset.breakpoint).toBe('sm')
    expect(widthOf(container, 'lead')).toBeCloseTo(390, 0)
  })

  it('is first painted at its own width’s breakpoint, each widget in it in the width variant it keeps', async () => {
    const story: Definition = {
      version: 2,
      id: 'story',
      root: { id: 'title', type: 'Text', props: { text: 'A story' } },
      variants: [{ id: 'narrow', when: { maxWidth: 300 }, overrides: { title: { hidden: true } } }],
    }
    const drawWidget = { item: ({ item }: { item: unknown }) => h(Widget, { kit, definition: story, data: item }) }
    const { container } = await render(Layout, { props: { kit, layout: home, items: stories }, slots: drawWidget, attrs: { style: 'width: 390px' } })
    const layout = container.querySelector<HTMLElement>('.w-layout')!
    const painted = new Set<string>()
    let watching = true
    const everyFrame = () => {
      const variants = [...layout.querySelectorAll<HTMLElement>('[data-variant]')].map((widget) => widget.dataset.variant)
      painted.add(`${layout.dataset.breakpoint}: ${variants.join(' ')}`)
      if (watching) requestAnimationFrame(everyFrame)
    }
    requestAnimationFrame(everyFrame)
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    watching = false
    expect([...painted]).toEqual(['sm: base base base'])
  })

  it('draws a section’s band behind its cells in the theme’s colours, light and dark', async () => {
    const backgroundOf = (container: Element) => getComputedStyle(container.querySelector('.w-layout-band.is-styled')!).backgroundColor
    const light = backgroundOf((await drawnAt(1200, 'light')).container)
    const dark = backgroundOf((await drawnAt(1200, 'dark')).container)
    expect(light).toBe('rgb(244, 244, 245)')
    expect(dark).not.toBe(light)
    expect(dark).not.toBe('rgba(0, 0, 0, 0)')
  })

  it('draws a section that stacks as columns side by side on a desktop, and pass by pass on a phone', async () => {
    const stream: LayoutDefinition = {
      version: 1,
      id: 'stream',
      sections: [
        {
          repeat: true,
          stack: true,
          slots: [
            { id: 'main', span: { sm: 12, lg: 8 } },
            { id: 'aside', span: { sm: 12, lg: 4 } },
          ],
        },
      ],
    }
    const items = ['s1', 's2', 's3', 's4'].map((id) => ({ id }))
    const cellsAt = async (width: number, breakpoint: string) => {
      const { container } = await render(Layout, { props: { kit, layout: stream, items }, slots: storyIds, attrs: { style: `width: ${width}px` } })
      await expect.poll(() => container.querySelector<HTMLElement>('.w-layout')!.dataset.breakpoint).toBe(breakpoint)
      return [...container.querySelectorAll<HTMLElement>('.w-layout-cell')].map((cell) => `${cell.dataset.slot}:${cell.textContent}`)
    }
    expect(await cellsAt(1200, 'lg')).toEqual(['main:s1s3', 'aside:s2s4'])
    expect(await cellsAt(390, 'sm')).toEqual(['main:s1', 'aside:s2', 'main:s3', 'aside:s4'])
  })
})
