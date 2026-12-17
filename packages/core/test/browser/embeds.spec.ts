import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import { page } from 'vite-plus/test/browser'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { createHtmlBlock } from '@curlytail/core/embeds'
import { searchBlock } from '@curlytail/core/forms'
import { videoBlock } from '@curlytail/core/video'
import { loadPurify } from '../../src/blocks/purify'

// DOMPurify loads the first time there's markup; these are about what it keeps, so it's in first.
beforeAll(() => loadPurify())
afterEach(() => document.querySelectorAll('script[src^="https://example.com"]').forEach((script) => script.remove()))

const open = vi.fn()
const app = { id: 'app', fields: { open: { type: 'action' as const } }, setup: () => ({ open }) }

async function drawHtml(html: string, { kitScripts = false, allowScripts = false } = {}) {
  const loadScript = vi.fn(async () => undefined)
  const kit = createKit({ sources: [app], blocks: [createHtmlBlock({ allowScripts: kitScripts, loadScript })] })
  const definition: Definition = {
    version: 2,
    id: 'story',
    root: { id: 'body', type: 'Html', props: { html, allowScripts }, on: { link: 'app.open' } },
  }
  const screen = await render(Widget, { props: { kit, definition } })
  const body = screen.container.querySelector<HTMLElement>('[data-node-id="body"]')!
  await expect.poll(() => body.innerHTML).not.toBe('')
  return { body, loadScript }
}

describe('the Html embed, in a browser', () => {
  it('keeps text, structure, images, tables and links', async () => {
    const { body } = await drawHtml(
      '<h3>How the council voted</h3><p>It passed <strong>9–2</strong>.</p><ul><li>Homes</li></ul>' +
        '<figure><img src="https://example.com/a.jpg" alt="The vote"><figcaption>The chamber</figcaption></figure>' +
        '<table><tbody><tr><td>For</td><td>9</td></tr></tbody></table><p><a href="https://example.com/minutes">Minutes</a></p>',
    )
    for (const kept of [
      '<h3>How the council voted</h3>',
      '<strong>9–2</strong>',
      '<li>Homes</li>',
      '<img src="https://example.com/a.jpg" alt="The vote">',
      '<td>For</td>',
    ])
      expect(body.innerHTML).toContain(kept)
  })

  it('takes out scripts, styles, frames, forms, handlers and links that would run code', async () => {
    const { body } = await drawHtml(
      '<p onclick="alert(1)">Hi</p><script>alert(1)</script><style>body{display:none}</style><iframe src="https://example.com"></iframe>' +
        '<form><input></form><a href="javascript:alert(1)">bad</a><img src="x" onerror="alert(1)"><p style="color:red" class="x" data-x="1">Styled</p>',
    )
    for (const gone of ['<script', 'onclick', 'onerror', '<style', '<iframe', '<form', '<input', 'javascript:', 'style=', 'class=', 'data-x'])
      expect(body.innerHTML).not.toContain(gone)
    expect(body.innerHTML).toContain('<p>Hi</p>')
  })

  it('hands a link tapped to what the node binds, rather than following it', async () => {
    const { body } = await drawHtml('<p><a href="/story/rail">Rail strike</a></p>')
    await page.elementLocator(body.querySelector('a')!).click()
    expect(open).toHaveBeenCalledWith('/story/rail')
  })

  it('runs the https scripts it carries only when the widget asks and its kit allows', async () => {
    const html = '<p>Poll</p><script src="https://example.com/poll.js"></script><script src="http://example.com/old.js"></script>'
    expect((await drawHtml(html, { allowScripts: true })).loadScript).not.toHaveBeenCalled()
    expect((await drawHtml(html, { kitScripts: true })).loadScript).not.toHaveBeenCalled()
    expect((await drawHtml(html, { kitScripts: true, allowScripts: true })).loadScript.mock.calls).toEqual([['https://example.com/poll.js']])
  })

  it('keeps the kit’s word over the widget’s on running scripts', async () => {
    const loadScript = vi.fn(async () => undefined)
    const kit = createKit({ blocks: [createHtmlBlock({ loadScript })] })
    const html = '<p>Poll</p><script src="https://example.com/poll.js"></script>'
    const root = { id: 'body', type: 'Html', props: { html, allowScripts: true, kitAllowsScripts: true } }
    const screen = await render(Widget, { props: { kit, definition: { version: 2, id: 'story', root } } })
    await expect.poll(() => screen.container.textContent).toContain('Poll')
    expect(loadScript).not.toHaveBeenCalled()
  })
})

describe('the Video block, in a browser', () => {
  it('holds its place with its poster at its ratio, then draws the player there, nothing moving', async () => {
    const kit = createKit({ blocks: [videoBlock] })
    const root = { id: 'video', type: 'Video', props: { src: 'https://example.com/clip.mp4', poster: 'https://example.com/poster.jpg' } }
    const screen = await render(() => h('div', { style: 'width: 320px' }, [h(Widget, { kit, definition: { version: 2, id: 'clip', root } })]))
    const video = () => screen.container.querySelector<HTMLElement>('[data-node-id="video"]')!
    expect(video().getBoundingClientRect().height).toBe(180)
    await expect.poll(() => video().querySelector('.w-video-poster')).toBeNull()
    expect(Math.round(video().getBoundingClientRect().height)).toBe(180)
  })
})

describe('the Search bar, in a browser', () => {
  const sorts = [
    { value: 'new', label: 'Newest' },
    { value: 'top', label: 'Most read' },
  ]
  const kit = createKit({ sources: [{ id: 'app', fields: { sorts: { type: 'list' } }, setup: () => ({ sorts }) }], blocks: [searchBlock] })
  const root = { id: 'search', type: 'Search', props: { bar: true, placeholder: 'Search the news' }, bind: { sorts: 'app.sorts' } }

  async function drawnAt(width: number) {
    const screen = await render(() => h('div', { style: `width: ${width}px` }, [h(Widget, { kit, definition: { version: 2, id: 'finder', root } })]))
    const input = screen.container.querySelector('input')!.getBoundingClientRect()
    const select = screen.container.querySelector('select')!.getBoundingClientRect()
    return { input, select }
  }

  it('keeps the words their room beside an order picker as wide as its own words', async () => {
    const { input, select } = await drawnAt(600)
    expect(select.top).toBe(input.top)
    expect(select.width).toBeLessThan(160)
    expect(input.width).toBeGreaterThan(380)
  })

  it('puts the order under the words when the bar is too narrow for both', async () => {
    const { input, select } = await drawnAt(320)
    expect(select.top).toBeGreaterThanOrEqual(input.bottom)
    expect(input.width).toBeGreaterThan(240)
  })
})
