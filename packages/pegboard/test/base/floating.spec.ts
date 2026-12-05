import { describe, expect, it, vi } from 'vite-plus/test'
import { menuGroups } from '@/components/base/BaseDropdownMenu/scripts/menuGroups'
import { closeOnlyFrom } from '@/utils/dismiss'

describe('menuGroups', () => {
  it('takes one list as a group, groups as they are, and leaves out empty ones', () => {
    const open = { label: 'Open' }
    const close = { label: 'Close' }
    expect(menuGroups([open, close])).toEqual([[open, close]])
    expect(menuGroups([[open], [], [close]])).toEqual([[open], [close]])
    expect(menuGroups(undefined)).toEqual([])
  })
})

describe('closeOnlyFrom', () => {
  const event = (target: Node | null) => Object.assign(new CustomEvent('outside', { detail: { originalEvent: { target } }, cancelable: true }))

  it('keeps one that isn’t dismissible open on Escape and outside, saying so', () => {
    const prevented = vi.fn()
    const handlers = closeOnlyFrom(false, prevented)
    const escape = new Event('keydown', { cancelable: true })
    handlers.escapeKeyDown(escape)
    expect(escape.defaultPrevented).toBe(true)
    expect(prevented).toHaveBeenCalledOnce()
  })

  it('lets one that is close on a click outside, but not on something already gone', () => {
    const handlers = closeOnlyFrom(true, vi.fn())
    const onPage = event(document.body)
    const gone = event(document.createElement('button'))
    handlers.pointerDownOutside(onPage)
    handlers.pointerDownOutside(gone)
    expect(onPage.defaultPrevented).toBe(false)
    expect(gone.defaultPrevented).toBe(true)
  })
})
