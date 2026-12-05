import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, h, type Component } from 'vue'
import VersionHistory from '@/components/panels/VersionHistory/VersionHistory.vue'
import { versionLines, versionWhen } from '@/components/panels/VersionHistory/scripts/versionHistory'
import { formatWhen } from '@/utils/formatWhen'

const stubs = {
  BaseButton: defineComponent({
    props: ['label', 'disabled', 'loading'],
    setup:
      (props, { attrs }) =>
      () =>
        h('button', { ...attrs, disabled: props.disabled }, props.label),
  }),
  BaseEmpty: defineComponent({ props: ['title', 'description'], setup: (props) => () => h('p', { class: 'empty' }, props.title) }),
}

const NINE = new Date(2026, 10, 16, 9, 0).getTime()
const VERSIONS = [
  { id: 'c', at: NINE + 2 * 3600e3, updatedAt: NINE + 2 * 3600e3 + 240e3 },
  { id: 'b', at: NINE + 3600e3, detail: 'restored from earlier' },
  { id: 'a', at: NINE, label: 'Version 1', author: 'Ada', detail: 'Release 1' },
]

// As `Component`: `vp check` reads a .vue through its shim, which has no props to set later.
const mountHistory = (props = {}, slots = {}) =>
  mount(VersionHistory as Component, { props: { versions: VERSIONS, current: 'c', ...props }, slots, global: { stubs }, attachTo: document.body })

describe('versionWhen', () => {
  it('says when a version was saved, and till when for one a burst of saves kept updating', () => {
    expect(versionWhen({ id: 1, at: NINE })).toBe(formatWhen(NINE))
    const span = versionWhen({ id: 1, at: NINE, updatedAt: NINE + 240e3 })
    expect(span.startsWith(`${formatWhen(NINE)} to `)).toBe(true)
    expect(span).not.toContain(formatWhen(NINE + 240e3))
    expect(versionWhen({ id: 1, at: NINE, updatedAt: NINE + 86400e3 })).toBe(`${formatWhen(NINE)} to ${formatWhen(NINE + 86400e3)}`)
  })

  it('titles a version by its label when it has one, when it was saved in its byline', () => {
    expect(versionLines(VERSIONS[2])).toEqual({ title: 'Version 1', byline: `Ada · Release 1 · ${formatWhen(NINE)}` })
    expect(versionLines(VERSIONS[1])).toEqual({ title: formatWhen(NINE + 3600e3), byline: 'restored from earlier' })
  })
})

describe('VersionHistory', () => {
  it('lists the versions, the current one marked', () => {
    const history = mountHistory()
    const rows = history.findAll('.version-history-row')
    expect(rows).toHaveLength(3)
    expect(rows[0].text()).toContain('now')
    expect(rows[1].text()).toContain('· restored from earlier')
    expect(rows[2].text()).toContain('Version 1')
    expect(history.find('ol').attributes('aria-label')).toBe('Saved versions')
    history.unmount()
  })

  it('opens a version picked, for its slot to show, and restores it', async () => {
    const history = mountHistory({}, { picked: '<template #picked="{ version }">Comparing {{ version.id }}</template>' })
    expect(history.find('aside').exists()).toBe(false)
    await history.findAll('.version-history-row')[1].trigger('click')
    expect(history.emitted('update:picked')).toEqual([['b']])
    await history.setProps({ picked: 'b' })
    expect(history.find('.version-history-row').attributes('aria-pressed')).toBe('false')
    expect(history.find('aside').text()).toContain('Comparing b')
    await history.find('aside button').trigger('click')
    expect(history.emitted('restore')).toEqual([[VERSIONS[1]]])
    history.unmount()
  })

  it('restores the current version too, but not one it’s told not to', async () => {
    const history = mountHistory({ picked: 'c' })
    expect(history.find('aside button').attributes('disabled')).toBeUndefined()
    await history.setProps({ picked: 'a', restoreDisabled: true })
    expect(history.find('aside button').attributes('disabled')).toBeDefined()
    history.unmount()
  })

  it('says when there’s nothing, but not while it’s loading', async () => {
    const history = mountHistory({ versions: [], loading: true })
    expect(history.find('.empty').exists()).toBe(false)
    await history.setProps({ loading: false })
    expect(history.find('.empty').text()).toBe('No history yet')
    history.unmount()
  })

  it('moves along the list with the arrows, Home and End', async () => {
    const history = mountHistory()
    const rows = history.findAll('.version-history-row')
    expect(rows.map((row) => row.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await rows[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rows[1].element)
    await rows[1].trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(rows[2].element)
    history.unmount()
  })
})
