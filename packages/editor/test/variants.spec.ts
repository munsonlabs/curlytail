import { DOMWrapper, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { CurlytailEditor } from '@curlytail/editor'
import { card, kit, samples } from './fixtures'

const twoWays: Definition = {
  ...card,
  variants: [
    { id: 'titled', when: { if: 'story.title' }, overrides: { summary: { props: { text: 'Titled' } } } },
    { id: 'also-titled', when: { if: 'story.title' }, overrides: { summary: { props: { text: 'Also titled' } } } },
    { id: 'quiet', overrides: {} },
  ],
}
const mountEditor = () => mount(CurlytailEditor, { props: { kit, widgets: [twoWays], samples, tour: false }, attachTo: document.body })
const lastWidgets = (wrapper: ReturnType<typeof mountEditor>) => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]
const drawnWith = (wrapper: ReturnType<typeof mountEditor>) => wrapper.get('[data-frame-focused]').attributes('data-frame-variant')
// The popover's drawn outside the editor, so its parts are found in the page.
const inPage = (selector: string) => new DOMWrapper(document.querySelector<HTMLElement>(selector)!)
const panel = async (wrapper: ReturnType<typeof mountEditor>) => {
  await wrapper.get('.variants-popover-button').trigger('click')
  return (id: string) => inPage(`.variants-popover .variants-panel [data-variant="${id}"]`)
}

describe('variants in the editor', () => {
  it('send edits to a pinned variant’s overrides, and to the base again after Back to base', async () => {
    const wrapper = mountEditor()
    const variant = await panel(wrapper)
    await variant('quiet')
      .findAll('button')
      .find((button) => button.text() === 'Edit')!
      .trigger('click')
    expect(wrapper.get('.variant-hint').text()).toContain('quiet')
    await wrapper.get('[data-frame-focused] [data-node-id="summary"]').trigger('click')
    await wrapper.get('[data-prop="text"] input').setValue('Pinned words')
    expect(lastWidgets(wrapper)[0]!.variants![2]!.overrides).toEqual({ summary: { props: { text: 'Pinned words' } } })
    expect(lastWidgets(wrapper)[0]!.root.children![1]!.props).toEqual({ text: 'Words' })
    await wrapper.get('.variant-hint button').trigger('click')
    await wrapper.get('[data-prop="text"] input').setValue('Base words')
    expect(lastWidgets(wrapper)[0]!.root.children![1]!.props).toEqual({ text: 'Base words' })
    wrapper.unmount()
  })

  it('draw the first whose rules hold, so reordering them changes which wins', async () => {
    const wrapper = mountEditor()
    await nextTick()
    expect(drawnWith(wrapper)).toBe('titled')
    const variant = await panel(wrapper)
    await variant('also-titled').get('[aria-label="Try it earlier"]').trigger('click')
    await nextTick()
    expect(lastWidgets(wrapper)[0]!.variants!.map((each) => each.id)).toEqual(['also-titled', 'titled', 'quiet'])
    expect(drawnWith(wrapper)).toBe('also-titled')
    wrapper.unmount()
  })

  it('say one with no rules draws only when pinned, and add one so, pinned to edit', async () => {
    const wrapper = mountEditor()
    const variant = await panel(wrapper)
    expect(variant('quiet').text()).toContain('Only when pinned')
    expect(variant('titled').text()).not.toContain('Only when pinned')
    await inPage('.variants-panel-add').trigger('click')
    expect(lastWidgets(wrapper)[0]!.variants!.at(-1)).toEqual({ id: 'variant-1', when: {}, overrides: {} })
    expect(wrapper.get('.variant-hint').text()).toContain('variant-1')
    wrapper.unmount()
  })

  it('put one in a group, so it draws beside another group’s, and test the scheme', async () => {
    const wrapper = mountEditor()
    const variant = await panel(wrapper)
    await variant('also-titled').get('[aria-label="Group"]').setValue('look')
    await variant('also-titled').get('[aria-label="Group"]').trigger('blur')
    await nextTick()
    expect(lastWidgets(wrapper)[0]!.variants![1]!.group).toBe('look')
    expect(drawnWith(wrapper)).toBe('titled also-titled')
    await variant('quiet')
      .findAll('button')
      .find((button) => button.text() === 'Dark')!
      .trigger('click')
    expect(lastWidgets(wrapper)[0]!.variants![2]!.when).toEqual({ scheme: 'dark' })
    expect(variant('also-titled').text()).toContain('look')
    wrapper.unmount()
  })

  it('test the data any of several ways: one added under any, drawing when either holds, and one taken out back to one', async () => {
    const wrapper = mountEditor()
    const variant = await panel(wrapper)
    const orAnother = () =>
      variant('titled')
        .findAll('button')
        .find((button) => button.text() === 'Or another rule')!
    await orAnother().trigger('click')
    expect(lastWidgets(wrapper)[0]!.variants![0]!.when).toEqual({ if: { any: ['story.title', { path: 'story.title', op: 'exists' }] } })
    await nextTick()
    expect(drawnWith(wrapper)).toBe('titled')
    await variant('titled').findAll('.match-rule-remove')[0]!.trigger('click')
    expect(lastWidgets(wrapper)[0]!.variants![0]!.when).toEqual({ if: { path: 'story.title', op: 'exists' } })
    wrapper.unmount()
  })

  it('list what the pinned one hides, each shown again from there', async () => {
    const hiding: Definition = {
      ...card,
      variants: [{ id: 'bare', overrides: { summary: { hidden: true }, title: { hidden: true, props: { variant: 'caption' } } } }],
    }
    const wrapper = mount(CurlytailEditor, { props: { kit, widgets: [hiding], samples, tour: false }, attachTo: document.body })
    await wrapper.get('.variants-popover-button').trigger('click')
    expect(document.querySelector('.variants-popover-hidden')).toBeNull()
    await inPage('.variants-popover-choices [aria-pressed="false"]:nth-child(4)').trigger('click')
    expect(inPage('.variants-popover-hidden').text()).toContain('Hidden in bare')
    await inPage('.variants-popover-hidden button[title="Show #summary again"]').trigger('click')
    await inPage('.variants-popover-hidden button[title="Show #title again"]').trigger('click')
    expect(lastWidgets(wrapper)[0]!.variants![0]!.overrides).toEqual({ title: { props: { variant: 'caption' } } })
    wrapper.unmount()
  })
})
