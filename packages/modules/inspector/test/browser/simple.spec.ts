import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { mountInspector, rowOf } from './mountInspector'

const nodeIn = (widgets: readonly Definition[], id: string) => widgets[0]!.root.children!.find((child) => child.id === id)!

async function selectInSimple(id: string) {
  await page.getByRole('radio', { name: 'Simple' }).click()
  await expect.poll(() => rowOf(id)).toBeTruthy()
  await page.elementLocator(rowOf(id)).click()
}

describe('Design in Simple, in a browser', () => {
  it('offers named steps from the theme’s tokens for its style, each written as Full writes it', async () => {
    const mounted = await mountInspector()
    await selectInSimple('summary')
    await expect.element(page.getByRole('button', { name: 'Action' })).not.toBeInTheDocument()
    await page.getByRole('radiogroup', { name: 'Text size' }).getByRole('radio', { name: 'XL', exact: true }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').style).toEqual({ 'font-size': 'var(--w-text-xl)' })
    await page.getByRole('radiogroup', { name: 'Weight' }).getByRole('radio', { name: 'Bold' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').style?.['font-weight']).toBe('var(--w-weight-bold)')
  })

  it('shows what bound content comes from, with no way to change it there', async () => {
    await mountInspector()
    await selectInSimple('title')
    await expect.element(page.getByTitle('Comes from story.headline: change it in Full')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Unbind text' })).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Text comes from' })).not.toBeInTheDocument()
  })

  it('offers on each block what it says Simple offers: a Text’s words and look, a Card’s look and spacing, not its gap', async () => {
    await mountInspector()
    await selectInSimple('summary')
    await expect.element(page.getByRole('radiogroup', { name: 'Text size' })).toBeVisible()
    expect(document.querySelector('[data-simple-style="background"]')).toBeNull()
    expect(document.querySelector('.box-sides')).toBeNull()
    await page.elementLocator(rowOf('box')).click()
    await expect.poll(() => document.querySelector('[data-simple-style="background"]')).toBeTruthy()
    expect(document.querySelector('[data-simple-style="font-size"]')).toBeNull()
    await expect.element(page.getByRole('button', { name: 'Content' })).not.toBeInTheDocument()
  })
})
