import { describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import SaveProblem from '@/components/feedback/SaveProblem/SaveProblem.vue'

describe('SaveProblem', () => {
  it('says why a save failed, and tries again when asked', async () => {
    const retry = vi.fn()
    const problem = mount(SaveProblem, { props: { error: 'The network went away.', retry } })
    expect(problem.text()).toContain('The network went away.')
    await problem.get('button').trigger('click')
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('offers only a reload when someone else saved since', () => {
    const problem = mount(SaveProblem, { props: { conflict: true, retry: vi.fn(), what: 'the drafts' } })
    expect(problem.text()).toContain('the drafts')
    expect(problem.findAll('button').map((button) => button.text())).toEqual(['Reload'])
  })

  it('draws nothing while every save lands', () => {
    expect(mount(SaveProblem).html()).toBe('<!--v-if-->')
  })
})
