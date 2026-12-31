import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { defineModule } from '@curlytail/editor/host'
import releases from '@curlytail/releases/studio'
import { buildsServer } from '@curlytail/builds/server'
import { ADDRESS, appSite, card, extensionsWith, front, kit, quote, withoutQuote } from '../fixtures/studio'
import { mountStudio, serve } from './studioApp'

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  unmount = undefined
  vi.unstubAllGlobals()
})

describe('releases in the studio, in a browser', () => {
  it('publishes from the editor saying what changed since what’s live, to Preview, and makes it live from there', async () => {
    const server = await serve({ widgets: [card(), quote] })
    await server.releases.publish('news', { widgets: [card()] })
    await server.releases.deploy('news', 'live', 1)
    await server.client.saveDrafts('news', [card('Edited'), quote])
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'Publish' }).click()
    const changes = page.getByRole('definition')
    await expect.element(changes.filter({ hasText: /^Card$/ })).toBeVisible()
    await expect.element(changes.filter({ hasText: /^Pull quote$/ })).toBeVisible()
    expect(
      page
        .getByRole('term')
        .elements()
        .map((term) => term.textContent),
    ).toEqual(['Changed', 'New'])
    await page.getByRole('textbox', { name: 'What changed' }).fill('A new quote')
    await page.getByRole('button', { name: 'Publish' }).last().click()
    await expect.element(page.getByText('Published release 2, on Preview')).toBeVisible()
    expect((await server.releases.releases('news')).channels).toMatchObject({ live: { release: 1 }, preview: { release: 2 } })
    await page.getByRole('button', { name: 'Make it live' }).click()
    await expect.element(page.getByText('Release 2 is live')).toBeVisible()
    const { channels, releases: list } = await server.releases.releases('news')
    expect([channels.live?.release, list[0]?.note]).toEqual([2, 'A new quote'])
  })

  it('marks the widgets changed since what’s live in the widget list, and none before a first release, saying so', async () => {
    const chipped = () =>
      page
        .getByRole('option')
        .elements()
        .filter((option) => option.querySelector('[data-slot="itemLeadingChip"]'))
        .map((option) => option.querySelector('[data-slot="itemLabelBase"]')!.textContent)
    const server = await serve({ widgets: [card(), quote] })
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.element(page.getByText('Not published yet')).toBeVisible()
    expect(chipped()).toEqual([])
    unmount()
    await server.releases.publish('news', { widgets: [card()] })
    await server.releases.deploy('news', 'live', 1)
    await server.client.saveDrafts('news', [card('Edited'), quote])
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.poll(chipped).toEqual(['Card', 'Pull quote'])
    await expect.element(page.getByText('Not published yet')).not.toBeInTheDocument()
  })

  it('warns on the overview when a build installed at one of its apps can’t draw the drafts, naming the build and what', async () => {
    const site = appSite()
    site.install('a1b2c3d4e5', { kit: withoutQuote, label: '5.20.0' })
    await serve({ modules: [buildsServer({ fetch: site.fetch })], widgets: [card(), quote] })
    const apps = { apps: [{ name: 'Production', address: ADDRESS }] }
    await fetch('/api/builds/libraries/news', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(apps) })
    unmount = mountStudio('/libraries/news', [releases])
    await expect.element(page.getByText('A build out there can’t draw these drafts')).toBeVisible()
    await expect.element(page.getByRole('listitem').filter({ hasText: /^Production 5\.20\.0 \(a1b2c3d\), Pull quote: .*Quote/ })).toBeVisible()
  })

  it('publishes the layouts a library shows, the template’s until it saves its own', async () => {
    const server = await serve()
    unmount = mountStudio('/edit/news/card', [releases], { layouts: [front] })
    await page.getByRole('button', { name: 'Publish' }).click()
    await page.getByRole('button', { name: 'Publish' }).last().click()
    await expect.element(page.getByText('Published release 1, on Preview')).toBeVisible()
    expect((await server.releases.onChannel('news', 'preview')).layouts.map((layout) => layout.id)).toEqual(['front'])
  })

  it('publishes a widget drawing one of the library’s own components', async () => {
    const byline: Definition = { version: 2, kind: 'component', id: 'byline', root: { id: 'name', type: 'Text', props: { text: 'By us' } } }
    const credit: Definition = { version: 2, id: 'credit', name: 'Credit', root: { id: 'credit', type: 'byline' } }
    await serve({ widgets: [credit, byline] })
    unmount = mountStudio('/edit/news/credit', [releases])
    await page.getByRole('button', { name: 'Publish' }).click()
    await page.getByRole('button', { name: 'Publish' }).last().click()
    await expect.element(page.getByText('Published release 1, on Preview')).toBeVisible()
  })

  it('shows the server’s sentence when it refuses a publish', async () => {
    await serve({ modules: [extensionsWith({ news: 'chart' })] })
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'Publish' }).click()
    await page.getByRole('button', { name: 'Publish' }).last().click()
    await expect.element(page.getByText('chart is a dev link: add its build’s zip in its place before publishing.')).toBeVisible()
  })

  it('rolls a widget back into the drafts from its history, its version against the draft', async () => {
    const server = await serve()
    await server.releases.publish('news', { widgets: [card('First')] })
    await server.releases.publish('news', { widgets: [card('Second')] })
    await server.client.saveDrafts('news', [card('Drafted')])
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'History' }).click()
    await page.getByRole('button', { name: /^Version 1/ }).click()
    await expect.element(page.getByRole('group', { name: 'Version 1 against the draft' })).toBeVisible()
    await page.getByRole('button', { name: 'Put it back' }).click()
    await expect.element(page.getByText('Version 1 is the draft again')).toBeVisible()
    await vi.waitFor(async () => expect(JSON.stringify(await server.client.drafts('news'))).toContain('First'))
  })

  it('puts the live version back from its history when the draft has changed since', async () => {
    const server = await serve()
    await server.releases.publish('news', { widgets: [card('Live')] })
    await server.releases.deploy('news', 'live', 1)
    await server.client.saveDrafts('news', [card('Drafted')])
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'History' }).click()
    await expect.element(page.getByRole('group', { name: 'Version 1 against the draft' })).toBeVisible()
    await page.getByRole('button', { name: 'Put it back' }).click()
    await expect.element(page.getByText('Version 1 is the draft again')).toBeVisible()
    await vi.waitFor(async () => expect(JSON.stringify(await server.client.drafts('news'))).toContain('Live'))
  })

  it('puts a widget back to how it’s live from its ⋯, and opens its history there', async () => {
    const server = await serve()
    await server.releases.publish('news', { widgets: [card()] })
    await server.releases.deploy('news', 'live', 1)
    await server.client.saveDrafts('news', [card('Edited')])
    unmount = mountStudio('/edit/news/card', [releases])
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: /^More for / }).click()
    await page.getByRole('menuitem', { name: 'Discard changes' }).click()
    await expect.element(page.getByText('Card is back to how it’s live')).toBeVisible()
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: /^More for / }).click()
    await page.getByRole('menuitem', { name: 'History…' }).click()
    await expect.element(page.getByRole('button', { name: /^Version 1/ })).toBeVisible()
  })

  it('lists the releases, makes an earlier one live as a rollback, and restores one to the drafts', async () => {
    const server = await serve()
    await server.releases.publish('news', { widgets: [card('First')], note: 'The first' })
    await server.releases.publish('news', { widgets: [card('Second')] })
    await server.releases.deploy('news', 'live', 2)
    unmount = mountStudio('/libraries/news/releases', [releases])
    await expect.element(page.getByText('The first')).toBeVisible()
    await page.getByRole('button', { name: 'Release 1', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Make it live' }).click()
    await expect.element(page.getByText('Release 1 is live')).toBeVisible()
    expect((await server.releases.releases('news')).channels.live?.release).toBe(1)
    await page.getByRole('button', { name: 'Release 2', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Restore to the drafts' }).click()
    await expect.element(page.getByText('The drafts are release 2 again')).toBeVisible()
    expect(JSON.stringify(await server.client.drafts('news'))).toContain('Second')
  })

  it('says on the overview what’s live and what isn’t live as drafted', async () => {
    const server = await serve({ widgets: [card(), quote] })
    await server.releases.publish('news', { widgets: [card()] })
    await server.releases.deploy('news', 'live', 1)
    unmount = mountStudio('/libraries/news', [releases])
    await expect.element(page.getByText('Release 1 live')).toBeVisible()
    await expect.element(page.getByText('1 not live as drafted')).toBeVisible()
    await expect.element(page.getByText('Ready to publish')).toBeVisible()
  })

  it('says there’s nothing more to publish once the drafts are on Preview, only to make them live', async () => {
    const server = await serve({ widgets: [card(), quote] })
    await server.releases.publish('news', { widgets: [card()] })
    await server.releases.deploy('news', 'live', 1)
    await server.releases.publish('news', { widgets: [card(), quote], layouts: [] })
    await server.releases.deploy('news', 'preview', 2)
    unmount = mountStudio('/libraries/news', [releases])
    await expect.element(page.getByText('Release 2, on Preview, is the drafts as they are.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Publish' })).toBeDisabled()
  })

  it('counts a webview’s drafts against what’s on Preview, offering to publish once only the webview has changed', async () => {
    const server = await serve({ widgets: [card(), quote] })
    await server.releases.publish('news', { widgets: [card(), quote], layouts: [], webviews: { player: { kit, widgets: [quote] } } })
    await server.releases.deploy('news', 'live', 1)
    await server.releases.deploy('news', 'preview', 1)
    // The webviews module as the releases module asks it: each webview's drafts, as a release would take them.
    let drafted = [quote]
    const webviews = defineModule({
      name: 'webviews',
      provides: () => ({ webviews: { releaseParts: async () => ({ parts: { player: { kit, widgets: drafted } } }), aiOf: () => undefined } }),
    })
    unmount = mountStudio('/libraries/news', [releases, webviews])
    await expect.element(page.getByText('Release 1, on Preview, is the drafts as they are.')).toBeVisible()
    unmount()

    drafted = [{ ...quote, root: { ...quote.root, props: { text: 'So it went' } } }]
    unmount = mountStudio('/libraries/news', [releases, webviews])
    await expect.element(page.getByText('Ready to publish')).toBeVisible()
    await expect.element(page.getByText('The webviews: the widgets are what’s live.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Publish' })).toBeEnabled()
  })

  it('shows an editor Publish and Make it live off on the overview, saying who can', async () => {
    const server = await serve({ widgets: [card(), quote] })
    await server.releases.publish('news', { widgets: [card()] })
    await server.releases.deploy('news', 'preview', 1)
    server.actAs('editor')
    unmount = mountStudio('/libraries/news', [releases])
    const publish = page.getByRole('button', { name: 'Publish' })
    await expect.element(publish).toBeDisabled()
    await expect.element(page.getByRole('button', { name: 'Make it live' })).toBeDisabled()
    ;(publish.element().parentElement as HTMLElement).focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Only a publisher can do this: you’re an editor of News.')
    await expect.element(page.getByRole('link', { name: 'Open' })).toBeVisible()
  })

  it('shows a viewer a release’s details with Restore and Make it live off, each saying who can', async () => {
    const server = await serve()
    await server.releases.publish('news', { widgets: [card('First')] })
    server.actAs('viewer')
    unmount = mountStudio('/libraries/news/releases', [releases])
    await page.getByRole('button', { name: 'Release 1', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Show details' }).click()
    const restore = page.getByRole('button', { name: 'Restore', exact: true })
    await expect.element(restore).toBeDisabled()
    await expect.element(page.getByRole('button', { name: 'Make it live' })).toBeDisabled()
    ;(restore.element().parentElement as HTMLElement).focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Only an editor or a publisher can do this: you’re a viewer of News.')
  })

  it('shows an editor the editor’s Publish off, saying who can', async () => {
    const server = await serve()
    server.actAs('editor')
    unmount = mountStudio('/edit/news/card', [releases])
    const publish = page.getByRole('button', { name: 'Publish' })
    await expect.element(publish).toBeDisabled()
    ;(publish.element().parentElement as HTMLElement).focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Only a publisher can do this: you’re an editor of News.')
  })

  it('leaves no Publish, History or Releases page when it’s left out, and drafting still works', async () => {
    const server = await serve()
    unmount = mountStudio('/edit/news/card', [])
    await expect.element(page.getByRole('toolbar', { name: 'Editor' })).toBeVisible()
    expect(page.getByRole('button', { name: 'Publish' }).elements()).toHaveLength(0)
    expect(page.getByRole('button', { name: 'History' }).elements()).toHaveLength(0)
    unmount()
    unmount = mountStudio('/libraries/news', [])
    await expect.element(page.getByRole('link', { name: 'Theme' })).toBeVisible()
    expect(page.getByRole('link', { name: 'Releases' }).elements()).toHaveLength(0)
    expect(await server.client.drafts('news')).toHaveLength(1)
  })
})
