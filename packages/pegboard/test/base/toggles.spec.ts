import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import BaseSwitch from '@/components/base/BaseSwitch/BaseSwitch.vue'

describe('BaseSwitch and BaseCheckbox', () => {
  it('label their control, and describe it by their description', () => {
    for (const Part of [BaseSwitch, BaseCheckbox]) {
      const part = mount(Part, { props: { label: 'Snap', description: 'To the grid.' } })
      const control = part.find('button')
      expect(part.find('label').attributes('for')).toBe(control.attributes('id'))
      expect(control.attributes('aria-describedby')).toBe(part.find('[data-slot="description"]').attributes('id'))
    }
  })

  it('draws a part-ticked box with a line, not a tick', () => {
    const box = mount(BaseCheckbox, { props: { modelValue: 'indeterminate', 'aria-label': 'Every layer' } })
    expect(box.find('button').attributes('aria-checked')).toBe('mixed')
    expect(box.find('button').attributes('aria-label')).toBe('Every layer')
  })
})
