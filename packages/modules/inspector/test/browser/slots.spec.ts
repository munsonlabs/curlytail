import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { drawn, mountInspector, rowOf } from './mountInspector'

const panel = (): Definition => ({
  version: 2,
  kind: 'component',
  id: 'panel',
  name: 'Panel',
  root: {
    id: 'frame',
    type: 'Stack',
    children: [
      { id: 'content', type: 'Slot' },
      { id: 'bar', type: 'Stack', children: [{ id: 'extra', type: 'Slot' }] },
    ],
  },
})
const front = (): Definition => ({
  version: 2,
  id: 'front',
  name: 'Front',
  root: {
    id: 'page',
    type: 'Stack',
    children: [
      {
        id: 'use',
        type: 'panel',
        children: [
          { id: 'lead', type: 'Text', props: { text: 'Lead' } },
          { id: 'note', type: 'Text', props: { text: 'Note' } },
        ],
      },
    ],
  },
})

const named = (widgets: readonly Definition[], id: string) =>
  widgets
    .find((widget) => widget.id === 'panel')!
    .root.children!.flatMap((child) => [child, ...(child.children ?? [])])
    .find((node) => node.id === id)!
const childOfUse = (widgets: readonly Definition[], id: string) =>
  widgets.find((widget) => widget.id === 'front')!.root.children![0]!.children!.find((child) => child.id === id)!
const head = () => document.querySelector('.design-head')?.textContent?.replace(/\s+/g, ' ')
const row = (id: string) => rowOf(id)?.textContent?.replace(/\s+/g, ' ')

async function select(id: string) {
  await expect.poll(() => rowOf(id)).toBeTruthy()
  await page.elementLocator(rowOf(id)).click()
}

describe('named slots, in a browser', () => {
  it('names a Slot in its panel, refuses a clash, and puts a child of a use in it by picking it, drawn there', async () => {
    const mounted = await mountInspector([panel(), front()])
    await select('extra')
    await expect.poll(head).toMatch(/#extra\s*· default/)
    await userEvent.fill(page.getByRole('textbox', { name: 'Name' }), 'actions')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => named(mounted.widgets, 'extra').props).toEqual({ name: 'actions' })
    await expect.poll(head).toMatch(/#extra\s*· actions/)
    expect(row('extra')).toContain('· actions')

    await select('content')
    await userEvent.fill(page.getByRole('textbox', { name: 'Name' }), 'actions')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('alert')).toHaveTextContent('#extra is the “actions” slot already: give this one another name.')
    expect(named(mounted.widgets, 'content').props).toBeUndefined()

    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('option', { name: /Front/ }).click()
    await select('use')
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await expect.element(page.getByRole('menuitem', { name: 'In the actions' })).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'In the default slot' })).toBeVisible()
    await userEvent.keyboard('{Escape}')

    await select('note')
    await page.getByRole('combobox', { name: 'Slot' }).click()
    await expect.element(page.getByRole('option', { name: 'Default slot' })).toBeVisible()
    await page.getByRole('option', { name: 'Actions' }).click()
    await expect.poll(() => childOfUse(mounted.widgets, 'note').slot).toBe('actions')
    await expect.poll(() => drawn('note')?.closest('[data-nested-node-id="bar"]')).toBeTruthy()
    expect(drawn('lead').closest('[data-nested-node-id="bar"]')).toBeNull()
  })
})
