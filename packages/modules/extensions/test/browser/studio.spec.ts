import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { zipExtension } from '@curlytail/core/extensions'
import { defineModule } from '@curlytail/editor/host'
import extensions from '@curlytail/extensions/studio'
import inspector from '@curlytail/inspector/studio'
import { EXAMPLE_FILES } from '../../src/studio/extensionExample'
import { mountStudio, serve } from './studioApp'

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  unmount = undefined
  vi.unstubAllGlobals()
})

const exampleZip = () => new File([zipExtension(EXAMPLE_FILES) as BlobPart], 'extension-example.zip', { type: 'application/zip' })

const asking = defineModule({ name: 'ai', parts: { 'extensions-ask': async () => defineComponent(() => () => h('p', 'Ask for a block')) } })

// Insert is a panel of its own, opened from the bar under the canvas.
const openInsert = async () => {
  await expect.poll(() => document.querySelector('[data-panel-button="insert"]')).toBeTruthy()
  await page.elementLocator(document.querySelector('[data-panel-button="insert"]')!).click()
}

describe('the Extensions page, in a browser', () => {
  it('keeps a zip dropped on it, draws its block on its card, and the editor has it in Insert and on the canvas', async () => {
    const { client } = await serve()
    unmount = mountStudio('/libraries/news/extensions', [extensions])
    await expect.element(page.getByRole('button', { name: 'Choose a zip…' })).toBeVisible()
    await userEvent.upload(document.querySelector('.file-drop-input')!, exampleZip())
    await expect.element(page.getByText('extension-example adds AcmeSparkline')).toBeVisible()
    await expect.poll(() => document.querySelector('.extension-card acme-sparkline')?.shadowRoot?.textContent ?? '').toContain('Readers')
    await expect.element(page.getByText('Loaded')).toBeVisible()
    await expect.poll(async () => JSON.stringify(await client.requests.api('GET', '/api/extensions/news'))).toContain('"AcmeSparkline"')

    unmount()
    unmount = mountStudio('/edit/news/card', [extensions, inspector])
    await openInsert()
    await page.getByRole('button', { name: 'Sparkline' }).click()
    await expect.poll(() => document.querySelector('[data-frame-focused] acme-sparkline')?.shadowRoot?.textContent ?? '').toContain('Readers')
  })

  it('takes a dev link to a dev server’s module, loading it as it is, again when asked', async () => {
    await serve()
    unmount = mountStudio('/libraries/news/extensions', [extensions])
    await page.getByRole('textbox', { name: 'An extension’s address' }).fill(new URL('/test/served/dev/sparkline.js', location.href).href)
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await expect.element(page.getByText('sparkline adds AcmeSparkline')).toBeVisible()
    await expect.element(page.getByText('Dev link', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Load sparkline again' }).click()
    await expect.element(page.getByText('Loaded')).toBeVisible()
  })

  it('has an Ask box only where a module gives it one', async () => {
    await serve()
    unmount = mountStudio('/libraries/news/extensions', [extensions])
    await expect.element(page.getByRole('heading', { name: 'Extensions', exact: true })).toBeVisible()
    expect(document.body.textContent).not.toContain('Ask for a block')
    unmount()
    unmount = mountStudio('/libraries/news/extensions', [extensions, asking])
    await expect.element(page.getByText('Ask for a block')).toBeVisible()
  })

  it('leaves a library to draw with the kit’s own blocks when the studio hasn’t the module', async () => {
    const { client } = await serve()
    await client.requests.api('POST', '/api/extensions/news', { url: new URL('/test/served/dev/sparkline.js', location.href).href })
    unmount = mountStudio('/edit/news/card', [inspector])
    await openInsert()
    await expect.element(page.getByRole('button', { name: 'Text', exact: true })).toBeVisible()
    expect(page.getByRole('button', { name: 'Sparkline' }).elements()).toHaveLength(0)
  })
})
