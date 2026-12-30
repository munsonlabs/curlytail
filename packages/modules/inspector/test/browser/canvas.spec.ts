import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { definePlugin } from '@curlytail/editor'
import { visualEditing } from '@curlytail/inspector'
import { drawn, mountInspector, rowOf, story } from './mountInspector'

const childIds = (widgets: readonly Definition[]) => widgets[0]!.root.children!.map((child) => child.id)
const selected = () => document.querySelector<HTMLElement>('[data-tree-id][data-selected]')?.dataset.treeId

const byline: Definition = {
  version: 2,
  id: 'byline',
  kind: 'component',
  root: { id: 'by', type: 'Stack', children: [{ id: 'name', type: 'Text', props: { text: 'By the desk' } }] },
}
const withByline = (): Definition => {
  const widget = story()
  widget.root.children!.push({ id: 'credit', type: 'byline' })
  return widget
}

describe('editing on the canvas, in a browser', () => {
  it('picks an element with Select instead of running its action, and leaves the click to it with Try', async () => {
    const widget = story()
    widget.root.children![2]!.on = { click: 'story.open' }
    await mountInspector([widget])
    await expect.poll(() => drawn('summary')).toBeTruthy()
    await page.elementLocator(drawn('summary')).click()
    await expect.poll(selected).toBe('summary')
    await expect.element(page.getByRole('button', { name: 'Content' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(selected).toBeUndefined()
    await userEvent.keyboard('h')
    await page.elementLocator(drawn('summary')).click()
    expect(selected()).toBeUndefined()
  })

  it('picks a component’s use for a node inside it', async () => {
    await mountInspector([withByline(), byline])
    await expect.poll(() => document.querySelector('[data-frame-focused] [data-nested-node-id="name"]')).toBeTruthy()
    await page.elementLocator(document.querySelector<HTMLElement>('[data-frame-focused] [data-nested-node-id="name"]')!).click()
    await expect.poll(selected).toBe('credit')
  })

  it('picks a Widget block for a node of the widget it draws', async () => {
    const teaser: Definition = { version: 2, id: 'teaser', root: { id: 'line', type: 'Text', bind: { text: 'story.headline' } } }
    const widget = story()
    widget.root.children!.push({ id: 'inside', type: 'Widget', props: { widget: 'teaser' } })
    await mountInspector([widget, teaser])
    const line = () => document.querySelector<HTMLElement>('[data-frame-focused] [data-nested-node-id="line"]')
    await expect.poll(line).toBeTruthy()
    await page.elementLocator(line()!).click()
    await expect.poll(selected).toBe('inside')
  })

  it('offers Show in the JSON only in Full, as Simple has no JSON panel', async () => {
    await mountInspector(undefined, { mode: 'simple' })
    await expect.poll(() => drawn('summary')).toBeTruthy()
    await page.elementLocator(drawn('summary')).click({ button: 'right' })
    await expect.element(page.getByRole('menuitem', { name: 'Copy as JSON' })).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Show in the JSON' })).not.toBeInTheDocument()
  })

  it('duplicates, wraps in a Stack, copies as JSON and deletes from the right-click menu', async () => {
    const mounted = await mountInspector()
    await expect.poll(() => drawn('summary')).toBeTruthy()
    const rightClick = async (id: string) => page.elementLocator(drawn(id)).click({ button: 'right' })
    await rightClick('summary')
    await expect.element(page.getByRole('menuitem', { name: 'Copy as JSON' })).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Show in the JSON' })).toBeVisible()
    await page.getByRole('menuitem', { name: /^Duplicate/ }).click()
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['title', 'box', 'summary', 'summary-2'])
    await expect.poll(() => drawn('summary-2')).toBeTruthy()
    await rightClick('summary-2')
    await page.getByRole('menuitem', { name: 'Wrap in a Stack' }).click()
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['title', 'box', 'summary', 'stack'])
    await expect.poll(() => drawn('title')).toBeTruthy()
    await rightClick('title')
    await page.getByRole('menuitem', { name: /^Delete/ }).click()
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['box', 'summary', 'stack'])
  })

  it('moves a block to another of a page’s parts from the right-click menu, one undo putting it back in both', async () => {
    const footer: Definition = { version: 2, id: 'footer', name: 'Footer', root: { id: 'foot', type: 'Stack', children: [] } }
    const mounted = await mountInspector([story(), footer], { kept: { story: 'header', footer: 'footer' } })
    await expect.poll(() => drawn('summary')).toBeTruthy()
    await page.elementLocator(drawn('summary')).click({ button: 'right' })
    await expect.element(page.getByRole('menuitem', { name: 'Move to story' })).not.toBeInTheDocument()
    await page.getByRole('menuitem', { name: 'Move to Footer' }).click()
    const footIds = () => mounted.widgets.find((widget) => widget.id === 'footer')?.root.children?.map((child) => child.id)
    await expect.poll(footIds).toEqual(['summary'])
    expect(childIds(mounted.widgets)).toEqual(['title', 'box'])
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['title', 'box', 'summary'])
    expect(footIds()).toEqual([])
  })

  it('asks the AI about an element only when a plugin provides the ai service', async () => {
    const asked: string[] = []
    const ai = definePlugin({ name: 'ai', provides: { ai: { ask: (prompt: string) => asked.push(prompt) } } })
    await mountInspector([story()], { plugins: [visualEditing(), ai] })
    await expect.poll(() => drawn('summary')).toBeTruthy()
    await page.elementLocator(drawn('summary')).click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Ask the AI about this…' }).click()
    expect(asked).toEqual(['#summary: '])
  })

  it('offers no AI without the service', async () => {
    await mountInspector()
    await expect.poll(() => drawn('summary')).toBeTruthy()
    await page.elementLocator(drawn('summary')).click({ button: 'right' })
    await expect.element(page.getByRole('menuitem', { name: /^Duplicate/ })).toBeVisible()
    expect(document.body.textContent).not.toContain('Ask the AI')
  })

  it('duplicates with ⌘D and deletes with Delete what’s selected', async () => {
    const mounted = await mountInspector()
    await page.elementLocator(rowOf('summary')).click()
    await userEvent.keyboard('{ControlOrMeta>}d{/ControlOrMeta}')
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['title', 'box', 'summary', 'summary-2'])
    await userEvent.keyboard('{Delete}')
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['title', 'box', 'summary'])
  })

  it('moves what’s selected with ⌘↑ and ⌘↓ and deletes it with ⌫, each key named in the ? list', async () => {
    const mounted = await mountInspector()
    await page.elementLocator(rowOf('title')).click()
    await userEvent.keyboard('{ControlOrMeta>}{ArrowDown}{/ControlOrMeta}')
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['box', 'title', 'summary'])
    await userEvent.keyboard('{ControlOrMeta>}{ArrowUp}{/ControlOrMeta}')
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['title', 'box', 'summary'])
    await userEvent.keyboard('{Backspace}')
    await expect.poll(() => childIds(mounted.widgets)).toEqual(['box', 'summary'])
    await userEvent.keyboard('?')
    for (const label of ['Move it up among its siblings', 'Move it down among its siblings', 'Delete it, or hide it in a variant', 'The same as ⌫']) {
      await expect.element(page.getByText(label, { exact: true })).toBeVisible()
    }
  })

  it('leaves the studio a JSON editor without it', async () => {
    await mountInspector([story()], { plugins: [] })
    await expect.element(page.getByRole('button', { name: 'JSON', exact: true }).first()).toBeVisible()
    expect(document.querySelector('[data-tree-id]')).toBeNull()
  })
})
