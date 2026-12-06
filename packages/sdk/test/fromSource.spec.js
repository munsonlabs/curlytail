import { describe, expect, it } from 'vitest'
import { packagesFromSource } from '../../vite.source.js'

/** @param {string} name */
const resolvedTo = (name) => packagesFromSource.find(({ find }) => find.test(name))?.replacement

describe('another package, read from source', () => {
  it('points @curlytail/core and its editing entry at their src/ files', () => {
    expect(resolvedTo('@curlytail/core')).toMatch(/packages\/core\/src\/index\.js$/)
    expect(resolvedTo('@curlytail/core/editing')).toMatch(/packages\/core\/src\/editing\.js$/)
  })

  it('imports @curlytail/core with nothing built', async () => {
    expect(typeof (await import('@curlytail/core'))).toBe('object')
  })
})
