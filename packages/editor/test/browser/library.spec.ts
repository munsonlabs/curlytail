import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { copyFromTemplate } from '@curlytail/core/editing'
import { FORMATS } from '@curlytail/core/definitions'
import { card, kit, quote, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const withVariant = (): Definition => ({ ...card, variants: [{ id: 'compact', overrides: { summary: { hidden: true } } }] })
const nodeIds = (definition: Definition) => [definition.root.id, ...(definition.root.children ?? []).map((child) => child.id)]
// The open widget's ⋯, in the foot of the list its name opens.
async function openWidgetMenu() {
  await page.getByRole('button', { name: 'Widgets' }).click()
  await page.getByRole('button', { name: /^More for / }).click()
}

afterEach(() => vi.restoreAllMocks())

describe('new, import and export, in a browser', () => {
  it('makes a new widget under a free id from its name, at the version written, and opens it', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [card, quote], samples })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: 'New widget or component' }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Podcast row')
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.poll(() => mounted.widgets.map((widget) => widget.id)).toEqual(['card', 'quote', 'podcast-row'])
    expect(mounted.widgets[2]).toMatchObject({ version: FORMATS.definition.write, name: 'Podcast row' })
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Podcast row')
  })

  it('makes a copy with a new id for every node, its variants following them, and nothing of a template it came from', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [copyFromTemplate(withVariant()), quote], samples })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: 'New widget or component' }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Card copy')
    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: 'A copy of card' }).click()
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.poll(() => mounted.widgets.length).toBe(3)
    const copy = mounted.widgets[2]!
    expect(nodeIds(copy).filter((id) => nodeIds(card).includes(id))).toEqual([])
    expect(Object.keys(copy.variants![0]!.overrides!)).toEqual([copy.root.children![1]!.id])
    expect(copy.match).toEqual(card.match)
    expect(copy).not.toHaveProperty('template')
  })

  it('brings JSON in through admit, its problems shown before it’s added', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [card], samples })
    await openWidgetMenu()
    await page.getByRole('menuitem', { name: 'Import…' }).click()
    const old = { id: 'teaser', root: { id: 'words', type: 'Text', bind: { text: 'story.nothing' } } }
    const file = new File([JSON.stringify(old)], 'teaser.widget.json', { type: 'application/json' })
    await expect.element(page.getByRole('button', { name: 'Choose a file' })).toBeVisible()
    await userEvent.upload(document.querySelector('.file-drop-input')!, file)
    await expect.element(page.getByText('Adds teaser')).toBeVisible()
    await expect.element(page.getByText(/story\.nothing/).first()).toBeVisible()
    await page.getByRole('button', { name: 'Import', exact: true }).click()
    await expect.poll(() => mounted.widgets.map((widget) => widget.id)).toEqual(['card', 'teaser'])
    expect(mounted.widgets[1]!.version).toBe(FORMATS.definition.write)
  })

  it('downloads the widgets as JSON', async () => {
    const clicked: { name: string; text: Promise<string> }[] = []
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => (clicked.push({ name: '', text: (blob as Blob).text() }), 'blob:widgets'))
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.at(-1)!.name = this.download
    })
    await mountEditor({ kit, widgets: [card, quote], samples })
    await openWidgetMenu()
    await page.getByRole('menuitem', { name: 'Export…' }).click()
    await page.getByRole('radio', { name: 'Every widget (2)' }).click()
    await page.getByRole('button', { name: 'Download widgets.widgets.json' }).click()
    expect(clicked[0]!.name).toBe('widgets.widgets.json')
    expect(JSON.parse(await clicked[0]!.text).map((widget: Definition) => widget.id)).toEqual(['card', 'quote'])
  })
})
