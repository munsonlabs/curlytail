import { describe, expect, it } from 'vite-plus/test'
import { packagesFromSource } from '../../vite.source.ts'

const resolvedTo = (name: string) => packagesFromSource.find(({ find }) => find.test(name))?.replacement

describe('another package, read from source', () => {
  it('points @curlytail/core and its editing entry at their src/ files', () => {
    expect(resolvedTo('@curlytail/core')).toMatch(/packages\/core\/src\/index\.ts$/)
    expect(resolvedTo('@curlytail/core/editing')).toMatch(/packages\/core\/src\/editing\.ts$/)
  })

  it('imports @curlytail/core with nothing built', async () => {
    expect(typeof (await import('@curlytail/core'))).toBe('object')
  })
})
