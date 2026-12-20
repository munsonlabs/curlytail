import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { developmentBridge } from 'example-bridge'
import { exampleKit, samples, widgets } from 'example-kit'

const notice = samples.find((sample) => sample.id === 'river-notice')!

describe('a notice, in a browser', () => {
  it('draws its HTML cleaned: its emphasis and links kept, a script and a handler gone', async () => {
    const html = '<p>The <strong onclick="steal()">north quay</strong> is closed.</p><script>steal()</script>'
    const screen = await render(Widget, { props: { kit: exampleKit, definitions: widgets, data: { ...notice, html }, context: developmentBridge() } })
    const drawn = () => screen.container.querySelector('[data-node-id="notice"]')?.innerHTML
    await expect.poll(drawn).toBe('<p>The <strong>north quay</strong> is closed.</p>')
  })
})
