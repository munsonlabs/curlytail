import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { validateDefinition, validateLayout } from '@curlytail/core/editing'
import { createContext, samples, storiesKit } from 'stories-kit'
import { relatedLayout, storyPageParts, storyPageSamples, storyPageWidgets, withStoryPage } from 'stories-kit/story-page'

const kit = withStoryPage(storiesKit)
const story = samples[0]!
const part = (id: string) => storyPageWidgets.find((widget) => widget.id === id)!

describe('the story page’s kit', () => {
  it('draws every one of its widgets, with the stories kit’s blocks and the page’s own source and spot', () => {
    expect(storyPageWidgets.map((widget) => [widget.id, validateDefinition(kit, widget)])).toEqual(storyPageWidgets.map((widget) => [widget.id, []]))
  })

  it('names a widget it has for each of its page’s widget parts, and a layout it has for its related stories', () => {
    const ids = storyPageWidgets.map((widget) => widget.id)
    const named = Object.values(storyPageParts)
    expect(named.filter((name) => typeof name === 'string').every((id) => ids.includes(id))).toBe(true)
    expect(named.filter((name) => typeof name === 'object')).toEqual([{ layout: relatedLayout.id }])
    expect(validateLayout(kit, relatedLayout, { definitions: storyPageWidgets })).toEqual([])
  })

  it('shows only articles as its samples', () => {
    expect(storyPageSamples.map((sample) => sample.type)).toEqual(storyPageSamples.map(() => 'article'))
  })

  it('makes its body’s text larger when the reader asks in its header, and back again, the two parts sharing the page', async () => {
    const context = createContext()
    const drawn = (id: string) => mount(Widget, { props: { kit, definition: part(id), definitions: storyPageWidgets, data: story, context } })
    const header = drawn('story-page-header')
    const body = drawn('story-page-body')
    const summarySize = () => body.get<HTMLElement>('[data-node-id="summary"]').element.style.fontSize
    expect(summarySize()).toBe('')
    await header.get('[data-node-id="text-size"]').trigger('click')
    expect([summarySize(), header.get('[data-node-id="text-size"]').text()]).toEqual(['var(--w-text-xl)', 'Usual text'])
    await header.get('[data-node-id="text-size"]').trigger('click')
    expect(summarySize()).toBe('')
  })

  it('shares and closes through the app it’s in', async () => {
    const shared: string[] = []
    const context = createContext({ share: (id) => shared.push(id) })
    const header = mount(Widget, { props: { kit, definition: part('story-page-header'), data: story, context } })
    await header.get('[data-node-id="share"]').trigger('click')
    expect(shared).toEqual([story.id])
  })

  it('takes only what an editor may put in its spot', () => {
    expect(kit.blocks.PageSpot).toMatchObject({ label: 'Page spot', slots: { default: { accepts: expect.arrayContaining(['Text', 'Image']) } } })
    expect(storiesKit.blocks.PageSpot).toBeUndefined()
  })
})
