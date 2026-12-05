import { describe, expect, it, vi } from 'vite-plus/test'
import { download } from '@/utils/download'

describe('download', () => {
  it('saves text as a file of that name, through a link it clicks and lets go of', () => {
    const clicked: { href: string; download: string }[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push({ href: this.href, download: this.download })
    })
    URL.createObjectURL = vi.fn(() => 'blob:file')
    URL.revokeObjectURL = vi.fn()
    download('card.json', '{}')
    expect(clicked).toEqual([{ href: 'blob:file', download: 'card.json' }])
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:file')
  })
})
