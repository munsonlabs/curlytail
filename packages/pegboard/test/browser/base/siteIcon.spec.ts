import { describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
import { SiteIcon } from '@/index'
import { mountInApp } from '../mount'

const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>')}`

describe('SiteIcon', () => {
  it('is the icon’s own address over the site’s, drawn as a picture that says nothing', async () => {
    await mountInApp(() => h(SiteIcon, { src: PICTURE, url: 'example.com', ui: { root: 'own' } }))
    await expect.poll(() => document.querySelector('img.own')).not.toBeNull()
    expect(document.querySelector('img.own')!.getAttribute('src')).toBe(PICTURE)
    expect(document.querySelector('img.own')!.getAttribute('alt')).toBe('')
  })

  it('is its icon when there’s no site, or once the site’s fails', async () => {
    await mountInApp(() => [
      h(SiteIcon, { ui: { root: 'none' } }),
      h(SiteIcon, { src: 'data:image/png;base64,AAAA', icon: 'i-lucide-house', ui: { root: 'broken' } }),
    ])
    await expect.poll(() => document.querySelector('.none')?.tagName.toLowerCase()).toBe('svg')
    await expect.poll(() => document.querySelector('.broken')?.tagName.toLowerCase()).toBe('svg')
    expect(document.querySelector('.none')!.getAttribute('aria-hidden')).toBe('true')
  })
})
