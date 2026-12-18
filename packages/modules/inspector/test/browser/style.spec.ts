import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { drawn, mountInspector, rowOf, story } from './mountInspector'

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

  it('lists a Card’s own tokens as rows, set or not, and points padding typed to its card-padding', async () => {
    const mounted = await mountInspector()
    await page.elementLocator(rowOf('box')).click()
    await page.getByRole('radio', { name: 'Default' }).click()
    await expect.element(page.getByText(/Card’s own/i)).toBeVisible()
    const padding = page.getByRole('combobox', { name: '--w-card-padding', exact: true })
    await expect.element(padding).toHaveAttribute('placeholder', 'var(--w-space-3)')
    await addStyle('padding')
    await expect.element(page.getByText('A Card pads with its card-padding, in its own rows below.')).toBeVisible()
    await userEvent.fill(padding, 'var(--w-space-5)')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => nodeIn(mounted.widgets, 'box').style).toEqual({ '--w-card-padding': 'var(--w-space-5)' })
    await expect.poll(() => drawn('box').style.getPropertyValue('--w-card-padding')).toBe('var(--w-space-5)')
  })

  it('binds a style to data, its own value kept for when the data has none, and unbinds it', async () => {
    const mounted = await mountInspector()
    await selectSummary()
    await page.getByRole('radio', { name: 'Default' }).click()
    await addStyle('color')
    await page.getByRole('button', { name: 'Bind color to data' }).click()
    await page.getByRole('button', { name: 'color comes from' }).click()
    await page.getByRole('option', { name: 'story.headline' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').bindStyle).toEqual({ color: 'story.headline' })
    expect(nodeIn(mounted.widgets, 'summary').style).toEqual({ color: 'var(--w-text)' })
    await expect.element(page.getByRole('combobox', { name: "color if it's empty" })).toHaveValue('var(--w-text)')
    await page.getByRole('button', { name: 'Unbind color' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').bindStyle).toBeUndefined()
  })

  it('gives a colour a light and a dark value from its moon, each set apart, and back to one', async () => {
    const mounted = await mountInspector()
    await selectSummary()
    await addStyle('color')
    await page.getByRole('button', { name: 'Separate light and dark color' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').style?.color).toBe('light-dark(var(--w-text), var(--w-text))')
    await userEvent.fill(page.getByRole('combobox', { name: 'color in dark' }), '#fff')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').style?.color).toBe('light-dark(var(--w-text), #fff)')
    await page.getByRole('button', { name: 'Separate light and dark color' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').style?.color).toBe('var(--w-text)')
  })

  it('says as it’s typed why a property isn’t added there', async () => {
    await mountInspector()
    await selectSummary()
    await userEvent.fill(page.getByRole('textbox', { name: 'Add a CSS property' }), 'margin-top')
    await expect.element(page.getByText('Padding and margin are the box above: click a side to set it.')).toBeVisible()
  })

  it('resets a style the pinned variant changed to the base’s, row by row', async () => {
    const widget = story()
    widget.variants = [{ id: 'compact', overrides: { summary: { style: { color: 'red' } } } }]
    const mounted = await mountInspector([widget])
    await page.getByRole('button', { name: 'Variant', exact: true }).click()
    await page.getByRole('group', { name: 'The variant the canvas draws' }).getByRole('button', { name: 'compact' }).click()
    await userEvent.keyboard('{Escape}')
    await page.elementLocator(rowOf('summary')).click()
    const reset = () => document.querySelector<HTMLElement>('[data-style="color"] button[aria-label^="Reset"]')
    await expect.poll(reset).toBeTruthy()
    await page.elementLocator(reset()!).click()
    await expect.poll(() => mounted.widgets[0]!.variants![0]!.overrides?.summary?.style?.color).toBeUndefined()
  })
})
