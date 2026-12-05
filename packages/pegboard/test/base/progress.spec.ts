import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import BaseProgress from '@/components/base/BaseProgress/BaseProgress.vue'
import BaseSpinner from '@/components/base/BaseSpinner/BaseSpinner.vue'

describe('BaseProgress', () => {
  it('says how far it’s got out of its max, named by its label', () => {
    const progress = mount(BaseProgress, { props: { value: 3, max: 4, label: 'Steps done' } })
    expect(progress.attributes()).toMatchObject({
      role: 'progressbar',
      'aria-label': 'Steps done',
      'aria-valuenow': '3',
      'aria-valuemax': '4',
    })
    expect(progress.get('.base-progress-indicator').attributes('style')).toContain('translate: -25% 0')
  })

  it('has no value while its end isn’t known', () => {
    const progress = mount(BaseProgress, { props: { value: null } })
    expect(progress.attributes('aria-valuenow')).toBeUndefined()
    expect(progress.get('.base-progress-indicator').attributes('data-state')).toBe('indeterminate')
  })
})

describe('BaseSpinner', () => {
  it('is a status that says what’s under way', () => {
    const spinner = mount(BaseSpinner, { props: { label: 'Saving', size: 'lg' } })
    expect(spinner.attributes('role')).toBe('status')
    expect(spinner.text()).toBe('Saving')
    expect(spinner.get('svg').attributes('aria-hidden')).toBe('true')
  })
})
