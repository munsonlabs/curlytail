import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseEmpty from '@/components/base/BaseEmpty/BaseEmpty.vue'

describe('BaseEmpty', () => {
  it('draws only what it’s given', () => {
    const empty = mount(BaseEmpty, { props: { title: 'No versions' } })
    expect(empty.find('[data-slot="title"]').text()).toBe('No versions')
    expect(empty.find('[data-slot="description"]').exists()).toBe(false)
    expect(empty.find('[data-slot="actions"]').exists()).toBe(false)
  })
})
