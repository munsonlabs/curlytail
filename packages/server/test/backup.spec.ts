// @vitest-environment node
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Client } from '@curlytail/sdk/client'
import { run } from '@curlytail/sdk/command'
import { PNG, WOFF2, said, twoStudios } from './twoStudios'

// Made up for the test: each studio signed in to with a token of its own.
const OLD_TOKEN = crypto.randomUUID()
const NEW_TOKEN = crypto.randomUUID()
const OLD = 'https://old.example.com'
const NEW = 'https://new.example.com'
const STUDIOS = { old: { address: OLD, token: OLD_TOKEN }, new: { address: NEW, token: NEW_TOKEN } }

const card = { version: 2, id: 'card', root: { id: 'root', type: 'Text' } }

const folders: string[] = []

afterEach(() => {
  vi.unstubAllGlobals()
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true })
})

function emptyFolder() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-backup-'))
  folders.push(folder)
  return folder
}

const curlytail = (argv: string[], token: string) => said((say) => run(argv, { env: { CURLYTAIL_TOKEN: token }, out: say, err: say }))

const backUp = (folder: string) => curlytail(['backup', OLD, folder], OLD_TOKEN)
const restore = (folder: string, ...flags: string[]) => curlytail(['restore', folder, NEW, ...flags], NEW_TOKEN)

async function backedUpNews(studio: Client) {
  await studio.createLibrary('news', 'News')
  await studio.saveDrafts('news', [card])
  await studio.saveLayouts('news', [{ version: 1, id: 'home', sections: [] }])
  await studio.saveTheme('news', { '--w-accent': '#07866b' })
  await studio.saveThemeTemplate('news', { base: { '--w-accent': '#07866b' } })
  await studio.saveIcons('news', { base: 'lucide' })
  await studio.saveSamples('news', { list: [{ title: 'Rain' }] })
  await studio.saveDrafts('news.player', [{ ...card, id: 'clip' }])
  await studio.addImage('news', { name: 'Logo Big.png', data: PNG })
  await studio.addFont('news', { name: 'Serif-Bold.woff2', data: WOFF2 })
  await studio.saveFonts('news', { url: 'https://example.com/fonts.css' })
  await studio.saveSharing('news', { everyone: true, shares: [{ who: 'ed@example.com', role: 'publisher' }] })
  const folder = emptyFolder()
  return { folder, ...(await backUp(folder)) }
}

