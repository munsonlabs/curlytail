import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { storiesKit, widgets } from 'stories-kit'

const NOW = Date.parse('2026-06-01T12:00:00Z')
const publishedAgo = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString()
const timeShown = (published: string) =>
  mount(Widget, { props: { kit: storiesKit, definitions: widgets, data: { id: 'a', type: 'article', title: 'A', published } } })
    .get('[data-node-id="time"]')
    .text()

describe('when a story was published', () => {
  it('reads in minutes, then hours, then days', () => {
    vi.useFakeTimers({ now: NOW })
    expect([timeShown(publishedAgo(12)), timeShown(publishedAgo(180)), timeShown(publishedAgo(3 * 1440))]).toEqual(['12m ago', '3h ago', '3d ago'])
    vi.useRealTimers()
  })
})
