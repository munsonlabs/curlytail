import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { extendKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { iconBlock } from '@curlytail/core/icon'
import { kit, mountInspector, rowOf, story } from './mountInspector'

const nodeIn = (widgets: readonly Definition[], id: string) => {
  const find = (node: Definition['root']): Definition['root'] | undefined => (node.id === id ? node : node.children?.map(find).find(Boolean))
  return find(widgets[0]!.root)!
}

async function select(id: string) {
  await expect.poll(() => rowOf(id)).toBeTruthy()
  await page.elementLocator(rowOf(id)).click()
}

describe('Design, in a browser', () => {
  it('has one head: what’s selected, with + and ⋯, or with nothing selected the widget, its kind and ⋯', async () => {
    await mountInspector([{ ...story(), name: 'Story' }])
    await page.getByRole('button', { name: 'Design', exact: true }).click()
    const design = () => document.querySelector<HTMLElement>('[data-dock-floating="design"], [data-tour="panel-design"]')!
    await expect.poll(() => design()?.querySelector('.design-head')?.textContent).toContain('Story')
    expect(design().querySelector('.design-head')!.textContent).toContain('widget')
    expect(design().querySelectorAll('.dock-group-head')).toHaveLength(0)
    expect(design().textContent).toContain('The widget’s own look is in Theme.')
    await select('summary')
    await expect.poll(() => design().querySelector('.design-head')?.textContent).toContain('#summary')
    expect(design().querySelectorAll('.editor-panel-head')).toHaveLength(1)
    await page.getByRole('button', { name: 'Move, duplicate, delete' }).click()
    for (const item of [/^Copy as JSON/, /^Show in the JSON/, /^Theme/, /^JSON/, /^Close the panel/])
      await expect.element(page.getByRole('menuitem', { name: item })).toBeVisible()
  })

  it('closes from the × on its own head, with or without something selected', async () => {
    await mountInspector()
    const design = () => document.querySelector('[data-dock-floating="design"], [data-tour="panel-design"]')
    await page.getByRole('button', { name: 'Design', exact: true }).click()
    await expect.poll(design).toBeTruthy()
    await page.getByRole('button', { name: 'Close Design' }).click()
    await expect.poll(design).toBeNull()
    await select('summary')
    await expect.poll(design).toBeTruthy()
    await page.getByRole('button', { name: 'Close Design' }).click()
    await expect.poll(design).toBeNull()
  })

  it('opens with the selected element’s sections, a prop switching between fixed and bound, each change applied', async () => {
    const mounted = await mountInspector()
    await select('summary')
    await expect.element(page.getByRole('button', { name: 'Content' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Action' })).toBeVisible()
    await page.getByRole('button', { name: 'Bind text' }).click()
    await page.getByRole('button', { name: 'Text comes from' }).click()
    await page.getByRole('option', { name: 'story.headline' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').bind).toEqual({ text: 'story.headline' })
    await page.getByRole('button', { name: 'Unbind text' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').bind).toBeUndefined()
  })

  it('picks the widget a Widget block draws from the library’s other widgets', async () => {
    const teaser = (id: string, name: string): Definition => ({
      version: 2,
      id,
      name,
      root: { id: 'line', type: 'Text', bind: { text: 'story.headline' } },
    })
    const widget = story()
    widget.root.children!.push({ id: 'inside', type: 'Widget', props: { widget: 'teaser' } })
    const mounted = await mountInspector([widget, teaser('teaser', 'Teaser'), teaser('promo', 'Promo')])
    await select('inside')
    await page.getByRole('combobox', { name: 'Widget' }).click()
    await expect.element(page.getByRole('option', { name: 'Teaser' })).toBeVisible()
    await page.getByRole('option', { name: 'Promo' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'inside').props).toEqual({ widget: 'promo' })
  })

  it('picks a Button’s icon from the library’s icons, as any prop of icons is', async () => {
    const widget = story()
    widget.root.children!.push({ id: 'follow', type: 'Button', props: { label: 'Follow', icon: 'plus' } })
    await mountInspector([widget])
    await select('follow')
    await expect.element(page.getByRole('button', { name: 'Icon: plus' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Active icon: none' })).toBeVisible()
  })

  it('offers a Text’s prefix and suffix from +, set as words around its text', async () => {
    const mounted = await mountInspector()
    await select('summary')
    await page.getByRole('button', { name: 'Set another property' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Suffix' })).toBeVisible()
    await page.getByRole('menuitem', { name: 'Prefix' }).click()
    await userEvent.fill(page.getByRole('textbox', { name: 'Prefix' }), 'Read: ')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').props).toEqual({ text: 'Words', prefix: 'Read: ' })
  })

  it('shows the path to what’s selected, a crumb picked selecting it', async () => {
    await mountInspector()
    await select('kicker')
    const path = page.getByRole('navigation', { name: 'Selection path' })
    await expect.element(path).toBeVisible()
    await path.getByRole('button', { name: 'Stack' }).click()
    await expect.poll(() => rowOf('card').dataset.selected).toBe('true')
  })

  it('offers the kit’s actions in scope for a tap', async () => {
    const mounted = await mountInspector()
    await select('summary')
    await page.getByRole('button', { name: 'On tap' }).click()
    await page.getByRole('option', { name: 'story.open' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'summary').on).toEqual({ click: 'story.open' })
  })

  it('says it’s editing the pinned variant, and that what’s selected is hidden in it, showing it again from there', async () => {
    const mounted = await mountInspector()
    await page.getByRole('button', { name: 'Variant', exact: true }).click()
    await page.getByRole('group', { name: 'The variant the canvas draws' }).getByRole('button', { name: 'compact' }).click()
    await userEvent.keyboard('{Escape}')
    await select('summary')
    await expect
      .poll(() => document.querySelector('.selection-panel-variant')?.textContent?.replace(/\s+/g, ' ').trim())
      .toBe('Editing compact: changes go to the variant.')
    await page.getByRole('button', { name: 'Move, duplicate, delete' }).click()
    await page.getByRole('menuitem', { name: 'Hide in this variant' }).click()
    const notice = () => document.querySelector('.selection-panel-offscreen')?.textContent?.replace(/\s+/g, ' ').trim()
    await expect.poll(notice).toContain('Hidden in compact.')
    await page.getByRole('button', { name: 'Show', exact: true }).click()
    await expect.poll(() => mounted.widgets[0]!.variants![0]!.overrides ?? {}).toEqual({})
    await expect.poll(notice).toBeUndefined()
  })

  it('hides an element in the pinned variant only', async () => {
    const mounted = await mountInspector()
    await page.getByRole('button', { name: 'Variant', exact: true }).click()
    await page.getByRole('group', { name: 'The variant the canvas draws' }).getByRole('button', { name: 'compact' }).click()
    await userEvent.keyboard('{Escape}')
    await select('summary')
    await page.getByRole('button', { name: 'Move, duplicate, delete' }).click()
    await page.getByRole('menuitem', { name: 'Hide in this variant' }).click()
    await expect.poll(() => mounted.widgets[0]!.variants![0]!.overrides).toEqual({ summary: { hidden: true } })
    expect(nodeIn(mounted.widgets, 'summary')).toEqual({ id: 'summary', type: 'Text', props: { text: 'Words' } })
  })

  it('offers an icon its own set, and a fill while it’s active from the theme’s colours', async () => {
    const widget = story()
    widget.root.children!.push({ id: 'save', type: 'Icon', props: { name: 'heart' } })
    const mounted = await mountInspector([widget], { kit: extendKit(kit, { blocks: [iconBlock] }) })
    await select('save')
    await page.getByRole('button', { name: 'Set another property' }).click()
    await page.getByRole('menuitem', { name: 'Library' }).click()
    await page.getByRole('combobox', { name: 'Library' }).click()
    await page.getByRole('option', { name: 'Phosphor' }).click()
    await expect.poll(() => nodeIn(mounted.widgets, 'save').props).toEqual({ name: 'heart', library: 'phosphor' })
    await page.getByRole('button', { name: 'Set another property' }).click()
    await page.getByRole('menuitem', { name: 'Active fill' }).click()
    await page.getByRole('combobox', { name: 'Active fill', exact: true }).click()
    await expect.element(page.getByRole('option', { name: 'var(--w-alert)' })).toBeVisible()
  })
})
