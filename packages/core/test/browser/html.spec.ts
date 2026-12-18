import DOMPurify from 'dompurify'
import { render } from 'vitest-browser-vue'
import { beforeAll, describe, expect, it } from 'vite-plus/test'
import { defineComponent, h } from 'vue'
import { Widget, createKit, defineBlock, sanitizeHtml } from '@curlytail/core'
import { loadPurify } from '../../src/blocks/purify'

// DOMPurify loads the first time a Text has markup; these are about what it keeps, so it's in first.
beforeAll(() => loadPurify())

const kit = createKit()

async function drawn(text: string): Promise<string> {
  const screen = await render(Widget, {
    props: { kit, definition: { version: 2, id: 'words', root: { id: 'text', type: 'Text', props: { text, html: true } } } },
  })
  return screen.container.querySelector('[data-node-id="text"]')!.innerHTML
}

describe('a Text’s inline HTML, in a browser', () => {
  it('keeps the inline tags it allows, and a link with only its address', async () => {
    expect(await drawn('<b>Bold</b>, <em>said</em><br>')).toBe('<b>Bold</b>, <em>said</em><br>')
    expect(await drawn('<a href="https://example.com" target="_blank" onclick="steal()">Read on</a>')).toBe(
      '<a href="https://example.com">Read on</a>',
    )
  })

  it('drops scripts with what is inside them, handlers, styles and images', async () => {
    expect(await drawn('<script>alert(1)</script>Hi')).toBe('Hi')
    expect(await drawn('<b onclick="alert(1)" style="color: red">Loud</b>')).toBe('<b>Loud</b>')
    expect(await drawn('<img src="x" onerror="alert(1)">')).toBe('')
  })

  it('unwraps the tags it doesn’t allow to their text, and keeps a link going nowhere it shouldn’t without its address', async () => {
    expect(await drawn('<div><p>Inside</p></div>')).toBe('Inside')
    expect(await drawn('<a href="javascript:alert(1)">No</a>')).toBe('<a>No</a>')
    expect(await drawn('<span href="https://example.com">Odd</span>')).toBe('<span>Odd</span>')
  })

  it('cleans with an instance of its own, leaving the app’s DOMPurify as it was', async () => {
    await drawn('<span href="https://example.com">Odd</span>')
    expect(DOMPurify.sanitize('<span href="https://example.com">Odd</span>')).toBe('<span href="https://example.com">Odd</span>')
  })
})

describe('sanitizeHtml, for a kit’s own block', () => {
  const Headline = defineComponent({
    props: { title: { type: String, default: '' } },
    setup: (props) => () => h('h2', { innerHTML: sanitizeHtml(props.title) }),
  })
  const headline = defineBlock({ type: 'Headline', props: { title: { type: 'string', default: '' } }, component: Headline })
  const withHeadline = createKit({ blocks: [headline] })

  async function headlineDrawn(title: string): Promise<string> {
    const definition = { version: 2, id: 'headline', root: { id: 'title', type: 'Headline', props: { title } } }
    const screen = await render(Widget, { props: { kit: withHeadline, definition } })
    return screen.container.querySelector('h2')!.innerHTML
  }

  it('cleans a kit block’s HTML as a Text’s: scripts and handlers go, its inline tags and links stay', async () => {
    expect(await headlineDrawn('<em>Storm</em> warning<script>alert(1)</script>')).toBe('<em>Storm</em> warning')
    expect(await headlineDrawn('<a href="https://example.com" onclick="steal()">Tides</a><img src="x" onerror="alert(1)">')).toBe(
      '<a href="https://example.com">Tides</a>',
    )
  })
})
