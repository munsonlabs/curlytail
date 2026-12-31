import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { validateDefinition } from '@curlytail/core/editing'
import { developmentBridge } from 'example-bridge'
import { samples } from 'example-kit'
import { clipsIn, clipsSamples, clipsWebview, clipsWidgets } from 'example-kit/clips'
import example from 'example-kit/studio'

const kit = example.webviews!.find((webview) => webview.id === 'clips')!.kit
const fireworks = clipsSamples.find((clip) => clip.id === 'clip-2')!
const part = (id: string) => clipsWidgets.find((widget) => widget.id === id)!
const drawn = (id: string, clip = fireworks, bridge = developmentBridge({ stories: samples })) =>
  mount(Widget, { props: { kit, definition: part(id), definitions: clipsWidgets, data: clip, context: bridge } })

describe('the clips’ kit', () => {
  it('draws every one of its widgets with no problem, each a part the page draws by name', () => {
    expect(clipsWidgets.map((widget) => [widget.id, validateDefinition(kit, widget)])).toEqual(clipsWidgets.map((widget) => [widget.id, []]))
    expect(Object.values(clipsWebview.parts)).toEqual(clipsWidgets.map((widget) => widget.id))
  })

  it('takes the videos from the stories, and those a carousel holds, in the feed’s order', () => {
    expect(clipsIn(samples).map((clip) => clip.id)).toEqual(['tide-clip', 'lighthouse-film', 'clip-1', 'clip-2', 'clip-3', 'bridge-clip'])
  })

  it('counts a clip’s likes short, the reader’s own among them, and takes it back', async () => {
    const rail = drawn('clip-rail')
    expect(rail.get('[data-node-id="like"]').text()).toBe('210.5K')
    await rail.get('[data-node-id="like"]').trigger('click')
    expect(rail.get('[data-node-id="like"]').attributes('aria-pressed')).toBe('true')
    expect(rail.get('[data-node-id="comments"]').text()).toBe('4.4K')
    await rail.get('[data-node-id="like"]').trigger('click')
    expect(rail.get('[data-node-id="like"]').attributes('aria-pressed')).toBe('false')
  })

  it('says what plays under a clip, its maker’s original sound when it names none', () => {
    expect(drawn('clip-info').get('[data-node-id="sound-name"]').text()).toBe('Night over the water · Tidelines')
    const ferry = clipsSamples.find((clip) => clip.id === 'clip-1')!
    expect(drawn('clip-info', ferry).get('[data-node-id="sound-name"]').text()).toBe('Original sound · Quayside Daily')
  })

  it('follows a clip’s maker on every clip of theirs on the page, and mutes every clip at once', async () => {
    const bridge = developmentBridge({ stories: samples })
    const tide = clipsSamples.find((clip) => clip.id === 'tide-clip')!
    const drill = clipsSamples.find((clip) => clip.id === 'clip-3')!
    const first = drawn('clip-info', tide, bridge)
    const second = drawn('clip-info', drill, bridge)
    await first.get('[data-node-id="follow"]').trigger('click')
    expect(second.get('[data-node-id="follow"]').text()).toBe('Following')
    const extras = [drawn('clip-extra', tide, bridge), drawn('clip-extra', drill, bridge)]
    expect(extras.map((extra) => extra.get('[data-node-id="mute"]').attributes('aria-label'))).toEqual(['Unmute', 'Unmute'])
    await extras[0]!.get('[data-node-id="mute"]').trigger('click')
    expect(extras[1]!.get('[data-node-id="mute"]').attributes('aria-label')).toBe('Mute')
  })

  it('saves and shares through the app’s bridge', async () => {
    const shared: string[] = []
    const bridge = developmentBridge({ stories: samples })
    bridge.share = (id) => void shared.push(id)
    const rail = drawn('clip-rail', fireworks, bridge)
    await rail.get('[data-node-id="save"]').trigger('click')
    await rail.get('[data-node-id="share"]').trigger('click')
    expect([[...bridge.saved], shared]).toEqual([['clip-2'], ['clip-2']])
  })

  it('leaves a spot above the info empty, and takes only what suits a clip’s overlay in any area', () => {
    expect(part('clip-above-info').root.children).toEqual([])
    const video = { ...part('clip-above-info'), root: { ...part('clip-above-info').root, children: [{ id: 'clip', type: 'Video' }] } }
    expect(validateDefinition(kit, video).map((problem) => problem.message)).toEqual(["ClipArea's default slot doesn't take Video"])
  })
})
