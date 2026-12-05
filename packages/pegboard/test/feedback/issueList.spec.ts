import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import IssueList from '@/components/feedback/IssueList/IssueList.vue'
import type { Issue } from '@/components/feedback/IssueList/scripts/IssueList.types'

const ISSUES: Issue[] = [
  { severity: 'error', message: 'Needs a title', target: '#title' },
  { severity: 'warning', message: 'An empty list draws nothing' },
]

describe('IssueList', () => {
  it('lists each problem with what it’s on, coloured by how bad it is', () => {
    const list = mount(IssueList, { props: { items: ISSUES }, global: { stubs: { BaseIcon: true } } })
    const rows = list.findAll('li')
    expect(rows.map((row) => row.text())).toEqual(['#title Needs a title', 'An empty list draws nothing'])
    expect(rows.map((row) => row.attributes('data-severity'))).toEqual(['error', 'warning'])
  })

  it('picks a problem that’s on something, to show where', async () => {
    const list = mount(IssueList, { props: { items: ISSUES }, global: { stubs: { BaseIcon: true } } })
    await list.find('button').trigger('click')
    expect(list.emitted('pick')).toEqual([[ISSUES[0]]])
    expect(list.findAll('button')).toHaveLength(1)
  })

  it('says there are none', () => {
    expect(mount(IssueList, { props: { none: 'All good.' } }).text()).toBe('All good.')
    expect(mount(IssueList).text()).toBe('No problems.')
  })
})