describe('curlytail backup and restore', () => {
  it('backs up every library as files with a manifest of their hashes, and restores them to another studio', async () => {
    const studios = twoStudios(STUDIOS)
    await studios.old.createLibrary('sport')
    const { folder, exitCode, said } = await backedUpNews(studios.old)
    expect(exitCode).toBe(0)
    expect(said).toEqual([
      'sport: nothing kept',
      'news: drafts, layouts, look, look template, icons, samples, images, fonts, and its player',
      expect.stringMatching(/^Backed up 2 libraries into .*, with manifest\.json\. Releases/),
    ])

    const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8')) as Record<string, string>
    expect(Object.keys(manifest)).toEqual(
      expect.arrayContaining(['news/library.json', 'news/access.json', 'news/drafts.json', 'news/webviews/player/drafts.json']),
    )
    for (const [path, hash] of Object.entries(manifest))
      expect(
        createHash('sha256')
          .update(readFileSync(join(folder, path)))
          .digest('hex'),
      ).toBe(hash)

    expect(await restore(folder)).toEqual({
      exitCode: 0,
      said: ['sport: nothing kept', expect.stringMatching(/^news: drafts/), `Restored 2 libraries from ${folder}.`],
    })
    expect((await studios.new.libraries()).map(({ id, name }) => [id, name])).toEqual([
      ['sport', 'sport'],
      ['news', 'News'],
    ])
    for (const part of ['drafts', 'layouts', 'theme', 'themeTemplate', 'icons', 'samples', 'images', 'fonts'] as const)
      expect(await studios.new[part]('news')).toEqual(await studios.old[part]('news'))
    expect(await studios.new.drafts('news.player')).toEqual(await studios.old.drafts('news.player'))
    expect(await studios.new.sharing('news')).toEqual({ everyone: true, shares: [{ who: 'ed@example.com', role: 'publisher' }] })
  })

  it('backs up only into a new or empty folder, before asking the studio for anything', async () => {
    twoStudios(STUDIOS)
    const folder = emptyFolder()
    writeFileSync(join(folder, 'notes.txt'), 'kept')
    const said = [`${folder} has files in it already: back up into a new or empty folder.`]
    expect(await curlytail(['backup', OLD, folder], NEW_TOKEN)).toEqual({ exitCode: 1, said })
    const file = join(folder, 'notes.txt')
    expect(await curlytail(['backup', OLD, file], NEW_TOKEN)).toEqual({ exitCode: 1, said: [`${file} isn't a folder this can write into.`] })
  })

  it('refuses a backup when the studio names a file outside its folder, writing nothing', async () => {
    const studios = twoStudios(STUDIOS)
    await studios.old.createLibrary('news')
    await studios.old.addImage('news', { name: 'Logo.png', data: PNG })
    const studioFetch = globalThis.fetch
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      const answer = await studioFetch(url, init)
      if (!url.endsWith('/api/libraries/news/images')) return answer
      const { images } = (await answer.json()) as { images: object[] }
      return Response.json({ images: images.map((image) => ({ ...image, file: '../../outside.png' })) })
    })
    const folder = emptyFolder()
    const { exitCode, said } = await backUp(folder)
    expect(exitCode).toBe(1)
    expect(said.at(-1)).toBe("The studio named news/images/../../outside.png, outside the backup's folder: nothing was written.")
    expect(readdirSync(folder)).toEqual([])
  })

  it('refuses a backup with a file changed or missing, or named outside it, before writing anything', async () => {
    const studios = twoStudios(STUDIOS)
    const { folder } = await backedUpNews(studios.old)
    writeFileSync(join(folder, 'news', 'drafts.json'), JSON.stringify([{ ...card, id: 'changed' }]))
    rmSync(join(folder, 'news', 'theme.json'))
    const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8'))
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify({ ...manifest, '../outside.json': 'a1' }))

    const { exitCode, said } = await restore(folder)
    expect(exitCode).toBe(1)
    expect(said).toEqual(
      expect.arrayContaining([
        "news/drafts.json has changed since it was backed up: its hash isn't the manifest's.",
        'news/theme.json is missing.',
        'manifest.json names ../outside.json, which is outside the backup.',
        `Restored nothing from ${folder}.`,
      ]),
    )
    expect(await studios.new.libraries()).toEqual([])
    expect(existsSync(join(folder, '..', 'outside.json'))).toBe(false)
  })

  it('refuses a backup edited by hand into uploads or webviews a studio can’t take, before writing anything', async () => {
    const studios = twoStudios(STUDIOS)
    const { folder } = await backedUpNews(studios.old)
    const rewrite = (path: string, value: unknown) => {
      const text = JSON.stringify(value)
      writeFileSync(join(folder, path), text)
      const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8'))
      const hash = createHash('sha256').update(text).digest('hex')
      writeFileSync(join(folder, 'manifest.json'), JSON.stringify({ ...manifest, [path]: hash }))
    }
    rewrite('news/images.json', [{ name: 'Logo', file: 'logo' }])
    rewrite('news/library.json', { id: 'news', name: 'News', webviews: ['player', 'Not A Name'] })

    const { exitCode, said } = await restore(folder)
    expect(exitCode).toBe(1)
    expect(said).toEqual([
      "news/library.json names a webview by something that isn't a webview's name.",
      'news/images.json lists an upload without its file, ending as its type does, or its names.',
      `Restored nothing from ${folder}.`,
    ])
    expect(await studios.new.libraries()).toEqual([])
  })

  it('refuses a library the studio has already, unless told to overwrite it, and says what it replaces', async () => {
    const studios = twoStudios(STUDIOS)
    const { folder } = await backedUpNews(studios.old)
    await studios.new.createLibrary('news', 'Ours')
    await studios.new.saveDrafts('news', [{ ...card, id: 'ours' }])

    expect(await restore(folder)).toEqual({
      exitCode: 1,
      said: ['news: the studio has it already, so nothing was restored. Give --overwrite to replace it.', `Restored nothing from ${folder}.`],
    })
    expect(await studios.new.drafts('news')).toEqual([{ ...card, id: 'ours' }])

    const { exitCode, said } = await restore(folder, '--overwrite')
    expect(exitCode).toBe(0)
    expect(said[0]).toMatch(/^news: the studio has it already\. Its parts the backup holds are replaced \(drafts, layouts, look/)
    expect(await studios.new.drafts('news')).toEqual(await studios.old.drafts('news'))
  })

  it("refuses a library in the studio's trash before writing any, even with --overwrite", async () => {
    const studios = twoStudios(STUDIOS)
    await studios.old.createLibrary('art')
    const { folder } = await backedUpNews(studios.old)
    await studios.new.createLibrary('news')
    await studios.new.removeLibrary('news')

    const said = [
      'news: the studio has it in its trash, so nothing was restored. Bring it back first, then give --overwrite.',
      `Restored nothing from ${folder}.`,
    ]
    expect(await restore(folder)).toEqual({ exitCode: 1, said })
    expect(await restore(folder, '--overwrite')).toEqual({ exitCode: 1, said })
    expect(await studios.new.libraries()).toEqual([])
  })

  it('needs the studio and the folder, and stops in a sentence when the studio refuses', async () => {
    twoStudios(STUDIOS)
    expect((await curlytail(['backup', OLD], OLD_TOKEN)).exitCode).toBe(1)
    expect((await curlytail(['restore', emptyFolder(), 'not-a-studio'], NEW_TOKEN)).said).toEqual([
      "A studio is an http or https address: not-a-studio isn't one.",
    ])
    expect(await curlytail(['backup', OLD, emptyFolder()], NEW_TOKEN)).toMatchObject({ exitCode: 1, said: [expect.stringMatching(/^Stopped: /)] })
  })
})
