import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { drawn, mountInspector, rowOf } from './mountInspector'

const nodeIn = (widgets: readonly Definition[], id: string) => {
  const find = (node: Definition['root']): Definition['root'] | undefined => (node.id === id ? node : node.children?.map(find).find(Boolean))
  return find(widgets[0]!.root)!
}

async function selectSummary() {
  await page.elementLocator(rowOf('summary')).click()
  await expect.element(page.getByRole('button', { name: 'Style', exact: true })).toBeVisible()
}

async function addStyle(property: string) {
  await userEvent.fill(page.getByRole('textbox', { name: 'Add a CSS property' }), property)
  await userEvent.keyboard('{Enter}')
}

describe('Style, in a browser', () => {
  it('offers the theme’s colour tokens for a colour, before a raw value', async () => {
    const mounted = await mountInspector()
    await selectSummary()
    await addStyle('color')
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').style).toEqual({ color: 'var(--w-text)' })
    await page.getByRole('combobox', { name: 'color', exact: true }).click()
    const offered = page.getByRole('option')
    await expect.element(offered.first()).toBeVisible()
    const values = [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent?.trim())
    expect(values).toContain('var(--w-accent)')
    expect(values.every((value) => value?.startsWith('var(--w-'))).toBe(true)
  })

  it('edits the node’s hover styles in Hover, and the canvas shows them', async () => {
    const mounted = await mountInspector()
    await selectSummary()
    await page.getByRole('radio', { name: 'Hover' }).click()
    await addStyle('opacity')
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').hover).toEqual({ opacity: '' })
    await userEvent.fill(page.getByRole('combobox', { name: 'opacity', exact: true }), '0.5')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').hover).toEqual({ opacity: '0.5' })
    expect(nodeIn(mounted.widgets, 'summary').style).toBeUndefined()
    await expect.poll(() => getComputedStyle(drawn('summary')).opacity).toBe('0.5')
  })

  it('edits a styleWhen rule’s condition with IfField', async () => {
    const mounted = await mountInspector()
    await selectSummary()
    await page.getByRole('button', { name: 'Style when', exact: true }).click()
    await page.getByRole('button', { name: 'Add a style when' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').styleWhen).toEqual([{ if: '', style: {} }])
    await page.elementLocator(document.querySelector('[data-rule="1"]')!).getByRole('button', { name: 'Always: add a rule' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').styleWhen?.[0]?.if).toMatchObject({ path: 'story.headline', op: 'exists' })
  })
})
