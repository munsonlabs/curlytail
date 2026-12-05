import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'
import { afterPageChange, glideName, settled } from '@/utils/pageTransitions'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

/** Whether `promise` has settled, once what's already queued has run. */
async function hasSettled(promise: Promise<void>) {
  let done = false
  void promise.then(() => (done = true))
  await vi.advanceTimersByTimeAsync(0)
  return done
}

it('settles once the page stops changing, waiting out a change still coming', async () => {
  const root = document.createElement('div')
  const waiting = settled(root, { quiet: 30, atMost: 500 })
  await vi.advanceTimersByTimeAsync(20)
  root.append('the actions, a moment later')
  await vi.advanceTimersByTimeAsync(29)
  expect(await hasSettled(waiting)).toBe(false)
  await vi.advanceTimersByTimeAsync(1)
  expect(await hasSettled(waiting)).toBe(true)
})

it('settles after the longest it waits, on a page that never stops changing', async () => {
  const root = document.createElement('div')
  const ticking = setInterval(() => root.append('.'), 5)
  const waiting = settled(root, { quiet: 30, atMost: 80 })
  await vi.advanceTimersByTimeAsync(79)
  expect(await hasSettled(waiting)).toBe(false)
  await vi.advanceTimersByTimeAsync(1)
  expect(await hasSettled(waiting)).toBe(true)
  clearInterval(ticking)
})

it('lets a page draw at once when no page change is under way', async () => {
  let drawn = false
  await afterPageChange().then(() => (drawn = true))
  expect(drawn).toBe(true)
})

it('names what glides from one page to the next, as a name CSS can hold', () => {
  expect(glideName('library-news')).toEqual({ viewTransitionName: 'library-news' })
  expect(glideName('library-news.2 b')).toEqual({ viewTransitionName: 'library-news-2-b' })
})
