import { describe, expect, it } from 'vitest'

describe('milestone 0: your project', () => {
  it('has @tanukit/core, with an entry for apps and one for editors, both loading', async () => {
    expect(typeof (await import('@tanukit/core'))).toBe('object')
    expect(typeof (await import('@tanukit/core/editing'))).toBe('object')
  })
})
