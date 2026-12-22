import { afterEach, describe, expect, it } from 'vite-plus/test'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick, type Component } from 'vue'
import { forEachDiagnostic } from '@codemirror/lint'
import type { EditorView } from '@codemirror/view'
import { JsonEditor } from '@/features/json'
import { locateInJson } from '@/features/json/components/JsonEditor/scripts/locateInJson'

enableAutoUnmount(afterEach)

const text = JSON.stringify({ id: 'card', children: [{ id: 'title', text: 'Hi' }] }, null, 2)

describe('locateInJson', () => {
  it('finds an object’s id as JSON.stringify writes it, with its line', () => {
    const at = locateInJson(text, 'title')!
    expect(text.slice(at.start, at.end)).toBe('"id": "title"')
    expect(at.line).toBe(4)
    expect(locateInJson(text, 'nope')).toBeUndefined()
  })
})

describe('JsonEditor', () => {
  const diagnostics = (view: EditorView) => {
    const found: { text: string; severity: string; message: string }[] = []
    forEachDiagnostic(view.state, (diagnostic) =>
      found.push({ text: view.state.sliceDoc(diagnostic.from, diagnostic.to), severity: diagnostic.severity, message: diagnostic.message }),
    )
    return found
  }

  it('underlines each issue at its object’s id', async () => {
    let view!: EditorView
    mount(JsonEditor, {
      props: { modelValue: text, issues: [{ id: 'title', message: 'Too long', severity: 'warning' }] },
      attrs: { onReady: (made: EditorView) => (view = made) },
    })
    await nextTick()
    expect(diagnostics(view)).toEqual([{ text: '"id": "title"', severity: 'warning', message: 'Too long' }])
  })

  it('follows a change from outside, and emits what’s typed', async () => {
    let view!: EditorView
    // As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
    const wrapper = mount(JsonEditor as Component, { props: { modelValue: text }, attrs: { onReady: (made: EditorView) => (view = made) } })
    await wrapper.setProps({ modelValue: '{}' })
    expect(view.state.doc.toString()).toBe('{}')
    view.dispatch({ changes: { from: 1, insert: '"a": 1' } })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['{"a": 1}'])
  })

  it('wraps a long line only while it’s asked to', async () => {
    let view!: EditorView
    const wrapper = mount(JsonEditor as Component, { props: { modelValue: text }, attrs: { onReady: (made: EditorView) => (view = made) } })
    const wraps = () => view.contentDOM.classList.contains('cm-lineWrapping')
    expect(wraps()).toBe(false)
    await wrapper.setProps({ wrap: true })
    expect(wraps()).toBe(true)
    await wrapper.setProps({ wrap: false })
    expect(wraps()).toBe(false)
  })
})
