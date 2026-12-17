import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { drawn, mountInspector, rowOf, story } from './mountInspector'

const childIds = (widgets: readonly Definition[], id: string) => {
  const find = (node: Definition['root']): Definition['root'] | undefined => (node.id === id ? node : node.children?.map(find).find(Boolean))
  return (find(widgets[0]!.root)?.children ?? []).map((child) => child.id)
}

describe('Layers, in a browser', () => {
  it('lists every node with its block’s name and what it shows, marking which slot a child is in', async () => {
    await mountInspector()
    await expect.poll(() => rowOf('kicker')?.textContent).toContain('header')
    expect(rowOf('title').textContent).toContain('story.headline')
    expect(rowOf('summary').textContent).toContain('“Words”')
  })

  it('drops a row dragged into a container there', async () => {
    const mounted = await mountInspector()
    await expect.poll(() => rowOf('summary')).toBeTruthy()
    await userEvent.dragAndDrop(page.elementLocator(rowOf('summary')), page.elementLocator(rowOf('box')), { steps: 10 })
    await expect.poll(() => childIds(mounted.widgets, 'box')).toEqual(['kicker', 'summary'])
  })

  it('selects the row clicked, as the canvas does', async () => {
    await mountInspector()
    await expect.poll(() => rowOf('summary')).toBeTruthy()
    await page.elementLocator(rowOf('summary')).click()
    await expect.poll(() => rowOf('summary').dataset.selected).toBe('true')
  })
})

// Insert is a panel of its own, opened from the bar under the canvas.
const openInsert = async () => {
  await expect.poll(() => document.querySelector('[data-panel-button="insert"]')).toBeTruthy()
  await page.elementLocator(document.querySelector('[data-panel-button="insert"]')!).click()
}

describe('Insert, in a browser', () => {
  it('adds a block clicked inside what’s selected, bound to the data that fits it', async () => {
    const mounted = await mountInspector()
    await expect.poll(() => rowOf('box')).toBeTruthy()
    await page.elementLocator(rowOf('box')).click()
    await openInsert()
    await page.getByRole('button', { name: 'Text', exact: true }).click()
    await expect.poll(() => childIds(mounted.widgets, 'box')).toEqual(['kicker', 'text'])
    expect(mounted.widgets[0]!.root.children![1]!.children![1]!.bind).toEqual({ text: 'story.headline' })
  })

  it('shows the kit’s own blocks under their group, with their label', async () => {
    await mountInspector()
    await openInsert()
    await expect.element(page.getByText('Ads', { exact: true })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Advert slot' })).toBeVisible()
  })

  it('adds another of the library’s widgets as a Widget block, drawn inside this one', async () => {
    const teaser: Definition = { version: 2, id: 'teaser', name: 'Teaser', root: { id: 'line', type: 'Text', bind: { text: 'story.headline' } } }
    const mounted = await mountInspector([story(), teaser])
    await openInsert()
    await page.getByRole('button', { name: 'Teaser' }).click()
    await expect.poll(() => mounted.widgets[0]!.root.children!.find((child) => child.type === 'Widget')?.props).toEqual({ widget: 'teaser' })
    await expect.poll(() => document.querySelector('[data-frame-focused] [data-widget="teaser"]')?.textContent).toBe('Rail strike called off')
  })

  it('drops a block dragged onto the canvas where the box shows, inside a container', async () => {
    const mounted = await mountInspector()
    await openInsert()
    await expect.poll(() => drawn('box')).toBeTruthy()
    await userEvent.dragAndDrop(page.getByRole('button', { name: 'Divider' }), page.elementLocator(drawn('box')), { steps: 10 })
    await expect.poll(() => childIds(mounted.widgets, 'box')).toEqual(['kicker', 'divider'])
  })
})
