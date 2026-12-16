import DOMPurify from 'dompurify'
import { render } from 'vitest-browser-vue'
import { beforeAll, describe, expect, it } from 'vitest'
import { Widget, createKit } from '@curlytail/core'
import { loadPurify } from '../../src/blocks/purify'

// DOMPurify loads the first time a Text has markup; these are about what it keeps, so it's in first.
beforeAll(() => loadPurify())

const kit = createKit()

function drawn(text: string): string {
  const screen = render(Widget, {
    props: { kit, definition: { version: 2, id: 'words', root: { id: 'text', type: 'Text', props: { text, html: true } } } },
  })
  return screen.container.querySelector('[data-node-id="text"]')!.innerHTML
}

describe('a Text’s inline HTML, in a browser', () => {
  it('keeps the inline tags it allows, and a link with only its address', () => {
    expect(drawn('<b>Bold</b>, <em>said</em><br>')).toBe('<b>Bold</b>, <em>said</em><br>')
    expect(drawn('<a href="https://example.com" target="_blank" onclick="steal()">Read on</a>')).toBe('<a href="https://example.com">Read on</a>')
  })

  it('drops scripts with what is inside them, handlers, styles and images', () => {
    expect(drawn('<script>alert(1)</script>Hi')).toBe('Hi')
    expect(drawn('<b onclick="alert(1)" style="color: red">Loud</b>')).toBe('<b>Loud</b>')
    expect(drawn('<img src="x" onerror="alert(1)">')).toBe('')
  })

  it('unwraps the tags it doesn’t allow to their text, and keeps a link going nowhere it shouldn’t without its address', () => {
    expect(drawn('<div><p>Inside</p></div>')).toBe('Inside')
    expect(drawn('<a href="javascript:alert(1)">No</a>')).toBe('<a>No</a>')
    expect(drawn('<span href="https://example.com">Odd</span>')).toBe('<span>Odd</span>')
  })

  it('cleans with an instance of its own, leaving the app’s DOMPurify as it was', () => {
    drawn('<span href="https://example.com">Odd</span>')
    expect(DOMPurify.sanitize('<span href="https://example.com">Odd</span>')).toBe('<span href="https://example.com">Odd</span>')
  })
})
