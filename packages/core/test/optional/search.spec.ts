import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { nextTick, ref } from 'vue'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { validateDefinition } from '@curlytail/core/editing'
import { searchBlock } from '@curlytail/core/forms'

const sorts = [
  { value: 'new', label: 'Newest' },
  { value: 'top', label: 'Best' },
]
const search = vi.fn()
const kit = createKit({
  sources: [{ id: 'app', fields: { sorts: { type: 'list' }, search: { type: 'action' } }, setup: () => ({ sorts, search }) }],
  blocks: [searchBlock],
})
const finder: Definition = {
  version: 2,
  id: 'finder',
  root: { id: 'search', type: 'Search', props: { bar: true }, bind: { sorts: 'app.sorts' }, on: { search: 'app.search' } },
}

describe('the Search block', () => {
  it('emits its words and the order picked as a block event, which runs what the node binds', async () => {
    expect(validateDefinition(kit, finder)).toEqual([])
    const wrapper = mount(Widget, { props: { kit, definition: finder } })
    expect(wrapper.findAll('option').map((option) => option.text())).toEqual(['Newest', 'Best'])
    await wrapper.get('input').setValue('  teapot ')
    await wrapper.get('select').setValue('top')
    await wrapper.get('form').trigger('submit')
    expect(search).toHaveBeenCalledWith({ query: 'teapot', sort: 'top' })
    expect(wrapper.get('form').classes()).toEqual(['w-search', 'is-bar'])
  })

  it('shows the first order when the one it’s given isn’t among them, or the sorts come after it', async () => {
    const given = (sort: string): Definition => ({ ...finder, root: { ...finder.root, props: { bar: true, sort } } })
    expect((mount(Widget, { props: { kit, definition: given('oldest') } }).get('select').element as HTMLSelectElement).value).toBe('new')
    expect((mount(Widget, { props: { kit, definition: given('top') } }).get('select').element as HTMLSelectElement).value).toBe('top')
    const arriving = ref<typeof sorts>([])
    const lateKit = createKit({
      sources: [{ id: 'app', fields: { sorts: { type: 'list' }, search: { type: 'action' } }, setup: () => ({ sorts: arriving, search }) }],
      blocks: [searchBlock],
    })
    const late = mount(Widget, { props: { kit: lateKit, definition: finder } })
    expect(late.find('select').exists()).toBe(false)
    arriving.value = sorts
    await nextTick()
    expect((late.get('select').element as HTMLSelectElement).value).toBe('new')
  })

  it('submits nothing with no words, unless it allows that', async () => {
    search.mockClear()
    const wrapper = mount(Widget, { props: { kit, definition: finder } })
    await wrapper.get('form').trigger('submit')
    expect(search).not.toHaveBeenCalled()
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
  })
})
