import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { createRegionBlock, defineBlock, extendKit } from '@curlytail/core'
import { drawn, kit, mountInspector, rowOf, story } from './mountInspector'

const childIds = (widgets: readonly Definition[], id: string) => {
  const find = (node: Definition['root']): Definition['root'] | undefined => (node.id === id ? node : node.children?.map(find).find(Boolean))
  return (find(widgets[0]!.root)?.children ?? []).map((child) => child.id)
}

describe('Layers, in a browser', () => {
  it('marks a row shown only when a condition holds, says each row’s id as it’s pointed at, and is as wide as the reference’s', async () => {
    const widget = story()
    widget.root.children![2]!.if = 'story.headline'
    await mountInspector([widget])
    await expect.poll(() => rowOf('summary')).toBeTruthy()
    expect(rowOf('summary').querySelector('[aria-label="Shows only when its condition holds"]')).toBeTruthy()
    const id = () => getComputedStyle(rowOf('title').querySelector('.layers-tab-id')!).display
    // An earlier spec in this browser can leave the pointer where the row is drawn.
    await userEvent.unhover(page.elementLocator(rowOf('title')))
    await expect.poll(id).toBe('none')
    await userEvent.hover(page.elementLocator(rowOf('title')))
    await expect.poll(id).not.toBe('none')
    expect(Math.round(document.querySelector('[data-dock-side="start"]')!.getBoundingClientRect().width)).toBe(232)
  })

  it('marks a row whose block the kit has retired, saying what to use instead', async () => {
    const widget = story()
    widget.root.children!.push({ id: 'old', type: 'OldBox' })
    const retiring = extendKit(kit, { blocks: [defineBlock({ type: 'OldBox', retired: 'Stack', props: {}, component: { render: () => null } })] })
    await mountInspector([widget], { kit: retiring })
    await expect.poll(() => rowOf('old')?.textContent).toContain('Retired')
  })

  it('in a variant says so in its head, dims what’s inside a hidden row, and keeps that row’s eye to show it again', async () => {
    const widget = story()
    widget.variants = [{ id: 'compact', overrides: { box: { hidden: true } } }]
    const mounted = await mountInspector([widget])
    await page.getByRole('button', { name: 'Variant', exact: true }).click()
    await page.getByRole('group', { name: 'The variant the canvas draws' }).getByRole('button', { name: 'compact' }).click()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('hide or reorder in compact')).toBeVisible()
    await expect.poll(() => rowOf('kicker')?.querySelector('[data-hidden]')).toBeTruthy()
    const show = rowOf('box').querySelector<HTMLElement>('.layers-tab-hidden')!
    expect(getComputedStyle(show).visibility).not.toBe('hidden')
    await page.elementLocator(show).click()
    await expect.poll(() => mounted.widgets[0]!.variants![0]!.overrides?.box?.hidden).toBeUndefined()
  })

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
    expect(page.getByRole('button', { name: 'Advert slot' }).element().getAttribute('title')).toBe('A spot for an advert')
  })

  it('adds another of the library’s widgets as a Widget block, drawn inside this one', async () => {
    const teaser: Definition = { version: 2, id: 'teaser', name: 'Teaser', root: { id: 'line', type: 'Text', bind: { text: 'story.headline' } } }
    const mounted = await mountInspector([story(), teaser])
    await openInsert()
    await expect.element(page.getByText('Drawn inside this one: bind its data in Content.')).toBeVisible()
    await page.getByRole('button', { name: 'Teaser' }).click()
    await expect.poll(() => mounted.widgets[0]!.root.children!.find((child) => child.type === 'Widget')?.props).toEqual({ widget: 'teaser' })
    await expect.poll(() => document.querySelector('[data-frame-focused] [data-widget="teaser"]')?.textContent).toBe('Rail strike called off')
  })

  it('shows a spot nobody filled on the canvas, and drops a block dragged onto it inside', async () => {
    const widget = story()
    widget.root.children!.push({ id: 'spot', type: 'Spot', children: [] })
    const spotted = extendKit(kit, { blocks: [createRegionBlock({ type: 'Spot', accepts: ['Divider'] })] })
    const mounted = await mountInspector([widget], { kit: spotted })
    await openInsert()
    await expect.poll(() => drawn('spot')?.getBoundingClientRect().height ?? 0).toBeGreaterThan(0)
    await userEvent.dragAndDrop(page.getByRole('button', { name: 'Divider' }), page.elementLocator(drawn('spot')), { steps: 10 })
    await expect.poll(() => childIds(mounted.widgets, 'spot')).toEqual(['divider'])
  })

  it('drops a block dragged onto the canvas where the box shows, inside a container', async () => {
    const mounted = await mountInspector()
    await openInsert()
    await expect.poll(() => drawn('box')).toBeTruthy()
    await userEvent.dragAndDrop(page.getByRole('button', { name: 'Divider' }), page.elementLocator(drawn('box')), { steps: 10 })
    await expect.poll(() => childIds(mounted.widgets, 'box')).toEqual(['kicker', 'divider'])
  })
})
