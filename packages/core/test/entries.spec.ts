import { describe, expect, it } from 'vitest'

describe('core', () => {
  it('has an entry for apps and one for editors, both loading', async () => {
    expect(typeof (await import('@curlytail/core'))).toBe('object')
    expect(typeof (await import('@curlytail/core/editing'))).toBe('object')
  })

  it('runs its unit specs in happy-dom', () => {
    expect(navigator.userAgent).toContain('HappyDOM')
  })
})
