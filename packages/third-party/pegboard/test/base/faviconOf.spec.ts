import { describe, expect, it } from 'vite-plus/test'
import { faviconOf } from '@/components/base/SiteIcon/scripts/faviconOf'

describe('faviconOf', () => {
  it('is /favicon.ico at the address’s origin, an address’s or a host’s alone', () => {
    expect(faviconOf('https://example.com/news/today?id=1')).toBe('https://example.com/favicon.ico')
    expect(faviconOf('example.com')).toBe('https://example.com/favicon.ico')
    expect(faviconOf('http://localhost:5173/page')).toBe('http://localhost:5173/favicon.ico')
  })

  it('is nothing for what isn’t an address', () => {
    expect(faviconOf('not a site')).toBeUndefined()
  })
})
