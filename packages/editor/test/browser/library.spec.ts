import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { FORMATS } from '@curlytail/core/editing'
import { card, kit, quote, samples } from '../fixtures'
import { mountStudio } from './mountStudio'

const withVariant = (): Definition => ({ ...card, variants: [{ id: 'compact', overrides: { summary: { hidden: true } } }] })
const nodeIds = (definition: Definition) => [definition.root.id, ...(definition.root.children ?? []).map((child) => child.id)]
const widgetMenu = () => page.getByRole('button', { name: 'This widget' })

afterEach(() => vi.restoreAllMocks())

describe('new, import and export, in a browser', () => {
  it('makes a new widget under a free id from its name, at the version written, and opens it', async () => {
    const { mounted } = await mountStudio({ kit, widgets: [card, quote], samples })
    await widgetMenu().click()
    await page.getByRole('menuitem', { name: 'New widget…' }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Podcast row')
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.poll(() => mounted.widgets.map((widget) => widget.id)).toEqual(['card', 'quote', 'podcast-row'])
    expect(mounted.widgets[2]).toMatchObject({ version: FORMATS.definition.write, name: 'Podcast row' })
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Podcast row')
  })

  it('makes a copy with a new id for every node, its variants following them', async () => {
    const { mounted } = await mountStudio({ kit, widgets: [withVariant(), quote], samples })
    await widgetMenu().click()
    await page.getByRole('menuitem', { name: 'New widget…' }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Card copy')
    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: 'A copy of card' }).click()
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.poll(() => mounted.widgets.length).toBe(3)
    const copy = mounted.widgets[2]!
    expect(nodeIds(copy).filter((id) => nodeIds(card).includes(id))).toEqual([])
    expect(Object.keys(copy.variants![0]!.overrides!)).toEqual([copy.root.children![1]!.id])
    expect(copy.match).toEqual(card.match)
  })

  it('brings JSON in through admit, its problems shown before it’s added', async () => {
    const { mounted } = await mountStudio({ kit, widgets: [card], samples })
    await widgetMenu().click()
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
    await mountStudio({ kit, widgets: [card, quote], samples })
    await widgetMenu().click()
    await page.getByRole('menuitem', { name: 'Export…' }).click()
    await page.getByRole('radio', { name: 'Every widget (2)' }).click()
    await page.getByRole('button', { name: 'Download widgets.widgets.json' }).click()
    expect(clicked[0]!.name).toBe('widgets.widgets.json')
    expect(JSON.parse(await clicked[0]!.text).map((widget: Definition) => widget.id)).toEqual(['card', 'quote'])
  })
})
