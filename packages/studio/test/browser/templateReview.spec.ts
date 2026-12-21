import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { copyFromTemplate, rebaseOnTemplate, templateUpdate, withoutTemplate } from '@curlytail/core/editing'
import { card, kit, mountStudio, scores, serve, undoOnToast } from './studioApp'

// The card as a later build of the app has it, and as this library has edited its copy.
const cardRewritten: Definition = { ...card, root: { ...card.root, props: { text: 'Rail strike over' } } }
const renamed: Definition = { ...copyFromTemplate(card), name: 'Our card' }
const reworded: Definition = { ...copyFromTemplate(card), root: { ...card.root, props: { text: 'Trains back on' } } }

function reviewing(draft: Definition) {
  const libraries = serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [draft, scores] }])
  const unmount = mountStudio('/libraries/news', { app: { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [cardRewritten, scores] } })
  return { libraries, unmount }
}

const dialog = () => page.getByRole('dialog')

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('an edited copy reviewed against its changed template widget, in a browser', () => {
  it('shows what each side changed, and merges them, on the template’s now, so it stops asking', async () => {
    const served = reviewing(renamed)
    unmount = served.unmount
    await expect.element(page.getByText('Template updated')).toBeVisible()
    expect(page.getByRole('button', { name: 'Update', exact: true }).query()).toBeNull()
    await page.getByRole('button', { name: 'Review' }).click()
    await expect.element(dialog().getByText('Changed Text "words"\'s "text" from "Rail strike called off" to "Rail strike over"')).toBeVisible()
    await expect.element(dialog().getByText('Changed the name from "Card" to "Our card"')).toBeVisible()
    await dialog().getByRole('button', { name: 'Merge' }).click()
    await expect.poll(() => served.libraries[0]!.drafts[0]!.name).toBe('Our card')
    const merged = served.libraries[0]!.drafts[0]!
    expect(withoutTemplate(merged)).toEqual({ ...cardRewritten, name: 'Our card' })
    expect(templateUpdate(merged, [cardRewritten])).toBeUndefined()
    await expect.element(page.getByText('Template updated')).not.toBeInTheDocument()
    await expect.element(page.getByText('Merged the template’s changes into Our card')).toBeVisible()
  })

  it('asks for a side on each clash before Merge, and merges as picked', async () => {
    const served = reviewing(reworded)
    unmount = served.unmount
    await page.getByRole('button', { name: 'Review' }).click()
    await expect.element(dialog().getByText('Both changed Text "words"\'s "text"')).toBeVisible()
    await expect.element(dialog().getByRole('button', { name: 'Merge' })).toBeDisabled()
    await dialog()
      .getByRole('radio', { name: /^The template’s/ })
      .click()
    await dialog().getByRole('button', { name: 'Merge' }).click()
    await expect.poll(() => served.libraries[0]!.drafts[0]).toEqual(copyFromTemplate(cardRewritten))
  })

  it('keeps the copy as it is with Keep mine, on the template’s now, so it stops asking', async () => {
    const served = reviewing(reworded)
    unmount = served.unmount
    await page.getByRole('button', { name: 'Review' }).click()
    await dialog().getByRole('button', { name: 'Keep mine' }).click()
    await expect.poll(() => served.libraries[0]!.drafts[0]).toEqual(rebaseOnTemplate(reworded, cardRewritten))
    await expect.element(page.getByText('Template updated')).not.toBeInTheDocument()
    await expect.element(page.getByText('Trains back on')).toBeVisible()
  })

  it('takes the template’s once asked twice, with Undo putting the copy back', async () => {
    const served = reviewing(reworded)
    unmount = served.unmount
    await page.getByRole('button', { name: 'Review' }).click()
    await dialog().getByRole('button', { name: 'Take the template’s' }).click()
    await dialog().getByRole('button', { name: 'Lose your changes?' }).click()
    await expect.poll(() => served.libraries[0]!.drafts[0]).toEqual(copyFromTemplate(cardRewritten))
    await undoOnToast('Took the template’s Card')
    await expect.poll(() => served.libraries[0]!.drafts[0]).toEqual(reworded)
    await expect.element(page.getByText('Template updated')).toBeVisible()
  })
})
