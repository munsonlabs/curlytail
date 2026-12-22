import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import SiteFooter from '../src/SiteFooter.vue'

describe('the site’s footer', () => {
  it('links to the docs’ tabs and beyond, with no edit link of its own: a page’s is under its article', () => {
    const links = mount(SiteFooter)
      .findAll('a')
      .map((link) => link.text())
    expect(links).toEqual(['Guide', 'Core', 'Studio', 'GitHub', 'npm', 'Previews', 'llms.txt', 'Back to top'])
  })

  it('goes back to the top without a script too', () => {
    expect(mount(SiteFooter).get('a.site-footer-top').attributes('href')).toBe('#top')
  })
})
