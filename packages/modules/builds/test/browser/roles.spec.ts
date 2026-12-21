import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { Role } from '@curlytail/sdk/api'
import { buildsStudio } from '@curlytail/builds/studio'
import { ADDRESS } from '../fixtures/installed/app'
import { mountStudio, serve } from './studioApp'

vi.mock('../../src/studio/importEntry', async () => {
  const { entry } = await import('../fixtures/installed/app')
  return { importEntry: async () => ({ default: entry }) }
})

const VIEWER_REASON = 'Only an editor or a publisher can do this: you’re a viewer.'
const me = (role: Role) => ({ person: 'kit@example.com', role, admin: false, roles: true })
const twoApps = (at: string) => ({
  apps: [
    { name: 'Production', address: at },
    { name: 'Staging', address: 'https://staging.example.com/curlytail' },
  ],
  edit: 'Production',
})

// A disabled button hears nothing: its reason is on what's round it, which a keyboard reaches.
async function reasonFor(button: ReturnType<typeof page.getByRole>) {
  await expect.element(button).toBeDisabled()
  ;(button.element().closest('.disabled-reason') as HTMLElement).focus()
  const tooltip = page.getByRole('tooltip')
  await expect.element(tooltip).toBeVisible()
  return tooltip.element().textContent
}

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  vi.unstubAllGlobals()
})

describe('each library’s apps, for each role', () => {
  it('shows a viewer a library’s apps with naming them off, each saying who can', async () => {
    const at = `${ADDRESS}/viewer`
    serve({ apps: { news: twoApps(at) }, me: me('viewer') }, at)
    unmount = mountStudio('/libraries/news/settings', [buildsStudio()])
    await expect.element(page.getByText('Edited with')).toBeVisible()
    expect(await reasonFor(page.getByRole('button', { name: 'Add an app' }))).toContain(VIEWER_REASON)
    expect(await reasonFor(page.getByRole('button', { name: 'Edit with this' }))).toContain(VIEWER_REASON)
    expect(await reasonFor(page.getByRole('button', { name: 'Edit', exact: true }).first())).toContain(VIEWER_REASON)
    expect(await reasonFor(page.getByRole('button', { name: 'Remove Staging' }))).toContain(VIEWER_REASON)
  })

  it('offers a viewer no address for a library naming none, its form off, saying who can', async () => {
    const at = `${ADDRESS}/viewer-none`
    serve({ apps: {}, suggested: at, me: me('viewer') }, at)
    unmount = mountStudio('/libraries/news', [buildsStudio()])
    await expect.element(page.getByRole('textbox', { name: 'Address' })).toBeDisabled()
    expect(page.getByRole('button', { name: `Use ${at}` }).query()).toBeNull()
    expect(await reasonFor(page.getByRole('button', { name: 'Save' }))).toContain(VIEWER_REASON)
  })

  it('leaves everything on for an editor', async () => {
    const at = `${ADDRESS}/editor`
    serve({ apps: { news: twoApps(at) }, me: me('editor') }, at)
    unmount = mountStudio('/libraries/news/settings', [buildsStudio()])
    await expect.element(page.getByText('Edited with')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Add an app' })).toBeEnabled()
    await expect.element(page.getByRole('button', { name: 'Edit with this' })).toBeEnabled()
    await expect.element(page.getByRole('button', { name: 'Remove Staging' })).toBeEnabled()
  })
})
