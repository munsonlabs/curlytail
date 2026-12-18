import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { developmentBridge } from 'harbour-bridge'
import { harbourKit, samples, widgets } from 'harbour-kit'

const notice = samples.find((sample) => sample.id === 'harbour-notice')!

describe('a notice, in a browser', () => {
  it('draws its HTML cleaned: its emphasis and links kept, a script and a handler gone', async () => {
    const html = '<p>The <strong onclick="steal()">north quay</strong> is closed.</p><script>steal()</script>'
    const screen = await render(Widget, { props: { kit: harbourKit, definitions: widgets, data: { ...notice, html }, context: developmentBridge() } })
    const drawn = () => screen.container.querySelector('[data-node-id="notice"]')?.innerHTML
    await expect.poll(drawn).toBe('<p>The <strong>north quay</strong> is closed.</p>')
  })
})
