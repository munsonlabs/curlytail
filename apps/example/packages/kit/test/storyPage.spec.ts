import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { validateDefinition, validateLayout } from '@curlytail/core/editing'
import { developmentBridge } from 'example-bridge'
import { exampleKit, samples } from 'example-kit'
import { relatedLayout, storyPageSamples, storyPageWebview, storyPageWidgets } from 'example-kit/story-page'
import example from 'example-kit/studio'

const kit = example.webviews!.find((webview) => webview.id === 'story-page')!.kit
const story = samples.find((sample) => sample.id === 'waterfront')!
const part = (id: string) => storyPageWidgets.find((widget) => widget.id === id)!
const drawn = (id: string, bridge = developmentBridge({ stories: samples })) =>
  mount(Widget, { props: { kit, definition: part(id), definitions: storyPageWidgets, data: story, context: bridge } })

describe('the story page’s kit', () => {
  it('draws every one of its widgets, with the kit’s blocks and the page’s own source and spot', () => {
    expect(storyPageWidgets.map((widget) => [widget.id, validateDefinition(kit, widget)])).toEqual(storyPageWidgets.map((widget) => [widget.id, []]))
  })

  it('names a widget it has for each of its page’s widget parts, and a layout it has for its related stories', () => {
    const ids = storyPageWidgets.map((widget) => widget.id)
    const named = Object.values(storyPageWebview.parts)
    expect(named.filter((name) => typeof name === 'string').every((id) => ids.includes(id))).toBe(true)
    expect(named.filter((name) => typeof name === 'object')).toEqual([{ layout: relatedLayout.id }])
    expect(validateLayout(kit, relatedLayout, { definitions: storyPageWidgets })).toEqual([])
  })

  it('opens on news and opinion, the stories with a page of their own', () => {
    expect(new Set(storyPageSamples.map((sample) => sample.kind))).toEqual(new Set(['news', 'opinion']))
  })

  it('makes its body’s text larger when the reader asks in its header, and back again, the two parts sharing the page', async () => {
    const bridge = developmentBridge({ stories: samples })
    const header = drawn('story-page-header', bridge)
    const body = drawn('story-page-body', bridge)
    const standfirstSize = () => body.get<HTMLElement>('[data-node-id="standfirst"]').element.style.fontSize
    expect(standfirstSize()).toBe('')
    await header.get('[data-node-id="text-size"]').trigger('click')
    expect([standfirstSize(), header.get('[data-node-id="text-size"]').text()]).toEqual(['var(--w-text-xl)', 'Usual text'])
    await header.get('[data-node-id="text-size"]').trigger('click')
    expect(standfirstSize()).toBe('')
  })

  it('starts each page at the usual size: what one page’s reader chose isn’t another’s', async () => {
    await drawn('story-page-header').get('[data-node-id="text-size"]').trigger('click')
    expect(drawn('story-page-body').get<HTMLElement>('[data-node-id="standfirst"]').element.style.fontSize).toBe('')
  })

  it('shares and saves through the app’s bridge', async () => {
    const shared: string[] = []
    const bridge = developmentBridge({ stories: samples })
    bridge.share = (id) => void shared.push(id)
    const header = drawn('story-page-header', bridge)
    await header.get('[data-node-id="share"]').trigger('click')
    await header.get('[data-node-id="save"]').trigger('click')
    expect([shared, [...bridge.saved]]).toEqual([['waterfront'], ['waterfront']])
  })

  it('takes only what an editor may put in its spot', () => {
    expect(kit.blocks.PageSpot).toMatchObject({ label: 'Page spot', slots: { default: { accepts: expect.arrayContaining(['Text', 'Image']) } } })
    expect(exampleKit.blocks.PageSpot).toBeUndefined()
  })
})
