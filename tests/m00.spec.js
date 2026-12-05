import { describe, expect, it } from 'vitest'

describe('milestone 0: your project', () => {
  it('has @curlytail/core, with an entry for apps and one for editors, both loading', async () => {
    expect(typeof (await import('@curlytail/core'))).toBe('object')
    expect(typeof (await import('@curlytail/core/editing'))).toBe('object')
  })
})
