import { expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { DocsPager } from '@/index'
import { mountInApp, stubRouter } from '../mount'

it('links the pages before and after this one, saying which is which, the next at the end', async () => {
  const push = vi.fn()
  await mountInApp(
    () =>
      h('div', { style: 'width: 40rem' }, [
        h(DocsPager, {
          previous: { title: 'Introduction', to: '/guide/introduction', description: 'What it is.' },
          next: { title: 'Running it', to: '/guide/running' },
        }),
      ]),
    [stubRouter(push)],
  )
  const previous = page.getByRole('link', { name: /Previous.*Introduction/ })
  const next = page.getByRole('link', { name: /Next.*Running it/ })
  await expect.element(previous).toBeVisible()
  await expect.element(page.getByText('What it is.')).toBeVisible()
  expect(next.element().getBoundingClientRect().left).toBeGreaterThan(previous.element().getBoundingClientRect().right)
  await next.click()
  expect(push).toHaveBeenCalledWith('/guide/running')
})

it('draws nothing with neither page', async () => {
  await mountInApp(() => h('div', { class: 'holder' }, h(DocsPager)))
  await expect.poll(() => document.querySelector('.holder')).not.toBeNull()
  expect(document.querySelector('.docs-pager')).toBeNull()
})
