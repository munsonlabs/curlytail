import { afterEach, describe, expect, it } from 'vite-plus/test'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { forEachDiagnostic } from '@codemirror/lint'
import { JsonEditor } from '../src/index.js'
import { locateInJson } from '../src/locateInJson.js'

enableAutoUnmount(afterEach)

const text = JSON.stringify({ id: 'card', children: [{ id: 'title', text: 'Hi' }] }, null, 2)

describe('locateInJson', () => {
  it('finds an object’s id as JSON.stringify writes it, with its line', () => {
    const at = locateInJson(text, 'title')
    expect(text.slice(at.start, at.end)).toBe('"id": "title"')
    expect(at.line).toBe(4)
    expect(locateInJson(text, 'nope')).toBeUndefined()
  })
})

describe('JsonEditor', () => {
  const diagnostics = (view) => {
    const found = []
    forEachDiagnostic(view.state, (d) => found.push({ text: view.state.sliceDoc(d.from, d.to), severity: d.severity, message: d.message }))
    return found
  }

  it('underlines each issue at its object’s id', async () => {
    let view
    mount(JsonEditor, {
      props: { modelValue: text, issues: [{ id: 'title', message: 'Too long', severity: 'warning' }] },
      attrs: { onReady: (v) => (view = v) },
    })
    await nextTick()
    expect(diagnostics(view)).toEqual([{ text: '"id": "title"', severity: 'warning', message: 'Too long' }])
  })

  it('follows a change from outside, and emits what’s typed', async () => {
    let view
    const wrapper = mount(JsonEditor, { props: { modelValue: text }, attrs: { onReady: (v) => (view = v) } })
    await wrapper.setProps({ modelValue: '{}' })
    expect(view.state.doc.toString()).toBe('{}')
    view.dispatch({ changes: { from: 1, insert: '"a": 1' } })
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['{"a": 1}'])
  })
})
