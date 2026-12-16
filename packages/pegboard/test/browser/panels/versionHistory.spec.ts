import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import VersionHistory from '@/components/panels/VersionHistory/VersionHistory.vue'
import { mountInApp } from '../mount'
import type { SavedVersion } from '@/components/panels/VersionHistory/scripts/VersionHistory.types'

afterEach(() => page.viewport(1280, 900))

const VERSIONS: SavedVersion[] = [
  { id: 'today', at: Date.now(), label: 'Today’s' },
  { id: 'yesterday', at: Date.now() - 86400e3, label: 'Yesterday’s' },
  { id: 'monday', at: Date.now() - 3 * 86400e3, label: 'Monday’s' },
]

async function mountHistory(props: Record<string, unknown> = {}) {
  const picked = ref<SavedVersion['id']>()
  const restored: SavedVersion['id'][] = []
  await mountInApp(() =>
    h(
      VersionHistory,
      {
        versions: VERSIONS,
        current: 'today',
        picked: picked.value,
        'onUpdate:picked': (id?: SavedVersion['id']) => (picked.value = id),
        onRestore: (version: SavedVersion) => restored.push(version.id),
        ...props,
      },
      { picked: ({ version }: { version: SavedVersion }) => `What ${version.label} would change` },
    ),
  )
  return { picked, restored }
}

describe('VersionHistory', () => {
  it('opens a version clicked, and restores it', async () => {
    const { picked, restored } = await mountHistory()
    await page.getByRole('button', { name: /Yesterday’s/ }).click()
    expect(picked.value).toBe('yesterday')
    await expect.element(page.getByText('What Yesterday’s would change')).toBeVisible()
    await page.getByRole('button', { name: 'Restore' }).click()
    expect(restored).toEqual(['yesterday'])
  })

  it('moves along the list with the keyboard, and picks with Enter', async () => {
    const { picked } = await mountHistory()
    await userEvent.keyboard('{Tab}')
    await expect.element(page.getByRole('button', { name: /Today’s/ })).toHaveFocus()
    await userEvent.keyboard('{End}{Enter}')
    expect(picked.value).toBe('monday')
  })

  it('puts the version picked under the list on a phone', async () => {
    await page.viewport(390, 844)
    await mountHistory({ picked: 'monday' })
    const list = page.getByRole('list', { name: 'Saved versions' }).element().getBoundingClientRect()
    const aside = page.getByRole('complementary').element().getBoundingClientRect()
    expect(aside.top).toBeGreaterThanOrEqual(list.bottom)
  })
})
