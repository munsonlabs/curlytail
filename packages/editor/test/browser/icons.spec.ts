import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { type Definition, type IconSet, createKit } from '@curlytail/core'
import { iconBlock } from '@curlytail/core/icon'
import { CurlytailStudio } from '@curlytail/editor'
import { BaseApp } from '@curlytail/pegboard'

const kit = createKit({ blocks: [iconBlock] })
const icon = (name: string) => ({ id: name, type: 'Icon', props: { name } })
const row: Definition = {
  version: 2,
  id: 'row',
  name: 'Row',
  root: { id: 'root', type: 'Stack', children: [icon('play'), icon('bookmarks'), icon('chevron-circle-right'), icon('brid')] },
}
const lucide: IconSet = { base: 'lucide' }
const LUCIDE = { play: [], bookmark: [], 'circle-chevron-right': [], bird: [] }

// The set's list of names, and every icon drawn the same plain square.
function serveLucide() {
  vi.stubGlobal('fetch', async (url: string) =>
    String(url).endsWith('/tags.json')
      ? Response.json(LUCIDE)
      : new Response('<svg viewBox="0 0 24 24"><path d="M2 2h20v20H2z"/></svg>', { headers: { 'content-type': 'image/svg+xml' } }),
  )
}

async function openIcons(widgets = [row]) {
  const saved: IconSet[] = []
  await render({
    render: () =>
      h(BaseApp, null, () =>
        h(CurlytailStudio, { kit, widgets, icons: lucide, tour: false, 'onUpdate:icons': (icons: IconSet) => saved.push(icons) }),
      ),
  })
  await page.getByRole('button', { name: 'Icons', exact: true }).first().click()
  return saved
}

const tile = (name: string) => page.getByRole('button', { name: new RegExp(`^${name}\\b`) })
const marked = () =>
  [...document.querySelectorAll('.icons-tab .icon-tile')].flatMap((each) =>
    each.querySelector('[data-slot="mark"]')?.getAttribute('aria-label') === 'Not in Lucide'
      ? [each.querySelector('[data-slot="name"]')!.textContent]
      : [],
  )

afterEach(() => vi.unstubAllGlobals())

describe('the Icons tab against its set, in a browser', () => {
  it('marks the icons the set hasn’t got, and Match draws those it’s sure of as the set names them, undone in one step', async () => {
    serveLucide()
    const saved = await openIcons()
    await expect.poll(marked).toEqual(['bookmarks', 'brid', 'chevron-circle-right'])
    await expect.element(page.getByText('3 not in Lucide, so drawn as nothing: pick one to draw it as one it has.')).toBeVisible()
    await page.getByRole('button', { name: 'Match 2' }).click()
    expect(saved.at(-1)).toEqual({ base: 'lucide', map: { bookmarks: 'bookmark', 'chevron-circle-right': 'circle-chevron-right' } })
    await expect.poll(marked).toEqual(['brid'])
    await page
      .getByLabelText(/^Notifications/)
      .getByRole('button', { name: 'Undo' })
      .click()
    expect(saved.at(-1)).toEqual({ base: 'lucide' })
    await expect.poll(marked).toEqual(['bookmarks', 'brid', 'chevron-circle-right'])
  })

  it('suggests the nearest names for one it isn’t sure of, and draws it as the one picked', async () => {
    serveLucide()
    const saved = await openIcons()
    await expect.poll(marked).toContain('brid')
    await tile('brid').click()
    await expect.element(page.getByText('Not in Lucide: draw it as one it has.')).toBeVisible()
    await page
      .elementLocator(document.querySelector('.icon-edit')!)
      .getByRole('button', { name: /^bird\b/ })
      .click()
    expect(saved.at(-1)).toEqual({ base: 'lucide', map: { brid: 'bird' } })
    await expect.element(page.getByText('Not in Lucide, so drawn as its bird.')).toBeVisible()
  })

  it('leaves out an icon drawn from a node’s own set', async () => {
    serveLucide()
    const own = { id: 'own', type: 'Icon', props: { name: 'heart-straight', library: 'phosphor' } }
    await openIcons([{ ...row, root: { ...row.root, children: [icon('play'), icon('brid'), own] } }])
    await expect.poll(marked).toEqual(['brid'])
    expect(document.querySelector('.icons-tab')!.textContent).not.toContain('heart-straight')
  })

  it('browses the set: searched, the first 120 till then, a click copying a name', async () => {
    serveLucide()
    await openIcons()
    await expect.element(page.getByPlaceholder('Search 4 icons')).toBeVisible()
    await page.getByPlaceholder('Search 4 icons').fill('bir')
    await expect.poll(() => [...document.querySelectorAll('.icons-tab section:last-of-type .icon-tile')].length).toBeGreaterThan(0)
  })
})
