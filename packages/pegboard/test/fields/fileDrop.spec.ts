import { describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import FileDrop from '@/components/fields/FileDrop/FileDrop.vue'

const stubs = {
  BaseIcon: true,
  BaseButton: defineComponent({
    setup:
      (props, { attrs }) =>
      () =>
        h('button', attrs),
  }),
}
const file = (name: string, type: string) => new File(['x'], name, { type })
const drop = (wrapper: VueWrapper, files: File[]) => wrapper.trigger('drop', { dataTransfer: { files } })

describe('FileDrop', () => {
  it('takes dropped files that it accepts, by extension or by type', async () => {
    const wrapper = mount(FileDrop, { props: { accept: '.svg,image/png', multiple: true }, global: { stubs } })
    await drop(wrapper, [file('logo.svg', 'image/svg+xml'), file('photo.png', 'image/png'), file('notes.txt', 'text/plain')])
    expect(wrapper.emitted<[File[]]>('files')![0][0].map((each) => each.name)).toEqual(['logo.svg', 'photo.png'])
  })

  it('takes one unless it’s multiple, and nothing while it’s disabled', async () => {
    const one = mount(FileDrop, { global: { stubs } })
    await drop(one, [file('a.json', 'application/json'), file('b.json', 'application/json')])
    expect(one.emitted<[File[]]>('files')![0][0].map((each) => each.name)).toEqual(['a.json'])

    const disabled = mount(FileDrop, { props: { disabled: true }, global: { stubs } })
    await drop(disabled, [file('a.json', 'application/json')])
    expect(disabled.emitted('files')).toBeUndefined()
    expect(disabled.attributes('aria-disabled')).toBe('true')
  })

  it('takes nothing while it’s busy, and says so in place of its button', async () => {
    const wrapper = mount(FileDrop, { props: { busy: true, busyLabel: 'Importing…' }, global: { stubs } })
    await drop(wrapper, [file('a.json', 'application/json')])
    expect(wrapper.emitted('files')).toBeUndefined()
    expect(wrapper.find('[role="status"]').text()).toBe('Importing…')
    expect(wrapper.find('button').exists()).toBe(false)
    expect(wrapper.attributes('aria-busy')).toBe('true')
  })

  it('draws its slot in place of its label, and a description beneath', () => {
    const wrapper = mount(FileDrop, {
      props: { description: 'JSON, up to 1 MB' },
      slots: { default: '<strong>Import a library</strong>' },
      global: { stubs },
    })
    expect(wrapper.find('strong').text()).toBe('Import a library')
    expect(wrapper.find('.file-drop-label').exists()).toBe(false)
    expect(wrapper.find('.file-drop-description').text()).toBe('JSON, up to 1 MB')
  })
})
