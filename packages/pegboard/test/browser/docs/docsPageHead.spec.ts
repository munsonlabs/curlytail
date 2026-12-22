import { expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { DocsPageHead } from '@/index'
import { mountInApp } from '../mount'

it('names the page in its one top heading, its group over it and what it’s about under it', async () => {
  await mountInApp(() => h(DocsPageHead, { title: 'Installing', description: 'From nothing to a first card.', eyebrow: 'Getting started' }))
  const title = page.getByRole('heading', { level: 1, name: 'Installing' })
  await expect.element(title).toBeVisible()
  const eyebrow = page.getByText('Getting started').element()
  const description = page.getByText('From nothing to a first card.').element()
  expect(eyebrow.getBoundingClientRect().bottom).toBeLessThanOrEqual(title.element().getBoundingClientRect().top)
  expect(description.getBoundingClientRect().top).toBeGreaterThanOrEqual(title.element().getBoundingClientRect().bottom)
})
