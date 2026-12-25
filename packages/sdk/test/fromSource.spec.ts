import { describe, expect, it } from 'vite-plus/test'
import { sourceFileOf } from '@munsonlabs/shipkit/vite/shared'

describe('another package, read from source', () => {
  it('finds @curlytail/core and its editing entry at their src/ files', () => {
    expect(sourceFileOf('@curlytail/core')).toMatch(/packages\/core\/src\/index\.ts$/)
    expect(sourceFileOf('@curlytail/core/editing')).toMatch(/packages\/core\/src\/editing\.ts$/)
  })

  it('imports @curlytail/core with nothing built', async () => {
    expect(typeof (await import('@curlytail/core'))).toBe('object')
  })
})
